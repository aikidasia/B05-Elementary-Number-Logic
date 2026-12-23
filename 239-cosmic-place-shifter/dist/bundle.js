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

  // ../tmp/pf-build-phaser-shim-QW56tc/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-QW56tc/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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

  // src/math/decimal.ts
  var MAX_POWER = 6;
  var MIN_POWER = -4;
  var PLACE_COLUMNS = [
    { power: 6, label: "1,000,000", shortLabel: "1M", powText: "10\u2076", isDecimal: false },
    { power: 5, label: "100,000", shortLabel: "100K", powText: "10\u2075", isDecimal: false },
    { power: 4, label: "10,000", shortLabel: "10K", powText: "10\u2074", isDecimal: false },
    { power: 3, label: "1,000", shortLabel: "1K", powText: "10\xB3", isDecimal: false },
    { power: 2, label: "100", shortLabel: "100", powText: "10\xB2", isDecimal: false },
    { power: 1, label: "10", shortLabel: "10", powText: "10\xB9", isDecimal: false },
    { power: 0, label: "1", shortLabel: "1", powText: "10\u2070", isDecimal: false },
    { power: -1, label: "0.1", shortLabel: "0.1", powText: "10\u207B\xB9", isDecimal: true },
    { power: -2, label: "0.01", shortLabel: "0.01", powText: "10\u207B\xB2", isDecimal: true },
    { power: -3, label: "0.001", shortLabel: "0.001", powText: "10\u207B\xB3", isDecimal: true },
    { power: -4, label: "0.0001", shortLabel: ".0001", powText: "10\u207B\u2074", isDecimal: true }
  ];
  function parseDecimal(raw) {
    const cleaned = raw.replace(/,/g, "").trim();
    const dotIdx = cleaned.indexOf(".");
    const intPart = dotIdx === -1 ? cleaned : cleaned.slice(0, dotIdx);
    const fracPart = dotIdx === -1 ? "" : cleaned.slice(dotIdx + 1);
    const combined = intPart + fracPart;
    let firstNonZero = -1;
    let lastNonZero = -1;
    for (let i = 0; i < combined.length; i++) {
      if (combined[i] !== "0") {
        if (firstNonZero === -1) firstNonZero = i;
        lastNonZero = i;
      }
    }
    if (firstNonZero === -1) {
      return { sigDigits: "0", leadPower: 0 };
    }
    const sigDigits = combined.slice(firstNonZero, lastNonZero + 1);
    const leadPower = intPart.length - 1 - firstNonZero;
    return { sigDigits, leadPower };
  }
  function canShift(val, deltaPower) {
    const newLead = val.leadPower + deltaPower;
    const newTail = newLead - (val.sigDigits.length - 1);
    return newLead <= MAX_POWER && newTail >= MIN_POWER;
  }
  function shiftDecimal(val, deltaPower) {
    return {
      sigDigits: val.sigDigits,
      leadPower: val.leadPower + deltaPower
    };
  }
  function isExactMatch(a, b) {
    return a.sigDigits === b.sigDigits && a.leadPower === b.leadPower;
  }
  function getShiftDelta(current, target) {
    return target.leadPower - current.leadPower;
  }
  function computeParMoves(delta) {
    const abs = Math.abs(delta);
    if (abs === 0) return 0;
    return Math.ceil(abs / 3);
  }
  function getColumnCells(val) {
    const lead = val.leadPower;
    const tail = lead - (val.sigDigits.length - 1);
    const displayHigh = Math.max(lead, 0);
    const displayLow = Math.min(tail, 0);
    return PLACE_COLUMNS.map((col) => {
      const p = col.power;
      if (p <= lead && p >= tail) {
        const idx = lead - p;
        return {
          power: p,
          kind: "digit",
          char: val.sigDigits[idx],
          digitIndex: idx
        };
      }
      if (p <= displayHigh && p >= displayLow) {
        return {
          power: p,
          kind: "zero",
          char: "0",
          digitIndex: -1
        };
      }
      return {
        power: p,
        kind: "empty",
        char: "",
        digitIndex: -1
      };
    });
  }
  function formatDecimal(val) {
    const cells = getColumnCells(val);
    let intStr = "";
    let fracStr = "";
    for (const cell of cells) {
      if (cell.kind === "empty") continue;
      if (cell.power >= 0) {
        intStr += cell.char;
      } else {
        fracStr += cell.char;
      }
    }
    if (!intStr) intStr = "0";
    const formattedInt = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return fracStr.length > 0 ? `${formattedInt}.${fracStr}` : formattedInt;
  }

  // src/data/missions.ts
  var SECTOR_META = {
    microscopic: { name: "MICROSCOPIC DOCK", color: 3718648, hex: "#38BDF8" },
    planetary: { name: "PLANETARY DOCK", color: 8490232, hex: "#818CF8" },
    galactic: { name: "GALACTIC DOCK", color: 16106818, hex: "#F5C542" }
  };
  var MISSIONS = [
    // SECTOR 1: MICROSCOPIC DOCK (small decimals, dividing & multiplying across decimal point)
    {
      id: 1,
      sector: "microscopic",
      sectorName: SECTOR_META.microscopic.name,
      sectorColor: SECTOR_META.microscopic.color,
      sectorHex: SECTOR_META.microscopic.hex,
      shipName: "Nano-Skiff V1",
      cargoName: "Quantum Crystal",
      startStr: "3.5",
      targetStr: "0.035"
    },
    {
      id: 2,
      sector: "microscopic",
      sectorName: SECTOR_META.microscopic.name,
      sectorColor: SECTOR_META.microscopic.color,
      sectorHex: SECTOR_META.microscopic.hex,
      shipName: "Cell-Dart Mk II",
      cargoName: "Cryo-Spore Vial",
      startStr: "0.48",
      targetStr: "48"
    },
    {
      id: 3,
      sector: "microscopic",
      sectorName: SECTOR_META.microscopic.name,
      sectorColor: SECTOR_META.microscopic.color,
      sectorHex: SECTOR_META.microscopic.hex,
      shipName: "Atom-Probe 7",
      cargoName: "Photon Isotope",
      startStr: "7",
      targetStr: "0.007"
    },
    {
      id: 4,
      sector: "microscopic",
      sectorName: SECTOR_META.microscopic.name,
      sectorColor: SECTOR_META.microscopic.color,
      sectorHex: SECTOR_META.microscopic.hex,
      shipName: "Quark Courier",
      cargoName: "Sub-Zero Lattice",
      startStr: "0.062",
      targetStr: "6.2"
    },
    // SECTOR 2: PLANETARY DOCK (mixed whole numbers & decimals)
    {
      id: 5,
      sector: "planetary",
      sectorName: SECTOR_META.planetary.name,
      sectorColor: SECTOR_META.planetary.color,
      sectorHex: SECTOR_META.planetary.hex,
      shipName: "Orbital Ferry 42",
      cargoName: "Titan Ore Core",
      startStr: "4.2",
      targetStr: "4,200"
    },
    {
      id: 6,
      sector: "planetary",
      sectorName: SECTOR_META.planetary.name,
      sectorColor: SECTOR_META.planetary.color,
      sectorHex: SECTOR_META.planetary.hex,
      shipName: "Strato-Liner IX",
      cargoName: "Ion-Cloud Cell",
      startStr: "650",
      targetStr: "0.65"
    },
    {
      id: 7,
      sector: "planetary",
      sectorName: SECTOR_META.planetary.name,
      sectorColor: SECTOR_META.planetary.color,
      sectorHex: SECTOR_META.planetary.hex,
      shipName: "Ring-Runner 12",
      cargoName: "Helium-3 Pod",
      startStr: "12.8",
      targetStr: "12,800"
    },
    {
      id: 8,
      sector: "planetary",
      sectorName: SECTOR_META.planetary.name,
      sectorColor: SECTOR_META.planetary.color,
      sectorHex: SECTOR_META.planetary.hex,
      shipName: "Lunar Freighter",
      cargoName: "Gravity Prism",
      startStr: "9,040",
      targetStr: "9.04"
    },
    // SECTOR 3: GALACTIC DOCK (large magnitudes & multi-step power-of-10 shifts)
    {
      id: 9,
      sector: "galactic",
      sectorName: SECTOR_META.galactic.name,
      sectorColor: SECTOR_META.galactic.color,
      sectorHex: SECTOR_META.galactic.hex,
      shipName: "Star-Cruiser 85",
      cargoName: "Nebula Singularity",
      startStr: "0.85",
      targetStr: "850,000"
    },
    {
      id: 10,
      sector: "galactic",
      sectorName: SECTOR_META.galactic.name,
      sectorColor: SECTOR_META.galactic.color,
      sectorHex: SECTOR_META.galactic.hex,
      shipName: "Deep-Void Ark",
      cargoName: "Dark-Matter Vial",
      startStr: "540,000",
      targetStr: "0.54"
    },
    {
      id: 11,
      sector: "galactic",
      sectorName: SECTOR_META.galactic.name,
      sectorColor: SECTOR_META.galactic.color,
      sectorHex: SECTOR_META.galactic.hex,
      shipName: "Pulsar Hauler",
      cargoName: "Starlight Matrix",
      startStr: "0.029",
      targetStr: "29,000"
    },
    {
      id: 12,
      sector: "galactic",
      sectorName: SECTOR_META.galactic.name,
      sectorColor: SECTOR_META.galactic.color,
      sectorHex: SECTOR_META.galactic.hex,
      shipName: "Hyperion Flagship",
      cargoName: "Galactic Star-Chart",
      startStr: "7,300,000",
      targetStr: "7.3"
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

  // src/audio/sound.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_spaceport.mp3",
    thrusterUp: "assets/audio/sfx_thruster_up.wav",
    thrusterDown: "assets/audio/sfx_thruster_down.wav",
    tileSlide: "assets/audio/sfx_tile_slide.wav",
    zeroChime: "assets/audio/sfx_zero_chime.wav",
    dockLock: "assets/audio/sfx_dock_lock.wav",
    overshoot: "assets/audio/sfx_overshoot.wav",
    uiClick: "assets/audio/sfx_ui_click.wav"
  };
  var SoundManager = class {
    audio;
    loading = false;
    ready = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "cosmic_place_shifter_mute",
        defaultSfxMinGapMs: 40
      });
    }
    async unlockAndStart() {
      try {
        await this.audio.unlock();
        if (!this.loading) {
          this.loading = true;
          await this.audio.load(TRACKS);
          this.ready = true;
        }
        if (this.ready && !this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    playThruster(direction) {
      if (!this.ready) return;
      this.audio.playSfx(direction === "up" ? "thrusterUp" : "thrusterDown", {
        volume: 0.7,
        jitter: 0.04
      });
    }
    playTileSlide() {
      if (!this.ready) return;
      this.audio.playSfx("tileSlide", { volume: 0.55, jitter: 0.05 });
    }
    playZeroChime() {
      if (!this.ready) return;
      this.audio.playSfx("zeroChime", { volume: 0.6, jitter: 0.03 });
    }
    playDockLock() {
      if (!this.ready) return;
      this.audio.playSfx("dockLock", { volume: 0.85 });
    }
    playOvershoot() {
      if (!this.ready) return;
      this.audio.playSfx("overshoot", { volume: 0.75 });
    }
    playClick() {
      if (!this.ready) return;
      this.audio.playSfx("uiClick", { volume: 0.5 });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/StarportScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var StarportScene = class extends import_phaser.default.Scene {
    bus;
    bg;
    starGfx;
    railGfx;
    fxGfx;
    dockBay;
    ship;
    cargoPod;
    bayLabel;
    shipLabel;
    stars = [];
    particles = [];
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    trackY = 230;
    trackLeft = 140;
    trackRight = 1140;
    bayX = 640;
    stepPx = 75;
    // Dynamic motion state
    shiftDelta = 0;
    // target.leadPower - current.leadPower
    shipVisualOffset = 0;
    // smoothed offset in powers-of-10 units (-6..+6)
    shipTargetOffset = 0;
    shipX = 480;
    shipY = 230;
    bobTime = 0;
    sectorColor = 3718648;
    isDocked = false;
    isOvershot = false;
    overshootTimer = 0;
    dockPulse = 0;
    cargoTimer = 0;
    cargoText = "";
    simPaused = false;
    resizeHandler;
    constructor() {
      super({ key: "StarportScene" });
    }
    init(data) {
      if (data?.bus) {
        this.bus = data.bus;
      }
      this.shiftDelta = 0;
      this.shipVisualOffset = 0;
      this.shipTargetOffset = 0;
      this.isDocked = false;
      this.isOvershot = false;
      this.overshootTimer = 0;
      this.dockPulse = 0;
      this.cargoTimer = 0;
      this.particles = [];
    }
    preload() {
      if (!this.textures.exists("starport_bg")) {
        this.load.image("starport_bg", "assets/backgrounds/starport_bg.png");
      }
      if (!this.textures.exists("spacecraft")) {
        this.load.image("spacecraft", "assets/sprites/spacecraft.png");
      }
      if (!this.textures.exists("dock_bay")) {
        this.load.image("dock_bay", "assets/sprites/dock_bay.png");
      }
      if (!this.textures.exists("cargo_pod")) {
        this.load.image("cargo_pod", "assets/sprites/cargo_pod.png");
      }
    }
    create() {
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      this.bg = this.add.image(this.viewW / 2, this.viewH / 2, "starport_bg");
      this.bg.setDepth(0);
      this.starGfx = this.add.graphics().setDepth(1);
      this.initStars();
      this.railGfx = this.add.graphics().setDepth(2);
      this.dockBay = this.add.image(this.viewW / 2, this.trackY, "dock_bay");
      this.dockBay.setOrigin(0.5, 0.68);
      this.dockBay.setDepth(3);
      this.fxGfx = this.add.graphics().setDepth(4);
      this.ship = this.add.image(this.viewW / 2 - 180, this.trackY, "spacecraft");
      this.ship.setOrigin(0.5, 0.5);
      this.ship.setDepth(5);
      this.cargoPod = this.add.image(this.viewW / 2, this.trackY, "cargo_pod");
      this.cargoPod.setOrigin(0.5, 0.5);
      this.cargoPod.setDepth(6);
      this.cargoPod.setVisible(false);
      this.bayLabel = this.add.text(this.viewW / 2, this.trackY - 76, "DOCKING BAY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#F5C542",
        stroke: "#0B0E24",
        strokeThickness: 4
      }).setOrigin(0.5, 1).setDepth(7);
      this.shipLabel = this.add.text(this.ship.x, this.trackY + 46, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#7DD3FC",
        stroke: "#0B0E24",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(7);
      this.applyLayout(this.viewW, this.viewH);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      if (this.bus) {
        const onMissionStart = (payload) => {
          this.sectorColor = payload.sectorColor;
          this.shiftDelta = payload.shiftDelta;
          this.shipTargetOffset = -Math.max(-6, Math.min(6, payload.shiftDelta));
          this.shipVisualOffset = this.shipTargetOffset;
          this.isDocked = false;
          this.isOvershot = false;
          this.overshootTimer = 0;
          this.dockPulse = 0;
          this.cargoTimer = 0;
          this.cargoPod.setVisible(false);
          this.ship.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          this.shipLabel.setText(payload.shipName.toUpperCase());
          this.updateShipPositionImmediate();
        };
        const onThrusterFired = (payload) => {
          this.shiftDelta = payload.newShiftDelta;
          this.shipTargetOffset = -Math.max(-6, Math.min(6, payload.newShiftDelta));
          this.isOvershot = payload.overshot;
          if (payload.overshot) {
            this.overshootTimer = 1.1;
            this.spawnThrusterBurst(payload.deltaPower > 0 ? "forward" : "reverse", 28, 16486972);
          } else {
            this.spawnThrusterBurst(
              payload.deltaPower > 0 ? "forward" : "reverse",
              22,
              payload.deltaPower > 0 ? 3718648 : 16106818
            );
          }
        };
        const onDocked = (payload) => {
          this.isDocked = true;
          this.isOvershot = false;
          this.shiftDelta = 0;
          this.shipTargetOffset = 0;
          this.dockPulse = 1;
          this.cargoTimer = 1.65;
          this.cargoText = payload.cargoName;
          this.cargoPod.setPosition(this.bayX, this.trackY);
          this.cargoPod.setScale(0.05);
          this.cargoPod.setAlpha(1);
          this.cargoPod.setVisible(true);
          this.spawnCelebrationBurst(this.bayX, this.trackY);
        };
        const onOutOfRange = () => {
          this.overshootTimer = 0.5;
        };
        this.bus.on("mission:start", onMissionStart);
        this.bus.on("thruster:fired", onThrusterFired);
        this.bus.on("mission:docked", onDocked);
        this.bus.on("thruster:blocked", onOutOfRange);
        this.events.once("shutdown", () => {
          if (this.resizeHandler) {
            this.scale.off("resize", this.resizeHandler);
          }
          this.bus.off("mission:start", onMissionStart);
          this.bus.off("thruster:fired", onThrusterFired);
          this.bus.off("mission:docked", onDocked);
          this.bus.off("thruster:blocked", onOutOfRange);
        });
      }
      this.bus?.emit("scene:ready");
    }
    initStars() {
      this.stars = [];
      const palette = [16777215, 8246268, 16639626, 12891645];
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random() * 0.65,
          r: 0.8 + Math.random() * 1.8,
          speed: 4e-3 + Math.random() * 0.012,
          phase: Math.random() * Math.PI * 2,
          color: palette[i % palette.length]
        });
      }
    }
    applyLayout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      if (this.bg) {
        const scaleX = this.viewW / 2048;
        const scaleY = this.viewH / 1024;
        const bgScale = Math.max(scaleX, scaleY) * 1.04;
        this.bg.setPosition(this.viewW / 2, this.viewH / 2);
        this.bg.setScale(bgScale);
      }
      const isCompact = this.viewH <= 500;
      const topReserve = isCompact ? 76 : 112;
      const bottomReserve = isCompact ? 176 : 256;
      const usableH = Math.max(80, this.viewH - topReserve - bottomReserve);
      this.trackY = topReserve + usableH * 0.54;
      const sideMargin = Math.max(48, this.viewW * 0.09);
      this.trackLeft = sideMargin;
      this.trackRight = this.viewW - sideMargin;
      this.bayX = this.viewW / 2;
      this.stepPx = Math.min(76, (this.trackRight - this.trackLeft) / 13);
      const bayScale = isCompact ? 0.25 : Math.min(0.42, usableH * 0.68 / 320);
      const shipScale = isCompact ? 0.24 : Math.min(0.36, usableH * 0.34 / 103);
      this.dockBay?.setPosition(this.bayX, this.trackY).setScale(bayScale);
      this.ship?.setScale(shipScale);
      const bayOffsetLabel = Math.max(38, bayScale * 170);
      this.bayLabel?.setPosition(this.bayX, this.trackY - bayOffsetLabel);
      this.bayLabel?.setVisible(!isCompact || usableH >= 96);
      this.updateShipPositionImmediate();
    }
    updateShipPositionImmediate() {
      this.shipX = this.bayX + this.shipVisualOffset * this.stepPx;
      this.shipY = this.trackY;
      if (this.ship) {
        this.ship.setPosition(this.shipX, this.shipY);
      }
      if (this.shipLabel) {
        this.shipLabel.setPosition(this.shipX, this.shipY + (this.viewH <= 500 ? 24 : 34));
      }
    }
    spawnThrusterBurst(dir, count, color) {
      const nozzleX = dir === "forward" ? this.shipX - 34 : this.shipX + 34;
      const baseVx = dir === "forward" ? -180 : 180;
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * 90;
        this.particles.push({
          x: nozzleX + (Math.random() - 0.5) * 8,
          y: this.shipY + (Math.random() - 0.5) * 14,
          vx: baseVx * (0.6 + Math.random() * 0.9),
          vy: spread,
          life: 0.3 + Math.random() * 0.28,
          maxLife: 0.58,
          size: 2.5 + Math.random() * 4,
          color: i % 3 === 0 ? 16777215 : color
        });
      }
    }
    spawnCelebrationBurst(cx, cy) {
      const colors = [16106818, 3718648, 3462041, 16777215];
      for (let i = 0; i < 42; i++) {
        const angle = Math.PI * 2 * i / 42 + (Math.random() - 0.5) * 0.2;
        const speed = 70 + Math.random() * 170;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.55 + Math.random() * 0.5,
          maxLife: 1.05,
          size: 2.5 + Math.random() * 4.5,
          color: colors[i % colors.length]
        });
      }
    }
    getShipTelemetry() {
      return {
        x: Math.round(this.shipX),
        y: Math.round(this.shipY),
        aligned: this.shiftDelta === 0
      };
    }
    setPaused(paused) {
      this.simPaused = paused;
    }
    stepSim(dt) {
      this.bobTime += dt;
      const lerpRate = this.isDocked ? 8.5 : 6.8;
      const diff = this.shipTargetOffset - this.shipVisualOffset;
      this.shipVisualOffset += diff * Math.min(1, dt * lerpRate);
      if (Math.abs(diff) < 5e-3) {
        this.shipVisualOffset = this.shipTargetOffset;
      }
      let wobbleX = 0;
      if (this.overshootTimer > 0) {
        this.overshootTimer = Math.max(0, this.overshootTimer - dt);
        wobbleX = Math.sin(this.overshootTimer * 28) * 10 * this.overshootTimer;
        if (this.overshootTimer > 0.35) {
          this.ship.setTint(16486972).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          this.ship.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      const hoverY = this.isDocked ? 0 : Math.sin(this.bobTime * 2.8) * 4.5;
      this.shipX = this.bayX + this.shipVisualOffset * this.stepPx + wobbleX;
      this.shipY = this.trackY + hoverY;
      this.ship.setPosition(this.shipX, this.shipY);
      const velTilt = import_phaser.default.Math.Clamp(diff * 0.04, -0.14, 0.14);
      this.ship.setRotation(velTilt);
      this.dockBay.rotation += dt * (this.isDocked ? 0.9 : 0.18);
      if (this.shipLabel) {
        this.shipLabel.setPosition(this.shipX, this.shipY + (this.viewH <= 500 ? 24 : 34));
        this.shipLabel.setVisible(!this.isDocked && this.viewH > 460);
      }
      if (!this.isDocked && Math.random() < dt * 16) {
        this.particles.push({
          x: this.shipX - 30,
          y: this.shipY + (Math.random() - 0.5) * 8,
          vx: -45 - Math.random() * 35,
          vy: (Math.random() - 0.5) * 16,
          life: 0.22,
          maxLife: 0.22,
          size: 2.2,
          color: this.sectorColor
        });
      }
      if (this.cargoTimer > 0) {
        this.cargoTimer = Math.max(0, this.cargoTimer - dt);
        const t = 1 - this.cargoTimer / 1.65;
        const targetScale = this.viewH <= 500 ? 0.22 : 0.34;
        const popScale = t < 0.25 ? t / 0.25 * targetScale * 1.15 : targetScale;
        this.cargoPod.setScale(popScale);
        this.cargoPod.setPosition(this.bayX, this.trackY - t * (this.viewH <= 500 ? 28 : 48));
        this.cargoPod.rotation += dt * 1.4;
        if (t > 0.75) {
          this.cargoPod.setAlpha(Math.max(0, (1 - t) / 0.25));
        }
        if (this.cargoTimer <= 0) {
          this.cargoPod.setVisible(false);
        }
      }
      if (this.dockPulse > 0) {
        this.dockPulse = Math.max(0, this.dockPulse - dt * 1.1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
      }
      this.renderStars(dt);
      this.renderRail();
      this.renderParticles();
    }
    renderStars(dt) {
      this.starGfx.clear();
      for (const s of this.stars) {
        s.x -= s.speed * dt;
        if (s.x < 0) s.x += 1;
        const alpha = 0.35 + 0.45 * Math.sin(this.bobTime * 2.2 + s.phase);
        this.starGfx.fillStyle(s.color, alpha);
        this.starGfx.fillCircle(s.x * this.viewW, s.y * this.viewH, s.r);
      }
    }
    renderRail() {
      this.railGfx.clear();
      this.railGfx.lineStyle(2, this.sectorColor, 0.28);
      this.railGfx.beginPath();
      this.railGfx.moveTo(this.trackLeft, this.trackY);
      this.railGfx.lineTo(this.trackRight, this.trackY);
      this.railGfx.strokePath();
      for (let i = -6; i <= 6; i++) {
        const tx = this.bayX + i * this.stepPx;
        if (tx < this.trackLeft || tx > this.trackRight) continue;
        const isCenter = i === 0;
        const tickH = isCenter ? 18 : 8;
        this.railGfx.lineStyle(isCenter ? 2.5 : 1.5, isCenter ? 16106818 : 8246268, isCenter ? 0.9 : 0.35);
        this.railGfx.beginPath();
        this.railGfx.moveTo(tx, this.trackY - tickH);
        this.railGfx.lineTo(tx, this.trackY + tickH);
        this.railGfx.strokePath();
      }
      if (!this.isDocked && Math.abs(this.shipX - this.bayX) > 8) {
        const beamColor = this.isOvershot ? 16486972 : 3718648;
        this.railGfx.lineStyle(3, beamColor, 0.55);
        this.railGfx.beginPath();
        this.railGfx.moveTo(this.shipX, this.trackY);
        this.railGfx.lineTo(this.bayX, this.trackY);
        this.railGfx.strokePath();
      }
      if (this.dockPulse > 0) {
        const radius = 48 + (1 - this.dockPulse) * 90;
        this.railGfx.lineStyle(4, 16106818, this.dockPulse * 0.9);
        this.railGfx.strokeCircle(this.bayX, this.trackY, radius);
      }
    }
    renderParticles() {
      this.fxGfx.clear();
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
      }
    }
    update(_time, delta) {
      if (this.simPaused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSim(dt);
    }
  };

  // src/ui/ConsoleUI.ts
  var ConsoleUI = class {
    constructor(cb) {
      this.cb = cb;
      this.topHud = document.getElementById("top-hud");
      this.statusBanner = document.getElementById("status-banner");
      this.consoleDock = document.getElementById("console-dock");
      this.titleModal = document.getElementById("title-modal");
      this.endModal = document.getElementById("end-modal");
      this.sectorDot = document.getElementById("sector-dot");
      this.sectorLabel = document.getElementById("sector-label");
      this.missionCounter = document.getElementById("mission-counter");
      this.hudScore = document.getElementById("hud-score");
      this.hudStreak = document.getElementById("hud-streak");
      this.hudShields = document.getElementById("hud-shields");
      this.hudCargo = document.getElementById("hud-cargo");
      this.muteIcon = document.getElementById("mute-icon");
      this.currentReadout = document.getElementById("current-readout");
      this.targetReadout = document.getElementById("target-readout");
      this.fuelChip = document.getElementById("fuel-chip");
      this.fuelVal = document.getElementById("fuel-val");
      this.parVal = document.getElementById("par-val");
      this.placeConsole = document.getElementById("place-console");
      this.pvGrid = document.getElementById("pv-grid");
      this.tilesLayer = document.getElementById("tiles-layer");
      this.thrusterButtons = Array.from(
        document.querySelectorAll(".thruster-btn")
      );
      this.buildPlaceValueGrid();
      this.bindEvents();
      this.updateTouchCopy();
      this.resizeObserver = new ResizeObserver(() => {
        if (this.currentValRef) {
          this.positionDigitTiles(this.currentValRef, false);
        }
      });
      this.resizeObserver.observe(this.placeConsole);
    }
    cb;
    topHud;
    statusBanner;
    consoleDock;
    titleModal;
    endModal;
    sectorDot;
    sectorLabel;
    missionCounter;
    hudScore;
    hudStreak;
    hudShields;
    hudCargo;
    muteIcon;
    currentReadout;
    targetReadout;
    fuelChip;
    fuelVal;
    parVal;
    placeConsole;
    pvGrid;
    tilesLayer;
    thrusterButtons;
    slotElements = /* @__PURE__ */ new Map();
    digitTiles = [];
    prevZeroPowers = /* @__PURE__ */ new Set();
    currentValRef = null;
    resizeObserver;
    buildPlaceValueGrid() {
      this.pvGrid.innerHTML = "";
      this.slotElements.clear();
      for (const col of PLACE_COLUMNS) {
        const colEl = document.createElement("div");
        colEl.className = `pv-col${col.isDecimal ? " decimal-side" : ""}`;
        colEl.dataset.power = String(col.power);
        const header = document.createElement("div");
        header.className = "pv-header";
        header.innerHTML = `<span class="pv-name">${col.shortLabel}</span><span class="pv-pow">${col.powText}</span>`;
        const slot = document.createElement("div");
        slot.className = "pv-slot";
        slot.dataset.power = String(col.power);
        colEl.appendChild(header);
        colEl.appendChild(slot);
        this.pvGrid.appendChild(colEl);
        this.slotElements.set(col.power, slot);
        if (col.power === 0) {
          const anchor = document.createElement("div");
          anchor.className = "pv-decimal-anchor";
          anchor.innerHTML = '<div class="decimal-beam"></div><span class="decimal-tag">DEC</span><div class="decimal-dot" aria-label="Decimal Point"></div>';
          this.pvGrid.appendChild(anchor);
        }
      }
    }
    bindEvents() {
      document.getElementById("btn-start")?.addEventListener("click", () => {
        this.cb.onStart();
      });
      document.getElementById("btn-restart")?.addEventListener("click", () => {
        this.cb.onRestart();
      });
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMutedVisual(muted);
      });
      for (const btn of this.thrusterButtons) {
        btn.addEventListener("click", () => {
          const delta = Number(btn.dataset.shift);
          if (!Number.isFinite(delta)) return;
          btn.classList.add("fired");
          setTimeout(() => btn.classList.remove("fired"), 130);
          this.cb.onFireThruster(delta);
        });
      }
    }
    updateTouchCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const hint = document.getElementById("title-control-hint");
      if (hint) {
        hint.textContent = isCoarse ? "Tap \xD710\u207F or \xF710\u207F thruster buttons to slide digit tiles" : "Keys 1\u20136 or \u2190/\u2192 to fire thrusters \u2022 Click or tap buttons";
      }
    }
    setMutedVisual(muted) {
      this.muteIcon.textContent = muted ? "MUTED" : "SFX ON";
    }
    showTitle(save) {
      this.titleModal.classList.remove("hidden");
      this.endModal.classList.add("hidden");
      this.topHud.classList.add("hidden");
      this.statusBanner.classList.add("hidden");
      this.consoleDock.classList.add("hidden");
      const bestScoreEl = document.getElementById("title-best-score");
      const bestCargoEl = document.getElementById("title-best-cargo");
      if (bestScoreEl) bestScoreEl.textContent = save.highScore.toLocaleString();
      if (bestCargoEl) bestCargoEl.textContent = String(save.bestCargo);
    }
    showPlaying() {
      this.titleModal.classList.add("hidden");
      this.endModal.classList.add("hidden");
      this.topHud.classList.remove("hidden");
      this.statusBanner.classList.remove("hidden");
      this.consoleDock.classList.remove("hidden");
    }
    showEndModal(opts) {
      this.endModal.classList.remove("hidden");
      const kicker = document.getElementById("end-kicker");
      const title = document.getElementById("end-title");
      const desc = document.getElementById("end-desc");
      const scoreEl = document.getElementById("end-score");
      const cargoEl = document.getElementById("end-cargo");
      const streakEl = document.getElementById("end-streak");
      if (kicker) {
        kicker.textContent = opts.victory ? "Master Dockmaster" : "Shield Cells Depleted";
      }
      if (title) {
        title.innerHTML = opts.victory ? "ALL SECTORS <span>DOCKED!</span>" : "SHIFT <span>INTERRUPTED</span>";
      }
      if (desc) {
        desc.textContent = opts.victory ? "Outstanding place-value precision across Microscopic, Planetary, and Galactic Docks!" : "Your spacecraft ran out of thruster fuel. Re-engage the console and align those powers of 10!";
      }
      if (scoreEl) scoreEl.textContent = opts.score.toLocaleString();
      if (cargoEl) cargoEl.textContent = String(opts.cargo);
      if (streakEl) streakEl.textContent = `${opts.bestStreak}\xD7`;
    }
    updateHud(opts) {
      this.sectorDot.style.background = opts.mission.sectorHex;
      this.sectorDot.style.boxShadow = `0 0 10px ${opts.mission.sectorHex}`;
      this.sectorLabel.textContent = opts.mission.sectorName;
      this.missionCounter.textContent = `${opts.missionIndex + 1}/${opts.totalMissions}`;
      this.hudScore.textContent = opts.score.toLocaleString();
      this.hudStreak.textContent = `${opts.streak}\xD7`;
      this.hudCargo.textContent = String(opts.cargoCount);
      this.targetReadout.textContent = formatDecimal(opts.targetVal);
      this.fuelVal.textContent = String(opts.fuelLeft);
      this.parVal.textContent = String(opts.parMoves);
      this.fuelChip.classList.toggle("low", opts.fuelLeft <= 2);
      const cells = this.hudShields.querySelectorAll(".shield-cell");
      cells.forEach((cell, idx) => {
        cell.classList.toggle("spent", idx >= opts.lives);
      });
    }
    /**
     * Initializes persistent significant-digit tile elements for a new mission.
     */
    initMissionTiles(val) {
      this.tilesLayer.innerHTML = "";
      this.digitTiles = [];
      this.prevZeroPowers.clear();
      this.placeConsole.classList.remove("flash-overshoot", "flash-docked");
      for (let i = 0; i < val.sigDigits.length; i++) {
        const tile = document.createElement("div");
        tile.className = "digit-tile";
        tile.textContent = val.sigDigits[i];
        this.tilesLayer.appendChild(tile);
        this.digitTiles.push(tile);
      }
      this.currentValRef = val;
      this.renderPlaceholderZeros(val, false);
      this.currentReadout.textContent = formatDecimal(val);
      this.updateThrusterButtons(val, false);
      requestAnimationFrame(() => {
        this.positionDigitTiles(val, false);
      });
    }
    /**
     * Updates digit tiles with smooth slide animation and highlights any newly annexed placeholder zeros.
     * Returns true if new placeholder zeros were annexed on this shift!
     */
    updateValue(val, locked) {
      this.currentValRef = val;
      this.currentReadout.textContent = formatDecimal(val);
      const annexedNewZero = this.renderPlaceholderZeros(val, true);
      this.positionDigitTiles(val, true);
      this.updateThrusterButtons(val, locked);
      for (const tile of this.digitTiles) {
        tile.classList.toggle("docked-glow", locked);
      }
      return annexedNewZero;
    }
    renderPlaceholderZeros(val, animateNew) {
      const cells = getColumnCells(val);
      const nextZeros = /* @__PURE__ */ new Set();
      let annexedNew = false;
      for (const cell of cells) {
        const slot = this.slotElements.get(cell.power);
        if (!slot) continue;
        if (cell.kind === "zero") {
          nextZeros.add(cell.power);
          slot.classList.add("has-zero");
          const wasZero = this.prevZeroPowers.has(cell.power);
          if (!wasZero) {
            slot.innerHTML = '<span class="placeholder-zero">0</span>';
            if (animateNew) annexedNew = true;
          }
        } else {
          slot.classList.remove("has-zero");
          slot.innerHTML = "";
        }
      }
      this.prevZeroPowers = nextZeros;
      return annexedNew;
    }
    positionDigitTiles(val, animate) {
      const layerRect = this.tilesLayer.getBoundingClientRect();
      if (layerRect.width === 0) return;
      const cells = getColumnCells(val);
      for (const cell of cells) {
        if (cell.kind !== "digit") continue;
        const tile = this.digitTiles[cell.digitIndex];
        const slot = this.slotElements.get(cell.power);
        if (!tile || !slot) continue;
        const slotRect = slot.getBoundingClientRect();
        const x = slotRect.left - layerRect.left;
        const y = slotRect.top - layerRect.top;
        if (!animate) {
          tile.style.transition = "none";
        }
        tile.style.width = `${slotRect.width}px`;
        tile.style.height = `${slotRect.height}px`;
        tile.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        if (!animate) {
          void tile.offsetWidth;
          tile.style.transition = "";
        }
      }
    }
    updateThrusterButtons(val, locked) {
      for (const btn of this.thrusterButtons) {
        const delta = Number(btn.dataset.shift);
        btn.disabled = locked || !canShift(val, delta);
      }
    }
    setStatus(text, mode) {
      this.statusBanner.textContent = text;
      this.statusBanner.classList.remove("overshoot", "docked");
      this.placeConsole.classList.remove("flash-overshoot", "flash-docked");
      if (mode === "overshoot") {
        this.statusBanner.classList.add("overshoot");
        this.placeConsole.classList.add("flash-overshoot");
      } else if (mode === "docked") {
        this.statusBanner.classList.add("docked");
        this.placeConsole.classList.add("flash-docked");
      }
    }
    dispose() {
      this.resizeObserver.disconnect();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestCargo: 0,
    bestStreak: 0
  };
  var SAVE_KEY = "cosmic_place_shifter_records";
  var CosmicPlaceShifterApp = class {
    bus = new eventemitter3_default();
    sound = new SoundManager();
    ui;
    phaserGame;
    starportScene = null;
    save = { ...DEFAULT_SAVE };
    screen = "title";
    score = 0;
    lives = 3;
    streak = 0;
    bestStreak = 0;
    cargoCount = 0;
    missionIndex = 0;
    currentMission = MISSIONS[0];
    currentVal = parseDecimal(MISSIONS[0].startStr);
    targetVal = parseDecimal(MISSIONS[0].targetStr);
    parMoves = 1;
    fuelLeft = 6;
    movesUsed = 0;
    overshot = false;
    docking = false;
    nextMissionTimer = 0;
    paused = false;
    // Gamepad polling state
    gpCooldown = 0;
    async init() {
      await this.hydrateSave();
      this.ui = new ConsoleUI({
        onStart: () => this.startGame(),
        onRestart: () => this.startGame(),
        onFireThruster: (delta) => this.fireThruster(delta),
        onToggleMute: () => this.sound.toggleMute()
      });
      this.ui.setMutedVisual(this.sound.isMuted());
      try {
        await document.fonts.ready;
      } catch {
      }
      this.bootPhaser();
      this.bindKeyboard();
      this.registerWindowHandle();
      this.setupAutoSave();
      this.ui.showTitle(this.save);
    }
    async hydrateSave() {
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.save = {
        ...DEFAULT_SAVE,
        ...raw && typeof raw === "object" ? raw : {},
        highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
        bestCargo: Number.isFinite(raw?.bestCargo) ? Number(raw.bestCargo) : 0,
        bestStreak: Number.isFinite(raw?.bestStreak) ? Number(raw.bestStreak) : 0
      };
    }
    persistRecords() {
      this.save.highScore = Math.max(this.save.highScore, this.score);
      this.save.bestCargo = Math.max(this.save.bestCargo, this.cargoCount);
      this.save.bestStreak = Math.max(this.save.bestStreak, this.bestStreak);
      void saveState(SAVE_KEY, this.save);
    }
    setupAutoSave() {
      registerAutoSave(
        () => {
          this.save.highScore = Math.max(this.save.highScore, this.score);
          this.save.bestCargo = Math.max(this.save.bestCargo, this.cargoCount);
          this.save.bestStreak = Math.max(this.save.bestStreak, this.bestStreak);
          return { [SAVE_KEY]: this.save };
        },
        { intervalMs: 12e3 }
      );
    }
    bootPhaser() {
      const container = document.getElementById("phaser-container");
      const scene = new StarportScene();
      this.starportScene = scene;
      const config = {
        type: import_phaser2.default.AUTO,
        parent: container,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720,
        backgroundColor: "#0B0E24",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [scene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.scene.start("StarportScene", { bus: this.bus });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      this.phaserGame.events.on(import_phaser2.default.Core.Events.STEP, (_time, delta) => {
        const dt = Math.min(0.05, delta / 1e3);
        this.tick(dt);
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing" || this.docking) return;
        switch (e.key) {
          case "1":
            this.fireThruster(3);
            break;
          case "2":
            this.fireThruster(2);
            break;
          case "3":
          case "ArrowLeft":
            e.preventDefault();
            this.fireThruster(1);
            break;
          case "4":
          case "ArrowRight":
            e.preventDefault();
            this.fireThruster(-1);
            break;
          case "5":
            this.fireThruster(-2);
            break;
          case "6":
            this.fireThruster(-3);
            break;
          case "m":
          case "M": {
            const muted = this.sound.toggleMute();
            this.ui.setMutedVisual(muted);
            break;
          }
        }
      });
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || this.docking) return;
      if (this.gpCooldown > 0) {
        this.gpCooldown = Math.max(0, this.gpCooldown - dt);
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const axisX = pad.axes[0] ?? 0;
      const dLeft = pad.buttons[14]?.pressed;
      const dRight = pad.buttons[15]?.pressed;
      const lb = pad.buttons[4]?.pressed;
      const rb = pad.buttons[5]?.pressed;
      if (lb) {
        this.fireThruster(2);
        this.gpCooldown = 0.28;
      } else if (rb) {
        this.fireThruster(-2);
        this.gpCooldown = 0.28;
      } else if (dLeft || axisX < -0.6) {
        this.fireThruster(1);
        this.gpCooldown = 0.25;
      } else if (dRight || axisX > 0.6) {
        this.fireThruster(-1);
        this.gpCooldown = 0.25;
      }
    }
    startGame() {
      void this.sound.unlockAndStart();
      this.sound.playClick();
      this.screen = "playing";
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.bestStreak = 0;
      this.cargoCount = 0;
      this.missionIndex = 0;
      this.docking = false;
      this.nextMissionTimer = 0;
      this.ui.showPlaying();
      this.loadMission(0);
    }
    loadMission(index) {
      this.missionIndex = index;
      this.currentMission = MISSIONS[index];
      this.currentVal = parseDecimal(this.currentMission.startStr);
      this.targetVal = parseDecimal(this.currentMission.targetStr);
      const delta = getShiftDelta(this.currentVal, this.targetVal);
      this.parMoves = Math.max(1, computeParMoves(delta));
      this.fuelLeft = this.parMoves + 5;
      this.movesUsed = 0;
      this.overshot = false;
      this.docking = false;
      this.nextMissionTimer = 0;
      this.ui.updateHud({
        mission: this.currentMission,
        missionIndex: this.missionIndex,
        totalMissions: MISSIONS.length,
        score: this.score,
        streak: this.streak,
        lives: this.lives,
        cargoCount: this.cargoCount,
        fuelLeft: this.fuelLeft,
        parMoves: this.parMoves,
        targetVal: this.targetVal
      });
      this.ui.initMissionTiles(this.currentVal);
      this.updateAlignmentStatus(delta, false);
      this.bus.emit("mission:start", {
        shiftDelta: delta,
        sectorColor: this.currentMission.sectorColor,
        shipName: this.currentMission.shipName
      });
    }
    fireThruster(deltaPower) {
      if (this.screen !== "playing" || this.docking || this.paused) return false;
      void this.sound.unlockAndStart();
      if (!canShift(this.currentVal, deltaPower)) {
        this.sound.playOvershoot();
        this.bus.emit("thruster:blocked");
        this.ui.setStatus("CONSOLE BOUNDARY REACHED \u2014 TRY REVERSE THRUSTERS", "overshoot");
        return false;
      }
      const prevDelta = getShiftDelta(this.currentVal, this.targetVal);
      this.currentVal = shiftDecimal(this.currentVal, deltaPower);
      this.movesUsed += 1;
      this.fuelLeft = Math.max(0, this.fuelLeft - 1);
      const newDelta = getShiftDelta(this.currentVal, this.targetVal);
      const matched = isExactMatch(this.currentVal, this.targetVal);
      const crossedTarget = !matched && (prevDelta > 0 && newDelta < 0 || prevDelta < 0 && newDelta > 0);
      const driftedAway = !matched && Math.abs(newDelta) > Math.abs(prevDelta);
      this.overshot = crossedTarget || driftedAway;
      this.sound.playThruster(deltaPower > 0 ? "up" : "down");
      this.sound.playTileSlide();
      const annexedZero = this.ui.updateValue(this.currentVal, matched);
      if (annexedZero) {
        setTimeout(() => this.sound.playZeroChime(), 160);
      }
      this.bus.emit("thruster:fired", {
        deltaPower,
        newShiftDelta: newDelta,
        overshot: this.overshot
      });
      if (matched) {
        this.handleDocked();
      } else if (this.fuelLeft <= 0) {
        this.handleFuelDepleted();
      } else {
        if (this.overshot) {
          this.sound.playOvershoot();
          this.streak = 0;
        }
        this.updateAlignmentStatus(newDelta, this.overshot);
        this.ui.updateHud({
          mission: this.currentMission,
          missionIndex: this.missionIndex,
          totalMissions: MISSIONS.length,
          score: this.score,
          streak: this.streak,
          lives: this.lives,
          cargoCount: this.cargoCount,
          fuelLeft: this.fuelLeft,
          parMoves: this.parMoves,
          targetVal: this.targetVal
        });
      }
      return true;
    }
    updateAlignmentStatus(delta, isOvershot) {
      if (isOvershot) {
        const hint = delta > 0 ? "ENGAGE \xD710\u207F THRUSTERS" : "ENGAGE \xF710\u207F THRUSTERS";
        this.ui.setStatus(`OVERSHOT BAY DOORS! DRIFT DETECTED \u2014 ${hint}`, "overshoot");
      } else if (delta > 0) {
        this.ui.setStatus(
          `${this.currentMission.shipName.toUpperCase()} \u2022 SHIFT DIGITS LEFT (\xD710\u207F) TO DOCK`,
          "normal"
        );
      } else if (delta < 0) {
        this.ui.setStatus(
          `${this.currentMission.shipName.toUpperCase()} \u2022 SHIFT DIGITS RIGHT (\xF710\u207F) TO DOCK`,
          "normal"
        );
      }
    }
    handleDocked() {
      this.docking = true;
      this.overshot = false;
      this.cargoCount += 1;
      const perfect = this.movesUsed <= this.parMoves;
      if (perfect) {
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
      } else {
        this.streak = 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
      }
      const basePts = 300;
      const parBonus = perfect ? 200 : 0;
      const streakBonus = this.streak * 50;
      const earned = basePts + parBonus + streakBonus;
      this.score += earned;
      this.sound.playDockLock();
      this.persistRecords();
      const tag = perfect ? "PERFECT DOCK!" : "DOCKED!";
      this.ui.setStatus(
        `${tag} +${earned} PTS \u2022 CARGO: ${this.currentMission.cargoName.toUpperCase()}`,
        "docked"
      );
      this.ui.updateHud({
        mission: this.currentMission,
        missionIndex: this.missionIndex,
        totalMissions: MISSIONS.length,
        score: this.score,
        streak: this.streak,
        lives: this.lives,
        cargoCount: this.cargoCount,
        fuelLeft: this.fuelLeft,
        parMoves: this.parMoves,
        targetVal: this.targetVal
      });
      this.bus.emit("mission:docked", {
        cargoName: this.currentMission.cargoName
      });
      this.nextMissionTimer = 1.65;
    }
    handleFuelDepleted() {
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.sound.playOvershoot();
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.persistRecords();
        this.ui.showEndModal({
          victory: false,
          score: this.score,
          cargo: this.cargoCount,
          bestStreak: this.bestStreak
        });
        return;
      }
      this.ui.setStatus("FUEL DEPLETED \u2014 SHIELD CELL SPENT, RE-ALIGNING CRAFT", "overshoot");
      this.loadMission(this.missionIndex);
    }
    tick(dt) {
      if (this.paused) return;
      this.pollGamepad(dt);
      if (this.docking && this.nextMissionTimer > 0) {
        this.nextMissionTimer -= dt;
        if (this.nextMissionTimer <= 0) {
          if (this.missionIndex + 1 < MISSIONS.length) {
            this.loadMission(this.missionIndex + 1);
          } else {
            this.screen = "gameover";
            this.docking = false;
            this.persistRecords();
            this.ui.showEndModal({
              victory: true,
              score: this.score,
              cargo: this.cargoCount,
              bestStreak: this.bestStreak
            });
          }
        }
      }
    }
    getSnapshot() {
      const telemetry = this.starportScene?.getShipTelemetry() ?? {
        x: 640,
        y: 230,
        aligned: false
      };
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        streak: this.streak,
        bestStreak: this.bestStreak,
        cargoCount: this.cargoCount,
        missionIndex: this.missionIndex,
        totalMissions: MISSIONS.length,
        sector: this.currentMission.sector,
        currentValue: formatDecimal(this.currentVal),
        targetValue: formatDecimal(this.targetVal),
        shiftDelta: getShiftDelta(this.currentVal, this.targetVal),
        fuelLeft: this.fuelLeft,
        parMoves: this.parMoves,
        movesUsed: this.movesUsed,
        overshot: this.overshot,
        docking: this.docking,
        player: telemetry
      };
    }
    registerWindowHandle() {
      const app2 = this;
      window.game = {
        get state() {
          return app2.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app2.tick(dt);
            app2.starportScene?.stepSim(dt);
          }
        },
        pause() {
          app2.paused = true;
          app2.starportScene?.setPaused(true);
        },
        resume() {
          app2.paused = false;
          app2.starportScene?.setPaused(false);
        },
        fireThruster(deltaPower) {
          return app2.fireThruster(deltaPower);
        },
        startGame() {
          app2.startGame();
        }
      };
    }
  };
  var app = new CosmicPlaceShifterApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVFXNTZ0Yy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL21hdGgvZGVjaW1hbC50cyIsICIuLi9zcmMvZGF0YS9taXNzaW9ucy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZC50cyIsICIuLi9zcmMvc2NlbmVzL1N0YXJwb3J0U2NlbmUudHMiLCAiLi4vc3JjL3VpL0NvbnNvbGVVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBjYW5TaGlmdCxcbiAgY29tcHV0ZVBhck1vdmVzLFxuICBmb3JtYXREZWNpbWFsLFxuICBnZXRTaGlmdERlbHRhLFxuICBpc0V4YWN0TWF0Y2gsXG4gIHBhcnNlRGVjaW1hbCxcbiAgc2hpZnREZWNpbWFsLFxufSBmcm9tICcuL21hdGgvZGVjaW1hbCc7XG5pbXBvcnQgeyBNSVNTSU9OUyB9IGZyb20gJy4vZGF0YS9taXNzaW9ucyc7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL3NvdW5kJztcbmltcG9ydCB7IFN0YXJwb3J0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TdGFycG9ydFNjZW5lJztcbmltcG9ydCB7IENvbnNvbGVVSSB9IGZyb20gJy4vdWkvQ29uc29sZVVJJztcbmltcG9ydCB0eXBlIHsgRGVjaW1hbFZhbHVlLCBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgTWlzc2lvbkRlZiwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0Q2FyZ286IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG59O1xuXG5jb25zdCBTQVZFX0tFWSA9ICdjb3NtaWNfcGxhY2Vfc2hpZnRlcl9yZWNvcmRzJztcblxuY2xhc3MgQ29zbWljUGxhY2VTaGlmdGVyQXBwIHtcbiAgcHJpdmF0ZSBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIHByaXZhdGUgc291bmQgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4gIHByaXZhdGUgdWkhOiBDb25zb2xlVUk7XG4gIHByaXZhdGUgcGhhc2VyR2FtZSE6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHN0YXJwb3J0U2NlbmU6IFN0YXJwb3J0U2NlbmUgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBjYXJnb0NvdW50ID0gMDtcblxuICBwcml2YXRlIG1pc3Npb25JbmRleCA9IDA7XG4gIHByaXZhdGUgY3VycmVudE1pc3Npb246IE1pc3Npb25EZWYgPSBNSVNTSU9OU1swXTtcbiAgcHJpdmF0ZSBjdXJyZW50VmFsOiBEZWNpbWFsVmFsdWUgPSBwYXJzZURlY2ltYWwoTUlTU0lPTlNbMF0uc3RhcnRTdHIpO1xuICBwcml2YXRlIHRhcmdldFZhbDogRGVjaW1hbFZhbHVlID0gcGFyc2VEZWNpbWFsKE1JU1NJT05TWzBdLnRhcmdldFN0cik7XG4gIHByaXZhdGUgcGFyTW92ZXMgPSAxO1xuICBwcml2YXRlIGZ1ZWxMZWZ0ID0gNjtcbiAgcHJpdmF0ZSBtb3Zlc1VzZWQgPSAwO1xuICBwcml2YXRlIG92ZXJzaG90ID0gZmFsc2U7XG4gIHByaXZhdGUgZG9ja2luZyA9IGZhbHNlO1xuICBwcml2YXRlIG5leHRNaXNzaW9uVGltZXIgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIEdhbWVwYWQgcG9sbGluZyBzdGF0ZVxuICBwcml2YXRlIGdwQ29vbGRvd24gPSAwO1xuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBDb25zb2xlVUkoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uUmVzdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uRmlyZVRocnVzdGVyOiAoZGVsdGEpID0+IHRoaXMuZmlyZVRocnVzdGVyKGRlbHRhKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCksXG4gICAgfSk7XG4gICAgdGhpcy51aS5zZXRNdXRlZFZpc3VhbCh0aGlzLnNvdW5kLmlzTXV0ZWQoKSk7XG5cbiAgICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgZm9udHMgdG8gcmVnaXN0ZXIgYmVmb3JlIHJlbmRlcmluZyBQaGFzZXIgdGV4dFxuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cblxuICAgIHRoaXMuYm9vdFBoYXNlcigpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuc2V0dXBBdXRvU2F2ZSgpO1xuXG4gICAgdGhpcy51aS5zaG93VGl0bGUodGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICB0aGlzLnNhdmUgPSB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAuLi4ocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnID8gcmF3IDoge30pLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5oaWdoU2NvcmUpID8gTnVtYmVyKHJhdy5oaWdoU2NvcmUpIDogMCxcbiAgICAgIGJlc3RDYXJnbzogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdENhcmdvKSA/IE51bWJlcihyYXcuYmVzdENhcmdvKSA6IDAsXG4gICAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5iZXN0U3RyZWFrKSA/IE51bWJlcihyYXcuYmVzdFN0cmVhaykgOiAwLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RSZWNvcmRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmUuYmVzdENhcmdvID0gTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RDYXJnbywgdGhpcy5jYXJnb0NvdW50KTtcbiAgICB0aGlzLnNhdmUuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuc2F2ZS5iZXN0U3RyZWFrLCB0aGlzLmJlc3RTdHJlYWspO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEF1dG9TYXZlKCk6IHZvaWQge1xuICAgIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgICAgdGhpcy5zYXZlLmJlc3RDYXJnbyA9IE1hdGgubWF4KHRoaXMuc2F2ZS5iZXN0Q2FyZ28sIHRoaXMuY2FyZ29Db3VudCk7XG4gICAgICAgIHRoaXMuc2F2ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTdHJlYWssIHRoaXMuYmVzdFN0cmVhayk7XG4gICAgICAgIHJldHVybiB7IFtTQVZFX0tFWV06IHRoaXMuc2F2ZSB9O1xuICAgICAgfSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGJvb3RQaGFzZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlci1jb250YWluZXInKSE7XG4gICAgY29uc3Qgc2NlbmUgPSBuZXcgU3RhcnBvcnRTY2VuZSgpO1xuICAgIHRoaXMuc3RhcnBvcnRTY2VuZSA9IHNjZW5lO1xuXG4gICAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBCMEUyNCcsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3NjZW5lXSxcbiAgICB9O1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4gICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdTdGFycG9ydFNjZW5lJywgeyBidXM6IHRoaXMuYnVzIH0pO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgdGhpcy5waGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBUaWNrIG1pc3Npb24gYXV0by1hZHZhbmNlICYgaGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nIG9uIFBoYXNlciBzdGVwXG4gICAgdGhpcy5waGFzZXJHYW1lLmV2ZW50cy5vbihQaGFzZXIuQ29yZS5FdmVudHMuU1RFUCwgKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICAgIHRoaXMudGljayhkdCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZG9ja2luZykgcmV0dXJuO1xuXG4gICAgICBzd2l0Y2ggKGUua2V5KSB7XG4gICAgICAgIGNhc2UgJzEnOlxuICAgICAgICAgIHRoaXMuZmlyZVRocnVzdGVyKDMpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICcyJzpcbiAgICAgICAgICB0aGlzLmZpcmVUaHJ1c3RlcigyKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnMyc6XG4gICAgICAgIGNhc2UgJ0Fycm93TGVmdCc6XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZmlyZVRocnVzdGVyKDEpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICc0JzpcbiAgICAgICAgY2FzZSAnQXJyb3dSaWdodCc6XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuZmlyZVRocnVzdGVyKC0xKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnNSc6XG4gICAgICAgICAgdGhpcy5maXJlVGhydXN0ZXIoLTIpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICc2JzpcbiAgICAgICAgICB0aGlzLmZpcmVUaHJ1c3RlcigtMyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ20nOlxuICAgICAgICBjYXNlICdNJzoge1xuICAgICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgICAgdGhpcy51aS5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZG9ja2luZykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmdwQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmdwQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdwQ29vbGRvd24gLSBkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBkTGVmdCA9IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZDtcbiAgICBjb25zdCBkUmlnaHQgPSBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQ7XG4gICAgY29uc3QgbGIgPSBwYWQuYnV0dG9uc1s0XT8ucHJlc3NlZDtcbiAgICBjb25zdCByYiA9IHBhZC5idXR0b25zWzVdPy5wcmVzc2VkO1xuXG4gICAgaWYgKGxiKSB7XG4gICAgICB0aGlzLmZpcmVUaHJ1c3RlcigyKTtcbiAgICAgIHRoaXMuZ3BDb29sZG93biA9IDAuMjg7XG4gICAgfSBlbHNlIGlmIChyYikge1xuICAgICAgdGhpcy5maXJlVGhydXN0ZXIoLTIpO1xuICAgICAgdGhpcy5ncENvb2xkb3duID0gMC4yODtcbiAgICB9IGVsc2UgaWYgKGRMZWZ0IHx8IGF4aXNYIDwgLTAuNikge1xuICAgICAgdGhpcy5maXJlVGhydXN0ZXIoMSk7XG4gICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjI1O1xuICAgIH0gZWxzZSBpZiAoZFJpZ2h0IHx8IGF4aXNYID4gMC42KSB7XG4gICAgICB0aGlzLmZpcmVUaHJ1c3RlcigtMSk7XG4gICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjI1O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuY2FyZ29Db3VudCA9IDA7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSAwO1xuICAgIHRoaXMuZG9ja2luZyA9IGZhbHNlO1xuICAgIHRoaXMubmV4dE1pc3Npb25UaW1lciA9IDA7XG5cbiAgICB0aGlzLnVpLnNob3dQbGF5aW5nKCk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbigwKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE1pc3Npb24oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbkluZGV4ID0gaW5kZXg7XG4gICAgdGhpcy5jdXJyZW50TWlzc2lvbiA9IE1JU1NJT05TW2luZGV4XTtcbiAgICB0aGlzLmN1cnJlbnRWYWwgPSBwYXJzZURlY2ltYWwodGhpcy5jdXJyZW50TWlzc2lvbi5zdGFydFN0cik7XG4gICAgdGhpcy50YXJnZXRWYWwgPSBwYXJzZURlY2ltYWwodGhpcy5jdXJyZW50TWlzc2lvbi50YXJnZXRTdHIpO1xuXG4gICAgY29uc3QgZGVsdGEgPSBnZXRTaGlmdERlbHRhKHRoaXMuY3VycmVudFZhbCwgdGhpcy50YXJnZXRWYWwpO1xuICAgIHRoaXMucGFyTW92ZXMgPSBNYXRoLm1heCgxLCBjb21wdXRlUGFyTW92ZXMoZGVsdGEpKTtcbiAgICB0aGlzLmZ1ZWxMZWZ0ID0gdGhpcy5wYXJNb3ZlcyArIDU7XG4gICAgdGhpcy5tb3Zlc1VzZWQgPSAwO1xuICAgIHRoaXMub3ZlcnNob3QgPSBmYWxzZTtcbiAgICB0aGlzLmRvY2tpbmcgPSBmYWxzZTtcbiAgICB0aGlzLm5leHRNaXNzaW9uVGltZXIgPSAwO1xuXG4gICAgdGhpcy51aS51cGRhdGVIdWQoe1xuICAgICAgbWlzc2lvbjogdGhpcy5jdXJyZW50TWlzc2lvbixcbiAgICAgIG1pc3Npb25JbmRleDogdGhpcy5taXNzaW9uSW5kZXgsXG4gICAgICB0b3RhbE1pc3Npb25zOiBNSVNTSU9OUy5sZW5ndGgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGNhcmdvQ291bnQ6IHRoaXMuY2FyZ29Db3VudCxcbiAgICAgIGZ1ZWxMZWZ0OiB0aGlzLmZ1ZWxMZWZ0LFxuICAgICAgcGFyTW92ZXM6IHRoaXMucGFyTW92ZXMsXG4gICAgICB0YXJnZXRWYWw6IHRoaXMudGFyZ2V0VmFsLFxuICAgIH0pO1xuXG4gICAgdGhpcy51aS5pbml0TWlzc2lvblRpbGVzKHRoaXMuY3VycmVudFZhbCk7XG4gICAgdGhpcy51cGRhdGVBbGlnbm1lbnRTdGF0dXMoZGVsdGEsIGZhbHNlKTtcblxuICAgIHRoaXMuYnVzLmVtaXQoJ21pc3Npb246c3RhcnQnLCB7XG4gICAgICBzaGlmdERlbHRhOiBkZWx0YSxcbiAgICAgIHNlY3RvckNvbG9yOiB0aGlzLmN1cnJlbnRNaXNzaW9uLnNlY3RvckNvbG9yLFxuICAgICAgc2hpcE5hbWU6IHRoaXMuY3VycmVudE1pc3Npb24uc2hpcE5hbWUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZmlyZVRocnVzdGVyKGRlbHRhUG93ZXI6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZG9ja2luZyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuIGZhbHNlO1xuICAgIHZvaWQgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydCgpO1xuXG4gICAgaWYgKCFjYW5TaGlmdCh0aGlzLmN1cnJlbnRWYWwsIGRlbHRhUG93ZXIpKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlPdmVyc2hvb3QoKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3RocnVzdGVyOmJsb2NrZWQnKTtcbiAgICAgIHRoaXMudWkuc2V0U3RhdHVzKCdDT05TT0xFIEJPVU5EQVJZIFJFQUNIRUQgXHUyMDE0IFRSWSBSRVZFUlNFIFRIUlVTVEVSUycsICdvdmVyc2hvb3QnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2RGVsdGEgPSBnZXRTaGlmdERlbHRhKHRoaXMuY3VycmVudFZhbCwgdGhpcy50YXJnZXRWYWwpO1xuICAgIHRoaXMuY3VycmVudFZhbCA9IHNoaWZ0RGVjaW1hbCh0aGlzLmN1cnJlbnRWYWwsIGRlbHRhUG93ZXIpO1xuICAgIHRoaXMubW92ZXNVc2VkICs9IDE7XG4gICAgdGhpcy5mdWVsTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMuZnVlbExlZnQgLSAxKTtcblxuICAgIGNvbnN0IG5ld0RlbHRhID0gZ2V0U2hpZnREZWx0YSh0aGlzLmN1cnJlbnRWYWwsIHRoaXMudGFyZ2V0VmFsKTtcbiAgICBjb25zdCBtYXRjaGVkID0gaXNFeGFjdE1hdGNoKHRoaXMuY3VycmVudFZhbCwgdGhpcy50YXJnZXRWYWwpO1xuXG4gICAgLy8gRGV0ZWN0IG92ZXJzaG9vdCAoY3Jvc3NlZCBwYXN0IHRoZSB0YXJnZXQgbWFnbml0dWRlIHRvIHRoZSBvcHBvc2l0ZSBzaWRlKSBvciBkcmlmdGluZyBmdXJ0aGVyIGF3YXlcbiAgICBjb25zdCBjcm9zc2VkVGFyZ2V0ID1cbiAgICAgICFtYXRjaGVkICYmICgocHJldkRlbHRhID4gMCAmJiBuZXdEZWx0YSA8IDApIHx8IChwcmV2RGVsdGEgPCAwICYmIG5ld0RlbHRhID4gMCkpO1xuICAgIGNvbnN0IGRyaWZ0ZWRBd2F5ID0gIW1hdGNoZWQgJiYgTWF0aC5hYnMobmV3RGVsdGEpID4gTWF0aC5hYnMocHJldkRlbHRhKTtcbiAgICB0aGlzLm92ZXJzaG90ID0gY3Jvc3NlZFRhcmdldCB8fCBkcmlmdGVkQXdheTtcblxuICAgIC8vIFBsYXkgdGhydXN0ZXIgJiB0aWxlIHNsaWRlIFNGWFxuICAgIHRoaXMuc291bmQucGxheVRocnVzdGVyKGRlbHRhUG93ZXIgPiAwID8gJ3VwJyA6ICdkb3duJyk7XG4gICAgdGhpcy5zb3VuZC5wbGF5VGlsZVNsaWRlKCk7XG5cbiAgICBjb25zdCBhbm5leGVkWmVybyA9IHRoaXMudWkudXBkYXRlVmFsdWUodGhpcy5jdXJyZW50VmFsLCBtYXRjaGVkKTtcbiAgICBpZiAoYW5uZXhlZFplcm8pIHtcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5zb3VuZC5wbGF5WmVyb0NoaW1lKCksIDE2MCk7XG4gICAgfVxuXG4gICAgdGhpcy5idXMuZW1pdCgndGhydXN0ZXI6ZmlyZWQnLCB7XG4gICAgICBkZWx0YVBvd2VyLFxuICAgICAgbmV3U2hpZnREZWx0YTogbmV3RGVsdGEsXG4gICAgICBvdmVyc2hvdDogdGhpcy5vdmVyc2hvdCxcbiAgICB9KTtcblxuICAgIGlmIChtYXRjaGVkKSB7XG4gICAgICB0aGlzLmhhbmRsZURvY2tlZCgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5mdWVsTGVmdCA8PSAwKSB7XG4gICAgICB0aGlzLmhhbmRsZUZ1ZWxEZXBsZXRlZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5vdmVyc2hvdCkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlPdmVyc2hvb3QoKTtcbiAgICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVBbGlnbm1lbnRTdGF0dXMobmV3RGVsdGEsIHRoaXMub3ZlcnNob3QpO1xuICAgICAgdGhpcy51aS51cGRhdGVIdWQoe1xuICAgICAgICBtaXNzaW9uOiB0aGlzLmN1cnJlbnRNaXNzaW9uLFxuICAgICAgICBtaXNzaW9uSW5kZXg6IHRoaXMubWlzc2lvbkluZGV4LFxuICAgICAgICB0b3RhbE1pc3Npb25zOiBNSVNTSU9OUy5sZW5ndGgsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgICAgY2FyZ29Db3VudDogdGhpcy5jYXJnb0NvdW50LFxuICAgICAgICBmdWVsTGVmdDogdGhpcy5mdWVsTGVmdCxcbiAgICAgICAgcGFyTW92ZXM6IHRoaXMucGFyTW92ZXMsXG4gICAgICAgIHRhcmdldFZhbDogdGhpcy50YXJnZXRWYWwsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWxpZ25tZW50U3RhdHVzKGRlbHRhOiBudW1iZXIsIGlzT3ZlcnNob3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoaXNPdmVyc2hvdCkge1xuICAgICAgY29uc3QgaGludCA9IGRlbHRhID4gMCA/ICdFTkdBR0UgXHUwMEQ3MTBcdTIwN0YgVEhSVVNURVJTJyA6ICdFTkdBR0UgXHUwMEY3MTBcdTIwN0YgVEhSVVNURVJTJztcbiAgICAgIHRoaXMudWkuc2V0U3RhdHVzKGBPVkVSU0hPVCBCQVkgRE9PUlMhIERSSUZUIERFVEVDVEVEIFx1MjAxNCAke2hpbnR9YCwgJ292ZXJzaG9vdCcpO1xuICAgIH0gZWxzZSBpZiAoZGVsdGEgPiAwKSB7XG4gICAgICB0aGlzLnVpLnNldFN0YXR1cyhcbiAgICAgICAgYCR7dGhpcy5jdXJyZW50TWlzc2lvbi5zaGlwTmFtZS50b1VwcGVyQ2FzZSgpfSBcdTIwMjIgU0hJRlQgRElHSVRTIExFRlQgKFx1MDBENzEwXHUyMDdGKSBUTyBET0NLYCxcbiAgICAgICAgJ25vcm1hbCdcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChkZWx0YSA8IDApIHtcbiAgICAgIHRoaXMudWkuc2V0U3RhdHVzKFxuICAgICAgICBgJHt0aGlzLmN1cnJlbnRNaXNzaW9uLnNoaXBOYW1lLnRvVXBwZXJDYXNlKCl9IFx1MjAyMiBTSElGVCBESUdJVFMgUklHSFQgKFx1MDBGNzEwXHUyMDdGKSBUTyBET0NLYCxcbiAgICAgICAgJ25vcm1hbCdcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVEb2NrZWQoKTogdm9pZCB7XG4gICAgdGhpcy5kb2NraW5nID0gdHJ1ZTtcbiAgICB0aGlzLm92ZXJzaG90ID0gZmFsc2U7XG4gICAgdGhpcy5jYXJnb0NvdW50ICs9IDE7XG5cbiAgICBjb25zdCBwZXJmZWN0ID0gdGhpcy5tb3Zlc1VzZWQgPD0gdGhpcy5wYXJNb3ZlcztcbiAgICBpZiAocGVyZmVjdCkge1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0cmVhayA9IDE7XG4gICAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICB9XG5cbiAgICBjb25zdCBiYXNlUHRzID0gMzAwO1xuICAgIGNvbnN0IHBhckJvbnVzID0gcGVyZmVjdCA/IDIwMCA6IDA7XG4gICAgY29uc3Qgc3RyZWFrQm9udXMgPSB0aGlzLnN0cmVhayAqIDUwO1xuICAgIGNvbnN0IGVhcm5lZCA9IGJhc2VQdHMgKyBwYXJCb251cyArIHN0cmVha0JvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuXG4gICAgdGhpcy5zb3VuZC5wbGF5RG9ja0xvY2soKTtcbiAgICB0aGlzLnBlcnNpc3RSZWNvcmRzKCk7XG5cbiAgICBjb25zdCB0YWcgPSBwZXJmZWN0ID8gJ1BFUkZFQ1QgRE9DSyEnIDogJ0RPQ0tFRCEnO1xuICAgIHRoaXMudWkuc2V0U3RhdHVzKFxuICAgICAgYCR7dGFnfSArJHtlYXJuZWR9IFBUUyBcdTIwMjIgQ0FSR086ICR7dGhpcy5jdXJyZW50TWlzc2lvbi5jYXJnb05hbWUudG9VcHBlckNhc2UoKX1gLFxuICAgICAgJ2RvY2tlZCdcbiAgICApO1xuXG4gICAgdGhpcy51aS51cGRhdGVIdWQoe1xuICAgICAgbWlzc2lvbjogdGhpcy5jdXJyZW50TWlzc2lvbixcbiAgICAgIG1pc3Npb25JbmRleDogdGhpcy5taXNzaW9uSW5kZXgsXG4gICAgICB0b3RhbE1pc3Npb25zOiBNSVNTSU9OUy5sZW5ndGgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGNhcmdvQ291bnQ6IHRoaXMuY2FyZ29Db3VudCxcbiAgICAgIGZ1ZWxMZWZ0OiB0aGlzLmZ1ZWxMZWZ0LFxuICAgICAgcGFyTW92ZXM6IHRoaXMucGFyTW92ZXMsXG4gICAgICB0YXJnZXRWYWw6IHRoaXMudGFyZ2V0VmFsLFxuICAgIH0pO1xuXG4gICAgdGhpcy5idXMuZW1pdCgnbWlzc2lvbjpkb2NrZWQnLCB7XG4gICAgICBjYXJnb05hbWU6IHRoaXMuY3VycmVudE1pc3Npb24uY2FyZ29OYW1lLFxuICAgIH0pO1xuXG4gICAgdGhpcy5uZXh0TWlzc2lvblRpbWVyID0gMS42NTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRnVlbERlcGxldGVkKCk6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc291bmQucGxheU92ZXJzaG9vdCgpO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5wZXJzaXN0UmVjb3JkcygpO1xuICAgICAgdGhpcy51aS5zaG93RW5kTW9kYWwoe1xuICAgICAgICB2aWN0b3J5OiBmYWxzZSxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGNhcmdvOiB0aGlzLmNhcmdvQ291bnQsXG4gICAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJlc2V0IGN1cnJlbnQgbWlzc2lvbiB3aXRoIGZyZXNoIGZ1ZWxcbiAgICB0aGlzLnVpLnNldFN0YXR1cygnRlVFTCBERVBMRVRFRCBcdTIwMTQgU0hJRUxEIENFTEwgU1BFTlQsIFJFLUFMSUdOSU5HIENSQUZUJywgJ292ZXJzaG9vdCcpO1xuICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0aWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuXG4gICAgaWYgKHRoaXMuZG9ja2luZyAmJiB0aGlzLm5leHRNaXNzaW9uVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLm5leHRNaXNzaW9uVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5uZXh0TWlzc2lvblRpbWVyIDw9IDApIHtcbiAgICAgICAgaWYgKHRoaXMubWlzc2lvbkluZGV4ICsgMSA8IE1JU1NJT05TLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXggKyAxKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy5kb2NraW5nID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5wZXJzaXN0UmVjb3JkcygpO1xuICAgICAgICAgIHRoaXMudWkuc2hvd0VuZE1vZGFsKHtcbiAgICAgICAgICAgIHZpY3Rvcnk6IHRydWUsXG4gICAgICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgICAgIGNhcmdvOiB0aGlzLmNhcmdvQ291bnQsXG4gICAgICAgICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCB0ZWxlbWV0cnkgPSB0aGlzLnN0YXJwb3J0U2NlbmU/LmdldFNoaXBUZWxlbWV0cnkoKSA/PyB7XG4gICAgICB4OiA2NDAsXG4gICAgICB5OiAyMzAsXG4gICAgICBhbGlnbmVkOiBmYWxzZSxcbiAgICB9O1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBjYXJnb0NvdW50OiB0aGlzLmNhcmdvQ291bnQsXG4gICAgICBtaXNzaW9uSW5kZXg6IHRoaXMubWlzc2lvbkluZGV4LFxuICAgICAgdG90YWxNaXNzaW9uczogTUlTU0lPTlMubGVuZ3RoLFxuICAgICAgc2VjdG9yOiB0aGlzLmN1cnJlbnRNaXNzaW9uLnNlY3RvcixcbiAgICAgIGN1cnJlbnRWYWx1ZTogZm9ybWF0RGVjaW1hbCh0aGlzLmN1cnJlbnRWYWwpLFxuICAgICAgdGFyZ2V0VmFsdWU6IGZvcm1hdERlY2ltYWwodGhpcy50YXJnZXRWYWwpLFxuICAgICAgc2hpZnREZWx0YTogZ2V0U2hpZnREZWx0YSh0aGlzLmN1cnJlbnRWYWwsIHRoaXMudGFyZ2V0VmFsKSxcbiAgICAgIGZ1ZWxMZWZ0OiB0aGlzLmZ1ZWxMZWZ0LFxuICAgICAgcGFyTW92ZXM6IHRoaXMucGFyTW92ZXMsXG4gICAgICBtb3Zlc1VzZWQ6IHRoaXMubW92ZXNVc2VkLFxuICAgICAgb3ZlcnNob3Q6IHRoaXMub3ZlcnNob3QsXG4gICAgICBkb2NraW5nOiB0aGlzLmRvY2tpbmcsXG4gICAgICBwbGF5ZXI6IHRlbGVtZXRyeSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhcHAgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIGFwcC5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBhcHAudGljayhkdCk7XG4gICAgICAgICAgYXBwLnN0YXJwb3J0U2NlbmU/LnN0ZXBTaW0oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIGFwcC5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBhcHAuc3RhcnBvcnRTY2VuZT8uc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgYXBwLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBhcHAuc3RhcnBvcnRTY2VuZT8uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBmaXJlVGhydXN0ZXIoZGVsdGFQb3dlcjogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiBhcHAuZmlyZVRocnVzdGVyKGRlbHRhUG93ZXIpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgYXBwLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBDb3NtaWNQbGFjZVNoaWZ0ZXJBcHAoKTtcbnZvaWQgYXBwLmluaXQoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IENvbHVtbkNlbGwsIERlY2ltYWxWYWx1ZSwgUGxhY2VDb2x1bW4gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfUE9XRVIgPSA2OyAgLy8gMSwwMDAsMDAwIChNaWxsaW9ucylcbmV4cG9ydCBjb25zdCBNSU5fUE9XRVIgPSAtNDsgLy8gMC4wMDAxIChUZW4tVGhvdXNhbmR0aHMpXG5cbmV4cG9ydCBjb25zdCBQTEFDRV9DT0xVTU5TOiBQbGFjZUNvbHVtbltdID0gW1xuICB7IHBvd2VyOiA2LCBsYWJlbDogJzEsMDAwLDAwMCcsIHNob3J0TGFiZWw6ICcxTScsIHBvd1RleHQ6ICcxMFx1MjA3NicsIGlzRGVjaW1hbDogZmFsc2UgfSxcbiAgeyBwb3dlcjogNSwgbGFiZWw6ICcxMDAsMDAwJywgc2hvcnRMYWJlbDogJzEwMEsnLCBwb3dUZXh0OiAnMTBcdTIwNzUnLCBpc0RlY2ltYWw6IGZhbHNlIH0sXG4gIHsgcG93ZXI6IDQsIGxhYmVsOiAnMTAsMDAwJywgc2hvcnRMYWJlbDogJzEwSycsIHBvd1RleHQ6ICcxMFx1MjA3NCcsIGlzRGVjaW1hbDogZmFsc2UgfSxcbiAgeyBwb3dlcjogMywgbGFiZWw6ICcxLDAwMCcsIHNob3J0TGFiZWw6ICcxSycsIHBvd1RleHQ6ICcxMFx1MDBCMycsIGlzRGVjaW1hbDogZmFsc2UgfSxcbiAgeyBwb3dlcjogMiwgbGFiZWw6ICcxMDAnLCBzaG9ydExhYmVsOiAnMTAwJywgcG93VGV4dDogJzEwXHUwMEIyJywgaXNEZWNpbWFsOiBmYWxzZSB9LFxuICB7IHBvd2VyOiAxLCBsYWJlbDogJzEwJywgc2hvcnRMYWJlbDogJzEwJywgcG93VGV4dDogJzEwXHUwMEI5JywgaXNEZWNpbWFsOiBmYWxzZSB9LFxuICB7IHBvd2VyOiAwLCBsYWJlbDogJzEnLCBzaG9ydExhYmVsOiAnMScsIHBvd1RleHQ6ICcxMFx1MjA3MCcsIGlzRGVjaW1hbDogZmFsc2UgfSxcbiAgeyBwb3dlcjogLTEsIGxhYmVsOiAnMC4xJywgc2hvcnRMYWJlbDogJzAuMScsIHBvd1RleHQ6ICcxMFx1MjA3Qlx1MDBCOScsIGlzRGVjaW1hbDogdHJ1ZSB9LFxuICB7IHBvd2VyOiAtMiwgbGFiZWw6ICcwLjAxJywgc2hvcnRMYWJlbDogJzAuMDEnLCBwb3dUZXh0OiAnMTBcdTIwN0JcdTAwQjInLCBpc0RlY2ltYWw6IHRydWUgfSxcbiAgeyBwb3dlcjogLTMsIGxhYmVsOiAnMC4wMDEnLCBzaG9ydExhYmVsOiAnMC4wMDEnLCBwb3dUZXh0OiAnMTBcdTIwN0JcdTAwQjMnLCBpc0RlY2ltYWw6IHRydWUgfSxcbiAgeyBwb3dlcjogLTQsIGxhYmVsOiAnMC4wMDAxJywgc2hvcnRMYWJlbDogJy4wMDAxJywgcG93VGV4dDogJzEwXHUyMDdCXHUyMDc0JywgaXNEZWNpbWFsOiB0cnVlIH0sXG5dO1xuXG4vKipcbiAqIFBhcnNlcyBhIHBvc2l0aXZlIGRlY2ltYWwgc3RyaW5nIChlLmcuLCBcIjQsMjAwXCIsIFwiMC4wMzVcIiwgXCI3XCIpIGludG8gZXhhY3QgRGVjaW1hbFZhbHVlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VEZWNpbWFsKHJhdzogc3RyaW5nKTogRGVjaW1hbFZhbHVlIHtcbiAgY29uc3QgY2xlYW5lZCA9IHJhdy5yZXBsYWNlKC8sL2csICcnKS50cmltKCk7XG4gIGNvbnN0IGRvdElkeCA9IGNsZWFuZWQuaW5kZXhPZignLicpO1xuICBjb25zdCBpbnRQYXJ0ID0gZG90SWR4ID09PSAtMSA/IGNsZWFuZWQgOiBjbGVhbmVkLnNsaWNlKDAsIGRvdElkeCk7XG4gIGNvbnN0IGZyYWNQYXJ0ID0gZG90SWR4ID09PSAtMSA/ICcnIDogY2xlYW5lZC5zbGljZShkb3RJZHggKyAxKTtcbiAgY29uc3QgY29tYmluZWQgPSBpbnRQYXJ0ICsgZnJhY1BhcnQ7XG5cbiAgbGV0IGZpcnN0Tm9uWmVybyA9IC0xO1xuICBsZXQgbGFzdE5vblplcm8gPSAtMTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb21iaW5lZC5sZW5ndGg7IGkrKykge1xuICAgIGlmIChjb21iaW5lZFtpXSAhPT0gJzAnKSB7XG4gICAgICBpZiAoZmlyc3ROb25aZXJvID09PSAtMSkgZmlyc3ROb25aZXJvID0gaTtcbiAgICAgIGxhc3ROb25aZXJvID0gaTtcbiAgICB9XG4gIH1cblxuICBpZiAoZmlyc3ROb25aZXJvID09PSAtMSkge1xuICAgIHJldHVybiB7IHNpZ0RpZ2l0czogJzAnLCBsZWFkUG93ZXI6IDAgfTtcbiAgfVxuXG4gIGNvbnN0IHNpZ0RpZ2l0cyA9IGNvbWJpbmVkLnNsaWNlKGZpcnN0Tm9uWmVybywgbGFzdE5vblplcm8gKyAxKTtcbiAgLy8gSW5kZXggaW50UGFydC5sZW5ndGggLSAxIGNvcnJlc3BvbmRzIHRvIHBvd2VyIDAgKE9uZXMgcGxhY2UpXG4gIGNvbnN0IGxlYWRQb3dlciA9IGludFBhcnQubGVuZ3RoIC0gMSAtIGZpcnN0Tm9uWmVybztcbiAgcmV0dXJuIHsgc2lnRGlnaXRzLCBsZWFkUG93ZXIgfTtcbn1cblxuLyoqXG4gKiBDaGVja3Mgd2hldGhlciBzaGlmdGluZyBgdmFsYCBieSBgZGVsdGFQb3dlcmAga2VlcHMgYWxsIHNpZ25pZmljYW50IGRpZ2l0cyBpbnNpZGUgW01JTl9QT1dFUiwgTUFYX1BPV0VSXS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNhblNoaWZ0KHZhbDogRGVjaW1hbFZhbHVlLCBkZWx0YVBvd2VyOiBudW1iZXIpOiBib29sZWFuIHtcbiAgY29uc3QgbmV3TGVhZCA9IHZhbC5sZWFkUG93ZXIgKyBkZWx0YVBvd2VyO1xuICBjb25zdCBuZXdUYWlsID0gbmV3TGVhZCAtICh2YWwuc2lnRGlnaXRzLmxlbmd0aCAtIDEpO1xuICByZXR1cm4gbmV3TGVhZCA8PSBNQVhfUE9XRVIgJiYgbmV3VGFpbCA+PSBNSU5fUE9XRVI7XG59XG5cbi8qKlxuICogUmV0dXJucyBhIG5ldyBEZWNpbWFsVmFsdWUgc2hpZnRlZCBieSBgZGVsdGFQb3dlcmAgKCsxID0gXHUwMEQ3MTAsIC0yID0gXHUwMEY3MTAwLCBldGMuKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNoaWZ0RGVjaW1hbCh2YWw6IERlY2ltYWxWYWx1ZSwgZGVsdGFQb3dlcjogbnVtYmVyKTogRGVjaW1hbFZhbHVlIHtcbiAgcmV0dXJuIHtcbiAgICBzaWdEaWdpdHM6IHZhbC5zaWdEaWdpdHMsXG4gICAgbGVhZFBvd2VyOiB2YWwubGVhZFBvd2VyICsgZGVsdGFQb3dlcixcbiAgfTtcbn1cblxuLyoqXG4gKiBFeGFjdCBlcXVhbGl0eSBjaGVjayB3aXRoIHplcm8gZmxvYXRpbmctcG9pbnQgZHJpZnQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc0V4YWN0TWF0Y2goYTogRGVjaW1hbFZhbHVlLCBiOiBEZWNpbWFsVmFsdWUpOiBib29sZWFuIHtcbiAgcmV0dXJuIGEuc2lnRGlnaXRzID09PSBiLnNpZ0RpZ2l0cyAmJiBhLmxlYWRQb3dlciA9PT0gYi5sZWFkUG93ZXI7XG59XG5cbi8qKlxuICogU2lnbmVkIHNoaWZ0IG5lZWRlZCBmcm9tIGBjdXJyZW50YCB0byByZWFjaCBgdGFyZ2V0YC5cbiAqIFBvc2l0aXZlID0+IG5lZWQgdG8gbXVsdGlwbHkgKHNoaWZ0IGRpZ2l0cyBMRUZUKS5cbiAqIE5lZ2F0aXZlID0+IG5lZWQgdG8gZGl2aWRlIChzaGlmdCBkaWdpdHMgUklHSFQpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2hpZnREZWx0YShjdXJyZW50OiBEZWNpbWFsVmFsdWUsIHRhcmdldDogRGVjaW1hbFZhbHVlKTogbnVtYmVyIHtcbiAgcmV0dXJuIHRhcmdldC5sZWFkUG93ZXIgLSBjdXJyZW50LmxlYWRQb3dlcjtcbn1cblxuLyoqXG4gKiBNaW5pbXVtIG51bWJlciBvZiBtb3ZlcyB1c2luZyB7XHUwMEIxMSwgXHUwMEIxMiwgXHUwMEIxM30gdGhydXN0ZXJzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVBhck1vdmVzKGRlbHRhOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBhYnMgPSBNYXRoLmFicyhkZWx0YSk7XG4gIGlmIChhYnMgPT09IDApIHJldHVybiAwO1xuICByZXR1cm4gTWF0aC5jZWlsKGFicyAvIDMpO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHdoYXQgc2l0cyBpbiBlYWNoIHBsYWNlLXZhbHVlIGNvbHVtbiAoNiBkb3duIHRvIC00KSwgZGlzdGluZ3Vpc2hpbmdcbiAqIHNpZ25pZmljYW50IGRpZ2l0cyBmcm9tIGF1dG9tYXRpY2FsbHkgYW5uZXhlZCBwbGFjZWhvbGRlciB6ZXJvcyFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldENvbHVtbkNlbGxzKHZhbDogRGVjaW1hbFZhbHVlKTogQ29sdW1uQ2VsbFtdIHtcbiAgY29uc3QgbGVhZCA9IHZhbC5sZWFkUG93ZXI7XG4gIGNvbnN0IHRhaWwgPSBsZWFkIC0gKHZhbC5zaWdEaWdpdHMubGVuZ3RoIC0gMSk7XG4gIGNvbnN0IGRpc3BsYXlIaWdoID0gTWF0aC5tYXgobGVhZCwgMCk7XG4gIGNvbnN0IGRpc3BsYXlMb3cgPSBNYXRoLm1pbih0YWlsLCAwKTtcblxuICByZXR1cm4gUExBQ0VfQ09MVU1OUy5tYXAoKGNvbCkgPT4ge1xuICAgIGNvbnN0IHAgPSBjb2wucG93ZXI7XG4gICAgaWYgKHAgPD0gbGVhZCAmJiBwID49IHRhaWwpIHtcbiAgICAgIGNvbnN0IGlkeCA9IGxlYWQgLSBwO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcG93ZXI6IHAsXG4gICAgICAgIGtpbmQ6ICdkaWdpdCcsXG4gICAgICAgIGNoYXI6IHZhbC5zaWdEaWdpdHNbaWR4XSxcbiAgICAgICAgZGlnaXRJbmRleDogaWR4LFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHAgPD0gZGlzcGxheUhpZ2ggJiYgcCA+PSBkaXNwbGF5TG93KSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBwb3dlcjogcCxcbiAgICAgICAga2luZDogJ3plcm8nLFxuICAgICAgICBjaGFyOiAnMCcsXG4gICAgICAgIGRpZ2l0SW5kZXg6IC0xLFxuICAgICAgfTtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHBvd2VyOiBwLFxuICAgICAga2luZDogJ2VtcHR5JyxcbiAgICAgIGNoYXI6ICcnLFxuICAgICAgZGlnaXRJbmRleDogLTEsXG4gICAgfTtcbiAgfSk7XG59XG5cbi8qKlxuICogRm9ybWF0cyBEZWNpbWFsVmFsdWUgY2xlYW5seSB3aXRoIHRob3VzYW5kcyBjb21tYXMgZm9yIHdob2xlIG51bWJlcnMgKGUuZy4gXCI0LDIwMFwiLCBcIjAuMDM1XCIpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RGVjaW1hbCh2YWw6IERlY2ltYWxWYWx1ZSk6IHN0cmluZyB7XG4gIGNvbnN0IGNlbGxzID0gZ2V0Q29sdW1uQ2VsbHModmFsKTtcbiAgbGV0IGludFN0ciA9ICcnO1xuICBsZXQgZnJhY1N0ciA9ICcnO1xuXG4gIGZvciAoY29uc3QgY2VsbCBvZiBjZWxscykge1xuICAgIGlmIChjZWxsLmtpbmQgPT09ICdlbXB0eScpIGNvbnRpbnVlO1xuICAgIGlmIChjZWxsLnBvd2VyID49IDApIHtcbiAgICAgIGludFN0ciArPSBjZWxsLmNoYXI7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZyYWNTdHIgKz0gY2VsbC5jaGFyO1xuICAgIH1cbiAgfVxuXG4gIGlmICghaW50U3RyKSBpbnRTdHIgPSAnMCc7XG4gIC8vIEluc2VydCBjb21tYXMgaW50byBpbnRlZ2VyIHBhcnRcbiAgY29uc3QgZm9ybWF0dGVkSW50ID0gaW50U3RyLnJlcGxhY2UoL1xcQig/PShcXGR7M30pKyg/IVxcZCkpL2csICcsJyk7XG4gIHJldHVybiBmcmFjU3RyLmxlbmd0aCA+IDAgPyBgJHtmb3JtYXR0ZWRJbnR9LiR7ZnJhY1N0cn1gIDogZm9ybWF0dGVkSW50O1xufVxuIiwgImltcG9ydCB0eXBlIHsgTWlzc2lvbkRlZiwgU2VjdG9ySWQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBmb3JtYXREZWNpbWFsLCBwYXJzZURlY2ltYWwsIHNoaWZ0RGVjaW1hbCB9IGZyb20gJy4uL21hdGgvZGVjaW1hbCc7XG5cbmNvbnN0IFNFQ1RPUl9NRVRBOiBSZWNvcmQ8U2VjdG9ySWQsIHsgbmFtZTogc3RyaW5nOyBjb2xvcjogbnVtYmVyOyBoZXg6IHN0cmluZyB9PiA9IHtcbiAgbWljcm9zY29waWM6IHsgbmFtZTogJ01JQ1JPU0NPUElDIERPQ0snLCBjb2xvcjogMHgzOGJkZjgsIGhleDogJyMzOEJERjgnIH0sXG4gIHBsYW5ldGFyeTogeyBuYW1lOiAnUExBTkVUQVJZIERPQ0snLCBjb2xvcjogMHg4MThjZjgsIGhleDogJyM4MThDRjgnIH0sXG4gIGdhbGFjdGljOiB7IG5hbWU6ICdHQUxBQ1RJQyBET0NLJywgY29sb3I6IDB4ZjVjNTQyLCBoZXg6ICcjRjVDNTQyJyB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uRGVmW10gPSBbXG4gIC8vIFNFQ1RPUiAxOiBNSUNST1NDT1BJQyBET0NLIChzbWFsbCBkZWNpbWFscywgZGl2aWRpbmcgJiBtdWx0aXBseWluZyBhY3Jvc3MgZGVjaW1hbCBwb2ludClcbiAge1xuICAgIGlkOiAxLFxuICAgIHNlY3RvcjogJ21pY3Jvc2NvcGljJyxcbiAgICBzZWN0b3JOYW1lOiBTRUNUT1JfTUVUQS5taWNyb3Njb3BpYy5uYW1lLFxuICAgIHNlY3RvckNvbG9yOiBTRUNUT1JfTUVUQS5taWNyb3Njb3BpYy5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLm1pY3Jvc2NvcGljLmhleCxcbiAgICBzaGlwTmFtZTogJ05hbm8tU2tpZmYgVjEnLFxuICAgIGNhcmdvTmFtZTogJ1F1YW50dW0gQ3J5c3RhbCcsXG4gICAgc3RhcnRTdHI6ICczLjUnLFxuICAgIHRhcmdldFN0cjogJzAuMDM1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHNlY3RvcjogJ21pY3Jvc2NvcGljJyxcbiAgICBzZWN0b3JOYW1lOiBTRUNUT1JfTUVUQS5taWNyb3Njb3BpYy5uYW1lLFxuICAgIHNlY3RvckNvbG9yOiBTRUNUT1JfTUVUQS5taWNyb3Njb3BpYy5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLm1pY3Jvc2NvcGljLmhleCxcbiAgICBzaGlwTmFtZTogJ0NlbGwtRGFydCBNayBJSScsXG4gICAgY2FyZ29OYW1lOiAnQ3J5by1TcG9yZSBWaWFsJyxcbiAgICBzdGFydFN0cjogJzAuNDgnLFxuICAgIHRhcmdldFN0cjogJzQ4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHNlY3RvcjogJ21pY3Jvc2NvcGljJyxcbiAgICBzZWN0b3JOYW1lOiBTRUNUT1JfTUVUQS5taWNyb3Njb3BpYy5uYW1lLFxuICAgIHNlY3RvckNvbG9yOiBTRUNUT1JfTUVUQS5taWNyb3Njb3BpYy5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLm1pY3Jvc2NvcGljLmhleCxcbiAgICBzaGlwTmFtZTogJ0F0b20tUHJvYmUgNycsXG4gICAgY2FyZ29OYW1lOiAnUGhvdG9uIElzb3RvcGUnLFxuICAgIHN0YXJ0U3RyOiAnNycsXG4gICAgdGFyZ2V0U3RyOiAnMC4wMDcnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgc2VjdG9yOiAnbWljcm9zY29waWMnLFxuICAgIHNlY3Rvck5hbWU6IFNFQ1RPUl9NRVRBLm1pY3Jvc2NvcGljLm5hbWUsXG4gICAgc2VjdG9yQ29sb3I6IFNFQ1RPUl9NRVRBLm1pY3Jvc2NvcGljLmNvbG9yLFxuICAgIHNlY3RvckhleDogU0VDVE9SX01FVEEubWljcm9zY29waWMuaGV4LFxuICAgIHNoaXBOYW1lOiAnUXVhcmsgQ291cmllcicsXG4gICAgY2FyZ29OYW1lOiAnU3ViLVplcm8gTGF0dGljZScsXG4gICAgc3RhcnRTdHI6ICcwLjA2MicsXG4gICAgdGFyZ2V0U3RyOiAnNi4yJyxcbiAgfSxcblxuICAvLyBTRUNUT1IgMjogUExBTkVUQVJZIERPQ0sgKG1peGVkIHdob2xlIG51bWJlcnMgJiBkZWNpbWFscylcbiAge1xuICAgIGlkOiA1LFxuICAgIHNlY3RvcjogJ3BsYW5ldGFyeScsXG4gICAgc2VjdG9yTmFtZTogU0VDVE9SX01FVEEucGxhbmV0YXJ5Lm5hbWUsXG4gICAgc2VjdG9yQ29sb3I6IFNFQ1RPUl9NRVRBLnBsYW5ldGFyeS5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLnBsYW5ldGFyeS5oZXgsXG4gICAgc2hpcE5hbWU6ICdPcmJpdGFsIEZlcnJ5IDQyJyxcbiAgICBjYXJnb05hbWU6ICdUaXRhbiBPcmUgQ29yZScsXG4gICAgc3RhcnRTdHI6ICc0LjInLFxuICAgIHRhcmdldFN0cjogJzQsMjAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHNlY3RvcjogJ3BsYW5ldGFyeScsXG4gICAgc2VjdG9yTmFtZTogU0VDVE9SX01FVEEucGxhbmV0YXJ5Lm5hbWUsXG4gICAgc2VjdG9yQ29sb3I6IFNFQ1RPUl9NRVRBLnBsYW5ldGFyeS5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLnBsYW5ldGFyeS5oZXgsXG4gICAgc2hpcE5hbWU6ICdTdHJhdG8tTGluZXIgSVgnLFxuICAgIGNhcmdvTmFtZTogJ0lvbi1DbG91ZCBDZWxsJyxcbiAgICBzdGFydFN0cjogJzY1MCcsXG4gICAgdGFyZ2V0U3RyOiAnMC42NScsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBzZWN0b3I6ICdwbGFuZXRhcnknLFxuICAgIHNlY3Rvck5hbWU6IFNFQ1RPUl9NRVRBLnBsYW5ldGFyeS5uYW1lLFxuICAgIHNlY3RvckNvbG9yOiBTRUNUT1JfTUVUQS5wbGFuZXRhcnkuY29sb3IsXG4gICAgc2VjdG9ySGV4OiBTRUNUT1JfTUVUQS5wbGFuZXRhcnkuaGV4LFxuICAgIHNoaXBOYW1lOiAnUmluZy1SdW5uZXIgMTInLFxuICAgIGNhcmdvTmFtZTogJ0hlbGl1bS0zIFBvZCcsXG4gICAgc3RhcnRTdHI6ICcxMi44JyxcbiAgICB0YXJnZXRTdHI6ICcxMiw4MDAnLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgc2VjdG9yOiAncGxhbmV0YXJ5JyxcbiAgICBzZWN0b3JOYW1lOiBTRUNUT1JfTUVUQS5wbGFuZXRhcnkubmFtZSxcbiAgICBzZWN0b3JDb2xvcjogU0VDVE9SX01FVEEucGxhbmV0YXJ5LmNvbG9yLFxuICAgIHNlY3RvckhleDogU0VDVE9SX01FVEEucGxhbmV0YXJ5LmhleCxcbiAgICBzaGlwTmFtZTogJ0x1bmFyIEZyZWlnaHRlcicsXG4gICAgY2FyZ29OYW1lOiAnR3Jhdml0eSBQcmlzbScsXG4gICAgc3RhcnRTdHI6ICc5LDA0MCcsXG4gICAgdGFyZ2V0U3RyOiAnOS4wNCcsXG4gIH0sXG5cbiAgLy8gU0VDVE9SIDM6IEdBTEFDVElDIERPQ0sgKGxhcmdlIG1hZ25pdHVkZXMgJiBtdWx0aS1zdGVwIHBvd2VyLW9mLTEwIHNoaWZ0cylcbiAge1xuICAgIGlkOiA5LFxuICAgIHNlY3RvcjogJ2dhbGFjdGljJyxcbiAgICBzZWN0b3JOYW1lOiBTRUNUT1JfTUVUQS5nYWxhY3RpYy5uYW1lLFxuICAgIHNlY3RvckNvbG9yOiBTRUNUT1JfTUVUQS5nYWxhY3RpYy5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLmdhbGFjdGljLmhleCxcbiAgICBzaGlwTmFtZTogJ1N0YXItQ3J1aXNlciA4NScsXG4gICAgY2FyZ29OYW1lOiAnTmVidWxhIFNpbmd1bGFyaXR5JyxcbiAgICBzdGFydFN0cjogJzAuODUnLFxuICAgIHRhcmdldFN0cjogJzg1MCwwMDAnLFxuICB9LFxuICB7XG4gICAgaWQ6IDEwLFxuICAgIHNlY3RvcjogJ2dhbGFjdGljJyxcbiAgICBzZWN0b3JOYW1lOiBTRUNUT1JfTUVUQS5nYWxhY3RpYy5uYW1lLFxuICAgIHNlY3RvckNvbG9yOiBTRUNUT1JfTUVUQS5nYWxhY3RpYy5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLmdhbGFjdGljLmhleCxcbiAgICBzaGlwTmFtZTogJ0RlZXAtVm9pZCBBcmsnLFxuICAgIGNhcmdvTmFtZTogJ0RhcmstTWF0dGVyIFZpYWwnLFxuICAgIHN0YXJ0U3RyOiAnNTQwLDAwMCcsXG4gICAgdGFyZ2V0U3RyOiAnMC41NCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMTEsXG4gICAgc2VjdG9yOiAnZ2FsYWN0aWMnLFxuICAgIHNlY3Rvck5hbWU6IFNFQ1RPUl9NRVRBLmdhbGFjdGljLm5hbWUsXG4gICAgc2VjdG9yQ29sb3I6IFNFQ1RPUl9NRVRBLmdhbGFjdGljLmNvbG9yLFxuICAgIHNlY3RvckhleDogU0VDVE9SX01FVEEuZ2FsYWN0aWMuaGV4LFxuICAgIHNoaXBOYW1lOiAnUHVsc2FyIEhhdWxlcicsXG4gICAgY2FyZ29OYW1lOiAnU3RhcmxpZ2h0IE1hdHJpeCcsXG4gICAgc3RhcnRTdHI6ICcwLjAyOScsXG4gICAgdGFyZ2V0U3RyOiAnMjksMDAwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAxMixcbiAgICBzZWN0b3I6ICdnYWxhY3RpYycsXG4gICAgc2VjdG9yTmFtZTogU0VDVE9SX01FVEEuZ2FsYWN0aWMubmFtZSxcbiAgICBzZWN0b3JDb2xvcjogU0VDVE9SX01FVEEuZ2FsYWN0aWMuY29sb3IsXG4gICAgc2VjdG9ySGV4OiBTRUNUT1JfTUVUQS5nYWxhY3RpYy5oZXgsXG4gICAgc2hpcE5hbWU6ICdIeXBlcmlvbiBGbGFnc2hpcCcsXG4gICAgY2FyZ29OYW1lOiAnR2FsYWN0aWMgU3Rhci1DaGFydCcsXG4gICAgc3RhcnRTdHI6ICc3LDMwMCwwMDAnLFxuICAgIHRhcmdldFN0cjogJzcuMycsXG4gIH0sXG5dO1xuXG4vKipcbiAqIEdlbmVyYXRlcyBhbiBleHRyYSBNYXN0ZXIgRG9ja21hc3RlciBtaXNzaW9uIGlmIG5lZWRlZCBiZXlvbmQgdGhlIDEyIGNvcmUgbWlzc2lvbnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUVuZGxlc3NNaXNzaW9uKGluZGV4OiBudW1iZXIpOiBNaXNzaW9uRGVmIHtcbiAgY29uc3Qgc2VlZHMgPSBbJzI0JywgJzM3JywgJzUxJywgJzY4JywgJzgzJywgJzE5JywgJzQ2JywgJzkyJ107XG4gIGNvbnN0IHNpZyA9IHNlZWRzW2luZGV4ICUgc2VlZHMubGVuZ3RoXTtcbiAgY29uc3Qgc3RhcnRMZWFkID0gKGluZGV4ICUgMiA9PT0gMCkgPyAtMiA6IDU7XG4gIGNvbnN0IHNoaWZ0ID0gKGluZGV4ICUgMiA9PT0gMCkgPyA1IDogLTY7XG4gIGNvbnN0IHN0YXJ0VmFsID0gcGFyc2VEZWNpbWFsKGZvcm1hdERlY2ltYWwoeyBzaWdEaWdpdHM6IHNpZywgbGVhZFBvd2VyOiBzdGFydExlYWQgfSkpO1xuICBjb25zdCB0YXJnZXRWYWwgPSBzaGlmdERlY2ltYWwoc3RhcnRWYWwsIHNoaWZ0KTtcbiAgcmV0dXJuIHtcbiAgICBpZDogaW5kZXggKyAxLFxuICAgIHNlY3RvcjogJ2dhbGFjdGljJyxcbiAgICBzZWN0b3JOYW1lOiBTRUNUT1JfTUVUQS5nYWxhY3RpYy5uYW1lLFxuICAgIHNlY3RvckNvbG9yOiBTRUNUT1JfTUVUQS5nYWxhY3RpYy5jb2xvcixcbiAgICBzZWN0b3JIZXg6IFNFQ1RPUl9NRVRBLmdhbGFjdGljLmhleCxcbiAgICBzaGlwTmFtZTogYEFwZXggVmVzc2VsICR7aW5kZXggKyAxfWAsXG4gICAgY2FyZ29OYW1lOiAnRXhvdGljIFRhY2h5b24gQ29yZScsXG4gICAgc3RhcnRTdHI6IGZvcm1hdERlY2ltYWwoc3RhcnRWYWwpLFxuICAgIHRhcmdldFN0cjogZm9ybWF0RGVjaW1hbCh0YXJnZXRWYWwpLFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3NwYWNlcG9ydC5tcDMnLFxuICB0aHJ1c3RlclVwOiAnYXNzZXRzL2F1ZGlvL3NmeF90aHJ1c3Rlcl91cC53YXYnLFxuICB0aHJ1c3RlckRvd246ICdhc3NldHMvYXVkaW8vc2Z4X3RocnVzdGVyX2Rvd24ud2F2JyxcbiAgdGlsZVNsaWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWxlX3NsaWRlLndhdicsXG4gIHplcm9DaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfemVyb19jaGltZS53YXYnLFxuICBkb2NrTG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfZG9ja19sb2NrLndhdicsXG4gIG92ZXJzaG9vdDogJ2Fzc2V0cy9hdWRpby9zZnhfb3ZlcnNob290LndhdicsXG4gIHVpQ2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjb3NtaWNfcGxhY2Vfc2hpZnRlcl9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyB1bmxvY2tBbmRTdGFydCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5sb2FkaW5nKSB7XG4gICAgICAgIHRoaXMubG9hZGluZyA9IHRydWU7XG4gICAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChUUkFDS1MpO1xuICAgICAgICB0aGlzLnJlYWR5ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJlYWR5ICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gZXJyb3JzIGluIGhlYWRsZXNzIG9yIHJlc3RyaWN0ZWQgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcGxheVRocnVzdGVyKGRpcmVjdGlvbjogJ3VwJyB8ICdkb3duJyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChkaXJlY3Rpb24gPT09ICd1cCcgPyAndGhydXN0ZXJVcCcgOiAndGhydXN0ZXJEb3duJywge1xuICAgICAgdm9sdW1lOiAwLjcsXG4gICAgICBqaXR0ZXI6IDAuMDQsXG4gICAgfSk7XG4gIH1cblxuICBwbGF5VGlsZVNsaWRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGlsZVNsaWRlJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlaZXJvQ2hpbWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnJlYWR5KSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd6ZXJvQ2hpbWUnLCB7IHZvbHVtZTogMC42LCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwbGF5RG9ja0xvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnJlYWR5KSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdkb2NrTG9jaycsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheU92ZXJzaG9vdCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucmVhZHkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ292ZXJzaG9vdCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlDbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcblxuaW50ZXJmYWNlIFN0YXJEb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFN0YXJwb3J0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJ1cyE6IEV2ZW50RW1pdHRlcjtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJhaWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZG9ja0JheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzaGlwITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhcmdvUG9kITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJheUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2hpcExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzdGFyczogU3RhckRvdFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgdHJhY2tZID0gMjMwO1xuICBwcml2YXRlIHRyYWNrTGVmdCA9IDE0MDtcbiAgcHJpdmF0ZSB0cmFja1JpZ2h0ID0gMTE0MDtcbiAgcHJpdmF0ZSBiYXlYID0gNjQwO1xuICBwcml2YXRlIHN0ZXBQeCA9IDc1O1xuXG4gIC8vIER5bmFtaWMgbW90aW9uIHN0YXRlXG4gIHByaXZhdGUgc2hpZnREZWx0YSA9IDA7IC8vIHRhcmdldC5sZWFkUG93ZXIgLSBjdXJyZW50LmxlYWRQb3dlclxuICBwcml2YXRlIHNoaXBWaXN1YWxPZmZzZXQgPSAwOyAvLyBzbW9vdGhlZCBvZmZzZXQgaW4gcG93ZXJzLW9mLTEwIHVuaXRzICgtNi4uKzYpXG4gIHByaXZhdGUgc2hpcFRhcmdldE9mZnNldCA9IDA7XG4gIHByaXZhdGUgc2hpcFggPSA0ODA7XG4gIHByaXZhdGUgc2hpcFkgPSAyMzA7XG4gIHByaXZhdGUgYm9iVGltZSA9IDA7XG4gIHByaXZhdGUgc2VjdG9yQ29sb3IgPSAweDM4YmRmODtcbiAgcHJpdmF0ZSBpc0RvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzT3ZlcnNob3QgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvdmVyc2hvb3RUaW1lciA9IDA7XG4gIHByaXZhdGUgZG9ja1B1bHNlID0gMDtcbiAgcHJpdmF0ZSBjYXJnb1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBjYXJnb1RleHQgPSAnJztcbiAgcHJpdmF0ZSBzaW1QYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdGFycG9ydFNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YTogeyBidXM/OiBFdmVudEVtaXR0ZXIgfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy5idXMpIHtcbiAgICAgIHRoaXMuYnVzID0gZGF0YS5idXM7XG4gICAgfVxuICAgIHRoaXMuc2hpZnREZWx0YSA9IDA7XG4gICAgdGhpcy5zaGlwVmlzdWFsT2Zmc2V0ID0gMDtcbiAgICB0aGlzLnNoaXBUYXJnZXRPZmZzZXQgPSAwO1xuICAgIHRoaXMuaXNEb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzT3ZlcnNob3QgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJzaG9vdFRpbWVyID0gMDtcbiAgICB0aGlzLmRvY2tQdWxzZSA9IDA7XG4gICAgdGhpcy5jYXJnb1RpbWVyID0gMDtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzdGFycG9ydF9iZycpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXJwb3J0X2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdGFycG9ydF9iZy5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhY2VjcmFmdCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwYWNlY3JhZnQnLCAnYXNzZXRzL3Nwcml0ZXMvc3BhY2VjcmFmdC5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZG9ja19iYXknKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdkb2NrX2JheScsICdhc3NldHMvc3ByaXRlcy9kb2NrX2JheS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnY2FyZ29fcG9kJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyZ29fcG9kJywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmdvX3BvZC5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBpbWFnZVxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIsICdzdGFycG9ydF9iZycpO1xuICAgIHRoaXMuYmcuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBQYXJhbGxheCBTdGFyZmllbGQgR3JhcGhpY3NcbiAgICB0aGlzLnN0YXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuaW5pdFN0YXJzKCk7XG5cbiAgICAvLyAzLiBTY2FsZS1FbGV2YXRvciBSYWlsICYgQWxpZ25tZW50IEd1aWRlc1xuICAgIHRoaXMucmFpbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyA0LiBEb2NraW5nIEJheSBSaW5nIChvcGFxdWUgcmluZyBjZW50ZXIgaXMgYXQgeSA9IDM0OC81MTIgPSAwLjY4KVxuICAgIHRoaXMuZG9ja0JheSA9IHRoaXMuYWRkLmltYWdlKHRoaXMudmlld1cgLyAyLCB0aGlzLnRyYWNrWSwgJ2RvY2tfYmF5Jyk7XG4gICAgdGhpcy5kb2NrQmF5LnNldE9yaWdpbigwLjUsIDAuNjgpO1xuICAgIHRoaXMuZG9ja0JheS5zZXREZXB0aCgzKTtcblxuICAgIC8vIDUuIFBhcnRpY2xlIEZYIGxheWVyICh0aHJ1c3RlcnMsIGRvY2tpbmcgYmVhbXMsIGNhcmdvIHNwYXJrbGVzKVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gNi4gU3BhY2VjcmFmdCBTcHJpdGVcbiAgICB0aGlzLnNoaXAgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXIC8gMiAtIDE4MCwgdGhpcy50cmFja1ksICdzcGFjZWNyYWZ0Jyk7XG4gICAgdGhpcy5zaGlwLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zaGlwLnNldERlcHRoKDUpO1xuXG4gICAgLy8gNy4gRXhvdGljIENhcmdvIFBvZCAoaGlkZGVuIHVudGlsIGRvY2tpbmcgcmV3YXJkKVxuICAgIHRoaXMuY2FyZ29Qb2QgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXIC8gMiwgdGhpcy50cmFja1ksICdjYXJnb19wb2QnKTtcbiAgICB0aGlzLmNhcmdvUG9kLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5jYXJnb1BvZC5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmNhcmdvUG9kLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gOC4gTWluaW1hbCBkaWVnZXRpYyBsYWJlbHMgaW4td29ybGRcbiAgICB0aGlzLmJheUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMudmlld1cgLyAyLCB0aGlzLnRyYWNrWSAtIDc2LCAnRE9DS0lORyBCQVknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGNUM1NDInLFxuICAgICAgICBzdHJva2U6ICcjMEIwRTI0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5zaGlwTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGhpcy5zaGlwLngsIHRoaXMudHJhY2tZICsgNDYsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM3REQzRkMnLFxuICAgICAgICBzdHJva2U6ICcjMEIwRTI0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5hcHBseUxheW91dCh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIEJpbmQgcmVzcG9uc2l2ZSByZXNpemUgc2FmZWx5IGFuZCBjbGVhbiB1cCBvbiBzaHV0ZG93blxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBTdWJzY3JpYmUgdG8gZ2FtZSBldmVudHNcbiAgICBpZiAodGhpcy5idXMpIHtcbiAgICAgIGNvbnN0IG9uTWlzc2lvblN0YXJ0ID0gKHBheWxvYWQ6IHtcbiAgICAgICAgc2hpZnREZWx0YTogbnVtYmVyO1xuICAgICAgICBzZWN0b3JDb2xvcjogbnVtYmVyO1xuICAgICAgICBzaGlwTmFtZTogc3RyaW5nO1xuICAgICAgfSkgPT4ge1xuICAgICAgICB0aGlzLnNlY3RvckNvbG9yID0gcGF5bG9hZC5zZWN0b3JDb2xvcjtcbiAgICAgICAgdGhpcy5zaGlmdERlbHRhID0gcGF5bG9hZC5zaGlmdERlbHRhO1xuICAgICAgICAvLyBTaGlwIHNpdHMgbGVmdCBvZiBiYXkgd2hlbiBzaGlmdERlbHRhID4gMCAobmVlZHMgXHUwMEQ3MTBebiksIHJpZ2h0IHdoZW4gc2hpZnREZWx0YSA8IDAgKG5lZWRzIFx1MDBGNzEwXm4pXG4gICAgICAgIHRoaXMuc2hpcFRhcmdldE9mZnNldCA9IC1NYXRoLm1heCgtNiwgTWF0aC5taW4oNiwgcGF5bG9hZC5zaGlmdERlbHRhKSk7XG4gICAgICAgIHRoaXMuc2hpcFZpc3VhbE9mZnNldCA9IHRoaXMuc2hpcFRhcmdldE9mZnNldDtcbiAgICAgICAgdGhpcy5pc0RvY2tlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmlzT3ZlcnNob3QgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5vdmVyc2hvb3RUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuZG9ja1B1bHNlID0gMDtcbiAgICAgICAgdGhpcy5jYXJnb1RpbWVyID0gMDtcbiAgICAgICAgdGhpcy5jYXJnb1BvZC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5zaGlwLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB0aGlzLnNoaXBMYWJlbC5zZXRUZXh0KHBheWxvYWQuc2hpcE5hbWUudG9VcHBlckNhc2UoKSk7XG4gICAgICAgIHRoaXMudXBkYXRlU2hpcFBvc2l0aW9uSW1tZWRpYXRlKCk7XG4gICAgICB9O1xuXG4gICAgICBjb25zdCBvblRocnVzdGVyRmlyZWQgPSAocGF5bG9hZDoge1xuICAgICAgICBkZWx0YVBvd2VyOiBudW1iZXI7XG4gICAgICAgIG5ld1NoaWZ0RGVsdGE6IG51bWJlcjtcbiAgICAgICAgb3ZlcnNob3Q6IGJvb2xlYW47XG4gICAgICB9KSA9PiB7XG4gICAgICAgIHRoaXMuc2hpZnREZWx0YSA9IHBheWxvYWQubmV3U2hpZnREZWx0YTtcbiAgICAgICAgdGhpcy5zaGlwVGFyZ2V0T2Zmc2V0ID0gLU1hdGgubWF4KC02LCBNYXRoLm1pbig2LCBwYXlsb2FkLm5ld1NoaWZ0RGVsdGEpKTtcbiAgICAgICAgdGhpcy5pc092ZXJzaG90ID0gcGF5bG9hZC5vdmVyc2hvdDtcbiAgICAgICAgaWYgKHBheWxvYWQub3ZlcnNob3QpIHtcbiAgICAgICAgICB0aGlzLm92ZXJzaG9vdFRpbWVyID0gMS4xO1xuICAgICAgICAgIHRoaXMuc3Bhd25UaHJ1c3RlckJ1cnN0KHBheWxvYWQuZGVsdGFQb3dlciA+IDAgPyAnZm9yd2FyZCcgOiAncmV2ZXJzZScsIDI4LCAweGZiOTIzYyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zcGF3blRocnVzdGVyQnVyc3QoXG4gICAgICAgICAgICBwYXlsb2FkLmRlbHRhUG93ZXIgPiAwID8gJ2ZvcndhcmQnIDogJ3JldmVyc2UnLFxuICAgICAgICAgICAgMjIsXG4gICAgICAgICAgICBwYXlsb2FkLmRlbHRhUG93ZXIgPiAwID8gMHgzOGJkZjggOiAweGY1YzU0MlxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IG9uRG9ja2VkID0gKHBheWxvYWQ6IHsgY2FyZ29OYW1lOiBzdHJpbmcgfSkgPT4ge1xuICAgICAgICB0aGlzLmlzRG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5pc092ZXJzaG90ID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2hpZnREZWx0YSA9IDA7XG4gICAgICAgIHRoaXMuc2hpcFRhcmdldE9mZnNldCA9IDA7XG4gICAgICAgIHRoaXMuZG9ja1B1bHNlID0gMS4wO1xuICAgICAgICB0aGlzLmNhcmdvVGltZXIgPSAxLjY1O1xuICAgICAgICB0aGlzLmNhcmdvVGV4dCA9IHBheWxvYWQuY2FyZ29OYW1lO1xuICAgICAgICB0aGlzLmNhcmdvUG9kLnNldFBvc2l0aW9uKHRoaXMuYmF5WCwgdGhpcy50cmFja1kpO1xuICAgICAgICB0aGlzLmNhcmdvUG9kLnNldFNjYWxlKDAuMDUpO1xuICAgICAgICB0aGlzLmNhcmdvUG9kLnNldEFscGhhKDEpO1xuICAgICAgICB0aGlzLmNhcmdvUG9kLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KHRoaXMuYmF5WCwgdGhpcy50cmFja1kpO1xuICAgICAgfTtcblxuICAgICAgY29uc3Qgb25PdXRPZlJhbmdlID0gKCkgPT4ge1xuICAgICAgICB0aGlzLm92ZXJzaG9vdFRpbWVyID0gMC41O1xuICAgICAgfTtcblxuICAgICAgdGhpcy5idXMub24oJ21pc3Npb246c3RhcnQnLCBvbk1pc3Npb25TdGFydCk7XG4gICAgICB0aGlzLmJ1cy5vbigndGhydXN0ZXI6ZmlyZWQnLCBvblRocnVzdGVyRmlyZWQpO1xuICAgICAgdGhpcy5idXMub24oJ21pc3Npb246ZG9ja2VkJywgb25Eb2NrZWQpO1xuICAgICAgdGhpcy5idXMub24oJ3RocnVzdGVyOmJsb2NrZWQnLCBvbk91dE9mUmFuZ2UpO1xuXG4gICAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYnVzLm9mZignbWlzc2lvbjpzdGFydCcsIG9uTWlzc2lvblN0YXJ0KTtcbiAgICAgICAgdGhpcy5idXMub2ZmKCd0aHJ1c3RlcjpmaXJlZCcsIG9uVGhydXN0ZXJGaXJlZCk7XG4gICAgICAgIHRoaXMuYnVzLm9mZignbWlzc2lvbjpkb2NrZWQnLCBvbkRvY2tlZCk7XG4gICAgICAgIHRoaXMuYnVzLm9mZigndGhydXN0ZXI6YmxvY2tlZCcsIG9uT3V0T2ZSYW5nZSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTaWduYWwgcmVhZHlcbiAgICB0aGlzLmJ1cz8uZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0YXJzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBjb25zdCBwYWxldHRlID0gWzB4ZmZmZmZmLCAweDdkZDNmYywgMHhmZGU2OGEsIDB4YzRiNWZkXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY1OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiAwLjY1LFxuICAgICAgICByOiAwLjggKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBzcGVlZDogMC4wMDQgKyBNYXRoLnJhbmRvbSgpICogMC4wMTIsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGNvbG9yOiBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgaCk7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBpZiAodGhpcy5iZykge1xuICAgICAgY29uc3Qgc2NhbGVYID0gdGhpcy52aWV3VyAvIDIwNDg7XG4gICAgICBjb25zdCBzY2FsZVkgPSB0aGlzLnZpZXdIIC8gMTAyNDtcbiAgICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkgKiAxLjA0O1xuICAgICAgdGhpcy5iZy5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpO1xuICAgICAgdGhpcy5iZy5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgU2NhbGUtRWxldmF0b3IgdHJhY2sgY2xlYW5seSBiZXR3ZWVuIHRvcCBIVUQgYmFyIGFuZCBib3R0b20gUGxhY2UtVmFsdWUgQ29uc29sZVxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHRoaXMudmlld0ggPD0gNTAwO1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBpc0NvbXBhY3QgPyA3NiA6IDExMjtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gaXNDb21wYWN0ID8gMTc2IDogMjU2O1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCg4MCwgdGhpcy52aWV3SCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcbiAgICB0aGlzLnRyYWNrWSA9IHRvcFJlc2VydmUgKyB1c2FibGVIICogMC41NDtcblxuICAgIGNvbnN0IHNpZGVNYXJnaW4gPSBNYXRoLm1heCg0OCwgdGhpcy52aWV3VyAqIDAuMDkpO1xuICAgIHRoaXMudHJhY2tMZWZ0ID0gc2lkZU1hcmdpbjtcbiAgICB0aGlzLnRyYWNrUmlnaHQgPSB0aGlzLnZpZXdXIC0gc2lkZU1hcmdpbjtcbiAgICB0aGlzLmJheVggPSB0aGlzLnZpZXdXIC8gMjtcbiAgICB0aGlzLnN0ZXBQeCA9IE1hdGgubWluKDc2LCAodGhpcy50cmFja1JpZ2h0IC0gdGhpcy50cmFja0xlZnQpIC8gMTMpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBzcHJpdGUgc2NhbGVzXG4gICAgY29uc3QgYmF5U2NhbGUgPSBpc0NvbXBhY3QgPyAwLjI1IDogTWF0aC5taW4oMC40MiwgKHVzYWJsZUggKiAwLjY4KSAvIDMyMCk7XG4gICAgY29uc3Qgc2hpcFNjYWxlID0gaXNDb21wYWN0ID8gMC4yNCA6IE1hdGgubWluKDAuMzYsICh1c2FibGVIICogMC4zNCkgLyAxMDMpO1xuXG4gICAgdGhpcy5kb2NrQmF5Py5zZXRQb3NpdGlvbih0aGlzLmJheVgsIHRoaXMudHJhY2tZKS5zZXRTY2FsZShiYXlTY2FsZSk7XG4gICAgdGhpcy5zaGlwPy5zZXRTY2FsZShzaGlwU2NhbGUpO1xuXG4gICAgY29uc3QgYmF5T2Zmc2V0TGFiZWwgPSBNYXRoLm1heCgzOCwgYmF5U2NhbGUgKiAxNzApO1xuICAgIHRoaXMuYmF5TGFiZWw/LnNldFBvc2l0aW9uKHRoaXMuYmF5WCwgdGhpcy50cmFja1kgLSBiYXlPZmZzZXRMYWJlbCk7XG4gICAgdGhpcy5iYXlMYWJlbD8uc2V0VmlzaWJsZSghaXNDb21wYWN0IHx8IHVzYWJsZUggPj0gOTYpO1xuXG4gICAgdGhpcy51cGRhdGVTaGlwUG9zaXRpb25JbW1lZGlhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2hpcFBvc2l0aW9uSW1tZWRpYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2hpcFggPSB0aGlzLmJheVggKyB0aGlzLnNoaXBWaXN1YWxPZmZzZXQgKiB0aGlzLnN0ZXBQeDtcbiAgICB0aGlzLnNoaXBZID0gdGhpcy50cmFja1k7XG4gICAgaWYgKHRoaXMuc2hpcCkge1xuICAgICAgdGhpcy5zaGlwLnNldFBvc2l0aW9uKHRoaXMuc2hpcFgsIHRoaXMuc2hpcFkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zaGlwTGFiZWwpIHtcbiAgICAgIHRoaXMuc2hpcExhYmVsLnNldFBvc2l0aW9uKHRoaXMuc2hpcFgsIHRoaXMuc2hpcFkgKyAodGhpcy52aWV3SCA8PSA1MDAgPyAyNCA6IDM0KSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blRocnVzdGVyQnVyc3QoZGlyOiAnZm9yd2FyZCcgfCAncmV2ZXJzZScsIGNvdW50OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBub3p6bGVYID0gZGlyID09PSAnZm9yd2FyZCcgPyB0aGlzLnNoaXBYIC0gMzQgOiB0aGlzLnNoaXBYICsgMzQ7XG4gICAgY29uc3QgYmFzZVZ4ID0gZGlyID09PSAnZm9yd2FyZCcgPyAtMTgwIDogMTgwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ByZWFkID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogbm96emxlWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHk6IHRoaXMuc2hpcFkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgdng6IGJhc2VWeCAqICgwLjYgKyBNYXRoLnJhbmRvbSgpICogMC45KSxcbiAgICAgICAgdnk6IHNwcmVhZCxcbiAgICAgICAgbGlmZTogMC4zICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIG1heExpZmU6IDAuNTgsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAweGZmZmZmZiA6IGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNlbGVicmF0aW9uQnVyc3QoY3g6IG51bWJlciwgY3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGY1YzU0MiwgMHgzOGJkZjgsIDB4MzRkMzk5LCAweGZmZmZmZl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gNDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE3MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgbWF4TGlmZTogMS4wNSxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U2hpcFRlbGVtZXRyeSgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBhbGlnbmVkOiBib29sZWFuIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuc2hpcFgpLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnNoaXBZKSxcbiAgICAgIGFsaWduZWQ6IHRoaXMuc2hpZnREZWx0YSA9PT0gMCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNpbVBhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJvYlRpbWUgKz0gZHQ7XG5cbiAgICAvLyBTbW9vdGhseSBpbnRlcnBvbGF0ZSBzcGFjZWNyYWZ0IHBvc2l0aW9uIHRvd2FyZCB0YXJnZXQgcG93ZXItb2YtMTAgb2Zmc2V0XG4gICAgY29uc3QgbGVycFJhdGUgPSB0aGlzLmlzRG9ja2VkID8gOC41IDogNi44O1xuICAgIGNvbnN0IGRpZmYgPSB0aGlzLnNoaXBUYXJnZXRPZmZzZXQgLSB0aGlzLnNoaXBWaXN1YWxPZmZzZXQ7XG4gICAgdGhpcy5zaGlwVmlzdWFsT2Zmc2V0ICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIGxlcnBSYXRlKTtcbiAgICBpZiAoTWF0aC5hYnMoZGlmZikgPCAwLjAwNSkge1xuICAgICAgdGhpcy5zaGlwVmlzdWFsT2Zmc2V0ID0gdGhpcy5zaGlwVGFyZ2V0T2Zmc2V0O1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBob3ZlciBib2IgKyBvdmVyc2hvb3QgYm91bmNlIHdvYmJsZVxuICAgIGxldCB3b2JibGVYID0gMDtcbiAgICBpZiAodGhpcy5vdmVyc2hvb3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMub3ZlcnNob290VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLm92ZXJzaG9vdFRpbWVyIC0gZHQpO1xuICAgICAgd29iYmxlWCA9IE1hdGguc2luKHRoaXMub3ZlcnNob290VGltZXIgKiAyOCkgKiAxMCAqIHRoaXMub3ZlcnNob290VGltZXI7XG4gICAgICAvLyBCcmllZiBhbWJlciB0aW50IHB1bHNlIG9uIHNoaXAgZHVyaW5nIG92ZXJzaG9vdFxuICAgICAgaWYgKHRoaXMub3ZlcnNob290VGltZXIgPiAwLjM1KSB7XG4gICAgICAgIHRoaXMuc2hpcC5zZXRUaW50KDB4ZmI5MjNjKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hpcC5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBob3ZlclkgPSB0aGlzLmlzRG9ja2VkID8gMCA6IE1hdGguc2luKHRoaXMuYm9iVGltZSAqIDIuOCkgKiA0LjU7XG4gICAgdGhpcy5zaGlwWCA9IHRoaXMuYmF5WCArIHRoaXMuc2hpcFZpc3VhbE9mZnNldCAqIHRoaXMuc3RlcFB4ICsgd29iYmxlWDtcbiAgICB0aGlzLnNoaXBZID0gdGhpcy50cmFja1kgKyBob3Zlclk7XG4gICAgdGhpcy5zaGlwLnNldFBvc2l0aW9uKHRoaXMuc2hpcFgsIHRoaXMuc2hpcFkpO1xuXG4gICAgLy8gU3VidGxlIHBpdGNoIHRpbHQgd2hlbiBtb3ZpbmdcbiAgICBjb25zdCB2ZWxUaWx0ID0gUGhhc2VyLk1hdGguQ2xhbXAoZGlmZiAqIDAuMDQsIC0wLjE0LCAwLjE0KTtcbiAgICB0aGlzLnNoaXAuc2V0Um90YXRpb24odmVsVGlsdCk7XG5cbiAgICAvLyBSb3RhdGUgZG9ja2luZyBiYXkgcmluZyBnZW50bHlcbiAgICB0aGlzLmRvY2tCYXkucm90YXRpb24gKz0gZHQgKiAodGhpcy5pc0RvY2tlZCA/IDAuOSA6IDAuMTgpO1xuXG4gICAgLy8gVXBkYXRlIGxhYmVsIHVuZGVyIHNwYWNlY3JhZnRcbiAgICBpZiAodGhpcy5zaGlwTGFiZWwpIHtcbiAgICAgIHRoaXMuc2hpcExhYmVsLnNldFBvc2l0aW9uKHRoaXMuc2hpcFgsIHRoaXMuc2hpcFkgKyAodGhpcy52aWV3SCA8PSA1MDAgPyAyNCA6IDM0KSk7XG4gICAgICB0aGlzLnNoaXBMYWJlbC5zZXRWaXNpYmxlKCF0aGlzLmlzRG9ja2VkICYmIHRoaXMudmlld0ggPiA0NjApO1xuICAgIH1cblxuICAgIC8vIElkbGUgcmVhciB0aHJ1c3RlciBzcGFya2xlXG4gICAgaWYgKCF0aGlzLmlzRG9ja2VkICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDE2KSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5zaGlwWCAtIDMwLFxuICAgICAgICB5OiB0aGlzLnNoaXBZICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgdng6IC00NSAtIE1hdGgucmFuZG9tKCkgKiAzNSxcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICBsaWZlOiAwLjIyLFxuICAgICAgICBtYXhMaWZlOiAwLjIyLFxuICAgICAgICBzaXplOiAyLjIsXG4gICAgICAgIGNvbG9yOiB0aGlzLnNlY3RvckNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2FyZ28gcG9kIGVtZXJnZW5jZSBhbmltYXRpb25cbiAgICBpZiAodGhpcy5jYXJnb1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5jYXJnb1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jYXJnb1RpbWVyIC0gZHQpO1xuICAgICAgY29uc3QgdCA9IDEgLSB0aGlzLmNhcmdvVGltZXIgLyAxLjY1O1xuICAgICAgY29uc3QgdGFyZ2V0U2NhbGUgPSB0aGlzLnZpZXdIIDw9IDUwMCA/IDAuMjIgOiAwLjM0O1xuICAgICAgY29uc3QgcG9wU2NhbGUgPSB0IDwgMC4yNSA/ICh0IC8gMC4yNSkgKiB0YXJnZXRTY2FsZSAqIDEuMTUgOiB0YXJnZXRTY2FsZTtcbiAgICAgIHRoaXMuY2FyZ29Qb2Quc2V0U2NhbGUocG9wU2NhbGUpO1xuICAgICAgdGhpcy5jYXJnb1BvZC5zZXRQb3NpdGlvbih0aGlzLmJheVgsIHRoaXMudHJhY2tZIC0gdCAqICh0aGlzLnZpZXdIIDw9IDUwMCA/IDI4IDogNDgpKTtcbiAgICAgIHRoaXMuY2FyZ29Qb2Qucm90YXRpb24gKz0gZHQgKiAxLjQ7XG4gICAgICBpZiAodCA+IDAuNzUpIHtcbiAgICAgICAgdGhpcy5jYXJnb1BvZC5zZXRBbHBoYShNYXRoLm1heCgwLCAoMSAtIHQpIC8gMC4yNSkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuY2FyZ29UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuY2FyZ29Qb2Quc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZG9ja1B1bHNlID4gMCkge1xuICAgICAgdGhpcy5kb2NrUHVsc2UgPSBNYXRoLm1heCgwLCB0aGlzLmRvY2tQdWxzZSAtIGR0ICogMS4xKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgc3RhcnMsIHNjYWxlLWVsZXZhdG9yIHJhaWwsIGFuZCBwYXJ0aWNsZSBGWFxuICAgIHRoaXMucmVuZGVyU3RhcnMoZHQpO1xuICAgIHRoaXMucmVuZGVyUmFpbCgpO1xuICAgIHRoaXMucmVuZGVyUGFydGljbGVzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YXJzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFycykge1xuICAgICAgcy54IC09IHMuc3BlZWQgKiBkdDtcbiAgICAgIGlmIChzLnggPCAwKSBzLnggKz0gMTtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4zNSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmJvYlRpbWUgKiAyLjIgKyBzLnBoYXNlKTtcbiAgICAgIHRoaXMuc3RhckdmeC5maWxsU3R5bGUocy5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5zdGFyR2Z4LmZpbGxDaXJjbGUocy54ICogdGhpcy52aWV3Vywgcy55ICogdGhpcy52aWV3SCwgcy5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJhaWwoKTogdm9pZCB7XG4gICAgdGhpcy5yYWlsR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBNYWluIGhvcml6b250YWwgc2NhbGUtZWxldmF0b3IgZ3VpZGUgYmVhbVxuICAgIHRoaXMucmFpbEdmeC5saW5lU3R5bGUoMiwgdGhpcy5zZWN0b3JDb2xvciwgMC4yOCk7XG4gICAgdGhpcy5yYWlsR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucmFpbEdmeC5tb3ZlVG8odGhpcy50cmFja0xlZnQsIHRoaXMudHJhY2tZKTtcbiAgICB0aGlzLnJhaWxHZngubGluZVRvKHRoaXMudHJhY2tSaWdodCwgdGhpcy50cmFja1kpO1xuICAgIHRoaXMucmFpbEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBQb3dlci1vZi0xMCB0aWNrIG1hcmtzICgtNiB0byArNiBhcm91bmQgRG9ja2luZyBCYXkpXG4gICAgZm9yIChsZXQgaSA9IC02OyBpIDw9IDY7IGkrKykge1xuICAgICAgY29uc3QgdHggPSB0aGlzLmJheVggKyBpICogdGhpcy5zdGVwUHg7XG4gICAgICBpZiAodHggPCB0aGlzLnRyYWNrTGVmdCB8fCB0eCA+IHRoaXMudHJhY2tSaWdodCkgY29udGludWU7XG4gICAgICBjb25zdCBpc0NlbnRlciA9IGkgPT09IDA7XG4gICAgICBjb25zdCB0aWNrSCA9IGlzQ2VudGVyID8gMTggOiA4O1xuICAgICAgdGhpcy5yYWlsR2Z4LmxpbmVTdHlsZShpc0NlbnRlciA/IDIuNSA6IDEuNSwgaXNDZW50ZXIgPyAweGY1YzU0MiA6IDB4N2RkM2ZjLCBpc0NlbnRlciA/IDAuOSA6IDAuMzUpO1xuICAgICAgdGhpcy5yYWlsR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5yYWlsR2Z4Lm1vdmVUbyh0eCwgdGhpcy50cmFja1kgLSB0aWNrSCk7XG4gICAgICB0aGlzLnJhaWxHZngubGluZVRvKHR4LCB0aGlzLnRyYWNrWSArIHRpY2tIKTtcbiAgICAgIHRoaXMucmFpbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGFsaWdubWVudCB0ZXRoZXIgYmVhbSBiZXR3ZWVuIHNwYWNlY3JhZnQgYW5kIGRvY2tpbmcgYmF5XG4gICAgaWYgKCF0aGlzLmlzRG9ja2VkICYmIE1hdGguYWJzKHRoaXMuc2hpcFggLSB0aGlzLmJheVgpID4gOCkge1xuICAgICAgY29uc3QgYmVhbUNvbG9yID0gdGhpcy5pc092ZXJzaG90ID8gMHhmYjkyM2MgOiAweDM4YmRmODtcbiAgICAgIHRoaXMucmFpbEdmeC5saW5lU3R5bGUoMywgYmVhbUNvbG9yLCAwLjU1KTtcbiAgICAgIHRoaXMucmFpbEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMucmFpbEdmeC5tb3ZlVG8odGhpcy5zaGlwWCwgdGhpcy50cmFja1kpO1xuICAgICAgdGhpcy5yYWlsR2Z4LmxpbmVUbyh0aGlzLmJheVgsIHRoaXMudHJhY2tZKTtcbiAgICAgIHRoaXMucmFpbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gR29sZGVuIGRvY2tpbmcgbG9jayBoYWxvIHB1bHNlXG4gICAgaWYgKHRoaXMuZG9ja1B1bHNlID4gMCkge1xuICAgICAgY29uc3QgcmFkaXVzID0gNDggKyAoMSAtIHRoaXMuZG9ja1B1bHNlKSAqIDkwO1xuICAgICAgdGhpcy5yYWlsR2Z4LmxpbmVTdHlsZSg0LCAweGY1YzU0MiwgdGhpcy5kb2NrUHVsc2UgKiAwLjkpO1xuICAgICAgdGhpcy5yYWlsR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLmJheVgsIHRoaXMudHJhY2tZLCByYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogKDAuNCArIDAuNiAqIGFscGhhKSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW1QYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltKGR0KTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIFBMQUNFX0NPTFVNTlMsXG4gIGNhblNoaWZ0LFxuICBmb3JtYXREZWNpbWFsLFxuICBnZXRDb2x1bW5DZWxscyxcbn0gZnJvbSAnLi4vbWF0aC9kZWNpbWFsJztcbmltcG9ydCB0eXBlIHsgRGVjaW1hbFZhbHVlLCBNaXNzaW9uRGVmLCBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBDb25zb2xlQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvbkZpcmVUaHJ1c3RlcjogKGRlbHRhUG93ZXI6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgQ29uc29sZVVJIHtcbiAgcHJpdmF0ZSB0b3BIdWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29uc29sZURvY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlTW9kYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZE1vZGFsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHNlY3RvckRvdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2VjdG9yTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pc3Npb25Db3VudGVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTaGllbGRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDYXJnbzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUljb246IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgY3VycmVudFJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhcmdldFJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZ1ZWxDaGlwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmdWVsVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXJWYWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcGxhY2VDb25zb2xlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwdkdyaWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpbGVzTGF5ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRocnVzdGVyQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXTtcblxuICBwcml2YXRlIHNsb3RFbGVtZW50cyA9IG5ldyBNYXA8bnVtYmVyLCBIVE1MRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSBkaWdpdFRpbGVzOiBIVE1MRWxlbWVudFtdID0gW107XG4gIHByaXZhdGUgcHJldlplcm9Qb3dlcnMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICBwcml2YXRlIGN1cnJlbnRWYWxSZWY6IERlY2ltYWxWYWx1ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlc2l6ZU9ic2VydmVyOiBSZXNpemVPYnNlcnZlcjtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNiOiBDb25zb2xlQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy50b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFubmVyJykhO1xuICAgIHRoaXMuY29uc29sZURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uc29sZS1kb2NrJykhO1xuICAgIHRoaXMudGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpITtcbiAgICB0aGlzLmVuZE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1tb2RhbCcpITtcblxuICAgIHRoaXMuc2VjdG9yRG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlY3Rvci1kb3QnKSE7XG4gICAgdGhpcy5zZWN0b3JMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWN0b3ItbGFiZWwnKSE7XG4gICAgdGhpcy5taXNzaW9uQ291bnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLWNvdW50ZXInKSE7XG4gICAgdGhpcy5odWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5odWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpITtcbiAgICB0aGlzLmh1ZFNoaWVsZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaWVsZHMnKSE7XG4gICAgdGhpcy5odWRDYXJnbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2FyZ28nKSE7XG4gICAgdGhpcy5tdXRlSWNvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWljb24nKSE7XG5cbiAgICB0aGlzLmN1cnJlbnRSZWFkb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N1cnJlbnQtcmVhZG91dCcpITtcbiAgICB0aGlzLnRhcmdldFJlYWRvdXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LXJlYWRvdXQnKSE7XG4gICAgdGhpcy5mdWVsQ2hpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmdWVsLWNoaXAnKSE7XG4gICAgdGhpcy5mdWVsVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtdmFsJykhO1xuICAgIHRoaXMucGFyVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhci12YWwnKSE7XG5cbiAgICB0aGlzLnBsYWNlQ29uc29sZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGFjZS1jb25zb2xlJykhO1xuICAgIHRoaXMucHZHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B2LWdyaWQnKSE7XG4gICAgdGhpcy50aWxlc0xheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbGVzLWxheWVyJykhO1xuICAgIHRoaXMudGhydXN0ZXJCdXR0b25zID0gQXJyYXkuZnJvbShcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudGhydXN0ZXItYnRuJylcbiAgICApO1xuXG4gICAgdGhpcy5idWlsZFBsYWNlVmFsdWVHcmlkKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVUb3VjaENvcHkoKTtcblxuICAgIC8vIFJlcG9zaXRpb24gc2xpZGluZyBkaWdpdCB0aWxlcyB3aGVuZXZlciBjb25zb2xlIHJlc2l6ZXNcbiAgICB0aGlzLnJlc2l6ZU9ic2VydmVyID0gbmV3IFJlc2l6ZU9ic2VydmVyKCgpID0+IHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRWYWxSZWYpIHtcbiAgICAgICAgdGhpcy5wb3NpdGlvbkRpZ2l0VGlsZXModGhpcy5jdXJyZW50VmFsUmVmLCBmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5yZXNpemVPYnNlcnZlci5vYnNlcnZlKHRoaXMucGxhY2VDb25zb2xlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQbGFjZVZhbHVlR3JpZCgpOiB2b2lkIHtcbiAgICB0aGlzLnB2R3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLnNsb3RFbGVtZW50cy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBjb2wgb2YgUExBQ0VfQ09MVU1OUykge1xuICAgICAgY29uc3QgY29sRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNvbEVsLmNsYXNzTmFtZSA9IGBwdi1jb2wke2NvbC5pc0RlY2ltYWwgPyAnIGRlY2ltYWwtc2lkZScgOiAnJ31gO1xuICAgICAgY29sRWwuZGF0YXNldC5wb3dlciA9IFN0cmluZyhjb2wucG93ZXIpO1xuXG4gICAgICBjb25zdCBoZWFkZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGhlYWRlci5jbGFzc05hbWUgPSAncHYtaGVhZGVyJztcbiAgICAgIGhlYWRlci5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJwdi1uYW1lXCI+JHtjb2wuc2hvcnRMYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJwdi1wb3dcIj4ke2NvbC5wb3dUZXh0fTwvc3Bhbj5gO1xuXG4gICAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzbG90LmNsYXNzTmFtZSA9ICdwdi1zbG90JztcbiAgICAgIHNsb3QuZGF0YXNldC5wb3dlciA9IFN0cmluZyhjb2wucG93ZXIpO1xuXG4gICAgICBjb2xFbC5hcHBlbmRDaGlsZChoZWFkZXIpO1xuICAgICAgY29sRWwuYXBwZW5kQ2hpbGQoc2xvdCk7XG4gICAgICB0aGlzLnB2R3JpZC5hcHBlbmRDaGlsZChjb2xFbCk7XG4gICAgICB0aGlzLnNsb3RFbGVtZW50cy5zZXQoY29sLnBvd2VyLCBzbG90KTtcblxuICAgICAgLy8gSW5zZXJ0IEZpeGVkIEx1bWlub3VzIEdvbGQgRGVjaW1hbCBBbmNob3IgcmlnaHQgYWZ0ZXIgT25lcyAocG93ZXIgMClcbiAgICAgIGlmIChjb2wucG93ZXIgPT09IDApIHtcbiAgICAgICAgY29uc3QgYW5jaG9yID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGFuY2hvci5jbGFzc05hbWUgPSAncHYtZGVjaW1hbC1hbmNob3InO1xuICAgICAgICBhbmNob3IuaW5uZXJIVE1MID1cbiAgICAgICAgICAnPGRpdiBjbGFzcz1cImRlY2ltYWwtYmVhbVwiPjwvZGl2PjxzcGFuIGNsYXNzPVwiZGVjaW1hbC10YWdcIj5ERUM8L3NwYW4+PGRpdiBjbGFzcz1cImRlY2ltYWwtZG90XCIgYXJpYS1sYWJlbD1cIkRlY2ltYWwgUG9pbnRcIj48L2Rpdj4nO1xuICAgICAgICB0aGlzLnB2R3JpZC5hcHBlbmRDaGlsZChhbmNob3IpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uUmVzdGFydCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRocnVzdGVyQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBkZWx0YSA9IE51bWJlcihidG4uZGF0YXNldC5zaGlmdCk7XG4gICAgICAgIGlmICghTnVtYmVyLmlzRmluaXRlKGRlbHRhKSkgcmV0dXJuO1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnZmlyZWQnKTtcbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiBidG4uY2xhc3NMaXN0LnJlbW92ZSgnZmlyZWQnKSwgMTMwKTtcbiAgICAgICAgdGhpcy5jYi5vbkZpcmVUaHJ1c3RlcihkZWx0YSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRvdWNoQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBoaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2wtaGludCcpO1xuICAgIGlmIChoaW50KSB7XG4gICAgICBoaW50LnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgICAgPyAnVGFwIFx1MDBENzEwXHUyMDdGIG9yIFx1MDBGNzEwXHUyMDdGIHRocnVzdGVyIGJ1dHRvbnMgdG8gc2xpZGUgZGlnaXQgdGlsZXMnXG4gICAgICAgIDogJ0tleXMgMVx1MjAxMzYgb3IgXHUyMTkwL1x1MjE5MiB0byBmaXJlIHRocnVzdGVycyBcdTIwMjIgQ2xpY2sgb3IgdGFwIGJ1dHRvbnMnO1xuICAgIH1cbiAgfVxuXG4gIHNldE11dGVkVmlzdWFsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlSWNvbi50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICB9XG5cbiAgc2hvd1RpdGxlKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuZW5kTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25zb2xlRG9jay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IGJlc3RTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKTtcbiAgICBjb25zdCBiZXN0Q2FyZ29FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LWNhcmdvJyk7XG4gICAgaWYgKGJlc3RTY29yZUVsKSBiZXN0U2NvcmVFbC50ZXh0Q29udGVudCA9IHNhdmUuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgaWYgKGJlc3RDYXJnb0VsKSBiZXN0Q2FyZ29FbC50ZXh0Q29udGVudCA9IFN0cmluZyhzYXZlLmJlc3RDYXJnbyk7XG4gIH1cblxuICBzaG93UGxheWluZygpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lbmRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbnNvbGVEb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgc2hvd0VuZE1vZGFsKG9wdHM6IHtcbiAgICB2aWN0b3J5OiBib29sZWFuO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgY2FyZ286IG51bWJlcjtcbiAgICBiZXN0U3RyZWFrOiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGNvbnN0IGtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQta2lja2VyJyk7XG4gICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJyk7XG4gICAgY29uc3QgZGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZGVzYycpO1xuICAgIGNvbnN0IHNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJyk7XG4gICAgY29uc3QgY2FyZ29FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtY2FyZ28nKTtcbiAgICBjb25zdCBzdHJlYWtFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3RyZWFrJyk7XG5cbiAgICBpZiAoa2lja2VyKSB7XG4gICAgICBraWNrZXIudGV4dENvbnRlbnQgPSBvcHRzLnZpY3RvcnkgPyAnTWFzdGVyIERvY2ttYXN0ZXInIDogJ1NoaWVsZCBDZWxscyBEZXBsZXRlZCc7XG4gICAgfVxuICAgIGlmICh0aXRsZSkge1xuICAgICAgdGl0bGUuaW5uZXJIVE1MID0gb3B0cy52aWN0b3J5XG4gICAgICAgID8gJ0FMTCBTRUNUT1JTIDxzcGFuPkRPQ0tFRCE8L3NwYW4+J1xuICAgICAgICA6ICdTSElGVCA8c3Bhbj5JTlRFUlJVUFRFRDwvc3Bhbj4nO1xuICAgIH1cbiAgICBpZiAoZGVzYykge1xuICAgICAgZGVzYy50ZXh0Q29udGVudCA9IG9wdHMudmljdG9yeVxuICAgICAgICA/ICdPdXRzdGFuZGluZyBwbGFjZS12YWx1ZSBwcmVjaXNpb24gYWNyb3NzIE1pY3Jvc2NvcGljLCBQbGFuZXRhcnksIGFuZCBHYWxhY3RpYyBEb2NrcyEnXG4gICAgICAgIDogJ1lvdXIgc3BhY2VjcmFmdCByYW4gb3V0IG9mIHRocnVzdGVyIGZ1ZWwuIFJlLWVuZ2FnZSB0aGUgY29uc29sZSBhbmQgYWxpZ24gdGhvc2UgcG93ZXJzIG9mIDEwISc7XG4gICAgfVxuICAgIGlmIChzY29yZUVsKSBzY29yZUVsLnRleHRDb250ZW50ID0gb3B0cy5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIGlmIChjYXJnb0VsKSBjYXJnb0VsLnRleHRDb250ZW50ID0gU3RyaW5nKG9wdHMuY2FyZ28pO1xuICAgIGlmIChzdHJlYWtFbCkgc3RyZWFrRWwudGV4dENvbnRlbnQgPSBgJHtvcHRzLmJlc3RTdHJlYWt9XHUwMEQ3YDtcbiAgfVxuXG4gIHVwZGF0ZUh1ZChvcHRzOiB7XG4gICAgbWlzc2lvbjogTWlzc2lvbkRlZjtcbiAgICBtaXNzaW9uSW5kZXg6IG51bWJlcjtcbiAgICB0b3RhbE1pc3Npb25zOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBzdHJlYWs6IG51bWJlcjtcbiAgICBsaXZlczogbnVtYmVyO1xuICAgIGNhcmdvQ291bnQ6IG51bWJlcjtcbiAgICBmdWVsTGVmdDogbnVtYmVyO1xuICAgIHBhck1vdmVzOiBudW1iZXI7XG4gICAgdGFyZ2V0VmFsOiBEZWNpbWFsVmFsdWU7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNlY3RvckRvdC5zdHlsZS5iYWNrZ3JvdW5kID0gb3B0cy5taXNzaW9uLnNlY3RvckhleDtcbiAgICB0aGlzLnNlY3RvckRvdC5zdHlsZS5ib3hTaGFkb3cgPSBgMCAwIDEwcHggJHtvcHRzLm1pc3Npb24uc2VjdG9ySGV4fWA7XG4gICAgdGhpcy5zZWN0b3JMYWJlbC50ZXh0Q29udGVudCA9IG9wdHMubWlzc2lvbi5zZWN0b3JOYW1lO1xuICAgIHRoaXMubWlzc2lvbkNvdW50ZXIudGV4dENvbnRlbnQgPSBgJHtvcHRzLm1pc3Npb25JbmRleCArIDF9LyR7b3B0cy50b3RhbE1pc3Npb25zfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IG9wdHMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICB0aGlzLmh1ZFN0cmVhay50ZXh0Q29udGVudCA9IGAke29wdHMuc3RyZWFrfVx1MDBEN2A7XG4gICAgdGhpcy5odWRDYXJnby50ZXh0Q29udGVudCA9IFN0cmluZyhvcHRzLmNhcmdvQ291bnQpO1xuICAgIHRoaXMudGFyZ2V0UmVhZG91dC50ZXh0Q29udGVudCA9IGZvcm1hdERlY2ltYWwob3B0cy50YXJnZXRWYWwpO1xuICAgIHRoaXMuZnVlbFZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhvcHRzLmZ1ZWxMZWZ0KTtcbiAgICB0aGlzLnBhclZhbC50ZXh0Q29udGVudCA9IFN0cmluZyhvcHRzLnBhck1vdmVzKTtcbiAgICB0aGlzLmZ1ZWxDaGlwLmNsYXNzTGlzdC50b2dnbGUoJ2xvdycsIG9wdHMuZnVlbExlZnQgPD0gMik7XG5cbiAgICBjb25zdCBjZWxscyA9IHRoaXMuaHVkU2hpZWxkcy5xdWVyeVNlbGVjdG9yQWxsKCcuc2hpZWxkLWNlbGwnKTtcbiAgICBjZWxscy5mb3JFYWNoKChjZWxsLCBpZHgpID0+IHtcbiAgICAgIGNlbGwuY2xhc3NMaXN0LnRvZ2dsZSgnc3BlbnQnLCBpZHggPj0gb3B0cy5saXZlcyk7XG4gICAgfSk7XG4gIH1cblxuICAvKipcbiAgICogSW5pdGlhbGl6ZXMgcGVyc2lzdGVudCBzaWduaWZpY2FudC1kaWdpdCB0aWxlIGVsZW1lbnRzIGZvciBhIG5ldyBtaXNzaW9uLlxuICAgKi9cbiAgaW5pdE1pc3Npb25UaWxlcyh2YWw6IERlY2ltYWxWYWx1ZSk6IHZvaWQge1xuICAgIHRoaXMudGlsZXNMYXllci5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLmRpZ2l0VGlsZXMgPSBbXTtcbiAgICB0aGlzLnByZXZaZXJvUG93ZXJzLmNsZWFyKCk7XG4gICAgdGhpcy5wbGFjZUNvbnNvbGUuY2xhc3NMaXN0LnJlbW92ZSgnZmxhc2gtb3ZlcnNob290JywgJ2ZsYXNoLWRvY2tlZCcpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB2YWwuc2lnRGlnaXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0aWxlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB0aWxlLmNsYXNzTmFtZSA9ICdkaWdpdC10aWxlJztcbiAgICAgIHRpbGUudGV4dENvbnRlbnQgPSB2YWwuc2lnRGlnaXRzW2ldO1xuICAgICAgdGhpcy50aWxlc0xheWVyLmFwcGVuZENoaWxkKHRpbGUpO1xuICAgICAgdGhpcy5kaWdpdFRpbGVzLnB1c2godGlsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5jdXJyZW50VmFsUmVmID0gdmFsO1xuICAgIHRoaXMucmVuZGVyUGxhY2Vob2xkZXJaZXJvcyh2YWwsIGZhbHNlKTtcbiAgICB0aGlzLmN1cnJlbnRSZWFkb3V0LnRleHRDb250ZW50ID0gZm9ybWF0RGVjaW1hbCh2YWwpO1xuICAgIHRoaXMudXBkYXRlVGhydXN0ZXJCdXR0b25zKHZhbCwgZmFsc2UpO1xuXG4gICAgLy8gUG9zaXRpb24gaW1tZWRpYXRlbHkgd2l0aG91dCBzbGlkZSBhbmltYXRpb24gb24gbWlzc2lvbiBsb2FkXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHtcbiAgICAgIHRoaXMucG9zaXRpb25EaWdpdFRpbGVzKHZhbCwgZmFsc2UpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqXG4gICAqIFVwZGF0ZXMgZGlnaXQgdGlsZXMgd2l0aCBzbW9vdGggc2xpZGUgYW5pbWF0aW9uIGFuZCBoaWdobGlnaHRzIGFueSBuZXdseSBhbm5leGVkIHBsYWNlaG9sZGVyIHplcm9zLlxuICAgKiBSZXR1cm5zIHRydWUgaWYgbmV3IHBsYWNlaG9sZGVyIHplcm9zIHdlcmUgYW5uZXhlZCBvbiB0aGlzIHNoaWZ0IVxuICAgKi9cbiAgdXBkYXRlVmFsdWUodmFsOiBEZWNpbWFsVmFsdWUsIGxvY2tlZDogYm9vbGVhbik6IGJvb2xlYW4ge1xuICAgIHRoaXMuY3VycmVudFZhbFJlZiA9IHZhbDtcbiAgICB0aGlzLmN1cnJlbnRSZWFkb3V0LnRleHRDb250ZW50ID0gZm9ybWF0RGVjaW1hbCh2YWwpO1xuICAgIGNvbnN0IGFubmV4ZWROZXdaZXJvID0gdGhpcy5yZW5kZXJQbGFjZWhvbGRlclplcm9zKHZhbCwgdHJ1ZSk7XG4gICAgdGhpcy5wb3NpdGlvbkRpZ2l0VGlsZXModmFsLCB0cnVlKTtcbiAgICB0aGlzLnVwZGF0ZVRocnVzdGVyQnV0dG9ucyh2YWwsIGxvY2tlZCk7XG5cbiAgICBmb3IgKGNvbnN0IHRpbGUgb2YgdGhpcy5kaWdpdFRpbGVzKSB7XG4gICAgICB0aWxlLmNsYXNzTGlzdC50b2dnbGUoJ2RvY2tlZC1nbG93JywgbG9ja2VkKTtcbiAgICB9XG5cbiAgICByZXR1cm4gYW5uZXhlZE5ld1plcm87XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBsYWNlaG9sZGVyWmVyb3ModmFsOiBEZWNpbWFsVmFsdWUsIGFuaW1hdGVOZXc6IGJvb2xlYW4pOiBib29sZWFuIHtcbiAgICBjb25zdCBjZWxscyA9IGdldENvbHVtbkNlbGxzKHZhbCk7XG4gICAgY29uc3QgbmV4dFplcm9zID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgbGV0IGFubmV4ZWROZXcgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3QgY2VsbCBvZiBjZWxscykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdEVsZW1lbnRzLmdldChjZWxsLnBvd2VyKTtcbiAgICAgIGlmICghc2xvdCkgY29udGludWU7XG5cbiAgICAgIGlmIChjZWxsLmtpbmQgPT09ICd6ZXJvJykge1xuICAgICAgICBuZXh0WmVyb3MuYWRkKGNlbGwucG93ZXIpO1xuICAgICAgICBzbG90LmNsYXNzTGlzdC5hZGQoJ2hhcy16ZXJvJyk7XG4gICAgICAgIGNvbnN0IHdhc1plcm8gPSB0aGlzLnByZXZaZXJvUG93ZXJzLmhhcyhjZWxsLnBvd2VyKTtcbiAgICAgICAgaWYgKCF3YXNaZXJvKSB7XG4gICAgICAgICAgc2xvdC5pbm5lckhUTUwgPSAnPHNwYW4gY2xhc3M9XCJwbGFjZWhvbGRlci16ZXJvXCI+MDwvc3Bhbj4nO1xuICAgICAgICAgIGlmIChhbmltYXRlTmV3KSBhbm5leGVkTmV3ID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2xvdC5jbGFzc0xpc3QucmVtb3ZlKCdoYXMtemVybycpO1xuICAgICAgICBzbG90LmlubmVySFRNTCA9ICcnO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucHJldlplcm9Qb3dlcnMgPSBuZXh0WmVyb3M7XG4gICAgcmV0dXJuIGFubmV4ZWROZXc7XG4gIH1cblxuICBwcml2YXRlIHBvc2l0aW9uRGlnaXRUaWxlcyh2YWw6IERlY2ltYWxWYWx1ZSwgYW5pbWF0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGxheWVyUmVjdCA9IHRoaXMudGlsZXNMYXllci5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAobGF5ZXJSZWN0LndpZHRoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBjZWxscyA9IGdldENvbHVtbkNlbGxzKHZhbCk7XG4gICAgZm9yIChjb25zdCBjZWxsIG9mIGNlbGxzKSB7XG4gICAgICBpZiAoY2VsbC5raW5kICE9PSAnZGlnaXQnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmRpZ2l0VGlsZXNbY2VsbC5kaWdpdEluZGV4XTtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RFbGVtZW50cy5nZXQoY2VsbC5wb3dlcik7XG4gICAgICBpZiAoIXRpbGUgfHwgIXNsb3QpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBzbG90UmVjdCA9IHNsb3QuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCB4ID0gc2xvdFJlY3QubGVmdCAtIGxheWVyUmVjdC5sZWZ0O1xuICAgICAgY29uc3QgeSA9IHNsb3RSZWN0LnRvcCAtIGxheWVyUmVjdC50b3A7XG5cbiAgICAgIGlmICghYW5pbWF0ZSkge1xuICAgICAgICB0aWxlLnN0eWxlLnRyYW5zaXRpb24gPSAnbm9uZSc7XG4gICAgICB9XG4gICAgICB0aWxlLnN0eWxlLndpZHRoID0gYCR7c2xvdFJlY3Qud2lkdGh9cHhgO1xuICAgICAgdGlsZS5zdHlsZS5oZWlnaHQgPSBgJHtzbG90UmVjdC5oZWlnaHR9cHhgO1xuICAgICAgdGlsZS5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlM2QoJHt4fXB4LCAke3l9cHgsIDApYDtcblxuICAgICAgaWYgKCFhbmltYXRlKSB7XG4gICAgICAgIC8vIEZvcmNlIHJlZmxvdyBzbyBzdWJzZXF1ZW50IG1vdmVzIGFuaW1hdGUgY2xlYW5seVxuICAgICAgICB2b2lkIHRpbGUub2Zmc2V0V2lkdGg7XG4gICAgICAgIHRpbGUuc3R5bGUudHJhbnNpdGlvbiA9ICcnO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZVRocnVzdGVyQnV0dG9ucyh2YWw6IERlY2ltYWxWYWx1ZSwgbG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50aHJ1c3RlckJ1dHRvbnMpIHtcbiAgICAgIGNvbnN0IGRlbHRhID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnNoaWZ0KTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGxvY2tlZCB8fCAhY2FuU2hpZnQodmFsLCBkZWx0YSk7XG4gICAgfVxuICB9XG5cbiAgc2V0U3RhdHVzKHRleHQ6IHN0cmluZywgbW9kZTogJ25vcm1hbCcgfCAnb3ZlcnNob290JyB8ICdkb2NrZWQnKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ292ZXJzaG9vdCcsICdkb2NrZWQnKTtcbiAgICB0aGlzLnBsYWNlQ29uc29sZS5jbGFzc0xpc3QucmVtb3ZlKCdmbGFzaC1vdmVyc2hvb3QnLCAnZmxhc2gtZG9ja2VkJyk7XG5cbiAgICBpZiAobW9kZSA9PT0gJ292ZXJzaG9vdCcpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC5hZGQoJ292ZXJzaG9vdCcpO1xuICAgICAgdGhpcy5wbGFjZUNvbnNvbGUuY2xhc3NMaXN0LmFkZCgnZmxhc2gtb3ZlcnNob290Jyk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnZG9ja2VkJykge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LmFkZCgnZG9ja2VkJyk7XG4gICAgICB0aGlzLnBsYWNlQ29uc29sZS5jbGFzc0xpc3QuYWRkKCdmbGFzaC1kb2NrZWQnKTtcbiAgICB9XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMucmVzaXplT2JzZXJ2ZXIuZGlzY29ubmVjdCgpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVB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LE9BQU07QUFDWixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBMkI7QUFDN0IsaUJBQU9BLEtBQUksWUFBWTtBQUFBLFFBQ3pCO0FBQUEsUUFDQSxJQUFJLFNBQXVCO0FBQ3pCLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFdBQVcsSUFBSSxHQUFHLENBQUM7QUFDdkQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixZQUFBQSxLQUFJLEtBQUssRUFBRTtBQUNYLFlBQUFBLEtBQUksZUFBZSxRQUFRLEVBQUU7QUFBQSxVQUMvQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQWM7QUFDWixVQUFBQSxLQUFJLFNBQVM7QUFDYixVQUFBQSxLQUFJLGVBQWUsVUFBVSxJQUFJO0FBQUEsUUFDbkM7QUFBQSxRQUNBLFNBQWU7QUFDYixVQUFBQSxLQUFJLFNBQVM7QUFDYixVQUFBQSxLQUFJLGVBQWUsVUFBVSxLQUFLO0FBQUEsUUFDcEM7QUFBQSxRQUNBLGFBQWEsWUFBNkI7QUFDeEMsaUJBQU9BLEtBQUksYUFBYSxVQUFVO0FBQUEsUUFDcEM7QUFBQSxRQUNBLFlBQWtCO0FBQ2hCLFVBQUFBLEtBQUksVUFBVTtBQUFBLFFBQ2hCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxNQUFNLElBQUksc0JBQXNCO0FBQ3RDLE9BQUssSUFBSSxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciIsICJhcHAiXQp9Cg==
