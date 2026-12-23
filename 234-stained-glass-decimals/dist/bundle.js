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

  // ../tmp/pf-build-phaser-shim-oRKOpe/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-oRKOpe/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/commissions.ts
  var GLASS_COLORS = [
    {
      id: "ruby",
      name: "Ruby Red",
      shortName: "Ruby",
      hex: 14231115,
      cssTop: "#ff5277",
      cssBottom: "#9e1131",
      glowHex: 16739211
    },
    {
      id: "sapphire",
      name: "Sapphire Blue",
      shortName: "Sapphire",
      hex: 1997030,
      cssTop: "#4da6ff",
      cssBottom: "#10469e",
      glowHex: 7258367
    },
    {
      id: "emerald",
      name: "Emerald Green",
      shortName: "Emerald",
      hex: 1681512,
      cssTop: "#45db96",
      cssBottom: "#0d6e43",
      glowHex: 7074482
    },
    {
      id: "amethyst",
      name: "Amethyst Violet",
      shortName: "Amethyst",
      hex: 9388e3,
      cssTop: "#bc78ff",
      cssBottom: "#5a1ea3",
      glowHex: 13737727
    },
    {
      id: "amber",
      name: "Amber Gold",
      shortName: "Amber",
      hex: 15246366,
      cssTop: "#ffd15c",
      cssBottom: "#ad6d0b",
      glowHex: 16769154
    },
    {
      id: "turquoise",
      name: "Turquoise Teal",
      shortName: "Teal",
      hex: 1358008,
      cssTop: "#52eded",
      cssBottom: "#0c757d",
      glowHex: 8454143
    },
    // Rare glass tiles gifted by grateful townsfolk!
    {
      id: "rose_quartz",
      name: "Rose Quartz",
      shortName: "Rose",
      hex: 15885224,
      cssTop: "#ff9ece",
      cssBottom: "#b83276",
      glowHex: 16759004,
      rare: true
    },
    {
      id: "celestial_opal",
      name: "Celestial Opal",
      shortName: "Opal",
      hex: 7391231,
      cssTop: "#c2ecff",
      cssBottom: "#4385d6",
      glowHex: 14415103,
      rare: true
    },
    {
      id: "solar_citrine",
      name: "Solar Citrine",
      shortName: "Citrine",
      hex: 16110631,
      cssTop: "#fff380",
      cssBottom: "#c2920c",
      glowHex: 16775334,
      rare: true
    }
  ];
  function getColorById(id) {
    return GLASS_COLORS.find((c) => c.id === id) ?? GLASS_COLORS[0];
  }
  var CURATED_COMMISSIONS = [
    {
      id: 1,
      tier: "Apprentice",
      patron: "Village Baker",
      note: "Paint three tenths of warm morning light.",
      terms: [{ kind: "decimal", text: "0.3" }],
      targetHundredths: 30
    },
    {
      id: 2,
      tier: "Apprentice",
      patron: "Bell Tower Keeper",
      note: "Six tenths across the tall bell window.",
      terms: [{ kind: "fraction", num: 6, den: 10 }],
      targetHundredths: 60,
      giftColorId: "rose_quartz",
      giftMessage: "The townsfolk gifted you Rare Rose Quartz glass!"
    },
    {
      id: 3,
      tier: "Apprentice",
      patron: "Herb Gardener",
      note: "Twenty-five hundredths of jewel glass.",
      terms: [{ kind: "decimal", text: "0.25" }],
      targetHundredths: 25
    },
    {
      id: 4,
      tier: "Apprentice",
      patron: "Cathedral Librarian",
      note: "Forty-eight hundredths for the quiet alcove.",
      terms: [{ kind: "fraction", num: 48, den: 100 }],
      targetHundredths: 48
    },
    {
      id: 5,
      tier: "Journeyman",
      patron: "Clockmaker",
      note: "Mind the zero! Eight hundredths of gleaming glass.",
      terms: [{ kind: "decimal", text: "0.08" }],
      targetHundredths: 8,
      giftColorId: "celestial_opal",
      giftMessage: "The Clockmaker gifted you Rare Celestial Opal glass!"
    },
    {
      id: 6,
      tier: "Journeyman",
      patron: "Flower Merchant",
      note: "Combine 3 tenths and 5 hundredths.",
      terms: [
        { kind: "fraction", num: 3, den: 10 },
        { kind: "fraction", num: 5, den: 100 }
      ],
      targetHundredths: 35
    },
    {
      id: 7,
      tier: "Journeyman",
      patron: "Choir Director",
      note: "Seven tenths glowing above the choir loft.",
      terms: [{ kind: "decimal", text: "0.7" }],
      targetHundredths: 70
    },
    {
      id: 8,
      tier: "Journeyman",
      patron: "Town Cartographer",
      note: "Convert tenths to hundredths and combine!",
      terms: [
        { kind: "fraction", num: 3, den: 10 },
        { kind: "fraction", num: 45, den: 100 }
      ],
      targetHundredths: 75,
      giftColorId: "solar_citrine",
      giftMessage: "The Cartographer gifted you Rare Solar Citrine glass!"
    },
    {
      id: 9,
      tier: "Journeyman",
      patron: "Apothecary",
      note: "Just nine hundredths for the lantern niche.",
      terms: [{ kind: "fraction", num: 9, den: 100 }],
      targetHundredths: 9
    },
    {
      id: 10,
      tier: "Artisan",
      patron: "Master Weaver",
      note: "Combine 2 tenths and 34 hundredths.",
      terms: [
        { kind: "fraction", num: 2, den: 10 },
        { kind: "fraction", num: 34, den: 100 }
      ],
      targetHundredths: 54
    },
    {
      id: 11,
      tier: "Artisan",
      patron: "Stone Mason",
      note: "Sixty-four hundredths in your favorite hues.",
      terms: [{ kind: "decimal", text: "0.64" }],
      targetHundredths: 64
    },
    {
      id: 12,
      tier: "Artisan",
      patron: "Guild Treasurer",
      note: "Add 5 tenths and 32 hundredths together.",
      terms: [
        { kind: "fraction", num: 5, den: 10 },
        { kind: "fraction", num: 32, den: 100 }
      ],
      targetHundredths: 82
    },
    {
      id: 13,
      tier: "Master",
      patron: "Royal Astronomer",
      note: "Four tenths plus fifty hundredths.",
      terms: [
        { kind: "fraction", num: 4, den: 10 },
        { kind: "fraction", num: 50, den: 100 }
      ],
      targetHundredths: 90
    },
    {
      id: 14,
      tier: "Master",
      patron: "Abbey Scribe",
      note: "One tenth plus seven hundredths.",
      terms: [
        { kind: "fraction", num: 1, den: 10 },
        { kind: "fraction", num: 7, den: 100 }
      ],
      targetHundredths: 17
    },
    {
      id: 15,
      tier: "Master",
      patron: "Cathedral Mayor",
      note: "Grand window finale: 6 tenths + 38 hundredths!",
      terms: [
        { kind: "fraction", num: 6, den: 10 },
        { kind: "fraction", num: 38, den: 100 }
      ],
      targetHundredths: 98
    }
  ];
  var ENDLESS_PATRONS = [
    "Village Baker",
    "Cathedral Librarian",
    "Royal Astronomer",
    "Master Weaver",
    "Flower Merchant",
    "Town Cartographer",
    "Clockmaker",
    "Choir Director"
  ];
  function getCommission(index) {
    if (index < CURATED_COMMISSIONS.length) {
      return CURATED_COMMISSIONS[index];
    }
    const seed = (index + 1) * 2654435761;
    const patron = ENDLESS_PATRONS[index % ENDLESS_PATRONS.length];
    const mode = index % 3;
    if (mode === 0) {
      const tenths = 1 + (seed >>> 4) % 6;
      const hundredths = 5 + (seed >>> 12) % Math.min(35, 99 - tenths * 10);
      const target2 = tenths * 10 + hundredths;
      return {
        id: index + 1,
        tier: "Grand Master",
        patron,
        note: "Combine tenths and hundredths to restore this rose window.",
        terms: [
          { kind: "fraction", num: tenths, den: 10 },
          { kind: "fraction", num: hundredths, den: 100 }
        ],
        targetHundredths: target2
      };
    }
    if (mode === 1) {
      const target2 = 6 + (seed >>> 8) % 92;
      const dec = (target2 / 100).toFixed(target2 % 10 === 0 ? 1 : 2);
      return {
        id: index + 1,
        tier: "Grand Master",
        patron,
        note: "Match this exact decimal value in glowing glass.",
        terms: [{ kind: "decimal", text: dec }],
        targetHundredths: target2
      };
    }
    const target = 12 + (seed >>> 6) % 85;
    return {
      id: index + 1,
      tier: "Grand Master",
      patron,
      note: "Fill the exact hundredths fraction requested.",
      terms: [{ kind: "fraction", num: target, den: 100 }],
      targetHundredths: target
    };
  }
  function formatDecimal(hundredths) {
    return (hundredths / 100).toFixed(2);
  }
  function formatEquationSummary(commission) {
    const lhs = commission.terms.map((t) => t.kind === "decimal" ? t.text : `${t.num}/${t.den}`).join(" + ");
    const dec = formatDecimal(commission.targetHundredths);
    return `${lhs} = ${commission.targetHundredths}/100 = ${dec}`;
  }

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
  var WorkshopAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "stained_glass_decimals_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/cathedral_bgm.mp3",
        hundredth: "assets/audio/place_hundredth.wav",
        tenth: "assets/audio/place_tenth.wav",
        scrape: "assets/audio/scrape_erase.wav",
        crack: "assets/audio/glass_crack.wav",
        win: "assets/audio/sunlight_win.wav",
        gift: "assets/audio/gift_unlock.wav",
        click: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playHundredth() {
      this.audio.playSfx("hundredth", { volume: 0.65, jitter: 0.08, minGapMs: 40 });
    }
    playTenth() {
      this.audio.playSfx("tenth", { volume: 0.75, jitter: 0.05, minGapMs: 60 });
    }
    playScrape() {
      this.audio.playSfx("scrape", { volume: 0.55, jitter: 0.08, minGapMs: 50 });
    }
    playCrack() {
      this.audio.playSfx("crack", { volume: 0.8 });
    }
    playWin() {
      this.audio.playSfx("win", { volume: 0.85 });
    }
    playGift() {
      this.audio.playSfx("gift", { volume: 0.85 });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.5, jitter: 0.04, minGapMs: 30 });
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/storage.ts
  var SAVE_KEY = "stained_glass_decimals_save_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    commissionIndex: 0,
    completedCount: 0,
    score: 0,
    streak: 0,
    unlockedRareIds: [],
    guideEnabled: true
  };
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_PROGRESS, unlockedRareIds: [] };
    }
    return {
      schemaVersion: 1,
      commissionIndex: Number.isFinite(raw.commissionIndex) && raw.commissionIndex >= 0 ? Math.floor(raw.commissionIndex) : 0,
      completedCount: Number.isFinite(raw.completedCount) && raw.completedCount >= 0 ? Math.floor(raw.completedCount) : 0,
      score: Number.isFinite(raw.score) && raw.score >= 0 ? Math.floor(raw.score) : 0,
      streak: Number.isFinite(raw.streak) && raw.streak >= 0 ? Math.floor(raw.streak) : 0,
      unlockedRareIds: Array.isArray(raw.unlockedRareIds) ? raw.unlockedRareIds.filter((id) => typeof id === "string") : [],
      guideEnabled: typeof raw.guideEnabled === "boolean" ? raw.guideEnabled : true
    };
  }
  async function saveProgress(progress) {
    await saveState(SAVE_KEY, progress);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
      intervalMs: 12e3
    });
  }

  // src/scenes/MosaicScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var GRID_SIZE = 10;
  var MosaicScene = class extends import_phaser.default.Scene {
    callbacks;
    /** 10x10 grid storing color ID or null (row-major: grid[row][col]) */
    grid = [];
    brushMode = "tenth";
    selectedColorId = "ruby";
    interactiveEnabled = false;
    isTitleShowcase = true;
    // Layout geometry in canvas pixels
    boardX = 0;
    boardY = 0;
    boardSize = 400;
    cellSize = 40;
    // Display objects
    bgImage;
    frameGfx;
    paneGfx;
    glassOverlay;
    leadGfx;
    hoverGfx;
    fxGfx;
    sunbeamGfx;
    colLabels = [];
    // Interaction state
    hoverCol = -1;
    hoverRow = -1;
    isPointerDown = false;
    dragAction = "paint";
    lastDraggedKey = "";
    // Visual effect state
    elapsed = 0;
    popFlashes = [];
    sparkles = [];
    warningActive = false;
    warningTimer = 0;
    warningPaneKeys = /* @__PURE__ */ new Set();
    crackSegments = [];
    crackAlpha = 0;
    sunlightActive = false;
    sunlightIntensity = 0;
    // Bound resize handler reference for clean teardown
    handleResizeBound = () => this.relayout();
    constructor() {
      super({ key: "MosaicScene" });
    }
    init(data) {
      if (data?.callbacks) {
        this.callbacks = data.callbacks;
      }
      this.grid = Array.from(
        { length: GRID_SIZE },
        () => Array(GRID_SIZE).fill(null)
      );
      this.hoverCol = -1;
      this.hoverRow = -1;
      this.isPointerDown = false;
      this.warningActive = false;
      this.warningTimer = 0;
      this.warningPaneKeys.clear();
      this.crackSegments = [];
      this.crackAlpha = 0;
      this.sunlightActive = false;
      this.sunlightIntensity = 0;
      this.popFlashes = [];
      this.sparkles = [];
      this.interactiveEnabled = false;
      this.isTitleShowcase = true;
    }
    preload() {
      this.load.image("cathedral_bg", "assets/backgrounds/cathedral_workshop.png");
      this.load.image("glass_tex", "assets/backgrounds/glass_texture.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "cathedral_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.frameGfx = this.add.graphics().setDepth(2);
      this.paneGfx = this.add.graphics().setDepth(4);
      this.glassOverlay = this.add.tileSprite(0, 0, 400, 400, "glass_tex").setOrigin(0, 0).setAlpha(0.09).setBlendMode(import_phaser.default.BlendModes.NORMAL).setDepth(5);
      this.leadGfx = this.add.graphics().setDepth(6);
      this.hoverGfx = this.add.graphics().setDepth(7);
      this.fxGfx = this.add.graphics().setDepth(8);
      this.sunbeamGfx = this.add.graphics().setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(9);
      this.colLabels = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const labelText = c === 9 ? "1.0" : `0.${c + 1}`;
        const txt = this.add.text(0, 0, labelText, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#e9cc84",
          stroke: "#0c0d11",
          strokeThickness: 3
        }).setOrigin(0.5, 1).setDepth(7);
        this.colLabels.push(txt);
      }
      this.seedTitleShowcasePattern();
      this.input.mouse?.disableContextMenu();
      this.input.on("pointermove", (p) => this.onPointerMove(p));
      this.input.on("pointerdown", (p) => this.onPointerDown(p));
      this.input.on("pointerup", () => this.onPointerUp());
      this.input.on("gameout", () => {
        this.hoverCol = -1;
        this.hoverRow = -1;
        this.isPointerDown = false;
      });
      this.scale.on("resize", this.handleResizeBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResizeBound);
      });
      this.relayout();
      this.time.delayedCall(60, () => this.relayout());
      this.callbacks?.onReady();
    }
    seedTitleShowcasePattern() {
      const palette = ["ruby", "amber", "sapphire", "emerald", "amethyst", "turquoise"];
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const dx = Math.abs(c - 4.5);
          const dy = Math.abs(r - 4.5);
          const dist = dx + dy;
          if (dist <= 6.2) {
            const idx = Math.floor(dist) % palette.length;
            this.grid[r][c] = palette[idx];
          } else {
            this.grid[r][c] = null;
          }
        }
      }
    }
    startGameplay() {
      this.isTitleShowcase = false;
      this.interactiveEnabled = true;
      this.clearBoard(true);
      this.relayout();
    }
    setInteractive(enabled) {
      this.interactiveEnabled = enabled;
      if (!enabled) {
        this.isPointerDown = false;
        this.hoverCol = -1;
        this.hoverRow = -1;
      }
    }
    setBrushMode(mode) {
      this.brushMode = mode;
    }
    setSelectedColor(colorId) {
      this.selectedColorId = colorId;
    }
    getPaintedCount() {
      let count = 0;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (this.grid[r][c] !== null) count++;
        }
      }
      return count;
    }
    clearBoard(silent = false) {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          this.grid[r][c] = null;
        }
      }
      this.clearFeedbackEffects();
      this.redrawPanes();
      if (!silent) {
        this.callbacks?.onScrape();
      }
      this.callbacks?.onGridChanged(0);
    }
    clearFeedbackEffects() {
      this.warningActive = false;
      this.warningTimer = 0;
      this.warningPaneKeys.clear();
      this.crackSegments = [];
      this.crackAlpha = 0;
      this.sunlightActive = false;
      this.sunlightIntensity = 0;
    }
    paintColumnDirect(col) {
      if (col < 0 || col >= GRID_SIZE) return;
      this.clearWarningOnly();
      const colorId = this.brushMode === "scrape" ? null : this.selectedColorId;
      for (let r = 0; r < GRID_SIZE; r++) {
        this.grid[r][col] = colorId;
        if (colorId) {
          this.addPopFlash(col, r, getColorById(colorId).glowHex);
        }
      }
      if (colorId) {
        this.callbacks?.onPaintTenth();
      } else {
        this.callbacks?.onScrape();
      }
      this.redrawPanes();
      this.callbacks?.onGridChanged(this.getPaintedCount());
    }
    paintCellDirect(col, row) {
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return;
      this.clearWarningOnly();
      const colorId = this.brushMode === "scrape" ? null : this.selectedColorId;
      this.grid[row][col] = colorId;
      if (colorId) {
        this.addPopFlash(col, row, getColorById(colorId).glowHex);
        this.callbacks?.onPaintHundredth();
      } else {
        this.callbacks?.onScrape();
      }
      this.redrawPanes();
      this.callbacks?.onGridChanged(this.getPaintedCount());
    }
    clearWarningOnly() {
      this.warningActive = false;
      this.warningPaneKeys.clear();
    }
    /** Called when the player submits a wrong total: soft crack lines + amber warning pulse */
    triggerCrackWarning(targetHundredths) {
      const paintedCoords = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        for (let r = 0; r < GRID_SIZE; r++) {
          if (this.grid[r][c] !== null) {
            paintedCoords.push({ c, r });
          }
        }
      }
      this.warningActive = true;
      this.warningTimer = 0;
      this.warningPaneKeys.clear();
      if (paintedCoords.length > targetHundredths) {
        const excess = paintedCoords.slice(targetHundredths);
        for (const p of excess) {
          this.warningPaneKeys.add(`${p.c},${p.r}`);
        }
      } else if (paintedCoords.length > 0) {
        for (const p of paintedCoords) {
          this.warningPaneKeys.add(`${p.c},${p.r}`);
        }
      } else {
        for (let r = 0; r < GRID_SIZE; r++) {
          this.warningPaneKeys.add(`0,${r}`);
        }
      }
      this.crackSegments = [];
      this.crackAlpha = 0.92;
      const cx = this.boardX + this.boardSize * 0.5;
      const cy = this.boardY + this.boardSize * 0.5;
      const branches = 5;
      for (let b = 0; b < branches; b++) {
        let angle = b / branches * Math.PI * 2 + 0.35;
        let px = cx + Math.cos(angle) * (this.boardSize * 0.04);
        let py = cy + Math.sin(angle) * (this.boardSize * 0.04);
        const steps = 4;
        for (let s = 0; s < steps; s++) {
          angle += (s % 2 === 0 ? 1 : -1) * 0.32;
          const len = this.boardSize * (0.08 + s * 0.025);
          const nx = px + Math.cos(angle) * len;
          const ny = py + Math.sin(angle) * len;
          this.crackSegments.push({ x1: px, y1: py, x2: nx, y2: ny });
          px = nx;
          py = ny;
        }
      }
    }
    /** Called when the painted area matches the exact decimal/fraction commission */
    triggerSunlightReveal() {
      this.clearWarningOnly();
      this.crackAlpha = 0;
      this.sunlightActive = true;
      this.sunlightIntensity = 0.05;
      for (let i = 0; i < 42; i++) {
        this.spawnSparkle(true);
      }
    }
    spawnSparkle(burst = false) {
      const x = this.boardX + Math.random() * this.boardSize;
      const y = this.boardY + Math.random() * this.boardSize;
      const colors = [16774338, 16769154, 16777215, 10089215, 16757721];
      this.sparkles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * (burst ? 48 : 16),
        vy: -14 - Math.random() * (burst ? 46 : 22),
        size: 2 + Math.random() * (burst ? 4.5 : 3),
        alpha: 0.95,
        life: 0,
        maxLife: 0.75 + Math.random() * 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    addPopFlash(col, row, color) {
      this.popFlashes.push({ col, row, t: 0, color });
    }
    relayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (w <= 0 || h <= 0) return;
      if (this.bgImage) {
        this.bgImage.setPosition(w * 0.5, h * 0.5);
        const texW = this.bgImage.width || 2048;
        const texH = this.bgImage.height || 1024;
        const bgScale = Math.max(w / texW, h / texH);
        this.bgImage.setScale(bgScale);
      }
      const slotEl = document.getElementById("window-slot");
      let slotLeft = 280;
      let slotTop = 64;
      let slotW = Math.max(200, w - 540);
      let slotH = Math.max(200, h - 80);
      if (slotEl) {
        const rect = slotEl.getBoundingClientRect();
        if (rect.width > 80 && rect.height > 80) {
          slotLeft = rect.left;
          slotTop = rect.top;
          slotW = rect.width;
          slotH = rect.height;
        }
      }
      const labelPadTop = 30;
      const framePad = 18;
      const availW = Math.max(160, slotW - framePad * 2);
      const availH = Math.max(160, slotH - framePad * 2 - labelPadTop);
      const rawSize = Math.min(availW, availH, 540);
      this.cellSize = Math.max(16, Math.floor(rawSize / GRID_SIZE));
      this.boardSize = this.cellSize * GRID_SIZE;
      this.boardX = Math.round(slotLeft + (slotW - this.boardSize) * 0.5);
      this.boardY = Math.round(slotTop + labelPadTop + (slotH - labelPadTop - this.boardSize) * 0.5);
      if (this.glassOverlay) {
        this.glassOverlay.setPosition(this.boardX, this.boardY);
        this.glassOverlay.setSize(this.boardSize, this.boardSize);
        this.glassOverlay.setTileScale(0.42, 0.42);
      }
      const labelFontPx = this.cellSize < 28 ? 10 : 12;
      for (let c = 0; c < GRID_SIZE; c++) {
        const txt = this.colLabels[c];
        if (txt) {
          txt.setFontSize(labelFontPx);
          txt.setPosition(
            this.boardX + c * this.cellSize + this.cellSize * 0.5,
            this.boardY - 17
          );
        }
      }
      this.drawStoneFrame();
      this.redrawPanes();
      this.drawLeadGrid();
    }
    drawStoneFrame() {
      if (!this.frameGfx) return;
      const g = this.frameGfx;
      g.clear();
      const pad = 14;
      const fx = this.boardX - pad;
      const fy = this.boardY - pad;
      const fw = this.boardSize + pad * 2;
      const fh = this.boardSize + pad * 2;
      g.fillStyle(328712, 0.72);
      g.fillRoundedRect(fx - 6, fy - 4, fw + 12, fh + 14, 14);
      g.fillStyle(2367275, 0.96);
      g.fillRoundedRect(fx, fy, fw, fh, 10);
      g.lineStyle(2.5, 13936723, 0.85);
      g.strokeRoundedRect(fx + 2, fy + 2, fw - 4, fh - 4, 8);
      const corners = [
        [fx + 7, fy + 7],
        [fx + fw - 7, fy + 7],
        [fx + 7, fy + fh - 7],
        [fx + fw - 7, fy + fh - 7]
      ];
      for (const [cx, cy] of corners) {
        g.fillStyle(15780206, 0.95);
        g.fillCircle(cx, cy, 3);
        g.lineStyle(1, 789777, 0.9);
        g.strokeCircle(cx, cy, 3);
      }
      g.fillStyle(789778, 1);
      g.fillRect(this.boardX - 2, this.boardY - 2, this.boardSize + 4, this.boardSize + 4);
    }
    redrawPanes() {
      if (!this.paneGfx) return;
      const g = this.paneGfx;
      g.clear();
      const cs = this.cellSize;
      const sunBoost = this.sunlightActive ? 0.25 * this.sunlightIntensity : 0;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const px = this.boardX + c * cs;
          const py = this.boardY + r * cs;
          const colorId = this.grid[r][c];
          if (colorId === null) {
            const checkerTint = (r + c) % 2 === 0 ? 1777196 : 1514022;
            g.fillStyle(checkerTint, 0.94);
            g.fillRect(px + 1, py + 1, cs - 2, cs - 2);
            g.fillStyle(16777215, 0.04);
            g.fillRect(px + 2, py + 2, cs - 4, Math.max(2, cs * 0.22));
          } else {
            const gc = getColorById(colorId);
            g.fillStyle(gc.hex, 0.96);
            g.fillRect(px + 1, py + 1, cs - 2, cs - 2);
            const inset = Math.max(3, Math.floor(cs * 0.14));
            g.fillStyle(gc.glowHex, 0.38 + sunBoost);
            g.fillRect(px + inset, py + inset, cs - inset * 2, cs - inset * 2);
            g.fillStyle(16777215, 0.22 + sunBoost * 0.6);
            g.fillTriangle(
              px + 2,
              py + 2,
              px + cs * 0.65,
              py + 2,
              px + 2,
              py + cs * 0.55
            );
            g.fillStyle(526093, 0.24);
            g.fillRect(px + 2, py + cs - Math.max(3, cs * 0.14), cs - 4, Math.max(2, cs * 0.12));
          }
        }
      }
    }
    drawLeadGrid() {
      if (!this.leadGfx) return;
      const g = this.leadGfx;
      g.clear();
      const bx = this.boardX;
      const by = this.boardY;
      const bs = this.boardSize;
      const cs = this.cellSize;
      g.lineStyle(2, 658191, 0.98);
      for (let r = 0; r <= GRID_SIZE; r++) {
        const y = by + r * cs;
        g.lineBetween(bx, y, bx + bs, y);
      }
      for (let c = 0; c <= GRID_SIZE; c++) {
        const x = bx + c * cs;
        const isOuter = c === 0 || c === GRID_SIZE;
        g.lineStyle(isOuter ? 4 : 3, 658191, 1);
        g.lineBetween(x, by, x, by + bs);
      }
      g.lineStyle(4, 526604, 1);
      g.strokeRect(bx, by, bs, bs);
    }
    pointerToCell(p) {
      const col = Math.floor((p.x - this.boardX) / this.cellSize);
      const row = Math.floor((p.y - this.boardY) / this.cellSize);
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) {
        return null;
      }
      return { col, row };
    }
    onPointerMove(p) {
      if (!this.interactiveEnabled) return;
      const cell = this.pointerToCell(p);
      if (!cell) {
        this.hoverCol = -1;
        this.hoverRow = -1;
        return;
      }
      this.hoverCol = cell.col;
      this.hoverRow = cell.row;
      if (this.isPointerDown) {
        this.applyBrushAt(cell.col, cell.row, true);
      }
    }
    onPointerDown(p) {
      if (!this.interactiveEnabled) return;
      const cell = this.pointerToCell(p);
      if (!cell) return;
      this.hoverCol = cell.col;
      this.hoverRow = cell.row;
      this.isPointerDown = true;
      this.lastDraggedKey = "";
      const forceErase = p.rightButtonDown() || this.brushMode === "scrape";
      if (forceErase) {
        this.dragAction = "erase";
      } else if (this.brushMode === "tenth") {
        let allSame = true;
        for (let r = 0; r < GRID_SIZE; r++) {
          if (this.grid[r][cell.col] !== this.selectedColorId) {
            allSame = false;
            break;
          }
        }
        this.dragAction = allSame ? "erase" : "paint";
      } else {
        this.dragAction = this.grid[cell.row][cell.col] === this.selectedColorId ? "erase" : "paint";
      }
      this.applyBrushAt(cell.col, cell.row, false);
    }
    onPointerUp() {
      this.isPointerDown = false;
      this.lastDraggedKey = "";
    }
    applyBrushAt(col, row, isDrag) {
      const effectiveMode = this.dragAction === "erase" && this.brushMode !== "tenth" ? "scrape" : this.brushMode;
      if (effectiveMode === "tenth") {
        const key2 = `col:${col}`;
        if (isDrag && this.lastDraggedKey === key2) return;
        this.lastDraggedKey = key2;
        this.clearWarningOnly();
        const targetColor2 = this.dragAction === "erase" ? null : this.selectedColorId;
        let changed = false;
        for (let r = 0; r < GRID_SIZE; r++) {
          if (this.grid[r][col] !== targetColor2) {
            this.grid[r][col] = targetColor2;
            changed = true;
            if (targetColor2) {
              this.addPopFlash(col, r, getColorById(targetColor2).glowHex);
            }
          }
        }
        if (changed) {
          if (targetColor2) {
            this.callbacks?.onPaintTenth();
          } else {
            this.callbacks?.onScrape();
          }
          this.redrawPanes();
          this.callbacks?.onGridChanged(this.getPaintedCount());
        }
        return;
      }
      const key = `${col},${row}`;
      if (isDrag && this.lastDraggedKey === key) return;
      this.lastDraggedKey = key;
      const targetColor = this.dragAction === "erase" ? null : this.selectedColorId;
      if (this.grid[row][col] !== targetColor) {
        this.clearWarningOnly();
        this.grid[row][col] = targetColor;
        if (targetColor) {
          this.addPopFlash(col, row, getColorById(targetColor).glowHex);
          this.callbacks?.onPaintHundredth();
        } else {
          this.callbacks?.onScrape();
        }
        this.redrawPanes();
        this.callbacks?.onGridChanged(this.getPaintedCount());
      }
    }
    stepSimulation(dtSec) {
      this.elapsed += dtSec;
      for (let i = this.popFlashes.length - 1; i >= 0; i--) {
        this.popFlashes[i].t += dtSec * 4.5;
        if (this.popFlashes[i].t >= 1) {
          this.popFlashes.splice(i, 1);
        }
      }
      if (this.warningActive) {
        this.warningTimer += dtSec;
      }
      if (this.crackAlpha > 0) {
        this.crackAlpha = Math.max(0, this.crackAlpha - dtSec * 0.55);
      }
      if (this.sunlightActive) {
        const prev = this.sunlightIntensity;
        this.sunlightIntensity = Math.min(1, this.sunlightIntensity + dtSec * 2.2);
        if (Math.abs(this.sunlightIntensity - prev) > 0.01) {
          this.redrawPanes();
        }
        if (Math.random() < dtSec * 18) {
          this.spawnSparkle(false);
        }
      } else if (this.isTitleShowcase && Math.random() < dtSec * 5) {
        this.spawnSparkle(false);
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += dtSec;
        s.x += s.vx * dtSec;
        s.y += s.vy * dtSec;
        s.alpha = Math.max(0, 1 - s.life / s.maxLife);
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
      this.renderHoverPreview();
      this.renderFxLayer();
      this.renderSunbeams();
    }
    update(_time, delta) {
      const dtSec = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dtSec);
    }
    renderHoverPreview() {
      if (!this.hoverGfx) return;
      const g = this.hoverGfx;
      g.clear();
      if (!this.interactiveEnabled || this.hoverCol < 0 || this.hoverRow < 0) {
        return;
      }
      const cs = this.cellSize;
      const activeColor = getColorById(this.selectedColorId);
      if (this.brushMode === "tenth") {
        const x = this.boardX + this.hoverCol * cs;
        g.fillStyle(activeColor.glowHex, 0.22);
        g.fillRect(x + 2, this.boardY + 2, cs - 4, this.boardSize - 4);
        g.lineStyle(2.5, 16770713, 0.92);
        g.strokeRect(x + 1.5, this.boardY + 1.5, cs - 3, this.boardSize - 3);
      } else if (this.brushMode === "hundredth") {
        const x = this.boardX + this.hoverCol * cs;
        const y = this.boardY + this.hoverRow * cs;
        g.fillStyle(activeColor.glowHex, 0.28);
        g.fillRect(x + 2, y + 2, cs - 4, cs - 4);
        g.lineStyle(2.5, 16770713, 0.95);
        g.strokeRect(x + 1.5, y + 1.5, cs - 3, cs - 3);
      } else {
        const x = this.boardX + this.hoverCol * cs;
        const y = this.boardY + this.hoverRow * cs;
        g.fillStyle(16777215, 0.14);
        g.fillRect(x + 2, y + 2, cs - 4, cs - 4);
        g.lineStyle(2, 15261648, 0.85);
        g.strokeRect(x + 2, y + 2, cs - 4, cs - 4);
      }
    }
    renderFxLayer() {
      if (!this.fxGfx) return;
      const g = this.fxGfx;
      g.clear();
      const cs = this.cellSize;
      for (const pf of this.popFlashes) {
        const alpha = (1 - pf.t) * 0.65;
        const px = this.boardX + pf.col * cs;
        const py = this.boardY + pf.row * cs;
        g.fillStyle(16777215, alpha);
        g.fillRect(px + 2, py + 2, cs - 4, cs - 4);
      }
      if (this.warningActive && this.warningPaneKeys.size > 0) {
        const pulse = 0.28 + 0.34 * (0.5 + 0.5 * Math.sin(this.warningTimer * 6.5));
        for (const key of this.warningPaneKeys) {
          const [cStr, rStr] = key.split(",");
          const c = Number(cStr);
          const r = Number(rStr);
          const px = this.boardX + c * cs;
          const py = this.boardY + r * cs;
          g.fillStyle(16757575, pulse);
          g.fillRect(px + 2, py + 2, cs - 4, cs - 4);
          g.lineStyle(2, 16765562, pulse + 0.2);
          g.strokeRect(px + 2, py + 2, cs - 4, cs - 4);
        }
      }
      if (this.crackAlpha > 0.01) {
        g.lineStyle(2, 16773332, this.crackAlpha);
        for (const seg of this.crackSegments) {
          g.lineBetween(seg.x1, seg.y1, seg.x2, seg.y2);
        }
      }
      for (const s of this.sparkles) {
        g.fillStyle(s.color, s.alpha);
        const r = s.size;
        g.fillTriangle(s.x, s.y - r, s.x + r * 0.55, s.y, s.x, s.y + r);
        g.fillTriangle(s.x, s.y - r, s.x - r * 0.55, s.y, s.x, s.y + r);
        g.fillTriangle(s.x - r, s.y, s.x, s.y - r * 0.55, s.x + r, s.y);
        g.fillTriangle(s.x - r, s.y, s.x, s.y + r * 0.55, s.x + r, s.y);
      }
    }
    renderSunbeams() {
      if (!this.sunbeamGfx) return;
      const g = this.sunbeamGfx;
      g.clear();
      if (!this.sunlightActive && !this.isTitleShowcase) return;
      const power = this.sunlightActive ? this.sunlightIntensity : 0.22 + 0.08 * Math.sin(this.elapsed * 1.4);
      const bx = this.boardX;
      const by = this.boardY;
      const bs = this.boardSize;
      const rayCount = 4;
      for (let i = 0; i < rayCount; i++) {
        const sway = Math.sin(this.elapsed * 0.9 + i * 1.4) * 14;
        const topX = bx + bs * (0.12 + i * 0.24) + sway;
        const rayW = bs * 0.14;
        const alpha = (0.14 + 0.06 * Math.sin(this.elapsed * 2 + i)) * power;
        g.fillStyle(16770979, alpha);
        g.fillPoints(
          [
            new import_phaser.default.Math.Vector2(topX, by - 30),
            new import_phaser.default.Math.Vector2(topX + rayW, by - 30),
            new import_phaser.default.Math.Vector2(topX + rayW + bs * 0.35, by + bs + 60),
            new import_phaser.default.Math.Vector2(topX + bs * 0.2, by + bs + 60)
          ],
          true
        );
      }
      if (this.sunlightActive) {
        g.lineStyle(6, 16770713, 0.45 * power);
        g.strokeRect(bx - 3, by - 3, bs + 6, bs + 6);
      }
    }
  };

  // src/ui.ts
  var WorkshopUI = class {
    handlers;
    titleOverlay = document.getElementById("title-overlay");
    startBtn = document.getElementById("start-btn");
    hudWindow = document.getElementById("hud-window");
    hudScore = document.getElementById("hud-score");
    hudGifts = document.getElementById("hud-gifts");
    hudTier = document.getElementById("hud-tier");
    muteBtn = document.getElementById("mute-btn");
    patronName = document.getElementById("patron-name");
    patronNote = document.getElementById("patron-note");
    orderMath = document.getElementById("order-math");
    guideToggle = document.getElementById("guide-toggle");
    readoutValues = document.getElementById("readout-values");
    readoutFrac = document.getElementById("readout-frac");
    readoutDec = document.getElementById("readout-dec");
    readoutBreakdown = document.getElementById("readout-breakdown");
    feedbackBox = document.getElementById("feedback-box");
    paletteGrid = document.getElementById("palette-grid");
    checkBtn = document.getElementById("check-btn");
    clearBtn = document.getElementById("clear-btn");
    winBanner = document.getElementById("win-banner");
    winTitle = document.getElementById("win-title");
    winSub = document.getElementById("win-sub");
    nextBtn = document.getElementById("next-commission-btn");
    toolButtons = [];
    swatchButtons = /* @__PURE__ */ new Map();
    guideEnabled = true;
    constructor(handlers) {
      this.handlers = handlers;
      this.buildPalette();
      this.bindEvents();
    }
    buildPalette() {
      this.paletteGrid.innerHTML = "";
      this.swatchButtons.clear();
      for (const color of GLASS_COLORS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "swatch-btn";
        btn.dataset.colorId = color.id;
        btn.title = color.rare ? `${color.name} (Rare Townsperson Gift)` : color.name;
        btn.style.background = `linear-gradient(160deg, ${color.cssTop}, ${color.cssBottom})`;
        btn.textContent = color.shortName;
        btn.addEventListener("click", () => {
          if (btn.classList.contains("locked")) return;
          this.handlers.onSelectColor(color.id);
        });
        this.paletteGrid.appendChild(btn);
        this.swatchButtons.set(color.id, btn);
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => this.handlers.onStart());
      this.checkBtn.addEventListener("click", () => this.handlers.onCheckWindow());
      this.clearBtn.addEventListener("click", () => this.handlers.onClearBoard());
      this.nextBtn.addEventListener("click", () => this.handlers.onNextCommission());
      this.muteBtn.addEventListener("click", () => this.handlers.onToggleMute());
      this.guideToggle.addEventListener("click", () => this.handlers.onToggleGuide());
      this.toolButtons = Array.from(
        document.querySelectorAll(".tool-btn[data-tool]")
      );
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.tool;
          if (mode) this.handlers.onSelectTool(mode);
        });
      }
    }
    setReadyToStart() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Enter Workshop";
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
      document.getElementById("ui-root")?.classList.remove("title-hidden");
    }
    setMuted(muted) {
      this.muteBtn.textContent = muted ? "Sound: OFF" : "Sound: ON";
    }
    setGuideEnabled(enabled) {
      this.guideEnabled = enabled;
      this.guideToggle.textContent = enabled ? "Guide: ON" : "Guide: OFF";
      this.readoutValues.style.visibility = enabled ? "visible" : "hidden";
      this.readoutBreakdown.style.visibility = enabled ? "visible" : "hidden";
    }
    setActiveTool(mode) {
      for (const btn of this.toolButtons) {
        btn.classList.toggle("active", btn.dataset.tool === mode);
      }
    }
    setPaletteState(selectedId, unlockedRareIds) {
      const unlockedSet = new Set(unlockedRareIds);
      for (const color of GLASS_COLORS) {
        const btn = this.swatchButtons.get(color.id);
        if (!btn) continue;
        const isLocked = Boolean(color.rare && !unlockedSet.has(color.id));
        btn.classList.toggle("locked", isLocked);
        btn.classList.toggle("selected", color.id === selectedId);
      }
      const totalRare = GLASS_COLORS.filter((c) => c.rare).length;
      this.hudGifts.textContent = `${unlockedRareIds.length} / ${totalRare}`;
    }
    setCommission(commission, commissionIndex, score) {
      const totalCurated = CURATED_COMMISSIONS.length;
      this.hudWindow.textContent = commissionIndex < totalCurated ? `${commissionIndex + 1} / ${totalCurated}` : `#${commissionIndex + 1}`;
      this.hudScore.textContent = String(score);
      this.hudTier.textContent = commission.tier;
      this.patronName.textContent = commission.patron;
      this.patronNote.textContent = commission.note;
      this.orderMath.innerHTML = "";
      commission.terms.forEach((term, idx) => {
        if (idx > 0) {
          const op = document.createElement("span");
          op.className = "math-op";
          op.textContent = "+";
          this.orderMath.appendChild(op);
        }
        if (term.kind === "decimal") {
          const span = document.createElement("span");
          span.textContent = term.text ?? "0.0";
          this.orderMath.appendChild(span);
        } else {
          const frac = document.createElement("span");
          frac.className = "frac";
          const num = document.createElement("span");
          num.className = "num";
          num.textContent = String(term.num ?? 0);
          const den = document.createElement("span");
          den.className = "den";
          den.textContent = String(term.den ?? 100);
          frac.appendChild(num);
          frac.appendChild(den);
          this.orderMath.appendChild(frac);
        }
      });
      this.hideWinBanner();
      this.checkBtn.disabled = false;
      this.clearBtn.disabled = false;
      this.setFeedback("Paint full tenths strips or single hundredths panes, then check your window.", "neutral");
    }
    updatePaintedReadout(paintedHundredths) {
      this.readoutFrac.textContent = `${paintedHundredths} / 100`;
      this.readoutDec.textContent = formatDecimal(paintedHundredths);
      const tenths = Math.floor(paintedHundredths / 10);
      const rem = paintedHundredths % 10;
      const tWord = tenths === 1 ? "tenth" : "tenths";
      const hWord = rem === 1 ? "hundredth" : "hundredths";
      this.readoutBreakdown.textContent = `${tenths} ${tWord}, ${rem} ${hWord}`;
      if (!this.guideEnabled) {
        this.readoutValues.style.visibility = "hidden";
        this.readoutBreakdown.style.visibility = "hidden";
      }
    }
    updateScore(score) {
      this.hudScore.textContent = String(score);
    }
    setFeedback(message, tone) {
      this.feedbackBox.textContent = message;
      this.feedbackBox.classList.remove("warn", "success");
      if (tone === "warn") this.feedbackBox.classList.add("warn");
      if (tone === "success") this.feedbackBox.classList.add("success");
    }
    showWinBanner(commission, giftUnlockedMsg) {
      const eq = formatEquationSummary(commission);
      this.winTitle.textContent = giftUnlockedMsg ? "Radiant Match + Rare Glass Gift!" : "Radiant Sunlight Match!";
      this.winSub.textContent = giftUnlockedMsg ? `${eq} \u2014 ${giftUnlockedMsg}` : `${eq} \u2014 Sunlight shines through!`;
      this.winBanner.classList.add("visible");
      this.checkBtn.disabled = true;
      this.clearBtn.disabled = true;
    }
    hideWinBanner() {
      this.winBanner.classList.remove("visible");
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var StainedGlassGame = class {
    phaserGame;
    scene;
    ui;
    audio = new WorkshopAudio();
    progress = { ...DEFAULT_PROGRESS, unlockedRareIds: [] };
    screen = "title";
    brushMode = "tenth";
    selectedColorId = "ruby";
    paintedHundredths = 0;
    lastResult = "none";
    currentCommission = getCommission(0);
    async init() {
      try {
        await document.fonts.ready;
      } catch {
      }
      this.progress = await loadProgress();
      this.currentCommission = getCommission(this.progress.commissionIndex);
      this.ui = new WorkshopUI({
        onStart: () => this.startGame(),
        onSelectTool: (mode) => this.selectTool(mode),
        onSelectColor: (colorId) => this.selectColor(colorId),
        onCheckWindow: () => this.checkWindow(),
        onClearBoard: () => this.clearBoard(),
        onNextCommission: () => this.nextCommission(),
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          this.ui.setMuted(muted);
        },
        onToggleGuide: () => {
          this.audio.playClick();
          this.progress.guideEnabled = !this.progress.guideEnabled;
          this.ui.setGuideEnabled(this.progress.guideEnabled);
          void saveProgress(this.progress);
        }
      });
      this.ui.setMuted(this.audio.isMuted());
      this.ui.setGuideEnabled(this.progress.guideEnabled);
      this.ui.setActiveTool(this.brushMode);
      this.ui.setPaletteState(this.selectedColorId, this.progress.unlockedRareIds);
      this.ui.setCommission(
        this.currentCommission,
        this.progress.commissionIndex,
        this.progress.score
      );
      this.ui.updatePaintedReadout(0);
      void this.audio.preload();
      bindAutoSave(() => ({ ...this.progress }));
      window.addEventListener("keydown", (e) => this.onKeyDown(e));
      this.scene = new MosaicScene();
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#110f14",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: "100%",
          height: "100%"
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        callbacks: {
          postBoot: enableTileSpriteHardwareRepeat
        },
        scene: [this.scene]
      });
      this.phaserGame.scene.start("MosaicScene", {
        callbacks: {
          onReady: () => {
            this.ui.setReadyToStart();
            this.syncWindowHandle();
          },
          onGridChanged: (count) => {
            this.paintedHundredths = count;
            this.ui.updatePaintedReadout(count);
            this.syncWindowHandle();
          },
          onPaintTenth: () => this.audio.playTenth(),
          onPaintHundredth: () => this.audio.playHundredth(),
          onScrape: () => this.audio.playScrape()
        }
      });
      const canvas = this.phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
      this.registerWindowHandle();
    }
    startGame() {
      if (this.screen !== "title") return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.screen = "playing";
      this.lastResult = "none";
      this.ui.hideTitle();
      this.scene.setBrushMode(this.brushMode);
      this.scene.setSelectedColor(this.selectedColorId);
      this.scene.startGameplay();
      this.syncWindowHandle();
    }
    selectTool(mode) {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.brushMode = mode;
      this.scene.setBrushMode(mode);
      this.ui.setActiveTool(mode);
      this.syncWindowHandle();
    }
    selectColor(colorId) {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.selectedColorId = colorId;
      if (this.brushMode === "scrape") {
        this.brushMode = "hundredth";
        this.scene.setBrushMode(this.brushMode);
        this.ui.setActiveTool(this.brushMode);
      }
      this.scene.setSelectedColor(colorId);
      this.ui.setPaletteState(this.selectedColorId, this.progress.unlockedRareIds);
      this.syncWindowHandle();
    }
    clearBoard() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.scene.clearBoard(false);
      this.lastResult = "none";
      this.ui.setFeedback("Window scraped clean. Ready for fresh jewel glass!", "neutral");
      this.syncWindowHandle();
    }
    checkWindow() {
      if (this.screen !== "playing") return false;
      this.audio.unlockAndStartBgm();
      const target = this.currentCommission.targetHundredths;
      const painted = this.scene.getPaintedCount();
      if (painted === target) {
        this.screen = "celebrating";
        this.lastResult = "match";
        this.progress.completedCount += 1;
        this.progress.streak += 1;
        const bonus = 100 + Math.min(50, (this.progress.streak - 1) * 10);
        this.progress.score += bonus;
        let giftMsg;
        if (this.currentCommission.giftColorId && !this.progress.unlockedRareIds.includes(this.currentCommission.giftColorId)) {
          this.progress.unlockedRareIds.push(this.currentCommission.giftColorId);
          giftMsg = this.currentCommission.giftMessage ?? "Rare colored glass unlocked!";
          this.selectedColorId = this.currentCommission.giftColorId;
          this.scene.setSelectedColor(this.selectedColorId);
          this.ui.setPaletteState(this.selectedColorId, this.progress.unlockedRareIds);
          this.audio.playGift();
        } else {
          this.audio.playWin();
        }
        this.scene.setInteractive(false);
        this.scene.triggerSunlightReveal();
        this.ui.updateScore(this.progress.score);
        this.ui.setFeedback(
          `Exact match! ${formatEquationSummary(this.currentCommission)} (+${bonus} pts)`,
          "success"
        );
        this.ui.showWinBanner(this.currentCommission, giftMsg);
        void saveProgress(this.progress);
        this.syncWindowHandle();
        return true;
      }
      this.progress.streak = 0;
      this.audio.playCrack();
      this.scene.triggerCrackWarning(target);
      if (painted > target) {
        this.lastResult = "too_high";
        this.ui.setFeedback(
          `Too much glass! You painted ${painted}/100 (${formatDecimal(painted)}). Scrape a few panes and try again.`,
          "warn"
        );
      } else {
        this.lastResult = "too_low";
        this.ui.setFeedback(
          `Not enough glass yet! You painted ${painted}/100 (${formatDecimal(painted)}). Add more tenths or hundredths.`,
          "warn"
        );
      }
      this.syncWindowHandle();
      return false;
    }
    nextCommission() {
      if (this.screen !== "celebrating") return;
      this.audio.playClick();
      this.progress.commissionIndex += 1;
      this.currentCommission = getCommission(this.progress.commissionIndex);
      this.screen = "playing";
      this.lastResult = "none";
      this.ui.setCommission(
        this.currentCommission,
        this.progress.commissionIndex,
        this.progress.score
      );
      this.scene.clearBoard(true);
      this.scene.setInteractive(true);
      void saveProgress(this.progress);
      this.syncWindowHandle();
    }
    onKeyDown(e) {
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === "celebrating" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.nextCommission();
        return;
      }
      if (this.screen !== "playing") return;
      if (e.key === "1") this.selectTool("tenth");
      else if (e.key === "2") this.selectTool("hundredth");
      else if (e.key === "3") this.selectTool("scrape");
      else if (e.key === "c" || e.key === "C") this.clearBoard();
      else if (e.key === "Enter") {
        e.preventDefault();
        this.checkWindow();
      }
    }
    buildStateSnapshot() {
      return {
        screen: this.screen,
        score: this.progress.score,
        lives: 3,
        commissionIndex: this.progress.commissionIndex,
        commissionId: this.currentCommission.id,
        targetHundredths: this.currentCommission.targetHundredths,
        paintedHundredths: this.paintedHundredths,
        brushMode: this.brushMode,
        selectedColorId: this.selectedColorId,
        unlockedRareIds: [...this.progress.unlockedRareIds],
        streak: this.progress.streak,
        lastResult: this.lastResult,
        player: { x: 0, y: 0 }
      };
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.scene?.stepSimulation(1 / 60);
          }
          this.syncWindowHandle();
        },
        pause: () => this.phaserGame?.scene.pause("MosaicScene"),
        resume: () => this.phaserGame?.scene.resume("MosaicScene"),
        setBrush: (mode) => this.selectTool(mode),
        paintColumn: (col) => this.scene?.paintColumnDirect(col),
        paintCell: (col, row) => this.scene?.paintCellDirect(col, row),
        clearBoard: () => this.clearBoard(),
        checkWindow: () => this.checkWindow(),
        nextCommission: () => this.nextCommission()
      };
    }
    syncWindowHandle() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
  };
  var app = new StainedGlassGame();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW9SS09wZS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9jb21taXNzaW9ucy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy9zY2VuZXMvTW9zYWljU2NlbmUudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJydXNoTW9kZSwgQ29tbWlzc2lvbiwgR2FtZUhhbmRsZSwgU2F2ZWRQcm9ncmVzcywgU2NyZWVuU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGdldENvbW1pc3Npb24sIGZvcm1hdERlY2ltYWwsIGZvcm1hdEVxdWF0aW9uU3VtbWFyeSB9IGZyb20gJy4vY29tbWlzc2lvbnMnO1xuaW1wb3J0IHsgV29ya3Nob3BBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgREVGQVVMVF9QUk9HUkVTUywgYmluZEF1dG9TYXZlLCBsb2FkUHJvZ3Jlc3MsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgeyBNb3NhaWNTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01vc2FpY1NjZW5lJztcbmltcG9ydCB7IFdvcmtzaG9wVUkgfSBmcm9tICcuL3VpJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuY2xhc3MgU3RhaW5lZEdsYXNzR2FtZSB7XG4gIHByaXZhdGUgcGhhc2VyR2FtZSE6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHNjZW5lITogTW9zYWljU2NlbmU7XG4gIHByaXZhdGUgdWkhOiBXb3Jrc2hvcFVJO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IFdvcmtzaG9wQXVkaW8oKTtcblxuICBwcml2YXRlIHByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0geyAuLi5ERUZBVUxUX1BST0dSRVNTLCB1bmxvY2tlZFJhcmVJZHM6IFtdIH07XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgYnJ1c2hNb2RlOiBCcnVzaE1vZGUgPSAndGVudGgnO1xuICBwcml2YXRlIHNlbGVjdGVkQ29sb3JJZCA9ICdydWJ5JztcbiAgcHJpdmF0ZSBwYWludGVkSHVuZHJlZHRocyA9IDA7XG4gIHByaXZhdGUgbGFzdFJlc3VsdDogJ25vbmUnIHwgJ21hdGNoJyB8ICd0b29fbG93JyB8ICd0b29faGlnaCcgPSAnbm9uZSc7XG4gIHByaXZhdGUgY3VycmVudENvbW1pc3Npb246IENvbW1pc3Npb24gPSBnZXRDb21taXNzaW9uKDApO1xuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gV2FpdCBmb3Igb2ZmbGluZSBjYXRoZWRyYWwgZm9udHMgc28gY2FudmFzIGNvbHVtbiBsYWJlbHMgcmVuZGVyIGNyaXNwbHlcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZm9udCByZWFkaW5lc3MgZXJyb3JzXG4gICAgfVxuXG4gICAgdGhpcy5wcm9ncmVzcyA9IGF3YWl0IGxvYWRQcm9ncmVzcygpO1xuICAgIHRoaXMuY3VycmVudENvbW1pc3Npb24gPSBnZXRDb21taXNzaW9uKHRoaXMucHJvZ3Jlc3MuY29tbWlzc2lvbkluZGV4KTtcblxuICAgIHRoaXMudWkgPSBuZXcgV29ya3Nob3BVSSh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25TZWxlY3RUb29sOiAobW9kZSkgPT4gdGhpcy5zZWxlY3RUb29sKG1vZGUpLFxuICAgICAgb25TZWxlY3RDb2xvcjogKGNvbG9ySWQpID0+IHRoaXMuc2VsZWN0Q29sb3IoY29sb3JJZCksXG4gICAgICBvbkNoZWNrV2luZG93OiAoKSA9PiB0aGlzLmNoZWNrV2luZG93KCksXG4gICAgICBvbkNsZWFyQm9hcmQ6ICgpID0+IHRoaXMuY2xlYXJCb2FyZCgpLFxuICAgICAgb25OZXh0Q29tbWlzc2lvbjogKCkgPT4gdGhpcy5uZXh0Q29tbWlzc2lvbigpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudWkuc2V0TXV0ZWQobXV0ZWQpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlR3VpZGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5wcm9ncmVzcy5ndWlkZUVuYWJsZWQgPSAhdGhpcy5wcm9ncmVzcy5ndWlkZUVuYWJsZWQ7XG4gICAgICAgIHRoaXMudWkuc2V0R3VpZGVFbmFibGVkKHRoaXMucHJvZ3Jlc3MuZ3VpZGVFbmFibGVkKTtcbiAgICAgICAgdm9pZCBzYXZlUHJvZ3Jlc3ModGhpcy5wcm9ncmVzcyk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy51aS5zZXRNdXRlZCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgdGhpcy51aS5zZXRHdWlkZUVuYWJsZWQodGhpcy5wcm9ncmVzcy5ndWlkZUVuYWJsZWQpO1xuICAgIHRoaXMudWkuc2V0QWN0aXZlVG9vbCh0aGlzLmJydXNoTW9kZSk7XG4gICAgdGhpcy51aS5zZXRQYWxldHRlU3RhdGUodGhpcy5zZWxlY3RlZENvbG9ySWQsIHRoaXMucHJvZ3Jlc3MudW5sb2NrZWRSYXJlSWRzKTtcbiAgICB0aGlzLnVpLnNldENvbW1pc3Npb24oXG4gICAgICB0aGlzLmN1cnJlbnRDb21taXNzaW9uLFxuICAgICAgdGhpcy5wcm9ncmVzcy5jb21taXNzaW9uSW5kZXgsXG4gICAgICB0aGlzLnByb2dyZXNzLnNjb3JlXG4gICAgKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVBhaW50ZWRSZWFkb3V0KDApO1xuXG4gICAgLy8gUHJlbG9hZCBhdWRpbyBhc3NldHMgaW4gYmFja2dyb3VuZFxuICAgIHZvaWQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG5cbiAgICAvLyBSZWdpc3RlciBhdXRvLXNhdmUgb24gdGFiIGNsb3NlXG4gICAgYmluZEF1dG9TYXZlKCgpID0+ICh7IC4uLnRoaXMucHJvZ3Jlc3MgfSkpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBkZXNrdG9wIGNvbWZvcnRcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB0aGlzLm9uS2V5RG93bihlKSk7XG5cbiAgICAvLyBCb290IFBoYXNlciA0IHdpdGggcmVzcG9uc2l2ZSBmdWxsLXZpZXdwb3J0IFJFU0laRSBzY2FsaW5nXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBNb3NhaWNTY2VuZSgpO1xuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzExMGYxNCcsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgY2FsbGJhY2tzOiB7XG4gICAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnNjZW5lXSxcbiAgICB9KTtcblxuICAgIC8vIFBhc3Mgc2NlbmUgY2FsbGJhY2tzXG4gICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdNb3NhaWNTY2VuZScsIHtcbiAgICAgIGNhbGxiYWNrczoge1xuICAgICAgICBvblJlYWR5OiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy51aS5zZXRSZWFkeVRvU3RhcnQoKTtcbiAgICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgICAgfSxcbiAgICAgICAgb25HcmlkQ2hhbmdlZDogKGNvdW50OiBudW1iZXIpID0+IHtcbiAgICAgICAgICB0aGlzLnBhaW50ZWRIdW5kcmVkdGhzID0gY291bnQ7XG4gICAgICAgICAgdGhpcy51aS51cGRhdGVQYWludGVkUmVhZG91dChjb3VudCk7XG4gICAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uUGFpbnRUZW50aDogKCkgPT4gdGhpcy5hdWRpby5wbGF5VGVudGgoKSxcbiAgICAgICAgb25QYWludEh1bmRyZWR0aDogKCkgPT4gdGhpcy5hdWRpby5wbGF5SHVuZHJlZHRoKCksXG4gICAgICAgIG9uU2NyYXBlOiAoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTY3JhcGUoKSxcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBLZWVwIGNhbnZhcyBhbGlnbmVkIGlmIGJyb3dzZXIgcmVzaXplcyBvciBvcmllbnRhdGlvbiBjaGFuZ2VzXG4gICAgY29uc3QgY2FudmFzID0gdGhpcy5waGFzZXJHYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGFzdFJlc3VsdCA9ICdub25lJztcbiAgICB0aGlzLnVpLmhpZGVUaXRsZSgpO1xuICAgIHRoaXMuc2NlbmUuc2V0QnJ1c2hNb2RlKHRoaXMuYnJ1c2hNb2RlKTtcbiAgICB0aGlzLnNjZW5lLnNldFNlbGVjdGVkQ29sb3IodGhpcy5zZWxlY3RlZENvbG9ySWQpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lcGxheSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RUb29sKG1vZGU6IEJydXNoTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuYnJ1c2hNb2RlID0gbW9kZTtcbiAgICB0aGlzLnNjZW5lLnNldEJydXNoTW9kZShtb2RlKTtcbiAgICB0aGlzLnVpLnNldEFjdGl2ZVRvb2wobW9kZSk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdENvbG9yKGNvbG9ySWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2VsZWN0ZWRDb2xvcklkID0gY29sb3JJZDtcbiAgICAvLyBJZiBwbGF5ZXIgcGlja3MgYSBqZXdlbCBjb2xvciB3aGlsZSBvbiBTY3JhcGUsIHN3aXRjaCBzbW9vdGhseSBiYWNrIHRvIEh1bmRyZWR0aHMgb3IgVGVudGhzXG4gICAgaWYgKHRoaXMuYnJ1c2hNb2RlID09PSAnc2NyYXBlJykge1xuICAgICAgdGhpcy5icnVzaE1vZGUgPSAnaHVuZHJlZHRoJztcbiAgICAgIHRoaXMuc2NlbmUuc2V0QnJ1c2hNb2RlKHRoaXMuYnJ1c2hNb2RlKTtcbiAgICAgIHRoaXMudWkuc2V0QWN0aXZlVG9vbCh0aGlzLmJydXNoTW9kZSk7XG4gICAgfVxuICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWRDb2xvcihjb2xvcklkKTtcbiAgICB0aGlzLnVpLnNldFBhbGV0dGVTdGF0ZSh0aGlzLnNlbGVjdGVkQ29sb3JJZCwgdGhpcy5wcm9ncmVzcy51bmxvY2tlZFJhcmVJZHMpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckJvYXJkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NlbmUuY2xlYXJCb2FyZChmYWxzZSk7XG4gICAgdGhpcy5sYXN0UmVzdWx0ID0gJ25vbmUnO1xuICAgIHRoaXMudWkuc2V0RmVlZGJhY2soJ1dpbmRvdyBzY3JhcGVkIGNsZWFuLiBSZWFkeSBmb3IgZnJlc2ggamV3ZWwgZ2xhc3MhJywgJ25ldXRyYWwnKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tXaW5kb3coKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmN1cnJlbnRDb21taXNzaW9uLnRhcmdldEh1bmRyZWR0aHM7XG4gICAgY29uc3QgcGFpbnRlZCA9IHRoaXMuc2NlbmUuZ2V0UGFpbnRlZENvdW50KCk7XG5cbiAgICBpZiAocGFpbnRlZCA9PT0gdGFyZ2V0KSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdjZWxlYnJhdGluZyc7XG4gICAgICB0aGlzLmxhc3RSZXN1bHQgPSAnbWF0Y2gnO1xuICAgICAgdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRDb3VudCArPSAxO1xuICAgICAgdGhpcy5wcm9ncmVzcy5zdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gMTAwICsgTWF0aC5taW4oNTAsICh0aGlzLnByb2dyZXNzLnN0cmVhayAtIDEpICogMTApO1xuICAgICAgdGhpcy5wcm9ncmVzcy5zY29yZSArPSBib251cztcblxuICAgICAgbGV0IGdpZnRNc2c6IHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5naWZ0Q29sb3JJZCAmJlxuICAgICAgICAhdGhpcy5wcm9ncmVzcy51bmxvY2tlZFJhcmVJZHMuaW5jbHVkZXModGhpcy5jdXJyZW50Q29tbWlzc2lvbi5naWZ0Q29sb3JJZClcbiAgICAgICkge1xuICAgICAgICB0aGlzLnByb2dyZXNzLnVubG9ja2VkUmFyZUlkcy5wdXNoKHRoaXMuY3VycmVudENvbW1pc3Npb24uZ2lmdENvbG9ySWQpO1xuICAgICAgICBnaWZ0TXNnID0gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5naWZ0TWVzc2FnZSA/PyAnUmFyZSBjb2xvcmVkIGdsYXNzIHVubG9ja2VkISc7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDb2xvcklkID0gdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5naWZ0Q29sb3JJZDtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRTZWxlY3RlZENvbG9yKHRoaXMuc2VsZWN0ZWRDb2xvcklkKTtcbiAgICAgICAgdGhpcy51aS5zZXRQYWxldHRlU3RhdGUodGhpcy5zZWxlY3RlZENvbG9ySWQsIHRoaXMucHJvZ3Jlc3MudW5sb2NrZWRSYXJlSWRzKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5R2lmdCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5V2luKCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2NlbmUuc2V0SW50ZXJhY3RpdmUoZmFsc2UpO1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyU3VubGlnaHRSZXZlYWwoKTtcbiAgICAgIHRoaXMudWkudXBkYXRlU2NvcmUodGhpcy5wcm9ncmVzcy5zY29yZSk7XG4gICAgICB0aGlzLnVpLnNldEZlZWRiYWNrKFxuICAgICAgICBgRXhhY3QgbWF0Y2ghICR7Zm9ybWF0RXF1YXRpb25TdW1tYXJ5KHRoaXMuY3VycmVudENvbW1pc3Npb24pfSAoKyR7Ym9udXN9IHB0cylgLFxuICAgICAgICAnc3VjY2VzcydcbiAgICAgICk7XG4gICAgICB0aGlzLnVpLnNob3dXaW5CYW5uZXIodGhpcy5jdXJyZW50Q29tbWlzc2lvbiwgZ2lmdE1zZyk7XG4gICAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnByb2dyZXNzKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gV3JvbmcgdmFsdWUgLT4gc29mdCBnbGFzcyBjcmFjayArIGFtYmVyIHdhcm5pbmcgcHVsc2VcbiAgICB0aGlzLnByb2dyZXNzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5hdWRpby5wbGF5Q3JhY2soKTtcbiAgICB0aGlzLnNjZW5lLnRyaWdnZXJDcmFja1dhcm5pbmcodGFyZ2V0KTtcblxuICAgIGlmIChwYWludGVkID4gdGFyZ2V0KSB7XG4gICAgICB0aGlzLmxhc3RSZXN1bHQgPSAndG9vX2hpZ2gnO1xuICAgICAgdGhpcy51aS5zZXRGZWVkYmFjayhcbiAgICAgICAgYFRvbyBtdWNoIGdsYXNzISBZb3UgcGFpbnRlZCAke3BhaW50ZWR9LzEwMCAoJHtmb3JtYXREZWNpbWFsKHBhaW50ZWQpfSkuIFNjcmFwZSBhIGZldyBwYW5lcyBhbmQgdHJ5IGFnYWluLmAsXG4gICAgICAgICd3YXJuJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXN0UmVzdWx0ID0gJ3Rvb19sb3cnO1xuICAgICAgdGhpcy51aS5zZXRGZWVkYmFjayhcbiAgICAgICAgYE5vdCBlbm91Z2ggZ2xhc3MgeWV0ISBZb3UgcGFpbnRlZCAke3BhaW50ZWR9LzEwMCAoJHtmb3JtYXREZWNpbWFsKHBhaW50ZWQpfSkuIEFkZCBtb3JlIHRlbnRocyBvciBodW5kcmVkdGhzLmAsXG4gICAgICAgICd3YXJuJ1xuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBuZXh0Q29tbWlzc2lvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdjZWxlYnJhdGluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMucHJvZ3Jlc3MuY29tbWlzc2lvbkluZGV4ICs9IDE7XG4gICAgdGhpcy5jdXJyZW50Q29tbWlzc2lvbiA9IGdldENvbW1pc3Npb24odGhpcy5wcm9ncmVzcy5jb21taXNzaW9uSW5kZXgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGFzdFJlc3VsdCA9ICdub25lJztcbiAgICB0aGlzLnVpLnNldENvbW1pc3Npb24oXG4gICAgICB0aGlzLmN1cnJlbnRDb21taXNzaW9uLFxuICAgICAgdGhpcy5wcm9ncmVzcy5jb21taXNzaW9uSW5kZXgsXG4gICAgICB0aGlzLnByb2dyZXNzLnNjb3JlXG4gICAgKTtcbiAgICB0aGlzLnNjZW5lLmNsZWFyQm9hcmQodHJ1ZSk7XG4gICAgdGhpcy5zY2VuZS5zZXRJbnRlcmFjdGl2ZSh0cnVlKTtcbiAgICB2b2lkIHNhdmVQcm9ncmVzcyh0aGlzLnByb2dyZXNzKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25LZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdjZWxlYnJhdGluZycgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLm5leHRDb21taXNzaW9uKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAoZS5rZXkgPT09ICcxJykgdGhpcy5zZWxlY3RUb29sKCd0ZW50aCcpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHRoaXMuc2VsZWN0VG9vbCgnaHVuZHJlZHRoJyk7XG4gICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5zZWxlY3RUb29sKCdzY3JhcGUnKTtcbiAgICBlbHNlIGlmIChlLmtleSA9PT0gJ2MnIHx8IGUua2V5ID09PSAnQycpIHRoaXMuY2xlYXJCb2FyZCgpO1xuICAgIGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNoZWNrV2luZG93KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRlU25hcHNob3QoKTogR2FtZUhhbmRsZVsnc3RhdGUnXSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5wcm9ncmVzcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgY29tbWlzc2lvbkluZGV4OiB0aGlzLnByb2dyZXNzLmNvbW1pc3Npb25JbmRleCxcbiAgICAgIGNvbW1pc3Npb25JZDogdGhpcy5jdXJyZW50Q29tbWlzc2lvbi5pZCxcbiAgICAgIHRhcmdldEh1bmRyZWR0aHM6IHRoaXMuY3VycmVudENvbW1pc3Npb24udGFyZ2V0SHVuZHJlZHRocyxcbiAgICAgIHBhaW50ZWRIdW5kcmVkdGhzOiB0aGlzLnBhaW50ZWRIdW5kcmVkdGhzLFxuICAgICAgYnJ1c2hNb2RlOiB0aGlzLmJydXNoTW9kZSxcbiAgICAgIHNlbGVjdGVkQ29sb3JJZDogdGhpcy5zZWxlY3RlZENvbG9ySWQsXG4gICAgICB1bmxvY2tlZFJhcmVJZHM6IFsuLi50aGlzLnByb2dyZXNzLnVubG9ja2VkUmFyZUlkc10sXG4gICAgICBzdHJlYWs6IHRoaXMucHJvZ3Jlc3Muc3RyZWFrLFxuICAgICAgbGFzdFJlc3VsdDogdGhpcy5sYXN0UmVzdWx0LFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZT8uc3RlcFNpbXVsYXRpb24oMSAvIDYwKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4gdGhpcy5waGFzZXJHYW1lPy5zY2VuZS5wYXVzZSgnTW9zYWljU2NlbmUnKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5waGFzZXJHYW1lPy5zY2VuZS5yZXN1bWUoJ01vc2FpY1NjZW5lJyksXG4gICAgICBzZXRCcnVzaDogKG1vZGU6IEJydXNoTW9kZSkgPT4gdGhpcy5zZWxlY3RUb29sKG1vZGUpLFxuICAgICAgcGFpbnRDb2x1bW46IChjb2w6IG51bWJlcikgPT4gdGhpcy5zY2VuZT8ucGFpbnRDb2x1bW5EaXJlY3QoY29sKSxcbiAgICAgIHBhaW50Q2VsbDogKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcikgPT4gdGhpcy5zY2VuZT8ucGFpbnRDZWxsRGlyZWN0KGNvbCwgcm93KSxcbiAgICAgIGNsZWFyQm9hcmQ6ICgpID0+IHRoaXMuY2xlYXJCb2FyZCgpLFxuICAgICAgY2hlY2tXaW5kb3c6ICgpID0+IHRoaXMuY2hlY2tXaW5kb3coKSxcbiAgICAgIG5leHRDb21taXNzaW9uOiAoKSA9PiB0aGlzLm5leHRDb21taXNzaW9uKCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKTtcbiAgICB9XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IFN0YWluZWRHbGFzc0dhbWUoKTtcbnZvaWQgYXBwLmluaXQoKTtcbiIsICJpbXBvcnQgeyBDb21taXNzaW9uLCBHbGFzc0NvbG9yIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHTEFTU19DT0xPUlM6IEdsYXNzQ29sb3JbXSA9IFtcbiAge1xuICAgIGlkOiAncnVieScsXG4gICAgbmFtZTogJ1J1YnkgUmVkJyxcbiAgICBzaG9ydE5hbWU6ICdSdWJ5JyxcbiAgICBoZXg6IDB4ZDkyNjRiLFxuICAgIGNzc1RvcDogJyNmZjUyNzcnLFxuICAgIGNzc0JvdHRvbTogJyM5ZTExMzEnLFxuICAgIGdsb3dIZXg6IDB4ZmY2YjhiLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYXBwaGlyZScsXG4gICAgbmFtZTogJ1NhcHBoaXJlIEJsdWUnLFxuICAgIHNob3J0TmFtZTogJ1NhcHBoaXJlJyxcbiAgICBoZXg6IDB4MWU3OGU2LFxuICAgIGNzc1RvcDogJyM0ZGE2ZmYnLFxuICAgIGNzc0JvdHRvbTogJyMxMDQ2OWUnLFxuICAgIGdsb3dIZXg6IDB4NmVjMGZmLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbWVyYWxkJyxcbiAgICBuYW1lOiAnRW1lcmFsZCBHcmVlbicsXG4gICAgc2hvcnROYW1lOiAnRW1lcmFsZCcsXG4gICAgaGV4OiAweDE5YTg2OCxcbiAgICBjc3NUb3A6ICcjNDVkYjk2JyxcbiAgICBjc3NCb3R0b206ICcjMGQ2ZTQzJyxcbiAgICBnbG93SGV4OiAweDZiZjJiMixcbiAgfSxcbiAge1xuICAgIGlkOiAnYW1ldGh5c3QnLFxuICAgIG5hbWU6ICdBbWV0aHlzdCBWaW9sZXQnLFxuICAgIHNob3J0TmFtZTogJ0FtZXRoeXN0JyxcbiAgICBoZXg6IDB4OGYzZmUwLFxuICAgIGNzc1RvcDogJyNiYzc4ZmYnLFxuICAgIGNzc0JvdHRvbTogJyM1YTFlYTMnLFxuICAgIGdsb3dIZXg6IDB4ZDE5ZWZmLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbWJlcicsXG4gICAgbmFtZTogJ0FtYmVyIEdvbGQnLFxuICAgIHNob3J0TmFtZTogJ0FtYmVyJyxcbiAgICBoZXg6IDB4ZThhNDFlLFxuICAgIGNzc1RvcDogJyNmZmQxNWMnLFxuICAgIGNzc0JvdHRvbTogJyNhZDZkMGInLFxuICAgIGdsb3dIZXg6IDB4ZmZlMDgyLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0dXJxdW9pc2UnLFxuICAgIG5hbWU6ICdUdXJxdW9pc2UgVGVhbCcsXG4gICAgc2hvcnROYW1lOiAnVGVhbCcsXG4gICAgaGV4OiAweDE0YjhiOCxcbiAgICBjc3NUb3A6ICcjNTJlZGVkJyxcbiAgICBjc3NCb3R0b206ICcjMGM3NTdkJyxcbiAgICBnbG93SGV4OiAweDgwZmZmZixcbiAgfSxcbiAgLy8gUmFyZSBnbGFzcyB0aWxlcyBnaWZ0ZWQgYnkgZ3JhdGVmdWwgdG93bnNmb2xrIVxuICB7XG4gICAgaWQ6ICdyb3NlX3F1YXJ0eicsXG4gICAgbmFtZTogJ1Jvc2UgUXVhcnR6JyxcbiAgICBzaG9ydE5hbWU6ICdSb3NlJyxcbiAgICBoZXg6IDB4ZjI2M2E4LFxuICAgIGNzc1RvcDogJyNmZjllY2UnLFxuICAgIGNzc0JvdHRvbTogJyNiODMyNzYnLFxuICAgIGdsb3dIZXg6IDB4ZmZiOGRjLFxuICAgIHJhcmU6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NlbGVzdGlhbF9vcGFsJyxcbiAgICBuYW1lOiAnQ2VsZXN0aWFsIE9wYWwnLFxuICAgIHNob3J0TmFtZTogJ09wYWwnLFxuICAgIGhleDogMHg3MGM3ZmYsXG4gICAgY3NzVG9wOiAnI2MyZWNmZicsXG4gICAgY3NzQm90dG9tOiAnIzQzODVkNicsXG4gICAgZ2xvd0hleDogMHhkYmY0ZmYsXG4gICAgcmFyZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29sYXJfY2l0cmluZScsXG4gICAgbmFtZTogJ1NvbGFyIENpdHJpbmUnLFxuICAgIHNob3J0TmFtZTogJ0NpdHJpbmUnLFxuICAgIGhleDogMHhmNWQ0MjcsXG4gICAgY3NzVG9wOiAnI2ZmZjM4MCcsXG4gICAgY3NzQm90dG9tOiAnI2MyOTIwYycsXG4gICAgZ2xvd0hleDogMHhmZmY4YTYsXG4gICAgcmFyZTogdHJ1ZSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDb2xvckJ5SWQoaWQ6IHN0cmluZyk6IEdsYXNzQ29sb3Ige1xuICByZXR1cm4gR0xBU1NfQ09MT1JTLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKSA/PyBHTEFTU19DT0xPUlNbMF07XG59XG5cbmV4cG9ydCBjb25zdCBDVVJBVEVEX0NPTU1JU1NJT05TOiBDb21taXNzaW9uW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aWVyOiAnQXBwcmVudGljZScsXG4gICAgcGF0cm9uOiAnVmlsbGFnZSBCYWtlcicsXG4gICAgbm90ZTogJ1BhaW50IHRocmVlIHRlbnRocyBvZiB3YXJtIG1vcm5pbmcgbGlnaHQuJyxcbiAgICB0ZXJtczogW3sga2luZDogJ2RlY2ltYWwnLCB0ZXh0OiAnMC4zJyB9XSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiAzMCxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpZXI6ICdBcHByZW50aWNlJyxcbiAgICBwYXRyb246ICdCZWxsIFRvd2VyIEtlZXBlcicsXG4gICAgbm90ZTogJ1NpeCB0ZW50aHMgYWNyb3NzIHRoZSB0YWxsIGJlbGwgd2luZG93LicsXG4gICAgdGVybXM6IFt7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogNiwgZGVuOiAxMCB9XSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiA2MCxcbiAgICBnaWZ0Q29sb3JJZDogJ3Jvc2VfcXVhcnR6JyxcbiAgICBnaWZ0TWVzc2FnZTogJ1RoZSB0b3duc2ZvbGsgZ2lmdGVkIHlvdSBSYXJlIFJvc2UgUXVhcnR6IGdsYXNzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aWVyOiAnQXBwcmVudGljZScsXG4gICAgcGF0cm9uOiAnSGVyYiBHYXJkZW5lcicsXG4gICAgbm90ZTogJ1R3ZW50eS1maXZlIGh1bmRyZWR0aHMgb2YgamV3ZWwgZ2xhc3MuJyxcbiAgICB0ZXJtczogW3sga2luZDogJ2RlY2ltYWwnLCB0ZXh0OiAnMC4yNScgfV0sXG4gICAgdGFyZ2V0SHVuZHJlZHRoczogMjUsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aWVyOiAnQXBwcmVudGljZScsXG4gICAgcGF0cm9uOiAnQ2F0aGVkcmFsIExpYnJhcmlhbicsXG4gICAgbm90ZTogJ0ZvcnR5LWVpZ2h0IGh1bmRyZWR0aHMgZm9yIHRoZSBxdWlldCBhbGNvdmUuJyxcbiAgICB0ZXJtczogW3sga2luZDogJ2ZyYWN0aW9uJywgbnVtOiA0OCwgZGVuOiAxMDAgfV0sXG4gICAgdGFyZ2V0SHVuZHJlZHRoczogNDgsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0aWVyOiAnSm91cm5leW1hbicsXG4gICAgcGF0cm9uOiAnQ2xvY2ttYWtlcicsXG4gICAgbm90ZTogJ01pbmQgdGhlIHplcm8hIEVpZ2h0IGh1bmRyZWR0aHMgb2YgZ2xlYW1pbmcgZ2xhc3MuJyxcbiAgICB0ZXJtczogW3sga2luZDogJ2RlY2ltYWwnLCB0ZXh0OiAnMC4wOCcgfV0sXG4gICAgdGFyZ2V0SHVuZHJlZHRoczogOCxcbiAgICBnaWZ0Q29sb3JJZDogJ2NlbGVzdGlhbF9vcGFsJyxcbiAgICBnaWZ0TWVzc2FnZTogJ1RoZSBDbG9ja21ha2VyIGdpZnRlZCB5b3UgUmFyZSBDZWxlc3RpYWwgT3BhbCBnbGFzcyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdGllcjogJ0pvdXJuZXltYW4nLFxuICAgIHBhdHJvbjogJ0Zsb3dlciBNZXJjaGFudCcsXG4gICAgbm90ZTogJ0NvbWJpbmUgMyB0ZW50aHMgYW5kIDUgaHVuZHJlZHRocy4nLFxuICAgIHRlcm1zOiBbXG4gICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogMywgZGVuOiAxMCB9LFxuICAgICAgeyBraW5kOiAnZnJhY3Rpb24nLCBudW06IDUsIGRlbjogMTAwIH0sXG4gICAgXSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiAzNSxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIHRpZXI6ICdKb3VybmV5bWFuJyxcbiAgICBwYXRyb246ICdDaG9pciBEaXJlY3RvcicsXG4gICAgbm90ZTogJ1NldmVuIHRlbnRocyBnbG93aW5nIGFib3ZlIHRoZSBjaG9pciBsb2Z0LicsXG4gICAgdGVybXM6IFt7IGtpbmQ6ICdkZWNpbWFsJywgdGV4dDogJzAuNycgfV0sXG4gICAgdGFyZ2V0SHVuZHJlZHRoczogNzAsXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICB0aWVyOiAnSm91cm5leW1hbicsXG4gICAgcGF0cm9uOiAnVG93biBDYXJ0b2dyYXBoZXInLFxuICAgIG5vdGU6ICdDb252ZXJ0IHRlbnRocyB0byBodW5kcmVkdGhzIGFuZCBjb21iaW5lIScsXG4gICAgdGVybXM6IFtcbiAgICAgIHsga2luZDogJ2ZyYWN0aW9uJywgbnVtOiAzLCBkZW46IDEwIH0sXG4gICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogNDUsIGRlbjogMTAwIH0sXG4gICAgXSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiA3NSxcbiAgICBnaWZ0Q29sb3JJZDogJ3NvbGFyX2NpdHJpbmUnLFxuICAgIGdpZnRNZXNzYWdlOiAnVGhlIENhcnRvZ3JhcGhlciBnaWZ0ZWQgeW91IFJhcmUgU29sYXIgQ2l0cmluZSBnbGFzcyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgdGllcjogJ0pvdXJuZXltYW4nLFxuICAgIHBhdHJvbjogJ0Fwb3RoZWNhcnknLFxuICAgIG5vdGU6ICdKdXN0IG5pbmUgaHVuZHJlZHRocyBmb3IgdGhlIGxhbnRlcm4gbmljaGUuJyxcbiAgICB0ZXJtczogW3sga2luZDogJ2ZyYWN0aW9uJywgbnVtOiA5LCBkZW46IDEwMCB9XSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiA5LFxuICB9LFxuICB7XG4gICAgaWQ6IDEwLFxuICAgIHRpZXI6ICdBcnRpc2FuJyxcbiAgICBwYXRyb246ICdNYXN0ZXIgV2VhdmVyJyxcbiAgICBub3RlOiAnQ29tYmluZSAyIHRlbnRocyBhbmQgMzQgaHVuZHJlZHRocy4nLFxuICAgIHRlcm1zOiBbXG4gICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogMiwgZGVuOiAxMCB9LFxuICAgICAgeyBraW5kOiAnZnJhY3Rpb24nLCBudW06IDM0LCBkZW46IDEwMCB9LFxuICAgIF0sXG4gICAgdGFyZ2V0SHVuZHJlZHRoczogNTQsXG4gIH0sXG4gIHtcbiAgICBpZDogMTEsXG4gICAgdGllcjogJ0FydGlzYW4nLFxuICAgIHBhdHJvbjogJ1N0b25lIE1hc29uJyxcbiAgICBub3RlOiAnU2l4dHktZm91ciBodW5kcmVkdGhzIGluIHlvdXIgZmF2b3JpdGUgaHVlcy4nLFxuICAgIHRlcm1zOiBbeyBraW5kOiAnZGVjaW1hbCcsIHRleHQ6ICcwLjY0JyB9XSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiA2NCxcbiAgfSxcbiAge1xuICAgIGlkOiAxMixcbiAgICB0aWVyOiAnQXJ0aXNhbicsXG4gICAgcGF0cm9uOiAnR3VpbGQgVHJlYXN1cmVyJyxcbiAgICBub3RlOiAnQWRkIDUgdGVudGhzIGFuZCAzMiBodW5kcmVkdGhzIHRvZ2V0aGVyLicsXG4gICAgdGVybXM6IFtcbiAgICAgIHsga2luZDogJ2ZyYWN0aW9uJywgbnVtOiA1LCBkZW46IDEwIH0sXG4gICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogMzIsIGRlbjogMTAwIH0sXG4gICAgXSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiA4MixcbiAgfSxcbiAge1xuICAgIGlkOiAxMyxcbiAgICB0aWVyOiAnTWFzdGVyJyxcbiAgICBwYXRyb246ICdSb3lhbCBBc3Ryb25vbWVyJyxcbiAgICBub3RlOiAnRm91ciB0ZW50aHMgcGx1cyBmaWZ0eSBodW5kcmVkdGhzLicsXG4gICAgdGVybXM6IFtcbiAgICAgIHsga2luZDogJ2ZyYWN0aW9uJywgbnVtOiA0LCBkZW46IDEwIH0sXG4gICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogNTAsIGRlbjogMTAwIH0sXG4gICAgXSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiA5MCxcbiAgfSxcbiAge1xuICAgIGlkOiAxNCxcbiAgICB0aWVyOiAnTWFzdGVyJyxcbiAgICBwYXRyb246ICdBYmJleSBTY3JpYmUnLFxuICAgIG5vdGU6ICdPbmUgdGVudGggcGx1cyBzZXZlbiBodW5kcmVkdGhzLicsXG4gICAgdGVybXM6IFtcbiAgICAgIHsga2luZDogJ2ZyYWN0aW9uJywgbnVtOiAxLCBkZW46IDEwIH0sXG4gICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogNywgZGVuOiAxMDAgfSxcbiAgICBdLFxuICAgIHRhcmdldEh1bmRyZWR0aHM6IDE3LFxuICB9LFxuICB7XG4gICAgaWQ6IDE1LFxuICAgIHRpZXI6ICdNYXN0ZXInLFxuICAgIHBhdHJvbjogJ0NhdGhlZHJhbCBNYXlvcicsXG4gICAgbm90ZTogJ0dyYW5kIHdpbmRvdyBmaW5hbGU6IDYgdGVudGhzICsgMzggaHVuZHJlZHRocyEnLFxuICAgIHRlcm1zOiBbXG4gICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogNiwgZGVuOiAxMCB9LFxuICAgICAgeyBraW5kOiAnZnJhY3Rpb24nLCBudW06IDM4LCBkZW46IDEwMCB9LFxuICAgIF0sXG4gICAgdGFyZ2V0SHVuZHJlZHRoczogOTgsXG4gIH0sXG5dO1xuXG5jb25zdCBFTkRMRVNTX1BBVFJPTlMgPSBbXG4gICdWaWxsYWdlIEJha2VyJyxcbiAgJ0NhdGhlZHJhbCBMaWJyYXJpYW4nLFxuICAnUm95YWwgQXN0cm9ub21lcicsXG4gICdNYXN0ZXIgV2VhdmVyJyxcbiAgJ0Zsb3dlciBNZXJjaGFudCcsXG4gICdUb3duIENhcnRvZ3JhcGhlcicsXG4gICdDbG9ja21ha2VyJyxcbiAgJ0Nob2lyIERpcmVjdG9yJyxcbl07XG5cbi8qKiBEZXRlcm1pbmlzdGljIGVuZGxlc3MgY29tbWlzc2lvbiBnZW5lcmF0b3IgZm9yIGluZGV4ID49IENVUkFURURfQ09NTUlTU0lPTlMubGVuZ3RoICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q29tbWlzc2lvbihpbmRleDogbnVtYmVyKTogQ29tbWlzc2lvbiB7XG4gIGlmIChpbmRleCA8IENVUkFURURfQ09NTUlTU0lPTlMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIENVUkFURURfQ09NTUlTU0lPTlNbaW5kZXhdO1xuICB9XG4gIGNvbnN0IHNlZWQgPSAoaW5kZXggKyAxKSAqIDI2NTQ0MzU3NjE7XG4gIGNvbnN0IHBhdHJvbiA9IEVORExFU1NfUEFUUk9OU1tpbmRleCAlIEVORExFU1NfUEFUUk9OUy5sZW5ndGhdO1xuICBjb25zdCBtb2RlID0gaW5kZXggJSAzO1xuICBpZiAobW9kZSA9PT0gMCkge1xuICAgIGNvbnN0IHRlbnRocyA9IDEgKyAoKHNlZWQgPj4+IDQpICUgNik7XG4gICAgY29uc3QgaHVuZHJlZHRocyA9IDUgKyAoKHNlZWQgPj4+IDEyKSAlIE1hdGgubWluKDM1LCA5OSAtIHRlbnRocyAqIDEwKSk7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGVudGhzICogMTAgKyBodW5kcmVkdGhzO1xuICAgIHJldHVybiB7XG4gICAgICBpZDogaW5kZXggKyAxLFxuICAgICAgdGllcjogJ0dyYW5kIE1hc3RlcicsXG4gICAgICBwYXRyb24sXG4gICAgICBub3RlOiAnQ29tYmluZSB0ZW50aHMgYW5kIGh1bmRyZWR0aHMgdG8gcmVzdG9yZSB0aGlzIHJvc2Ugd2luZG93LicsXG4gICAgICB0ZXJtczogW1xuICAgICAgICB7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogdGVudGhzLCBkZW46IDEwIH0sXG4gICAgICAgIHsga2luZDogJ2ZyYWN0aW9uJywgbnVtOiBodW5kcmVkdGhzLCBkZW46IDEwMCB9LFxuICAgICAgXSxcbiAgICAgIHRhcmdldEh1bmRyZWR0aHM6IHRhcmdldCxcbiAgICB9O1xuICB9XG4gIGlmIChtb2RlID09PSAxKSB7XG4gICAgY29uc3QgdGFyZ2V0ID0gNiArICgoc2VlZCA+Pj4gOCkgJSA5Mik7XG4gICAgY29uc3QgZGVjID0gKHRhcmdldCAvIDEwMCkudG9GaXhlZCh0YXJnZXQgJSAxMCA9PT0gMCA/IDEgOiAyKTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IGluZGV4ICsgMSxcbiAgICAgIHRpZXI6ICdHcmFuZCBNYXN0ZXInLFxuICAgICAgcGF0cm9uLFxuICAgICAgbm90ZTogJ01hdGNoIHRoaXMgZXhhY3QgZGVjaW1hbCB2YWx1ZSBpbiBnbG93aW5nIGdsYXNzLicsXG4gICAgICB0ZXJtczogW3sga2luZDogJ2RlY2ltYWwnLCB0ZXh0OiBkZWMgfV0sXG4gICAgICB0YXJnZXRIdW5kcmVkdGhzOiB0YXJnZXQsXG4gICAgfTtcbiAgfVxuICBjb25zdCB0YXJnZXQgPSAxMiArICgoc2VlZCA+Pj4gNikgJSA4NSk7XG4gIHJldHVybiB7XG4gICAgaWQ6IGluZGV4ICsgMSxcbiAgICB0aWVyOiAnR3JhbmQgTWFzdGVyJyxcbiAgICBwYXRyb24sXG4gICAgbm90ZTogJ0ZpbGwgdGhlIGV4YWN0IGh1bmRyZWR0aHMgZnJhY3Rpb24gcmVxdWVzdGVkLicsXG4gICAgdGVybXM6IFt7IGtpbmQ6ICdmcmFjdGlvbicsIG51bTogdGFyZ2V0LCBkZW46IDEwMCB9XSxcbiAgICB0YXJnZXRIdW5kcmVkdGhzOiB0YXJnZXQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXREZWNpbWFsKGh1bmRyZWR0aHM6IG51bWJlcik6IHN0cmluZyB7XG4gIHJldHVybiAoaHVuZHJlZHRocyAvIDEwMCkudG9GaXhlZCgyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEVxdWF0aW9uU3VtbWFyeShjb21taXNzaW9uOiBDb21taXNzaW9uKTogc3RyaW5nIHtcbiAgY29uc3QgbGhzID0gY29tbWlzc2lvbi50ZXJtc1xuICAgIC5tYXAoKHQpID0+ICh0LmtpbmQgPT09ICdkZWNpbWFsJyA/IHQudGV4dCEgOiBgJHt0Lm51bX0vJHt0LmRlbn1gKSlcbiAgICAuam9pbignICsgJyk7XG4gIGNvbnN0IGRlYyA9IGZvcm1hdERlY2ltYWwoY29tbWlzc2lvbi50YXJnZXRIdW5kcmVkdGhzKTtcbiAgcmV0dXJuIGAke2xoc30gPSAke2NvbW1pc3Npb24udGFyZ2V0SHVuZHJlZHRoc30vMTAwID0gJHtkZWN9YDtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3RhaW5lZF9nbGFzc19kZWNpbWFsc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9jYXRoZWRyYWxfYmdtLm1wMycsXG4gICAgICBodW5kcmVkdGg6ICdhc3NldHMvYXVkaW8vcGxhY2VfaHVuZHJlZHRoLndhdicsXG4gICAgICB0ZW50aDogJ2Fzc2V0cy9hdWRpby9wbGFjZV90ZW50aC53YXYnLFxuICAgICAgc2NyYXBlOiAnYXNzZXRzL2F1ZGlvL3NjcmFwZV9lcmFzZS53YXYnLFxuICAgICAgY3JhY2s6ICdhc3NldHMvYXVkaW8vZ2xhc3NfY3JhY2sud2F2JyxcbiAgICAgIHdpbjogJ2Fzc2V0cy9hdWRpby9zdW5saWdodF93aW4ud2F2JyxcbiAgICAgIGdpZnQ6ICdhc3NldHMvYXVkaW8vZ2lmdF91bmxvY2sud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUh1bmRyZWR0aCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2h1bmRyZWR0aCcsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiA0MCB9KTtcbiAgfVxuXG4gIHBsYXlUZW50aCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RlbnRoJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNSwgbWluR2FwTXM6IDYwIH0pO1xuICB9XG5cbiAgcGxheVNjcmFwZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NjcmFwZScsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDgsIG1pbkdhcE1zOiA1MCB9KTtcbiAgfVxuXG4gIHBsYXlDcmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NyYWNrJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHBsYXlXaW4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3aW4nLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlHaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ2lmdCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41LCBqaXR0ZXI6IDAuMDQsIG1pbkdhcE1zOiAzMCB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N0YWluZWRfZ2xhc3NfZGVjaW1hbHNfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1BST0dSRVNTOiBTYXZlZFByb2dyZXNzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21taXNzaW9uSW5kZXg6IDAsXG4gIGNvbXBsZXRlZENvdW50OiAwLFxuICBzY29yZTogMCxcbiAgc3RyZWFrOiAwLFxuICB1bmxvY2tlZFJhcmVJZHM6IFtdLFxuICBndWlkZUVuYWJsZWQ6IHRydWUsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZWRQcm9ncmVzcz4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlZFByb2dyZXNzPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1BST0dSRVNTLCB1bmxvY2tlZFJhcmVJZHM6IFtdIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGNvbW1pc3Npb25JbmRleDpcbiAgICAgIE51bWJlci5pc0Zpbml0ZShyYXcuY29tbWlzc2lvbkluZGV4KSAmJiAocmF3LmNvbW1pc3Npb25JbmRleCBhcyBudW1iZXIpID49IDBcbiAgICAgICAgPyBNYXRoLmZsb29yKHJhdy5jb21taXNzaW9uSW5kZXggYXMgbnVtYmVyKVxuICAgICAgICA6IDAsXG4gICAgY29tcGxldGVkQ291bnQ6XG4gICAgICBOdW1iZXIuaXNGaW5pdGUocmF3LmNvbXBsZXRlZENvdW50KSAmJiAocmF3LmNvbXBsZXRlZENvdW50IGFzIG51bWJlcikgPj0gMFxuICAgICAgICA/IE1hdGguZmxvb3IocmF3LmNvbXBsZXRlZENvdW50IGFzIG51bWJlcilcbiAgICAgICAgOiAwLFxuICAgIHNjb3JlOlxuICAgICAgTnVtYmVyLmlzRmluaXRlKHJhdy5zY29yZSkgJiYgKHJhdy5zY29yZSBhcyBudW1iZXIpID49IDBcbiAgICAgICAgPyBNYXRoLmZsb29yKHJhdy5zY29yZSBhcyBudW1iZXIpXG4gICAgICAgIDogMCxcbiAgICBzdHJlYWs6XG4gICAgICBOdW1iZXIuaXNGaW5pdGUocmF3LnN0cmVhaykgJiYgKHJhdy5zdHJlYWsgYXMgbnVtYmVyKSA+PSAwXG4gICAgICAgID8gTWF0aC5mbG9vcihyYXcuc3RyZWFrIGFzIG51bWJlcilcbiAgICAgICAgOiAwLFxuICAgIHVubG9ja2VkUmFyZUlkczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRSYXJlSWRzKVxuICAgICAgPyByYXcudW5sb2NrZWRSYXJlSWRzLmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgZ3VpZGVFbmFibGVkOiB0eXBlb2YgcmF3Lmd1aWRlRW5hYmxlZCA9PT0gJ2Jvb2xlYW4nID8gcmF3Lmd1aWRlRW5hYmxlZCA6IHRydWUsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBwcm9ncmVzcyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVkUHJvZ3Jlc3MpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwge1xuICAgIGludGVydmFsTXM6IDEyMDAwLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCcnVzaE1vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRDb2xvckJ5SWQgfSBmcm9tICcuLi9jb21taXNzaW9ucyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTW9zYWljQ2FsbGJhY2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25HcmlkQ2hhbmdlZDogKHBhaW50ZWRDb3VudDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblBhaW50VGVudGg6ICgpID0+IHZvaWQ7XG4gIG9uUGFpbnRIdW5kcmVkdGg6ICgpID0+IHZvaWQ7XG4gIG9uU2NyYXBlOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtsZU1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBvcEZsYXNoIHtcbiAgY29sOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICB0OiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDcmFja1NlZ21lbnQge1xuICB4MTogbnVtYmVyO1xuICB5MTogbnVtYmVyO1xuICB4MjogbnVtYmVyO1xuICB5MjogbnVtYmVyO1xufVxuXG5jb25zdCBHUklEX1NJWkUgPSAxMDtcblxuZXhwb3J0IGNsYXNzIE1vc2FpY1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBNb3NhaWNDYWxsYmFja3M7XG5cbiAgLyoqIDEweDEwIGdyaWQgc3RvcmluZyBjb2xvciBJRCBvciBudWxsIChyb3ctbWFqb3I6IGdyaWRbcm93XVtjb2xdKSAqL1xuICBwcml2YXRlIGdyaWQ6IChzdHJpbmcgfCBudWxsKVtdW10gPSBbXTtcbiAgcHJpdmF0ZSBicnVzaE1vZGU6IEJydXNoTW9kZSA9ICd0ZW50aCc7XG4gIHByaXZhdGUgc2VsZWN0ZWRDb2xvcklkID0gJ3J1YnknO1xuICBwcml2YXRlIGludGVyYWN0aXZlRW5hYmxlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzVGl0bGVTaG93Y2FzZSA9IHRydWU7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5IGluIGNhbnZhcyBwaXhlbHNcbiAgcHJpdmF0ZSBib2FyZFggPSAwO1xuICBwcml2YXRlIGJvYXJkWSA9IDA7XG4gIHByaXZhdGUgYm9hcmRTaXplID0gNDAwO1xuICBwcml2YXRlIGNlbGxTaXplID0gNDA7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmcmFtZUdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYW5lR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdsYXNzT3ZlcmxheT86IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGxlYWRHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaG92ZXJHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3VuYmVhbUdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb2xMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcblxuICAvLyBJbnRlcmFjdGlvbiBzdGF0ZVxuICBwcml2YXRlIGhvdmVyQ29sID0gLTE7XG4gIHByaXZhdGUgaG92ZXJSb3cgPSAtMTtcbiAgcHJpdmF0ZSBpc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ0FjdGlvbjogJ3BhaW50JyB8ICdlcmFzZScgPSAncGFpbnQnO1xuICBwcml2YXRlIGxhc3REcmFnZ2VkS2V5ID0gJyc7XG5cbiAgLy8gVmlzdWFsIGVmZmVjdCBzdGF0ZVxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHBvcEZsYXNoZXM6IFBvcEZsYXNoW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlczogU3BhcmtsZU1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHdhcm5pbmdBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3YXJuaW5nVGltZXIgPSAwO1xuICBwcml2YXRlIHdhcm5pbmdQYW5lS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGNyYWNrU2VnbWVudHM6IENyYWNrU2VnbWVudFtdID0gW107XG4gIHByaXZhdGUgY3JhY2tBbHBoYSA9IDA7XG4gIHByaXZhdGUgc3VubGlnaHRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdW5saWdodEludGVuc2l0eSA9IDA7XG5cbiAgLy8gQm91bmQgcmVzaXplIGhhbmRsZXIgcmVmZXJlbmNlIGZvciBjbGVhbiB0ZWFyZG93blxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5yZWxheW91dCgpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTW9zYWljU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBjYWxsYmFja3M/OiBNb3NhaWNDYWxsYmFja3MgfSk6IHZvaWQge1xuICAgIGlmIChkYXRhPy5jYWxsYmFja3MpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzID0gZGF0YS5jYWxsYmFja3M7XG4gICAgfVxuICAgIHRoaXMuZ3JpZCA9IEFycmF5LmZyb20oeyBsZW5ndGg6IEdSSURfU0laRSB9LCAoKSA9PlxuICAgICAgQXJyYXk8c3RyaW5nIHwgbnVsbD4oR1JJRF9TSVpFKS5maWxsKG51bGwpXG4gICAgKTtcbiAgICB0aGlzLmhvdmVyQ29sID0gLTE7XG4gICAgdGhpcy5ob3ZlclJvdyA9IC0xO1xuICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgIHRoaXMud2FybmluZ0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMud2FybmluZ1RpbWVyID0gMDtcbiAgICB0aGlzLndhcm5pbmdQYW5lS2V5cy5jbGVhcigpO1xuICAgIHRoaXMuY3JhY2tTZWdtZW50cyA9IFtdO1xuICAgIHRoaXMuY3JhY2tBbHBoYSA9IDA7XG4gICAgdGhpcy5zdW5saWdodEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3VubGlnaHRJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMucG9wRmxhc2hlcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLmludGVyYWN0aXZlRW5hYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuaXNUaXRsZVNob3djYXNlID0gdHJ1ZTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXRoZWRyYWxfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NhdGhlZHJhbF93b3Jrc2hvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dsYXNzX3RleCcsICdhc3NldHMvYmFja2dyb3VuZHMvZ2xhc3NfdGV4dHVyZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyAxLiBBdG1vc3BoZXJpYyBDYXRoZWRyYWwgQmFja2Ryb3BcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2F0aGVkcmFsX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFN0b25lICYgQnJhc3MgRnJhbWUgR3JhcGhpY3NcbiAgICB0aGlzLmZyYW1lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIDMuIFN0YWluZWQtR2xhc3MgUGFuZXMgTGF5ZXJcbiAgICB0aGlzLnBhbmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gNC4gQW50aXF1ZSBTZWVkZWQgQ2F0aGVkcmFsIEdsYXNzIFN1cmZhY2UgT3ZlcmxheSAoY2xpcHBlZCB0byBib2FyZCBib3VuZHMpXG4gICAgdGhpcy5nbGFzc092ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgNDAwLCA0MDAsICdnbGFzc190ZXgnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldEFscGhhKDAuMDkpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLk5PUk1BTClcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIC8vIDUuIENyaXNwIEJsYWNrIExlYWQgQ2FtZXNcbiAgICB0aGlzLmxlYWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gNi4gSG92ZXIgUHJldmlldyBPdXRsaW5lXG4gICAgdGhpcy5ob3ZlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG5cbiAgICAvLyA3LiBDcmFjayAvIFdhcm5pbmcgLyBTcGFya2xlIEZYIExheWVyXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA4LiBSYWRpYW50IFN1bmxpZ2h0IEJlYW1zIExheWVyXG4gICAgdGhpcy5zdW5iZWFtR2Z4ID0gdGhpcy5hZGRcbiAgICAgIC5ncmFwaGljcygpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIC8vIDkuIFRlbnRoIENvbHVtbiBMYWJlbHMgKDAuMSAuLiAxLjApXG4gICAgdGhpcy5jb2xMYWJlbHMgPSBbXTtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSBjID09PSA5ID8gJzEuMCcgOiBgMC4ke2MgKyAxfWA7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBsYWJlbFRleHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTljYzg0JyxcbiAgICAgICAgICBzdHJva2U6ICcjMGMwZDExJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0RGVwdGgoNyk7XG4gICAgICB0aGlzLmNvbExhYmVscy5wdXNoKHR4dCk7XG4gICAgfVxuXG4gICAgLy8gU2VlZCBkZWNvcmF0aXZlIHNob3djYXNlIG1vc2FpYyB3aGlsZSBvbiB0aGUgVGl0bGUgb3ZlcmxheVxuICAgIHRoaXMuc2VlZFRpdGxlU2hvd2Nhc2VQYXR0ZXJuKCk7XG5cbiAgICAvLyBJbnB1dCBsaXN0ZW5lcnNcbiAgICB0aGlzLmlucHV0Lm1vdXNlPy5kaXNhYmxlQ29udGV4dE1lbnUoKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4gdGhpcy5vblBvaW50ZXJNb3ZlKHApKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4gdGhpcy5vblBvaW50ZXJEb3duKHApKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB0aGlzLm9uUG9pbnRlclVwKCkpO1xuICAgIHRoaXMuaW5wdXQub24oJ2dhbWVvdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmhvdmVyQ29sID0gLTE7XG4gICAgICB0aGlzLmhvdmVyUm93ID0gLTE7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0IGhvb2tcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZUJvdW5kKTtcbiAgICB9KTtcblxuICAgIC8vIFdhaXQgYSB0aWNrIGZvciBET00gbGF5b3V0IHRvIHNldHRsZSwgdGhlbiBsYXlvdXQgaW1tZWRpYXRlbHkgdG9vXG4gICAgdGhpcy5yZWxheW91dCgpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2MCwgKCkgPT4gdGhpcy5yZWxheW91dCgpKTtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRUaXRsZVNob3djYXNlUGF0dGVybigpOiB2b2lkIHtcbiAgICBjb25zdCBwYWxldHRlID0gWydydWJ5JywgJ2FtYmVyJywgJ3NhcHBoaXJlJywgJ2VtZXJhbGQnLCAnYW1ldGh5c3QnLCAndHVycXVvaXNlJ107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICBjb25zdCBkeCA9IE1hdGguYWJzKGMgLSA0LjUpO1xuICAgICAgICBjb25zdCBkeSA9IE1hdGguYWJzKHIgLSA0LjUpO1xuICAgICAgICBjb25zdCBkaXN0ID0gZHggKyBkeTtcbiAgICAgICAgaWYgKGRpc3QgPD0gNi4yKSB7XG4gICAgICAgICAgY29uc3QgaWR4ID0gTWF0aC5mbG9vcihkaXN0KSAlIHBhbGV0dGUubGVuZ3RoO1xuICAgICAgICAgIHRoaXMuZ3JpZFtyXVtjXSA9IHBhbGV0dGVbaWR4XTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmdyaWRbcl1bY10gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5pc1RpdGxlU2hvd2Nhc2UgPSBmYWxzZTtcbiAgICB0aGlzLmludGVyYWN0aXZlRW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5jbGVhckJvYXJkKHRydWUpO1xuICAgIHRoaXMucmVsYXlvdXQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRJbnRlcmFjdGl2ZShlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pbnRlcmFjdGl2ZUVuYWJsZWQgPSBlbmFibGVkO1xuICAgIGlmICghZW5hYmxlZCkge1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgICB0aGlzLmhvdmVyQ29sID0gLTE7XG4gICAgICB0aGlzLmhvdmVyUm93ID0gLTE7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEJydXNoTW9kZShtb2RlOiBCcnVzaE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmJydXNoTW9kZSA9IG1vZGU7XG4gIH1cblxuICBwdWJsaWMgc2V0U2VsZWN0ZWRDb2xvcihjb2xvcklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQ29sb3JJZCA9IGNvbG9ySWQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0UGFpbnRlZENvdW50KCk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfU0laRTsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgIGlmICh0aGlzLmdyaWRbcl1bY10gIT09IG51bGwpIGNvdW50Kys7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckJvYXJkKHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICB0aGlzLmdyaWRbcl1bY10gPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNsZWFyRmVlZGJhY2tFZmZlY3RzKCk7XG4gICAgdGhpcy5yZWRyYXdQYW5lcygpO1xuICAgIGlmICghc2lsZW50KSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TY3JhcGUoKTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uR3JpZENoYW5nZWQoMCk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJGZWVkYmFja0VmZmVjdHMoKTogdm9pZCB7XG4gICAgdGhpcy53YXJuaW5nQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy53YXJuaW5nVGltZXIgPSAwO1xuICAgIHRoaXMud2FybmluZ1BhbmVLZXlzLmNsZWFyKCk7XG4gICAgdGhpcy5jcmFja1NlZ21lbnRzID0gW107XG4gICAgdGhpcy5jcmFja0FscGhhID0gMDtcbiAgICB0aGlzLnN1bmxpZ2h0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zdW5saWdodEludGVuc2l0eSA9IDA7XG4gIH1cblxuICBwdWJsaWMgcGFpbnRDb2x1bW5EaXJlY3QoY29sOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9TSVpFKSByZXR1cm47XG4gICAgdGhpcy5jbGVhcldhcm5pbmdPbmx5KCk7XG4gICAgY29uc3QgY29sb3JJZCA9IHRoaXMuYnJ1c2hNb2RlID09PSAnc2NyYXBlJyA/IG51bGwgOiB0aGlzLnNlbGVjdGVkQ29sb3JJZDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfU0laRTsgcisrKSB7XG4gICAgICB0aGlzLmdyaWRbcl1bY29sXSA9IGNvbG9ySWQ7XG4gICAgICBpZiAoY29sb3JJZCkge1xuICAgICAgICB0aGlzLmFkZFBvcEZsYXNoKGNvbCwgciwgZ2V0Q29sb3JCeUlkKGNvbG9ySWQpLmdsb3dIZXgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY29sb3JJZCkge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUGFpbnRUZW50aCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TY3JhcGUoKTtcbiAgICB9XG4gICAgdGhpcy5yZWRyYXdQYW5lcygpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vbkdyaWRDaGFuZ2VkKHRoaXMuZ2V0UGFpbnRlZENvdW50KCkpO1xuICB9XG5cbiAgcHVibGljIHBhaW50Q2VsbERpcmVjdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9TSVpFIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfU0laRSkgcmV0dXJuO1xuICAgIHRoaXMuY2xlYXJXYXJuaW5nT25seSgpO1xuICAgIGNvbnN0IGNvbG9ySWQgPSB0aGlzLmJydXNoTW9kZSA9PT0gJ3NjcmFwZScgPyBudWxsIDogdGhpcy5zZWxlY3RlZENvbG9ySWQ7XG4gICAgdGhpcy5ncmlkW3Jvd11bY29sXSA9IGNvbG9ySWQ7XG4gICAgaWYgKGNvbG9ySWQpIHtcbiAgICAgIHRoaXMuYWRkUG9wRmxhc2goY29sLCByb3csIGdldENvbG9yQnlJZChjb2xvcklkKS5nbG93SGV4KTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblBhaW50SHVuZHJlZHRoKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjcmFwZSgpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd1BhbmVzKCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uR3JpZENoYW5nZWQodGhpcy5nZXRQYWludGVkQ291bnQoKSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyV2FybmluZ09ubHkoKTogdm9pZCB7XG4gICAgdGhpcy53YXJuaW5nQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy53YXJuaW5nUGFuZUtleXMuY2xlYXIoKTtcbiAgfVxuXG4gIC8qKiBDYWxsZWQgd2hlbiB0aGUgcGxheWVyIHN1Ym1pdHMgYSB3cm9uZyB0b3RhbDogc29mdCBjcmFjayBsaW5lcyArIGFtYmVyIHdhcm5pbmcgcHVsc2UgKi9cbiAgcHVibGljIHRyaWdnZXJDcmFja1dhcm5pbmcodGFyZ2V0SHVuZHJlZHRoczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFpbnRlZENvb3JkczogQXJyYXk8eyBjOiBudW1iZXI7IHI6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFtyXVtjXSAhPT0gbnVsbCkge1xuICAgICAgICAgIHBhaW50ZWRDb29yZHMucHVzaCh7IGMsIHIgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLndhcm5pbmdBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMud2FybmluZ1RpbWVyID0gMDtcbiAgICB0aGlzLndhcm5pbmdQYW5lS2V5cy5jbGVhcigpO1xuXG4gICAgaWYgKHBhaW50ZWRDb29yZHMubGVuZ3RoID4gdGFyZ2V0SHVuZHJlZHRocykge1xuICAgICAgLy8gUHVsc2UgdGhlIGV4Y2VzcyBwYW5lcyBpbiBzb2Z0IGFtYmVyXG4gICAgICBjb25zdCBleGNlc3MgPSBwYWludGVkQ29vcmRzLnNsaWNlKHRhcmdldEh1bmRyZWR0aHMpO1xuICAgICAgZm9yIChjb25zdCBwIG9mIGV4Y2Vzcykge1xuICAgICAgICB0aGlzLndhcm5pbmdQYW5lS2V5cy5hZGQoYCR7cC5jfSwke3Aucn1gKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHBhaW50ZWRDb29yZHMubGVuZ3RoID4gMCkge1xuICAgICAgLy8gUHVsc2UgcGFpbnRlZCBwYW5lcyBzb2Z0bHkgdG8gaW52aXRlIGFkZGluZyBtb3JlXG4gICAgICBmb3IgKGNvbnN0IHAgb2YgcGFpbnRlZENvb3Jkcykge1xuICAgICAgICB0aGlzLndhcm5pbmdQYW5lS2V5cy5hZGQoYCR7cC5jfSwke3Aucn1gKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRW1wdHkgZ3JpZDogcHVsc2UgdGhlIGZpcnN0IGNvbHVtbiBsaWdodGx5IGFzIGEgaGludFxuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgICB0aGlzLndhcm5pbmdQYW5lS2V5cy5hZGQoYDAsJHtyfWApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdlbmVyYXRlIGRlbGljYXRlIGJyYW5jaGluZyBnbGFzcyBjcmFja3MgYWNyb3NzIHRoZSBjZW50ZXIgb2YgdGhlIHdpbmRvd1xuICAgIHRoaXMuY3JhY2tTZWdtZW50cyA9IFtdO1xuICAgIHRoaXMuY3JhY2tBbHBoYSA9IDAuOTI7XG4gICAgY29uc3QgY3ggPSB0aGlzLmJvYXJkWCArIHRoaXMuYm9hcmRTaXplICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5ib2FyZFkgKyB0aGlzLmJvYXJkU2l6ZSAqIDAuNTtcbiAgICBjb25zdCBicmFuY2hlcyA9IDU7XG4gICAgZm9yIChsZXQgYiA9IDA7IGIgPCBicmFuY2hlczsgYisrKSB7XG4gICAgICBsZXQgYW5nbGUgPSAoYiAvIGJyYW5jaGVzKSAqIE1hdGguUEkgKiAyICsgMC4zNTtcbiAgICAgIGxldCBweCA9IGN4ICsgTWF0aC5jb3MoYW5nbGUpICogKHRoaXMuYm9hcmRTaXplICogMC4wNCk7XG4gICAgICBsZXQgcHkgPSBjeSArIE1hdGguc2luKGFuZ2xlKSAqICh0aGlzLmJvYXJkU2l6ZSAqIDAuMDQpO1xuICAgICAgY29uc3Qgc3RlcHMgPSA0O1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdGVwczsgcysrKSB7XG4gICAgICAgIGFuZ2xlICs9ICgocyAlIDIgPT09IDAgPyAxIDogLTEpICogMC4zMik7XG4gICAgICAgIGNvbnN0IGxlbiA9IHRoaXMuYm9hcmRTaXplICogKDAuMDggKyBzICogMC4wMjUpO1xuICAgICAgICBjb25zdCBueCA9IHB4ICsgTWF0aC5jb3MoYW5nbGUpICogbGVuO1xuICAgICAgICBjb25zdCBueSA9IHB5ICsgTWF0aC5zaW4oYW5nbGUpICogbGVuO1xuICAgICAgICB0aGlzLmNyYWNrU2VnbWVudHMucHVzaCh7IHgxOiBweCwgeTE6IHB5LCB4MjogbngsIHkyOiBueSB9KTtcbiAgICAgICAgcHggPSBueDtcbiAgICAgICAgcHkgPSBueTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvKiogQ2FsbGVkIHdoZW4gdGhlIHBhaW50ZWQgYXJlYSBtYXRjaGVzIHRoZSBleGFjdCBkZWNpbWFsL2ZyYWN0aW9uIGNvbW1pc3Npb24gKi9cbiAgcHVibGljIHRyaWdnZXJTdW5saWdodFJldmVhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyV2FybmluZ09ubHkoKTtcbiAgICB0aGlzLmNyYWNrQWxwaGEgPSAwO1xuICAgIHRoaXMuc3VubGlnaHRBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuc3VubGlnaHRJbnRlbnNpdHkgPSAwLjA1O1xuXG4gICAgLy8gQnVyc3Qgb2YgcmFkaWFudCBnb2xkZW4gc3BhcmtsZXMgYWNyb3NzIHBhaW50ZWQgcGFuZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMuc3Bhd25TcGFya2xlKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya2xlKGJ1cnN0ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCB4ID0gdGhpcy5ib2FyZFggKyBNYXRoLnJhbmRvbSgpICogdGhpcy5ib2FyZFNpemU7XG4gICAgY29uc3QgeSA9IHRoaXMuYm9hcmRZICsgTWF0aC5yYW5kb20oKSAqIHRoaXMuYm9hcmRTaXplO1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGZmZjRjMiwgMHhmZmUwODIsIDB4ZmZmZmZmLCAweDk5ZjJmZiwgMHhmZmIzZDldO1xuICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAoYnVyc3QgPyA0OCA6IDE2KSxcbiAgICAgIHZ5OiAtMTQgLSBNYXRoLnJhbmRvbSgpICogKGJ1cnN0ID8gNDYgOiAyMiksXG4gICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIChidXJzdCA/IDQuNSA6IDMpLFxuICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAxLjAsXG4gICAgICBjb2xvcjogY29sb3JzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNvbG9ycy5sZW5ndGgpXSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkUG9wRmxhc2goY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb3BGbGFzaGVzLnB1c2goeyBjb2wsIHJvdywgdDogMCwgY29sb3IgfSk7XG4gIH1cblxuICBwdWJsaWMgcmVsYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGlmICh3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgICBjb25zdCB0ZXhXID0gdGhpcy5iZ0ltYWdlLndpZHRoIHx8IDIwNDg7XG4gICAgICBjb25zdCB0ZXhIID0gdGhpcy5iZ0ltYWdlLmhlaWdodCB8fCAxMDI0O1xuICAgICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0ZXhXLCBoIC8gdGV4SCk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gTWVhc3VyZSB0aGUgRE9NIGNlbnRlciBwbGF5IHNsb3QgKCN3aW5kb3ctc2xvdCkgc28gdGhlIDEweDEwIHdpbmRvdyBuZXZlciBvdmVybGFwcyBIVUQgcGFuZWxzXG4gICAgY29uc3Qgc2xvdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbmRvdy1zbG90Jyk7XG4gICAgbGV0IHNsb3RMZWZ0ID0gMjgwO1xuICAgIGxldCBzbG90VG9wID0gNjQ7XG4gICAgbGV0IHNsb3RXID0gTWF0aC5tYXgoMjAwLCB3IC0gNTQwKTtcbiAgICBsZXQgc2xvdEggPSBNYXRoLm1heCgyMDAsIGggLSA4MCk7XG5cbiAgICBpZiAoc2xvdEVsKSB7XG4gICAgICBjb25zdCByZWN0ID0gc2xvdEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHJlY3Qud2lkdGggPiA4MCAmJiByZWN0LmhlaWdodCA+IDgwKSB7XG4gICAgICAgIHNsb3RMZWZ0ID0gcmVjdC5sZWZ0O1xuICAgICAgICBzbG90VG9wID0gcmVjdC50b3A7XG4gICAgICAgIHNsb3RXID0gcmVjdC53aWR0aDtcbiAgICAgICAgc2xvdEggPSByZWN0LmhlaWdodDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBsYWJlbFBhZFRvcCA9IDMwO1xuICAgIGNvbnN0IGZyYW1lUGFkID0gMTg7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMTYwLCBzbG90VyAtIGZyYW1lUGFkICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBzbG90SCAtIGZyYW1lUGFkICogMiAtIGxhYmVsUGFkVG9wKTtcbiAgICBjb25zdCByYXdTaXplID0gTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgsIDU0MCk7XG4gICAgLy8gS2VlcCBjZWxsU2l6ZSBhbiBpbnRlZ2VyIHNvIGNyaXNwIGJsYWNrIGxlYWQgbGluZXMgbmV2ZXIgYmx1ciBhY3Jvc3Mgc3VicGl4ZWxzXG4gICAgdGhpcy5jZWxsU2l6ZSA9IE1hdGgubWF4KDE2LCBNYXRoLmZsb29yKHJhd1NpemUgLyBHUklEX1NJWkUpKTtcbiAgICB0aGlzLmJvYXJkU2l6ZSA9IHRoaXMuY2VsbFNpemUgKiBHUklEX1NJWkU7XG4gICAgdGhpcy5ib2FyZFggPSBNYXRoLnJvdW5kKHNsb3RMZWZ0ICsgKHNsb3RXIC0gdGhpcy5ib2FyZFNpemUpICogMC41KTtcbiAgICB0aGlzLmJvYXJkWSA9IE1hdGgucm91bmQoc2xvdFRvcCArIGxhYmVsUGFkVG9wICsgKHNsb3RIIC0gbGFiZWxQYWRUb3AgLSB0aGlzLmJvYXJkU2l6ZSkgKiAwLjUpO1xuXG4gICAgaWYgKHRoaXMuZ2xhc3NPdmVybGF5KSB7XG4gICAgICB0aGlzLmdsYXNzT3ZlcmxheS5zZXRQb3NpdGlvbih0aGlzLmJvYXJkWCwgdGhpcy5ib2FyZFkpO1xuICAgICAgdGhpcy5nbGFzc092ZXJsYXkuc2V0U2l6ZSh0aGlzLmJvYXJkU2l6ZSwgdGhpcy5ib2FyZFNpemUpO1xuICAgICAgdGhpcy5nbGFzc092ZXJsYXkuc2V0VGlsZVNjYWxlKDAuNDIsIDAuNDIpO1xuICAgIH1cblxuICAgIC8vIFJlcG9zaXRpb24gdGVudGggbGFiZWxzIGNsZWFubHkgYWJvdmUgdGhlIHN0b25lIGZyYW1lIGJlemVsXG4gICAgY29uc3QgbGFiZWxGb250UHggPSB0aGlzLmNlbGxTaXplIDwgMjggPyAxMCA6IDEyO1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuY29sTGFiZWxzW2NdO1xuICAgICAgaWYgKHR4dCkge1xuICAgICAgICB0eHQuc2V0Rm9udFNpemUobGFiZWxGb250UHgpO1xuICAgICAgICB0eHQuc2V0UG9zaXRpb24oXG4gICAgICAgICAgdGhpcy5ib2FyZFggKyBjICogdGhpcy5jZWxsU2l6ZSArIHRoaXMuY2VsbFNpemUgKiAwLjUsXG4gICAgICAgICAgdGhpcy5ib2FyZFkgLSAxN1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd1N0b25lRnJhbWUoKTtcbiAgICB0aGlzLnJlZHJhd1BhbmVzKCk7XG4gICAgdGhpcy5kcmF3TGVhZEdyaWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0b25lRnJhbWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmZyYW1lR2Z4KSByZXR1cm47XG4gICAgY29uc3QgZyA9IHRoaXMuZnJhbWVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgcGFkID0gMTQ7XG4gICAgY29uc3QgZnggPSB0aGlzLmJvYXJkWCAtIHBhZDtcbiAgICBjb25zdCBmeSA9IHRoaXMuYm9hcmRZIC0gcGFkO1xuICAgIGNvbnN0IGZ3ID0gdGhpcy5ib2FyZFNpemUgKyBwYWQgKiAyO1xuICAgIGNvbnN0IGZoID0gdGhpcy5ib2FyZFNpemUgKyBwYWQgKiAyO1xuXG4gICAgLy8gU29mdCBvdXRlciBzaGFkb3dcbiAgICBnLmZpbGxTdHlsZSgweDA1MDQwOCwgMC43Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZnggLSA2LCBmeSAtIDQsIGZ3ICsgMTIsIGZoICsgMTQsIDE0KTtcblxuICAgIC8vIENhcnZlZCBkYXJrIGdvdGhpYyBzdG9uZSBzdXJyb3VuZFxuICAgIGcuZmlsbFN0eWxlKDB4MjQxZjJiLCAwLjk2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChmeCwgZnksIGZ3LCBmaCwgMTApO1xuXG4gICAgLy8gU3VidGxlIHN0b25lIGlubmVyIGJldmVsICYgZ2lsZGVkIGJyYXNzIHRyaW1cbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZDRhODUzLCAwLjg1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGZ4ICsgMiwgZnkgKyAyLCBmdyAtIDQsIGZoIC0gNCwgOCk7XG5cbiAgICAvLyBDb3JuZXIgYnJhc3Mgcml2ZXRzIC8gcm9zZXR0ZXNcbiAgICBjb25zdCBjb3JuZXJzID0gW1xuICAgICAgW2Z4ICsgNywgZnkgKyA3XSxcbiAgICAgIFtmeCArIGZ3IC0gNywgZnkgKyA3XSxcbiAgICAgIFtmeCArIDcsIGZ5ICsgZmggLSA3XSxcbiAgICAgIFtmeCArIGZ3IC0gNywgZnkgKyBmaCAtIDddLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbY3gsIGN5XSBvZiBjb3JuZXJzKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGYwYzk2ZSwgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCAzKTtcbiAgICAgIGcubGluZVN0eWxlKDEsIDB4MGMwZDExLCAwLjkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCAzKTtcbiAgICB9XG5cbiAgICAvLyBEYXJrIHJlY2Vzc2VkIGJhY2tpbmcgYmVoaW5kIHRoZSAxMHgxMCBnbGFzcyBwYW5lc1xuICAgIGcuZmlsbFN0eWxlKDB4MGMwZDEyLCAxKTtcbiAgICBnLmZpbGxSZWN0KHRoaXMuYm9hcmRYIC0gMiwgdGhpcy5ib2FyZFkgLSAyLCB0aGlzLmJvYXJkU2l6ZSArIDQsIHRoaXMuYm9hcmRTaXplICsgNCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1BhbmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wYW5lR2Z4KSByZXR1cm47XG4gICAgY29uc3QgZyA9IHRoaXMucGFuZUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBjcyA9IHRoaXMuY2VsbFNpemU7XG4gICAgY29uc3Qgc3VuQm9vc3QgPSB0aGlzLnN1bmxpZ2h0QWN0aXZlID8gMC4yNSAqIHRoaXMuc3VubGlnaHRJbnRlbnNpdHkgOiAwO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICBjb25zdCBweCA9IHRoaXMuYm9hcmRYICsgYyAqIGNzO1xuICAgICAgICBjb25zdCBweSA9IHRoaXMuYm9hcmRZICsgciAqIGNzO1xuICAgICAgICBjb25zdCBjb2xvcklkID0gdGhpcy5ncmlkW3JdW2NdO1xuXG4gICAgICAgIGlmIChjb2xvcklkID09PSBudWxsKSB7XG4gICAgICAgICAgLy8gVW5wYWludGVkIGZyb3N0ZWQgY2F0aGVkcmFsIGxlYWQtZ2xhc3NcbiAgICAgICAgICBjb25zdCBjaGVja2VyVGludCA9IChyICsgYykgJSAyID09PSAwID8gMHgxYjFlMmMgOiAweDE3MWEyNjtcbiAgICAgICAgICBnLmZpbGxTdHlsZShjaGVja2VyVGludCwgMC45NCk7XG4gICAgICAgICAgZy5maWxsUmVjdChweCArIDEsIHB5ICsgMSwgY3MgLSAyLCBjcyAtIDIpO1xuICAgICAgICAgIC8vIFZlcnkgZmFpbnQgdG9wIGJldmVsXG4gICAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMDQpO1xuICAgICAgICAgIGcuZmlsbFJlY3QocHggKyAyLCBweSArIDIsIGNzIC0gNCwgTWF0aC5tYXgoMiwgY3MgKiAwLjIyKSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgZ2MgPSBnZXRDb2xvckJ5SWQoY29sb3JJZCk7XG4gICAgICAgICAgLy8gUmljaCBqZXdlbCBiYXNlXG4gICAgICAgICAgZy5maWxsU3R5bGUoZ2MuaGV4LCAwLjk2KTtcbiAgICAgICAgICBnLmZpbGxSZWN0KHB4ICsgMSwgcHkgKyAxLCBjcyAtIDIsIGNzIC0gMik7XG5cbiAgICAgICAgICAvLyBJbm5lciBsdW1pbm91cyBzdGFpbmVkLWdsYXNzIGNvcmUgZ2xvd1xuICAgICAgICAgIGNvbnN0IGluc2V0ID0gTWF0aC5tYXgoMywgTWF0aC5mbG9vcihjcyAqIDAuMTQpKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZShnYy5nbG93SGV4LCAwLjM4ICsgc3VuQm9vc3QpO1xuICAgICAgICAgIGcuZmlsbFJlY3QocHggKyBpbnNldCwgcHkgKyBpbnNldCwgY3MgLSBpbnNldCAqIDIsIGNzIC0gaW5zZXQgKiAyKTtcblxuICAgICAgICAgIC8vIFVwcGVyLWxlZnQgZ2xhc3MgZmFjZXQgc2hlZW5cbiAgICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC4yMiArIHN1bkJvb3N0ICogMC42KTtcbiAgICAgICAgICBnLmZpbGxUcmlhbmdsZShcbiAgICAgICAgICAgIHB4ICsgMixcbiAgICAgICAgICAgIHB5ICsgMixcbiAgICAgICAgICAgIHB4ICsgY3MgKiAwLjY1LFxuICAgICAgICAgICAgcHkgKyAyLFxuICAgICAgICAgICAgcHggKyAyLFxuICAgICAgICAgICAgcHkgKyBjcyAqIDAuNTVcbiAgICAgICAgICApO1xuXG4gICAgICAgICAgLy8gQm90dG9tLXJpZ2h0IHN1YnRsZSBkZXB0aCBzaGFkb3cgaW5zaWRlIHRoZSBsZWFkIGNhbWVcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDA4MDcwZCwgMC4yNCk7XG4gICAgICAgICAgZy5maWxsUmVjdChweCArIDIsIHB5ICsgY3MgLSBNYXRoLm1heCgzLCBjcyAqIDAuMTQpLCBjcyAtIDQsIE1hdGgubWF4KDIsIGNzICogMC4xMikpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGVhZEdyaWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxlYWRHZngpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5sZWFkR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGJ4ID0gdGhpcy5ib2FyZFg7XG4gICAgY29uc3QgYnkgPSB0aGlzLmJvYXJkWTtcbiAgICBjb25zdCBicyA9IHRoaXMuYm9hcmRTaXplO1xuICAgIGNvbnN0IGNzID0gdGhpcy5jZWxsU2l6ZTtcblxuICAgIC8vIEhvcml6b250YWwgbGVhZCBsaW5lcyAoaHVuZHJlZHRocyByb3dzKVxuICAgIGcubGluZVN0eWxlKDIsIDB4MGEwYjBmLCAwLjk4KTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8PSBHUklEX1NJWkU7IHIrKykge1xuICAgICAgY29uc3QgeSA9IGJ5ICsgciAqIGNzO1xuICAgICAgZy5saW5lQmV0d2VlbihieCwgeSwgYnggKyBicywgeSk7XG4gICAgfVxuXG4gICAgLy8gVmVydGljYWwgbGVhZCBsaW5lcyAoc2xpZ2h0bHkgdGhpY2tlciBzbyAxMCB0ZW50aHMgY29sdW1ucyByZWFkIGVmZm9ydGxlc3NseSEpXG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPD0gR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgIGNvbnN0IHggPSBieCArIGMgKiBjcztcbiAgICAgIGNvbnN0IGlzT3V0ZXIgPSBjID09PSAwIHx8IGMgPT09IEdSSURfU0laRTtcbiAgICAgIGcubGluZVN0eWxlKGlzT3V0ZXIgPyA0IDogMywgMHgwYTBiMGYsIDEpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4LCBieSwgeCwgYnkgKyBicyk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgY3Jpc3AgZGFyayBsZWFkIGJvcmRlclxuICAgIGcubGluZVN0eWxlKDQsIDB4MDgwOTBjLCAxKTtcbiAgICBnLnN0cm9rZVJlY3QoYngsIGJ5LCBicywgYnMpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2ludGVyVG9DZWxsKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHAueCAtIHRoaXMuYm9hcmRYKSAvIHRoaXMuY2VsbFNpemUpO1xuICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoKHAueSAtIHRoaXMuYm9hcmRZKSAvIHRoaXMuY2VsbFNpemUpO1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX1NJWkUgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9TSVpFKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIHsgY29sLCByb3cgfTtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZShwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pbnRlcmFjdGl2ZUVuYWJsZWQpIHJldHVybjtcbiAgICBjb25zdCBjZWxsID0gdGhpcy5wb2ludGVyVG9DZWxsKHApO1xuICAgIGlmICghY2VsbCkge1xuICAgICAgdGhpcy5ob3ZlckNvbCA9IC0xO1xuICAgICAgdGhpcy5ob3ZlclJvdyA9IC0xO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmhvdmVyQ29sID0gY2VsbC5jb2w7XG4gICAgdGhpcy5ob3ZlclJvdyA9IGNlbGwucm93O1xuXG4gICAgaWYgKHRoaXMuaXNQb2ludGVyRG93bikge1xuICAgICAgdGhpcy5hcHBseUJydXNoQXQoY2VsbC5jb2wsIGNlbGwucm93LCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlckRvd24ocDogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW50ZXJhY3RpdmVFbmFibGVkKSByZXR1cm47XG4gICAgY29uc3QgY2VsbCA9IHRoaXMucG9pbnRlclRvQ2VsbChwKTtcbiAgICBpZiAoIWNlbGwpIHJldHVybjtcblxuICAgIHRoaXMuaG92ZXJDb2wgPSBjZWxsLmNvbDtcbiAgICB0aGlzLmhvdmVyUm93ID0gY2VsbC5yb3c7XG4gICAgdGhpcy5pc1BvaW50ZXJEb3duID0gdHJ1ZTtcbiAgICB0aGlzLmxhc3REcmFnZ2VkS2V5ID0gJyc7XG5cbiAgICAvLyBEZXRlcm1pbmUgZ2VzdHVyZSBpbnRlbnQgKHBhaW50IHZzIGVyYXNlKSBvbiBpbml0aWFsIHRhcFxuICAgIGNvbnN0IGZvcmNlRXJhc2UgPSBwLnJpZ2h0QnV0dG9uRG93bigpIHx8IHRoaXMuYnJ1c2hNb2RlID09PSAnc2NyYXBlJztcbiAgICBpZiAoZm9yY2VFcmFzZSkge1xuICAgICAgdGhpcy5kcmFnQWN0aW9uID0gJ2VyYXNlJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuYnJ1c2hNb2RlID09PSAndGVudGgnKSB7XG4gICAgICAvLyBJZiB0aGUgZW50aXJlIGNvbHVtbiBpcyBhbHJlYWR5IHBhaW50ZWQgd2l0aCB0aGUgZXhhY3Qgc2VsZWN0ZWQgY29sb3IsIHRvZ2dsZSBpdCBvZmZcbiAgICAgIGxldCBhbGxTYW1lID0gdHJ1ZTtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFtyXVtjZWxsLmNvbF0gIT09IHRoaXMuc2VsZWN0ZWRDb2xvcklkKSB7XG4gICAgICAgICAgYWxsU2FtZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdBY3Rpb24gPSBhbGxTYW1lID8gJ2VyYXNlJyA6ICdwYWludCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEh1bmRyZWR0aHMgbW9kZTogdG9nZ2xlIG9mZiBpZiBjbGlja2luZyB0aGUgc2FtZSBjb2xvclxuICAgICAgdGhpcy5kcmFnQWN0aW9uID1cbiAgICAgICAgdGhpcy5ncmlkW2NlbGwucm93XVtjZWxsLmNvbF0gPT09IHRoaXMuc2VsZWN0ZWRDb2xvcklkID8gJ2VyYXNlJyA6ICdwYWludCc7XG4gICAgfVxuXG4gICAgdGhpcy5hcHBseUJydXNoQXQoY2VsbC5jb2wsIGNlbGwucm93LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlclVwKCk6IHZvaWQge1xuICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgIHRoaXMubGFzdERyYWdnZWRLZXkgPSAnJztcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlCcnVzaEF0KGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgaXNEcmFnOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZWZmZWN0aXZlTW9kZTogQnJ1c2hNb2RlID1cbiAgICAgIHRoaXMuZHJhZ0FjdGlvbiA9PT0gJ2VyYXNlJyAmJiB0aGlzLmJydXNoTW9kZSAhPT0gJ3RlbnRoJyA/ICdzY3JhcGUnIDogdGhpcy5icnVzaE1vZGU7XG5cbiAgICBpZiAoZWZmZWN0aXZlTW9kZSA9PT0gJ3RlbnRoJykge1xuICAgICAgY29uc3Qga2V5ID0gYGNvbDoke2NvbH1gO1xuICAgICAgaWYgKGlzRHJhZyAmJiB0aGlzLmxhc3REcmFnZ2VkS2V5ID09PSBrZXkpIHJldHVybjtcbiAgICAgIHRoaXMubGFzdERyYWdnZWRLZXkgPSBrZXk7XG5cbiAgICAgIHRoaXMuY2xlYXJXYXJuaW5nT25seSgpO1xuICAgICAgY29uc3QgdGFyZ2V0Q29sb3IgPSB0aGlzLmRyYWdBY3Rpb24gPT09ICdlcmFzZScgPyBudWxsIDogdGhpcy5zZWxlY3RlZENvbG9ySWQ7XG4gICAgICBsZXQgY2hhbmdlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgICBpZiAodGhpcy5ncmlkW3JdW2NvbF0gIT09IHRhcmdldENvbG9yKSB7XG4gICAgICAgICAgdGhpcy5ncmlkW3JdW2NvbF0gPSB0YXJnZXRDb2xvcjtcbiAgICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgICAgICBpZiAodGFyZ2V0Q29sb3IpIHtcbiAgICAgICAgICAgIHRoaXMuYWRkUG9wRmxhc2goY29sLCByLCBnZXRDb2xvckJ5SWQodGFyZ2V0Q29sb3IpLmdsb3dIZXgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGNoYW5nZWQpIHtcbiAgICAgICAgaWYgKHRhcmdldENvbG9yKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUGFpbnRUZW50aCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjcmFwZSgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVkcmF3UGFuZXMoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uR3JpZENoYW5nZWQodGhpcy5nZXRQYWludGVkQ291bnQoKSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU2luZ2xlLXBhbmUgKGh1bmRyZWR0aCBvciBzY3JhcGUpXG4gICAgY29uc3Qga2V5ID0gYCR7Y29sfSwke3Jvd31gO1xuICAgIGlmIChpc0RyYWcgJiYgdGhpcy5sYXN0RHJhZ2dlZEtleSA9PT0ga2V5KSByZXR1cm47XG4gICAgdGhpcy5sYXN0RHJhZ2dlZEtleSA9IGtleTtcblxuICAgIGNvbnN0IHRhcmdldENvbG9yID0gdGhpcy5kcmFnQWN0aW9uID09PSAnZXJhc2UnID8gbnVsbCA6IHRoaXMuc2VsZWN0ZWRDb2xvcklkO1xuICAgIGlmICh0aGlzLmdyaWRbcm93XVtjb2xdICE9PSB0YXJnZXRDb2xvcikge1xuICAgICAgdGhpcy5jbGVhcldhcm5pbmdPbmx5KCk7XG4gICAgICB0aGlzLmdyaWRbcm93XVtjb2xdID0gdGFyZ2V0Q29sb3I7XG4gICAgICBpZiAodGFyZ2V0Q29sb3IpIHtcbiAgICAgICAgdGhpcy5hZGRQb3BGbGFzaChjb2wsIHJvdywgZ2V0Q29sb3JCeUlkKHRhcmdldENvbG9yKS5nbG93SGV4KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uUGFpbnRIdW5kcmVkdGgoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjcmFwZSgpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWRyYXdQYW5lcygpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uR3JpZENoYW5nZWQodGhpcy5nZXRQYWludGVkQ291bnQoKSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHRTZWM7XG5cbiAgICAvLyBVcGRhdGUgcG9wIGZsYXNoZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wb3BGbGFzaGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnBvcEZsYXNoZXNbaV0udCArPSBkdFNlYyAqIDQuNTtcbiAgICAgIGlmICh0aGlzLnBvcEZsYXNoZXNbaV0udCA+PSAxKSB7XG4gICAgICAgIHRoaXMucG9wRmxhc2hlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHdhcm5pbmcgYW1iZXIgcHVsc2UgJiBjcmFjayBmYWRlXG4gICAgaWYgKHRoaXMud2FybmluZ0FjdGl2ZSkge1xuICAgICAgdGhpcy53YXJuaW5nVGltZXIgKz0gZHRTZWM7XG4gICAgfVxuICAgIGlmICh0aGlzLmNyYWNrQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLmNyYWNrQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmNyYWNrQWxwaGEgLSBkdFNlYyAqIDAuNTUpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzdW5saWdodCByZXZlYWwgYmVhbXMgJiBzcGFya2xlc1xuICAgIGlmICh0aGlzLnN1bmxpZ2h0QWN0aXZlKSB7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5zdW5saWdodEludGVuc2l0eTtcbiAgICAgIHRoaXMuc3VubGlnaHRJbnRlbnNpdHkgPSBNYXRoLm1pbigxLCB0aGlzLnN1bmxpZ2h0SW50ZW5zaXR5ICsgZHRTZWMgKiAyLjIpO1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMuc3VubGlnaHRJbnRlbnNpdHkgLSBwcmV2KSA+IDAuMDEpIHtcbiAgICAgICAgdGhpcy5yZWRyYXdQYW5lcygpO1xuICAgICAgfVxuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBkdFNlYyAqIDE4KSB7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya2xlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuaXNUaXRsZVNob3djYXNlICYmIE1hdGgucmFuZG9tKCkgPCBkdFNlYyAqIDUpIHtcbiAgICAgIHRoaXMuc3Bhd25TcGFya2xlKGZhbHNlKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBzLmxpZmUgKz0gZHRTZWM7XG4gICAgICBzLnggKz0gcy52eCAqIGR0U2VjO1xuICAgICAgcy55ICs9IHMudnkgKiBkdFNlYztcbiAgICAgIHMuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVySG92ZXJQcmV2aWV3KCk7XG4gICAgdGhpcy5yZW5kZXJGeExheWVyKCk7XG4gICAgdGhpcy5yZW5kZXJTdW5iZWFtcygpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdFNlYyA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdFNlYyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhvdmVyUHJldmlldygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaG92ZXJHZngpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5ob3ZlckdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBpZiAoIXRoaXMuaW50ZXJhY3RpdmVFbmFibGVkIHx8IHRoaXMuaG92ZXJDb2wgPCAwIHx8IHRoaXMuaG92ZXJSb3cgPCAwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IGFjdGl2ZUNvbG9yID0gZ2V0Q29sb3JCeUlkKHRoaXMuc2VsZWN0ZWRDb2xvcklkKTtcblxuICAgIGlmICh0aGlzLmJydXNoTW9kZSA9PT0gJ3RlbnRoJykge1xuICAgICAgY29uc3QgeCA9IHRoaXMuYm9hcmRYICsgdGhpcy5ob3ZlckNvbCAqIGNzO1xuICAgICAgZy5maWxsU3R5bGUoYWN0aXZlQ29sb3IuZ2xvd0hleCwgMC4yMik7XG4gICAgICBnLmZpbGxSZWN0KHggKyAyLCB0aGlzLmJvYXJkWSArIDIsIGNzIC0gNCwgdGhpcy5ib2FyZFNpemUgLSA0KTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmU2OTksIDAuOTIpO1xuICAgICAgZy5zdHJva2VSZWN0KHggKyAxLjUsIHRoaXMuYm9hcmRZICsgMS41LCBjcyAtIDMsIHRoaXMuYm9hcmRTaXplIC0gMyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmJydXNoTW9kZSA9PT0gJ2h1bmRyZWR0aCcpIHtcbiAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkWCArIHRoaXMuaG92ZXJDb2wgKiBjcztcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmJvYXJkWSArIHRoaXMuaG92ZXJSb3cgKiBjcztcbiAgICAgIGcuZmlsbFN0eWxlKGFjdGl2ZUNvbG9yLmdsb3dIZXgsIDAuMjgpO1xuICAgICAgZy5maWxsUmVjdCh4ICsgMiwgeSArIDIsIGNzIC0gNCwgY3MgLSA0KTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmU2OTksIDAuOTUpO1xuICAgICAgZy5zdHJva2VSZWN0KHggKyAxLjUsIHkgKyAxLjUsIGNzIC0gMywgY3MgLSAzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2NyYXBlIG1vZGUgb3V0bGluZVxuICAgICAgY29uc3QgeCA9IHRoaXMuYm9hcmRYICsgdGhpcy5ob3ZlckNvbCAqIGNzO1xuICAgICAgY29uc3QgeSA9IHRoaXMuYm9hcmRZICsgdGhpcy5ob3ZlclJvdyAqIGNzO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMTQpO1xuICAgICAgZy5maWxsUmVjdCh4ICsgMiwgeSArIDIsIGNzIC0gNCwgY3MgLSA0KTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZThkZmQwLCAwLjg1KTtcbiAgICAgIGcuc3Ryb2tlUmVjdCh4ICsgMiwgeSArIDIsIGNzIC0gNCwgY3MgLSA0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZ4TGF5ZXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmZ4R2Z4KSByZXR1cm47XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuXG4gICAgLy8gMS4gUG9wIGZsYXNoZXMgb24gbmV3bHkgcGFpbnRlZCBwYW5lc1xuICAgIGZvciAoY29uc3QgcGYgb2YgdGhpcy5wb3BGbGFzaGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcGYudCkgKiAwLjY1O1xuICAgICAgY29uc3QgcHggPSB0aGlzLmJvYXJkWCArIHBmLmNvbCAqIGNzO1xuICAgICAgY29uc3QgcHkgPSB0aGlzLmJvYXJkWSArIHBmLnJvdyAqIGNzO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIGFscGhhKTtcbiAgICAgIGcuZmlsbFJlY3QocHggKyAyLCBweSArIDIsIGNzIC0gNCwgY3MgLSA0KTtcbiAgICB9XG5cbiAgICAvLyAyLiBTb2Z0IGFtYmVyIHdhcm5pbmcgcHVsc2Ugb24gd3JvbmcgYW5zd2VyXG4gICAgaWYgKHRoaXMud2FybmluZ0FjdGl2ZSAmJiB0aGlzLndhcm5pbmdQYW5lS2V5cy5zaXplID4gMCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjI4ICsgMC4zNCAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLndhcm5pbmdUaW1lciAqIDYuNSkpO1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgdGhpcy53YXJuaW5nUGFuZUtleXMpIHtcbiAgICAgICAgY29uc3QgW2NTdHIsIHJTdHJdID0ga2V5LnNwbGl0KCcsJyk7XG4gICAgICAgIGNvbnN0IGMgPSBOdW1iZXIoY1N0cik7XG4gICAgICAgIGNvbnN0IHIgPSBOdW1iZXIoclN0cik7XG4gICAgICAgIGNvbnN0IHB4ID0gdGhpcy5ib2FyZFggKyBjICogY3M7XG4gICAgICAgIGNvbnN0IHB5ID0gdGhpcy5ib2FyZFkgKyByICogY3M7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZiMzQ3LCBwdWxzZSk7XG4gICAgICAgIGcuZmlsbFJlY3QocHggKyAyLCBweSArIDIsIGNzIC0gNCwgY3MgLSA0KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmQyN2EsIHB1bHNlICsgMC4yKTtcbiAgICAgICAgZy5zdHJva2VSZWN0KHB4ICsgMiwgcHkgKyAyLCBjcyAtIDQsIGNzIC0gNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gU29mdCBnbGFzcyBjcmFjayBsaW5lc1xuICAgIGlmICh0aGlzLmNyYWNrQWxwaGEgPiAwLjAxKSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZjBkNCwgdGhpcy5jcmFja0FscGhhKTtcbiAgICAgIGZvciAoY29uc3Qgc2VnIG9mIHRoaXMuY3JhY2tTZWdtZW50cykge1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHNlZy54MSwgc2VnLnkxLCBzZWcueDIsIHNlZy55Mik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gRmxvYXRpbmcgZGlhbW9uZCBzcGFya2xlc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBnLmZpbGxTdHlsZShzLmNvbG9yLCBzLmFscGhhKTtcbiAgICAgIGNvbnN0IHIgPSBzLnNpemU7XG4gICAgICBnLmZpbGxUcmlhbmdsZShzLngsIHMueSAtIHIsIHMueCArIHIgKiAwLjU1LCBzLnksIHMueCwgcy55ICsgcik7XG4gICAgICBnLmZpbGxUcmlhbmdsZShzLngsIHMueSAtIHIsIHMueCAtIHIgKiAwLjU1LCBzLnksIHMueCwgcy55ICsgcik7XG4gICAgICBnLmZpbGxUcmlhbmdsZShzLnggLSByLCBzLnksIHMueCwgcy55IC0gciAqIDAuNTUsIHMueCArIHIsIHMueSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShzLnggLSByLCBzLnksIHMueCwgcy55ICsgciAqIDAuNTUsIHMueCArIHIsIHMueSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdW5iZWFtcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3VuYmVhbUdmeCkgcmV0dXJuO1xuICAgIGNvbnN0IGcgPSB0aGlzLnN1bmJlYW1HZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgaWYgKCF0aGlzLnN1bmxpZ2h0QWN0aXZlICYmICF0aGlzLmlzVGl0bGVTaG93Y2FzZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgcG93ZXIgPSB0aGlzLnN1bmxpZ2h0QWN0aXZlXG4gICAgICA/IHRoaXMuc3VubGlnaHRJbnRlbnNpdHlcbiAgICAgIDogMC4yMiArIDAuMDggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQpO1xuXG4gICAgY29uc3QgYnggPSB0aGlzLmJvYXJkWDtcbiAgICBjb25zdCBieSA9IHRoaXMuYm9hcmRZO1xuICAgIGNvbnN0IGJzID0gdGhpcy5ib2FyZFNpemU7XG5cbiAgICAvLyBEaWFnb25hbCBnb2xkZW4gY2F0aGVkcmFsIHN1bmJlYW1zIHN0cmVhbWluZyB0aHJvdWdoIHRoZSAxMHgxMCB3aW5kb3dcbiAgICBjb25zdCByYXlDb3VudCA9IDQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByYXlDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC45ICsgaSAqIDEuNCkgKiAxNDtcbiAgICAgIGNvbnN0IHRvcFggPSBieCArIGJzICogKDAuMTIgKyBpICogMC4yNCkgKyBzd2F5O1xuICAgICAgY29uc3QgcmF5VyA9IGJzICogMC4xNDtcbiAgICAgIGNvbnN0IGFscGhhID0gKDAuMTQgKyAwLjA2ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMiArIGkpKSAqIHBvd2VyO1xuXG4gICAgICBnLmZpbGxTdHlsZSgweGZmZTdhMywgYWxwaGEpO1xuICAgICAgZy5maWxsUG9pbnRzKFxuICAgICAgICBbXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIodG9wWCwgYnkgLSAzMCksXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIodG9wWCArIHJheVcsIGJ5IC0gMzApLFxuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHRvcFggKyByYXlXICsgYnMgKiAwLjM1LCBieSArIGJzICsgNjApLFxuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHRvcFggKyBicyAqIDAuMiwgYnkgKyBicyArIDYwKSxcbiAgICAgICAgXSxcbiAgICAgICAgdHJ1ZVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBSYWRpYW50IGdvbGRlbiBoYWxvIGFyb3VuZCB0aGUgY29tcGxldGVkIHdpbmRvd1xuICAgIGlmICh0aGlzLnN1bmxpZ2h0QWN0aXZlKSB7XG4gICAgICBnLmxpbmVTdHlsZSg2LCAweGZmZTY5OSwgMC40NSAqIHBvd2VyKTtcbiAgICAgIGcuc3Ryb2tlUmVjdChieCAtIDMsIGJ5IC0gMywgYnMgKyA2LCBicyArIDYpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEJydXNoTW9kZSwgQ29tbWlzc2lvbiB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgQ1VSQVRFRF9DT01NSVNTSU9OUyxcbiAgR0xBU1NfQ09MT1JTLFxuICBmb3JtYXREZWNpbWFsLFxuICBmb3JtYXRFcXVhdGlvblN1bW1hcnksXG59IGZyb20gJy4vY29tbWlzc2lvbnMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJSGFuZGxlcnMge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFRvb2w6IChtb2RlOiBCcnVzaE1vZGUpID0+IHZvaWQ7XG4gIG9uU2VsZWN0Q29sb3I6IChjb2xvcklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uQ2hlY2tXaW5kb3c6ICgpID0+IHZvaWQ7XG4gIG9uQ2xlYXJCb2FyZDogKCkgPT4gdm9pZDtcbiAgb25OZXh0Q29tbWlzc2lvbjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUd1aWRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BVSSB7XG4gIHByaXZhdGUgaGFuZGxlcnM6IFVJSGFuZGxlcnM7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRXaW5kb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdpbmRvdycpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkR2lmdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdpZnRzJykhO1xuICBwcml2YXRlIGh1ZFRpZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpZXInKSE7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcGF0cm9uTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXRyb24tbmFtZScpITtcbiAgcHJpdmF0ZSBwYXRyb25Ob3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdHJvbi1ub3RlJykhO1xuICBwcml2YXRlIG9yZGVyTWF0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1tYXRoJykhO1xuICBwcml2YXRlIGd1aWRlVG9nZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvdXRWYWx1ZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC12YWx1ZXMnKSE7XG4gIHByaXZhdGUgcmVhZG91dEZyYWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1mcmFjJykhO1xuICBwcml2YXRlIHJlYWRvdXREZWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1kZWMnKSE7XG4gIHByaXZhdGUgcmVhZG91dEJyZWFrZG93biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LWJyZWFrZG93bicpITtcbiAgcHJpdmF0ZSBmZWVkYmFja0JveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1ib3gnKSE7XG5cbiAgcHJpdmF0ZSBwYWxldHRlR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYWxldHRlLWdyaWQnKSE7XG4gIHByaXZhdGUgY2hlY2tCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hlY2stYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY2xlYXJCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3aW5CYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLWJhbm5lcicpITtcbiAgcHJpdmF0ZSB3aW5UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tdGl0bGUnKSE7XG4gIHByaXZhdGUgd2luU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1zdWInKSE7XG4gIHByaXZhdGUgbmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCduZXh0LWNvbW1pc3Npb24tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b29sQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXSA9IFtdO1xuICBwcml2YXRlIHN3YXRjaEJ1dHRvbnMgPSBuZXcgTWFwPHN0cmluZywgSFRNTEJ1dHRvbkVsZW1lbnQ+KCk7XG4gIHByaXZhdGUgZ3VpZGVFbmFibGVkID0gdHJ1ZTtcblxuICBjb25zdHJ1Y3RvcihoYW5kbGVyczogVUlIYW5kbGVycykge1xuICAgIHRoaXMuaGFuZGxlcnMgPSBoYW5kbGVycztcbiAgICB0aGlzLmJ1aWxkUGFsZXR0ZSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBhbGV0dGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYWxldHRlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLnN3YXRjaEJ1dHRvbnMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgY29sb3Igb2YgR0xBU1NfQ09MT1JTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3N3YXRjaC1idG4nO1xuICAgICAgYnRuLmRhdGFzZXQuY29sb3JJZCA9IGNvbG9yLmlkO1xuICAgICAgYnRuLnRpdGxlID0gY29sb3IucmFyZSA/IGAke2NvbG9yLm5hbWV9IChSYXJlIFRvd25zcGVyc29uIEdpZnQpYCA6IGNvbG9yLm5hbWU7XG4gICAgICBidG4uc3R5bGUuYmFja2dyb3VuZCA9IGBsaW5lYXItZ3JhZGllbnQoMTYwZGVnLCAke2NvbG9yLmNzc1RvcH0sICR7Y29sb3IuY3NzQm90dG9tfSlgO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gY29sb3Iuc2hvcnROYW1lO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAoYnRuLmNsYXNzTGlzdC5jb250YWlucygnbG9ja2VkJykpIHJldHVybjtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vblNlbGVjdENvbG9yKGNvbG9yLmlkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5wYWxldHRlR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5zd2F0Y2hCdXR0b25zLnNldChjb2xvci5pZCwgYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25TdGFydCgpKTtcbiAgICB0aGlzLmNoZWNrQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vbkNoZWNrV2luZG93KCkpO1xuICAgIHRoaXMuY2xlYXJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uQ2xlYXJCb2FyZCgpKTtcbiAgICB0aGlzLm5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uTmV4dENvbW1pc3Npb24oKSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblRvZ2dsZU11dGUoKSk7XG4gICAgdGhpcy5ndWlkZVRvZ2dsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ub2dnbGVHdWlkZSgpKTtcblxuICAgIHRoaXMudG9vbEJ1dHRvbnMgPSBBcnJheS5mcm9tKFxuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50b29sLWJ0bltkYXRhLXRvb2xdJylcbiAgICApO1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudG9vbEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbW9kZSA9IGJ0bi5kYXRhc2V0LnRvb2wgYXMgQnJ1c2hNb2RlO1xuICAgICAgICBpZiAobW9kZSkgdGhpcy5oYW5kbGVycy5vblNlbGVjdFRvb2wobW9kZSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHlUb1N0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ0VudGVyIFdvcmtzaG9wJztcbiAgfVxuXG4gIHB1YmxpYyBoaWRlVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKT8uY2xhc3NMaXN0LnJlbW92ZSgndGl0bGUtaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT0ZGJyA6ICdTb3VuZDogT04nO1xuICB9XG5cbiAgcHVibGljIHNldEd1aWRlRW5hYmxlZChlbmFibGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZUVuYWJsZWQgPSBlbmFibGVkO1xuICAgIHRoaXMuZ3VpZGVUb2dnbGUudGV4dENvbnRlbnQgPSBlbmFibGVkID8gJ0d1aWRlOiBPTicgOiAnR3VpZGU6IE9GRic7XG4gICAgdGhpcy5yZWFkb3V0VmFsdWVzLnN0eWxlLnZpc2liaWxpdHkgPSBlbmFibGVkID8gJ3Zpc2libGUnIDogJ2hpZGRlbic7XG4gICAgdGhpcy5yZWFkb3V0QnJlYWtkb3duLnN0eWxlLnZpc2liaWxpdHkgPSBlbmFibGVkID8gJ3Zpc2libGUnIDogJ2hpZGRlbic7XG4gIH1cblxuICBwdWJsaWMgc2V0QWN0aXZlVG9vbChtb2RlOiBCcnVzaE1vZGUpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnRvb2xCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudG9vbCA9PT0gbW9kZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhbGV0dGVTdGF0ZShzZWxlY3RlZElkOiBzdHJpbmcsIHVubG9ja2VkUmFyZUlkczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZFNldCA9IG5ldyBTZXQodW5sb2NrZWRSYXJlSWRzKTtcbiAgICBmb3IgKGNvbnN0IGNvbG9yIG9mIEdMQVNTX0NPTE9SUykge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5zd2F0Y2hCdXR0b25zLmdldChjb2xvci5pZCk7XG4gICAgICBpZiAoIWJ0bikgY29udGludWU7XG4gICAgICBjb25zdCBpc0xvY2tlZCA9IEJvb2xlYW4oY29sb3IucmFyZSAmJiAhdW5sb2NrZWRTZXQuaGFzKGNvbG9yLmlkKSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkJywgaXNMb2NrZWQpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgY29sb3IuaWQgPT09IHNlbGVjdGVkSWQpO1xuICAgIH1cbiAgICBjb25zdCB0b3RhbFJhcmUgPSBHTEFTU19DT0xPUlMuZmlsdGVyKChjKSA9PiBjLnJhcmUpLmxlbmd0aDtcbiAgICB0aGlzLmh1ZEdpZnRzLnRleHRDb250ZW50ID0gYCR7dW5sb2NrZWRSYXJlSWRzLmxlbmd0aH0gLyAke3RvdGFsUmFyZX1gO1xuICB9XG5cbiAgcHVibGljIHNldENvbW1pc3Npb24oY29tbWlzc2lvbjogQ29tbWlzc2lvbiwgY29tbWlzc2lvbkluZGV4OiBudW1iZXIsIHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0b3RhbEN1cmF0ZWQgPSBDVVJBVEVEX0NPTU1JU1NJT05TLmxlbmd0aDtcbiAgICB0aGlzLmh1ZFdpbmRvdy50ZXh0Q29udGVudCA9XG4gICAgICBjb21taXNzaW9uSW5kZXggPCB0b3RhbEN1cmF0ZWRcbiAgICAgICAgPyBgJHtjb21taXNzaW9uSW5kZXggKyAxfSAvICR7dG90YWxDdXJhdGVkfWBcbiAgICAgICAgOiBgIyR7Y29tbWlzc2lvbkluZGV4ICsgMX1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc2NvcmUpO1xuICAgIHRoaXMuaHVkVGllci50ZXh0Q29udGVudCA9IGNvbW1pc3Npb24udGllcjtcbiAgICB0aGlzLnBhdHJvbk5hbWUudGV4dENvbnRlbnQgPSBjb21taXNzaW9uLnBhdHJvbjtcbiAgICB0aGlzLnBhdHJvbk5vdGUudGV4dENvbnRlbnQgPSBjb21taXNzaW9uLm5vdGU7XG5cbiAgICAvLyBSZW5kZXIgY2xlYW4gc3RhY2tlZCBmcmFjdGlvbnMgJiBkZWNpbWFsc1xuICAgIHRoaXMub3JkZXJNYXRoLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbW1pc3Npb24udGVybXMuZm9yRWFjaCgodGVybSwgaWR4KSA9PiB7XG4gICAgICBpZiAoaWR4ID4gMCkge1xuICAgICAgICBjb25zdCBvcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgb3AuY2xhc3NOYW1lID0gJ21hdGgtb3AnO1xuICAgICAgICBvcC50ZXh0Q29udGVudCA9ICcrJztcbiAgICAgICAgdGhpcy5vcmRlck1hdGguYXBwZW5kQ2hpbGQob3ApO1xuICAgICAgfVxuICAgICAgaWYgKHRlcm0ua2luZCA9PT0gJ2RlY2ltYWwnKSB7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHNwYW4udGV4dENvbnRlbnQgPSB0ZXJtLnRleHQgPz8gJzAuMCc7XG4gICAgICAgIHRoaXMub3JkZXJNYXRoLmFwcGVuZENoaWxkKHNwYW4pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgZnJhYy5jbGFzc05hbWUgPSAnZnJhYyc7XG4gICAgICAgIGNvbnN0IG51bSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgbnVtLmNsYXNzTmFtZSA9ICdudW0nO1xuICAgICAgICBudW0udGV4dENvbnRlbnQgPSBTdHJpbmcodGVybS5udW0gPz8gMCk7XG4gICAgICAgIGNvbnN0IGRlbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgZGVuLmNsYXNzTmFtZSA9ICdkZW4nO1xuICAgICAgICBkZW4udGV4dENvbnRlbnQgPSBTdHJpbmcodGVybS5kZW4gPz8gMTAwKTtcbiAgICAgICAgZnJhYy5hcHBlbmRDaGlsZChudW0pO1xuICAgICAgICBmcmFjLmFwcGVuZENoaWxkKGRlbik7XG4gICAgICAgIHRoaXMub3JkZXJNYXRoLmFwcGVuZENoaWxkKGZyYWMpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5oaWRlV2luQmFubmVyKCk7XG4gICAgdGhpcy5jaGVja0J0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2xlYXJCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKCdQYWludCBmdWxsIHRlbnRocyBzdHJpcHMgb3Igc2luZ2xlIGh1bmRyZWR0aHMgcGFuZXMsIHRoZW4gY2hlY2sgeW91ciB3aW5kb3cuJywgJ25ldXRyYWwnKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVQYWludGVkUmVhZG91dChwYWludGVkSHVuZHJlZHRoczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yZWFkb3V0RnJhYy50ZXh0Q29udGVudCA9IGAke3BhaW50ZWRIdW5kcmVkdGhzfSAvIDEwMGA7XG4gICAgdGhpcy5yZWFkb3V0RGVjLnRleHRDb250ZW50ID0gZm9ybWF0RGVjaW1hbChwYWludGVkSHVuZHJlZHRocyk7XG4gICAgY29uc3QgdGVudGhzID0gTWF0aC5mbG9vcihwYWludGVkSHVuZHJlZHRocyAvIDEwKTtcbiAgICBjb25zdCByZW0gPSBwYWludGVkSHVuZHJlZHRocyAlIDEwO1xuICAgIGNvbnN0IHRXb3JkID0gdGVudGhzID09PSAxID8gJ3RlbnRoJyA6ICd0ZW50aHMnO1xuICAgIGNvbnN0IGhXb3JkID0gcmVtID09PSAxID8gJ2h1bmRyZWR0aCcgOiAnaHVuZHJlZHRocyc7XG4gICAgdGhpcy5yZWFkb3V0QnJlYWtkb3duLnRleHRDb250ZW50ID0gYCR7dGVudGhzfSAke3RXb3JkfSwgJHtyZW19ICR7aFdvcmR9YDtcbiAgICBpZiAoIXRoaXMuZ3VpZGVFbmFibGVkKSB7XG4gICAgICB0aGlzLnJlYWRvdXRWYWx1ZXMuc3R5bGUudmlzaWJpbGl0eSA9ICdoaWRkZW4nO1xuICAgICAgdGhpcy5yZWFkb3V0QnJlYWtkb3duLnN0eWxlLnZpc2liaWxpdHkgPSAnaGlkZGVuJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc2NvcmUpO1xuICB9XG5cbiAgcHVibGljIHNldEZlZWRiYWNrKG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ25ldXRyYWwnIHwgJ3dhcm4nIHwgJ3N1Y2Nlc3MnKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0JveC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja0JveC5jbGFzc0xpc3QucmVtb3ZlKCd3YXJuJywgJ3N1Y2Nlc3MnKTtcbiAgICBpZiAodG9uZSA9PT0gJ3dhcm4nKSB0aGlzLmZlZWRiYWNrQm94LmNsYXNzTGlzdC5hZGQoJ3dhcm4nKTtcbiAgICBpZiAodG9uZSA9PT0gJ3N1Y2Nlc3MnKSB0aGlzLmZlZWRiYWNrQm94LmNsYXNzTGlzdC5hZGQoJ3N1Y2Nlc3MnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93V2luQmFubmVyKGNvbW1pc3Npb246IENvbW1pc3Npb24sIGdpZnRVbmxvY2tlZE1zZz86IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGVxID0gZm9ybWF0RXF1YXRpb25TdW1tYXJ5KGNvbW1pc3Npb24pO1xuICAgIHRoaXMud2luVGl0bGUudGV4dENvbnRlbnQgPSBnaWZ0VW5sb2NrZWRNc2cgPyAnUmFkaWFudCBNYXRjaCArIFJhcmUgR2xhc3MgR2lmdCEnIDogJ1JhZGlhbnQgU3VubGlnaHQgTWF0Y2ghJztcbiAgICB0aGlzLndpblN1Yi50ZXh0Q29udGVudCA9IGdpZnRVbmxvY2tlZE1zZyA/IGAke2VxfSBcdTIwMTQgJHtnaWZ0VW5sb2NrZWRNc2d9YCA6IGAke2VxfSBcdTIwMTQgU3VubGlnaHQgc2hpbmVzIHRocm91Z2ghYDtcbiAgICB0aGlzLndpbkJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5jaGVja0J0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgdGhpcy5jbGVhckJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgaGlkZVdpbkJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLndpbkJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxlQUE2QjtBQUFBLElBQ3hDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxLQUFLO0FBQUEsTUFDTCxRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLEtBQUs7QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsS0FBSztBQUFBLE1BQ0wsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFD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
