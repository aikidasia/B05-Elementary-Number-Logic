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

  // ../tmp/pf-build-phaser-shim-SLcf65/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-SLcf65/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/StationScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/metricData.ts
  var METRIC_STEPS = [
    { index: 0, symbol: "k", prefix: "kilo-", power: 3, accentHex: 3725813, accentCss: "#38d9f5" },
    { index: 1, symbol: "h", prefix: "hecto-", power: 2, accentHex: 3465428, accentCss: "#34e0d4" },
    { index: 2, symbol: "da", prefix: "deka-", power: 1, accentHex: 4581552, accentCss: "#45e8b0" },
    { index: 3, symbol: "base", prefix: "base", power: 0, accentHex: 16761933, accentCss: "#ffc44d" },
    { index: 4, symbol: "d", prefix: "deci-", power: -1, accentHex: 4581552, accentCss: "#45e8b0" },
    { index: 5, symbol: "c", prefix: "centi-", power: -2, accentHex: 3465428, accentCss: "#34e0d4" },
    { index: 6, symbol: "m", prefix: "milli-", power: -3, accentHex: 3725813, accentCss: "#38d9f5" }
  ];
  function getBaseUnitSymbol(category) {
    if (category === "length") return "m";
    if (category === "mass") return "g";
    return "L";
  }
  function getBaseUnitName(category) {
    if (category === "length") return "meter";
    if (category === "mass") return "gram";
    return "liter";
  }
  function getUnitSymbol(tierIndex, category) {
    const step = METRIC_STEPS[tierIndex];
    const base = getBaseUnitSymbol(category);
    if (!step || step.index === 3) return base;
    return `${step.symbol}${base}`;
  }
  function makeDecimal(mantissa, exp) {
    if (mantissa === 0) return { mantissa: 0, exp: 0 };
    let m = Math.round(Math.abs(mantissa));
    let e = exp;
    while (m > 0 && m % 10 === 0) {
      m = Math.floor(m / 10);
      e += 1;
    }
    return { mantissa: m, exp: e };
  }
  function shiftDecimal(val, deltaExp) {
    return makeDecimal(val.mantissa, val.exp + deltaExp);
  }
  function decimalsEqual(a, b) {
    const na = makeDecimal(a.mantissa, a.exp);
    const nb = makeDecimal(b.mantissa, b.exp);
    return na.mantissa === nb.mantissa && na.exp === nb.exp;
  }
  function formatDecimal(val) {
    const norm = makeDecimal(val.mantissa, val.exp);
    if (norm.mantissa === 0) return "0";
    const digits = String(norm.mantissa);
    if (norm.exp >= 0) {
      return digits + "0".repeat(norm.exp);
    }
    const shiftLeft = -norm.exp;
    if (shiftLeft < digits.length) {
      const split = digits.length - shiftLeft;
      return `${digits.slice(0, split)}.${digits.slice(split)}`;
    }
    return `0.${"0".repeat(shiftLeft - digits.length)}${digits}`;
  }
  function scrambleDecimal(val) {
    const norm = makeDecimal(val.mantissa, val.exp);
    const digits = String(norm.mantissa).split("");
    const targetIdx = digits.length > 1 ? digits.length - 1 : 0;
    const orig = parseInt(digits[targetIdx], 10);
    const bumped = (orig + 2) % 9 + 1;
    digits[targetIdx] = String(bumped === orig ? orig % 9 + 1 : bumped);
    return makeDecimal(parseInt(digits.join(""), 10), norm.exp);
  }
  function buildResyncPrompt(startValue, startTier, currentTier, category, glitchedValue) {
    const stepsDelta = currentTier - startTier;
    const trueValue = shiftDecimal(startValue, stepsDelta);
    const correctDisplay = formatDecimal(trueValue);
    const glitchedDisplay = formatDecimal(glitchedValue);
    const wrongShiftDir = stepsDelta >= 0 ? -1 : 1;
    let distractor2 = formatDecimal(shiftDecimal(trueValue, wrongShiftDir));
    if (distractor2 === correctDisplay || distractor2 === glitchedDisplay) {
      distractor2 = formatDecimal(shiftDecimal(trueValue, -wrongShiftDir));
    }
    const unit = getUnitSymbol(currentTier, category);
    const rawChoices = [
      { label: `${correctDisplay} ${unit}`, isCorrect: true },
      { label: `${glitchedDisplay} ${unit}`, isCorrect: false },
      { label: `${distractor2} ${unit}`, isCorrect: false }
    ];
    const seed = (trueValue.mantissa + currentTier * 7 + startTier * 3) % 3;
    const choices = [
      rawChoices[seed],
      rawChoices[(seed + 1) % 3],
      rawChoices[(seed + 2) % 3]
    ];
    return {
      startDisplay: `${formatDecimal(startValue)} ${getUnitSymbol(startTier, category)}`,
      currentUnit: unit,
      stepsDelta,
      correctDisplay: `${correctDisplay} ${unit}`,
      choices
    };
  }
  var BATCHES = [
    {
      id: 1,
      name: "Length Express",
      subtitle: "Meters, Centimeters, Millimeters & Kilometers",
      categoryLabel: "LENGTH",
      droneCount: 1,
      droneSpeed: 95,
      problems: [
        { category: "length", startTier: 3, targetTier: 5, startValue: makeDecimal(35, -1) },
        // 3.5 m -> 350 cm
        { category: "length", startTier: 3, targetTier: 6, startValue: makeDecimal(45, -1) },
        // 4.5 m -> 4500 mm
        { category: "length", startTier: 5, targetTier: 3, startValue: makeDecimal(240, 0) },
        // 240 cm -> 2.4 m
        { category: "length", startTier: 0, targetTier: 3, startValue: makeDecimal(18, -1) },
        // 1.8 km -> 1800 m
        { category: "length", startTier: 6, targetTier: 5, startValue: makeDecimal(85, 0) }
        // 85 mm -> 8.5 cm
      ]
    },
    {
      id: 2,
      name: "Mass Transit",
      subtitle: "Kilograms, Grams & Milligrams",
      categoryLabel: "MASS",
      droneCount: 2,
      droneSpeed: 112,
      problems: [
        { category: "mass", startTier: 0, targetTier: 3, startValue: makeDecimal(25, -1) },
        // 2.5 kg -> 2500 g
        { category: "mass", startTier: 3, targetTier: 0, startValue: makeDecimal(320, 0) },
        // 320 g -> 0.32 kg
        { category: "mass", startTier: 3, targetTier: 6, startValue: makeDecimal(14, -1) },
        // 1.4 g -> 1400 mg
        { category: "mass", startTier: 6, targetTier: 3, startValue: makeDecimal(650, 0) },
        // 650 mg -> 0.65 g
        { category: "mass", startTier: 0, targetTier: 3, startValue: makeDecimal(72, -2) },
        // 0.72 kg -> 720 g
        { category: "mass", startTier: 3, targetTier: 0, startValue: makeDecimal(4800, 0) }
        // 4800 g -> 4.8 kg
      ]
    },
    {
      id: 3,
      name: "Capacity Pipeline",
      subtitle: "Kiloliters, Liters & Milliliters",
      categoryLabel: "CAPACITY",
      droneCount: 2,
      droneSpeed: 122,
      problems: [
        { category: "capacity", startTier: 3, targetTier: 6, startValue: makeDecimal(24, -1) },
        // 2.4 L -> 2400 mL
        { category: "capacity", startTier: 6, targetTier: 3, startValue: makeDecimal(1500, 0) },
        // 1500 mL -> 1.5 L
        { category: "capacity", startTier: 0, targetTier: 3, startValue: makeDecimal(36, -1) },
        // 3.6 kL -> 3600 L
        { category: "capacity", startTier: 3, targetTier: 5, startValue: makeDecimal(5, -1) },
        // 0.5 L -> 50 cL
        { category: "capacity", startTier: 6, targetTier: 3, startValue: makeDecimal(750, 0) },
        // 750 mL -> 0.75 L
        { category: "capacity", startTier: 3, targetTier: 0, startValue: makeDecimal(900, 0) }
        // 900 L -> 0.9 kL
      ]
    },
    {
      id: 4,
      name: "Master Metric Rush",
      subtitle: "Full 7-Tier Mixed Length, Mass & Capacity",
      categoryLabel: "ALL UNITS",
      droneCount: 3,
      droneSpeed: 132,
      problems: [
        { category: "length", startTier: 1, targetTier: 3, startValue: makeDecimal(42, -1) },
        // 4.2 hm -> 420 m
        { category: "mass", startTier: 2, targetTier: 4, startValue: makeDecimal(65, -1) },
        // 6.5 dag -> 650 dg
        { category: "capacity", startTier: 4, targetTier: 6, startValue: makeDecimal(18, -1) },
        // 1.8 dL -> 180 mL
        { category: "length", startTier: 5, targetTier: 2, startValue: makeDecimal(350, 0) },
        // 350 cm -> 0.35 dam
        { category: "mass", startTier: 0, targetTier: 3, startValue: makeDecimal(64, -2) },
        // 0.64 kg -> 640 g
        { category: "capacity", startTier: 6, targetTier: 4, startValue: makeDecimal(920, 0) },
        // 920 mL -> 9.2 dL
        { category: "length", startTier: 3, targetTier: 0, startValue: makeDecimal(560, 0) },
        // 560 m -> 0.56 km
        { category: "mass", startTier: 3, targetTier: 6, startValue: makeDecimal(32, -1) }
        // 3.2 g -> 3200 mg
      ]
    }
  ];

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
  var StationAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "metric_staircase_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_station.mp3",
        shift_mul: "assets/audio/sfx_shift_mul.wav",
        shift_div: "assets/audio/sfx_shift_div.wav",
        pickup: "assets/audio/sfx_pickup.wav",
        clear: "assets/audio/sfx_clear.wav",
        bounce: "assets/audio/sfx_bounce.wav",
        glitch: "assets/audio/sfx_glitch.wav",
        resync: "assets/audio/sfx_resync.wav",
        powerup: "assets/audio/sfx_powerup.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      this.mgr.playSfx(key, { rate, jitter: 0.03 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var stationAudio = new StationAudio();

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameEvents = new eventemitter3_default();

  // src/scenes/StationScene.ts
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var StationScene = class extends import_phaser.default.Scene {
    tiers = [];
    animMeta = {};
    // Visual layers
    bgImage;
    tubeGfx;
    escalatorGfx;
    fxGfx;
    scannerContainer;
    scannerLaser;
    scannerLabel;
    scannerSubLabel;
    startMarker;
    // Step labels updated per unit category
    stepUnitTexts = [];
    stepGlowRects = [];
    // Entities
    courier;
    parcelContainer;
    parcelSprite;
    parcelTagBg;
    parcelTagText;
    parcelSubText;
    powerupContainer;
    powerupSprite;
    powerupActive = false;
    powerupTier = -1;
    powerupSpawnTimer = 9;
    drones = [];
    floatingBadges = [];
    tubePulses = [];
    // Simulation state
    screen = "title";
    score = 0;
    highScore = 0;
    batchIndex = 0;
    parcelIndex = 0;
    streak = 0;
    autoScanners = 1;
    // start with 1 auto-scanner so players can experience it early
    batchAttempts = 0;
    batchClears = 0;
    // Courier continuous position in tier space [0..6]
    courierPos = 3;
    currentTier = 3;
    targetWalkTier = null;
    facingRight = true;
    currentAnim = "";
    interactTimer = 0;
    isPausedSim = false;
    resyncOpen = false;
    parcelAnimating = false;
    escalatorScroll = 0;
    sceneTime = 0;
    // Active parcel state
    activeProblem;
    parcelTier = 3;
    parcelValue = { mantissa: 1, exp: 0 };
    glitchedValue = null;
    carrying = false;
    glitchImmunity = 0;
    // Input
    cursors;
    keys;
    gamepadActionLatch = false;
    // Callbacks
    onPersistScore;
    resizeHandler;
    constructor() {
      super({ key: "StationScene" });
    }
    setHighScore(hs, persistCb) {
      this.highScore = hs;
      this.onPersistScore = persistCb;
    }
    preload() {
      this.load.image("station_bg", "assets/backgrounds/station_bg.png");
      this.load.image("parcel", "assets/sprites/parcel.png");
      this.load.image("auto_scanner", "assets/sprites/auto_scanner.png");
      this.load.image("courier_fallback", "assets/courier_idle.png");
      this.load.image("drone_fallback", "assets/drone_idle.png");
      this.load.pack("courier_idle_pack", "assets/courier_idle/pack.json");
      this.load.pack("courier_run_pack", "assets/courier_run/pack.json");
      this.load.pack("courier_interact_pack", "assets/courier_interact/pack.json");
      this.load.pack("drone_hover_pack", "assets/drone_hover/pack.json");
    }
    create() {
      this.screen = "title";
      this.score = 0;
      this.streak = 0;
      this.autoScanners = 1;
      this.batchAttempts = 0;
      this.batchClears = 0;
      this.carrying = false;
      this.glitchedValue = null;
      this.isPausedSim = false;
      this.resyncOpen = false;
      this.parcelAnimating = false;
      this.floatingBadges = [];
      this.drones = [];
      this.stepUnitTexts = [];
      this.stepGlowRects = [];
      this.tiers = [];
      this.readAnimMetadata();
      this.buildTierGeometry();
      this.buildBackground();
      this.buildPneumaticTubes();
      this.buildStaircasePlatforms();
      this.buildCustomsScanner();
      this.buildCourier();
      this.buildParcel();
      this.buildPowerup();
      this.setupInput();
      this.tubePulses = [
        { x: 140, speed: 150, color: 4712703 },
        { x: 520, speed: 185, color: 4581552 },
        { x: 920, speed: 165, color: 16761933 }
      ];
      this.batchIndex = 0;
      this.parcelIndex = 0;
      this.loadProblemVisual(BATCHES[0].problems[0], false);
      this.spawnDronesForBatch(BATCHES[0]);
      this.layoutScene(this.scale.width, this.scale.height);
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
      this.emitHud();
      gameEvents.emit("ready");
    }
    readAnimMetadata() {
      const keys = ["courier_idle", "courier_run", "courier_interact", "drone_hover"];
      for (const k of keys) {
        const json = this.cache.json.get(`${k}__anims`);
        if (json && Array.isArray(json.origin)) {
          this.animMeta[k] = {
            origin: [json.origin[0], json.origin[1]],
            cycleSeconds: typeof json.cycleSeconds === "number" ? json.cycleSeconds : void 0,
            strideHeights: typeof json.strideHeights === "number" ? json.strideHeights : void 0
          };
        } else {
          this.animMeta[k] = {
            origin: k === "drone_hover" ? [0.5, 0.5] : [0.5, 0.98]
          };
        }
      }
    }
    buildTierGeometry() {
      const startX = 128;
      const stepDx = 170.66;
      const startY = 264;
      const stepDy = 56;
      const platW = 126;
      for (let i = 0; i < 7; i++) {
        const cx = Math.round(startX + i * stepDx);
        const y = startY + i * stepDy;
        this.tiers.push({
          index: i,
          x: cx,
          y,
          left: cx - platW / 2,
          right: cx + platW / 2,
          width: platW
        });
      }
    }
    buildBackground() {
      this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, "station_bg").setDepth(0);
      this.bgImage.setTint(10205132);
    }
    buildPneumaticTubes() {
      this.tubeGfx = this.add.graphics().setDepth(2);
      this.escalatorGfx = this.add.graphics().setDepth(3);
      this.fxGfx = this.add.graphics().setDepth(18);
    }
    buildStaircasePlatforms() {
      for (let i = 0; i < METRIC_STEPS.length; i++) {
        const step = METRIC_STEPS[i];
        const t = this.tiers[i];
        const pillarH = WORLD_H - t.y + 40;
        const pillar = this.add.rectangle(t.x, t.y + pillarH / 2 + 12, t.width - 28, pillarH, 726824, 0.78).setDepth(4);
        pillar.setStrokeStyle(1, step.accentHex, 0.22);
        const deck = this.add.rectangle(t.x, t.y + 20, t.width, 40, 1057594, 0.96).setDepth(5);
        deck.setStrokeStyle(2, step.accentHex, 0.65);
        const rail = this.add.rectangle(t.x, t.y + 2, t.width - 4, 5, step.accentHex, 0.95).setDepth(6);
        this.stepGlowRects.push(rail);
        const symText = this.add.text(t.x, t.y + 16, step.symbol, {
          fontFamily: '"Space Mono", monospace',
          fontSize: step.symbol === "base" ? "15px" : "18px",
          fontStyle: "bold",
          color: step.accentCss
        }).setOrigin(0.5, 0.5).setDepth(7);
        symText.setShadow(0, 0, step.accentCss, 6, false, true);
        const unitText = this.add.text(t.x, t.y + 32, step.prefix, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#cbe8f8"
        }).setOrigin(0.5, 0.5).setDepth(7);
        this.stepUnitTexts.push(unitText);
        const hitZone = this.add.zone(t.x, t.y - 36, t.width + 26, 136).setInteractive({ useHandCursor: true }).setDepth(19);
        hitZone.on("pointerdown", () => {
          if (this.screen !== "playing" || this.resyncOpen || this.parcelAnimating) return;
          stationAudio.unlockAndStartBgm();
          this.handleTierTap(i);
        });
      }
      const guideDown = this.add.text(850, 224, "DOWN STEP = \xD710  \u2198", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#47e8ff",
        backgroundColor: "rgba(8, 20, 36, 0.82)",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setDepth(6);
      guideDown.setAlpha(0.92);
      const guideUp = this.add.text(430, 622, "\u2196  UP STEP = \xF710", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffc44d",
        backgroundColor: "rgba(8, 20, 36, 0.82)",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setDepth(6);
      guideUp.setAlpha(0.92);
    }
    buildCustomsScanner() {
      this.scannerContainer = this.add.container(0, 0).setDepth(8);
      const leftPost = this.add.rectangle(-46, -54, 8, 108, 1454669, 0.95);
      leftPost.setStrokeStyle(1.5, 5109159, 0.85);
      const rightPost = this.add.rectangle(46, -54, 8, 108, 1454669, 0.95);
      rightPost.setStrokeStyle(1.5, 5109159, 0.85);
      const topBar = this.add.rectangle(0, -108, 108, 24, 795192, 0.96);
      topBar.setStrokeStyle(2, 5109159, 0.95);
      const field = this.add.rectangle(0, -52, 84, 96, 5109159, 0.11);
      this.scannerLaser = this.add.rectangle(0, -52, 84, 3, 5109159, 0.9);
      this.scannerLabel = this.add.text(0, -108, "TARGET: mm", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8effc8"
      }).setOrigin(0.5);
      this.scannerSubLabel = this.add.text(0, -130, "CUSTOMS SCANNER", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#4df5a7",
        backgroundColor: "rgba(6, 18, 32, 0.85)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      this.scannerContainer.add([
        field,
        this.scannerLaser,
        leftPost,
        rightPost,
        topBar,
        this.scannerLabel,
        this.scannerSubLabel
      ]);
      this.startMarker = this.add.container(0, 0).setDepth(7);
      const dropRing = this.add.rectangle(0, -4, 72, 6, 4712703, 0.7);
      const dropText = this.add.text(0, -124, "DROP TUBE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#7ceeff",
        backgroundColor: "rgba(6, 18, 32, 0.78)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5);
      this.startMarker.add([dropRing, dropText]);
    }
    buildCourier() {
      const hasIdle = this.anims.exists("courier_idle");
      const startTex = hasIdle ? "courier_idle__f000" : "courier_fallback";
      const pt = this.getWorldPointForPos(this.courierPos);
      this.courier = this.add.sprite(pt.x, pt.y, startTex).setDepth(12);
      this.playCourierAnim("courier_idle");
    }
    playCourierAnim(animKey, speedScale = 1) {
      if (this.currentAnim === animKey) {
        if (this.courier.anims.isPlaying) {
          this.courier.anims.timeScale = speedScale;
        }
        return;
      }
      this.currentAnim = animKey;
      const meta = this.animMeta[animKey];
      if (meta) {
        this.courier.setOrigin(meta.origin[0], meta.origin[1]);
      } else {
        this.courier.setOrigin(0.5, 0.98);
      }
      this.courier.setScale(1);
      if (this.anims.exists(animKey)) {
        this.courier.play(animKey, true);
        this.courier.anims.timeScale = speedScale;
      }
    }
    buildParcel() {
      this.parcelContainer = this.add.container(0, 0).setDepth(13);
      this.parcelSprite = this.add.image(0, -18, "parcel").setScale(0.2);
      this.parcelTagBg = this.add.graphics();
      this.parcelTagText = this.add.text(0, -56, "4.5 m", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.parcelSubText = this.add.text(0, -76, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#47e8ff"
      }).setOrigin(0.5);
      this.parcelContainer.add([
        this.parcelSprite,
        this.parcelTagBg,
        this.parcelTagText,
        this.parcelSubText
      ]);
    }
    buildPowerup() {
      this.powerupContainer = this.add.container(0, 0).setDepth(11).setVisible(false);
      const halo = this.add.circle(0, -32, 26, 16761933, 0.16);
      halo.setStrokeStyle(2, 4712703, 0.7);
      this.powerupSprite = this.add.image(0, -32, "auto_scanner").setScale(0.18);
      const label = this.add.text(0, -64, "AUTO-SCAN", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#ffd670",
        backgroundColor: "rgba(8, 18, 32, 0.86)",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5);
      this.powerupContainer.add([halo, this.powerupSprite, label]);
    }
    setupInput() {
      if (!this.input.keyboard) return;
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
        D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
        W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
        S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
        SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
        ENTER: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
        F: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.F),
        E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E)
      };
      this.input.keyboard.on("keydown-SPACE", () => {
        if (this.screen === "playing") this.triggerPrimaryAction();
      });
      this.input.keyboard.on("keydown-ENTER", () => {
        if (this.screen === "playing") this.triggerPrimaryAction();
      });
      this.input.keyboard.on("keydown-F", () => {
        if (this.screen === "playing" && this.carrying && this.glitchedValue && !this.resyncOpen) {
          this.openResyncPrompt();
        }
      });
      this.input.keyboard.on("keydown-E", () => {
        if (this.screen === "playing") this.triggerAutoScan();
      });
    }
    layoutScene(viewW, viewH) {
      if (!this.cameras || !this.cameras.main) return;
      const cam = this.cameras.main;
      const zoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2);
      const visibleW = viewW / zoom;
      const visibleH = viewH / zoom;
      const bgScale = Math.max(visibleW / this.bgImage.width, visibleH / this.bgImage.height) * 1.04;
      this.bgImage.setScale(bgScale);
      this.bgImage.setPosition(WORLD_W / 2, WORLD_H / 2);
    }
    // ---- Public Game Flow Controls ----
    startNewGame() {
      stationAudio.unlockAndStartBgm();
      stationAudio.play("click");
      this.score = 0;
      this.streak = 0;
      this.batchIndex = 0;
      this.autoScanners = 1;
      this.startBatch(0);
    }
    startNextBatch() {
      stationAudio.unlockAndStartBgm();
      stationAudio.play("click");
      if (this.batchIndex + 1 < BATCHES.length) {
        this.batchIndex += 1;
        this.autoScanners = Math.min(2, this.autoScanners + 1);
        this.startBatch(this.batchIndex);
      } else {
        this.score = 0;
        this.streak = 0;
        this.batchIndex = 0;
        this.autoScanners = 1;
        this.startBatch(0);
      }
    }
    startBatch(idx) {
      const batch = BATCHES[idx];
      this.screen = "playing";
      this.parcelIndex = 0;
      this.batchAttempts = 0;
      this.batchClears = 0;
      this.resyncOpen = false;
      this.parcelAnimating = false;
      this.powerupActive = false;
      this.powerupContainer.setVisible(false);
      this.powerupSpawnTimer = 8;
      gameEvents.emit("resyncClose");
      this.spawnDronesForBatch(batch);
      this.loadProblemVisual(batch.problems[0], true);
      this.emitHud();
      this.emitFeedback(`Batch ${batch.id}: ${batch.name} \u2014 ${batch.subtitle}`, "info");
    }
    spawnDronesForBatch(batch) {
      for (const d of this.drones) {
        d.sprite.destroy();
      }
      this.drones = [];
      const hasAnim = this.anims.exists("drone_hover");
      const tex = hasAnim ? "drone_hover__f000" : "drone_fallback";
      const meta = this.animMeta["drone_hover"];
      for (let i = 0; i < batch.droneCount; i++) {
        const laneTier = Math.min(5, Math.max(1, 1 + Math.round((i + 0.5) / batch.droneCount * 4.5)));
        const t = this.tiers[laneTier];
        const sp = this.add.sprite(t.x, t.y - 105, tex).setDepth(14);
        sp.setOrigin(meta ? meta.origin[0] : 0.5, meta ? meta.origin[1] : 0.5);
        sp.setScale(1);
        if (hasAnim) {
          sp.play("drone_hover");
        }
        this.drones.push({
          sprite: sp,
          baseX: t.x,
          baseY: t.y - 98,
          ampX: 115 + i % 2 * 45,
          ampY: 26,
          phase: i * 2.1,
          speed: batch.droneSpeed / 100 * (0.95 + i * 0.14),
          zapCooldown: 2.5 + i * 1.2,
          chargeTime: 0,
          facingRight: true
        });
      }
    }
    loadProblemVisual(problem, animateDrop) {
      this.activeProblem = problem;
      this.parcelTier = problem.startTier;
      this.parcelValue = { ...problem.startValue };
      this.glitchedValue = null;
      this.carrying = false;
      this.glitchImmunity = 1.5;
      this.targetWalkTier = null;
      this.updateStepUnitLabels(problem.category);
      const targetT = this.tiers[problem.targetTier];
      this.scannerContainer.setPosition(targetT.x, targetT.y);
      const targetUnit = getUnitSymbol(problem.targetTier, problem.category);
      this.scannerLabel.setText(`TARGET: ${targetUnit}`);
      const startT = this.tiers[problem.startTier];
      this.startMarker.setPosition(startT.x, startT.y);
      if (!animateDrop) {
        this.courierPos = problem.startTier;
        this.currentTier = problem.startTier;
      }
      this.updateParcelTagVisual();
      this.parcelContainer.setVisible(true);
      this.parcelContainer.setScale(1);
      if (animateDrop) {
        this.parcelAnimating = true;
        this.parcelContainer.setPosition(startT.x, 94);
        this.tweens.add({
          targets: this.parcelContainer,
          y: startT.y,
          duration: 380,
          ease: "Bounce.easeOut",
          onComplete: () => {
            this.parcelAnimating = false;
            if (this.currentTier === this.parcelTier && !this.carrying) {
              this.pickUpParcel();
            }
            this.emitHud();
          }
        });
      } else {
        this.parcelContainer.setPosition(startT.x, startT.y);
      }
      this.emitHud();
    }
    updateStepUnitLabels(category) {
      for (let i = 0; i < METRIC_STEPS.length; i++) {
        const unit = getUnitSymbol(i, category);
        const label = i === 3 ? `${getBaseUnitName(category)} (${unit})` : `${METRIC_STEPS[i].prefix} (${unit})`;
        this.stepUnitTexts[i].setText(label);
      }
    }
    updateParcelTagVisual() {
      const unit = getUnitSymbol(this.parcelTier, this.activeProblem.category);
      const displayVal = this.glitchedValue ?? this.parcelValue;
      const text = `${formatDecimal(displayVal)} ${unit}`;
      this.parcelTagText.setText(text);
      const isGlitched = this.glitchedValue !== null;
      const atTarget = this.carrying && this.parcelTier === this.activeProblem.targetTier;
      let borderHex = 4712703;
      let fillHex = 596011;
      let subStr = this.carrying ? "CARRYING" : "PICK UP";
      let subColor = "#47e8ff";
      if (isGlitched) {
        borderHex = 16734800;
        fillHex = 2821138;
        subStr = "GLITCHED! FIX (F)";
        subColor = "#ff7b73";
      } else if (atTarget) {
        borderHex = 5109159;
        fillHex = 600093;
        subStr = "READY \u2014 LOCK IN!";
        subColor = "#6cffbd";
      }
      this.parcelSubText.setText(subStr).setColor(subColor);
      const w = Math.max(92, this.parcelTagText.width + 24);
      const h = 30;
      this.parcelTagBg.clear();
      this.parcelTagBg.fillStyle(fillHex, 0.94);
      this.parcelTagBg.fillRoundedRect(-w / 2, -56 - h / 2, w, h, 7);
      this.parcelTagBg.lineStyle(2, borderHex, 0.95);
      this.parcelTagBg.strokeRoundedRect(-w / 2, -56 - h / 2, w, h, 7);
    }
    // ---- Player Movement & Actions ----
    moveToTier(tier) {
      if (this.screen !== "playing" || this.resyncOpen || this.parcelAnimating) return;
      const clamped = import_phaser.default.Math.Clamp(Math.round(tier), 0, 6);
      this.targetWalkTier = clamped;
    }
    handleTierTap(tier) {
      if (this.currentTier === tier && this.carrying && tier === this.activeProblem.targetTier && !this.glitchedValue) {
        this.triggerPrimaryAction();
        return;
      }
      if (this.currentTier === tier && this.carrying && this.glitchedValue) {
        this.openResyncPrompt();
        return;
      }
      this.targetWalkTier = tier;
    }
    triggerPrimaryAction() {
      if (this.screen !== "playing" || this.resyncOpen || this.parcelAnimating) return;
      stationAudio.unlockAndStartBgm();
      if (!this.carrying) {
        if (this.currentTier === this.parcelTier) {
          this.pickUpParcel();
        } else {
          this.targetWalkTier = this.parcelTier;
          this.emitFeedback("Moving to pick up the parcel!", "info");
        }
        return;
      }
      this.interactTimer = 0.45;
      this.playCourierAnim("courier_interact", 1);
      this.batchAttempts += 1;
      if (this.currentTier !== this.activeProblem.targetTier) {
        const targetUnit = getUnitSymbol(this.activeProblem.targetTier, this.activeProblem.category);
        const currUnit = getUnitSymbol(this.currentTier, this.activeProblem.category);
        this.bounceParcelBack(
          `Wrong tier! Target is ${targetUnit} (${METRIC_STEPS[this.activeProblem.targetTier].prefix}), you are on ${currUnit}. Parcel bounced back!`
        );
        return;
      }
      if (this.glitchedValue !== null && !decimalsEqual(this.glitchedValue, this.parcelValue)) {
        const expected = `${formatDecimal(this.parcelValue)} ${getUnitSymbol(this.activeProblem.targetTier, this.activeProblem.category)}`;
        this.bounceParcelBack(
          `Glitched digit rejected! True value is ${expected} \u2014 fix glitches with RE-SYNC before locking in!`
        );
        return;
      }
      this.clearCurrentParcel(false);
    }
    openResyncPrompt() {
      if (!this.carrying || !this.glitchedValue || this.resyncOpen) return;
      this.resyncOpen = true;
      const prompt = buildResyncPrompt(
        this.activeProblem.startValue,
        this.activeProblem.startTier,
        this.parcelTier,
        this.activeProblem.category,
        this.glitchedValue
      );
      gameEvents.emit("resyncOpen", prompt);
    }
    submitResyncChoice(isCorrect) {
      if (!this.resyncOpen) return;
      this.resyncOpen = false;
      gameEvents.emit("resyncClose");
      if (isCorrect) {
        this.glitchedValue = null;
        this.glitchImmunity = 2.6;
        this.score += 50;
        this.updateHighScore();
        stationAudio.play("resync");
        this.updateParcelTagVisual();
        this.spawnFloatingBadge(this.courier.x, this.courier.y - 110, "RE-SYNCED +50", "#4df5a7");
        this.emitFeedback("Label re-synced! Proceed to the customs scanner.", "success");
        this.emitHud();
      } else {
        this.bounceParcelBack("Incorrect re-sync value! Parcel bounced back to start for a retry.");
      }
    }
    triggerAutoScan() {
      if (this.screen !== "playing" || this.resyncOpen || this.parcelAnimating) return;
      if (this.autoScanners <= 0) {
        this.emitFeedback("No Auto-Scanner charges! Collect floating golden scanners on the staircase.", "warn");
        return;
      }
      stationAudio.unlockAndStartBgm();
      this.autoScanners -= 1;
      this.batchAttempts += 1;
      this.carrying = false;
      this.glitchedValue = null;
      this.parcelTier = this.activeProblem.targetTier;
      this.parcelValue = shiftDecimal(
        this.activeProblem.startValue,
        this.activeProblem.targetTier - this.activeProblem.startTier
      );
      const targetT = this.tiers[this.activeProblem.targetTier];
      this.parcelContainer.setPosition(targetT.x, targetT.y);
      this.updateParcelTagVisual();
      stationAudio.play("powerup");
      this.spawnFloatingBadge(targetT.x, targetT.y - 96, "AUTO-SCANNED!", "#ffc44d");
      this.clearCurrentParcel(true);
    }
    pickUpParcel() {
      if (this.carrying) return;
      this.carrying = true;
      stationAudio.play("pickup");
      this.updateParcelTagVisual();
      this.spawnFloatingBadge(this.courier.x, this.courier.y - 102, "PARCEL LOADED", "#47e8ff");
      this.emitHud();
    }
    clearCurrentParcel(viaAutoScan) {
      this.parcelAnimating = true;
      this.carrying = false;
      this.batchClears += 1;
      this.streak += 1;
      const mult = Math.min(4, 1 + Math.floor((this.streak - 1) / 2));
      const pts = 100 * mult;
      this.score += pts;
      this.updateHighScore();
      const startStr = `${formatDecimal(this.activeProblem.startValue)} ${getUnitSymbol(
        this.activeProblem.startTier,
        this.activeProblem.category
      )}`;
      const endStr = `${formatDecimal(this.parcelValue)} ${getUnitSymbol(
        this.activeProblem.targetTier,
        this.activeProblem.category
      )}`;
      stationAudio.play("clear");
      const targetT = this.tiers[this.activeProblem.targetTier];
      this.spawnFloatingBadge(targetT.x, targetT.y - 118, `+${pts} CLEARED!`, "#4df5a7");
      this.emitFeedback(
        `${viaAutoScan ? "Auto-Scanned! " : "Customs Cleared! "}${startStr} = ${endStr}`,
        "success"
      );
      this.tweens.add({
        targets: this.parcelContainer,
        y: 88,
        scaleX: 0.55,
        scaleY: 0.55,
        duration: 420,
        ease: "Back.easeIn",
        onComplete: () => {
          this.parcelAnimating = false;
          this.advanceToNextParcel();
        }
      });
      this.emitHud();
    }
    bounceParcelBack(reason) {
      this.parcelAnimating = true;
      this.carrying = false;
      this.streak = 0;
      this.glitchedValue = null;
      stationAudio.play("bounce");
      this.cameras.main.shake(180, 6e-3);
      this.emitFeedback(reason, "error");
      this.spawnFloatingBadge(this.courier.x, this.courier.y - 108, "BOUNCED BACK!", "#ff6257");
      const startT = this.tiers[this.activeProblem.startTier];
      this.parcelTier = this.activeProblem.startTier;
      this.parcelValue = { ...this.activeProblem.startValue };
      this.updateParcelTagVisual();
      this.tweens.add({
        targets: this.parcelContainer,
        x: startT.x,
        y: startT.y,
        duration: 480,
        ease: "Bounce.easeOut",
        onComplete: () => {
          this.parcelAnimating = false;
          if (this.currentTier === this.parcelTier) {
            this.pickUpParcel();
          }
          this.emitHud();
        }
      });
      this.emitHud();
    }
    advanceToNextParcel() {
      const batch = BATCHES[this.batchIndex];
      if (this.parcelIndex + 1 < batch.problems.length) {
        this.parcelIndex += 1;
        this.loadProblemVisual(batch.problems[this.parcelIndex], true);
      } else {
        this.screen = "summary";
        const accuracy = this.batchAttempts > 0 ? Math.min(100, Math.round(this.batchClears / this.batchAttempts * 100)) : 100;
        this.emitHud();
        gameEvents.emit("summary", {
          batchIndex: this.batchIndex,
          totalBatches: BATCHES.length,
          batchName: batch.name,
          isFinalVictory: this.batchIndex + 1 >= BATCHES.length,
          score: this.score,
          highScore: this.highScore,
          accuracy,
          parcelsCleared: batch.problems.length
        });
      }
    }
    updateHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.onPersistScore?.(this.highScore);
      }
    }
    // ---- Simulation Update ----
    update(_time, deltaMs) {
      if (this.isPausedSim) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.sceneTime += dt;
      this.escalatorScroll = (this.escalatorScroll + dt * 44) % 24;
      if (this.scannerLaser) {
        this.scannerLaser.y = -52 + Math.sin(this.sceneTime * 4.2) * 40;
      }
      for (const p of this.tubePulses) {
        p.x += p.speed * dt;
        if (p.x > WORLD_W - 70) p.x = 70;
      }
      for (let i = this.floatingBadges.length - 1; i >= 0; i--) {
        const b = this.floatingBadges[i];
        b.life -= dt;
        b.container.y += b.vy * dt;
        b.container.setAlpha(import_phaser.default.Math.Clamp(b.life / (b.maxLife * 0.45), 0, 1));
        if (b.life <= 0) {
          b.container.destroy();
          this.floatingBadges.splice(i, 1);
        }
      }
      if (this.screen === "playing" && !this.resyncOpen) {
        this.updateCourierMovement(dt);
        this.updateDrones(dt);
        this.updatePowerup(dt);
      } else if (this.screen === "title") {
        this.updateDronesVisualOnly(dt);
        const pt = this.getWorldPointForPos(this.courierPos);
        this.courier.setPosition(pt.x, pt.y);
        this.playCourierAnim("courier_idle", 1);
      }
      this.drawDynamicTubesAndEscalators();
      this.drawFxOverlay();
    }
    updateCourierMovement(dt) {
      if (this.glitchImmunity > 0) this.glitchImmunity -= dt;
      if (this.interactTimer > 0) this.interactTimer -= dt;
      let moveDir = 0;
      if (this.cursors && this.keys) {
        if (this.cursors.left.isDown || this.keys.A.isDown || this.cursors.up.isDown || this.keys.W.isDown) {
          moveDir -= 1;
        }
        if (this.cursors.right.isDown || this.keys.D.isDown || this.cursors.down.isDown || this.keys.S.isDown) {
          moveDir += 1;
        }
      }
      const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        const ax = pad.axes[0] || 0;
        if (ax < -0.35 || pad.buttons[14]?.pressed) moveDir = -1;
        else if (ax > 0.35 || pad.buttons[15]?.pressed) moveDir = 1;
        const btnA = Boolean(pad.buttons[0]?.pressed);
        if (btnA && !this.gamepadActionLatch) {
          this.gamepadActionLatch = true;
          this.triggerPrimaryAction();
        } else if (!btnA) {
          this.gamepadActionLatch = false;
        }
      }
      if (moveDir !== 0) {
        this.targetWalkTier = null;
      } else if (this.targetWalkTier !== null) {
        const diff = this.targetWalkTier - this.courierPos;
        if (Math.abs(diff) <= 0.04) {
          this.courierPos = this.targetWalkTier;
          this.targetWalkTier = null;
        } else {
          moveDir = Math.sign(diff);
        }
      }
      const tiersPerSec = 2.45;
      if (moveDir !== 0 && !this.parcelAnimating) {
        const nextPos = import_phaser.default.Math.Clamp(this.courierPos + moveDir * tiersPerSec * dt, 0, 6);
        if (this.targetWalkTier !== null) {
          if (moveDir > 0 && nextPos >= this.targetWalkTier || moveDir < 0 && nextPos <= this.targetWalkTier) {
            this.courierPos = this.targetWalkTier;
            this.targetWalkTier = null;
          } else {
            this.courierPos = nextPos;
          }
        } else {
          this.courierPos = nextPos;
        }
        this.facingRight = moveDir > 0;
      }
      const newTier = Math.round(this.courierPos);
      if (newTier !== this.currentTier) {
        const stepDelta = newTier - this.currentTier;
        this.currentTier = newTier;
        this.onTierChanged(stepDelta);
      }
      const pt = this.getWorldPointForPos(this.courierPos);
      this.courier.setPosition(pt.x, pt.y);
      this.courier.setFlipX(!this.facingRight);
      if (this.interactTimer > 0) {
        this.playCourierAnim("courier_interact", 1);
      } else if (moveDir !== 0 && !this.parcelAnimating) {
        const runMeta = this.animMeta["courier_run"];
        const speedPx = tiersPerSec * 180;
        const cycleSec = runMeta?.cycleSeconds ?? 0.6;
        const stride = runMeta?.strideHeights ?? 1.8;
        const rate = import_phaser.default.Math.Clamp(speedPx * cycleSec / (stride * 92), 0.75, 1.85);
        this.playCourierAnim("courier_run", rate);
      } else {
        this.playCourierAnim("courier_idle", 1);
      }
      if (this.carrying && !this.parcelAnimating) {
        const carryOffsetX = this.facingRight ? 34 : -34;
        const bob = Math.sin(this.sceneTime * 7) * 2.5;
        this.parcelContainer.setPosition(pt.x + carryOffsetX, pt.y - 38 + bob);
      }
      if (!this.carrying && !this.parcelAnimating && Math.abs(this.courierPos - this.parcelTier) < 0.22) {
        this.pickUpParcel();
      }
      for (let i = 0; i < this.stepGlowRects.length; i++) {
        this.stepGlowRects[i].setAlpha(i === this.currentTier ? 1 : 0.48);
      }
    }
    onTierChanged(stepDelta) {
      if (!this.carrying) {
        this.emitHud();
        return;
      }
      this.parcelTier = this.currentTier;
      this.parcelValue = shiftDecimal(this.parcelValue, stepDelta);
      if (this.glitchedValue) {
        this.glitchedValue = shiftDecimal(this.glitchedValue, stepDelta);
      }
      const pt = this.getWorldPointForPos(this.courierPos);
      if (stepDelta > 0) {
        stationAudio.play("shift_mul");
        this.spawnFloatingBadge(pt.x, pt.y - 106, "\xD710", "#47e8ff");
      } else {
        stationAudio.play("shift_div");
        this.spawnFloatingBadge(pt.x, pt.y - 106, "\xF710", "#ffc44d");
      }
      this.updateParcelTagVisual();
      this.emitHud();
    }
    updateDronesVisualOnly(dt) {
      for (const d of this.drones) {
        d.phase += d.speed * dt;
        const prevX = d.sprite.x;
        d.sprite.x = d.baseX + Math.sin(d.phase) * d.ampX;
        d.sprite.y = d.baseY + Math.cos(d.phase * 1.6) * d.ampY;
        d.facingRight = d.sprite.x >= prevX;
        d.sprite.setFlipX(!d.facingRight);
      }
    }
    updateDrones(dt) {
      for (const d of this.drones) {
        d.phase += d.speed * dt;
        const prevX = d.sprite.x;
        d.sprite.x = d.baseX + Math.sin(d.phase) * d.ampX;
        d.sprite.y = d.baseY + Math.cos(d.phase * 1.6) * d.ampY;
        d.facingRight = d.sprite.x >= prevX;
        d.sprite.setFlipX(!d.facingRight);
        if (d.zapCooldown > 0) {
          d.zapCooldown -= dt;
          d.chargeTime = 0;
          continue;
        }
        if (this.carrying && !this.glitchedValue && this.glitchImmunity <= 0 && !this.parcelAnimating) {
          const dist = import_phaser.default.Math.Distance.Between(
            d.sprite.x,
            d.sprite.y,
            this.parcelContainer.x,
            this.parcelContainer.y - 20
          );
          if (dist < 92) {
            d.chargeTime += dt;
            if (d.chargeTime >= 0.36) {
              d.chargeTime = 0;
              d.zapCooldown = 5.5;
              this.glitchedValue = scrambleDecimal(this.parcelValue);
              stationAudio.play("glitch");
              this.cameras.main.shake(120, 4e-3);
              this.updateParcelTagVisual();
              this.spawnFloatingBadge(this.parcelContainer.x, this.parcelContainer.y - 95, "DIGIT GLITCHED!", "#ff6257");
              this.emitFeedback("Glitch Drone scrambled a digit! Press F or tap FIX GLITCH to re-sync.", "warn");
              this.emitHud();
            }
          } else {
            d.chargeTime = Math.max(0, d.chargeTime - dt * 2);
          }
        } else {
          d.chargeTime = 0;
        }
      }
    }
    updatePowerup(dt) {
      if (this.powerupActive) {
        const t = this.tiers[this.powerupTier];
        this.powerupContainer.setPosition(t.x, t.y + Math.sin(this.sceneTime * 4.5) * 6);
        this.powerupSprite.rotation = Math.sin(this.sceneTime * 2.4) * 0.14;
        if (Math.abs(this.courierPos - this.powerupTier) < 0.32) {
          this.powerupActive = false;
          this.powerupContainer.setVisible(false);
          this.autoScanners = Math.min(2, this.autoScanners + 1);
          this.powerupSpawnTimer = 14;
          stationAudio.play("powerup");
          this.spawnFloatingBadge(t.x, t.y - 84, "+1 AUTO-SCANNER!", "#ffc44d");
          this.emitFeedback("Auto-Scanner collected! Press E or tap AUTO-SCAN to instantly solve.", "success");
          this.emitHud();
        }
        return;
      }
      if (this.autoScanners < 2) {
        this.powerupSpawnTimer -= dt;
        if (this.powerupSpawnTimer <= 0) {
          const candidates = [0, 1, 2, 3, 4, 5, 6].filter(
            (idx) => Math.abs(idx - this.currentTier) >= 2 && idx !== this.activeProblem.targetTier
          );
          const pick = candidates[Math.floor(this.sceneTime * 13 % candidates.length)] ?? 3;
          this.powerupTier = pick;
          this.powerupActive = true;
          const t = this.tiers[pick];
          this.powerupContainer.setPosition(t.x, t.y).setVisible(true);
        }
      }
    }
    getWorldPointForPos(pos) {
      const clamped = import_phaser.default.Math.Clamp(pos, 0, 6);
      const i0 = Math.floor(clamped);
      const i1 = Math.min(6, i0 + 1);
      const frac = clamped - i0;
      const t0 = this.tiers[i0];
      const t1 = this.tiers[i1];
      return {
        x: import_phaser.default.Math.Linear(t0.x, t1.x, frac),
        y: import_phaser.default.Math.Linear(t0.y, t1.y, frac)
      };
    }
    drawDynamicTubesAndEscalators() {
      const g = this.tubeGfx;
      g.clear();
      g.fillStyle(795707, 0.72);
      g.fillRoundedRect(60, 84, WORLD_W - 120, 20, 10);
      g.lineStyle(2, 3725813, 0.45);
      g.strokeRoundedRect(60, 84, WORLD_W - 120, 20, 10);
      for (const p of this.tubePulses) {
        g.fillStyle(p.color, 0.75);
        g.fillRoundedRect(p.x - 18, 89, 36, 10, 5);
      }
      for (let i = 0; i < this.tiers.length; i++) {
        const t = this.tiers[i];
        const isTarget = this.activeProblem && i === this.activeProblem.targetTier;
        const isStart = this.activeProblem && i === this.activeProblem.startTier;
        const chuteBottom = t.y - 114;
        const color = isTarget ? 5109159 : isStart ? 4712703 : 2511989;
        const alpha = isTarget || isStart ? 0.55 : 0.24;
        g.fillStyle(597038, 0.45);
        g.fillRect(t.x - 8, 104, 16, Math.max(20, chuteBottom - 104));
        g.lineStyle(1.5, color, alpha);
        g.strokeRect(t.x - 8, 104, 16, Math.max(20, chuteBottom - 104));
      }
      const eg = this.escalatorGfx;
      eg.clear();
      for (let i = 0; i < 6; i++) {
        const a = this.tiers[i];
        const b = this.tiers[i + 1];
        const x1 = a.right - 2;
        const y1 = a.y + 4;
        const x2 = b.left + 2;
        const y2 = b.y + 4;
        eg.lineStyle(14, 860472, 0.94);
        eg.beginPath();
        eg.moveTo(x1, y1 + 8);
        eg.lineTo(x2, y2 + 8);
        eg.strokePath();
        eg.lineStyle(3, 3725813, 0.85);
        eg.beginPath();
        eg.moveTo(x1, y1);
        eg.lineTo(x2, y2);
        eg.strokePath();
        const steps = 4;
        for (let s = 0; s < steps; s++) {
          const u = (s / steps + this.escalatorScroll / 24) % 1;
          const px = import_phaser.default.Math.Linear(x1, x2, u);
          const py = import_phaser.default.Math.Linear(y1 + 6, y2 + 6, u);
          eg.fillStyle(4712703, 0.78);
          eg.fillCircle(px, py, 3);
        }
      }
    }
    drawFxOverlay() {
      const g = this.fxGfx;
      g.clear();
      for (const d of this.drones) {
        if (d.chargeTime > 0 && this.carrying) {
          const ratio = import_phaser.default.Math.Clamp(d.chargeTime / 0.36, 0, 1);
          g.lineStyle(2.5, 16736855, 0.55 + ratio * 0.45);
          g.strokeCircle(d.sprite.x, d.sprite.y, 26 + (1 - ratio) * 18);
          g.lineStyle(2, 16747586, 0.65);
          g.beginPath();
          g.moveTo(d.sprite.x, d.sprite.y);
          g.lineTo(this.parcelContainer.x, this.parcelContainer.y - 20);
          g.strokePath();
        }
      }
    }
    spawnFloatingBadge(x, y, text, colorHex) {
      const c = this.add.container(x, y).setDepth(20);
      const label = this.add.text(0, 0, text, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "18px",
        fontStyle: "bold",
        color: colorHex,
        stroke: "#061220",
        strokeThickness: 4
      }).setOrigin(0.5);
      c.add(label);
      this.floatingBadges.push({
        container: c,
        life: 0.95,
        maxLife: 0.95,
        vy: -56
      });
    }
    emitFeedback(text, tone) {
      gameEvents.emit("feedback", { text, tone });
    }
    emitHud() {
      const batch = BATCHES[this.batchIndex] ?? BATCHES[0];
      const startSym = this.activeProblem ? `${formatDecimal(this.activeProblem.startValue)} ${getUnitSymbol(this.activeProblem.startTier, this.activeProblem.category)}` : "";
      const targetSym = this.activeProblem ? getUnitSymbol(this.activeProblem.targetTier, this.activeProblem.category) : "";
      gameEvents.emit("hud", {
        screen: this.screen,
        batchIndex: this.batchIndex,
        totalBatches: BATCHES.length,
        batchName: batch.name,
        parcelIndex: this.parcelIndex,
        parcelsInBatch: batch.problems.length,
        score: this.score,
        highScore: this.highScore,
        streak: this.streak,
        multiplier: Math.min(4, 1 + Math.floor(Math.max(0, this.streak - 1) / 2)),
        missionText: `${startSym} \u2192 ${targetSym}`,
        missionCategory: batch.categoryLabel,
        carrying: this.carrying,
        atTargetTier: this.activeProblem ? this.currentTier === this.activeProblem.targetTier : false,
        glitched: this.glitchedValue !== null,
        autoScanners: this.autoScanners,
        currentTier: this.currentTier,
        targetTier: this.activeProblem ? this.activeProblem.targetTier : 3
      });
    }
    // ---- Debug / Test Handle Getters ----
    getDebugState() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: 3,
        batchIndex: this.batchIndex,
        parcelIndex: this.parcelIndex,
        streak: this.streak,
        currentTier: this.currentTier,
        targetTier: this.activeProblem ? this.activeProblem.targetTier : 3,
        carrying: this.carrying,
        glitched: this.glitchedValue !== null,
        autoScanners: this.autoScanners,
        player: {
          x: Math.round(this.courier ? this.courier.x : 0),
          y: Math.round(this.courier ? this.courier.y : 0),
          tier: this.currentTier
        }
      };
    }
    pauseSim() {
      this.isPausedSim = true;
    }
    resumeSim() {
      this.isPausedSim = false;
    }
  };

  // src/ui.ts
  function initUi(callbacks) {
    const titleOverlay = document.getElementById("title-overlay");
    const summaryOverlay = document.getElementById("summary-overlay");
    const resyncModal = document.getElementById("resync-modal");
    const hudTop = document.getElementById("hud-top");
    const hudBottom = document.getElementById("hud-bottom");
    const feedbackBanner = document.getElementById("feedback-banner");
    const hudBatch = document.getElementById("hud-batch");
    const hudParcels = document.getElementById("hud-parcels");
    const hudMissionLabel = document.getElementById("hud-mission-label");
    const hudMissionText = document.getElementById("hud-mission-text");
    const hudScore = document.getElementById("hud-score");
    const hudStreak = document.getElementById("hud-streak");
    const btnStart = document.getElementById("btn-start");
    const btnNextBatch = document.getElementById("btn-next-batch");
    const btnMute = document.getElementById("btn-mute");
    const btnLockIn = document.getElementById("btn-lockin");
    const btnResync = document.getElementById("btn-resync");
    const btnAutoScan = document.getElementById("btn-autoscan");
    const resyncDesc = document.getElementById("resync-desc");
    const resyncChoices = document.getElementById("resync-choices");
    const summaryBadge = document.getElementById("summary-badge");
    const summaryTitle = document.getElementById("summary-title");
    const summarySubtitle = document.getElementById("summary-subtitle");
    const summaryScore = document.getElementById("summary-score");
    const summaryAccuracy = document.getElementById("summary-accuracy");
    const summaryBest = document.getElementById("summary-best");
    const controlsHint = document.getElementById("controls-hint");
    const titleHow = document.getElementById("title-how");
    const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    if (isCoarse) {
      controlsHint.innerHTML = "<strong>Tap any step</strong> to ride escalators &nbsp;\u2022&nbsp; Tap <strong>LOCK IN</strong> at target scanner";
      titleHow.innerHTML = `
      <div><strong>Ride Escalators:</strong> Tap any step on the staircase to carry parcels across tiers.</div>
      <div><strong>Clear Customs:</strong> Tap <strong>LOCK IN</strong> when you reach the glowing target scanner.</div>
      <div><strong>Watch for Drones:</strong> Dodge glitch drones (or tap <strong>FIX GLITCH</strong>) &amp; grab Auto-Scanners!</div>
    `;
    }
    let feedbackTimer = null;
    function updateMuteLabel() {
      btnMute.textContent = stationAudio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    updateMuteLabel();
    function handleStartClick() {
      if (btnStart.disabled) return;
      titleOverlay.classList.add("hidden");
      callbacks.onStart();
    }
    btnStart.addEventListener("click", (e) => {
      e.stopPropagation();
      handleStartClick();
    });
    titleOverlay.addEventListener("click", () => {
      handleStartClick();
    });
    window.addEventListener("keydown", (e) => {
      if ((e.code === "Space" || e.code === "Enter") && !titleOverlay.classList.contains("hidden")) {
        e.preventDefault();
        handleStartClick();
      }
    });
    btnNextBatch.addEventListener("click", () => {
      summaryOverlay.classList.add("hidden");
      callbacks.onNextBatch();
    });
    btnMute.addEventListener("click", () => {
      stationAudio.unlockAndStartBgm();
      stationAudio.toggleMute();
      updateMuteLabel();
    });
    btnLockIn.addEventListener("click", () => callbacks.onLockIn());
    btnResync.addEventListener("click", () => callbacks.onOpenResync());
    btnAutoScan.addEventListener("click", () => callbacks.onAutoScan());
    gameEvents.on("ready", () => {
      btnStart.disabled = false;
      btnStart.textContent = "START DISPATCH";
    });
    gameEvents.on("hud", (snap) => {
      const playing = snap.screen === "playing";
      hudTop.classList.toggle("visible", playing);
      hudBottom.classList.toggle("visible", playing);
      if (snap.screen === "title") {
        titleOverlay.classList.remove("hidden");
        summaryOverlay.classList.add("hidden");
      } else if (snap.screen === "playing") {
        titleOverlay.classList.add("hidden");
        summaryOverlay.classList.add("hidden");
      }
      hudBatch.textContent = `${snap.batchIndex + 1}/${snap.totalBatches}`;
      hudParcels.textContent = `${snap.parcelIndex}/${snap.parcelsInBatch}`;
      hudMissionLabel.textContent = `${snap.missionCategory} CONVERSION`;
      hudMissionText.textContent = snap.missionText;
      hudScore.textContent = String(snap.score);
      hudStreak.textContent = `\xD7${snap.multiplier}`;
      btnLockIn.classList.toggle("hidden", !snap.carrying || snap.glitched);
      btnLockIn.textContent = snap.atTargetTier ? isCoarse ? "LOCK IN" : "LOCK IN (SPACE)" : isCoarse ? "SUBMIT" : "LOCK IN (SPACE)";
      btnResync.classList.toggle("hidden", !snap.carrying || !snap.glitched);
      btnResync.textContent = isCoarse ? "FIX GLITCH" : "FIX GLITCH (F)";
      btnAutoScan.classList.toggle("hidden", snap.autoScanners <= 0);
      btnAutoScan.textContent = isCoarse ? `AUTO-SCAN (${snap.autoScanners})` : `AUTO-SCAN \xD7${snap.autoScanners} (E)`;
    });
    gameEvents.on("feedback", ({ text, tone }) => {
      feedbackBanner.textContent = text;
      feedbackBanner.className = `show ${tone}`;
      if (feedbackTimer !== null) {
        window.clearTimeout(feedbackTimer);
      }
      feedbackTimer = window.setTimeout(() => {
        feedbackBanner.classList.remove("show");
      }, 3200);
    });
    gameEvents.on("resyncOpen", (prompt) => {
      const dirDesc = prompt.stepsDelta > 0 ? `${prompt.stepsDelta} step${prompt.stepsDelta > 1 ? "s" : ""} down (\xD7${Math.pow(10, prompt.stepsDelta)})` : prompt.stepsDelta < 0 ? `${Math.abs(prompt.stepsDelta)} step${Math.abs(prompt.stepsDelta) > 1 ? "s" : ""} up (\xF7${Math.pow(10, Math.abs(prompt.stepsDelta))})` : "same tier";
      resyncDesc.textContent = `Started at ${prompt.startDisplay} \u2192 moved ${dirDesc}. Pick the true value in ${prompt.currentUnit}:`;
      resyncChoices.innerHTML = "";
      prompt.choices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "resync-choice-btn";
        btn.textContent = choice.label;
        btn.addEventListener("click", () => {
          callbacks.onSubmitResync(choice.isCorrect);
        });
        resyncChoices.appendChild(btn);
      });
      resyncModal.classList.add("open");
    });
    gameEvents.on("resyncClose", () => {
      resyncModal.classList.remove("open");
    });
    gameEvents.on("summary", (snap) => {
      summaryBadge.textContent = snap.isFinalVictory ? "ALL BATCHES CLEARED!" : `BATCH ${snap.batchIndex + 1} OF ${snap.totalBatches} CLEARED`;
      summaryTitle.textContent = snap.isFinalVictory ? "STATION MASTER CERTIFIED" : `${snap.batchName.toUpperCase()} COMPLETE`;
      summarySubtitle.textContent = snap.isFinalVictory ? "You mastered metric conversions across Length, Mass, and Capacity!" : `All ${snap.parcelsCleared} parcels cleared through pneumatic customs!`;
      summaryScore.textContent = String(snap.score);
      summaryAccuracy.textContent = `${snap.accuracy}%`;
      summaryBest.textContent = String(snap.highScore);
      btnNextBatch.textContent = snap.isFinalVictory ? "PLAY AGAIN" : "NEXT BATCH";
      summaryOverlay.classList.remove("hidden");
    });
  }

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const savedBest = await loadState("metric_staircase_high_score", 0);
    const initialBest = Number.isFinite(savedBest) ? savedBest : 0;
    void stationAudio.init();
    const stationScene = new StationScene();
    stationScene.setHighScore(initialBest, (newBest) => {
      void saveState("metric_staircase_high_score", newBest);
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#07101c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [stationScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    initUi({
      onStart: () => stationScene.startNewGame(),
      onNextBatch: () => stationScene.startNextBatch(),
      onLockIn: () => stationScene.triggerPrimaryAction(),
      onOpenResync: () => stationScene.openResyncPrompt(),
      onSubmitResync: (ok) => stationScene.submitResyncChoice(ok),
      onAutoScan: () => stationScene.triggerAutoScan()
    });
    window.game = {
      get state() {
        return stationScene.getDebugState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stationScene.stepSimulation(dt);
        }
      },
      pause() {
        stationScene.pauseSim();
      },
      resume() {
        stationScene.resumeSim();
      },
      startGame() {
        stationScene.startNewGame();
      },
      nextBatch() {
        stationScene.startNextBatch();
      },
      moveToTier(tier) {
        stationScene.moveToTier(tier);
      },
      triggerAction() {
        stationScene.triggerPrimaryAction();
      },
      triggerAutoScan() {
        stationScene.triggerAutoScan();
      },
      submitResync(isCorrect) {
        stationScene.submitResyncChoice(isCorrect);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVNMY2Y2NS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3RhdGlvblNjZW5lLnRzIiwgIi4uL3NyYy9tZXRyaWNEYXRhLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2V2ZW50cy50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTdGF0aW9uU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TdGF0aW9uU2NlbmUnO1xuaW1wb3J0IHsgc3RhdGlvbkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBpbml0VWkgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBvZmZsaW5lIHNjaS1maSBmb250cyBiZWZvcmUgZHJhd2luZyBjYW52YXMgdHlwb2dyYXBoeVxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGdyYWNlZnVsbHkgaWYgZm9udCBsb2FkaW5nIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICAvLyBIeWRyYXRlIGxpZmV0aW1lIGJlc3Qgc2NvcmVcbiAgY29uc3Qgc2F2ZWRCZXN0ID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oJ21ldHJpY19zdGFpcmNhc2VfaGlnaF9zY29yZScsIDApO1xuICBjb25zdCBpbml0aWFsQmVzdCA9IE51bWJlci5pc0Zpbml0ZShzYXZlZEJlc3QpID8gc2F2ZWRCZXN0IDogMDtcblxuICAvLyBLaWNrIG9mZiBhdWRpbyBhc3NldCBwcmVsb2FkaW5nIGluIGJhY2tncm91bmRcbiAgdm9pZCBzdGF0aW9uQXVkaW8uaW5pdCgpO1xuXG4gIGNvbnN0IHN0YXRpb25TY2VuZSA9IG5ldyBTdGF0aW9uU2NlbmUoKTtcbiAgc3RhdGlvblNjZW5lLnNldEhpZ2hTY29yZShpbml0aWFsQmVzdCwgKG5ld0Jlc3QpID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnbWV0cmljX3N0YWlyY2FzZV9oaWdoX3Njb3JlJywgbmV3QmVzdCk7XG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTAxYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzdGF0aW9uU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIGluaXRVaSh7XG4gICAgb25TdGFydDogKCkgPT4gc3RhdGlvblNjZW5lLnN0YXJ0TmV3R2FtZSgpLFxuICAgIG9uTmV4dEJhdGNoOiAoKSA9PiBzdGF0aW9uU2NlbmUuc3RhcnROZXh0QmF0Y2goKSxcbiAgICBvbkxvY2tJbjogKCkgPT4gc3RhdGlvblNjZW5lLnRyaWdnZXJQcmltYXJ5QWN0aW9uKCksXG4gICAgb25PcGVuUmVzeW5jOiAoKSA9PiBzdGF0aW9uU2NlbmUub3BlblJlc3luY1Byb21wdCgpLFxuICAgIG9uU3VibWl0UmVzeW5jOiAob2spID0+IHN0YXRpb25TY2VuZS5zdWJtaXRSZXN5bmNDaG9pY2Uob2spLFxuICAgIG9uQXV0b1NjYW46ICgpID0+IHN0YXRpb25TY2VuZS50cmlnZ2VyQXV0b1NjYW4oKSxcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgZGVidWcvcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzdGF0aW9uU2NlbmUuZ2V0RGVidWdTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc3RhdGlvblNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc3RhdGlvblNjZW5lLnBhdXNlU2ltKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzdGF0aW9uU2NlbmUucmVzdW1lU2ltKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzdGF0aW9uU2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBuZXh0QmF0Y2goKSB7XG4gICAgICBzdGF0aW9uU2NlbmUuc3RhcnROZXh0QmF0Y2goKTtcbiAgICB9LFxuICAgIG1vdmVUb1RpZXIodGllcjogbnVtYmVyKSB7XG4gICAgICBzdGF0aW9uU2NlbmUubW92ZVRvVGllcih0aWVyKTtcbiAgICB9LFxuICAgIHRyaWdnZXJBY3Rpb24oKSB7XG4gICAgICBzdGF0aW9uU2NlbmUudHJpZ2dlclByaW1hcnlBY3Rpb24oKTtcbiAgICB9LFxuICAgIHRyaWdnZXJBdXRvU2NhbigpIHtcbiAgICAgIHN0YXRpb25TY2VuZS50cmlnZ2VyQXV0b1NjYW4oKTtcbiAgICB9LFxuICAgIHN1Ym1pdFJlc3luYyhpc0NvcnJlY3Q6IGJvb2xlYW4pIHtcbiAgICAgIHN0YXRpb25TY2VuZS5zdWJtaXRSZXN5bmNDaG9pY2UoaXNDb3JyZWN0KTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIEJBVENIRVMsXG4gIE1FVFJJQ19TVEVQUyxcbiAgYnVpbGRSZXN5bmNQcm9tcHQsXG4gIGRlY2ltYWxzRXF1YWwsXG4gIGZvcm1hdERlY2ltYWwsXG4gIGdldEJhc2VVbml0TmFtZSxcbiAgZ2V0VW5pdFN5bWJvbCxcbiAgc2NyYW1ibGVEZWNpbWFsLFxuICBzaGlmdERlY2ltYWwsXG59IGZyb20gJy4uL21ldHJpY0RhdGEnO1xuaW1wb3J0IHsgc3RhdGlvbkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZ2FtZUV2ZW50cyB9IGZyb20gJy4uL2V2ZW50cyc7XG5pbXBvcnQgeyBEZWNpbWFsVmFsdWUsIE1ldHJpY1Byb2JsZW0sIFVuaXRDYXRlZ29yeSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgV09STERfVyA9IDEyODA7XG5jb25zdCBXT1JMRF9IID0gNzIwO1xuXG5pbnRlcmZhY2UgVGllckxheW91dCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjsgLy8gY2VudGVyIHhcbiAgeTogbnVtYmVyOyAvLyB0b3Agc3VyZmFjZSB5XG4gIGxlZnQ6IG51bWJlcjtcbiAgcmlnaHQ6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIERyb25lRW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBiYXNlWDogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xuICBhbXBYOiBudW1iZXI7XG4gIGFtcFk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgemFwQ29vbGRvd246IG51bWJlcjtcbiAgY2hhcmdlVGltZTogbnVtYmVyO1xuICBmYWNpbmdSaWdodDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQmFkZ2Uge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVHViZVB1bHNlIHtcbiAgeDogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQW5pbU1ldGEge1xuICBvcmlnaW46IFtudW1iZXIsIG51bWJlcl07XG4gIGN5Y2xlU2Vjb25kcz86IG51bWJlcjtcbiAgc3RyaWRlSGVpZ2h0cz86IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFN0YXRpb25TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdGllcnM6IFRpZXJMYXlvdXRbXSA9IFtdO1xuICBwcml2YXRlIGFuaW1NZXRhOiBSZWNvcmQ8c3RyaW5nLCBBbmltTWV0YT4gPSB7fTtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0dWJlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVzY2FsYXRvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzY2FubmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzY2FubmVyTGFzZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNjYW5uZXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjYW5uZXJTdWJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJ0TWFya2VyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBTdGVwIGxhYmVscyB1cGRhdGVkIHBlciB1bml0IGNhdGVnb3J5XG4gIHByaXZhdGUgc3RlcFVuaXRUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHN0ZXBHbG93UmVjdHM6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGVbXSA9IFtdO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgY291cmllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcGFyY2VsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYXJjZWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFyY2VsVGFnQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFyY2VsVGFnVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBhcmNlbFN1YlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHBvd2VydXBDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBvd2VydXBTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcG93ZXJ1cEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHBvd2VydXBUaWVyID0gLTE7XG4gIHByaXZhdGUgcG93ZXJ1cFNwYXduVGltZXIgPSA5O1xuXG4gIHByaXZhdGUgZHJvbmVzOiBEcm9uZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdCYWRnZXM6IEZsb2F0aW5nQmFkZ2VbXSA9IFtdO1xuICBwcml2YXRlIHR1YmVQdWxzZXM6IFR1YmVQdWxzZVtdID0gW107XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwdWJsaWMgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ3N1bW1hcnknIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBoaWdoU2NvcmUgPSAwO1xuICBwdWJsaWMgYmF0Y2hJbmRleCA9IDA7XG4gIHB1YmxpYyBwYXJjZWxJbmRleCA9IDA7XG4gIHB1YmxpYyBzdHJlYWsgPSAwO1xuICBwdWJsaWMgYXV0b1NjYW5uZXJzID0gMTsgLy8gc3RhcnQgd2l0aCAxIGF1dG8tc2Nhbm5lciBzbyBwbGF5ZXJzIGNhbiBleHBlcmllbmNlIGl0IGVhcmx5XG5cbiAgcHJpdmF0ZSBiYXRjaEF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBiYXRjaENsZWFycyA9IDA7XG5cbiAgLy8gQ291cmllciBjb250aW51b3VzIHBvc2l0aW9uIGluIHRpZXIgc3BhY2UgWzAuLjZdXG4gIHByaXZhdGUgY291cmllclBvcyA9IDMuMDtcbiAgcHJpdmF0ZSBjdXJyZW50VGllciA9IDM7XG4gIHByaXZhdGUgdGFyZ2V0V2Fsa1RpZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZhY2luZ1JpZ2h0ID0gdHJ1ZTtcbiAgcHJpdmF0ZSBjdXJyZW50QW5pbSA9ICcnO1xuICBwcml2YXRlIGludGVyYWN0VGltZXIgPSAwO1xuICBwcml2YXRlIGlzUGF1c2VkU2ltID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzeW5jT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHBhcmNlbEFuaW1hdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGVzY2FsYXRvclNjcm9sbCA9IDA7XG4gIHByaXZhdGUgc2NlbmVUaW1lID0gMDtcblxuICAvLyBBY3RpdmUgcGFyY2VsIHN0YXRlXG4gIHByaXZhdGUgYWN0aXZlUHJvYmxlbSE6IE1ldHJpY1Byb2JsZW07XG4gIHByaXZhdGUgcGFyY2VsVGllciA9IDM7XG4gIHByaXZhdGUgcGFyY2VsVmFsdWU6IERlY2ltYWxWYWx1ZSA9IHsgbWFudGlzc2E6IDEsIGV4cDogMCB9O1xuICBwcml2YXRlIGdsaXRjaGVkVmFsdWU6IERlY2ltYWxWYWx1ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNhcnJ5aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZ2xpdGNoSW1tdW5pdHkgPSAwO1xuXG4gIC8vIElucHV0XG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXMhOiB7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBFTlRFUjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBGOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgZ2FtZXBhZEFjdGlvbkxhdGNoID0gZmFsc2U7XG5cbiAgLy8gQ2FsbGJhY2tzXG4gIHByaXZhdGUgb25QZXJzaXN0U2NvcmU/OiAoc2NvcmU6IG51bWJlcikgPT4gdm9pZDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3RhdGlvblNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIaWdoU2NvcmUoaHM6IG51bWJlciwgcGVyc2lzdENiOiAoc2NvcmU6IG51bWJlcikgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMuaGlnaFNjb3JlID0gaHM7XG4gICAgdGhpcy5vblBlcnNpc3RTY29yZSA9IHBlcnNpc3RDYjtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGF0aW9uX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdGF0aW9uX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFyY2VsJywgJ2Fzc2V0cy9zcHJpdGVzL3BhcmNlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2F1dG9fc2Nhbm5lcicsICdhc3NldHMvc3ByaXRlcy9hdXRvX3NjYW5uZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3VyaWVyX2ZhbGxiYWNrJywgJ2Fzc2V0cy9jb3VyaWVyX2lkbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkcm9uZV9mYWxsYmFjaycsICdhc3NldHMvZHJvbmVfaWRsZS5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5wYWNrKCdjb3VyaWVyX2lkbGVfcGFjaycsICdhc3NldHMvY291cmllcl9pZGxlL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdjb3VyaWVyX3J1bl9wYWNrJywgJ2Fzc2V0cy9jb3VyaWVyX3J1bi9wYWNrLmpzb24nKTtcbiAgICB0aGlzLmxvYWQucGFjaygnY291cmllcl9pbnRlcmFjdF9wYWNrJywgJ2Fzc2V0cy9jb3VyaWVyX2ludGVyYWN0L3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdkcm9uZV9ob3Zlcl9wYWNrJywgJ2Fzc2V0cy9kcm9uZV9ob3Zlci9wYWNrLmpzb24nKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzICYgY291bnRlcnMgY2xlYW5seSBmb3Igc2NlbmUucmVzdGFydCgpXG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmF1dG9TY2FubmVycyA9IDE7XG4gICAgdGhpcy5iYXRjaEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmJhdGNoQ2xlYXJzID0gMDtcbiAgICB0aGlzLmNhcnJ5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5nbGl0Y2hlZFZhbHVlID0gbnVsbDtcbiAgICB0aGlzLmlzUGF1c2VkU2ltID0gZmFsc2U7XG4gICAgdGhpcy5yZXN5bmNPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5wYXJjZWxBbmltYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmZsb2F0aW5nQmFkZ2VzID0gW107XG4gICAgdGhpcy5kcm9uZXMgPSBbXTtcbiAgICB0aGlzLnN0ZXBVbml0VGV4dHMgPSBbXTtcbiAgICB0aGlzLnN0ZXBHbG93UmVjdHMgPSBbXTtcbiAgICB0aGlzLnRpZXJzID0gW107XG5cbiAgICB0aGlzLnJlYWRBbmltTWV0YWRhdGEoKTtcbiAgICB0aGlzLmJ1aWxkVGllckdlb21ldHJ5KCk7XG4gICAgdGhpcy5idWlsZEJhY2tncm91bmQoKTtcbiAgICB0aGlzLmJ1aWxkUG5ldW1hdGljVHViZXMoKTtcbiAgICB0aGlzLmJ1aWxkU3RhaXJjYXNlUGxhdGZvcm1zKCk7XG4gICAgdGhpcy5idWlsZEN1c3RvbXNTY2FubmVyKCk7XG4gICAgdGhpcy5idWlsZENvdXJpZXIoKTtcbiAgICB0aGlzLmJ1aWxkUGFyY2VsKCk7XG4gICAgdGhpcy5idWlsZFBvd2VydXAoKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcblxuICAgIC8vIFNlZWQgdHViZSBwdWxzZXNcbiAgICB0aGlzLnR1YmVQdWxzZXMgPSBbXG4gICAgICB7IHg6IDE0MCwgc3BlZWQ6IDE1MCwgY29sb3I6IDB4NDdlOGZmIH0sXG4gICAgICB7IHg6IDUyMCwgc3BlZWQ6IDE4NSwgY29sb3I6IDB4NDVlOGIwIH0sXG4gICAgICB7IHg6IDkyMCwgc3BlZWQ6IDE2NSwgY29sb3I6IDB4ZmZjNDRkIH0sXG4gICAgXTtcblxuICAgIC8vIExvYWQgZmlyc3QgYmF0Y2ggdmlzdWFsbHkgaW4gYmFja2dyb3VuZCBmb3IgbGl2ZSB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLmJhdGNoSW5kZXggPSAwO1xuICAgIHRoaXMucGFyY2VsSW5kZXggPSAwO1xuICAgIHRoaXMubG9hZFByb2JsZW1WaXN1YWwoQkFUQ0hFU1swXS5wcm9ibGVtc1swXSwgZmFsc2UpO1xuICAgIHRoaXMuc3Bhd25Ecm9uZXNGb3JCYXRjaChCQVRDSEVTWzBdKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIGdhbWVFdmVudHMuZW1pdCgncmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVhZEFuaW1NZXRhZGF0YSgpOiB2b2lkIHtcbiAgICBjb25zdCBrZXlzID0gWydjb3VyaWVyX2lkbGUnLCAnY291cmllcl9ydW4nLCAnY291cmllcl9pbnRlcmFjdCcsICdkcm9uZV9ob3ZlciddO1xuICAgIGZvciAoY29uc3QgayBvZiBrZXlzKSB7XG4gICAgICBjb25zdCBqc29uID0gdGhpcy5jYWNoZS5qc29uLmdldChgJHtrfV9fYW5pbXNgKTtcbiAgICAgIGlmIChqc29uICYmIEFycmF5LmlzQXJyYXkoanNvbi5vcmlnaW4pKSB7XG4gICAgICAgIHRoaXMuYW5pbU1ldGFba10gPSB7XG4gICAgICAgICAgb3JpZ2luOiBbanNvbi5vcmlnaW5bMF0sIGpzb24ub3JpZ2luWzFdXSxcbiAgICAgICAgICBjeWNsZVNlY29uZHM6IHR5cGVvZiBqc29uLmN5Y2xlU2Vjb25kcyA9PT0gJ251bWJlcicgPyBqc29uLmN5Y2xlU2Vjb25kcyA6IHVuZGVmaW5lZCxcbiAgICAgICAgICBzdHJpZGVIZWlnaHRzOiB0eXBlb2YganNvbi5zdHJpZGVIZWlnaHRzID09PSAnbnVtYmVyJyA/IGpzb24uc3RyaWRlSGVpZ2h0cyA6IHVuZGVmaW5lZCxcbiAgICAgICAgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYW5pbU1ldGFba10gPSB7XG4gICAgICAgICAgb3JpZ2luOiBrID09PSAnZHJvbmVfaG92ZXInID8gWzAuNSwgMC41XSA6IFswLjUsIDAuOThdLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaWVyR2VvbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRYID0gMTI4O1xuICAgIGNvbnN0IHN0ZXBEeCA9IDE3MC42NjtcbiAgICBjb25zdCBzdGFydFkgPSAyNjQ7XG4gICAgY29uc3Qgc3RlcER5ID0gNTY7XG4gICAgY29uc3QgcGxhdFcgPSAxMjY7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDc7IGkrKykge1xuICAgICAgY29uc3QgY3ggPSBNYXRoLnJvdW5kKHN0YXJ0WCArIGkgKiBzdGVwRHgpO1xuICAgICAgY29uc3QgeSA9IHN0YXJ0WSArIGkgKiBzdGVwRHk7XG4gICAgICB0aGlzLnRpZXJzLnB1c2goe1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHksXG4gICAgICAgIGxlZnQ6IGN4IC0gcGxhdFcgLyAyLFxuICAgICAgICByaWdodDogY3ggKyBwbGF0VyAvIDIsXG4gICAgICAgIHdpZHRoOiBwbGF0VyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMiwgJ3N0YXRpb25fYmcnKS5zZXREZXB0aCgwKTtcbiAgICAvLyBTdWJ0bGUgZGFyayBhdG1vc3BoZXJpYyB0aW50IHNvIG5lb24gc3RhaXJjYXNlICYgcGFyY2VscyBwb3Agd2l0aCBoaWdoIGNvbnRyYXN0XG4gICAgdGhpcy5iZ0ltYWdlLnNldFRpbnQoMHg5YmI3Y2MpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBuZXVtYXRpY1R1YmVzKCk6IHZvaWQge1xuICAgIHRoaXMudHViZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5lc2NhbGF0b3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGFpcmNhc2VQbGF0Zm9ybXMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNRVRSSUNfU1RFUFMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBNRVRSSUNfU1RFUFNbaV07XG4gICAgICBjb25zdCB0ID0gdGhpcy50aWVyc1tpXTtcblxuICAgICAgLy8gUGlsbGFyIHN1cHBvcnQgY29sdW1uIGRvd24gdG8gZmxvb3JcbiAgICAgIGNvbnN0IHBpbGxhckggPSBXT1JMRF9IIC0gdC55ICsgNDA7XG4gICAgICBjb25zdCBwaWxsYXIgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHQueCwgdC55ICsgcGlsbGFySCAvIDIgKyAxMiwgdC53aWR0aCAtIDI4LCBwaWxsYXJILCAweDBiMTcyOCwgMC43OClcbiAgICAgICAgLnNldERlcHRoKDQpO1xuICAgICAgcGlsbGFyLnNldFN0cm9rZVN0eWxlKDEsIHN0ZXAuYWNjZW50SGV4LCAwLjIyKTtcblxuICAgICAgLy8gTWFpbiBwbGF0Zm9ybSBib2R5XG4gICAgICBjb25zdCBkZWNrID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSh0LngsIHQueSArIDIwLCB0LndpZHRoLCA0MCwgMHgxMDIzM2EsIDAuOTYpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcbiAgICAgIGRlY2suc2V0U3Ryb2tlU3R5bGUoMiwgc3RlcC5hY2NlbnRIZXgsIDAuNjUpO1xuXG4gICAgICAvLyBUb3AgZ2xvd2luZyBuZW9uIHJhaWxcbiAgICAgIGNvbnN0IHJhaWwgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHQueCwgdC55ICsgMiwgdC53aWR0aCAtIDQsIDUsIHN0ZXAuYWNjZW50SGV4LCAwLjk1KVxuICAgICAgICAuc2V0RGVwdGgoNik7XG4gICAgICB0aGlzLnN0ZXBHbG93UmVjdHMucHVzaChyYWlsKTtcblxuICAgICAgLy8gU3RlcCBzeW1ib2wgYmFkZ2UgKGssIGgsIGRhLCBiYXNlLCBkLCBjLCBtKVxuICAgICAgY29uc3Qgc3ltVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHQueCwgdC55ICsgMTYsIHN0ZXAuc3ltYm9sLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBzdGVwLnN5bWJvbCA9PT0gJ2Jhc2UnID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBzdGVwLmFjY2VudENzcyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDcpO1xuICAgICAgc3ltVGV4dC5zZXRTaGFkb3coMCwgMCwgc3RlcC5hY2NlbnRDc3MsIDYsIGZhbHNlLCB0cnVlKTtcblxuICAgICAgLy8gUHJlZml4ICsgYWN0aXZlIHVuaXQgbGFiZWwgZGlyZWN0bHkgdW5kZXIgc3ltYm9sXG4gICAgICBjb25zdCB1bml0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHQueCwgdC55ICsgMzIsIHN0ZXAucHJlZml4LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjY2JlOGY4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDcpO1xuICAgICAgdGhpcy5zdGVwVW5pdFRleHRzLnB1c2godW5pdFRleHQpO1xuXG4gICAgICAvLyBJbnRlcmFjdGl2ZSBjbGljay90YXAgem9uZSBjb3ZlcmluZyBwbGF0Zm9ybSArIGFpcnNwYWNlIGFib3ZlIGl0XG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUodC54LCB0LnkgLSAzNiwgdC53aWR0aCArIDI2LCAxMzYpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgLnNldERlcHRoKDE5KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJlc3luY09wZW4gfHwgdGhpcy5wYXJjZWxBbmltYXRpbmcpIHJldHVybjtcbiAgICAgICAgc3RhdGlvbkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlVGllclRhcChpKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSB4MTAgLyBcdTAwRjcxMCBlZHVjYXRpb25hbCBkaXJlY3Rpb24gZ3VpZGVzIGFsb25nIHRoZSBzdGFpcmNhc2VcbiAgICBjb25zdCBndWlkZURvd24gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoODUwLCAyMjQsICdET1dOIFNURVAgPSBcdTAwRDcxMCAgXHUyMTk4Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM0N2U4ZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDgsIDIwLCAzNiwgMC44MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNik7XG4gICAgZ3VpZGVEb3duLnNldEFscGhhKDAuOTIpO1xuXG4gICAgY29uc3QgZ3VpZGVVcCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCg0MzAsIDYyMiwgJ1x1MjE5NiAgVVAgU1RFUCA9IFx1MDBGNzEwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmM0NGQnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDgsIDIwLCAzNiwgMC44MiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNik7XG4gICAgZ3VpZGVVcC5zZXRBbHBoYSgwLjkyKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDdXN0b21zU2Nhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLnNjYW5uZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBTY2FubmVyIGFyY2ggZnJhbWVcbiAgICBjb25zdCBsZWZ0UG9zdCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgtNDYsIC01NCwgOCwgMTA4LCAweDE2MzI0ZCwgMC45NSk7XG4gICAgbGVmdFBvc3Quc2V0U3Ryb2tlU3R5bGUoMS41LCAweDRkZjVhNywgMC44NSk7XG4gICAgY29uc3QgcmlnaHRQb3N0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDQ2LCAtNTQsIDgsIDEwOCwgMHgxNjMyNGQsIDAuOTUpO1xuICAgIHJpZ2h0UG9zdC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4NGRmNWE3LCAwLjg1KTtcbiAgICBjb25zdCB0b3BCYXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgLTEwOCwgMTA4LCAyNCwgMHgwYzIyMzgsIDAuOTYpO1xuICAgIHRvcEJhci5zZXRTdHJva2VTdHlsZSgyLCAweDRkZjVhNywgMC45NSk7XG5cbiAgICAvLyBUcmFuc2x1Y2VudCBzY2FubmVyIGZpZWxkXG4gICAgY29uc3QgZmllbGQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgLTUyLCA4NCwgOTYsIDB4NGRmNWE3LCAwLjExKTtcblxuICAgIC8vIEFuaW1hdGVkIGxhc2VyIHN3ZWVwIGxpbmVcbiAgICB0aGlzLnNjYW5uZXJMYXNlciA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAtNTIsIDg0LCAzLCAweDRkZjVhNywgMC45KTtcblxuICAgIHRoaXMuc2Nhbm5lckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDgsICdUQVJHRVQ6IG1tJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM4ZWZmYzgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc2Nhbm5lclN1YkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMzAsICdDVVNUT01TIFNDQU5ORVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzRkZjVhNycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMTgsIDMyLCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc2Nhbm5lckNvbnRhaW5lci5hZGQoW1xuICAgICAgZmllbGQsXG4gICAgICB0aGlzLnNjYW5uZXJMYXNlcixcbiAgICAgIGxlZnRQb3N0LFxuICAgICAgcmlnaHRQb3N0LFxuICAgICAgdG9wQmFyLFxuICAgICAgdGhpcy5zY2FubmVyTGFiZWwsXG4gICAgICB0aGlzLnNjYW5uZXJTdWJMYWJlbCxcbiAgICBdKTtcblxuICAgIC8vIFN1YnRsZSBzdGFydC10aWVyIGRyb3AgaW5kaWNhdG9yXG4gICAgdGhpcy5zdGFydE1hcmtlciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg3KTtcbiAgICBjb25zdCBkcm9wUmluZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAtNCwgNzIsIDYsIDB4NDdlOGZmLCAwLjcpO1xuICAgIGNvbnN0IGRyb3BUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMjQsICdEUk9QIFRVQkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdjZWVmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMTgsIDMyLCAwLjc4KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YXJ0TWFya2VyLmFkZChbZHJvcFJpbmcsIGRyb3BUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ291cmllcigpOiB2b2lkIHtcbiAgICBjb25zdCBoYXNJZGxlID0gdGhpcy5hbmltcy5leGlzdHMoJ2NvdXJpZXJfaWRsZScpO1xuICAgIGNvbnN0IHN0YXJ0VGV4ID0gaGFzSWRsZSA/ICdjb3VyaWVyX2lkbGVfX2YwMDAnIDogJ2NvdXJpZXJfZmFsbGJhY2snO1xuICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRXb3JsZFBvaW50Rm9yUG9zKHRoaXMuY291cmllclBvcyk7XG5cbiAgICB0aGlzLmNvdXJpZXIgPSB0aGlzLmFkZC5zcHJpdGUocHQueCwgcHQueSwgc3RhcnRUZXgpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnBsYXlDb3VyaWVyQW5pbSgnY291cmllcl9pZGxlJyk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlDb3VyaWVyQW5pbShhbmltS2V5OiBzdHJpbmcsIHNwZWVkU2NhbGUgPSAxKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudEFuaW0gPT09IGFuaW1LZXkpIHtcbiAgICAgIGlmICh0aGlzLmNvdXJpZXIuYW5pbXMuaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuY291cmllci5hbmltcy50aW1lU2NhbGUgPSBzcGVlZFNjYWxlO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmN1cnJlbnRBbmltID0gYW5pbUtleTtcbiAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YVthbmltS2V5XTtcbiAgICBpZiAobWV0YSkge1xuICAgICAgdGhpcy5jb3VyaWVyLnNldE9yaWdpbihtZXRhLm9yaWdpblswXSwgbWV0YS5vcmlnaW5bMV0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvdXJpZXIuc2V0T3JpZ2luKDAuNSwgMC45OCk7XG4gICAgfVxuICAgIHRoaXMuY291cmllci5zZXRTY2FsZSgxKTtcblxuICAgIGlmICh0aGlzLmFuaW1zLmV4aXN0cyhhbmltS2V5KSkge1xuICAgICAgdGhpcy5jb3VyaWVyLnBsYXkoYW5pbUtleSwgdHJ1ZSk7XG4gICAgICB0aGlzLmNvdXJpZXIuYW5pbXMudGltZVNjYWxlID0gc3BlZWRTY2FsZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUGFyY2VsKCk6IHZvaWQge1xuICAgIHRoaXMucGFyY2VsQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEzKTtcbiAgICB0aGlzLnBhcmNlbFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC0xOCwgJ3BhcmNlbCcpLnNldFNjYWxlKDAuMik7XG5cbiAgICB0aGlzLnBhcmNlbFRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnBhcmNlbFRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTU2LCAnNC41IG0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5wYXJjZWxTdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC03NiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNDdlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnBhcmNlbENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5wYXJjZWxTcHJpdGUsXG4gICAgICB0aGlzLnBhcmNlbFRhZ0JnLFxuICAgICAgdGhpcy5wYXJjZWxUYWdUZXh0LFxuICAgICAgdGhpcy5wYXJjZWxTdWJUZXh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBvd2VydXAoKTogdm9pZCB7XG4gICAgdGhpcy5wb3dlcnVwQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDExKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBoYWxvID0gdGhpcy5hZGQuY2lyY2xlKDAsIC0zMiwgMjYsIDB4ZmZjNDRkLCAwLjE2KTtcbiAgICBoYWxvLnNldFN0cm9rZVN0eWxlKDIsIDB4NDdlOGZmLCAwLjcpO1xuICAgIHRoaXMucG93ZXJ1cFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIC0zMiwgJ2F1dG9fc2Nhbm5lcicpLnNldFNjYWxlKDAuMTgpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC02NCwgJ0FVVE8tU0NBTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkNjcwJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LCAxOCwgMzIsIDAuODYpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucG93ZXJ1cENvbnRhaW5lci5hZGQoW2hhbG8sIHRoaXMucG93ZXJ1cFNwcml0ZSwgbGFiZWxdKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW5wdXQua2V5Ym9hcmQpIHJldHVybjtcbiAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICB0aGlzLmtleXMgPSB7XG4gICAgICBBOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICBTUEFDRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIEVOVEVSOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgRjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkYpLFxuICAgICAgRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgIH07XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudHJpZ2dlclByaW1hcnlBY3Rpb24oKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudHJpZ2dlclByaW1hcnlBY3Rpb24oKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUYnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmNhcnJ5aW5nICYmIHRoaXMuZ2xpdGNoZWRWYWx1ZSAmJiAhdGhpcy5yZXN5bmNPcGVuKSB7XG4gICAgICAgIHRoaXMub3BlblJlc3luY1Byb21wdCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24tRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnRyaWdnZXJBdXRvU2NhbigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhbWVyYXMgfHwgIXRoaXMuY2FtZXJhcy5tYWluKSByZXR1cm47XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHZpZXdXIC8gV09STERfVywgdmlld0ggLyBXT1JMRF9IKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAvIDIsIFdPUkxEX0ggLyAyKTtcblxuICAgIC8vIEVuc3VyZSBiYWNrZ3JvdW5kIGZpbGxzIHRoZSBlbnRpcmUgdmlld3BvcnQgd2l0aCBubyBsZXR0ZXJib3ggYmFyc1xuICAgIGNvbnN0IHZpc2libGVXID0gdmlld1cgLyB6b29tO1xuICAgIGNvbnN0IHZpc2libGVIID0gdmlld0ggLyB6b29tO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh2aXNpYmxlVyAvIHRoaXMuYmdJbWFnZS53aWR0aCwgdmlzaWJsZUggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KSAqIDEuMDQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihXT1JMRF9XIC8gMiwgV09STERfSCAvIDIpO1xuICB9XG5cbiAgLy8gLS0tLSBQdWJsaWMgR2FtZSBGbG93IENvbnRyb2xzIC0tLS1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHN0YXRpb25BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHN0YXRpb25BdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJhdGNoSW5kZXggPSAwO1xuICAgIHRoaXMuYXV0b1NjYW5uZXJzID0gMTtcbiAgICB0aGlzLnN0YXJ0QmF0Y2goMCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0QmF0Y2goKTogdm9pZCB7XG4gICAgc3RhdGlvbkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc3RhdGlvbkF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMuYmF0Y2hJbmRleCArIDEgPCBCQVRDSEVTLmxlbmd0aCkge1xuICAgICAgdGhpcy5iYXRjaEluZGV4ICs9IDE7XG4gICAgICB0aGlzLmF1dG9TY2FubmVycyA9IE1hdGgubWluKDIsIHRoaXMuYXV0b1NjYW5uZXJzICsgMSk7XG4gICAgICB0aGlzLnN0YXJ0QmF0Y2godGhpcy5iYXRjaEluZGV4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVzdGFydCBmdWxsIGxvb3AgZnJvbSBCYXRjaCAxXG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuYmF0Y2hJbmRleCA9IDA7XG4gICAgICB0aGlzLmF1dG9TY2FubmVycyA9IDE7XG4gICAgICB0aGlzLnN0YXJ0QmF0Y2goMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJhdGNoKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmF0Y2ggPSBCQVRDSEVTW2lkeF07XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXJjZWxJbmRleCA9IDA7XG4gICAgdGhpcy5iYXRjaEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmJhdGNoQ2xlYXJzID0gMDtcbiAgICB0aGlzLnJlc3luY09wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnBhcmNlbEFuaW1hdGluZyA9IGZhbHNlO1xuICAgIHRoaXMucG93ZXJ1cEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucG93ZXJ1cENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnBvd2VydXBTcGF3blRpbWVyID0gODtcblxuICAgIGdhbWVFdmVudHMuZW1pdCgncmVzeW5jQ2xvc2UnKTtcbiAgICB0aGlzLnNwYXduRHJvbmVzRm9yQmF0Y2goYmF0Y2gpO1xuICAgIHRoaXMubG9hZFByb2JsZW1WaXN1YWwoYmF0Y2gucHJvYmxlbXNbMF0sIHRydWUpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHRoaXMuZW1pdEZlZWRiYWNrKGBCYXRjaCAke2JhdGNoLmlkfTogJHtiYXRjaC5uYW1lfSBcdTIwMTQgJHtiYXRjaC5zdWJ0aXRsZX1gLCAnaW5mbycpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRyb25lc0ZvckJhdGNoKGJhdGNoOiB0eXBlb2YgQkFUQ0hFU1tudW1iZXJdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHJvbmVzKSB7XG4gICAgICBkLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZHJvbmVzID0gW107XG5cbiAgICBjb25zdCBoYXNBbmltID0gdGhpcy5hbmltcy5leGlzdHMoJ2Ryb25lX2hvdmVyJyk7XG4gICAgY29uc3QgdGV4ID0gaGFzQW5pbSA/ICdkcm9uZV9ob3Zlcl9fZjAwMCcgOiAnZHJvbmVfZmFsbGJhY2snO1xuICAgIGNvbnN0IG1ldGEgPSB0aGlzLmFuaW1NZXRhWydkcm9uZV9ob3ZlciddO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBiYXRjaC5kcm9uZUNvdW50OyBpKyspIHtcbiAgICAgIC8vIFNwcmVhZCBkcm9uZXMgYWNyb3NzIGRpZmZlcmVudCBzdGFpcmNhc2UgY29ycmlkb3JzXG4gICAgICBjb25zdCBsYW5lVGllciA9IE1hdGgubWluKDUsIE1hdGgubWF4KDEsIDEgKyBNYXRoLnJvdW5kKCgoaSArIDAuNSkgLyBiYXRjaC5kcm9uZUNvdW50KSAqIDQuNSkpKTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnRpZXJzW2xhbmVUaWVyXTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuc3ByaXRlKHQueCwgdC55IC0gMTA1LCB0ZXgpLnNldERlcHRoKDE0KTtcbiAgICAgIHNwLnNldE9yaWdpbihtZXRhID8gbWV0YS5vcmlnaW5bMF0gOiAwLjUsIG1ldGEgPyBtZXRhLm9yaWdpblsxXSA6IDAuNSk7XG4gICAgICBzcC5zZXRTY2FsZSgxKTtcbiAgICAgIGlmIChoYXNBbmltKSB7XG4gICAgICAgIHNwLnBsYXkoJ2Ryb25lX2hvdmVyJyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZHJvbmVzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICBiYXNlWDogdC54LFxuICAgICAgICBiYXNlWTogdC55IC0gOTgsXG4gICAgICAgIGFtcFg6IDExNSArIChpICUgMikgKiA0NSxcbiAgICAgICAgYW1wWTogMjYsXG4gICAgICAgIHBoYXNlOiBpICogMi4xLFxuICAgICAgICBzcGVlZDogKGJhdGNoLmRyb25lU3BlZWQgLyAxMDApICogKDAuOTUgKyBpICogMC4xNCksXG4gICAgICAgIHphcENvb2xkb3duOiAyLjUgKyBpICogMS4yLFxuICAgICAgICBjaGFyZ2VUaW1lOiAwLFxuICAgICAgICBmYWNpbmdSaWdodDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9hZFByb2JsZW1WaXN1YWwocHJvYmxlbTogTWV0cmljUHJvYmxlbSwgYW5pbWF0ZURyb3A6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVByb2JsZW0gPSBwcm9ibGVtO1xuICAgIHRoaXMucGFyY2VsVGllciA9IHByb2JsZW0uc3RhcnRUaWVyO1xuICAgIHRoaXMucGFyY2VsVmFsdWUgPSB7IC4uLnByb2JsZW0uc3RhcnRWYWx1ZSB9O1xuICAgIHRoaXMuZ2xpdGNoZWRWYWx1ZSA9IG51bGw7XG4gICAgdGhpcy5jYXJyeWluZyA9IGZhbHNlO1xuICAgIHRoaXMuZ2xpdGNoSW1tdW5pdHkgPSAxLjU7XG4gICAgdGhpcy50YXJnZXRXYWxrVGllciA9IG51bGw7XG5cbiAgICAvLyBVcGRhdGUgc3RlcCB1bml0IGxhYmVscyBmb3IgY3VycmVudCBjYXRlZ29yeVxuICAgIHRoaXMudXBkYXRlU3RlcFVuaXRMYWJlbHMocHJvYmxlbS5jYXRlZ29yeSk7XG5cbiAgICAvLyBQb3NpdGlvbiBjdXN0b21zIHNjYW5uZXIgb24gdGFyZ2V0IHRpZXJcbiAgICBjb25zdCB0YXJnZXRUID0gdGhpcy50aWVyc1twcm9ibGVtLnRhcmdldFRpZXJdO1xuICAgIHRoaXMuc2Nhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbih0YXJnZXRULngsIHRhcmdldFQueSk7XG4gICAgY29uc3QgdGFyZ2V0VW5pdCA9IGdldFVuaXRTeW1ib2wocHJvYmxlbS50YXJnZXRUaWVyLCBwcm9ibGVtLmNhdGVnb3J5KTtcbiAgICB0aGlzLnNjYW5uZXJMYWJlbC5zZXRUZXh0KGBUQVJHRVQ6ICR7dGFyZ2V0VW5pdH1gKTtcblxuICAgIC8vIFBvc2l0aW9uIHN0YXJ0IGRyb3AgdHViZSBtYXJrZXJcbiAgICBjb25zdCBzdGFydFQgPSB0aGlzLnRpZXJzW3Byb2JsZW0uc3RhcnRUaWVyXTtcbiAgICB0aGlzLnN0YXJ0TWFya2VyLnNldFBvc2l0aW9uKHN0YXJ0VC54LCBzdGFydFQueSk7XG5cbiAgICAvLyBQbGFjZSBjb3VyaWVyIG5lYXIgc3RhcnQgdGllciBpZiBub3QgYWxyZWFkeSBjbG9zZVxuICAgIGlmICghYW5pbWF0ZURyb3ApIHtcbiAgICAgIHRoaXMuY291cmllclBvcyA9IHByb2JsZW0uc3RhcnRUaWVyO1xuICAgICAgdGhpcy5jdXJyZW50VGllciA9IHByb2JsZW0uc3RhcnRUaWVyO1xuICAgIH1cblxuICAgIC8vIFBsYWNlIHBhcmNlbCBhdCBzdGFydCB0aWVyXG4gICAgdGhpcy51cGRhdGVQYXJjZWxUYWdWaXN1YWwoKTtcbiAgICB0aGlzLnBhcmNlbENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucGFyY2VsQ29udGFpbmVyLnNldFNjYWxlKDEpO1xuXG4gICAgaWYgKGFuaW1hdGVEcm9wKSB7XG4gICAgICB0aGlzLnBhcmNlbEFuaW1hdGluZyA9IHRydWU7XG4gICAgICB0aGlzLnBhcmNlbENvbnRhaW5lci5zZXRQb3NpdGlvbihzdGFydFQueCwgOTQpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5wYXJjZWxDb250YWluZXIsXG4gICAgICAgIHk6IHN0YXJ0VC55LFxuICAgICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgICBlYXNlOiAnQm91bmNlLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5wYXJjZWxBbmltYXRpbmcgPSBmYWxzZTtcbiAgICAgICAgICAvLyBBdXRvLXBpY2t1cCBpZiBjb3VyaWVyIGlzIGFscmVhZHkgc3RhbmRpbmcgb24gc3RhcnRUaWVyXG4gICAgICAgICAgaWYgKHRoaXMuY3VycmVudFRpZXIgPT09IHRoaXMucGFyY2VsVGllciAmJiAhdGhpcy5jYXJyeWluZykge1xuICAgICAgICAgICAgdGhpcy5waWNrVXBQYXJjZWwoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wYXJjZWxDb250YWluZXIuc2V0UG9zaXRpb24oc3RhcnRULngsIHN0YXJ0VC55KTtcbiAgICB9XG5cbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RlcFVuaXRMYWJlbHMoY2F0ZWdvcnk6IFVuaXRDYXRlZ29yeSk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUVUUklDX1NURVBTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB1bml0ID0gZ2V0VW5pdFN5bWJvbChpLCBjYXRlZ29yeSk7XG4gICAgICBjb25zdCBsYWJlbCA9IGkgPT09IDMgPyBgJHtnZXRCYXNlVW5pdE5hbWUoY2F0ZWdvcnkpfSAoJHt1bml0fSlgIDogYCR7TUVUUklDX1NURVBTW2ldLnByZWZpeH0gKCR7dW5pdH0pYDtcbiAgICAgIHRoaXMuc3RlcFVuaXRUZXh0c1tpXS5zZXRUZXh0KGxhYmVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcmNlbFRhZ1Zpc3VhbCgpOiB2b2lkIHtcbiAgICBjb25zdCB1bml0ID0gZ2V0VW5pdFN5bWJvbCh0aGlzLnBhcmNlbFRpZXIsIHRoaXMuYWN0aXZlUHJvYmxlbS5jYXRlZ29yeSk7XG4gICAgY29uc3QgZGlzcGxheVZhbCA9IHRoaXMuZ2xpdGNoZWRWYWx1ZSA/PyB0aGlzLnBhcmNlbFZhbHVlO1xuICAgIGNvbnN0IHRleHQgPSBgJHtmb3JtYXREZWNpbWFsKGRpc3BsYXlWYWwpfSAke3VuaXR9YDtcbiAgICB0aGlzLnBhcmNlbFRhZ1RleHQuc2V0VGV4dCh0ZXh0KTtcblxuICAgIGNvbnN0IGlzR2xpdGNoZWQgPSB0aGlzLmdsaXRjaGVkVmFsdWUgIT09IG51bGw7XG4gICAgY29uc3QgYXRUYXJnZXQgPSB0aGlzLmNhcnJ5aW5nICYmIHRoaXMucGFyY2VsVGllciA9PT0gdGhpcy5hY3RpdmVQcm9ibGVtLnRhcmdldFRpZXI7XG5cbiAgICBsZXQgYm9yZGVySGV4ID0gMHg0N2U4ZmY7XG4gICAgbGV0IGZpbGxIZXggPSAweDA5MTgyYjtcbiAgICBsZXQgc3ViU3RyID0gdGhpcy5jYXJyeWluZyA/ICdDQVJSWUlORycgOiAnUElDSyBVUCc7XG4gICAgbGV0IHN1YkNvbG9yID0gJyM0N2U4ZmYnO1xuXG4gICAgaWYgKGlzR2xpdGNoZWQpIHtcbiAgICAgIGJvcmRlckhleCA9IDB4ZmY1YTUwO1xuICAgICAgZmlsbEhleCA9IDB4MmIwYzEyO1xuICAgICAgc3ViU3RyID0gJ0dMSVRDSEVEISBGSVggKEYpJztcbiAgICAgIHN1YkNvbG9yID0gJyNmZjdiNzMnO1xuICAgIH0gZWxzZSBpZiAoYXRUYXJnZXQpIHtcbiAgICAgIGJvcmRlckhleCA9IDB4NGRmNWE3O1xuICAgICAgZmlsbEhleCA9IDB4MDkyODFkO1xuICAgICAgc3ViU3RyID0gJ1JFQURZIFx1MjAxNCBMT0NLIElOISc7XG4gICAgICBzdWJDb2xvciA9ICcjNmNmZmJkJztcbiAgICB9XG5cbiAgICB0aGlzLnBhcmNlbFN1YlRleHQuc2V0VGV4dChzdWJTdHIpLnNldENvbG9yKHN1YkNvbG9yKTtcblxuICAgIGNvbnN0IHcgPSBNYXRoLm1heCg5MiwgdGhpcy5wYXJjZWxUYWdUZXh0LndpZHRoICsgMjQpO1xuICAgIGNvbnN0IGggPSAzMDtcbiAgICB0aGlzLnBhcmNlbFRhZ0JnLmNsZWFyKCk7XG4gICAgdGhpcy5wYXJjZWxUYWdCZy5maWxsU3R5bGUoZmlsbEhleCwgMC45NCk7XG4gICAgdGhpcy5wYXJjZWxUYWdCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtNTYgLSBoIC8gMiwgdywgaCwgNyk7XG4gICAgdGhpcy5wYXJjZWxUYWdCZy5saW5lU3R5bGUoMiwgYm9yZGVySGV4LCAwLjk1KTtcbiAgICB0aGlzLnBhcmNlbFRhZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLTU2IC0gaCAvIDIsIHcsIGgsIDcpO1xuICB9XG5cbiAgLy8gLS0tLSBQbGF5ZXIgTW92ZW1lbnQgJiBBY3Rpb25zIC0tLS1cblxuICBwdWJsaWMgbW92ZVRvVGllcih0aWVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJlc3luY09wZW4gfHwgdGhpcy5wYXJjZWxBbmltYXRpbmcpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZCh0aWVyKSwgMCwgNik7XG4gICAgdGhpcy50YXJnZXRXYWxrVGllciA9IGNsYW1wZWQ7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRpZXJUYXAodGllcjogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gSWYgdGFwcGluZyBjdXJyZW50IHRpZXIgd2hpbGUgY2FycnlpbmcgYXQgdGFyZ2V0LCB0cmlnZ2VyIGxvY2staW4hXG4gICAgaWYgKHRoaXMuY3VycmVudFRpZXIgPT09IHRpZXIgJiYgdGhpcy5jYXJyeWluZyAmJiB0aWVyID09PSB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllciAmJiAhdGhpcy5nbGl0Y2hlZFZhbHVlKSB7XG4gICAgICB0aGlzLnRyaWdnZXJQcmltYXJ5QWN0aW9uKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIElmIHRhcHBpbmcgY3VycmVudCB0aWVyIHdoaWxlIGdsaXRjaGVkLCBvcGVuIHJlc3luYyFcbiAgICBpZiAodGhpcy5jdXJyZW50VGllciA9PT0gdGllciAmJiB0aGlzLmNhcnJ5aW5nICYmIHRoaXMuZ2xpdGNoZWRWYWx1ZSkge1xuICAgICAgdGhpcy5vcGVuUmVzeW5jUHJvbXB0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudGFyZ2V0V2Fsa1RpZXIgPSB0aWVyO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJQcmltYXJ5QWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucmVzeW5jT3BlbiB8fCB0aGlzLnBhcmNlbEFuaW1hdGluZykgcmV0dXJuO1xuICAgIHN0YXRpb25BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgLy8gSWYgbm90IGNhcnJ5aW5nIGFuZCBzdGFuZGluZyBvbiBwYXJjZWwgdGllciAtPiBwaWNrIHVwXG4gICAgaWYgKCF0aGlzLmNhcnJ5aW5nKSB7XG4gICAgICBpZiAodGhpcy5jdXJyZW50VGllciA9PT0gdGhpcy5wYXJjZWxUaWVyKSB7XG4gICAgICAgIHRoaXMucGlja1VwUGFyY2VsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRhcmdldFdhbGtUaWVyID0gdGhpcy5wYXJjZWxUaWVyO1xuICAgICAgICB0aGlzLmVtaXRGZWVkYmFjaygnTW92aW5nIHRvIHBpY2sgdXAgdGhlIHBhcmNlbCEnLCAnaW5mbycpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFBsYXkgaW50ZXJhY3QgZ2VzdHVyZSBhbmltYXRpb25cbiAgICB0aGlzLmludGVyYWN0VGltZXIgPSAwLjQ1O1xuICAgIHRoaXMucGxheUNvdXJpZXJBbmltKCdjb3VyaWVyX2ludGVyYWN0JywgMSk7XG5cbiAgICAvLyBTdWJtaXQgYXQgY3VycmVudCB0aWVyXG4gICAgdGhpcy5iYXRjaEF0dGVtcHRzICs9IDE7XG5cbiAgICAvLyAxLiBDaGVjayB3cm9uZyB0aWVyXG4gICAgaWYgKHRoaXMuY3VycmVudFRpZXIgIT09IHRoaXMuYWN0aXZlUHJvYmxlbS50YXJnZXRUaWVyKSB7XG4gICAgICBjb25zdCB0YXJnZXRVbml0ID0gZ2V0VW5pdFN5bWJvbCh0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllciwgdGhpcy5hY3RpdmVQcm9ibGVtLmNhdGVnb3J5KTtcbiAgICAgIGNvbnN0IGN1cnJVbml0ID0gZ2V0VW5pdFN5bWJvbCh0aGlzLmN1cnJlbnRUaWVyLCB0aGlzLmFjdGl2ZVByb2JsZW0uY2F0ZWdvcnkpO1xuICAgICAgdGhpcy5ib3VuY2VQYXJjZWxCYWNrKFxuICAgICAgICBgV3JvbmcgdGllciEgVGFyZ2V0IGlzICR7dGFyZ2V0VW5pdH0gKCR7TUVUUklDX1NURVBTW3RoaXMuYWN0aXZlUHJvYmxlbS50YXJnZXRUaWVyXS5wcmVmaXh9KSwgeW91IGFyZSBvbiAke2N1cnJVbml0fS4gUGFyY2VsIGJvdW5jZWQgYmFjayFgXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIGlmIGdsaXRjaGVkXG4gICAgaWYgKHRoaXMuZ2xpdGNoZWRWYWx1ZSAhPT0gbnVsbCAmJiAhZGVjaW1hbHNFcXVhbCh0aGlzLmdsaXRjaGVkVmFsdWUsIHRoaXMucGFyY2VsVmFsdWUpKSB7XG4gICAgICBjb25zdCBleHBlY3RlZCA9IGAke2Zvcm1hdERlY2ltYWwodGhpcy5wYXJjZWxWYWx1ZSl9ICR7Z2V0VW5pdFN5bWJvbCh0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllciwgdGhpcy5hY3RpdmVQcm9ibGVtLmNhdGVnb3J5KX1gO1xuICAgICAgdGhpcy5ib3VuY2VQYXJjZWxCYWNrKFxuICAgICAgICBgR2xpdGNoZWQgZGlnaXQgcmVqZWN0ZWQhIFRydWUgdmFsdWUgaXMgJHtleHBlY3RlZH0gXHUyMDE0IGZpeCBnbGl0Y2hlcyB3aXRoIFJFLVNZTkMgYmVmb3JlIGxvY2tpbmcgaW4hYFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAzLiBWYWxpZCBjbGVhciFcbiAgICB0aGlzLmNsZWFyQ3VycmVudFBhcmNlbChmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgb3BlblJlc3luY1Byb21wdCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FycnlpbmcgfHwgIXRoaXMuZ2xpdGNoZWRWYWx1ZSB8fCB0aGlzLnJlc3luY09wZW4pIHJldHVybjtcbiAgICB0aGlzLnJlc3luY09wZW4gPSB0cnVlO1xuICAgIGNvbnN0IHByb21wdCA9IGJ1aWxkUmVzeW5jUHJvbXB0KFxuICAgICAgdGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VmFsdWUsXG4gICAgICB0aGlzLmFjdGl2ZVByb2JsZW0uc3RhcnRUaWVyLFxuICAgICAgdGhpcy5wYXJjZWxUaWVyLFxuICAgICAgdGhpcy5hY3RpdmVQcm9ibGVtLmNhdGVnb3J5LFxuICAgICAgdGhpcy5nbGl0Y2hlZFZhbHVlXG4gICAgKTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ3Jlc3luY09wZW4nLCBwcm9tcHQpO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdFJlc3luY0Nob2ljZShpc0NvcnJlY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucmVzeW5jT3BlbikgcmV0dXJuO1xuICAgIHRoaXMucmVzeW5jT3BlbiA9IGZhbHNlO1xuICAgIGdhbWVFdmVudHMuZW1pdCgncmVzeW5jQ2xvc2UnKTtcblxuICAgIGlmIChpc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuZ2xpdGNoZWRWYWx1ZSA9IG51bGw7XG4gICAgICB0aGlzLmdsaXRjaEltbXVuaXR5ID0gMi42O1xuICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgIHRoaXMudXBkYXRlSGlnaFNjb3JlKCk7XG4gICAgICBzdGF0aW9uQXVkaW8ucGxheSgncmVzeW5jJyk7XG4gICAgICB0aGlzLnVwZGF0ZVBhcmNlbFRhZ1Zpc3VhbCgpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nQmFkZ2UodGhpcy5jb3VyaWVyLngsIHRoaXMuY291cmllci55IC0gMTEwLCAnUkUtU1lOQ0VEICs1MCcsICcjNGRmNWE3Jyk7XG4gICAgICB0aGlzLmVtaXRGZWVkYmFjaygnTGFiZWwgcmUtc3luY2VkISBQcm9jZWVkIHRvIHRoZSBjdXN0b21zIHNjYW5uZXIuJywgJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJvdW5jZVBhcmNlbEJhY2soJ0luY29ycmVjdCByZS1zeW5jIHZhbHVlISBQYXJjZWwgYm91bmNlZCBiYWNrIHRvIHN0YXJ0IGZvciBhIHJldHJ5LicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQXV0b1NjYW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5yZXN5bmNPcGVuIHx8IHRoaXMucGFyY2VsQW5pbWF0aW5nKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYXV0b1NjYW5uZXJzIDw9IDApIHtcbiAgICAgIHRoaXMuZW1pdEZlZWRiYWNrKCdObyBBdXRvLVNjYW5uZXIgY2hhcmdlcyEgQ29sbGVjdCBmbG9hdGluZyBnb2xkZW4gc2Nhbm5lcnMgb24gdGhlIHN0YWlyY2FzZS4nLCAnd2FybicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGF0aW9uQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1dG9TY2FubmVycyAtPSAxO1xuICAgIHRoaXMuYmF0Y2hBdHRlbXB0cyArPSAxO1xuXG4gICAgLy8gQXV0by1zb2x2ZTogY2xlYXIgZ2xpdGNoLCBzbmFwIHBhcmNlbCB0byB0YXJnZXQgdGllciB3aXRoIGNvcnJlY3QgdmFsdWVcbiAgICB0aGlzLmNhcnJ5aW5nID0gZmFsc2U7XG4gICAgdGhpcy5nbGl0Y2hlZFZhbHVlID0gbnVsbDtcbiAgICB0aGlzLnBhcmNlbFRpZXIgPSB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllcjtcbiAgICB0aGlzLnBhcmNlbFZhbHVlID0gc2hpZnREZWNpbWFsKFxuICAgICAgdGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VmFsdWUsXG4gICAgICB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllciAtIHRoaXMuYWN0aXZlUHJvYmxlbS5zdGFydFRpZXJcbiAgICApO1xuICAgIGNvbnN0IHRhcmdldFQgPSB0aGlzLnRpZXJzW3RoaXMuYWN0aXZlUHJvYmxlbS50YXJnZXRUaWVyXTtcbiAgICB0aGlzLnBhcmNlbENvbnRhaW5lci5zZXRQb3NpdGlvbih0YXJnZXRULngsIHRhcmdldFQueSk7XG4gICAgdGhpcy51cGRhdGVQYXJjZWxUYWdWaXN1YWwoKTtcblxuICAgIHN0YXRpb25BdWRpby5wbGF5KCdwb3dlcnVwJyk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nQmFkZ2UodGFyZ2V0VC54LCB0YXJnZXRULnkgLSA5NiwgJ0FVVE8tU0NBTk5FRCEnLCAnI2ZmYzQ0ZCcpO1xuICAgIHRoaXMuY2xlYXJDdXJyZW50UGFyY2VsKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwaWNrVXBQYXJjZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY2FycnlpbmcpIHJldHVybjtcbiAgICB0aGlzLmNhcnJ5aW5nID0gdHJ1ZTtcbiAgICBzdGF0aW9uQXVkaW8ucGxheSgncGlja3VwJyk7XG4gICAgdGhpcy51cGRhdGVQYXJjZWxUYWdWaXN1YWwoKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdCYWRnZSh0aGlzLmNvdXJpZXIueCwgdGhpcy5jb3VyaWVyLnkgLSAxMDIsICdQQVJDRUwgTE9BREVEJywgJyM0N2U4ZmYnKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJDdXJyZW50UGFyY2VsKHZpYUF1dG9TY2FuOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXJjZWxBbmltYXRpbmcgPSB0cnVlO1xuICAgIHRoaXMuY2FycnlpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJhdGNoQ2xlYXJzICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICBjb25zdCBtdWx0ID0gTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3IoKHRoaXMuc3RyZWFrIC0gMSkgLyAyKSk7XG4gICAgY29uc3QgcHRzID0gMTAwICogbXVsdDtcbiAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICB0aGlzLnVwZGF0ZUhpZ2hTY29yZSgpO1xuXG4gICAgY29uc3Qgc3RhcnRTdHIgPSBgJHtmb3JtYXREZWNpbWFsKHRoaXMuYWN0aXZlUHJvYmxlbS5zdGFydFZhbHVlKX0gJHtnZXRVbml0U3ltYm9sKFxuICAgICAgdGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VGllcixcbiAgICAgIHRoaXMuYWN0aXZlUHJvYmxlbS5jYXRlZ29yeVxuICAgICl9YDtcbiAgICBjb25zdCBlbmRTdHIgPSBgJHtmb3JtYXREZWNpbWFsKHRoaXMucGFyY2VsVmFsdWUpfSAke2dldFVuaXRTeW1ib2woXG4gICAgICB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllcixcbiAgICAgIHRoaXMuYWN0aXZlUHJvYmxlbS5jYXRlZ29yeVxuICAgICl9YDtcblxuICAgIHN0YXRpb25BdWRpby5wbGF5KCdjbGVhcicpO1xuICAgIGNvbnN0IHRhcmdldFQgPSB0aGlzLnRpZXJzW3RoaXMuYWN0aXZlUHJvYmxlbS50YXJnZXRUaWVyXTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdCYWRnZSh0YXJnZXRULngsIHRhcmdldFQueSAtIDExOCwgYCske3B0c30gQ0xFQVJFRCFgLCAnIzRkZjVhNycpO1xuICAgIHRoaXMuZW1pdEZlZWRiYWNrKFxuICAgICAgYCR7dmlhQXV0b1NjYW4gPyAnQXV0by1TY2FubmVkISAnIDogJ0N1c3RvbXMgQ2xlYXJlZCEgJ30ke3N0YXJ0U3RyfSA9ICR7ZW5kU3RyfWAsXG4gICAgICAnc3VjY2VzcydcbiAgICApO1xuXG4gICAgLy8gV2hpc2sgcGFyY2VsIHVwIGludG8gcG5ldW1hdGljIHR1YmVcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5wYXJjZWxDb250YWluZXIsXG4gICAgICB5OiA4OCxcbiAgICAgIHNjYWxlWDogMC41NSxcbiAgICAgIHNjYWxlWTogMC41NSxcbiAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhcmNlbEFuaW1hdGluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRQYXJjZWwoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGJvdW5jZVBhcmNlbEJhY2socmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBhcmNlbEFuaW1hdGluZyA9IHRydWU7XG4gICAgdGhpcy5jYXJyeWluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmdsaXRjaGVkVmFsdWUgPSBudWxsO1xuICAgIHN0YXRpb25BdWRpby5wbGF5KCdib3VuY2UnKTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDYpO1xuICAgIHRoaXMuZW1pdEZlZWRiYWNrKHJlYXNvbiwgJ2Vycm9yJyk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nQmFkZ2UodGhpcy5jb3VyaWVyLngsIHRoaXMuY291cmllci55IC0gMTA4LCAnQk9VTkNFRCBCQUNLIScsICcjZmY2MjU3Jyk7XG5cbiAgICAvLyBSZXNldCB2YWx1ZSBhbmQgYXJjIGJhY2sgdG8gc3RhcnQgdGllclxuICAgIGNvbnN0IHN0YXJ0VCA9IHRoaXMudGllcnNbdGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VGllcl07XG4gICAgdGhpcy5wYXJjZWxUaWVyID0gdGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VGllcjtcbiAgICB0aGlzLnBhcmNlbFZhbHVlID0geyAuLi50aGlzLmFjdGl2ZVByb2JsZW0uc3RhcnRWYWx1ZSB9O1xuICAgIHRoaXMudXBkYXRlUGFyY2VsVGFnVmlzdWFsKCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5wYXJjZWxDb250YWluZXIsXG4gICAgICB4OiBzdGFydFQueCxcbiAgICAgIHk6IHN0YXJ0VC55LFxuICAgICAgZHVyYXRpb246IDQ4MCxcbiAgICAgIGVhc2U6ICdCb3VuY2UuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGFyY2VsQW5pbWF0aW5nID0gZmFsc2U7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRUaWVyID09PSB0aGlzLnBhcmNlbFRpZXIpIHtcbiAgICAgICAgICB0aGlzLnBpY2tVcFBhcmNlbCgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvTmV4dFBhcmNlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBiYXRjaCA9IEJBVENIRVNbdGhpcy5iYXRjaEluZGV4XTtcbiAgICBpZiAodGhpcy5wYXJjZWxJbmRleCArIDEgPCBiYXRjaC5wcm9ibGVtcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMucGFyY2VsSW5kZXggKz0gMTtcbiAgICAgIHRoaXMubG9hZFByb2JsZW1WaXN1YWwoYmF0Y2gucHJvYmxlbXNbdGhpcy5wYXJjZWxJbmRleF0sIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBCYXRjaCBjb21wbGV0ZSFcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3N1bW1hcnknO1xuICAgICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgICB0aGlzLmJhdGNoQXR0ZW1wdHMgPiAwXG4gICAgICAgICAgPyBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHRoaXMuYmF0Y2hDbGVhcnMgLyB0aGlzLmJhdGNoQXR0ZW1wdHMpICogMTAwKSlcbiAgICAgICAgICA6IDEwMDtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdzdW1tYXJ5Jywge1xuICAgICAgICBiYXRjaEluZGV4OiB0aGlzLmJhdGNoSW5kZXgsXG4gICAgICAgIHRvdGFsQmF0Y2hlczogQkFUQ0hFUy5sZW5ndGgsXG4gICAgICAgIGJhdGNoTmFtZTogYmF0Y2gubmFtZSxcbiAgICAgICAgaXNGaW5hbFZpY3Rvcnk6IHRoaXMuYmF0Y2hJbmRleCArIDEgPj0gQkFUQ0hFUy5sZW5ndGgsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgICBhY2N1cmFjeSxcbiAgICAgICAgcGFyY2Vsc0NsZWFyZWQ6IGJhdGNoLnByb2JsZW1zLmxlbmd0aCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGlnaFNjb3JlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMub25QZXJzaXN0U2NvcmU/Lih0aGlzLmhpZ2hTY29yZSk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLSBTaW11bGF0aW9uIFVwZGF0ZSAtLS0tXG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkU2ltKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NlbmVUaW1lICs9IGR0O1xuICAgIHRoaXMuZXNjYWxhdG9yU2Nyb2xsID0gKHRoaXMuZXNjYWxhdG9yU2Nyb2xsICsgZHQgKiA0NCkgJSAyNDtcblxuICAgIC8vIEFuaW1hdGUgc2Nhbm5lciBsYXNlciBzd2VlcFxuICAgIGlmICh0aGlzLnNjYW5uZXJMYXNlcikge1xuICAgICAgdGhpcy5zY2FubmVyTGFzZXIueSA9IC01MiArIE1hdGguc2luKHRoaXMuc2NlbmVUaW1lICogNC4yKSAqIDQwO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0dWJlIHB1bHNlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnR1YmVQdWxzZXMpIHtcbiAgICAgIHAueCArPSBwLnNwZWVkICogZHQ7XG4gICAgICBpZiAocC54ID4gV09STERfVyAtIDcwKSBwLnggPSA3MDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgYmFkZ2VzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdCYWRnZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmZsb2F0aW5nQmFkZ2VzW2ldO1xuICAgICAgYi5saWZlIC09IGR0O1xuICAgICAgYi5jb250YWluZXIueSArPSBiLnZ5ICogZHQ7XG4gICAgICBiLmNvbnRhaW5lci5zZXRBbHBoYShQaGFzZXIuTWF0aC5DbGFtcChiLmxpZmUgLyAoYi5tYXhMaWZlICogMC40NSksIDAsIDEpKTtcbiAgICAgIGlmIChiLmxpZmUgPD0gMCkge1xuICAgICAgICBiLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdCYWRnZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnJlc3luY09wZW4pIHtcbiAgICAgIHRoaXMudXBkYXRlQ291cmllck1vdmVtZW50KGR0KTtcbiAgICAgIHRoaXMudXBkYXRlRHJvbmVzKGR0KTtcbiAgICAgIHRoaXMudXBkYXRlUG93ZXJ1cChkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIGFsaXZlIGlkbGUgYW5pbWF0aW9uIG9uIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy51cGRhdGVEcm9uZXNWaXN1YWxPbmx5KGR0KTtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRXb3JsZFBvaW50Rm9yUG9zKHRoaXMuY291cmllclBvcyk7XG4gICAgICB0aGlzLmNvdXJpZXIuc2V0UG9zaXRpb24ocHQueCwgcHQueSk7XG4gICAgICB0aGlzLnBsYXlDb3VyaWVyQW5pbSgnY291cmllcl9pZGxlJywgMSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3RHluYW1pY1R1YmVzQW5kRXNjYWxhdG9ycygpO1xuICAgIHRoaXMuZHJhd0Z4T3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb3VyaWVyTW92ZW1lbnQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdsaXRjaEltbXVuaXR5ID4gMCkgdGhpcy5nbGl0Y2hJbW11bml0eSAtPSBkdDtcbiAgICBpZiAodGhpcy5pbnRlcmFjdFRpbWVyID4gMCkgdGhpcy5pbnRlcmFjdFRpbWVyIC09IGR0O1xuXG4gICAgbGV0IG1vdmVEaXIgPSAwO1xuXG4gICAgLy8gS2V5Ym9hcmQgaW5wdXRcbiAgICBpZiAodGhpcy5jdXJzb3JzICYmIHRoaXMua2V5cykge1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuQS5pc0Rvd24gfHwgdGhpcy5jdXJzb3JzLnVwLmlzRG93biB8fCB0aGlzLmtleXMuVy5pc0Rvd24pIHtcbiAgICAgICAgbW92ZURpciAtPSAxO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLkQuaXNEb3duIHx8IHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMuUy5pc0Rvd24pIHtcbiAgICAgICAgbW92ZURpciArPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSB0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMgJiYgcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdIHx8IDA7XG4gICAgICBpZiAoYXggPCAtMC4zNSB8fCBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIG1vdmVEaXIgPSAtMTtcbiAgICAgIGVsc2UgaWYgKGF4ID4gMC4zNSB8fCBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIG1vdmVEaXIgPSAxO1xuXG4gICAgICBjb25zdCBidG5BID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgICBpZiAoYnRuQSAmJiAhdGhpcy5nYW1lcGFkQWN0aW9uTGF0Y2gpIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQWN0aW9uTGF0Y2ggPSB0cnVlO1xuICAgICAgICB0aGlzLnRyaWdnZXJQcmltYXJ5QWN0aW9uKCk7XG4gICAgICB9IGVsc2UgaWYgKCFidG5BKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZEFjdGlvbkxhdGNoID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGlyZWN0IGtleWJvYXJkIG92ZXJyaWRlcyB0YXAtdG8td2FsayB0YXJnZXRcbiAgICBpZiAobW92ZURpciAhPT0gMCkge1xuICAgICAgdGhpcy50YXJnZXRXYWxrVGllciA9IG51bGw7XG4gICAgfSBlbHNlIGlmICh0aGlzLnRhcmdldFdhbGtUaWVyICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBkaWZmID0gdGhpcy50YXJnZXRXYWxrVGllciAtIHRoaXMuY291cmllclBvcztcbiAgICAgIGlmIChNYXRoLmFicyhkaWZmKSA8PSAwLjA0KSB7XG4gICAgICAgIHRoaXMuY291cmllclBvcyA9IHRoaXMudGFyZ2V0V2Fsa1RpZXI7XG4gICAgICAgIHRoaXMudGFyZ2V0V2Fsa1RpZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbW92ZURpciA9IE1hdGguc2lnbihkaWZmKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB0aWVyc1BlclNlYyA9IDIuNDU7XG4gICAgaWYgKG1vdmVEaXIgIT09IDAgJiYgIXRoaXMucGFyY2VsQW5pbWF0aW5nKSB7XG4gICAgICBjb25zdCBuZXh0UG9zID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jb3VyaWVyUG9zICsgbW92ZURpciAqIHRpZXJzUGVyU2VjICogZHQsIDAsIDYpO1xuICAgICAgaWYgKHRoaXMudGFyZ2V0V2Fsa1RpZXIgIT09IG51bGwpIHtcbiAgICAgICAgaWYgKChtb3ZlRGlyID4gMCAmJiBuZXh0UG9zID49IHRoaXMudGFyZ2V0V2Fsa1RpZXIpIHx8IChtb3ZlRGlyIDwgMCAmJiBuZXh0UG9zIDw9IHRoaXMudGFyZ2V0V2Fsa1RpZXIpKSB7XG4gICAgICAgICAgdGhpcy5jb3VyaWVyUG9zID0gdGhpcy50YXJnZXRXYWxrVGllcjtcbiAgICAgICAgICB0aGlzLnRhcmdldFdhbGtUaWVyID0gbnVsbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmNvdXJpZXJQb3MgPSBuZXh0UG9zO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNvdXJpZXJQb3MgPSBuZXh0UG9zO1xuICAgICAgfVxuICAgICAgdGhpcy5mYWNpbmdSaWdodCA9IG1vdmVEaXIgPiAwO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHRpZXIgYm91bmRhcnkgY3Jvc3NpbmchXG4gICAgY29uc3QgbmV3VGllciA9IE1hdGgucm91bmQodGhpcy5jb3VyaWVyUG9zKTtcbiAgICBpZiAobmV3VGllciAhPT0gdGhpcy5jdXJyZW50VGllcikge1xuICAgICAgY29uc3Qgc3RlcERlbHRhID0gbmV3VGllciAtIHRoaXMuY3VycmVudFRpZXI7IC8vICsxID0gZG93bi1yaWdodCAoeDEwKSwgLTEgPSB1cC1sZWZ0ICgvMTApXG4gICAgICB0aGlzLmN1cnJlbnRUaWVyID0gbmV3VGllcjtcbiAgICAgIHRoaXMub25UaWVyQ2hhbmdlZChzdGVwRGVsdGEpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGNvdXJpZXIgc3ByaXRlIGFsb25nIHN0YWlyY2FzZSArIGVzY2FsYXRvclxuICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRXb3JsZFBvaW50Rm9yUG9zKHRoaXMuY291cmllclBvcyk7XG4gICAgdGhpcy5jb3VyaWVyLnNldFBvc2l0aW9uKHB0LngsIHB0LnkpO1xuICAgIHRoaXMuY291cmllci5zZXRGbGlwWCghdGhpcy5mYWNpbmdSaWdodCk7XG5cbiAgICAvLyBDaG9vc2UgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuaW50ZXJhY3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMucGxheUNvdXJpZXJBbmltKCdjb3VyaWVyX2ludGVyYWN0JywgMSk7XG4gICAgfSBlbHNlIGlmIChtb3ZlRGlyICE9PSAwICYmICF0aGlzLnBhcmNlbEFuaW1hdGluZykge1xuICAgICAgY29uc3QgcnVuTWV0YSA9IHRoaXMuYW5pbU1ldGFbJ2NvdXJpZXJfcnVuJ107XG4gICAgICBjb25zdCBzcGVlZFB4ID0gdGllcnNQZXJTZWMgKiAxODA7XG4gICAgICBjb25zdCBjeWNsZVNlYyA9IHJ1bk1ldGE/LmN5Y2xlU2Vjb25kcyA/PyAwLjY7XG4gICAgICBjb25zdCBzdHJpZGUgPSBydW5NZXRhPy5zdHJpZGVIZWlnaHRzID8/IDEuODtcbiAgICAgIGNvbnN0IHJhdGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoc3BlZWRQeCAqIGN5Y2xlU2VjKSAvIChzdHJpZGUgKiA5MiksIDAuNzUsIDEuODUpO1xuICAgICAgdGhpcy5wbGF5Q291cmllckFuaW0oJ2NvdXJpZXJfcnVuJywgcmF0ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxheUNvdXJpZXJBbmltKCdjb3VyaWVyX2lkbGUnLCAxKTtcbiAgICB9XG5cbiAgICAvLyBTeW5jIGNhcnJpZWQgcGFyY2VsIHBvc2l0aW9uXG4gICAgaWYgKHRoaXMuY2FycnlpbmcgJiYgIXRoaXMucGFyY2VsQW5pbWF0aW5nKSB7XG4gICAgICBjb25zdCBjYXJyeU9mZnNldFggPSB0aGlzLmZhY2luZ1JpZ2h0ID8gMzQgOiAtMzQ7XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnNjZW5lVGltZSAqIDcpICogMi41O1xuICAgICAgdGhpcy5wYXJjZWxDb250YWluZXIuc2V0UG9zaXRpb24ocHQueCArIGNhcnJ5T2Zmc2V0WCwgcHQueSAtIDM4ICsgYm9iKTtcbiAgICB9XG5cbiAgICAvLyBBdXRvLXBpY2t1cCB3aGVuIHN0ZXBwaW5nIG9udG8gcGFyY2VsJ3MgdGllclxuICAgIGlmICghdGhpcy5jYXJyeWluZyAmJiAhdGhpcy5wYXJjZWxBbmltYXRpbmcgJiYgTWF0aC5hYnModGhpcy5jb3VyaWVyUG9zIC0gdGhpcy5wYXJjZWxUaWVyKSA8IDAuMjIpIHtcbiAgICAgIHRoaXMucGlja1VwUGFyY2VsKCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IGFjdGl2ZSB0aWVyIHJhaWxcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3RlcEdsb3dSZWN0cy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5zdGVwR2xvd1JlY3RzW2ldLnNldEFscGhhKGkgPT09IHRoaXMuY3VycmVudFRpZXIgPyAxIDogMC40OCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblRpZXJDaGFuZ2VkKHN0ZXBEZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNhcnJ5aW5nKSB7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnBhcmNlbFRpZXIgPSB0aGlzLmN1cnJlbnRUaWVyO1xuICAgIHRoaXMucGFyY2VsVmFsdWUgPSBzaGlmdERlY2ltYWwodGhpcy5wYXJjZWxWYWx1ZSwgc3RlcERlbHRhKTtcbiAgICBpZiAodGhpcy5nbGl0Y2hlZFZhbHVlKSB7XG4gICAgICB0aGlzLmdsaXRjaGVkVmFsdWUgPSBzaGlmdERlY2ltYWwodGhpcy5nbGl0Y2hlZFZhbHVlLCBzdGVwRGVsdGEpO1xuICAgIH1cblxuICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRXb3JsZFBvaW50Rm9yUG9zKHRoaXMuY291cmllclBvcyk7XG4gICAgaWYgKHN0ZXBEZWx0YSA+IDApIHtcbiAgICAgIHN0YXRpb25BdWRpby5wbGF5KCdzaGlmdF9tdWwnKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0JhZGdlKHB0LngsIHB0LnkgLSAxMDYsICdcdTAwRDcxMCcsICcjNDdlOGZmJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXRpb25BdWRpby5wbGF5KCdzaGlmdF9kaXYnKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0JhZGdlKHB0LngsIHB0LnkgLSAxMDYsICdcdTAwRjcxMCcsICcjZmZjNDRkJyk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJjZWxUYWdWaXN1YWwoKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRHJvbmVzVmlzdWFsT25seShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHJvbmVzKSB7XG4gICAgICBkLnBoYXNlICs9IGQuc3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IHByZXZYID0gZC5zcHJpdGUueDtcbiAgICAgIGQuc3ByaXRlLnggPSBkLmJhc2VYICsgTWF0aC5zaW4oZC5waGFzZSkgKiBkLmFtcFg7XG4gICAgICBkLnNwcml0ZS55ID0gZC5iYXNlWSArIE1hdGguY29zKGQucGhhc2UgKiAxLjYpICogZC5hbXBZO1xuICAgICAgZC5mYWNpbmdSaWdodCA9IGQuc3ByaXRlLnggPj0gcHJldlg7XG4gICAgICBkLnNwcml0ZS5zZXRGbGlwWCghZC5mYWNpbmdSaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEcm9uZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyb25lcykge1xuICAgICAgZC5waGFzZSArPSBkLnNwZWVkICogZHQ7XG4gICAgICBjb25zdCBwcmV2WCA9IGQuc3ByaXRlLng7XG4gICAgICBkLnNwcml0ZS54ID0gZC5iYXNlWCArIE1hdGguc2luKGQucGhhc2UpICogZC5hbXBYO1xuICAgICAgZC5zcHJpdGUueSA9IGQuYmFzZVkgKyBNYXRoLmNvcyhkLnBoYXNlICogMS42KSAqIGQuYW1wWTtcbiAgICAgIGQuZmFjaW5nUmlnaHQgPSBkLnNwcml0ZS54ID49IHByZXZYO1xuICAgICAgZC5zcHJpdGUuc2V0RmxpcFgoIWQuZmFjaW5nUmlnaHQpO1xuXG4gICAgICBpZiAoZC56YXBDb29sZG93biA+IDApIHtcbiAgICAgICAgZC56YXBDb29sZG93biAtPSBkdDtcbiAgICAgICAgZC5jaGFyZ2VUaW1lID0gMDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIENhbiBvbmx5IHNjcmFtYmxlIHdoZW4gY291cmllciBpcyBjYXJyeWluZyBhIGNsZWFuIHBhcmNlbCBhbmQgbm90IGltbXVuZVxuICAgICAgaWYgKHRoaXMuY2FycnlpbmcgJiYgIXRoaXMuZ2xpdGNoZWRWYWx1ZSAmJiB0aGlzLmdsaXRjaEltbXVuaXR5IDw9IDAgJiYgIXRoaXMucGFyY2VsQW5pbWF0aW5nKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgICAgIGQuc3ByaXRlLngsXG4gICAgICAgICAgZC5zcHJpdGUueSxcbiAgICAgICAgICB0aGlzLnBhcmNlbENvbnRhaW5lci54LFxuICAgICAgICAgIHRoaXMucGFyY2VsQ29udGFpbmVyLnkgLSAyMFxuICAgICAgICApO1xuICAgICAgICBpZiAoZGlzdCA8IDkyKSB7XG4gICAgICAgICAgZC5jaGFyZ2VUaW1lICs9IGR0O1xuICAgICAgICAgIGlmIChkLmNoYXJnZVRpbWUgPj0gMC4zNikge1xuICAgICAgICAgICAgLy8gWmFwISBTY3JhbWJsZSBvbmUgZGlnaXQgb24gdGhlIHBhcmNlbFxuICAgICAgICAgICAgZC5jaGFyZ2VUaW1lID0gMDtcbiAgICAgICAgICAgIGQuemFwQ29vbGRvd24gPSA1LjU7XG4gICAgICAgICAgICB0aGlzLmdsaXRjaGVkVmFsdWUgPSBzY3JhbWJsZURlY2ltYWwodGhpcy5wYXJjZWxWYWx1ZSk7XG4gICAgICAgICAgICBzdGF0aW9uQXVkaW8ucGxheSgnZ2xpdGNoJyk7XG4gICAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMjAsIDAuMDA0KTtcbiAgICAgICAgICAgIHRoaXMudXBkYXRlUGFyY2VsVGFnVmlzdWFsKCk7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdCYWRnZSh0aGlzLnBhcmNlbENvbnRhaW5lci54LCB0aGlzLnBhcmNlbENvbnRhaW5lci55IC0gOTUsICdESUdJVCBHTElUQ0hFRCEnLCAnI2ZmNjI1NycpO1xuICAgICAgICAgICAgdGhpcy5lbWl0RmVlZGJhY2soJ0dsaXRjaCBEcm9uZSBzY3JhbWJsZWQgYSBkaWdpdCEgUHJlc3MgRiBvciB0YXAgRklYIEdMSVRDSCB0byByZS1zeW5jLicsICd3YXJuJyk7XG4gICAgICAgICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZC5jaGFyZ2VUaW1lID0gTWF0aC5tYXgoMCwgZC5jaGFyZ2VUaW1lIC0gZHQgKiAyKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZC5jaGFyZ2VUaW1lID0gMDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBvd2VydXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBvd2VydXBBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnRpZXJzW3RoaXMucG93ZXJ1cFRpZXJdO1xuICAgICAgdGhpcy5wb3dlcnVwQ29udGFpbmVyLnNldFBvc2l0aW9uKHQueCwgdC55ICsgTWF0aC5zaW4odGhpcy5zY2VuZVRpbWUgKiA0LjUpICogNik7XG4gICAgICB0aGlzLnBvd2VydXBTcHJpdGUucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLnNjZW5lVGltZSAqIDIuNCkgKiAwLjE0O1xuXG4gICAgICBpZiAoTWF0aC5hYnModGhpcy5jb3VyaWVyUG9zIC0gdGhpcy5wb3dlcnVwVGllcikgPCAwLjMyKSB7XG4gICAgICAgIHRoaXMucG93ZXJ1cEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnBvd2VydXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuYXV0b1NjYW5uZXJzID0gTWF0aC5taW4oMiwgdGhpcy5hdXRvU2Nhbm5lcnMgKyAxKTtcbiAgICAgICAgdGhpcy5wb3dlcnVwU3Bhd25UaW1lciA9IDE0O1xuICAgICAgICBzdGF0aW9uQXVkaW8ucGxheSgncG93ZXJ1cCcpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdCYWRnZSh0LngsIHQueSAtIDg0LCAnKzEgQVVUTy1TQ0FOTkVSIScsICcjZmZjNDRkJyk7XG4gICAgICAgIHRoaXMuZW1pdEZlZWRiYWNrKCdBdXRvLVNjYW5uZXIgY29sbGVjdGVkISBQcmVzcyBFIG9yIHRhcCBBVVRPLVNDQU4gdG8gaW5zdGFudGx5IHNvbHZlLicsICdzdWNjZXNzJyk7XG4gICAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmF1dG9TY2FubmVycyA8IDIpIHtcbiAgICAgIHRoaXMucG93ZXJ1cFNwYXduVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5wb3dlcnVwU3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgIC8vIFNwYXduIG9uIGEgdGllciBhdCBsZWFzdCAyIHN0ZXBzIGF3YXkgZnJvbSBjb3VyaWVyXG4gICAgICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSBbMCwgMSwgMiwgMywgNCwgNSwgNl0uZmlsdGVyKFxuICAgICAgICAgIChpZHgpID0+IE1hdGguYWJzKGlkeCAtIHRoaXMuY3VycmVudFRpZXIpID49IDIgJiYgaWR4ICE9PSB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllclxuICAgICAgICApO1xuICAgICAgICBjb25zdCBwaWNrID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKCh0aGlzLnNjZW5lVGltZSAqIDEzKSAlIGNhbmRpZGF0ZXMubGVuZ3RoKV0gPz8gMztcbiAgICAgICAgdGhpcy5wb3dlcnVwVGllciA9IHBpY2s7XG4gICAgICAgIHRoaXMucG93ZXJ1cEFjdGl2ZSA9IHRydWU7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRpZXJzW3BpY2tdO1xuICAgICAgICB0aGlzLnBvd2VydXBDb250YWluZXIuc2V0UG9zaXRpb24odC54LCB0LnkpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRXb3JsZFBvaW50Rm9yUG9zKHBvczogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAocG9zLCAwLCA2KTtcbiAgICBjb25zdCBpMCA9IE1hdGguZmxvb3IoY2xhbXBlZCk7XG4gICAgY29uc3QgaTEgPSBNYXRoLm1pbig2LCBpMCArIDEpO1xuICAgIGNvbnN0IGZyYWMgPSBjbGFtcGVkIC0gaTA7XG4gICAgY29uc3QgdDAgPSB0aGlzLnRpZXJzW2kwXTtcbiAgICBjb25zdCB0MSA9IHRoaXMudGllcnNbaTFdO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBQaGFzZXIuTWF0aC5MaW5lYXIodDAueCwgdDEueCwgZnJhYyksXG4gICAgICB5OiBQaGFzZXIuTWF0aC5MaW5lYXIodDAueSwgdDEueSwgZnJhYyksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0R5bmFtaWNUdWJlc0FuZEVzY2FsYXRvcnMoKTogdm9pZCB7XG4gICAgLy8gMS4gUG5ldW1hdGljIGNlaWxpbmcgbWFuaWZvbGQgKyB2ZXJ0aWNhbCBkcm9wIHR1YmVzXG4gICAgY29uc3QgZyA9IHRoaXMudHViZUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBNYWluIGhvcml6b250YWwgZ2xhc3MgbWFuaWZvbGQgYXQgeSA9IDk0XG4gICAgZy5maWxsU3R5bGUoMHgwYzI0M2IsIDAuNzIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KDYwLCA4NCwgV09STERfVyAtIDEyMCwgMjAsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDM4ZDlmNSwgMC40NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCg2MCwgODQsIFdPUkxEX1cgLSAxMjAsIDIwLCAxMCk7XG5cbiAgICAvLyBNb3ZpbmcgbHVtaW5vdXMgY2Fwc3VsZXMgaW5zaWRlIG1haW4gbWFuaWZvbGRcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy50dWJlUHVsc2VzKSB7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCAwLjc1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHAueCAtIDE4LCA4OSwgMzYsIDEwLCA1KTtcbiAgICB9XG5cbiAgICAvLyBWZXJ0aWNhbCBicmFuY2ggY2h1dGVzIHRvIGVhY2ggdGllclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50aWVycy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgdCA9IHRoaXMudGllcnNbaV07XG4gICAgICBjb25zdCBpc1RhcmdldCA9IHRoaXMuYWN0aXZlUHJvYmxlbSAmJiBpID09PSB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllcjtcbiAgICAgIGNvbnN0IGlzU3RhcnQgPSB0aGlzLmFjdGl2ZVByb2JsZW0gJiYgaSA9PT0gdGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VGllcjtcbiAgICAgIGNvbnN0IGNodXRlQm90dG9tID0gdC55IC0gMTE0O1xuICAgICAgY29uc3QgY29sb3IgPSBpc1RhcmdldCA/IDB4NGRmNWE3IDogaXNTdGFydCA/IDB4NDdlOGZmIDogMHgyNjU0NzU7XG4gICAgICBjb25zdCBhbHBoYSA9IGlzVGFyZ2V0IHx8IGlzU3RhcnQgPyAwLjU1IDogMC4yNDtcblxuICAgICAgZy5maWxsU3R5bGUoMHgwOTFjMmUsIDAuNDUpO1xuICAgICAgZy5maWxsUmVjdCh0LnggLSA4LCAxMDQsIDE2LCBNYXRoLm1heCgyMCwgY2h1dGVCb3R0b20gLSAxMDQpKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgY29sb3IsIGFscGhhKTtcbiAgICAgIGcuc3Ryb2tlUmVjdCh0LnggLSA4LCAxMDQsIDE2LCBNYXRoLm1heCgyMCwgY2h1dGVCb3R0b20gLSAxMDQpKTtcbiAgICB9XG5cbiAgICAvLyAyLiBEaWFnb25hbCBmbG9hdGluZyBtZXRyaWMgZXNjYWxhdG9ycyBiZXR3ZWVuIGFkamFjZW50IHRpZXJzXG4gICAgY29uc3QgZWcgPSB0aGlzLmVzY2FsYXRvckdmeDtcbiAgICBlZy5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnRpZXJzW2ldO1xuICAgICAgY29uc3QgYiA9IHRoaXMudGllcnNbaSArIDFdO1xuICAgICAgY29uc3QgeDEgPSBhLnJpZ2h0IC0gMjtcbiAgICAgIGNvbnN0IHkxID0gYS55ICsgNDtcbiAgICAgIGNvbnN0IHgyID0gYi5sZWZ0ICsgMjtcbiAgICAgIGNvbnN0IHkyID0gYi55ICsgNDtcblxuICAgICAgLy8gRXNjYWxhdG9yIHRydXNzIGJlYW1cbiAgICAgIGVnLmxpbmVTdHlsZSgxNCwgMHgwZDIxMzgsIDAuOTQpO1xuICAgICAgZWcuYmVnaW5QYXRoKCk7XG4gICAgICBlZy5tb3ZlVG8oeDEsIHkxICsgOCk7XG4gICAgICBlZy5saW5lVG8oeDIsIHkyICsgOCk7XG4gICAgICBlZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEdsb3dpbmcgY3lhbiB0b3AgaGFuZHJhaWxcbiAgICAgIGVnLmxpbmVTdHlsZSgzLCAweDM4ZDlmNSwgMC44NSk7XG4gICAgICBlZy5iZWdpblBhdGgoKTtcbiAgICAgIGVnLm1vdmVUbyh4MSwgeTEpO1xuICAgICAgZWcubGluZVRvKHgyLCB5Mik7XG4gICAgICBlZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIG1vdmluZyBlc2NhbGF0b3IgdHJlYWRzL2NoZXZyb25zXG4gICAgICBjb25zdCBzdGVwcyA9IDQ7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IHN0ZXBzOyBzKyspIHtcbiAgICAgICAgY29uc3QgdSA9ICgocyAvIHN0ZXBzKSArIHRoaXMuZXNjYWxhdG9yU2Nyb2xsIC8gMjQpICUgMTtcbiAgICAgICAgY29uc3QgcHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoeDEsIHgyLCB1KTtcbiAgICAgICAgY29uc3QgcHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoeTEgKyA2LCB5MiArIDYsIHUpO1xuICAgICAgICBlZy5maWxsU3R5bGUoMHg0N2U4ZmYsIDAuNzgpO1xuICAgICAgICBlZy5maWxsQ2lyY2xlKHB4LCBweSwgMyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnhPdmVybGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIERyYXcgZHJvbmUgdGVsZWdyYXBoIHJpbmdzICYgemFwIGJlYW1zXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHJvbmVzKSB7XG4gICAgICBpZiAoZC5jaGFyZ2VUaW1lID4gMCAmJiB0aGlzLmNhcnJ5aW5nKSB7XG4gICAgICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoZC5jaGFyZ2VUaW1lIC8gMC4zNiwgMCwgMSk7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZjYyNTcsIDAuNTUgKyByYXRpbyAqIDAuNDUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShkLnNwcml0ZS54LCBkLnNwcml0ZS55LCAyNiArICgxIC0gcmF0aW8pICogMTgpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGZmOGM0MiwgMC42NSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKGQuc3ByaXRlLngsIGQuc3ByaXRlLnkpO1xuICAgICAgICBnLmxpbmVUbyh0aGlzLnBhcmNlbENvbnRhaW5lci54LCB0aGlzLnBhcmNlbENvbnRhaW5lci55IC0gMjApO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdCYWRnZSh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvckhleDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KS5zZXREZXB0aCgyMCk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogY29sb3JIZXgsXG4gICAgICAgIHN0cm9rZTogJyMwNjEyMjAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGMuYWRkKGxhYmVsKTtcbiAgICB0aGlzLmZsb2F0aW5nQmFkZ2VzLnB1c2goe1xuICAgICAgY29udGFpbmVyOiBjLFxuICAgICAgbGlmZTogMC45NSxcbiAgICAgIG1heExpZmU6IDAuOTUsXG4gICAgICB2eTogLTU2LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0RmVlZGJhY2sodGV4dDogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnd2FybicgfCAnZXJyb3InKTogdm9pZCB7XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdmZWVkYmFjaycsIHsgdGV4dCwgdG9uZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBiYXRjaCA9IEJBVENIRVNbdGhpcy5iYXRjaEluZGV4XSA/PyBCQVRDSEVTWzBdO1xuICAgIGNvbnN0IHN0YXJ0U3ltID0gdGhpcy5hY3RpdmVQcm9ibGVtXG4gICAgICA/IGAke2Zvcm1hdERlY2ltYWwodGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VmFsdWUpfSAke2dldFVuaXRTeW1ib2wodGhpcy5hY3RpdmVQcm9ibGVtLnN0YXJ0VGllciwgdGhpcy5hY3RpdmVQcm9ibGVtLmNhdGVnb3J5KX1gXG4gICAgICA6ICcnO1xuICAgIGNvbnN0IHRhcmdldFN5bSA9IHRoaXMuYWN0aXZlUHJvYmxlbVxuICAgICAgPyBnZXRVbml0U3ltYm9sKHRoaXMuYWN0aXZlUHJvYmxlbS50YXJnZXRUaWVyLCB0aGlzLmFjdGl2ZVByb2JsZW0uY2F0ZWdvcnkpXG4gICAgICA6ICcnO1xuXG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdodWQnLCB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgYmF0Y2hJbmRleDogdGhpcy5iYXRjaEluZGV4LFxuICAgICAgdG90YWxCYXRjaGVzOiBCQVRDSEVTLmxlbmd0aCxcbiAgICAgIGJhdGNoTmFtZTogYmF0Y2gubmFtZSxcbiAgICAgIHBhcmNlbEluZGV4OiB0aGlzLnBhcmNlbEluZGV4LFxuICAgICAgcGFyY2Vsc0luQmF0Y2g6IGJhdGNoLnByb2JsZW1zLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBtdWx0aXBsaWVyOiBNYXRoLm1pbig0LCAxICsgTWF0aC5mbG9vcihNYXRoLm1heCgwLCB0aGlzLnN0cmVhayAtIDEpIC8gMikpLFxuICAgICAgbWlzc2lvblRleHQ6IGAke3N0YXJ0U3ltfSBcdTIxOTIgJHt0YXJnZXRTeW19YCxcbiAgICAgIG1pc3Npb25DYXRlZ29yeTogYmF0Y2guY2F0ZWdvcnlMYWJlbCxcbiAgICAgIGNhcnJ5aW5nOiB0aGlzLmNhcnJ5aW5nLFxuICAgICAgYXRUYXJnZXRUaWVyOiB0aGlzLmFjdGl2ZVByb2JsZW0gPyB0aGlzLmN1cnJlbnRUaWVyID09PSB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllciA6IGZhbHNlLFxuICAgICAgZ2xpdGNoZWQ6IHRoaXMuZ2xpdGNoZWRWYWx1ZSAhPT0gbnVsbCxcbiAgICAgIGF1dG9TY2FubmVyczogdGhpcy5hdXRvU2Nhbm5lcnMsXG4gICAgICBjdXJyZW50VGllcjogdGhpcy5jdXJyZW50VGllcixcbiAgICAgIHRhcmdldFRpZXI6IHRoaXMuYWN0aXZlUHJvYmxlbSA/IHRoaXMuYWN0aXZlUHJvYmxlbS50YXJnZXRUaWVyIDogMyxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLS0gRGVidWcgLyBUZXN0IEhhbmRsZSBHZXR0ZXJzIC0tLS1cblxuICBwdWJsaWMgZ2V0RGVidWdTdGF0ZSgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgYmF0Y2hJbmRleDogdGhpcy5iYXRjaEluZGV4LFxuICAgICAgcGFyY2VsSW5kZXg6IHRoaXMucGFyY2VsSW5kZXgsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgY3VycmVudFRpZXI6IHRoaXMuY3VycmVudFRpZXIsXG4gICAgICB0YXJnZXRUaWVyOiB0aGlzLmFjdGl2ZVByb2JsZW0gPyB0aGlzLmFjdGl2ZVByb2JsZW0udGFyZ2V0VGllciA6IDMsXG4gICAgICBjYXJyeWluZzogdGhpcy5jYXJyeWluZyxcbiAgICAgIGdsaXRjaGVkOiB0aGlzLmdsaXRjaGVkVmFsdWUgIT09IG51bGwsXG4gICAgICBhdXRvU2Nhbm5lcnM6IHRoaXMuYXV0b1NjYW5uZXJzLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jb3VyaWVyID8gdGhpcy5jb3VyaWVyLnggOiAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmNvdXJpZXIgPyB0aGlzLmNvdXJpZXIueSA6IDApLFxuICAgICAgICB0aWVyOiB0aGlzLmN1cnJlbnRUaWVyLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHBhdXNlU2ltKCk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWRTaW0gPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZVNpbSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkU2ltID0gZmFsc2U7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCYXRjaENvbmZpZywgRGVjaW1hbFZhbHVlLCBNZXRyaWNTdGVwRGVmLCBSZXN5bmNQcm9tcHREYXRhLCBVbml0Q2F0ZWdvcnkgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1FVFJJQ19TVEVQUzogTWV0cmljU3RlcERlZltdID0gW1xuICB7IGluZGV4OiAwLCBzeW1ib2w6ICdrJywgcHJlZml4OiAna2lsby0nLCBwb3dlcjogMywgYWNjZW50SGV4OiAweDM4ZDlmNSwgYWNjZW50Q3NzOiAnIzM4ZDlmNScgfSxcbiAgeyBpbmRleDogMSwgc3ltYm9sOiAnaCcsIHByZWZpeDogJ2hlY3RvLScsIHBvd2VyOiAyLCBhY2NlbnRIZXg6IDB4MzRlMGQ0LCBhY2NlbnRDc3M6ICcjMzRlMGQ0JyB9LFxuICB7IGluZGV4OiAyLCBzeW1ib2w6ICdkYScsIHByZWZpeDogJ2Rla2EtJywgcG93ZXI6IDEsIGFjY2VudEhleDogMHg0NWU4YjAsIGFjY2VudENzczogJyM0NWU4YjAnIH0sXG4gIHsgaW5kZXg6IDMsIHN5bWJvbDogJ2Jhc2UnLCBwcmVmaXg6ICdiYXNlJywgcG93ZXI6IDAsIGFjY2VudEhleDogMHhmZmM0NGQsIGFjY2VudENzczogJyNmZmM0NGQnIH0sXG4gIHsgaW5kZXg6IDQsIHN5bWJvbDogJ2QnLCBwcmVmaXg6ICdkZWNpLScsIHBvd2VyOiAtMSwgYWNjZW50SGV4OiAweDQ1ZThiMCwgYWNjZW50Q3NzOiAnIzQ1ZThiMCcgfSxcbiAgeyBpbmRleDogNSwgc3ltYm9sOiAnYycsIHByZWZpeDogJ2NlbnRpLScsIHBvd2VyOiAtMiwgYWNjZW50SGV4OiAweDM0ZTBkNCwgYWNjZW50Q3NzOiAnIzM0ZTBkNCcgfSxcbiAgeyBpbmRleDogNiwgc3ltYm9sOiAnbScsIHByZWZpeDogJ21pbGxpLScsIHBvd2VyOiAtMywgYWNjZW50SGV4OiAweDM4ZDlmNSwgYWNjZW50Q3NzOiAnIzM4ZDlmNScgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRCYXNlVW5pdFN5bWJvbChjYXRlZ29yeTogVW5pdENhdGVnb3J5KTogc3RyaW5nIHtcbiAgaWYgKGNhdGVnb3J5ID09PSAnbGVuZ3RoJykgcmV0dXJuICdtJztcbiAgaWYgKGNhdGVnb3J5ID09PSAnbWFzcycpIHJldHVybiAnZyc7XG4gIHJldHVybiAnTCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRCYXNlVW5pdE5hbWUoY2F0ZWdvcnk6IFVuaXRDYXRlZ29yeSk6IHN0cmluZyB7XG4gIGlmIChjYXRlZ29yeSA9PT0gJ2xlbmd0aCcpIHJldHVybiAnbWV0ZXInO1xuICBpZiAoY2F0ZWdvcnkgPT09ICdtYXNzJykgcmV0dXJuICdncmFtJztcbiAgcmV0dXJuICdsaXRlcic7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVbml0U3ltYm9sKHRpZXJJbmRleDogbnVtYmVyLCBjYXRlZ29yeTogVW5pdENhdGVnb3J5KTogc3RyaW5nIHtcbiAgY29uc3Qgc3RlcCA9IE1FVFJJQ19TVEVQU1t0aWVySW5kZXhdO1xuICBjb25zdCBiYXNlID0gZ2V0QmFzZVVuaXRTeW1ib2woY2F0ZWdvcnkpO1xuICBpZiAoIXN0ZXAgfHwgc3RlcC5pbmRleCA9PT0gMykgcmV0dXJuIGJhc2U7XG4gIHJldHVybiBgJHtzdGVwLnN5bWJvbH0ke2Jhc2V9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VEZWNpbWFsKG1hbnRpc3NhOiBudW1iZXIsIGV4cDogbnVtYmVyKTogRGVjaW1hbFZhbHVlIHtcbiAgaWYgKG1hbnRpc3NhID09PSAwKSByZXR1cm4geyBtYW50aXNzYTogMCwgZXhwOiAwIH07XG4gIGxldCBtID0gTWF0aC5yb3VuZChNYXRoLmFicyhtYW50aXNzYSkpO1xuICBsZXQgZSA9IGV4cDtcbiAgd2hpbGUgKG0gPiAwICYmIG0gJSAxMCA9PT0gMCkge1xuICAgIG0gPSBNYXRoLmZsb29yKG0gLyAxMCk7XG4gICAgZSArPSAxO1xuICB9XG4gIHJldHVybiB7IG1hbnRpc3NhOiBtLCBleHA6IGUgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNoaWZ0RGVjaW1hbCh2YWw6IERlY2ltYWxWYWx1ZSwgZGVsdGFFeHA6IG51bWJlcik6IERlY2ltYWxWYWx1ZSB7XG4gIHJldHVybiBtYWtlRGVjaW1hbCh2YWwubWFudGlzc2EsIHZhbC5leHAgKyBkZWx0YUV4cCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZWNpbWFsc0VxdWFsKGE6IERlY2ltYWxWYWx1ZSwgYjogRGVjaW1hbFZhbHVlKTogYm9vbGVhbiB7XG4gIGNvbnN0IG5hID0gbWFrZURlY2ltYWwoYS5tYW50aXNzYSwgYS5leHApO1xuICBjb25zdCBuYiA9IG1ha2VEZWNpbWFsKGIubWFudGlzc2EsIGIuZXhwKTtcbiAgcmV0dXJuIG5hLm1hbnRpc3NhID09PSBuYi5tYW50aXNzYSAmJiBuYS5leHAgPT09IG5iLmV4cDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdERlY2ltYWwodmFsOiBEZWNpbWFsVmFsdWUpOiBzdHJpbmcge1xuICBjb25zdCBub3JtID0gbWFrZURlY2ltYWwodmFsLm1hbnRpc3NhLCB2YWwuZXhwKTtcbiAgaWYgKG5vcm0ubWFudGlzc2EgPT09IDApIHJldHVybiAnMCc7XG4gIGNvbnN0IGRpZ2l0cyA9IFN0cmluZyhub3JtLm1hbnRpc3NhKTtcbiAgaWYgKG5vcm0uZXhwID49IDApIHtcbiAgICByZXR1cm4gZGlnaXRzICsgJzAnLnJlcGVhdChub3JtLmV4cCk7XG4gIH1cbiAgY29uc3Qgc2hpZnRMZWZ0ID0gLW5vcm0uZXhwO1xuICBpZiAoc2hpZnRMZWZ0IDwgZGlnaXRzLmxlbmd0aCkge1xuICAgIGNvbnN0IHNwbGl0ID0gZGlnaXRzLmxlbmd0aCAtIHNoaWZ0TGVmdDtcbiAgICByZXR1cm4gYCR7ZGlnaXRzLnNsaWNlKDAsIHNwbGl0KX0uJHtkaWdpdHMuc2xpY2Uoc3BsaXQpfWA7XG4gIH1cbiAgcmV0dXJuIGAwLiR7JzAnLnJlcGVhdChzaGlmdExlZnQgLSBkaWdpdHMubGVuZ3RoKX0ke2RpZ2l0c31gO1xufVxuXG4vKipcbiAqIFNjcmFtYmxlcyBleGFjdGx5IG9uZSBub24temVybyBkaWdpdCBvZiBhIERlY2ltYWxWYWx1ZSBzbyBhIEdsaXRjaCBEcm9uZVxuICogY3JlYXRlcyBhIHZpc2libHkgd3JvbmcgbnVtYmVyIG9mIHRoZSBzYW1lIG9yZGVyIG9mIG1hZ25pdHVkZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNjcmFtYmxlRGVjaW1hbCh2YWw6IERlY2ltYWxWYWx1ZSk6IERlY2ltYWxWYWx1ZSB7XG4gIGNvbnN0IG5vcm0gPSBtYWtlRGVjaW1hbCh2YWwubWFudGlzc2EsIHZhbC5leHApO1xuICBjb25zdCBkaWdpdHMgPSBTdHJpbmcobm9ybS5tYW50aXNzYSkuc3BsaXQoJycpO1xuICBjb25zdCB0YXJnZXRJZHggPSBkaWdpdHMubGVuZ3RoID4gMSA/IGRpZ2l0cy5sZW5ndGggLSAxIDogMDtcbiAgY29uc3Qgb3JpZyA9IHBhcnNlSW50KGRpZ2l0c1t0YXJnZXRJZHhdLCAxMCk7XG4gIGNvbnN0IGJ1bXBlZCA9ICgob3JpZyArIDIpICUgOSkgKyAxOyAvLyAxLi45IGFuZCBndWFyYW50ZWVkICE9IG9yaWdcbiAgZGlnaXRzW3RhcmdldElkeF0gPSBTdHJpbmcoYnVtcGVkID09PSBvcmlnID8gKG9yaWcgJSA5KSArIDEgOiBidW1wZWQpO1xuICByZXR1cm4gbWFrZURlY2ltYWwocGFyc2VJbnQoZGlnaXRzLmpvaW4oJycpLCAxMCksIG5vcm0uZXhwKTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSAzLWNob2ljZSBSZS1TeW5jIHByb21wdCBmb3IgcmVwYWlyaW5nIGEgZ2xpdGNoZWQgcGFyY2VsLlxuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRSZXN5bmNQcm9tcHQoXG4gIHN0YXJ0VmFsdWU6IERlY2ltYWxWYWx1ZSxcbiAgc3RhcnRUaWVyOiBudW1iZXIsXG4gIGN1cnJlbnRUaWVyOiBudW1iZXIsXG4gIGNhdGVnb3J5OiBVbml0Q2F0ZWdvcnksXG4gIGdsaXRjaGVkVmFsdWU6IERlY2ltYWxWYWx1ZVxuKTogUmVzeW5jUHJvbXB0RGF0YSB7XG4gIGNvbnN0IHN0ZXBzRGVsdGEgPSBjdXJyZW50VGllciAtIHN0YXJ0VGllcjtcbiAgY29uc3QgdHJ1ZVZhbHVlID0gc2hpZnREZWNpbWFsKHN0YXJ0VmFsdWUsIHN0ZXBzRGVsdGEpO1xuICBjb25zdCBjb3JyZWN0RGlzcGxheSA9IGZvcm1hdERlY2ltYWwodHJ1ZVZhbHVlKTtcbiAgY29uc3QgZ2xpdGNoZWREaXNwbGF5ID0gZm9ybWF0RGVjaW1hbChnbGl0Y2hlZFZhbHVlKTtcblxuICAvLyBCdWlsZCBhIHNlY29uZCBwbGF1c2libGUgZGlzdHJhY3RvciAob2ZmIGJ5IDEgcG93ZXIgb2YgMTApXG4gIGNvbnN0IHdyb25nU2hpZnREaXIgPSBzdGVwc0RlbHRhID49IDAgPyAtMSA6IDE7XG4gIGxldCBkaXN0cmFjdG9yMiA9IGZvcm1hdERlY2ltYWwoc2hpZnREZWNpbWFsKHRydWVWYWx1ZSwgd3JvbmdTaGlmdERpcikpO1xuICBpZiAoZGlzdHJhY3RvcjIgPT09IGNvcnJlY3REaXNwbGF5IHx8IGRpc3RyYWN0b3IyID09PSBnbGl0Y2hlZERpc3BsYXkpIHtcbiAgICBkaXN0cmFjdG9yMiA9IGZvcm1hdERlY2ltYWwoc2hpZnREZWNpbWFsKHRydWVWYWx1ZSwgLXdyb25nU2hpZnREaXIpKTtcbiAgfVxuXG4gIGNvbnN0IHVuaXQgPSBnZXRVbml0U3ltYm9sKGN1cnJlbnRUaWVyLCBjYXRlZ29yeSk7XG4gIGNvbnN0IHJhd0Nob2ljZXMgPSBbXG4gICAgeyBsYWJlbDogYCR7Y29ycmVjdERpc3BsYXl9ICR7dW5pdH1gLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICB7IGxhYmVsOiBgJHtnbGl0Y2hlZERpc3BsYXl9ICR7dW5pdH1gLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgeyBsYWJlbDogYCR7ZGlzdHJhY3RvcjJ9ICR7dW5pdH1gLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gIF07XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYy1mcmllbmRseSBzaHVmZmxlIHVzaW5nIGN1cnJlbnQgdmFsdWVzIHNvIGJ1dHRvbnMgdmFyeSBwb3NpdGlvblxuICBjb25zdCBzZWVkID0gKHRydWVWYWx1ZS5tYW50aXNzYSArIGN1cnJlbnRUaWVyICogNyArIHN0YXJ0VGllciAqIDMpICUgMztcbiAgY29uc3QgY2hvaWNlcyA9IFtcbiAgICByYXdDaG9pY2VzW3NlZWRdLFxuICAgIHJhd0Nob2ljZXNbKHNlZWQgKyAxKSAlIDNdLFxuICAgIHJhd0Nob2ljZXNbKHNlZWQgKyAyKSAlIDNdLFxuICBdO1xuXG4gIHJldHVybiB7XG4gICAgc3RhcnREaXNwbGF5OiBgJHtmb3JtYXREZWNpbWFsKHN0YXJ0VmFsdWUpfSAke2dldFVuaXRTeW1ib2woc3RhcnRUaWVyLCBjYXRlZ29yeSl9YCxcbiAgICBjdXJyZW50VW5pdDogdW5pdCxcbiAgICBzdGVwc0RlbHRhLFxuICAgIGNvcnJlY3REaXNwbGF5OiBgJHtjb3JyZWN0RGlzcGxheX0gJHt1bml0fWAsXG4gICAgY2hvaWNlcyxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IEJBVENIRVM6IEJhdGNoQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnTGVuZ3RoIEV4cHJlc3MnLFxuICAgIHN1YnRpdGxlOiAnTWV0ZXJzLCBDZW50aW1ldGVycywgTWlsbGltZXRlcnMgJiBLaWxvbWV0ZXJzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnTEVOR1RIJyxcbiAgICBkcm9uZUNvdW50OiAxLFxuICAgIGRyb25lU3BlZWQ6IDk1LFxuICAgIHByb2JsZW1zOiBbXG4gICAgICB7IGNhdGVnb3J5OiAnbGVuZ3RoJywgc3RhcnRUaWVyOiAzLCB0YXJnZXRUaWVyOiA1LCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCgzNSwgLTEpIH0sIC8vIDMuNSBtIC0+IDM1MCBjbVxuICAgICAgeyBjYXRlZ29yeTogJ2xlbmd0aCcsIHN0YXJ0VGllcjogMywgdGFyZ2V0VGllcjogNiwgc3RhcnRWYWx1ZTogbWFrZURlY2ltYWwoNDUsIC0xKSB9LCAvLyA0LjUgbSAtPiA0NTAwIG1tXG4gICAgICB7IGNhdGVnb3J5OiAnbGVuZ3RoJywgc3RhcnRUaWVyOiA1LCB0YXJnZXRUaWVyOiAzLCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCgyNDAsIDApIH0sIC8vIDI0MCBjbSAtPiAyLjQgbVxuICAgICAgeyBjYXRlZ29yeTogJ2xlbmd0aCcsIHN0YXJ0VGllcjogMCwgdGFyZ2V0VGllcjogMywgc3RhcnRWYWx1ZTogbWFrZURlY2ltYWwoMTgsIC0xKSB9LCAvLyAxLjgga20gLT4gMTgwMCBtXG4gICAgICB7IGNhdGVnb3J5OiAnbGVuZ3RoJywgc3RhcnRUaWVyOiA2LCB0YXJnZXRUaWVyOiA1LCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCg4NSwgMCkgfSwgLy8gODUgbW0gLT4gOC41IGNtXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdNYXNzIFRyYW5zaXQnLFxuICAgIHN1YnRpdGxlOiAnS2lsb2dyYW1zLCBHcmFtcyAmIE1pbGxpZ3JhbXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdNQVNTJyxcbiAgICBkcm9uZUNvdW50OiAyLFxuICAgIGRyb25lU3BlZWQ6IDExMixcbiAgICBwcm9ibGVtczogW1xuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDAsIHRhcmdldFRpZXI6IDMsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDI1LCAtMSkgfSwgLy8gMi41IGtnIC0+IDI1MDAgZ1xuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDMsIHRhcmdldFRpZXI6IDAsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDMyMCwgMCkgfSwgLy8gMzIwIGcgLT4gMC4zMiBrZ1xuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDMsIHRhcmdldFRpZXI6IDYsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDE0LCAtMSkgfSwgLy8gMS40IGcgLT4gMTQwMCBtZ1xuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDYsIHRhcmdldFRpZXI6IDMsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDY1MCwgMCkgfSwgLy8gNjUwIG1nIC0+IDAuNjUgZ1xuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDAsIHRhcmdldFRpZXI6IDMsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDcyLCAtMikgfSwgLy8gMC43MiBrZyAtPiA3MjAgZ1xuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDMsIHRhcmdldFRpZXI6IDAsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDQ4MDAsIDApIH0sIC8vIDQ4MDAgZyAtPiA0Ljgga2dcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0NhcGFjaXR5IFBpcGVsaW5lJyxcbiAgICBzdWJ0aXRsZTogJ0tpbG9saXRlcnMsIExpdGVycyAmIE1pbGxpbGl0ZXJzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ0FQQUNJVFknLFxuICAgIGRyb25lQ291bnQ6IDIsXG4gICAgZHJvbmVTcGVlZDogMTIyLFxuICAgIHByb2JsZW1zOiBbXG4gICAgICB7IGNhdGVnb3J5OiAnY2FwYWNpdHknLCBzdGFydFRpZXI6IDMsIHRhcmdldFRpZXI6IDYsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDI0LCAtMSkgfSwgLy8gMi40IEwgLT4gMjQwMCBtTFxuICAgICAgeyBjYXRlZ29yeTogJ2NhcGFjaXR5Jywgc3RhcnRUaWVyOiA2LCB0YXJnZXRUaWVyOiAzLCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCgxNTAwLCAwKSB9LCAvLyAxNTAwIG1MIC0+IDEuNSBMXG4gICAgICB7IGNhdGVnb3J5OiAnY2FwYWNpdHknLCBzdGFydFRpZXI6IDAsIHRhcmdldFRpZXI6IDMsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDM2LCAtMSkgfSwgLy8gMy42IGtMIC0+IDM2MDAgTFxuICAgICAgeyBjYXRlZ29yeTogJ2NhcGFjaXR5Jywgc3RhcnRUaWVyOiAzLCB0YXJnZXRUaWVyOiA1LCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCg1LCAtMSkgfSwgLy8gMC41IEwgLT4gNTAgY0xcbiAgICAgIHsgY2F0ZWdvcnk6ICdjYXBhY2l0eScsIHN0YXJ0VGllcjogNiwgdGFyZ2V0VGllcjogMywgc3RhcnRWYWx1ZTogbWFrZURlY2ltYWwoNzUwLCAwKSB9LCAvLyA3NTAgbUwgLT4gMC43NSBMXG4gICAgICB7IGNhdGVnb3J5OiAnY2FwYWNpdHknLCBzdGFydFRpZXI6IDMsIHRhcmdldFRpZXI6IDAsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDkwMCwgMCkgfSwgLy8gOTAwIEwgLT4gMC45IGtMXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdNYXN0ZXIgTWV0cmljIFJ1c2gnLFxuICAgIHN1YnRpdGxlOiAnRnVsbCA3LVRpZXIgTWl4ZWQgTGVuZ3RoLCBNYXNzICYgQ2FwYWNpdHknLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdBTEwgVU5JVFMnLFxuICAgIGRyb25lQ291bnQ6IDMsXG4gICAgZHJvbmVTcGVlZDogMTMyLFxuICAgIHByb2JsZW1zOiBbXG4gICAgICB7IGNhdGVnb3J5OiAnbGVuZ3RoJywgc3RhcnRUaWVyOiAxLCB0YXJnZXRUaWVyOiAzLCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCg0MiwgLTEpIH0sIC8vIDQuMiBobSAtPiA0MjAgbVxuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDIsIHRhcmdldFRpZXI6IDQsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDY1LCAtMSkgfSwgLy8gNi41IGRhZyAtPiA2NTAgZGdcbiAgICAgIHsgY2F0ZWdvcnk6ICdjYXBhY2l0eScsIHN0YXJ0VGllcjogNCwgdGFyZ2V0VGllcjogNiwgc3RhcnRWYWx1ZTogbWFrZURlY2ltYWwoMTgsIC0xKSB9LCAvLyAxLjggZEwgLT4gMTgwIG1MXG4gICAgICB7IGNhdGVnb3J5OiAnbGVuZ3RoJywgc3RhcnRUaWVyOiA1LCB0YXJnZXRUaWVyOiAyLCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCgzNTAsIDApIH0sIC8vIDM1MCBjbSAtPiAwLjM1IGRhbVxuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDAsIHRhcmdldFRpZXI6IDMsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDY0LCAtMikgfSwgLy8gMC42NCBrZyAtPiA2NDAgZ1xuICAgICAgeyBjYXRlZ29yeTogJ2NhcGFjaXR5Jywgc3RhcnRUaWVyOiA2LCB0YXJnZXRUaWVyOiA0LCBzdGFydFZhbHVlOiBtYWtlRGVjaW1hbCg5MjAsIDApIH0sIC8vIDkyMCBtTCAtPiA5LjIgZExcbiAgICAgIHsgY2F0ZWdvcnk6ICdsZW5ndGgnLCBzdGFydFRpZXI6IDMsIHRhcmdldFRpZXI6IDAsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDU2MCwgMCkgfSwgLy8gNTYwIG0gLT4gMC41NiBrbVxuICAgICAgeyBjYXRlZ29yeTogJ21hc3MnLCBzdGFydFRpZXI6IDMsIHRhcmdldFRpZXI6IDYsIHN0YXJ0VmFsdWU6IG1ha2VEZWNpbWFsKDMyLCAtMSkgfSwgLy8gMy4yIGcgLT4gMzIwMCBtZ1xuICAgIF0sXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2hpZnRfbXVsJ1xuICB8ICdzaGlmdF9kaXYnXG4gIHwgJ3BpY2t1cCdcbiAgfCAnY2xlYXInXG4gIHwgJ2JvdW5jZSdcbiAgfCAnZ2xpdGNoJ1xuICB8ICdyZXN5bmMnXG4gIHwgJ3Bvd2VydXAnXG4gIHwgJ2NsaWNrJztcblxuY2xhc3MgU3RhdGlvbkF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ21ldHJpY19zdGFpcmNhc2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zdGF0aW9uLm1wMycsXG4gICAgICBzaGlmdF9tdWw6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWZ0X211bC53YXYnLFxuICAgICAgc2hpZnRfZGl2OiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGlmdF9kaXYud2F2JyxcbiAgICAgIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicsXG4gICAgICBjbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfY2xlYXIud2F2JyxcbiAgICAgIGJvdW5jZTogJ2Fzc2V0cy9hdWRpby9zZnhfYm91bmNlLndhdicsXG4gICAgICBnbGl0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X2dsaXRjaC53YXYnLFxuICAgICAgcmVzeW5jOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZXN5bmMud2F2JyxcbiAgICAgIHBvd2VydXA6ICdhc3NldHMvYXVkaW8vc2Z4X3Bvd2VydXAud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgeyByYXRlLCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHN0YXRpb25BdWRpbyA9IG5ldyBTdGF0aW9uQXVkaW8oKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgSHVkU25hcHNob3QsIFJlc3luY1Byb21wdERhdGEsIFN1bW1hcnlTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICByZWFkeTogKCkgPT4gdm9pZDtcbiAgaHVkOiAoc25hcHNob3Q6IEh1ZFNuYXBzaG90KSA9PiB2b2lkO1xuICBmZWVkYmFjazogKHBheWxvYWQ6IHsgdGV4dDogc3RyaW5nOyB0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnd2FybicgfCAnZXJyb3InIH0pID0+IHZvaWQ7XG4gIHJlc3luY09wZW46IChwcm9tcHQ6IFJlc3luY1Byb21wdERhdGEpID0+IHZvaWQ7XG4gIHJlc3luY0Nsb3NlOiAoKSA9PiB2b2lkO1xuICBzdW1tYXJ5OiAoc25hcHNob3Q6IFN1bW1hcnlTbmFwc2hvdCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVFdmVudHMgPSBuZXcgRXZlbnRFbWl0dGVyPEdhbWVFdmVudHM+KCk7XG4iLCAiaW1wb3J0IHsgZ2FtZUV2ZW50cyB9IGZyb20gJy4vZXZlbnRzJztcbmltcG9ydCB7IHN0YXRpb25BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgSHVkU25hcHNob3QsIFJlc3luY1Byb21wdERhdGEsIFN1bW1hcnlTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25OZXh0QmF0Y2g6ICgpID0+IHZvaWQ7XG4gIG9uTG9ja0luOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5SZXN5bmM6ICgpID0+IHZvaWQ7XG4gIG9uU3VibWl0UmVzeW5jOiAoaXNDb3JyZWN0OiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkF1dG9TY2FuOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaW5pdFVpKGNhbGxiYWNrczogVWlDYWxsYmFja3MpOiB2b2lkIHtcbiAgY29uc3QgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3Qgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHJlc3luY01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3luYy1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIGNvbnN0IGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IGZlZWRiYWNrQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhbm5lcicpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIGNvbnN0IGh1ZEJhdGNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXRjaCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgY29uc3QgaHVkUGFyY2VscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGFyY2VscycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgY29uc3QgaHVkTWlzc2lvbkxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLWxhYmVsJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBjb25zdCBodWRNaXNzaW9uVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi10ZXh0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBjb25zdCBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIGNvbnN0IGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuXG4gIGNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5OZXh0QmF0Y2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtYmF0Y2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5Mb2NrSW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvY2tpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5SZXN5bmMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3luYycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5BdXRvU2NhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXV0b3NjYW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdCByZXN5bmNEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3luYy1kZXNjJykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIGNvbnN0IHJlc3luY0Nob2ljZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzeW5jLWNob2ljZXMnKSBhcyBIVE1MRGl2RWxlbWVudDtcblxuICBjb25zdCBzdW1tYXJ5QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1iYWRnZScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBjb25zdCBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpIGFzIEhUTUxIZWFkaW5nRWxlbWVudDtcbiAgY29uc3Qgc3VtbWFyeVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKSBhcyBIVE1MUGFyYWdyYXBoRWxlbWVudDtcbiAgY29uc3Qgc3VtbWFyeVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc2NvcmUnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3Qgc3VtbWFyeUFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYWNjdXJhY3knKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3Qgc3VtbWFyeUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1iZXN0JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgY29uc3QgY29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2xzLWhpbnQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3QgdGl0bGVIb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaG93JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgcHJvbXB0cyAodG91Y2ggdnMgZGVza3RvcClcbiAgY29uc3QgaXNDb2Fyc2UgPSB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gIGlmIChpc0NvYXJzZSkge1xuICAgIGNvbnRyb2xzSGludC5pbm5lckhUTUwgPSAnPHN0cm9uZz5UYXAgYW55IHN0ZXA8L3N0cm9uZz4gdG8gcmlkZSBlc2NhbGF0b3JzICZuYnNwO1x1MjAyMiZuYnNwOyBUYXAgPHN0cm9uZz5MT0NLIElOPC9zdHJvbmc+IGF0IHRhcmdldCBzY2FubmVyJztcbiAgICB0aXRsZUhvdy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2PjxzdHJvbmc+UmlkZSBFc2NhbGF0b3JzOjwvc3Ryb25nPiBUYXAgYW55IHN0ZXAgb24gdGhlIHN0YWlyY2FzZSB0byBjYXJyeSBwYXJjZWxzIGFjcm9zcyB0aWVycy48L2Rpdj5cbiAgICAgIDxkaXY+PHN0cm9uZz5DbGVhciBDdXN0b21zOjwvc3Ryb25nPiBUYXAgPHN0cm9uZz5MT0NLIElOPC9zdHJvbmc+IHdoZW4geW91IHJlYWNoIHRoZSBnbG93aW5nIHRhcmdldCBzY2FubmVyLjwvZGl2PlxuICAgICAgPGRpdj48c3Ryb25nPldhdGNoIGZvciBEcm9uZXM6PC9zdHJvbmc+IERvZGdlIGdsaXRjaCBkcm9uZXMgKG9yIHRhcCA8c3Ryb25nPkZJWCBHTElUQ0g8L3N0cm9uZz4pICZhbXA7IGdyYWIgQXV0by1TY2FubmVycyE8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgbGV0IGZlZWRiYWNrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGZ1bmN0aW9uIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBidG5NdXRlLnRleHRDb250ZW50ID0gc3RhdGlvbkF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG4gIHVwZGF0ZU11dGVMYWJlbCgpO1xuXG4gIC8vIEJ1dHRvbiBiaW5kaW5nc1xuICBmdW5jdGlvbiBoYW5kbGVTdGFydENsaWNrKCk6IHZvaWQge1xuICAgIGlmIChidG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBjYWxsYmFja3Mub25TdGFydCgpO1xuICB9XG5cbiAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgaGFuZGxlU3RhcnRDbGljaygpO1xuICB9KTtcblxuICB0aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaGFuZGxlU3RhcnRDbGljaygpO1xuICB9KTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSAmJiAhdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGhhbmRsZVN0YXJ0Q2xpY2soKTtcbiAgICB9XG4gIH0pO1xuXG4gIGJ0bk5leHRCYXRjaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBzdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBjYWxsYmFja3Mub25OZXh0QmF0Y2goKTtcbiAgfSk7XG5cbiAgYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBzdGF0aW9uQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzdGF0aW9uQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHVwZGF0ZU11dGVMYWJlbCgpO1xuICB9KTtcblxuICBidG5Mb2NrSW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25Mb2NrSW4oKSk7XG4gIGJ0blJlc3luYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNhbGxiYWNrcy5vbk9wZW5SZXN5bmMoKSk7XG4gIGJ0bkF1dG9TY2FuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uQXV0b1NjYW4oKSk7XG5cbiAgLy8gRXZlbnQgbGlzdGVuZXJzIGZyb20gUGhhc2VyIHNjZW5lXG4gIGdhbWVFdmVudHMub24oJ3JlYWR5JywgKCkgPT4ge1xuICAgIGJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU1RBUlQgRElTUEFUQ0gnO1xuICB9KTtcblxuICBnYW1lRXZlbnRzLm9uKCdodWQnLCAoc25hcDogSHVkU25hcHNob3QpID0+IHtcbiAgICBjb25zdCBwbGF5aW5nID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBodWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHBsYXlpbmcpO1xuICAgIGh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgcGxheWluZyk7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgaHVkQmF0Y2gudGV4dENvbnRlbnQgPSBgJHtzbmFwLmJhdGNoSW5kZXggKyAxfS8ke3NuYXAudG90YWxCYXRjaGVzfWA7XG4gICAgaHVkUGFyY2Vscy50ZXh0Q29udGVudCA9IGAke3NuYXAucGFyY2VsSW5kZXh9LyR7c25hcC5wYXJjZWxzSW5CYXRjaH1gO1xuICAgIGh1ZE1pc3Npb25MYWJlbC50ZXh0Q29udGVudCA9IGAke3NuYXAubWlzc2lvbkNhdGVnb3J5fSBDT05WRVJTSU9OYDtcbiAgICBodWRNaXNzaW9uVGV4dC50ZXh0Q29udGVudCA9IHNuYXAubWlzc2lvblRleHQ7XG4gICAgaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgaHVkU3RyZWFrLnRleHRDb250ZW50ID0gYFx1MDBENyR7c25hcC5tdWx0aXBsaWVyfWA7XG5cbiAgICAvLyBDb250ZXh0dWFsIGFjdGlvbiBidXR0b25zXG4gICAgYnRuTG9ja0luLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzbmFwLmNhcnJ5aW5nIHx8IHNuYXAuZ2xpdGNoZWQpO1xuICAgIGJ0bkxvY2tJbi50ZXh0Q29udGVudCA9IHNuYXAuYXRUYXJnZXRUaWVyXG4gICAgICA/IGlzQ29hcnNlXG4gICAgICAgID8gJ0xPQ0sgSU4nXG4gICAgICAgIDogJ0xPQ0sgSU4gKFNQQUNFKSdcbiAgICAgIDogaXNDb2Fyc2VcbiAgICAgICAgPyAnU1VCTUlUJ1xuICAgICAgICA6ICdMT0NLIElOIChTUEFDRSknO1xuXG4gICAgYnRuUmVzeW5jLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzbmFwLmNhcnJ5aW5nIHx8ICFzbmFwLmdsaXRjaGVkKTtcbiAgICBidG5SZXN5bmMudGV4dENvbnRlbnQgPSBpc0NvYXJzZSA/ICdGSVggR0xJVENIJyA6ICdGSVggR0xJVENIIChGKSc7XG5cbiAgICBidG5BdXRvU2Nhbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLmF1dG9TY2FubmVycyA8PSAwKTtcbiAgICBidG5BdXRvU2Nhbi50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICA/IGBBVVRPLVNDQU4gKCR7c25hcC5hdXRvU2Nhbm5lcnN9KWBcbiAgICAgIDogYEFVVE8tU0NBTiBcdTAwRDcke3NuYXAuYXV0b1NjYW5uZXJzfSAoRSlgO1xuICB9KTtcblxuICBnYW1lRXZlbnRzLm9uKCdmZWVkYmFjaycsICh7IHRleHQsIHRvbmUgfSkgPT4ge1xuICAgIGZlZWRiYWNrQmFubmVyLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICBmZWVkYmFja0Jhbm5lci5jbGFzc05hbWUgPSBgc2hvdyAke3RvbmV9YDtcbiAgICBpZiAoZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dChmZWVkYmFja1RpbWVyKTtcbiAgICB9XG4gICAgZmVlZGJhY2tUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICB9LCAzMjAwKTtcbiAgfSk7XG5cbiAgZ2FtZUV2ZW50cy5vbigncmVzeW5jT3BlbicsIChwcm9tcHQ6IFJlc3luY1Byb21wdERhdGEpID0+IHtcbiAgICBjb25zdCBkaXJEZXNjID1cbiAgICAgIHByb21wdC5zdGVwc0RlbHRhID4gMFxuICAgICAgICA/IGAke3Byb21wdC5zdGVwc0RlbHRhfSBzdGVwJHtwcm9tcHQuc3RlcHNEZWx0YSA+IDEgPyAncycgOiAnJ30gZG93biAoXHUwMEQ3JHtNYXRoLnBvdygxMCwgcHJvbXB0LnN0ZXBzRGVsdGEpfSlgXG4gICAgICAgIDogcHJvbXB0LnN0ZXBzRGVsdGEgPCAwXG4gICAgICAgICAgPyBgJHtNYXRoLmFicyhwcm9tcHQuc3RlcHNEZWx0YSl9IHN0ZXAke01hdGguYWJzKHByb21wdC5zdGVwc0RlbHRhKSA+IDEgPyAncycgOiAnJ30gdXAgKFx1MDBGNyR7TWF0aC5wb3coMTAsIE1hdGguYWJzKHByb21wdC5zdGVwc0RlbHRhKSl9KWBcbiAgICAgICAgICA6ICdzYW1lIHRpZXInO1xuICAgIHJlc3luY0Rlc2MudGV4dENvbnRlbnQgPSBgU3RhcnRlZCBhdCAke3Byb21wdC5zdGFydERpc3BsYXl9IFx1MjE5MiBtb3ZlZCAke2RpckRlc2N9LiBQaWNrIHRoZSB0cnVlIHZhbHVlIGluICR7cHJvbXB0LmN1cnJlbnRVbml0fTpgO1xuICAgIHJlc3luY0Nob2ljZXMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBwcm9tcHQuY2hvaWNlcy5mb3JFYWNoKChjaG9pY2UpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncmVzeW5jLWNob2ljZS1idG4nO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gY2hvaWNlLmxhYmVsO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjYWxsYmFja3Mub25TdWJtaXRSZXN5bmMoY2hvaWNlLmlzQ29ycmVjdCk7XG4gICAgICB9KTtcbiAgICAgIHJlc3luY0Nob2ljZXMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcblxuICAgIHJlc3luY01vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgfSk7XG5cbiAgZ2FtZUV2ZW50cy5vbigncmVzeW5jQ2xvc2UnLCAoKSA9PiB7XG4gICAgcmVzeW5jTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICB9KTtcblxuICBnYW1lRXZlbnRzLm9uKCdzdW1tYXJ5JywgKHNuYXA6IFN1bW1hcnlTbmFwc2hvdCkgPT4ge1xuICAgIHN1bW1hcnlCYWRnZS50ZXh0Q29udGVudCA9IHNuYXAuaXNGaW5hbFZpY3RvcnlcbiAgICAgID8gJ0FMTCBCQVRDSEVTIENMRUFSRUQhJ1xuICAgICAgOiBgQkFUQ0ggJHtzbmFwLmJhdGNoSW5kZXggKyAxfSBPRiAke3NuYXAudG90YWxCYXRjaGVzfSBDTEVBUkVEYDtcbiAgICBzdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSBzbmFwLmlzRmluYWxWaWN0b3J5XG4gICAgICA/ICdTVEFUSU9OIE1BU1RFUiBDRVJUSUZJRUQnXG4gICAgICA6IGAke3NuYXAuYmF0Y2hOYW1lLnRvVXBwZXJDYXNlKCl9IENPTVBMRVRFYDtcbiAgICBzdW1tYXJ5U3VidGl0bGUudGV4dENvbnRlbnQgPSBzbmFwLmlzRmluYWxWaWN0b3J5XG4gICAgICA/ICdZb3UgbWFzdGVyZWQgbWV0cmljIGNvbnZlcnNpb25zIGFjcm9zcyBMZW5ndGgsIE1hc3MsIGFuZCBDYXBhY2l0eSEnXG4gICAgICA6IGBBbGwgJHtzbmFwLnBhcmNlbHNDbGVhcmVkfSBwYXJjZWxzIGNsZWFyZWQgdGhyb3VnaCBwbmV1bWF0aWMgY3VzdG9tcyFgO1xuXG4gICAgc3VtbWFyeVNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgIHN1bW1hcnlBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke3NuYXAuYWNjdXJhY3l9JWA7XG4gICAgc3VtbWFyeUJlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5oaWdoU2NvcmUpO1xuXG4gICAgYnRuTmV4dEJhdGNoLnRleHRDb250ZW50ID0gc25hcC5pc0ZpbmFsVmljdG9yeSA/ICdQTEFZIEFHQUlOJyA6ICdORVhUIEJBVENIJztcbiAgICBzdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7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QUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5Qix1QkFBYSxlQUFlLEVBQUU7QUFBQSxRQUNoQztBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixxQkFBYSxTQUFTO0FBQUEsTUFDeEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxxQkFBYSxVQUFVO0FBQUEsTUFDekI7QUFBQSxNQUNBLFlBQVk7QUFDVixxQkFBYSxhQUFhO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFlBQVk7QUFDVixxQkFBYSxlQUFlO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFdBQVcsTUFBYztBQUN2QixxQkFBYSxXQUFXLElBQUk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQ2QscUJBQWEscUJBQXFCO0FBQUEsTUFDcEM7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixxQkFBYSxnQkFBZ0I7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsYUFBYSxXQUFvQjtBQUMvQixxQkFBYSxtQkFBbUIsU0FBUztBQUFBLE1BQzNDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
