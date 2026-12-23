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

  // ../tmp/pf-build-phaser-shim-k5qtiA/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-k5qtiA/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/forgeAudio.ts
  var ForgeAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "cdf_muted_v1",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/forge_bgm.mp3",
          slice: "assets/audio/slice.wav",
          reset_cut: "assets/audio/reset_cut.wav",
          mismatch: "assets/audio/mismatch.wav",
          bond_chime: "assets/audio/bond_chime.wav",
          unit_slide: "assets/audio/unit_slide.wav",
          level_complete: "assets/audio/level_complete.wav",
          ui_click: "assets/audio/ui_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 650 });
      }
    }
    play(key, opts) {
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.78,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.04,
        minGapMs: key === "unit_slide" ? 28 : 40
      });
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/ForgeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/math/fractions.ts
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
    return Math.abs(Math.round(a * b)) / gcd(a, b);
  }
  function simplify(num, den) {
    const g = gcd(num, den);
    return { num: num / g, den: den / g };
  }
  function formatFractionResult(num, den) {
    const raw = `${num}/${den}`;
    if (num === 0) {
      return { raw, simplified: "0", mixed: null };
    }
    const simp = simplify(num, den);
    let simplified = null;
    if (simp.den !== den) {
      simplified = simp.den === 1 ? `${simp.num}` : `${simp.num}/${simp.den}`;
    }
    let mixed = null;
    if (simp.num > simp.den && simp.den > 1) {
      const whole = Math.floor(simp.num / simp.den);
      const rem = simp.num % simp.den;
      mixed = `${whole} ${rem}/${simp.den}`;
    } else if (simp.num === simp.den) {
      simplified = "1";
    }
    return { raw, simplified, mixed };
  }
  var ORDINAL_NAMES = {
    1: "wholes",
    2: "halves",
    3: "thirds",
    4: "fourths",
    5: "fifths",
    6: "sixths",
    7: "sevenths",
    8: "eighths",
    9: "ninths",
    10: "tenths",
    11: "elevenths",
    12: "twelfths",
    14: "fourteenths",
    15: "fifteenths",
    16: "sixteenths",
    18: "eighteenths",
    20: "twentieths",
    24: "twenty-fourths",
    30: "thirtieths",
    36: "thirty-sixths",
    40: "fortieths",
    48: "forty-eighths"
  };
  function denominatorName(den) {
    if (ORDINAL_NAMES[den]) return ORDINAL_NAMES[den];
    const mod100 = den % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${den}ths`;
    const mod10 = den % 10;
    if (mod10 === 1) return `${den}sts`;
    if (mod10 === 2) return `${den}nds`;
    if (mod10 === 3) return `${den}rds`;
    return `${den}ths`;
  }
  var FORGE_ORDERS = [
    {
      id: 1,
      title: "Apprentice Seam",
      a: { num: 1, den: 2 },
      b: { num: 1, den: 4 },
      op: "+",
      hint: "Slice the amethyst bar (1/2) horizontally by 2 to match fourths!"
    },
    {
      id: 2,
      title: "Twelfth-Grid Alloy",
      a: { num: 2, den: 3 },
      b: { num: 1, den: 4 },
      op: "+",
      hint: "Cut thirds \xD74 and fourths \xD73 so both bars become twelfths."
    },
    {
      id: 3,
      title: "Sapphire Carve",
      a: { num: 3, den: 4 },
      b: { num: 1, den: 3 },
      op: "-",
      hint: "Match both bars to twelfths, then subtract the sapphire units."
    },
    {
      id: 4,
      title: "Tenth-Prism Fuse",
      a: { num: 2, den: 5 },
      b: { num: 1, den: 2 },
      op: "+"
    },
    {
      id: 5,
      title: "Artisan Trim",
      a: { num: 5, den: 6 },
      b: { num: 1, den: 4 },
      op: "-"
    },
    {
      id: 6,
      title: "Twentieth Etching",
      a: { num: 3, den: 5 },
      b: { num: 1, den: 4 },
      op: "-"
    },
    {
      id: 7,
      title: "Overflow Ingot",
      a: { num: 2, den: 3 },
      b: { num: 3, den: 4 },
      op: "+"
    },
    {
      id: 8,
      title: "Sixth-Facet Cut",
      a: { num: 5, den: 6 },
      b: { num: 1, den: 3 },
      op: "-"
    },
    {
      id: 9,
      title: "Twin-Bar Crucible",
      a: { num: 3, den: 4 },
      b: { num: 2, den: 5 },
      op: "+"
    },
    {
      id: 10,
      title: "Master Foundry Seal",
      a: { num: 7, den: 8 },
      b: { num: 1, den: 6 },
      op: "-"
    }
  ];
  var ENDLESS_DENOM_PAIRS = [
    [2, 3],
    [2, 5],
    [3, 4],
    [3, 5],
    [4, 5],
    [4, 6],
    [3, 8],
    [6, 8],
    [4, 10],
    [5, 6]
  ];
  function generateEndlessOrder(orderNum) {
    const pair = ENDLESS_DENOM_PAIRS[(orderNum * 7 + 3) % ENDLESS_DENOM_PAIRS.length];
    const swap = orderNum % 2 === 1;
    const denA = swap ? pair[1] : pair[0];
    const denB = swap ? pair[0] : pair[1];
    const op = orderNum % 3 === 0 ? "-" : "+";
    let numA = (orderNum * 5 + 1) % (denA - 1) + 1;
    let numB = (orderNum * 3 + 1) % (denB - 1) + 1;
    if (op === "-") {
      if (numA * denB <= numB * denA) {
        numA = denA - 1;
        numB = 1;
        if (numA * denB <= numB * denA) {
          return {
            id: orderNum,
            title: `Master Order #${orderNum}`,
            a: { num: 5, den: 6 },
            b: { num: 1, den: 4 },
            op: "-"
          };
        }
      }
    }
    return {
      id: orderNum,
      title: `Master Order #${orderNum}`,
      a: { num: numA, den: denA },
      b: { num: numB, den: denB },
      op
    };
  }

  // src/render/crystalBar.ts
  var CrystalBarView = class {
    container;
    theme;
    scene;
    glowGfx;
    barGfx;
    previewGfx;
    hitZone;
    headerBg;
    titleText;
    fracOriginalText;
    fracArrowText;
    fracEquivText;
    unitSubText;
    baseNum = 1;
    baseDen = 2;
    multiplier = 1;
    barW = 280;
    barH = 140;
    baseX = 0;
    baseY = 0;
    matched = false;
    hovered = false;
    sliceFlash = 0;
    locked = false;
    onSliceClick;
    constructor(scene, theme) {
      this.scene = scene;
      this.theme = theme;
      this.container = scene.add.container(0, 0);
      this.glowGfx = scene.add.graphics();
      this.barGfx = scene.add.graphics();
      this.previewGfx = scene.add.graphics();
      this.headerBg = scene.add.graphics();
      const accentHex = theme === "amethyst" ? "#e0aaff" : "#90e0ef";
      this.titleText = scene.add.text(0, 0, theme === "amethyst" ? "AMETHYST BAR" : "SAPPHIRE BAR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: accentHex,
        letterSpacing: 1.5
      }).setOrigin(0.5, 0.5);
      this.fracOriginalText = scene.add.text(0, 0, "1/2", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "26px",
        color: "#f8f2e4"
      }).setOrigin(0.5, 0.5);
      this.fracArrowText = scene.add.text(0, 0, "\u2192", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "22px",
        color: "#f4c56a"
      }).setOrigin(0.5, 0.5);
      this.fracEquivText = scene.add.text(0, 0, "2/4", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        color: "#ffd166"
      }).setOrigin(0.5, 0.5);
      this.unitSubText = scene.add.text(0, 0, "halves", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        color: "#c9c2b2"
      }).setOrigin(0.5, 0.5);
      this.hitZone = scene.add.zone(0, 0, this.barW, this.barH).setInteractive({ useHandCursor: true });
      this.hitZone.on("pointerover", () => {
        if (this.locked) return;
        this.hovered = true;
        this.drawPreview();
      });
      this.hitZone.on("pointerout", () => {
        this.hovered = false;
        this.previewGfx.clear();
      });
      this.hitZone.on("pointerdown", (pointer) => {
        if (this.locked) return;
        if (pointer.rightButtonDown()) {
          this.onSliceClick?.(-1);
        } else {
          this.onSliceClick?.(1);
        }
      });
      this.container.add([
        this.glowGfx,
        this.barGfx,
        this.previewGfx,
        this.headerBg,
        this.titleText,
        this.fracOriginalText,
        this.fracArrowText,
        this.fracEquivText,
        this.unitSubText,
        this.hitZone
      ]);
    }
    setFraction(baseNum, baseDen, multiplier) {
      this.baseNum = baseNum;
      this.baseDen = baseDen;
      this.multiplier = multiplier;
      this.redraw();
    }
    setMatched(matched) {
      if (this.matched !== matched) {
        this.matched = matched;
        this.redraw();
      }
    }
    setLocked(locked) {
      this.locked = locked;
      if (locked) {
        this.hovered = false;
        this.previewGfx.clear();
      }
    }
    triggerSliceFlash() {
      this.sliceFlash = 1;
      this.redraw();
    }
    setLayout(x, y, w, h, compact = false) {
      this.baseX = x;
      this.baseY = y;
      this.barW = Math.round(w);
      this.barH = Math.round(h);
      this.container.setPosition(x, y);
      this.hitZone.setSize(this.barW + 10, this.barH + 10);
      this.hitZone.setPosition(0, 0);
      const headerY = -this.barH / 2 - (compact ? 25 : 38);
      this.titleText.setVisible(!compact).setFontSize("12px");
      this.fracOriginalText.setFontSize(compact ? "21px" : "25px");
      this.fracArrowText.setFontSize(compact ? "18px" : "21px");
      this.fracEquivText.setFontSize(compact ? "23px" : "28px");
      this.unitSubText.setFontSize(compact ? "12px" : "13px");
      this.titleText.setPosition(0, headerY - 22);
      this.unitSubText.setPosition(0, this.barH / 2 + (compact ? 13 : 16));
      this.redraw();
    }
    update(dt, timeSec) {
      let needsRedraw = false;
      if (this.sliceFlash > 0) {
        this.sliceFlash = Math.max(0, this.sliceFlash - dt * 3.4);
        needsRedraw = true;
      }
      if (this.matched) {
        this.drawGlow(timeSec);
      } else if (needsRedraw) {
        this.drawGlow(timeSec);
      }
      if (needsRedraw) {
        this.drawBar();
      }
    }
    playBounce(direction) {
      this.scene.tweens.killTweensOf(this.container);
      this.container.setPosition(this.baseX, this.baseY);
      this.scene.tweens.add({
        targets: this.container,
        x: this.baseX + direction * 26,
        duration: 95,
        ease: "Quad.easeIn",
        onComplete: () => {
          this.scene.tweens.add({
            targets: this.container,
            x: this.baseX - direction * 18,
            duration: 120,
            ease: "Back.easeOut",
            onComplete: () => {
              this.scene.tweens.add({
                targets: this.container,
                x: this.baseX,
                duration: 180,
                ease: "Elastic.easeOut"
              });
            }
          });
        }
      });
    }
    getShadedCellWorldPositions() {
      const pts = [];
      const left = this.container.x - this.barW / 2;
      const top = this.container.y - this.barH / 2;
      if (this.theme === "amethyst") {
        const cols = this.baseDen;
        const rows = this.multiplier;
        const cw = this.barW / cols;
        const ch = this.barH / rows;
        for (let c = 0; c < this.baseNum; c++) {
          for (let r = 0; r < rows; r++) {
            pts.push({
              x: left + (c + 0.5) * cw,
              y: top + (r + 0.5) * ch,
              w: cw,
              h: ch
            });
          }
        }
      } else {
        const rows = this.baseDen;
        const cols = this.multiplier;
        const cw = this.barW / cols;
        const ch = this.barH / rows;
        for (let r = 0; r < this.baseNum; r++) {
          for (let c = 0; c < cols; c++) {
            pts.push({
              x: left + (c + 0.5) * cw,
              y: top + (r + 0.5) * ch,
              w: cw,
              h: ch
            });
          }
        }
      }
      return pts;
    }
    redraw() {
      this.updateLabels();
      this.drawGlow(0);
      this.drawBar();
      this.drawPreview();
    }
    updateLabels() {
      const num = this.baseNum * this.multiplier;
      const den = this.baseDen * this.multiplier;
      const compact = this.barH < 105;
      const labelY = -this.barH / 2 - (compact ? 25 : 32);
      this.fracOriginalText.setText(`${this.baseNum}/${this.baseDen}`);
      this.unitSubText.setText(
        this.multiplier > 1 ? `${num} of ${den} ${denominatorName(den)}  (\xD7${this.multiplier})` : `${this.baseNum} of ${this.baseDen} ${denominatorName(this.baseDen)}`
      );
      if (this.multiplier === 1) {
        this.fracOriginalText.setPosition(0, labelY).setColor("#f8f2e4");
        this.fracArrowText.setVisible(false);
        this.fracEquivText.setVisible(false);
      } else {
        this.fracOriginalText.setPosition(-54, labelY).setColor("#b8b2a6");
        this.fracArrowText.setVisible(true).setPosition(-12, labelY);
        this.fracEquivText.setVisible(true).setText(`${num}/${den}`).setPosition(44, labelY).setColor(this.matched ? "#ffd166" : this.theme === "amethyst" ? "#e5b8ff" : "#8ce9ff");
      }
      this.headerBg.clear();
      const plateW = Math.min(this.barW, 224);
      const plateH = compact ? 32 : 36;
      this.headerBg.fillStyle(1251106, 0.86);
      this.headerBg.fillRoundedRect(-plateW / 2, labelY - plateH / 2, plateW, plateH, 8);
      this.headerBg.lineStyle(
        1.5,
        this.matched ? 16765286 : this.theme === "amethyst" ? 10309341 : 3057894,
        this.matched ? 0.9 : 0.65
      );
      this.headerBg.strokeRoundedRect(-plateW / 2, labelY - plateH / 2, plateW, plateH, 8);
    }
    drawGlow(timeSec) {
      this.glowGfx.clear();
      const hw = this.barW / 2;
      const hh = this.barH / 2;
      if (this.matched) {
        const pulse = 0.22 + 0.14 * Math.sin(timeSec * 5.2);
        this.glowGfx.fillStyle(16765286, pulse);
        this.glowGfx.fillRoundedRect(-hw - 12, -hh - 12, this.barW + 24, this.barH + 24, 14);
        this.glowGfx.lineStyle(2.5, 16768901, 0.85);
        this.glowGfx.strokeRoundedRect(-hw - 7, -hh - 7, this.barW + 14, this.barH + 14, 10);
      } else {
        const glowColor = this.theme === "amethyst" ? 10309341 : 2004732;
        this.glowGfx.fillStyle(glowColor, 0.12);
        this.glowGfx.fillRoundedRect(-hw - 8, -hh - 8, this.barW + 16, this.barH + 16, 11);
      }
    }
    drawBar() {
      const g = this.barGfx;
      g.clear();
      const w = this.barW;
      const h = this.barH;
      const x0 = -w / 2;
      const y0 = -h / 2;
      g.fillStyle(592656, 0.88);
      g.fillRoundedRect(x0 - 6, y0 - 4, w + 12, h + 12, 9);
      g.fillStyle(5388066, 1);
      g.fillRoundedRect(x0 - 5, y0 - 5, w + 10, h + 10, 8);
      g.lineStyle(2, 13144144, 0.95);
      g.strokeRoundedRect(x0 - 5, y0 - 5, w + 10, h + 10, 8);
      g.fillStyle(1448742, 0.96);
      g.fillRect(x0, y0, w, h);
      const cols = this.theme === "amethyst" ? this.baseDen : this.multiplier;
      const rows = this.theme === "amethyst" ? this.multiplier : this.baseDen;
      const cw = w / cols;
      const ch = h / rows;
      const baseFill = this.theme === "amethyst" ? 8072383 : 747203;
      const midFacet = this.theme === "amethyst" ? 10898943 : 2466549;
      const brightEdge = this.theme === "amethyst" ? 15320319 : 11465215;
      const deepCorner = this.theme === "amethyst" ? 4921466 : 473976;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const cx = x0 + c * cw;
          const cy = y0 + r * ch;
          const isShaded = this.theme === "amethyst" ? c < this.baseNum : r < this.baseNum;
          if (isShaded) {
            g.fillStyle(baseFill, 0.92);
            g.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
            g.fillStyle(midFacet, 0.62);
            g.fillTriangle(cx + 2, cy + 2, cx + cw - 2, cy + 2, cx + 2, cy + ch - 2);
            g.fillStyle(deepCorner, 0.35);
            g.fillTriangle(cx + cw - 2, cy + 2, cx + cw - 2, cy + ch - 2, cx + 2, cy + ch - 2);
            g.fillStyle(brightEdge, 0.42);
            g.fillRect(cx + 2, cy + 2, Math.max(2, cw - 4), Math.max(2, Math.min(5, ch * 0.16)));
            g.fillStyle(brightEdge, 0.22);
            g.fillRect(cx + 2, cy + 2, Math.max(2, Math.min(4, cw * 0.14)), Math.max(2, ch - 4));
          } else {
            g.fillStyle(1909554, 0.92);
            g.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
            g.fillStyle(2765639, 0.35);
            g.fillRect(cx + 2, cy + 2, Math.max(2, cw - 4), Math.max(1, Math.min(3, ch * 0.12)));
          }
        }
      }
      g.lineStyle(3.5, 987674, 0.95);
      if (this.theme === "amethyst") {
        for (let c = 1; c < this.baseDen; c++) {
          const lx = x0 + c * (w / this.baseDen);
          g.lineBetween(lx, y0, lx, y0 + h);
        }
      } else {
        for (let r = 1; r < this.baseDen; r++) {
          const ly = y0 + r * (h / this.baseDen);
          g.lineBetween(x0, ly, x0 + w, ly);
        }
      }
      if (this.multiplier > 1) {
        const flashAlpha = 0.72 + this.sliceFlash * 0.28;
        const glowW = 4.5 + this.sliceFlash * 4.5;
        const lineColor = this.sliceFlash > 0.25 ? 16774064 : 16762967;
        if (this.theme === "amethyst") {
          for (let r = 1; r < this.multiplier; r++) {
            const ly = y0 + r * (h / this.multiplier);
            g.lineStyle(glowW, lineColor, 0.28 + this.sliceFlash * 0.45);
            g.lineBetween(x0, ly, x0 + w, ly);
            g.lineStyle(2, lineColor, flashAlpha);
            g.lineBetween(x0, ly, x0 + w, ly);
          }
        } else {
          for (let c = 1; c < this.multiplier; c++) {
            const lx = x0 + c * (w / this.multiplier);
            g.lineStyle(glowW, lineColor, 0.28 + this.sliceFlash * 0.45);
            g.lineBetween(lx, y0, lx, y0 + h);
            g.lineStyle(2, lineColor, flashAlpha);
            g.lineBetween(lx, y0, lx, y0 + h);
          }
        }
      }
      g.lineStyle(2.5, 1053468, 1);
      g.strokeRect(x0, y0, w, h);
      const rivetOffsets = [
        [x0 - 2, y0 - 2],
        [x0 + w + 2, y0 - 2],
        [x0 - 2, y0 + h + 2],
        [x0 + w + 2, y0 + h + 2]
      ];
      for (const [rx, ry] of rivetOffsets) {
        g.fillStyle(15778427, 1);
        g.fillCircle(rx, ry, 2.5);
      }
    }
    drawPreview() {
      this.previewGfx.clear();
      if (!this.hovered || this.locked) return;
      const nextMult = this.multiplier + 1;
      if (this.baseDen * nextMult > 48) return;
      const w = this.barW;
      const h = this.barH;
      const x0 = -w / 2;
      const y0 = -h / 2;
      this.previewGfx.lineStyle(1.5, 16769690, 0.48);
      if (this.theme === "amethyst") {
        for (let r = 1; r < nextMult; r++) {
          const ly = y0 + r * (h / nextMult);
          this.drawDashedLine(this.previewGfx, x0 + 4, ly, x0 + w - 4, ly, 8, 6);
        }
      } else {
        for (let c = 1; c < nextMult; c++) {
          const lx = x0 + c * (w / nextMult);
          this.drawDashedLine(this.previewGfx, lx, y0 + 4, lx, y0 + h - 4, 8, 6);
        }
      }
    }
    drawDashedLine(g, x1, y1, x2, y2, dash, gap) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist <= 0) return;
      const ux = dx / dist;
      const uy = dy / dist;
      let pos = 0;
      while (pos < dist) {
        const end = Math.min(dist, pos + dash);
        g.lineBetween(x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end);
        pos += dash + gap;
      }
    }
  };

  // src/render/alloyMold.ts
  var AlloyMoldView = class {
    container;
    scene;
    frameGfx;
    cellsGfx;
    flyingLayer;
    statusText;
    equationText;
    wholeBadgeA;
    wholeBadgeB;
    moldW = 520;
    moldH = 74;
    matchedDen = null;
    forgedState = null;
    constructor(scene) {
      this.scene = scene;
      this.container = scene.add.container(0, 0);
      this.frameGfx = scene.add.graphics();
      this.cellsGfx = scene.add.graphics();
      this.flyingLayer = scene.add.container(0, 0);
      this.statusText = scene.add.text(0, 0, "ALLOY MOLD \u2014 SUBDIVIDE BOTH BARS TO MATCHING UNITS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#b8b0a0",
        letterSpacing: 1
      }).setOrigin(0.5, 0.5);
      this.equationText = scene.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "22px",
        color: "#ffe599",
        stroke: "#10131c",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.wholeBadgeA = scene.add.text(0, 0, "1 WHOLE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#ffd166"
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.wholeBadgeB = scene.add.text(0, 0, "OVERFLOW", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#90e0ef"
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.container.add([
        this.frameGfx,
        this.cellsGfx,
        this.statusText,
        this.equationText,
        this.wholeBadgeA,
        this.wholeBadgeB,
        this.flyingLayer
      ]);
    }
    setLayout(x, y, w, h, compact = false) {
      this.container.setPosition(x, y);
      this.moldW = Math.round(w);
      this.moldH = Math.round(h);
      this.statusText.setFontSize(compact ? "11px" : "13px");
      this.equationText.setFontSize(compact ? "17px" : "22px");
      this.equationText.setPosition(0, -this.moldH / 2 - (compact ? 18 : 22));
      this.statusText.setPosition(0, 0);
      this.redraw();
    }
    reset(matchedDen) {
      this.matchedDen = matchedDen;
      this.forgedState = null;
      this.flyingLayer.removeAll(true);
      this.equationText.setVisible(false);
      this.wholeBadgeA.setVisible(false);
      this.wholeBadgeB.setVisible(false);
      this.statusText.setVisible(true);
      this.updateStatusCopy();
      this.redraw();
    }
    setMatchedDenominator(den) {
      if (this.forgedState) return;
      this.matchedDen = den;
      this.updateStatusCopy();
      this.redraw();
    }
    updateStatusCopy() {
      if (this.matchedDen) {
        this.statusText.setText(`RESONANCE LOCKED (${denominatorName(this.matchedDen).toUpperCase()}) \u2014 READY TO FORGE`).setColor("#ffd166");
      } else {
        this.statusText.setText("ALLOY MOLD \u2014 MATCH UNIT SIZES TO FORGE").setColor("#a7a096");
      }
    }
    playForgeAnimation(params) {
      const { numA, numB, den, op, fromA, fromB, onUnitLand, onComplete } = params;
      this.flyingLayer.removeAll(true);
      this.statusText.setVisible(false);
      this.forgedState = {
        numA,
        numB,
        den,
        op,
        filledAmethyst: 0,
        filledSapphire: 0,
        cancelledCount: 0
      };
      const resultNum = op === "+" ? numA + numB : numA - numB;
      const isOverflow = op === "+" && resultNum > den;
      const opSymbol = op === "+" ? "+" : "\u2212";
      const fmt = formatFractionResult(resultNum, den);
      let eq = `${numA}/${den} ${opSymbol} ${numB}/${den} = ${fmt.raw}`;
      if (fmt.simplified && fmt.simplified !== fmt.raw) {
        eq += ` = ${fmt.simplified}`;
      }
      if (fmt.mixed) {
        eq += ` = ${fmt.mixed}`;
      }
      this.equationText.setText(eq).setVisible(true).setAlpha(0);
      this.scene.tweens.add({
        targets: this.equationText,
        alpha: 1,
        duration: 380,
        ease: "Quad.easeOut"
      });
      this.redraw();
      const maxTiles = Math.max(numA + numB, 1);
      const staggerMs = Math.max(24, Math.min(60, Math.round(480 / maxTiles)));
      const travelMs = 280;
      for (let i = 0; i < numA; i++) {
        const src = fromA[i % fromA.length];
        const dst = this.getSlotLocalRect(i, den, isOverflow);
        this.spawnFlyingTile(
          src.x - this.container.x,
          src.y - this.container.y,
          dst.x + dst.w / 2,
          dst.y + dst.h / 2,
          dst.w,
          dst.h,
          10309341,
          15055103,
          i * staggerMs,
          travelMs,
          () => {
            if (!this.forgedState) return;
            this.forgedState.filledAmethyst = Math.min(numA, this.forgedState.filledAmethyst + 1);
            this.redraw();
            if (i % 2 === 0 || numA <= 6) onUnitLand?.();
          }
        );
      }
      const phase2Start = numA * staggerMs + 140;
      for (let j = 0; j < numB; j++) {
        const src = fromB[j % fromB.length];
        const targetIndex = op === "+" ? numA + j : numA - 1 - j;
        const dst = this.getSlotLocalRect(Math.max(0, targetIndex), den, isOverflow);
        this.spawnFlyingTile(
          src.x - this.container.x,
          src.y - this.container.y,
          dst.x + dst.w / 2,
          dst.y + dst.h / 2,
          dst.w,
          dst.h,
          2201331,
          9494767,
          phase2Start + j * staggerMs,
          travelMs,
          () => {
            if (!this.forgedState) return;
            if (op === "+") {
              this.forgedState.filledSapphire = Math.min(numB, this.forgedState.filledSapphire + 1);
            } else {
              this.forgedState.cancelledCount = Math.min(numB, this.forgedState.cancelledCount + 1);
              this.spawnCancelBurst(dst.x + dst.w / 2, dst.y + dst.h / 2);
            }
            this.redraw();
            if (j % 2 === 0 || numB <= 6) onUnitLand?.();
          }
        );
      }
      const totalMs = phase2Start + numB * staggerMs + travelMs + 120;
      this.scene.time.delayedCall(totalMs, () => {
        onComplete?.();
      });
    }
    spawnFlyingTile(sx, sy, tx, ty, w, h, fillColor, borderColor, delayMs, durationMs, onArrive) {
      const tile = this.scene.add.rectangle(
        sx,
        sy,
        Math.max(8, w - 2),
        Math.max(12, h - 4),
        fillColor,
        0.92
      );
      tile.setStrokeStyle(1.5, borderColor, 0.9);
      tile.setAlpha(0);
      this.flyingLayer.add(tile);
      this.scene.tweens.add({
        targets: tile,
        x: tx,
        y: ty,
        alpha: 1,
        delay: delayMs,
        duration: durationMs,
        ease: "Cubic.easeInOut",
        onStart: () => {
          tile.setAlpha(0.95);
        },
        onComplete: () => {
          tile.destroy();
          onArrive();
        }
      });
    }
    spawnCancelBurst(lx, ly) {
      const ring = this.scene.add.circle(lx, ly, 8, 13169919, 0.7);
      this.flyingLayer.add(ring);
      this.scene.tweens.add({
        targets: ring,
        scale: 2.3,
        alpha: 0,
        duration: 240,
        ease: "Quad.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    getSlotLocalRect(slotIndex, den, isOverflow) {
      const padX = 10;
      const padY = 9;
      const innerH = this.moldH - padY * 2;
      const y = -innerH / 2;
      if (!isOverflow) {
        const innerW = this.moldW - padX * 2;
        const sw2 = innerW / den;
        return {
          x: -innerW / 2 + slotIndex * sw2,
          y,
          w: sw2,
          h: innerH
        };
      }
      const gap = 18;
      const singleBarW = (this.moldW - padX * 2 - gap) / 2;
      const sw = singleBarW / den;
      if (slotIndex < den) {
        return {
          x: -this.moldW / 2 + padX + slotIndex * sw,
          y,
          w: sw,
          h: innerH
        };
      }
      const remIdx = slotIndex - den;
      return {
        x: gap / 2 + remIdx * sw,
        y,
        w: sw,
        h: innerH
      };
    }
    redraw() {
      const fg = this.frameGfx;
      const cg = this.cellsGfx;
      fg.clear();
      cg.clear();
      const w = this.moldW;
      const h = this.moldH;
      const x0 = -w / 2;
      const y0 = -h / 2;
      fg.fillStyle(724501, 0.92);
      fg.fillRoundedRect(x0 - 6, y0 - 6, w + 12, h + 12, 10);
      const borderColor = this.forgedState ? 16765286 : this.matchedDen ? 16041322 : 9069627;
      fg.lineStyle(2.2, borderColor, this.forgedState || this.matchedDen ? 0.95 : 0.72);
      fg.strokeRoundedRect(x0 - 4, y0 - 4, w + 8, h + 8, 9);
      fg.fillStyle(1317156, 0.94);
      fg.fillRoundedRect(x0, y0, w, h, 6);
      if (!this.forgedState) {
        if (this.matchedDen && this.matchedDen <= 48) {
          const innerW = w - 20;
          const sw = innerW / this.matchedDen;
          cg.lineStyle(1, 16765286, 0.22);
          for (let i = 1; i < this.matchedDen; i++) {
            const lx = -innerW / 2 + i * sw;
            cg.lineBetween(lx, y0 + 8, lx, y0 + h - 8);
          }
        }
        return;
      }
      const { numA, numB, den, op, filledAmethyst, filledSapphire, cancelledCount } = this.forgedState;
      const resultNum = op === "+" ? numA + numB : numA - numB;
      const isOverflow = op === "+" && resultNum > den;
      const totalSlots = isOverflow ? den * 2 : den;
      this.wholeBadgeA.setVisible(isOverflow);
      this.wholeBadgeB.setVisible(isOverflow);
      if (isOverflow) {
        const gap = 18;
        const singleBarW = (w - 20 - gap) / 2;
        this.wholeBadgeA.setPosition(-gap / 2 - singleBarW / 2, h / 2 + 12);
        this.wholeBadgeB.setPosition(gap / 2 + singleBarW / 2, h / 2 + 12);
      }
      for (let i = 0; i < totalSlots; i++) {
        const r = this.getSlotLocalRect(i, den, isOverflow);
        cg.fillStyle(1843761, 0.9);
        cg.fillRect(r.x + 1, r.y + 1, Math.max(1, r.w - 2), r.h - 2);
        cg.lineStyle(1.2, 921880, 0.95);
        cg.strokeRect(r.x, r.y, r.w, r.h);
      }
      if (op === "+") {
        for (let i = 0; i < filledAmethyst; i++) {
          const r = this.getSlotLocalRect(i, den, isOverflow);
          this.drawFilledCell(cg, r, 9256918, 14723839);
        }
        for (let j = 0; j < filledSapphire; j++) {
          const r = this.getSlotLocalRect(numA + j, den, isOverflow);
          this.drawFilledCell(cg, r, 2001125, 9494767);
        }
      } else {
        const remaining = Math.max(0, filledAmethyst - cancelledCount);
        for (let i = 0; i < remaining; i++) {
          const r = this.getSlotLocalRect(i, den, isOverflow);
          this.drawFilledCell(cg, r, 9256918, 14723839);
        }
        for (let k = remaining; k < filledAmethyst; k++) {
          const r = this.getSlotLocalRect(k, den, isOverflow);
          cg.lineStyle(1.5, 9494767, 0.45);
          cg.strokeRect(r.x + 2, r.y + 2, Math.max(1, r.w - 4), r.h - 4);
          cg.lineBetween(r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3);
        }
      }
      if (isOverflow) {
        const gap = 18;
        const singleBarW = (w - 20 - gap) / 2;
        cg.lineStyle(2, 16765286, 0.9);
        cg.strokeRect(-w / 2 + 10, -(h - 18) / 2, singleBarW, h - 18);
        cg.lineStyle(1.8, 9494767, 0.7);
        cg.strokeRect(gap / 2, -(h - 18) / 2, singleBarW, h - 18);
      } else {
        cg.lineStyle(2, 16765286, 0.85);
        cg.strokeRect(-w / 2 + 10, -(h - 18) / 2, w - 20, h - 18);
      }
    }
    drawFilledCell(g, r, fill, highlight) {
      const pad = r.w > 12 ? 1.5 : 0.75;
      g.fillStyle(fill, 0.95);
      g.fillRect(r.x + pad, r.y + pad, Math.max(1, r.w - pad * 2), r.h - pad * 2);
      g.fillStyle(highlight, 0.36);
      g.fillRect(r.x + pad, r.y + pad, Math.max(1, r.w - pad * 2), Math.max(2, r.h * 0.2));
      g.lineStyle(1, 1053468, 0.9);
      g.strokeRect(r.x, r.y, r.w, r.h);
    }
  };

  // src/render/brassButton.ts
  var VARIANT_PALETTE = {
    primary: {
      fill: 9393698,
      hover: 11758893,
      border: 16765286,
      text: "#fff8e7"
    },
    secondary: {
      fill: 2238776,
      hover: 3094862,
      border: 12094293,
      text: "#e8dec8"
    },
    amethyst: {
      fill: 4988275,
      hover: 6760857,
      border: 14198527,
      text: "#f8ecff"
    },
    sapphire: {
      fill: 1066885,
      hover: 1597875,
      border: 9233919,
      text: "#ebfaff"
    },
    icon: {
      fill: 1843760,
      hover: 2765639,
      border: 13211224,
      text: "#f6ebd4"
    }
  };
  var BrassButton = class {
    container;
    bg;
    labelText;
    hitZone;
    w;
    h;
    variant;
    hovered = false;
    pressed = false;
    highlighted = false;
    disabled = false;
    constructor(scene, opts) {
      this.w = opts.width;
      this.h = opts.height;
      this.variant = opts.variant ?? "secondary";
      this.container = scene.add.container(0, 0);
      this.bg = scene.add.graphics();
      this.labelText = scene.add.text(0, 0, opts.label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: `${opts.fontSize ?? 16}px`,
        color: VARIANT_PALETTE[this.variant].text,
        align: "center"
      }).setOrigin(0.5, 0.5);
      const hitW = Math.max(44, this.w);
      const hitH = Math.max(44, this.h);
      this.hitZone = scene.add.zone(0, 0, hitW, hitH).setInteractive({ useHandCursor: true });
      this.hitZone.on("pointerover", () => {
        if (this.disabled) return;
        this.hovered = true;
        this.redraw();
      });
      this.hitZone.on("pointerout", () => {
        this.hovered = false;
        this.pressed = false;
        this.container.setScale(1);
        this.redraw();
      });
      this.hitZone.on("pointerdown", () => {
        if (this.disabled) return;
        this.pressed = true;
        this.container.setScale(0.95);
        this.redraw();
      });
      this.hitZone.on("pointerup", () => {
        if (this.disabled) return;
        const wasPressed = this.pressed;
        this.pressed = false;
        this.container.setScale(1);
        this.redraw();
        if (wasPressed) {
          opts.onClick();
        }
      });
      this.container.add([this.bg, this.labelText, this.hitZone]);
      this.redraw();
    }
    setPosition(x, y) {
      this.container.setPosition(x, y);
      return this;
    }
    setSize(w, h, fontSize) {
      this.w = Math.round(w);
      this.h = Math.round(h);
      this.hitZone.setSize(Math.max(44, this.w), Math.max(44, this.h));
      if (fontSize !== void 0) {
        this.labelText.setFontSize(`${fontSize}px`);
      }
      this.redraw();
      return this;
    }
    setLabel(label) {
      this.labelText.setText(label);
      return this;
    }
    setVariant(variant) {
      this.variant = variant;
      this.labelText.setColor(VARIANT_PALETTE[variant].text);
      this.redraw();
      return this;
    }
    setHighlighted(highlighted) {
      if (this.highlighted !== highlighted) {
        this.highlighted = highlighted;
        this.redraw();
      }
      return this;
    }
    setDisabled(disabled) {
      this.disabled = disabled;
      this.container.setAlpha(disabled ? 0.45 : 1);
      this.redraw();
      return this;
    }
    setVisible(visible) {
      this.container.setVisible(visible);
      return this;
    }
    redraw() {
      const g = this.bg;
      g.clear();
      const p = VARIANT_PALETTE[this.variant];
      const hw = this.w / 2;
      const hh = this.h / 2;
      const radius = Math.min(10, Math.round(this.h * 0.28));
      if (this.highlighted && !this.disabled) {
        g.fillStyle(16765286, 0.24);
        g.fillRoundedRect(-hw - 5, -hh - 5, this.w + 10, this.h + 10, radius + 3);
      }
      g.fillStyle(526863, 0.72);
      g.fillRoundedRect(-hw, -hh + 3, this.w, this.h, radius);
      const fillCol = this.hovered && !this.disabled ? p.hover : p.fill;
      g.fillStyle(fillCol, 0.96);
      g.fillRoundedRect(-hw, -hh, this.w, this.h, radius);
      g.fillStyle(16777215, this.pressed ? 0.05 : 0.14);
      g.fillRoundedRect(-hw + 2, -hh + 2, this.w - 4, Math.max(4, this.h * 0.34), Math.max(3, radius - 2));
      g.lineStyle(this.highlighted ? 2.4 : 1.7, this.highlighted ? 16770195 : p.border, 0.95);
      g.strokeRoundedRect(-hw, -hh, this.w, this.h, radius);
    }
  };

  // src/scenes/ForgeScene.ts
  var MAX_DENOMINATOR = 48;
  var ForgeScene = class extends import_phaser.default.Scene {
    audio;
    isCoarsePointer = false;
    // Game state
    screen = "title";
    orderIndex = 0;
    endless = false;
    currentOrder = FORGE_ORDERS[0];
    multA = 1;
    multB = 1;
    score = 0;
    streak = 0;
    bestStreak = 0;
    lcdHits = 0;
    ordersForged = 0;
    forged = false;
    forgingInProgress = false;
    lastFeedback = "";
    simTime = 0;
    gamepadCooldown = 0;
    // Background & atmosphere
    bgImage;
    bgVignette;
    embers = [];
    sparkLayer;
    // Gameplay layer
    playLayer;
    hudBarBg;
    hudOrderText;
    hudTitleText;
    hudScoreText;
    hudStreakText;
    muteBtn;
    helpBtn;
    feedbackBg;
    feedbackText;
    barA;
    barB;
    alloyMold;
    // Operation medallion & cutter icon
    opMedallionGfx;
    opMedallionText;
    cutterSprite;
    // Slice controls
    sliceAPanelGfx;
    sliceALabel;
    sliceAMinusBtn;
    sliceAPlusBtn;
    sliceBPanelGfx;
    sliceBLabel;
    sliceBMinusBtn;
    sliceBPlusBtn;
    forgeBtn;
    nextBtn;
    resetBtn;
    controlHintText;
    // Title overlay layer
    titleLayer;
    titleBackdrop;
    titleEmblem;
    titleEmblemBaseY = 0;
    titleCutterLeft;
    titleCutterRight;
    titleHeading;
    titleSubtitle;
    titleGuideCard;
    titleGuideText;
    startBtn;
    // Help modal layer
    helpLayer;
    helpBackdrop;
    helpCard;
    helpHeading;
    helpBody;
    helpCloseBtn;
    // Victory / Gameover overlay layer
    endLayer;
    endBackdrop;
    endCard;
    endEmblem;
    endHeading;
    endStatsText;
    playAgainBtn;
    endlessBtn;
    resizeHandler;
    constructor() {
      super({ key: "ForgeScene" });
    }
    setAudio(audio) {
      this.audio = audio;
    }
    preload() {
      this.load.image("forge_anvil", "assets/backgrounds/forge_anvil.png");
      this.load.image("forge_emblem", "assets/sprites/forge_emblem.png");
      this.load.image("grid_cutter", "assets/sprites/grid_cutter.png");
    }
    create() {
      this.isCoarsePointer = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
      this.screen = "title";
      this.orderIndex = 0;
      this.endless = false;
      this.currentOrder = FORGE_ORDERS[0];
      this.multA = 1;
      this.multB = 1;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.lcdHits = 0;
      this.ordersForged = 0;
      this.forged = false;
      this.forgingInProgress = false;
      this.lastFeedback = "";
      this.embers = [];
      this.input.mouse?.disableContextMenu();
      this.buildBackground();
      this.buildPlayLayer();
      this.buildTitleLayer();
      this.buildHelpLayer();
      this.buildEndLayer();
      this.bindKeyboard();
      this.loadOrder(FORGE_ORDERS[0], false);
      this.setScreen("title");
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "forge_anvil").setOrigin(0.5, 0.5);
      this.bgVignette = this.add.graphics();
      this.sparkLayer = this.add.container(0, 0);
      for (let i = 0; i < 24; i++) {
        const r = import_phaser.default.Math.FloatBetween(1.4, 3.2);
        const col = i % 3 === 0 ? 16765286 : i % 3 === 1 ? 16747586 : 14723839;
        const gfx = this.add.circle(
          import_phaser.default.Math.FloatBetween(0, Math.max(640, this.scale.width)),
          import_phaser.default.Math.FloatBetween(0, Math.max(400, this.scale.height)),
          r,
          col,
          0.4
        );
        this.embers.push({
          gfx,
          vx: import_phaser.default.Math.FloatBetween(-10, 10),
          vy: import_phaser.default.Math.FloatBetween(-26, -12),
          life: import_phaser.default.Math.FloatBetween(0, 4),
          maxLife: import_phaser.default.Math.FloatBetween(3.5, 6.5),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.22, 0.52)
        });
      }
    }
    buildPlayLayer() {
      this.playLayer = this.add.container(0, 0);
      this.hudBarBg = this.add.graphics();
      this.hudOrderText = this.add.text(0, 0, "ORDER 1 / 10", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#ffd166"
      }).setOrigin(0, 0.5);
      this.hudTitleText = this.add.text(0, 0, "Apprentice Seam", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#dfd5c3"
      }).setOrigin(0, 0.5);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#f8f2e4"
      }).setOrigin(0.5, 0.5);
      this.hudStreakText = this.add.text(0, 0, "STREAK \xD70", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#90e0ef"
      }).setOrigin(0.5, 0.5);
      this.muteBtn = new BrassButton(this, {
        label: this.audio?.isMuted() ? "MUTE" : "SFX",
        width: 58,
        height: 36,
        variant: "icon",
        fontSize: 13,
        onClick: () => {
          this.audio?.unlockAndStartBgm();
          const muted = this.audio?.toggleMute() ?? false;
          this.muteBtn.setLabel(muted ? "MUTE" : "SFX");
          if (!muted) this.audio?.play("ui_click");
        }
      });
      this.helpBtn = new BrassButton(this, {
        label: "?",
        width: 44,
        height: 36,
        variant: "icon",
        fontSize: 17,
        onClick: () => {
          this.audio?.unlockAndStartBgm();
          this.audio?.play("ui_click");
          this.helpLayer.setVisible(true);
        }
      });
      this.feedbackBg = this.add.graphics();
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#f3ebd8",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.barA = new CrystalBarView(this, "amethyst");
      this.barA.onSliceClick = (delta) => this.sliceA(delta);
      this.barB = new CrystalBarView(this, "sapphire");
      this.barB.onSliceClick = (delta) => this.sliceB(delta);
      this.opMedallionGfx = this.add.graphics();
      this.opMedallionText = this.add.text(0, 0, "+", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "34px",
        color: "#ffe599"
      }).setOrigin(0.5, 0.5);
      this.cutterSprite = this.add.image(0, 0, "grid_cutter").setOrigin(0.5, 0.5).setAlpha(0.88);
      this.sliceAPanelGfx = this.add.graphics();
      this.sliceALabel = this.add.text(0, 0, "H-CUTS \xD71", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#e5b8ff"
      }).setOrigin(0.5, 0.5);
      this.sliceAMinusBtn = new BrassButton(this, {
        label: "\u2212",
        width: 44,
        height: 38,
        variant: "amethyst",
        fontSize: 22,
        onClick: () => this.sliceA(-1)
      });
      this.sliceAPlusBtn = new BrassButton(this, {
        label: "+",
        width: 44,
        height: 38,
        variant: "amethyst",
        fontSize: 22,
        onClick: () => this.sliceA(1)
      });
      this.sliceBPanelGfx = this.add.graphics();
      this.sliceBLabel = this.add.text(0, 0, "V-CUTS \xD71", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#90e0ef"
      }).setOrigin(0.5, 0.5);
      this.sliceBMinusBtn = new BrassButton(this, {
        label: "\u2212",
        width: 44,
        height: 38,
        variant: "sapphire",
        fontSize: 22,
        onClick: () => this.sliceB(-1)
      });
      this.sliceBPlusBtn = new BrassButton(this, {
        label: "+",
        width: 44,
        height: 38,
        variant: "sapphire",
        fontSize: 22,
        onClick: () => this.sliceB(1)
      });
      this.forgeBtn = new BrassButton(this, {
        label: "FORGE ALLOY",
        width: 158,
        height: 46,
        variant: "primary",
        fontSize: 16,
        onClick: () => this.forge()
      });
      this.nextBtn = new BrassButton(this, {
        label: "NEXT ORDER \u2192",
        width: 168,
        height: 46,
        variant: "primary",
        fontSize: 16,
        onClick: () => this.nextOrder()
      });
      this.nextBtn.setVisible(false);
      this.resetBtn = new BrassButton(this, {
        label: "RESET CUTS",
        width: 118,
        height: 34,
        variant: "secondary",
        fontSize: 13,
        onClick: () => this.resetCuts()
      });
      this.alloyMold = new AlloyMoldView(this);
      this.controlHintText = this.add.text(
        0,
        0,
        this.isCoarsePointer ? "Tap a crystal bar or + / \u2212 to slice \u2022 Tap FORGE ALLOY when denominators match" : "Click a bar or + / \u2212 to slice (Keys: Q/A & E/D) \u2022 Space / Enter to Forge \u2022 R to Reset",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          color: "#9e978b"
        }
      ).setOrigin(0.5, 0.5);
      this.playLayer.add([
        this.hudBarBg,
        this.hudOrderText,
        this.hudTitleText,
        this.hudScoreText,
        this.hudStreakText,
        this.muteBtn.container,
        this.helpBtn.container,
        this.feedbackBg,
        this.feedbackText,
        this.barA.container,
        this.barB.container,
        this.opMedallionGfx,
        this.opMedallionText,
        this.cutterSprite,
        this.sliceAPanelGfx,
        this.sliceALabel,
        this.sliceAMinusBtn.container,
        this.sliceAPlusBtn.container,
        this.sliceBPanelGfx,
        this.sliceBLabel,
        this.sliceBMinusBtn.container,
        this.sliceBPlusBtn.container,
        this.forgeBtn.container,
        this.nextBtn.container,
        this.resetBtn.container,
        this.alloyMold.container,
        this.controlHintText
      ]);
    }
    buildTitleLayer() {
      this.titleLayer = this.add.container(0, 0).setDepth(20);
      this.titleBackdrop = this.add.graphics();
      this.titleEmblem = this.add.image(0, 0, "forge_emblem").setOrigin(0.5, 0.68);
      this.titleCutterLeft = this.add.image(0, 0, "grid_cutter").setOrigin(0.5, 0.5).setAngle(-32);
      this.titleCutterRight = this.add.image(0, 0, "grid_cutter").setOrigin(0.5, 0.5).setAngle(32);
      this.titleHeading = this.add.text(0, 0, "COMMON DENOMINATOR\nFOUNDRY", {
        fontFamily: "Spectral, Georgia, serif",
        fontStyle: "bold",
        fontSize: "42px",
        color: "#fcefd3",
        align: "center",
        stroke: "#12151e",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.titleSubtitle = this.add.text(0, 0, "Stained-Glass Fraction Forge  \u2022  Grade 5 Math", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#f4c56a",
        letterSpacing: 1.5
      }).setOrigin(0.5, 0.5);
      this.titleGuideCard = this.add.graphics();
      this.titleGuideText = this.add.text(
        0,
        0,
        "1. Slice Amethyst horizontally & Sapphire vertically into matching unit sizes\n2. Form equivalent fractions with a shared common denominator\n3. Press FORGE ALLOY to fuse (+) or carve (\u2212) the crystal bars",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          color: "#e8e0cf",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5, 0.5);
      this.startBtn = new BrassButton(this, {
        label: "START FORGING",
        width: 230,
        height: 54,
        variant: "primary",
        fontSize: 20,
        onClick: () => this.startGame()
      });
      this.startBtn.setHighlighted(true);
      this.titleLayer.add([
        this.titleBackdrop,
        this.titleCutterLeft,
        this.titleCutterRight,
        this.titleEmblem,
        this.titleHeading,
        this.titleSubtitle,
        this.titleGuideCard,
        this.titleGuideText,
        this.startBtn.container
      ]);
    }
    buildHelpLayer() {
      this.helpLayer = this.add.container(0, 0).setDepth(35).setVisible(false);
      this.helpBackdrop = this.add.graphics();
      this.helpCard = this.add.graphics();
      this.helpHeading = this.add.text(0, 0, "CRYSTAL-SMITH FORGE GUIDE", {
        fontFamily: "Spectral, Georgia, serif",
        fontStyle: "bold",
        fontSize: "26px",
        color: "#ffd166"
      }).setOrigin(0.5, 0.5);
      this.helpBody = this.add.text(
        0,
        0,
        "\u2022 Unlike denominators (like 2/3 and 1/4) have different-sized crystal pieces.\n\u2022 Use the + / \u2212 cutters (or tap a bar) to slice Bar A horizontally and Bar B vertically.\n\u2022 Slicing multiplies both numerator and denominator equally (2/3 \u2192 8/12, 1/4 \u2192 3/12).\n\u2022 Once both bars share the same denominator, press FORGE ALLOY to add (+) or subtract (\u2212)!\n\u2022 Matching the Least Common Denominator earns a +50 Precision Bonus.",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          color: "#ece5d5",
          lineSpacing: 8,
          wordWrap: { width: 520 }
        }
      ).setOrigin(0.5, 0.5);
      this.helpCloseBtn = new BrassButton(this, {
        label: "BACK TO ANVIL",
        width: 190,
        height: 46,
        variant: "primary",
        fontSize: 16,
        onClick: () => {
          this.audio?.play("ui_click");
          this.helpLayer.setVisible(false);
        }
      });
      this.helpLayer.add([
        this.helpBackdrop,
        this.helpCard,
        this.helpHeading,
        this.helpBody,
        this.helpCloseBtn.container
      ]);
    }
    buildEndLayer() {
      this.endLayer = this.add.container(0, 0).setDepth(30).setVisible(false);
      this.endBackdrop = this.add.graphics();
      this.endCard = this.add.graphics();
      this.endEmblem = this.add.image(0, 0, "forge_emblem").setOrigin(0.5, 0.68);
      this.endHeading = this.add.text(0, 0, "MASTER FOUNDRY COMPLETE!", {
        fontFamily: "Spectral, Georgia, serif",
        fontStyle: "bold",
        fontSize: "34px",
        color: "#ffd166",
        stroke: "#12151e",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      this.endStatsText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: "#f3ebd8",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5);
      this.playAgainBtn = new BrassButton(this, {
        label: "PLAY AGAIN",
        width: 185,
        height: 50,
        variant: "primary",
        fontSize: 17,
        onClick: () => this.restartGame()
      });
      this.endlessBtn = new BrassButton(this, {
        label: "ENDLESS FORGE",
        width: 185,
        height: 50,
        variant: "sapphire",
        fontSize: 17,
        onClick: () => this.startEndlessMode()
      });
      this.endLayer.add([
        this.endBackdrop,
        this.endCard,
        this.endEmblem,
        this.endHeading,
        this.endStatsText,
        this.playAgainBtn.container,
        this.endlessBtn.container
      ]);
    }
    bindKeyboard() {
      this.input.keyboard?.on("keydown", (event) => {
        if (this.helpLayer.visible) {
          if (event.code === "Escape" || event.code === "Space" || event.code === "Enter") {
            this.helpLayer.setVisible(false);
          }
          return;
        }
        if (this.screen === "title") {
          if (event.code === "Space" || event.code === "Enter") {
            this.startGame();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (event.code === "Space" || event.code === "Enter") {
            this.restartGame();
          }
          return;
        }
        switch (event.code) {
          case "KeyQ":
          case "ArrowRight":
            this.sliceA(1);
            break;
          case "KeyA":
          case "ArrowLeft":
            this.sliceA(-1);
            break;
          case "KeyE":
          case "ArrowUp":
            this.sliceB(1);
            break;
          case "KeyD":
          case "ArrowDown":
            this.sliceB(-1);
            break;
          case "KeyR":
            this.resetCuts();
            break;
          case "KeyM": {
            const muted = this.audio?.toggleMute() ?? false;
            this.muteBtn.setLabel(muted ? "MUTE" : "SFX");
            break;
          }
          case "Space":
          case "Enter":
            if (this.forged) {
              this.nextOrder();
            } else {
              this.forge();
            }
            break;
        }
      });
    }
    startGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("ui_click");
      this.orderIndex = 0;
      this.endless = false;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.lcdHits = 0;
      this.ordersForged = 0;
      this.loadOrder(FORGE_ORDERS[0], true);
      this.setScreen("playing");
    }
    restartGame() {
      this.startGame();
    }
    startEndlessMode() {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("ui_click");
      this.endless = true;
      this.orderIndex = FORGE_ORDERS.length;
      this.loadOrder(generateEndlessOrder(this.orderIndex + 1), true);
      this.setScreen("playing");
    }
    setScreen(next) {
      this.screen = next;
      this.titleLayer.setVisible(next === "title");
      this.endLayer.setVisible(next === "gameover");
      this.playLayer.setAlpha(next === "title" ? 0.36 : 1);
      this.barA.setLocked(next !== "playing" || this.forged || this.forgingInProgress);
      this.barB.setLocked(next !== "playing" || this.forged || this.forgingInProgress);
      this.layout(this.scale.width, this.scale.height);
    }
    loadOrder(order, announceHint) {
      this.currentOrder = order;
      this.multA = 1;
      this.multB = 1;
      this.forged = false;
      this.forgingInProgress = false;
      this.barA.setFraction(order.a.num, order.a.den, 1);
      this.barB.setFraction(order.b.num, order.b.den, 1);
      this.barA.setLocked(this.screen !== "playing");
      this.barB.setLocked(this.screen !== "playing");
      this.opMedallionText.setText(order.op === "+" ? "+" : "\u2212");
      this.forgeBtn.setVisible(true).setDisabled(false);
      this.nextBtn.setVisible(false);
      this.resetBtn.setVisible(true).setDisabled(false);
      this.sliceAMinusBtn.setDisabled(true);
      this.sliceAPlusBtn.setDisabled(false);
      this.sliceBMinusBtn.setDisabled(true);
      this.sliceBPlusBtn.setDisabled(false);
      const matched = this.isDenominatorMatched();
      this.barA.setMatched(matched);
      this.barB.setMatched(matched);
      this.alloyMold.reset(matched ? this.getDenA() : null);
      if (announceHint) {
        const defaultMsg = order.hint ?? `Subdivide ${order.a.num}/${order.a.den} and ${order.b.num}/${order.b.den} into matching unit pieces, then press FORGE ALLOY.`;
        this.setFeedback(defaultMsg, "#e8e0cf");
      }
      this.refreshHud();
    }
    getDenA() {
      return this.currentOrder.a.den * this.multA;
    }
    getDenB() {
      return this.currentOrder.b.den * this.multB;
    }
    isDenominatorMatched() {
      return this.getDenA() === this.getDenB();
    }
    sliceA(delta) {
      if (this.screen !== "playing" || this.forged || this.forgingInProgress) return;
      this.audio?.unlockAndStartBgm();
      const next = this.multA + delta;
      if (next < 1 || this.currentOrder.a.den * next > MAX_DENOMINATOR) return;
      this.multA = next;
      this.barA.setFraction(this.currentOrder.a.num, this.currentOrder.a.den, this.multA);
      this.barA.triggerSliceFlash();
      this.audio?.play(delta > 0 ? "slice" : "reset_cut", {
        rate: 0.92 + Math.min(0.35, this.multA * 0.045)
      });
      this.spawnEdgeSparks(this.barA.container.x, this.barA.container.y, 14723839, 7);
      this.onSliceUpdated();
    }
    sliceB(delta) {
      if (this.screen !== "playing" || this.forged || this.forgingInProgress) return;
      this.audio?.unlockAndStartBgm();
      const next = this.multB + delta;
      if (next < 1 || this.currentOrder.b.den * next > MAX_DENOMINATOR) return;
      this.multB = next;
      this.barB.setFraction(this.currentOrder.b.num, this.currentOrder.b.den, this.multB);
      this.barB.triggerSliceFlash();
      this.audio?.play(delta > 0 ? "slice" : "reset_cut", {
        rate: 0.92 + Math.min(0.35, this.multB * 0.045)
      });
      this.spawnEdgeSparks(this.barB.container.x, this.barB.container.y, 9494767, 7);
      this.onSliceUpdated();
    }
    resetCuts() {
      if (this.screen !== "playing" || this.forged || this.forgingInProgress) return;
      this.audio?.unlockAndStartBgm();
      if (this.multA === 1 && this.multB === 1) return;
      this.multA = 1;
      this.multB = 1;
      this.barA.setFraction(this.currentOrder.a.num, this.currentOrder.a.den, 1);
      this.barB.setFraction(this.currentOrder.b.num, this.currentOrder.b.den, 1);
      this.audio?.play("reset_cut");
      this.onSliceUpdated();
    }
    onSliceUpdated() {
      const denA = this.getDenA();
      const denB = this.getDenB();
      const matched = denA === denB;
      this.barA.setMatched(matched);
      this.barB.setMatched(matched);
      this.alloyMold.setMatchedDenominator(matched ? denA : null);
      this.forgeBtn.setHighlighted(matched);
      this.sliceAMinusBtn.setDisabled(this.multA <= 1);
      this.sliceAPlusBtn.setDisabled(this.currentOrder.a.den * (this.multA + 1) > MAX_DENOMINATOR);
      this.sliceBMinusBtn.setDisabled(this.multB <= 1);
      this.sliceBPlusBtn.setDisabled(this.currentOrder.b.den * (this.multB + 1) > MAX_DENOMINATOR);
      if (matched) {
        const unitLabel = denominatorName(denA);
        this.setFeedback(
          `Common denominator locked: ${unitLabel}! Press FORGE ALLOY to bond.`,
          "#ffd166"
        );
      } else {
        this.setFeedback(
          `Current cuts: ${denominatorName(denA)} vs ${denominatorName(denB)} \u2014 match both denominators to forge.`,
          "#dfd5c3"
        );
      }
      this.refreshHud();
    }
    forge() {
      if (this.screen !== "playing" || this.forged || this.forgingInProgress) return;
      this.audio?.unlockAndStartBgm();
      const denA = this.getDenA();
      const denB = this.getDenB();
      if (denA !== denB) {
        this.streak = 0;
        this.audio?.play("mismatch");
        this.barA.playBounce(1);
        this.barB.playBounce(-1);
        this.cameras.main.shake(150, 45e-4);
        const midX = (this.barA.container.x + this.barB.container.x) / 2;
        const midY = this.barA.container.y;
        this.spawnEdgeSparks(midX, midY, 16752451, 18);
        this.setFeedback(
          `Mismatched cuts! (${denominatorName(denA)} vs ${denominatorName(denB)}) \u2014 Subdivide both bars to the same unit size.`,
          "#ff8f70"
        );
        this.refreshHud();
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate?.(25);
        }
        return;
      }
      this.forgingInProgress = true;
      this.barA.setLocked(true);
      this.barB.setLocked(true);
      this.forgeBtn.setDisabled(true);
      this.resetBtn.setDisabled(true);
      this.sliceAMinusBtn.setDisabled(true);
      this.sliceAPlusBtn.setDisabled(true);
      this.sliceBMinusBtn.setDisabled(true);
      this.sliceBPlusBtn.setDisabled(true);
      const numA = this.currentOrder.a.num * this.multA;
      const numB = this.currentOrder.b.num * this.multB;
      const commonDen = denA;
      const leastDen = lcm(this.currentOrder.a.den, this.currentOrder.b.den);
      const hitLcd = commonDen === leastDen;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.ordersForged += 1;
      if (hitLcd) this.lcdHits += 1;
      const basePts = 100;
      const lcdBonus = hitLcd ? 50 : 0;
      const streakBonus = Math.min(100, (this.streak - 1) * 20);
      const earned = basePts + lcdBonus + streakBonus;
      this.score += earned;
      this.audio?.play("bond_chime");
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(15);
      }
      const resNum = this.currentOrder.op === "+" ? numA + numB : numA - numB;
      const fmt = formatFractionResult(resNum, commonDen);
      const displayRes = fmt.mixed ?? fmt.simplified ?? fmt.raw;
      const bonusCopy = hitLcd ? ` \u2022 LCD Precision +${lcdBonus}` : "";
      this.setFeedback(`CLEAN BOND! Forged ${displayRes}  (+${earned} pts${bonusCopy})`, "#80ffdb");
      this.refreshHud();
      this.alloyMold.playForgeAnimation({
        numA,
        numB,
        den: commonDen,
        op: this.currentOrder.op,
        fromA: this.barA.getShadedCellWorldPositions(),
        fromB: this.barB.getShadedCellWorldPositions(),
        onUnitLand: () => {
          this.audio?.play("unit_slide", { volume: 0.45, jitter: 0.09 });
        },
        onComplete: () => {
          this.forgingInProgress = false;
          this.forged = true;
          this.forgeBtn.setVisible(false);
          this.resetBtn.setVisible(false);
          const isFinalCurated = !this.endless && this.orderIndex >= FORGE_ORDERS.length - 1;
          this.nextBtn.setLabel(isFinalCurated ? "FINISH SHIFT \u2192" : "NEXT ORDER \u2192").setVisible(true).setHighlighted(true);
          this.audio?.play("level_complete", { volume: 0.65 });
          this.spawnEdgeSparks(this.alloyMold.container.x, this.alloyMold.container.y, 16765286, 20);
        }
      });
    }
    nextOrder() {
      if (this.screen !== "playing" || !this.forged || this.forgingInProgress) return;
      this.audio?.play("ui_click");
      this.orderIndex += 1;
      if (!this.endless && this.orderIndex >= FORGE_ORDERS.length) {
        this.showEndScreen();
        return;
      }
      const next = this.endless ? generateEndlessOrder(this.orderIndex + 1) : FORGE_ORDERS[this.orderIndex];
      this.loadOrder(next, true);
    }
    showEndScreen() {
      this.endStatsText.setText(
        `FINAL SCORE:  ${this.score}
ORDERS FORGED:  ${this.ordersForged}
LCD PRECISION:  ${this.lcdHits} / ${this.ordersForged}
BEST STREAK:  \xD7${this.bestStreak}`
      );
      this.setScreen("gameover");
      this.audio?.play("level_complete");
    }
    setFeedback(msg, colorHex) {
      this.lastFeedback = msg;
      this.feedbackText.setText(msg).setColor(colorHex);
    }
    refreshHud() {
      const orderNum = this.orderIndex + 1;
      this.hudOrderText.setText(
        this.endless ? `MASTER #${orderNum}` : `ORDER ${orderNum} / ${FORGE_ORDERS.length}`
      );
      this.hudTitleText.setText(this.currentOrder.title);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      this.hudStreakText.setText(`STREAK \xD7${this.streak}`);
      this.sliceALabel.setText(`H-CUTS \xD7${this.multA}`);
      this.sliceBLabel.setText(`V-CUTS \xD7${this.multB}`);
      this.muteBtn.setLabel(this.audio?.isMuted() ? "MUTE" : "SFX");
    }
    spawnEdgeSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser.default.Math.FloatBetween(24, 88);
        const dot = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(2, 4.2), color, 0.95);
        this.sparkLayer.add(dot);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser.default.Math.Between(260, 520),
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    layout(w, h) {
      const cx = w / 2;
      const cy = h / 2;
      const compact = h < 520 || w < 780;
      const tex = this.textures.get("forge_anvil").getSourceImage();
      const bgW = tex?.width || 2048;
      const bgH = tex?.height || 1024;
      const bgScale = Math.max(w / bgW, h / bgH);
      this.bgImage.setPosition(cx, cy).setScale(bgScale);
      this.bgVignette.clear();
      this.bgVignette.fillStyle(592658, 0.36);
      this.bgVignette.fillRect(0, 0, w, h);
      const hudH = compact ? 42 : 48;
      const hudY = compact ? 25 : 30;
      const leftSafe = compact ? 64 : 24;
      const rightSafe = compact ? 16 : 24;
      this.hudBarBg.clear();
      this.hudBarBg.fillStyle(1053727, 0.84);
      this.hudBarBg.fillRoundedRect(leftSafe - 8, hudY - hudH / 2, w - leftSafe - rightSafe + 16, hudH, 10);
      this.hudBarBg.lineStyle(1.4, 12093004, 0.65);
      this.hudBarBg.strokeRoundedRect(leftSafe - 8, hudY - hudH / 2, w - leftSafe - rightSafe + 16, hudH, 10);
      const hudFont = compact ? "13px" : "15px";
      this.hudOrderText.setFontSize(hudFont).setPosition(leftSafe + 6, hudY);
      const showOrderTitle = w >= 920;
      this.hudTitleText.setVisible(showOrderTitle).setFontSize("14px").setPosition(leftSafe + 132, hudY);
      const rightBtnsW = 114;
      const midRight = w - rightSafe - rightBtnsW;
      const scoreX = showOrderTitle ? cx + 48 : cx - 18;
      const streakX = Math.min(midRight - 64, scoreX + (compact ? 118 : 148));
      this.hudScoreText.setFontSize(hudFont).setPosition(scoreX, hudY);
      this.hudStreakText.setFontSize(hudFont).setPosition(streakX, hudY);
      this.muteBtn.setSize(compact ? 52 : 58, compact ? 34 : 36, compact ? 12 : 13).setPosition(w - rightSafe - 74, hudY);
      this.helpBtn.setSize(compact ? 40 : 44, compact ? 34 : 36, compact ? 15 : 17).setPosition(w - rightSafe - 22, hudY);
      const fbY = compact ? 61 : 80;
      const fbH = compact ? 24 : 30;
      const fbW = Math.min(w - 36, 760);
      this.feedbackBg.clear();
      this.feedbackBg.fillStyle(1317158, 0.84);
      this.feedbackBg.fillRoundedRect(cx - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);
      this.feedbackBg.lineStyle(1, 9399107, 0.55);
      this.feedbackBg.strokeRoundedRect(cx - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);
      this.feedbackText.setFontSize(compact ? "12px" : "15px").setPosition(cx, fbY).setWordWrapWidth(fbW - 24);
      const centerGap = compact ? 148 : 194;
      const sideMargin = compact ? 22 : 48;
      const barW = Math.max(180, Math.min(compact ? 270 : 360, (w - sideMargin * 2 - centerGap) / 2));
      const barH = compact ? Math.max(74, Math.min(88, h * 0.22)) : Math.max(120, Math.min(162, h * 0.22));
      const barY = compact ? Math.max(162, h * 0.425) : Math.max(230, h * 0.37);
      const barAX = cx - centerGap / 2 - barW / 2;
      const barBX = cx + centerGap / 2 + barW / 2;
      this.barA.setLayout(barAX, barY, barW, barH, compact);
      this.barB.setLayout(barBX, barY, barW, barH, compact);
      const medY = barY - (compact ? 18 : 30);
      const medR = compact ? 24 : 30;
      this.opMedallionGfx.clear();
      this.opMedallionGfx.fillStyle(1316900, 0.94);
      this.opMedallionGfx.fillCircle(cx, medY, medR);
      this.opMedallionGfx.lineStyle(2.4, 14262615, 0.95);
      this.opMedallionGfx.strokeCircle(cx, medY, medR);
      this.opMedallionText.setFontSize(compact ? "28px" : "36px").setPosition(cx, medY - 1);
      this.cutterSprite.setPosition(cx, medY - (compact ? 48 : 68)).setScale(compact ? 0.16 : 0.22).setVisible(!compact || h >= 410);
      const pillY = barY + barH / 2 + (compact ? 41 : 52);
      const pillW = Math.min(barW, compact ? 196 : 226);
      const pillH = compact ? 38 : 44;
      this.drawSlicePill(this.sliceAPanelGfx, barAX, pillY, pillW, pillH, 10309341);
      this.sliceALabel.setFontSize(compact ? "12px" : "14px").setPosition(barAX, pillY);
      this.sliceAMinusBtn.setSize(44, compact ? 34 : 38, 20).setPosition(barAX - pillW / 2 + 24, pillY);
      this.sliceAPlusBtn.setSize(44, compact ? 34 : 38, 20).setPosition(barAX + pillW / 2 - 24, pillY);
      this.drawSlicePill(this.sliceBPanelGfx, barBX, pillY, pillW, pillH, 3057894);
      this.sliceBLabel.setFontSize(compact ? "12px" : "14px").setPosition(barBX, pillY);
      this.sliceBMinusBtn.setSize(44, compact ? 34 : 38, 20).setPosition(barBX - pillW / 2 + 24, pillY);
      this.sliceBPlusBtn.setSize(44, compact ? 34 : 38, 20).setPosition(barBX + pillW / 2 - 24, pillY);
      const forgeBtnY = barY + (compact ? 32 : 48);
      const forgeBtnW = compact ? 136 : 164;
      const forgeBtnH = compact ? 40 : 48;
      this.forgeBtn.setSize(forgeBtnW, forgeBtnH, compact ? 14 : 16).setPosition(cx, forgeBtnY);
      this.nextBtn.setSize(forgeBtnW + 10, forgeBtnH, compact ? 14 : 16).setPosition(cx, forgeBtnY);
      this.resetBtn.setSize(compact ? 104 : 118, compact ? 30 : 34, compact ? 11 : 13).setPosition(cx, forgeBtnY + (compact ? 39 : 48));
      const moldW = Math.min(w - 48, compact ? 540 : 660);
      const moldH = compact ? 48 : 84;
      const moldY = compact ? h - 36 : Math.min(h - 76, pillY + 132);
      this.alloyMold.setLayout(cx, moldY, moldW, moldH, compact);
      this.controlHintText.setVisible(!compact && h >= 580).setPosition(cx, h - 18);
      this.layoutTitle(w, h, compact);
      this.layoutHelp(w, h, compact);
      this.layoutEnd(w, h, compact);
    }
    drawSlicePill(g, x, y, w, h, accent) {
      g.clear();
      g.fillStyle(1251106, 0.88);
      g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
      g.lineStyle(1.4, accent, 0.65);
      g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    }
    layoutTitle(w, h, compact) {
      const cx = w / 2;
      const cy = h / 2;
      this.titleBackdrop.clear();
      this.titleBackdrop.fillStyle(724502, 0.72);
      this.titleBackdrop.fillRect(0, 0, w, h);
      const emblemScale = compact ? 0.24 : 0.36;
      const emblemY = compact ? cy - 118 : cy - 168;
      this.titleEmblemBaseY = emblemY;
      this.titleEmblem.setPosition(cx, emblemY).setScale(emblemScale);
      const cutterScale = compact ? 0.26 : 0.38;
      const cutterOffset = compact ? 74 : 112;
      this.titleCutterLeft.setPosition(cx - cutterOffset, emblemY + 6).setScale(cutterScale);
      this.titleCutterRight.setPosition(cx + cutterOffset, emblemY + 6).setScale(cutterScale);
      this.titleHeading.setFontSize(compact ? "28px" : "44px").setPosition(cx, compact ? cy - 44 : cy - 54);
      this.titleSubtitle.setFontSize(compact ? "12px" : "15px").setPosition(cx, compact ? cy + 10 : cy + 20);
      const cardW = Math.min(w - 36, compact ? 540 : 620);
      const cardH = compact ? 72 : 96;
      const cardY = compact ? cy + 62 : cy + 88;
      this.titleGuideCard.clear();
      this.titleGuideCard.fillStyle(1382950, 0.9);
      this.titleGuideCard.fillRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);
      this.titleGuideCard.lineStyle(1.6, 13144144, 0.8);
      this.titleGuideCard.strokeRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);
      this.titleGuideText.setFontSize(compact ? "12px" : "15px").setWordWrapWidth(cardW - 28).setPosition(cx, cardY);
      this.startBtn.setSize(compact ? 200 : 236, compact ? 48 : 54, compact ? 18 : 20).setPosition(cx, compact ? cy + 132 : cy + 178);
    }
    layoutHelp(w, h, compact) {
      const cx = w / 2;
      const cy = h / 2;
      const cardW = Math.min(w - 36, 580);
      const cardH = compact ? Math.min(h - 32, 310) : 360;
      this.helpBackdrop.clear();
      this.helpBackdrop.fillStyle(461071, 0.82);
      this.helpBackdrop.fillRect(0, 0, w, h);
      this.helpCard.clear();
      this.helpCard.fillStyle(1382950, 0.98);
      this.helpCard.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      this.helpCard.lineStyle(2, 14262615, 0.92);
      this.helpCard.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      this.helpHeading.setFontSize(compact ? "20px" : "25px").setPosition(cx, cy - cardH / 2 + (compact ? 32 : 42));
      this.helpBody.setFontSize(compact ? "13px" : "16px").setWordWrapWidth(cardW - 44).setPosition(cx, cy - 6);
      this.helpCloseBtn.setSize(184, 44, 15).setPosition(cx, cy + cardH / 2 - (compact ? 34 : 42));
    }
    layoutEnd(w, h, compact) {
      const cx = w / 2;
      const cy = h / 2;
      const cardW = Math.min(w - 36, 520);
      const cardH = compact ? Math.min(h - 24, 330) : 410;
      this.endBackdrop.clear();
      this.endBackdrop.fillStyle(527122, 0.8);
      this.endBackdrop.fillRect(0, 0, w, h);
      this.endCard.clear();
      this.endCard.fillStyle(1448744, 0.96);
      this.endCard.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      this.endCard.lineStyle(2.2, 16765286, 0.92);
      this.endCard.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      this.endEmblem.setPosition(cx, cy - cardH / 2 + (compact ? 64 : 84)).setScale(compact ? 0.24 : 0.34);
      this.endHeading.setFontSize(compact ? "24px" : "32px").setPosition(cx, cy - (compact ? 28 : 22));
      this.endStatsText.setFontSize(compact ? "14px" : "18px").setPosition(cx, cy + (compact ? 42 : 60));
      const btnY = cy + cardH / 2 - (compact ? 38 : 48);
      this.playAgainBtn.setSize(compact ? 160 : 185, 46, compact ? 14 : 16).setPosition(cx - (compact ? 92 : 106), btnY);
      this.endlessBtn.setSize(compact ? 160 : 185, 46, compact ? 14 : 16).setPosition(cx + (compact ? 92 : 106), btnY);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const e of this.embers) {
        e.life += dt;
        e.gfx.x += (e.vx + Math.sin(this.simTime * 1.4 + e.life) * 8) * dt;
        e.gfx.y += e.vy * dt;
        const t = e.life % e.maxLife / e.maxLife;
        e.gfx.alpha = e.baseAlpha * Math.sin(t * Math.PI);
        if (e.gfx.y < -12 || e.life >= e.maxLife) {
          e.life = 0;
          e.gfx.x = import_phaser.default.Math.FloatBetween(0, w);
          e.gfx.y = h + import_phaser.default.Math.FloatBetween(4, 24);
        }
      }
      if (this.screen === "title" && this.titleEmblemBaseY > 0) {
        this.titleEmblem.y = this.titleEmblemBaseY + Math.sin(this.simTime * 2.1) * 5;
      }
      this.barA.update(dt, this.simTime);
      this.barB.update(dt, this.simTime);
      this.pollGamepad(dt);
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
        return;
      }
      const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() : null;
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const btn = (idx) => Boolean(pad.buttons[idx]?.pressed);
      if (this.screen === "title" && (btn(0) || btn(9))) {
        this.startGame();
        this.gamepadCooldown = 0.25;
        return;
      }
      if (this.screen === "gameover" && (btn(0) || btn(9))) {
        this.restartGame();
        this.gamepadCooldown = 0.25;
        return;
      }
      if (this.screen !== "playing") return;
      if (btn(0)) {
        if (this.forged) this.nextOrder();
        else this.forge();
        this.gamepadCooldown = 0.25;
      } else if (btn(14)) {
        this.sliceA(-1);
        this.gamepadCooldown = 0.18;
      } else if (btn(15)) {
        this.sliceA(1);
        this.gamepadCooldown = 0.18;
      } else if (btn(12)) {
        this.sliceB(1);
        this.gamepadCooldown = 0.18;
      } else if (btn(13)) {
        this.sliceB(-1);
        this.gamepadCooldown = 0.18;
      } else if (btn(2)) {
        this.resetCuts();
        this.gamepadCooldown = 0.22;
      }
    }
    getStateSnapshot() {
      const denA = this.getDenA();
      const denB = this.getDenB();
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        level: this.orderIndex + 1,
        totalLevels: FORGE_ORDERS.length,
        endless: this.endless,
        streak: this.streak,
        bestStreak: this.bestStreak,
        lcdHits: this.lcdHits,
        ordersForged: this.ordersForged,
        operation: this.currentOrder.op,
        barA: {
          baseNum: this.currentOrder.a.num,
          baseDen: this.currentOrder.a.den,
          multiplier: this.multA,
          num: this.currentOrder.a.num * this.multA,
          den: denA
        },
        barB: {
          baseNum: this.currentOrder.b.num,
          baseDen: this.currentOrder.b.den,
          multiplier: this.multB,
          num: this.currentOrder.b.num * this.multB,
          den: denB
        },
        denominatorsMatch: denA === denB,
        forged: this.forged,
        muted: this.audio?.isMuted() ?? false,
        lastFeedback: this.lastFeedback,
        player: {
          x: Math.round(this.scale.width / 2),
          y: Math.round(this.scale.height / 2)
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
    const audio = new ForgeAudio();
    void audio.init();
    const forgeScene = new ForgeScene();
    forgeScene.setAudio(audio);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#11141b",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: "100%",
        height: "100%"
      },
      scene: [forgeScene]
    };
    const game = new import_phaser2.default.Game(config);
    const attachContextLossHandler = () => {
      const canvas = game.canvas;
      if (!canvas) return;
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
    };
    game.events.once("ready", attachContextLossHandler);
    const fallbackState = {
      screen: "title",
      score: 0,
      lives: 3,
      level: 1,
      totalLevels: 10,
      endless: false,
      streak: 0,
      bestStreak: 0,
      lcdHits: 0,
      ordersForged: 0,
      operation: "+",
      barA: { baseNum: 1, baseDen: 2, multiplier: 1, num: 1, den: 2 },
      barB: { baseNum: 1, baseDen: 4, multiplier: 1, num: 1, den: 4 },
      denominatorsMatch: false,
      forged: false,
      muted: false,
      lastFeedback: "",
      player: { x: 0, y: 0 }
    };
    const handle = {
      get state() {
        try {
          return forgeScene.getStateSnapshot();
        } catch {
          return fallbackState;
        }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          forgeScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("ForgeScene");
      },
      resume() {
        game.scene.resume("ForgeScene");
      },
      start() {
        forgeScene.startGame();
      },
      sliceA(delta) {
        forgeScene.sliceA(delta);
      },
      sliceB(delta) {
        forgeScene.sliceB(delta);
      },
      forge() {
        forgeScene.forge();
      },
      nextOrder() {
        forgeScene.nextOrder();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWs1cXRpQS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vZm9yZ2VBdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0ZvcmdlU2NlbmUudHMiLCAiLi4vc3JjL21hdGgvZnJhY3Rpb25zLnRzIiwgIi4uL3NyYy9yZW5kZXIvY3J5c3RhbEJhci50cyIsICIuLi9zcmMvcmVuZGVyL2FsbG95TW9sZC50cyIsICIuLi9zcmMvcmVuZGVyL2JyYXNzQnV0dG9uLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEZvcmdlQXVkaW8gfSBmcm9tICcuL2F1ZGlvL2ZvcmdlQXVkaW8nO1xuaW1wb3J0IHsgRm9yZ2VTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0ZvcmdlU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlLCBHYW1lU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEZvcmdlQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3QgZm9yZ2VTY2VuZSA9IG5ldyBGb3JnZVNjZW5lKCk7XG4gIGZvcmdlU2NlbmUuc2V0QXVkaW8oYXVkaW8pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxMTE0MWInLFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgd2lkdGg6ICcxMDAlJyxcbiAgICAgIGhlaWdodDogJzEwMCUnLFxuICAgIH0sXG4gICAgc2NlbmU6IFtmb3JnZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgY29uc3QgYXR0YWNoQ29udGV4dExvc3NIYW5kbGVyID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmICghY2FudmFzKSByZXR1cm47XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH07XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgYXR0YWNoQ29udGV4dExvc3NIYW5kbGVyKTtcblxuICBjb25zdCBmYWxsYmFja1N0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgbGV2ZWw6IDEsXG4gICAgdG90YWxMZXZlbHM6IDEwLFxuICAgIGVuZGxlc3M6IGZhbHNlLFxuICAgIHN0cmVhazogMCxcbiAgICBiZXN0U3RyZWFrOiAwLFxuICAgIGxjZEhpdHM6IDAsXG4gICAgb3JkZXJzRm9yZ2VkOiAwLFxuICAgIG9wZXJhdGlvbjogJysnLFxuICAgIGJhckE6IHsgYmFzZU51bTogMSwgYmFzZURlbjogMiwgbXVsdGlwbGllcjogMSwgbnVtOiAxLCBkZW46IDIgfSxcbiAgICBiYXJCOiB7IGJhc2VOdW06IDEsIGJhc2VEZW46IDQsIG11bHRpcGxpZXI6IDEsIG51bTogMSwgZGVuOiA0IH0sXG4gICAgZGVub21pbmF0b3JzTWF0Y2g6IGZhbHNlLFxuICAgIGZvcmdlZDogZmFsc2UsXG4gICAgbXV0ZWQ6IGZhbHNlLFxuICAgIGxhc3RGZWVkYmFjazogJycsXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgfTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiBmb3JnZVNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm4gZmFsbGJhY2tTdGF0ZTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGZvcmdlU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdGb3JnZVNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnRm9yZ2VTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnQoKTogdm9pZCB7XG4gICAgICBmb3JnZVNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgc2xpY2VBKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGZvcmdlU2NlbmUuc2xpY2VBKGRlbHRhKTtcbiAgICB9LFxuICAgIHNsaWNlQihkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgICBmb3JnZVNjZW5lLnNsaWNlQihkZWx0YSk7XG4gICAgfSxcbiAgICBmb3JnZSgpOiB2b2lkIHtcbiAgICAgIGZvcmdlU2NlbmUuZm9yZ2UoKTtcbiAgICB9LFxuICAgIG5leHRPcmRlcigpOiB2b2lkIHtcbiAgICAgIGZvcmdlU2NlbmUubmV4dE9yZGVyKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzbGljZSdcbiAgfCAncmVzZXRfY3V0J1xuICB8ICdtaXNtYXRjaCdcbiAgfCAnYm9uZF9jaGltZSdcbiAgfCAndW5pdF9zbGlkZSdcbiAgfCAnbGV2ZWxfY29tcGxldGUnXG4gIHwgJ3VpX2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIEZvcmdlQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NkZl9tdXRlZF92MScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9mb3JnZV9iZ20ubXAzJyxcbiAgICAgICAgc2xpY2U6ICdhc3NldHMvYXVkaW8vc2xpY2Uud2F2JyxcbiAgICAgICAgcmVzZXRfY3V0OiAnYXNzZXRzL2F1ZGlvL3Jlc2V0X2N1dC53YXYnLFxuICAgICAgICBtaXNtYXRjaDogJ2Fzc2V0cy9hdWRpby9taXNtYXRjaC53YXYnLFxuICAgICAgICBib25kX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2JvbmRfY2hpbWUud2F2JyxcbiAgICAgICAgdW5pdF9zbGlkZTogJ2Fzc2V0cy9hdWRpby91bml0X3NsaWRlLndhdicsXG4gICAgICAgIGxldmVsX2NvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL2xldmVsX2NvbXBsZXRlLndhdicsXG4gICAgICAgIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEdyYWNlZnVsbHkgY29udGludWUgaWYgYXVkaW8gZGVjb2RpbmcgaXMgdW5hdmFpbGFibGUgaW4gaGVhZGxlc3MgbW9kZVxuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDY1MCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC43OCxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMS4wLFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNCxcbiAgICAgIG1pbkdhcE1zOiBrZXkgPT09ICd1bml0X3NsaWRlJyA/IDI4IDogNDAsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgRm9yZ2VPcmRlciwgR2FtZVNjcmVlbiwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBGT1JHRV9PUkRFUlMsXG4gIGRlbm9taW5hdG9yTmFtZSxcbiAgZm9ybWF0RnJhY3Rpb25SZXN1bHQsXG4gIGdlbmVyYXRlRW5kbGVzc09yZGVyLFxuICBsY20sXG59IGZyb20gJy4uL21hdGgvZnJhY3Rpb25zJztcbmltcG9ydCB7IEZvcmdlQXVkaW8gfSBmcm9tICcuLi9hdWRpby9mb3JnZUF1ZGlvJztcbmltcG9ydCB7IENyeXN0YWxCYXJWaWV3IH0gZnJvbSAnLi4vcmVuZGVyL2NyeXN0YWxCYXInO1xuaW1wb3J0IHsgQWxsb3lNb2xkVmlldyB9IGZyb20gJy4uL3JlbmRlci9hbGxveU1vbGQnO1xuaW1wb3J0IHsgQnJhc3NCdXR0b24gfSBmcm9tICcuLi9yZW5kZXIvYnJhc3NCdXR0b24nO1xuXG5pbnRlcmZhY2UgRW1iZXJQYXJ0aWNsZSB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xufVxuXG5jb25zdCBNQVhfREVOT01JTkFUT1IgPSA0ODtcblxuZXhwb3J0IGNsYXNzIEZvcmdlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogRm9yZ2VBdWRpbztcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBvcmRlckluZGV4ID0gMDtcbiAgcHJpdmF0ZSBlbmRsZXNzID0gZmFsc2U7XG4gIHByaXZhdGUgY3VycmVudE9yZGVyOiBGb3JnZU9yZGVyID0gRk9SR0VfT1JERVJTWzBdO1xuICBwcml2YXRlIG11bHRBID0gMTtcbiAgcHJpdmF0ZSBtdWx0QiA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgbGNkSGl0cyA9IDA7XG4gIHByaXZhdGUgb3JkZXJzRm9yZ2VkID0gMDtcbiAgcHJpdmF0ZSBmb3JnZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmb3JnaW5nSW5Qcm9ncmVzcyA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RGZWVkYmFjayA9ICcnO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgLy8gQmFja2dyb3VuZCAmIGF0bW9zcGhlcmVcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnVmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZW1iZXJzOiBFbWJlclBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya0xheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBHYW1lcGxheSBsYXllclxuICBwcml2YXRlIHBsYXlMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkT3JkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBCcmFzc0J1dHRvbjtcbiAgcHJpdmF0ZSBoZWxwQnRuITogQnJhc3NCdXR0b247XG5cbiAgcHJpdmF0ZSBmZWVkYmFja0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZlZWRiYWNrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYmFyQSE6IENyeXN0YWxCYXJWaWV3O1xuICBwcml2YXRlIGJhckIhOiBDcnlzdGFsQmFyVmlldztcbiAgcHJpdmF0ZSBhbGxveU1vbGQhOiBBbGxveU1vbGRWaWV3O1xuXG4gIC8vIE9wZXJhdGlvbiBtZWRhbGxpb24gJiBjdXR0ZXIgaWNvblxuICBwcml2YXRlIG9wTWVkYWxsaW9uR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9wTWVkYWxsaW9uVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGN1dHRlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBTbGljZSBjb250cm9sc1xuICBwcml2YXRlIHNsaWNlQVBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNsaWNlQUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2xpY2VBTWludXNCdG4hOiBCcmFzc0J1dHRvbjtcbiAgcHJpdmF0ZSBzbGljZUFQbHVzQnRuITogQnJhc3NCdXR0b247XG5cbiAgcHJpdmF0ZSBzbGljZUJQYW5lbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzbGljZUJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNsaWNlQk1pbnVzQnRuITogQnJhc3NCdXR0b247XG4gIHByaXZhdGUgc2xpY2VCUGx1c0J0biE6IEJyYXNzQnV0dG9uO1xuXG4gIHByaXZhdGUgZm9yZ2VCdG4hOiBCcmFzc0J1dHRvbjtcbiAgcHJpdmF0ZSBuZXh0QnRuITogQnJhc3NCdXR0b247XG4gIHByaXZhdGUgcmVzZXRCdG4hOiBCcmFzc0J1dHRvbjtcbiAgcHJpdmF0ZSBjb250cm9sSGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUaXRsZSBvdmVybGF5IGxheWVyXG4gIHByaXZhdGUgdGl0bGVMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVCYWNrZHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZUVtYmxlbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0aXRsZUVtYmxlbUJhc2VZID0gMDtcbiAgcHJpdmF0ZSB0aXRsZUN1dHRlckxlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGl0bGVDdXR0ZXJSaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0aXRsZUhlYWRpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVN1YnRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVHdWlkZUNhcmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVHdWlkZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IEJyYXNzQnV0dG9uO1xuXG4gIC8vIEhlbHAgbW9kYWwgbGF5ZXJcbiAgcHJpdmF0ZSBoZWxwTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhlbHBCYWNrZHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoZWxwQ2FyZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoZWxwSGVhZGluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhlbHBCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVscENsb3NlQnRuITogQnJhc3NCdXR0b247XG5cbiAgLy8gVmljdG9yeSAvIEdhbWVvdmVyIG92ZXJsYXkgbGF5ZXJcbiAgcHJpdmF0ZSBlbmRMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZW5kQmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZW5kQ2FyZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbmRFbWJsZW0hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZW5kSGVhZGluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZFN0YXRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBsYXlBZ2FpbkJ0biE6IEJyYXNzQnV0dG9uO1xuICBwcml2YXRlIGVuZGxlc3NCdG4hOiBCcmFzc0J1dHRvbjtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdGb3JnZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBdWRpbyhhdWRpbzogRm9yZ2VBdWRpbyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmb3JnZV9hbnZpbCcsICdhc3NldHMvYmFja2dyb3VuZHMvZm9yZ2VfYW52aWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmb3JnZV9lbWJsZW0nLCAnYXNzZXRzL3Nwcml0ZXMvZm9yZ2VfZW1ibGVtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ3JpZF9jdXR0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvZ3JpZF9jdXR0ZXIucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHR5cGVvZiB3aW5kb3cubWF0Y2hNZWRpYSA9PT0gJ2Z1bmN0aW9uJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIC8vIFJlc2V0IHBlci1ydW4gZmxhZ3MgY2xlYW5seSBvbiByZXN0YXJ0XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDA7XG4gICAgdGhpcy5lbmRsZXNzID0gZmFsc2U7XG4gICAgdGhpcy5jdXJyZW50T3JkZXIgPSBGT1JHRV9PUkRFUlNbMF07XG4gICAgdGhpcy5tdWx0QSA9IDE7XG4gICAgdGhpcy5tdWx0QiA9IDE7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5sY2RIaXRzID0gMDtcbiAgICB0aGlzLm9yZGVyc0ZvcmdlZCA9IDA7XG4gICAgdGhpcy5mb3JnZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZvcmdpbmdJblByb2dyZXNzID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0RmVlZGJhY2sgPSAnJztcbiAgICB0aGlzLmVtYmVycyA9IFtdO1xuXG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICB0aGlzLmJ1aWxkQmFja2dyb3VuZCgpO1xuICAgIHRoaXMuYnVpbGRQbGF5TGF5ZXIoKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVMYXllcigpO1xuICAgIHRoaXMuYnVpbGRIZWxwTGF5ZXIoKTtcbiAgICB0aGlzLmJ1aWxkRW5kTGF5ZXIoKTtcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgdGhpcy5sb2FkT3JkZXIoRk9SR0VfT1JERVJTWzBdLCBmYWxzZSk7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ3RpdGxlJyk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdmb3JnZV9hbnZpbCcpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5iZ1ZpZ25ldHRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnNwYXJrTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyBTdWJ0bGUgcmlzaW5nIGZvcmdlIGVtYmVyc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgciA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQsIDMuMik7XG4gICAgICBjb25zdCBjb2wgPSBpICUgMyA9PT0gMCA/IDB4ZmZkMTY2IDogaSAlIDMgPT09IDEgPyAweGZmOGM0MiA6IDB4ZTBhYWZmO1xuICAgICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuY2lyY2xlKFxuICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5tYXgoNjQwLCB0aGlzLnNjYWxlLndpZHRoKSksXG4gICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLm1heCg0MDAsIHRoaXMuc2NhbGUuaGVpZ2h0KSksXG4gICAgICAgIHIsXG4gICAgICAgIGNvbCxcbiAgICAgICAgMC40XG4gICAgICApO1xuICAgICAgdGhpcy5lbWJlcnMucHVzaCh7XG4gICAgICAgIGdmeCxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTAsIDEwKSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMjYsIC0xMiksXG4gICAgICAgIGxpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCA0KSxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMuNSwgNi41KSxcbiAgICAgICAgYmFzZUFscGhhOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4yMiwgMC41MiksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUGxheUxheWVyKCk6IHZvaWQge1xuICAgIHRoaXMucGxheUxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gVG9wIEhVRFxuICAgIHRoaXMuaHVkQmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkT3JkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPUkRFUiAxIC8gMTAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5odWRUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FwcHJlbnRpY2UgU2VhbScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2RmZDVjMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZjJlNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUUkVBSyBcdTAwRDcwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyM5MGUwZWYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5tdXRlQnRuID0gbmV3IEJyYXNzQnV0dG9uKHRoaXMsIHtcbiAgICAgIGxhYmVsOiB0aGlzLmF1ZGlvPy5pc011dGVkKCkgPyAnTVVURScgOiAnU0ZYJyxcbiAgICAgIHdpZHRoOiA1OCxcbiAgICAgIGhlaWdodDogMzYsXG4gICAgICB2YXJpYW50OiAnaWNvbicsXG4gICAgICBmb250U2l6ZTogMTMsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpbz8udG9nZ2xlTXV0ZSgpID8/IGZhbHNlO1xuICAgICAgICB0aGlzLm11dGVCdG4uc2V0TGFiZWwobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICAgIGlmICghbXV0ZWQpIHRoaXMuYXVkaW8/LnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5oZWxwQnRuID0gbmV3IEJyYXNzQnV0dG9uKHRoaXMsIHtcbiAgICAgIGxhYmVsOiAnPycsXG4gICAgICB3aWR0aDogNDQsXG4gICAgICBoZWlnaHQ6IDM2LFxuICAgICAgdmFyaWFudDogJ2ljb24nLFxuICAgICAgZm9udFNpemU6IDE3LFxuICAgICAgb25DbGljazogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLmhlbHBMYXllci5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIEZlZWRiYWNrIGJhbm5lclxuICAgIHRoaXMuZmVlZGJhY2tCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5mZWVkYmFja1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2YzZWJkOCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIENyeXN0YWwgYmFyc1xuICAgIHRoaXMuYmFyQSA9IG5ldyBDcnlzdGFsQmFyVmlldyh0aGlzLCAnYW1ldGh5c3QnKTtcbiAgICB0aGlzLmJhckEub25TbGljZUNsaWNrID0gKGRlbHRhKSA9PiB0aGlzLnNsaWNlQShkZWx0YSk7XG5cbiAgICB0aGlzLmJhckIgPSBuZXcgQ3J5c3RhbEJhclZpZXcodGhpcywgJ3NhcHBoaXJlJyk7XG4gICAgdGhpcy5iYXJCLm9uU2xpY2VDbGljayA9IChkZWx0YSkgPT4gdGhpcy5zbGljZUIoZGVsdGEpO1xuXG4gICAgLy8gT3BlcmF0aW9uIG1lZGFsbGlvbiArIHByZWNpc2lvbiBncmlkLWN1dHRlciBpY29uXG4gICAgdGhpcy5vcE1lZGFsbGlvbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5vcE1lZGFsbGlvblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJysnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTU5OScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmN1dHRlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdncmlkX2N1dHRlcicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0QWxwaGEoMC44OCk7XG5cbiAgICAvLyBTbGljZSBjb250cm9sIHBpbGxzXG4gICAgdGhpcy5zbGljZUFQYW5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zbGljZUFMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSC1DVVRTIFx1MDBENzEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2U1YjhmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zbGljZUFNaW51c0J0biA9IG5ldyBCcmFzc0J1dHRvbih0aGlzLCB7XG4gICAgICBsYWJlbDogJ1x1MjIxMicsXG4gICAgICB3aWR0aDogNDQsXG4gICAgICBoZWlnaHQ6IDM4LFxuICAgICAgdmFyaWFudDogJ2FtZXRoeXN0JyxcbiAgICAgIGZvbnRTaXplOiAyMixcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuc2xpY2VBKC0xKSxcbiAgICB9KTtcbiAgICB0aGlzLnNsaWNlQVBsdXNCdG4gPSBuZXcgQnJhc3NCdXR0b24odGhpcywge1xuICAgICAgbGFiZWw6ICcrJyxcbiAgICAgIHdpZHRoOiA0NCxcbiAgICAgIGhlaWdodDogMzgsXG4gICAgICB2YXJpYW50OiAnYW1ldGh5c3QnLFxuICAgICAgZm9udFNpemU6IDIyLFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5zbGljZUEoMSksXG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWNlQlBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnNsaWNlQkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdWLUNVVFMgXHUwMEQ3MScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjOTBlMGVmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnNsaWNlQk1pbnVzQnRuID0gbmV3IEJyYXNzQnV0dG9uKHRoaXMsIHtcbiAgICAgIGxhYmVsOiAnXHUyMjEyJyxcbiAgICAgIHdpZHRoOiA0NCxcbiAgICAgIGhlaWdodDogMzgsXG4gICAgICB2YXJpYW50OiAnc2FwcGhpcmUnLFxuICAgICAgZm9udFNpemU6IDIyLFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5zbGljZUIoLTEpLFxuICAgIH0pO1xuICAgIHRoaXMuc2xpY2VCUGx1c0J0biA9IG5ldyBCcmFzc0J1dHRvbih0aGlzLCB7XG4gICAgICBsYWJlbDogJysnLFxuICAgICAgd2lkdGg6IDQ0LFxuICAgICAgaGVpZ2h0OiAzOCxcbiAgICAgIHZhcmlhbnQ6ICdzYXBwaGlyZScsXG4gICAgICBmb250U2l6ZTogMjIsXG4gICAgICBvbkNsaWNrOiAoKSA9PiB0aGlzLnNsaWNlQigxKSxcbiAgICB9KTtcblxuICAgIC8vIFByaW1hcnkgZm9yZ2UgLyBuZXh0IC8gcmVzZXQgYnV0dG9uc1xuICAgIHRoaXMuZm9yZ2VCdG4gPSBuZXcgQnJhc3NCdXR0b24odGhpcywge1xuICAgICAgbGFiZWw6ICdGT1JHRSBBTExPWScsXG4gICAgICB3aWR0aDogMTU4LFxuICAgICAgaGVpZ2h0OiA0NixcbiAgICAgIHZhcmlhbnQ6ICdwcmltYXJ5JyxcbiAgICAgIGZvbnRTaXplOiAxNixcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuZm9yZ2UoKSxcbiAgICB9KTtcblxuICAgIHRoaXMubmV4dEJ0biA9IG5ldyBCcmFzc0J1dHRvbih0aGlzLCB7XG4gICAgICBsYWJlbDogJ05FWFQgT1JERVIgXHUyMTkyJyxcbiAgICAgIHdpZHRoOiAxNjgsXG4gICAgICBoZWlnaHQ6IDQ2LFxuICAgICAgdmFyaWFudDogJ3ByaW1hcnknLFxuICAgICAgZm9udFNpemU6IDE2LFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5uZXh0T3JkZXIoKSxcbiAgICB9KTtcbiAgICB0aGlzLm5leHRCdG4uc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnJlc2V0QnRuID0gbmV3IEJyYXNzQnV0dG9uKHRoaXMsIHtcbiAgICAgIGxhYmVsOiAnUkVTRVQgQ1VUUycsXG4gICAgICB3aWR0aDogMTE4LFxuICAgICAgaGVpZ2h0OiAzNCxcbiAgICAgIHZhcmlhbnQ6ICdzZWNvbmRhcnknLFxuICAgICAgZm9udFNpemU6IDEzLFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5yZXNldEN1dHMoKSxcbiAgICB9KTtcblxuICAgIC8vIEFsbG95IG1vbGRcbiAgICB0aGlzLmFsbG95TW9sZCA9IG5ldyBBbGxveU1vbGRWaWV3KHRoaXMpO1xuXG4gICAgLy8gU3VidGxlIGZvb3RlciBjb250cm9sIGhpbnRcbiAgICB0aGlzLmNvbnRyb2xIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgICA/ICdUYXAgYSBjcnlzdGFsIGJhciBvciArIC8gXHUyMjEyIHRvIHNsaWNlIFx1MjAyMiBUYXAgRk9SR0UgQUxMT1kgd2hlbiBkZW5vbWluYXRvcnMgbWF0Y2gnXG4gICAgICAgICAgOiAnQ2xpY2sgYSBiYXIgb3IgKyAvIFx1MjIxMiB0byBzbGljZSAoS2V5czogUS9BICYgRS9EKSBcdTIwMjIgU3BhY2UgLyBFbnRlciB0byBGb3JnZSBcdTIwMjIgUiB0byBSZXNldCcsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzllOTc4YicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5wbGF5TGF5ZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkQmFyQmcsXG4gICAgICB0aGlzLmh1ZE9yZGVyVGV4dCxcbiAgICAgIHRoaXMuaHVkVGl0bGVUZXh0LFxuICAgICAgdGhpcy5odWRTY29yZVRleHQsXG4gICAgICB0aGlzLmh1ZFN0cmVha1RleHQsXG4gICAgICB0aGlzLm11dGVCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5oZWxwQnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMuZmVlZGJhY2tCZyxcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LFxuICAgICAgdGhpcy5iYXJBLmNvbnRhaW5lcixcbiAgICAgIHRoaXMuYmFyQi5jb250YWluZXIsXG4gICAgICB0aGlzLm9wTWVkYWxsaW9uR2Z4LFxuICAgICAgdGhpcy5vcE1lZGFsbGlvblRleHQsXG4gICAgICB0aGlzLmN1dHRlclNwcml0ZSxcbiAgICAgIHRoaXMuc2xpY2VBUGFuZWxHZngsXG4gICAgICB0aGlzLnNsaWNlQUxhYmVsLFxuICAgICAgdGhpcy5zbGljZUFNaW51c0J0bi5jb250YWluZXIsXG4gICAgICB0aGlzLnNsaWNlQVBsdXNCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5zbGljZUJQYW5lbEdmeCxcbiAgICAgIHRoaXMuc2xpY2VCTGFiZWwsXG4gICAgICB0aGlzLnNsaWNlQk1pbnVzQnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMuc2xpY2VCUGx1c0J0bi5jb250YWluZXIsXG4gICAgICB0aGlzLmZvcmdlQnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMubmV4dEJ0bi5jb250YWluZXIsXG4gICAgICB0aGlzLnJlc2V0QnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMuYWxsb3lNb2xkLmNvbnRhaW5lcixcbiAgICAgIHRoaXMuY29udHJvbEhpbnRUZXh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlTGF5ZXIoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnRpdGxlQmFja2Ryb3AgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gRW1ibGVtIHZpc3VhbCBjZW50ZXIgaXMgYXQgeSBcdTIyNDggMC42OCBpbnNpZGUgNTEyXHUwMEQ3NTEyIHBhZGRlZCBzcHJpdGVcbiAgICB0aGlzLnRpdGxlRW1ibGVtID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZvcmdlX2VtYmxlbScpLnNldE9yaWdpbigwLjUsIDAuNjgpO1xuICAgIHRoaXMudGl0bGVDdXR0ZXJMZWZ0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dyaWRfY3V0dGVyJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRBbmdsZSgtMzIpO1xuICAgIHRoaXMudGl0bGVDdXR0ZXJSaWdodCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdncmlkX2N1dHRlcicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0QW5nbGUoMzIpO1xuXG4gICAgdGhpcy50aXRsZUhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NPTU1PTiBERU5PTUlOQVRPUlxcbkZPVU5EUlknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlZmQzJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBzdHJva2U6ICcjMTIxNTFlJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZVN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTdGFpbmVkLUdsYXNzIEZyYWN0aW9uIEZvcmdlICBcdTIwMjIgIEdyYWRlIDUgTWF0aCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjRjNTZhJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMS41LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZUd1aWRlQ2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50aXRsZUd1aWRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgJzEuIFNsaWNlIEFtZXRoeXN0IGhvcml6b250YWxseSAmIFNhcHBoaXJlIHZlcnRpY2FsbHkgaW50byBtYXRjaGluZyB1bml0IHNpemVzXFxuJyArXG4gICAgICAgICAgJzIuIEZvcm0gZXF1aXZhbGVudCBmcmFjdGlvbnMgd2l0aCBhIHNoYXJlZCBjb21tb24gZGVub21pbmF0b3JcXG4nICtcbiAgICAgICAgICAnMy4gUHJlc3MgRk9SR0UgQUxMT1kgdG8gZnVzZSAoKykgb3IgY2FydmUgKFx1MjIxMikgdGhlIGNyeXN0YWwgYmFycycsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2U4ZTBjZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG4gPSBuZXcgQnJhc3NCdXR0b24odGhpcywge1xuICAgICAgbGFiZWw6ICdTVEFSVCBGT1JHSU5HJyxcbiAgICAgIHdpZHRoOiAyMzAsXG4gICAgICBoZWlnaHQ6IDU0LFxuICAgICAgdmFyaWFudDogJ3ByaW1hcnknLFxuICAgICAgZm9udFNpemU6IDIwLFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICB9KTtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldEhpZ2hsaWdodGVkKHRydWUpO1xuXG4gICAgdGhpcy50aXRsZUxheWVyLmFkZChbXG4gICAgICB0aGlzLnRpdGxlQmFja2Ryb3AsXG4gICAgICB0aGlzLnRpdGxlQ3V0dGVyTGVmdCxcbiAgICAgIHRoaXMudGl0bGVDdXR0ZXJSaWdodCxcbiAgICAgIHRoaXMudGl0bGVFbWJsZW0sXG4gICAgICB0aGlzLnRpdGxlSGVhZGluZyxcbiAgICAgIHRoaXMudGl0bGVTdWJ0aXRsZSxcbiAgICAgIHRoaXMudGl0bGVHdWlkZUNhcmQsXG4gICAgICB0aGlzLnRpdGxlR3VpZGVUZXh0LFxuICAgICAgdGhpcy5zdGFydEJ0bi5jb250YWluZXIsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSGVscExheWVyKCk6IHZvaWQge1xuICAgIHRoaXMuaGVscExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDM1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmhlbHBCYWNrZHJvcCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oZWxwQ2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmhlbHBIZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDUllTVEFMLVNNSVRIIEZPUkdFIEdVSURFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmhlbHBCb2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICAnXHUyMDIyIFVubGlrZSBkZW5vbWluYXRvcnMgKGxpa2UgMi8zIGFuZCAxLzQpIGhhdmUgZGlmZmVyZW50LXNpemVkIGNyeXN0YWwgcGllY2VzLlxcbicgK1xuICAgICAgICAgICdcdTIwMjIgVXNlIHRoZSArIC8gXHUyMjEyIGN1dHRlcnMgKG9yIHRhcCBhIGJhcikgdG8gc2xpY2UgQmFyIEEgaG9yaXpvbnRhbGx5IGFuZCBCYXIgQiB2ZXJ0aWNhbGx5LlxcbicgK1xuICAgICAgICAgICdcdTIwMjIgU2xpY2luZyBtdWx0aXBsaWVzIGJvdGggbnVtZXJhdG9yIGFuZCBkZW5vbWluYXRvciBlcXVhbGx5ICgyLzMgXHUyMTkyIDgvMTIsIDEvNCBcdTIxOTIgMy8xMikuXFxuJyArXG4gICAgICAgICAgJ1x1MjAyMiBPbmNlIGJvdGggYmFycyBzaGFyZSB0aGUgc2FtZSBkZW5vbWluYXRvciwgcHJlc3MgRk9SR0UgQUxMT1kgdG8gYWRkICgrKSBvciBzdWJ0cmFjdCAoXHUyMjEyKSFcXG4nICtcbiAgICAgICAgICAnXHUyMDIyIE1hdGNoaW5nIHRoZSBMZWFzdCBDb21tb24gRGVub21pbmF0b3IgZWFybnMgYSArNTAgUHJlY2lzaW9uIEJvbnVzLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2VjZTVkNScsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDUyMCB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuaGVscENsb3NlQnRuID0gbmV3IEJyYXNzQnV0dG9uKHRoaXMsIHtcbiAgICAgIGxhYmVsOiAnQkFDSyBUTyBBTlZJTCcsXG4gICAgICB3aWR0aDogMTkwLFxuICAgICAgaGVpZ2h0OiA0NixcbiAgICAgIHZhcmlhbnQ6ICdwcmltYXJ5JyxcbiAgICAgIGZvbnRTaXplOiAxNixcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5oZWxwTGF5ZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5oZWxwTGF5ZXIuYWRkKFtcbiAgICAgIHRoaXMuaGVscEJhY2tkcm9wLFxuICAgICAgdGhpcy5oZWxwQ2FyZCxcbiAgICAgIHRoaXMuaGVscEhlYWRpbmcsXG4gICAgICB0aGlzLmhlbHBCb2R5LFxuICAgICAgdGhpcy5oZWxwQ2xvc2VCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEVuZExheWVyKCk6IHZvaWQge1xuICAgIHRoaXMuZW5kTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZW5kQmFja2Ryb3AgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZW5kQ2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5lbmRFbWJsZW0gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZm9yZ2VfZW1ibGVtJykuc2V0T3JpZ2luKDAuNSwgMC42OCk7XG5cbiAgICB0aGlzLmVuZEhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ01BU1RFUiBGT1VORFJZIENPTVBMRVRFIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICBzdHJva2U6ICcjMTIxNTFlJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmRTdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjNlYmQ4JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMucGxheUFnYWluQnRuID0gbmV3IEJyYXNzQnV0dG9uKHRoaXMsIHtcbiAgICAgIGxhYmVsOiAnUExBWSBBR0FJTicsXG4gICAgICB3aWR0aDogMTg1LFxuICAgICAgaGVpZ2h0OiA1MCxcbiAgICAgIHZhcmlhbnQ6ICdwcmltYXJ5JyxcbiAgICAgIGZvbnRTaXplOiAxNyxcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMucmVzdGFydEdhbWUoKSxcbiAgICB9KTtcblxuICAgIHRoaXMuZW5kbGVzc0J0biA9IG5ldyBCcmFzc0J1dHRvbih0aGlzLCB7XG4gICAgICBsYWJlbDogJ0VORExFU1MgRk9SR0UnLFxuICAgICAgd2lkdGg6IDE4NSxcbiAgICAgIGhlaWdodDogNTAsXG4gICAgICB2YXJpYW50OiAnc2FwcGhpcmUnLFxuICAgICAgZm9udFNpemU6IDE3LFxuICAgICAgb25DbGljazogKCkgPT4gdGhpcy5zdGFydEVuZGxlc3NNb2RlKCksXG4gICAgfSk7XG5cbiAgICB0aGlzLmVuZExheWVyLmFkZChbXG4gICAgICB0aGlzLmVuZEJhY2tkcm9wLFxuICAgICAgdGhpcy5lbmRDYXJkLFxuICAgICAgdGhpcy5lbmRFbWJsZW0sXG4gICAgICB0aGlzLmVuZEhlYWRpbmcsXG4gICAgICB0aGlzLmVuZFN0YXRzVGV4dCxcbiAgICAgIHRoaXMucGxheUFnYWluQnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMuZW5kbGVzc0J0bi5jb250YWluZXIsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldmVudDogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaGVscExheWVyLnZpc2libGUpIHtcbiAgICAgICAgaWYgKGV2ZW50LmNvZGUgPT09ICdFc2NhcGUnIHx8IGV2ZW50LmNvZGUgPT09ICdTcGFjZScgfHwgZXZlbnQuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIHRoaXMuaGVscExheWVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldmVudC5jb2RlID09PSAnU3BhY2UnIHx8IGV2ZW50LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChldmVudC5jb2RlID09PSAnU3BhY2UnIHx8IGV2ZW50LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICB0aGlzLnJlc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzd2l0Y2ggKGV2ZW50LmNvZGUpIHtcbiAgICAgICAgY2FzZSAnS2V5USc6XG4gICAgICAgIGNhc2UgJ0Fycm93UmlnaHQnOlxuICAgICAgICAgIHRoaXMuc2xpY2VBKDEpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdLZXlBJzpcbiAgICAgICAgY2FzZSAnQXJyb3dMZWZ0JzpcbiAgICAgICAgICB0aGlzLnNsaWNlQSgtMSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ0tleUUnOlxuICAgICAgICBjYXNlICdBcnJvd1VwJzpcbiAgICAgICAgICB0aGlzLnNsaWNlQigxKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5RCc6XG4gICAgICAgIGNhc2UgJ0Fycm93RG93bic6XG4gICAgICAgICAgdGhpcy5zbGljZUIoLTEpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdLZXlSJzpcbiAgICAgICAgICB0aGlzLnJlc2V0Q3V0cygpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdLZXlNJzoge1xuICAgICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpbz8udG9nZ2xlTXV0ZSgpID8/IGZhbHNlO1xuICAgICAgICAgIHRoaXMubXV0ZUJ0bi5zZXRMYWJlbChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBjYXNlICdTcGFjZSc6XG4gICAgICAgIGNhc2UgJ0VudGVyJzpcbiAgICAgICAgICBpZiAodGhpcy5mb3JnZWQpIHtcbiAgICAgICAgICAgIHRoaXMubmV4dE9yZGVyKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuZm9yZ2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndWlfY2xpY2snKTtcbiAgICB0aGlzLm9yZGVySW5kZXggPSAwO1xuICAgIHRoaXMuZW5kbGVzcyA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMubGNkSGl0cyA9IDA7XG4gICAgdGhpcy5vcmRlcnNGb3JnZWQgPSAwO1xuICAgIHRoaXMubG9hZE9yZGVyKEZPUkdFX09SREVSU1swXSwgdHJ1ZSk7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEVuZGxlc3NNb2RlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndWlfY2xpY2snKTtcbiAgICB0aGlzLmVuZGxlc3MgPSB0cnVlO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IEZPUkdFX09SREVSUy5sZW5ndGg7XG4gICAgdGhpcy5sb2FkT3JkZXIoZ2VuZXJhdGVFbmRsZXNzT3JkZXIodGhpcy5vcmRlckluZGV4ICsgMSksIHRydWUpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gIH1cblxuICBwcml2YXRlIHNldFNjcmVlbihuZXh0OiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBuZXh0O1xuICAgIHRoaXMudGl0bGVMYXllci5zZXRWaXNpYmxlKG5leHQgPT09ICd0aXRsZScpO1xuICAgIHRoaXMuZW5kTGF5ZXIuc2V0VmlzaWJsZShuZXh0ID09PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLnBsYXlMYXllci5zZXRBbHBoYShuZXh0ID09PSAndGl0bGUnID8gMC4zNiA6IDEpO1xuICAgIHRoaXMuYmFyQS5zZXRMb2NrZWQobmV4dCAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZm9yZ2VkIHx8IHRoaXMuZm9yZ2luZ0luUHJvZ3Jlc3MpO1xuICAgIHRoaXMuYmFyQi5zZXRMb2NrZWQobmV4dCAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZm9yZ2VkIHx8IHRoaXMuZm9yZ2luZ0luUHJvZ3Jlc3MpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE9yZGVyKG9yZGVyOiBGb3JnZU9yZGVyLCBhbm5vdW5jZUhpbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRPcmRlciA9IG9yZGVyO1xuICAgIHRoaXMubXVsdEEgPSAxO1xuICAgIHRoaXMubXVsdEIgPSAxO1xuICAgIHRoaXMuZm9yZ2VkID0gZmFsc2U7XG4gICAgdGhpcy5mb3JnaW5nSW5Qcm9ncmVzcyA9IGZhbHNlO1xuXG4gICAgdGhpcy5iYXJBLnNldEZyYWN0aW9uKG9yZGVyLmEubnVtLCBvcmRlci5hLmRlbiwgMSk7XG4gICAgdGhpcy5iYXJCLnNldEZyYWN0aW9uKG9yZGVyLmIubnVtLCBvcmRlci5iLmRlbiwgMSk7XG4gICAgdGhpcy5iYXJBLnNldExvY2tlZCh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmJhckIuc2V0TG9ja2VkKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpO1xuXG4gICAgdGhpcy5vcE1lZGFsbGlvblRleHQuc2V0VGV4dChvcmRlci5vcCA9PT0gJysnID8gJysnIDogJ1x1MjIxMicpO1xuICAgIHRoaXMuZm9yZ2VCdG4uc2V0VmlzaWJsZSh0cnVlKS5zZXREaXNhYmxlZChmYWxzZSk7XG4gICAgdGhpcy5uZXh0QnRuLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucmVzZXRCdG4uc2V0VmlzaWJsZSh0cnVlKS5zZXREaXNhYmxlZChmYWxzZSk7XG4gICAgdGhpcy5zbGljZUFNaW51c0J0bi5zZXREaXNhYmxlZCh0cnVlKTtcbiAgICB0aGlzLnNsaWNlQVBsdXNCdG4uc2V0RGlzYWJsZWQoZmFsc2UpO1xuICAgIHRoaXMuc2xpY2VCTWludXNCdG4uc2V0RGlzYWJsZWQodHJ1ZSk7XG4gICAgdGhpcy5zbGljZUJQbHVzQnRuLnNldERpc2FibGVkKGZhbHNlKTtcblxuICAgIGNvbnN0IG1hdGNoZWQgPSB0aGlzLmlzRGVub21pbmF0b3JNYXRjaGVkKCk7XG4gICAgdGhpcy5iYXJBLnNldE1hdGNoZWQobWF0Y2hlZCk7XG4gICAgdGhpcy5iYXJCLnNldE1hdGNoZWQobWF0Y2hlZCk7XG4gICAgdGhpcy5hbGxveU1vbGQucmVzZXQobWF0Y2hlZCA/IHRoaXMuZ2V0RGVuQSgpIDogbnVsbCk7XG5cbiAgICBpZiAoYW5ub3VuY2VIaW50KSB7XG4gICAgICBjb25zdCBkZWZhdWx0TXNnID1cbiAgICAgICAgb3JkZXIuaGludCA/P1xuICAgICAgICBgU3ViZGl2aWRlICR7b3JkZXIuYS5udW19LyR7b3JkZXIuYS5kZW59IGFuZCAke29yZGVyLmIubnVtfS8ke29yZGVyLmIuZGVufSBpbnRvIG1hdGNoaW5nIHVuaXQgcGllY2VzLCB0aGVuIHByZXNzIEZPUkdFIEFMTE9ZLmA7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKGRlZmF1bHRNc2csICcjZThlMGNmJyk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXREZW5BKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudE9yZGVyLmEuZGVuICogdGhpcy5tdWx0QTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RGVuQigpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnRPcmRlci5iLmRlbiAqIHRoaXMubXVsdEI7XG4gIH1cblxuICBwcml2YXRlIGlzRGVub21pbmF0b3JNYXRjaGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmdldERlbkEoKSA9PT0gdGhpcy5nZXREZW5CKCk7XG4gIH1cblxuICBwdWJsaWMgc2xpY2VBKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmZvcmdlZCB8fCB0aGlzLmZvcmdpbmdJblByb2dyZXNzKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IG5leHQgPSB0aGlzLm11bHRBICsgZGVsdGE7XG4gICAgaWYgKG5leHQgPCAxIHx8IHRoaXMuY3VycmVudE9yZGVyLmEuZGVuICogbmV4dCA+IE1BWF9ERU5PTUlOQVRPUikgcmV0dXJuO1xuXG4gICAgdGhpcy5tdWx0QSA9IG5leHQ7XG4gICAgdGhpcy5iYXJBLnNldEZyYWN0aW9uKHRoaXMuY3VycmVudE9yZGVyLmEubnVtLCB0aGlzLmN1cnJlbnRPcmRlci5hLmRlbiwgdGhpcy5tdWx0QSk7XG4gICAgdGhpcy5iYXJBLnRyaWdnZXJTbGljZUZsYXNoKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheShkZWx0YSA+IDAgPyAnc2xpY2UnIDogJ3Jlc2V0X2N1dCcsIHtcbiAgICAgIHJhdGU6IDAuOTIgKyBNYXRoLm1pbigwLjM1LCB0aGlzLm11bHRBICogMC4wNDUpLFxuICAgIH0pO1xuICAgIHRoaXMuc3Bhd25FZGdlU3BhcmtzKHRoaXMuYmFyQS5jb250YWluZXIueCwgdGhpcy5iYXJBLmNvbnRhaW5lci55LCAweGUwYWFmZiwgNyk7XG4gICAgdGhpcy5vblNsaWNlVXBkYXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHNsaWNlQihkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5mb3JnZWQgfHwgdGhpcy5mb3JnaW5nSW5Qcm9ncmVzcykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tdWx0QiArIGRlbHRhO1xuICAgIGlmIChuZXh0IDwgMSB8fCB0aGlzLmN1cnJlbnRPcmRlci5iLmRlbiAqIG5leHQgPiBNQVhfREVOT01JTkFUT1IpIHJldHVybjtcblxuICAgIHRoaXMubXVsdEIgPSBuZXh0O1xuICAgIHRoaXMuYmFyQi5zZXRGcmFjdGlvbih0aGlzLmN1cnJlbnRPcmRlci5iLm51bSwgdGhpcy5jdXJyZW50T3JkZXIuYi5kZW4sIHRoaXMubXVsdEIpO1xuICAgIHRoaXMuYmFyQi50cmlnZ2VyU2xpY2VGbGFzaCgpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoZGVsdGEgPiAwID8gJ3NsaWNlJyA6ICdyZXNldF9jdXQnLCB7XG4gICAgICByYXRlOiAwLjkyICsgTWF0aC5taW4oMC4zNSwgdGhpcy5tdWx0QiAqIDAuMDQ1KSxcbiAgICB9KTtcbiAgICB0aGlzLnNwYXduRWRnZVNwYXJrcyh0aGlzLmJhckIuY29udGFpbmVyLngsIHRoaXMuYmFyQi5jb250YWluZXIueSwgMHg5MGUwZWYsIDcpO1xuICAgIHRoaXMub25TbGljZVVwZGF0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZm9yZ2VkIHx8IHRoaXMuZm9yZ2luZ0luUHJvZ3Jlc3MpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLm11bHRBID09PSAxICYmIHRoaXMubXVsdEIgPT09IDEpIHJldHVybjtcbiAgICB0aGlzLm11bHRBID0gMTtcbiAgICB0aGlzLm11bHRCID0gMTtcbiAgICB0aGlzLmJhckEuc2V0RnJhY3Rpb24odGhpcy5jdXJyZW50T3JkZXIuYS5udW0sIHRoaXMuY3VycmVudE9yZGVyLmEuZGVuLCAxKTtcbiAgICB0aGlzLmJhckIuc2V0RnJhY3Rpb24odGhpcy5jdXJyZW50T3JkZXIuYi5udW0sIHRoaXMuY3VycmVudE9yZGVyLmIuZGVuLCAxKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdyZXNldF9jdXQnKTtcbiAgICB0aGlzLm9uU2xpY2VVcGRhdGVkKCk7XG4gIH1cblxuICBwcml2YXRlIG9uU2xpY2VVcGRhdGVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGRlbkEgPSB0aGlzLmdldERlbkEoKTtcbiAgICBjb25zdCBkZW5CID0gdGhpcy5nZXREZW5CKCk7XG4gICAgY29uc3QgbWF0Y2hlZCA9IGRlbkEgPT09IGRlbkI7XG5cbiAgICB0aGlzLmJhckEuc2V0TWF0Y2hlZChtYXRjaGVkKTtcbiAgICB0aGlzLmJhckIuc2V0TWF0Y2hlZChtYXRjaGVkKTtcbiAgICB0aGlzLmFsbG95TW9sZC5zZXRNYXRjaGVkRGVub21pbmF0b3IobWF0Y2hlZCA/IGRlbkEgOiBudWxsKTtcbiAgICB0aGlzLmZvcmdlQnRuLnNldEhpZ2hsaWdodGVkKG1hdGNoZWQpO1xuXG4gICAgdGhpcy5zbGljZUFNaW51c0J0bi5zZXREaXNhYmxlZCh0aGlzLm11bHRBIDw9IDEpO1xuICAgIHRoaXMuc2xpY2VBUGx1c0J0bi5zZXREaXNhYmxlZCh0aGlzLmN1cnJlbnRPcmRlci5hLmRlbiAqICh0aGlzLm11bHRBICsgMSkgPiBNQVhfREVOT01JTkFUT1IpO1xuICAgIHRoaXMuc2xpY2VCTWludXNCdG4uc2V0RGlzYWJsZWQodGhpcy5tdWx0QiA8PSAxKTtcbiAgICB0aGlzLnNsaWNlQlBsdXNCdG4uc2V0RGlzYWJsZWQodGhpcy5jdXJyZW50T3JkZXIuYi5kZW4gKiAodGhpcy5tdWx0QiArIDEpID4gTUFYX0RFTk9NSU5BVE9SKTtcblxuICAgIGlmIChtYXRjaGVkKSB7XG4gICAgICBjb25zdCB1bml0TGFiZWwgPSBkZW5vbWluYXRvck5hbWUoZGVuQSk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgQ29tbW9uIGRlbm9taW5hdG9yIGxvY2tlZDogJHt1bml0TGFiZWx9ISBQcmVzcyBGT1JHRSBBTExPWSB0byBib25kLmAsXG4gICAgICAgICcjZmZkMTY2J1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYEN1cnJlbnQgY3V0czogJHtkZW5vbWluYXRvck5hbWUoZGVuQSl9IHZzICR7ZGVub21pbmF0b3JOYW1lKGRlbkIpfSBcdTIwMTQgbWF0Y2ggYm90aCBkZW5vbWluYXRvcnMgdG8gZm9yZ2UuYCxcbiAgICAgICAgJyNkZmQ1YzMnXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHVibGljIGZvcmdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZm9yZ2VkIHx8IHRoaXMuZm9yZ2luZ0luUHJvZ3Jlc3MpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgZGVuQSA9IHRoaXMuZ2V0RGVuQSgpO1xuICAgIGNvbnN0IGRlbkIgPSB0aGlzLmdldERlbkIoKTtcblxuICAgIGlmIChkZW5BICE9PSBkZW5CKSB7XG4gICAgICAvLyBNSVNNQVRDSCBCT1VOQ0UhXG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdtaXNtYXRjaCcpO1xuICAgICAgdGhpcy5iYXJBLnBsYXlCb3VuY2UoMSk7XG4gICAgICB0aGlzLmJhckIucGxheUJvdW5jZSgtMSk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNTAsIDAuMDA0NSk7XG5cbiAgICAgIGNvbnN0IG1pZFggPSAodGhpcy5iYXJBLmNvbnRhaW5lci54ICsgdGhpcy5iYXJCLmNvbnRhaW5lci54KSAvIDI7XG4gICAgICBjb25zdCBtaWRZID0gdGhpcy5iYXJBLmNvbnRhaW5lci55O1xuICAgICAgdGhpcy5zcGF3bkVkZ2VTcGFya3MobWlkWCwgbWlkWSwgMHhmZjlmNDMsIDE4KTtcblxuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYE1pc21hdGNoZWQgY3V0cyEgKCR7ZGVub21pbmF0b3JOYW1lKGRlbkEpfSB2cyAke2Rlbm9taW5hdG9yTmFtZShkZW5CKX0pIFx1MjAxNCBTdWJkaXZpZGUgYm90aCBiYXJzIHRvIHRoZSBzYW1lIHVuaXQgc2l6ZS5gLFxuICAgICAgICAnI2ZmOGY3MCdcbiAgICAgICk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiAndmlicmF0ZScgaW4gbmF2aWdhdG9yKSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENMRUFOIEJPTkQhXG4gICAgdGhpcy5mb3JnaW5nSW5Qcm9ncmVzcyA9IHRydWU7XG4gICAgdGhpcy5iYXJBLnNldExvY2tlZCh0cnVlKTtcbiAgICB0aGlzLmJhckIuc2V0TG9ja2VkKHRydWUpO1xuICAgIHRoaXMuZm9yZ2VCdG4uc2V0RGlzYWJsZWQodHJ1ZSk7XG4gICAgdGhpcy5yZXNldEJ0bi5zZXREaXNhYmxlZCh0cnVlKTtcbiAgICB0aGlzLnNsaWNlQU1pbnVzQnRuLnNldERpc2FibGVkKHRydWUpO1xuICAgIHRoaXMuc2xpY2VBUGx1c0J0bi5zZXREaXNhYmxlZCh0cnVlKTtcbiAgICB0aGlzLnNsaWNlQk1pbnVzQnRuLnNldERpc2FibGVkKHRydWUpO1xuICAgIHRoaXMuc2xpY2VCUGx1c0J0bi5zZXREaXNhYmxlZCh0cnVlKTtcblxuICAgIGNvbnN0IG51bUEgPSB0aGlzLmN1cnJlbnRPcmRlci5hLm51bSAqIHRoaXMubXVsdEE7XG4gICAgY29uc3QgbnVtQiA9IHRoaXMuY3VycmVudE9yZGVyLmIubnVtICogdGhpcy5tdWx0QjtcbiAgICBjb25zdCBjb21tb25EZW4gPSBkZW5BO1xuICAgIGNvbnN0IGxlYXN0RGVuID0gbGNtKHRoaXMuY3VycmVudE9yZGVyLmEuZGVuLCB0aGlzLmN1cnJlbnRPcmRlci5iLmRlbik7XG4gICAgY29uc3QgaGl0TGNkID0gY29tbW9uRGVuID09PSBsZWFzdERlbjtcblxuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgdGhpcy5vcmRlcnNGb3JnZWQgKz0gMTtcbiAgICBpZiAoaGl0TGNkKSB0aGlzLmxjZEhpdHMgKz0gMTtcblxuICAgIGNvbnN0IGJhc2VQdHMgPSAxMDA7XG4gICAgY29uc3QgbGNkQm9udXMgPSBoaXRMY2QgPyA1MCA6IDA7XG4gICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbigxMDAsICh0aGlzLnN0cmVhayAtIDEpICogMjApO1xuICAgIGNvbnN0IGVhcm5lZCA9IGJhc2VQdHMgKyBsY2RCb251cyArIHN0cmVha0JvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuXG4gICAgdGhpcy5hdWRpbz8ucGxheSgnYm9uZF9jaGltZScpO1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiAndmlicmF0ZScgaW4gbmF2aWdhdG9yKSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcbiAgICB9XG5cbiAgICBjb25zdCByZXNOdW0gPSB0aGlzLmN1cnJlbnRPcmRlci5vcCA9PT0gJysnID8gbnVtQSArIG51bUIgOiBudW1BIC0gbnVtQjtcbiAgICBjb25zdCBmbXQgPSBmb3JtYXRGcmFjdGlvblJlc3VsdChyZXNOdW0sIGNvbW1vbkRlbik7XG4gICAgY29uc3QgZGlzcGxheVJlcyA9IGZtdC5taXhlZCA/PyBmbXQuc2ltcGxpZmllZCA/PyBmbXQucmF3O1xuICAgIGNvbnN0IGJvbnVzQ29weSA9IGhpdExjZCA/IGAgXHUyMDIyIExDRCBQcmVjaXNpb24gKyR7bGNkQm9udXN9YCA6ICcnO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soYENMRUFOIEJPTkQhIEZvcmdlZCAke2Rpc3BsYXlSZXN9ICAoKyR7ZWFybmVkfSBwdHMke2JvbnVzQ29weX0pYCwgJyM4MGZmZGInKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIHRoaXMuYWxsb3lNb2xkLnBsYXlGb3JnZUFuaW1hdGlvbih7XG4gICAgICBudW1BLFxuICAgICAgbnVtQixcbiAgICAgIGRlbjogY29tbW9uRGVuLFxuICAgICAgb3A6IHRoaXMuY3VycmVudE9yZGVyLm9wLFxuICAgICAgZnJvbUE6IHRoaXMuYmFyQS5nZXRTaGFkZWRDZWxsV29ybGRQb3NpdGlvbnMoKSxcbiAgICAgIGZyb21COiB0aGlzLmJhckIuZ2V0U2hhZGVkQ2VsbFdvcmxkUG9zaXRpb25zKCksXG4gICAgICBvblVuaXRMYW5kOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VuaXRfc2xpZGUnLCB7IHZvbHVtZTogMC40NSwgaml0dGVyOiAwLjA5IH0pO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5mb3JnaW5nSW5Qcm9ncmVzcyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmZvcmdlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuZm9yZ2VCdG4uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMucmVzZXRCdG4uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnN0IGlzRmluYWxDdXJhdGVkID0gIXRoaXMuZW5kbGVzcyAmJiB0aGlzLm9yZGVySW5kZXggPj0gRk9SR0VfT1JERVJTLmxlbmd0aCAtIDE7XG4gICAgICAgIHRoaXMubmV4dEJ0blxuICAgICAgICAgIC5zZXRMYWJlbChpc0ZpbmFsQ3VyYXRlZCA/ICdGSU5JU0ggU0hJRlQgXHUyMTkyJyA6ICdORVhUIE9SREVSIFx1MjE5MicpXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgICAuc2V0SGlnaGxpZ2h0ZWQodHJ1ZSk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2xldmVsX2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICAgIHRoaXMuc3Bhd25FZGdlU3BhcmtzKHRoaXMuYWxsb3lNb2xkLmNvbnRhaW5lci54LCB0aGlzLmFsbG95TW9sZC5jb250YWluZXIueSwgMHhmZmQxNjYsIDIwKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbmV4dE9yZGVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLmZvcmdlZCB8fCB0aGlzLmZvcmdpbmdJblByb2dyZXNzKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndWlfY2xpY2snKTtcblxuICAgIHRoaXMub3JkZXJJbmRleCArPSAxO1xuICAgIGlmICghdGhpcy5lbmRsZXNzICYmIHRoaXMub3JkZXJJbmRleCA+PSBGT1JHRV9PUkRFUlMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNob3dFbmRTY3JlZW4oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBuZXh0ID0gdGhpcy5lbmRsZXNzXG4gICAgICA/IGdlbmVyYXRlRW5kbGVzc09yZGVyKHRoaXMub3JkZXJJbmRleCArIDEpXG4gICAgICA6IEZPUkdFX09SREVSU1t0aGlzLm9yZGVySW5kZXhdO1xuICAgIHRoaXMubG9hZE9yZGVyKG5leHQsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kU2NyZWVuKCk6IHZvaWQge1xuICAgIHRoaXMuZW5kU3RhdHNUZXh0LnNldFRleHQoXG4gICAgICBgRklOQUwgU0NPUkU6ICAke3RoaXMuc2NvcmV9XFxuYCArXG4gICAgICAgIGBPUkRFUlMgRk9SR0VEOiAgJHt0aGlzLm9yZGVyc0ZvcmdlZH1cXG5gICtcbiAgICAgICAgYExDRCBQUkVDSVNJT046ICAke3RoaXMubGNkSGl0c30gLyAke3RoaXMub3JkZXJzRm9yZ2VkfVxcbmAgK1xuICAgICAgICBgQkVTVCBTVFJFQUs6ICBcdTAwRDcke3RoaXMuYmVzdFN0cmVha31gXG4gICAgKTtcbiAgICB0aGlzLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdsZXZlbF9jb21wbGV0ZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRGZWVkYmFjayhtc2c6IHN0cmluZywgY29sb3JIZXg6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMubGFzdEZlZWRiYWNrID0gbXNnO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldFRleHQobXNnKS5zZXRDb2xvcihjb2xvckhleCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3Qgb3JkZXJOdW0gPSB0aGlzLm9yZGVySW5kZXggKyAxO1xuICAgIHRoaXMuaHVkT3JkZXJUZXh0LnNldFRleHQoXG4gICAgICB0aGlzLmVuZGxlc3MgPyBgTUFTVEVSICMke29yZGVyTnVtfWAgOiBgT1JERVIgJHtvcmRlck51bX0gLyAke0ZPUkdFX09SREVSUy5sZW5ndGh9YFxuICAgICk7XG4gICAgdGhpcy5odWRUaXRsZVRleHQuc2V0VGV4dCh0aGlzLmN1cnJlbnRPcmRlci50aXRsZSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dC5zZXRUZXh0KGBTVFJFQUsgXHUwMEQ3JHt0aGlzLnN0cmVha31gKTtcblxuICAgIHRoaXMuc2xpY2VBTGFiZWwuc2V0VGV4dChgSC1DVVRTIFx1MDBENyR7dGhpcy5tdWx0QX1gKTtcbiAgICB0aGlzLnNsaWNlQkxhYmVsLnNldFRleHQoYFYtQ1VUUyBcdTAwRDcke3RoaXMubXVsdEJ9YCk7XG4gICAgdGhpcy5tdXRlQnRuLnNldExhYmVsKHRoaXMuYXVkaW8/LmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FZGdlU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyNCwgODgpO1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLCA0LjIpLCBjb2xvciwgMC45NSk7XG4gICAgICB0aGlzLnNwYXJrTGF5ZXIuYWRkKGRvdCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkb3QsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZykgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oMjYwLCA1MjApLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZG90LmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTIwIHx8IHcgPCA3ODA7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBhbnZpbCBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmdldCgnZm9yZ2VfYW52aWwnKS5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgYmdXID0gdGV4Py53aWR0aCB8fCAyMDQ4O1xuICAgIGNvbnN0IGJnSCA9IHRleD8uaGVpZ2h0IHx8IDEwMjQ7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyBiZ1csIGggLyBiZ0gpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgdmlnbmV0dGUgZm9yIGxlZ2liaWxpdHlcbiAgICB0aGlzLmJnVmlnbmV0dGUuY2xlYXIoKTtcbiAgICB0aGlzLmJnVmlnbmV0dGUuZmlsbFN0eWxlKDB4MDkwYjEyLCAwLjM2KTtcbiAgICB0aGlzLmJnVmlnbmV0dGUuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAtLS0gVE9QIEhVRCBCQVIgLS0tXG4gICAgLy8gS2VlcCB0b3AtbGVmdCA2MHB4IGNsZWFyIG9uIG1vYmlsZSBmb3IgaG9zdCBQbGF5IG1lbnVcbiAgICBjb25zdCBodWRIID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgY29uc3QgaHVkWSA9IGNvbXBhY3QgPyAyNSA6IDMwO1xuICAgIGNvbnN0IGxlZnRTYWZlID0gY29tcGFjdCA/IDY0IDogMjQ7XG4gICAgY29uc3QgcmlnaHRTYWZlID0gY29tcGFjdCA/IDE2IDogMjQ7XG5cbiAgICB0aGlzLmh1ZEJhckJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRCYXJCZy5maWxsU3R5bGUoMHgxMDE0MWYsIDAuODQpO1xuICAgIHRoaXMuaHVkQmFyQmcuZmlsbFJvdW5kZWRSZWN0KGxlZnRTYWZlIC0gOCwgaHVkWSAtIGh1ZEggLyAyLCB3IC0gbGVmdFNhZmUgLSByaWdodFNhZmUgKyAxNiwgaHVkSCwgMTApO1xuICAgIHRoaXMuaHVkQmFyQmcubGluZVN0eWxlKDEuNCwgMHhiODg2NGMsIDAuNjUpO1xuICAgIHRoaXMuaHVkQmFyQmcuc3Ryb2tlUm91bmRlZFJlY3QobGVmdFNhZmUgLSA4LCBodWRZIC0gaHVkSCAvIDIsIHcgLSBsZWZ0U2FmZSAtIHJpZ2h0U2FmZSArIDE2LCBodWRILCAxMCk7XG5cbiAgICBjb25zdCBodWRGb250ID0gY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JztcbiAgICB0aGlzLmh1ZE9yZGVyVGV4dC5zZXRGb250U2l6ZShodWRGb250KS5zZXRQb3NpdGlvbihsZWZ0U2FmZSArIDYsIGh1ZFkpO1xuXG4gICAgY29uc3Qgc2hvd09yZGVyVGl0bGUgPSB3ID49IDkyMDtcbiAgICB0aGlzLmh1ZFRpdGxlVGV4dFxuICAgICAgLnNldFZpc2libGUoc2hvd09yZGVyVGl0bGUpXG4gICAgICAuc2V0Rm9udFNpemUoJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRTYWZlICsgMTMyLCBodWRZKTtcblxuICAgIGNvbnN0IHJpZ2h0QnRuc1cgPSAxMTQ7XG4gICAgY29uc3QgbWlkUmlnaHQgPSB3IC0gcmlnaHRTYWZlIC0gcmlnaHRCdG5zVztcbiAgICBjb25zdCBzY29yZVggPSBzaG93T3JkZXJUaXRsZSA/IGN4ICsgNDggOiBjeCAtIDE4O1xuICAgIGNvbnN0IHN0cmVha1ggPSBNYXRoLm1pbihtaWRSaWdodCAtIDY0LCBzY29yZVggKyAoY29tcGFjdCA/IDExOCA6IDE0OCkpO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0Rm9udFNpemUoaHVkRm9udCkuc2V0UG9zaXRpb24oc2NvcmVYLCBodWRZKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0Rm9udFNpemUoaHVkRm9udCkuc2V0UG9zaXRpb24oc3RyZWFrWCwgaHVkWSk7XG5cbiAgICB0aGlzLm11dGVCdG5cbiAgICAgIC5zZXRTaXplKGNvbXBhY3QgPyA1MiA6IDU4LCBjb21wYWN0ID8gMzQgOiAzNiwgY29tcGFjdCA/IDEyIDogMTMpXG4gICAgICAuc2V0UG9zaXRpb24odyAtIHJpZ2h0U2FmZSAtIDc0LCBodWRZKTtcbiAgICB0aGlzLmhlbHBCdG5cbiAgICAgIC5zZXRTaXplKGNvbXBhY3QgPyA0MCA6IDQ0LCBjb21wYWN0ID8gMzQgOiAzNiwgY29tcGFjdCA/IDE1IDogMTcpXG4gICAgICAuc2V0UG9zaXRpb24odyAtIHJpZ2h0U2FmZSAtIDIyLCBodWRZKTtcblxuICAgIC8vIC0tLSBGRUVEQkFDSyBCQU5ORVIgLS0tXG4gICAgY29uc3QgZmJZID0gY29tcGFjdCA/IDYxIDogODA7XG4gICAgY29uc3QgZmJIID0gY29tcGFjdCA/IDI0IDogMzA7XG4gICAgY29uc3QgZmJXID0gTWF0aC5taW4odyAtIDM2LCA3NjApO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5jbGVhcigpO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5maWxsU3R5bGUoMHgxNDE5MjYsIDAuODQpO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5maWxsUm91bmRlZFJlY3QoY3ggLSBmYlcgLyAyLCBmYlkgLSBmYkggLyAyLCBmYlcsIGZiSCwgOCk7XG4gICAgdGhpcy5mZWVkYmFja0JnLmxpbmVTdHlsZSgxLCAweDhmNmI0MywgMC41NSk7XG4gICAgdGhpcy5mZWVkYmFja0JnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gZmJXIC8gMiwgZmJZIC0gZmJIIC8gMiwgZmJXLCBmYkgsIDgpO1xuXG4gICAgdGhpcy5mZWVkYmFja1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBmYlkpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChmYlcgLSAyNCk7XG5cbiAgICAvLyAtLS0gQU5WSUwgQ1JZU1RBTCBCQVJTICYgQ0VOVEVSIENPTlRST0xTIC0tLVxuICAgIGNvbnN0IGNlbnRlckdhcCA9IGNvbXBhY3QgPyAxNDggOiAxOTQ7XG4gICAgY29uc3Qgc2lkZU1hcmdpbiA9IGNvbXBhY3QgPyAyMiA6IDQ4O1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1heCgxODAsIE1hdGgubWluKGNvbXBhY3QgPyAyNzAgOiAzNjAsICh3IC0gc2lkZU1hcmdpbiAqIDIgLSBjZW50ZXJHYXApIC8gMikpO1xuICAgIGNvbnN0IGJhckggPSBjb21wYWN0ID8gTWF0aC5tYXgoNzQsIE1hdGgubWluKDg4LCBoICogMC4yMikpIDogTWF0aC5tYXgoMTIwLCBNYXRoLm1pbigxNjIsIGggKiAwLjIyKSk7XG4gICAgY29uc3QgYmFyWSA9IGNvbXBhY3QgPyBNYXRoLm1heCgxNjIsIGggKiAwLjQyNSkgOiBNYXRoLm1heCgyMzAsIGggKiAwLjM3KTtcblxuICAgIGNvbnN0IGJhckFYID0gY3ggLSBjZW50ZXJHYXAgLyAyIC0gYmFyVyAvIDI7XG4gICAgY29uc3QgYmFyQlggPSBjeCArIGNlbnRlckdhcCAvIDIgKyBiYXJXIC8gMjtcblxuICAgIHRoaXMuYmFyQS5zZXRMYXlvdXQoYmFyQVgsIGJhclksIGJhclcsIGJhckgsIGNvbXBhY3QpO1xuICAgIHRoaXMuYmFyQi5zZXRMYXlvdXQoYmFyQlgsIGJhclksIGJhclcsIGJhckgsIGNvbXBhY3QpO1xuXG4gICAgLy8gQ2VudGVyIE9wZXJhdGlvbiBNZWRhbGxpb24gJiBDdXR0ZXJcbiAgICBjb25zdCBtZWRZID0gYmFyWSAtIChjb21wYWN0ID8gMTggOiAzMCk7XG4gICAgY29uc3QgbWVkUiA9IGNvbXBhY3QgPyAyNCA6IDMwO1xuICAgIHRoaXMub3BNZWRhbGxpb25HZnguY2xlYXIoKTtcbiAgICB0aGlzLm9wTWVkYWxsaW9uR2Z4LmZpbGxTdHlsZSgweDE0MTgyNCwgMC45NCk7XG4gICAgdGhpcy5vcE1lZGFsbGlvbkdmeC5maWxsQ2lyY2xlKGN4LCBtZWRZLCBtZWRSKTtcbiAgICB0aGlzLm9wTWVkYWxsaW9uR2Z4LmxpbmVTdHlsZSgyLjQsIDB4ZDlhMTU3LCAwLjk1KTtcbiAgICB0aGlzLm9wTWVkYWxsaW9uR2Z4LnN0cm9rZUNpcmNsZShjeCwgbWVkWSwgbWVkUik7XG4gICAgdGhpcy5vcE1lZGFsbGlvblRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyOHB4JyA6ICczNnB4Jykuc2V0UG9zaXRpb24oY3gsIG1lZFkgLSAxKTtcblxuICAgIHRoaXMuY3V0dGVyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIG1lZFkgLSAoY29tcGFjdCA/IDQ4IDogNjgpKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjE2IDogMC4yMilcbiAgICAgIC5zZXRWaXNpYmxlKCFjb21wYWN0IHx8IGggPj0gNDEwKTtcblxuICAgIC8vIFNsaWNlIGNvbnRyb2wgcGlsbHMgYmVsb3cgZWFjaCBiYXJcbiAgICBjb25zdCBwaWxsWSA9IGJhclkgKyBiYXJIIC8gMiArIChjb21wYWN0ID8gNDEgOiA1Mik7XG4gICAgY29uc3QgcGlsbFcgPSBNYXRoLm1pbihiYXJXLCBjb21wYWN0ID8gMTk2IDogMjI2KTtcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyAzOCA6IDQ0O1xuXG4gICAgdGhpcy5kcmF3U2xpY2VQaWxsKHRoaXMuc2xpY2VBUGFuZWxHZngsIGJhckFYLCBwaWxsWSwgcGlsbFcsIHBpbGxILCAweDlkNGVkZCk7XG4gICAgdGhpcy5zbGljZUFMYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKS5zZXRQb3NpdGlvbihiYXJBWCwgcGlsbFkpO1xuICAgIHRoaXMuc2xpY2VBTWludXNCdG5cbiAgICAgIC5zZXRTaXplKDQ0LCBjb21wYWN0ID8gMzQgOiAzOCwgMjApXG4gICAgICAuc2V0UG9zaXRpb24oYmFyQVggLSBwaWxsVyAvIDIgKyAyNCwgcGlsbFkpO1xuICAgIHRoaXMuc2xpY2VBUGx1c0J0blxuICAgICAgLnNldFNpemUoNDQsIGNvbXBhY3QgPyAzNCA6IDM4LCAyMClcbiAgICAgIC5zZXRQb3NpdGlvbihiYXJBWCArIHBpbGxXIC8gMiAtIDI0LCBwaWxsWSk7XG5cbiAgICB0aGlzLmRyYXdTbGljZVBpbGwodGhpcy5zbGljZUJQYW5lbEdmeCwgYmFyQlgsIHBpbGxZLCBwaWxsVywgcGlsbEgsIDB4MmVhOGU2KTtcbiAgICB0aGlzLnNsaWNlQkxhYmVsLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpLnNldFBvc2l0aW9uKGJhckJYLCBwaWxsWSk7XG4gICAgdGhpcy5zbGljZUJNaW51c0J0blxuICAgICAgLnNldFNpemUoNDQsIGNvbXBhY3QgPyAzNCA6IDM4LCAyMClcbiAgICAgIC5zZXRQb3NpdGlvbihiYXJCWCAtIHBpbGxXIC8gMiArIDI0LCBwaWxsWSk7XG4gICAgdGhpcy5zbGljZUJQbHVzQnRuXG4gICAgICAuc2V0U2l6ZSg0NCwgY29tcGFjdCA/IDM0IDogMzgsIDIwKVxuICAgICAgLnNldFBvc2l0aW9uKGJhckJYICsgcGlsbFcgLyAyIC0gMjQsIHBpbGxZKTtcblxuICAgIC8vIENlbnRlciBGb3JnZSAvIE5leHQgLyBSZXNldCBidXR0b25zXG4gICAgY29uc3QgZm9yZ2VCdG5ZID0gYmFyWSArIChjb21wYWN0ID8gMzIgOiA0OCk7XG4gICAgY29uc3QgZm9yZ2VCdG5XID0gY29tcGFjdCA/IDEzNiA6IDE2NDtcbiAgICBjb25zdCBmb3JnZUJ0bkggPSBjb21wYWN0ID8gNDAgOiA0ODtcbiAgICB0aGlzLmZvcmdlQnRuLnNldFNpemUoZm9yZ2VCdG5XLCBmb3JnZUJ0bkgsIGNvbXBhY3QgPyAxNCA6IDE2KS5zZXRQb3NpdGlvbihjeCwgZm9yZ2VCdG5ZKTtcbiAgICB0aGlzLm5leHRCdG4uc2V0U2l6ZShmb3JnZUJ0blcgKyAxMCwgZm9yZ2VCdG5ILCBjb21wYWN0ID8gMTQgOiAxNikuc2V0UG9zaXRpb24oY3gsIGZvcmdlQnRuWSk7XG4gICAgdGhpcy5yZXNldEJ0blxuICAgICAgLnNldFNpemUoY29tcGFjdCA/IDEwNCA6IDExOCwgY29tcGFjdCA/IDMwIDogMzQsIGNvbXBhY3QgPyAxMSA6IDEzKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBmb3JnZUJ0blkgKyAoY29tcGFjdCA/IDM5IDogNDgpKTtcblxuICAgIC8vIC0tLSBBTExPWSBNT0xEIC0tLVxuICAgIGNvbnN0IG1vbGRXID0gTWF0aC5taW4odyAtIDQ4LCBjb21wYWN0ID8gNTQwIDogNjYwKTtcbiAgICBjb25zdCBtb2xkSCA9IGNvbXBhY3QgPyA0OCA6IDg0O1xuICAgIGNvbnN0IG1vbGRZID0gY29tcGFjdCA/IGggLSAzNiA6IE1hdGgubWluKGggLSA3NiwgcGlsbFkgKyAxMzIpO1xuICAgIHRoaXMuYWxsb3lNb2xkLnNldExheW91dChjeCwgbW9sZFksIG1vbGRXLCBtb2xkSCwgY29tcGFjdCk7XG5cbiAgICAvLyBGb290ZXIgaGludFxuICAgIHRoaXMuY29udHJvbEhpbnRUZXh0XG4gICAgICAuc2V0VmlzaWJsZSghY29tcGFjdCAmJiBoID49IDU4MClcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgaCAtIDE4KTtcblxuICAgIC8vIC0tLSBUSVRMRSBPVkVSTEFZIC0tLVxuICAgIHRoaXMubGF5b3V0VGl0bGUodywgaCwgY29tcGFjdCk7XG5cbiAgICAvLyAtLS0gSEVMUCBNT0RBTCAtLS1cbiAgICB0aGlzLmxheW91dEhlbHAodywgaCwgY29tcGFjdCk7XG5cbiAgICAvLyAtLS0gRU5EIFNDUkVFTiAtLS1cbiAgICB0aGlzLmxheW91dEVuZCh3LCBoLCBjb21wYWN0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NsaWNlUGlsbChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGFjY2VudDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZSgweDEzMTcyMiwgMC44OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjQsIGFjY2VudCwgMC42NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRUaXRsZSh3OiBudW1iZXIsIGg6IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIHRoaXMudGl0bGVCYWNrZHJvcC5jbGVhcigpO1xuICAgIHRoaXMudGl0bGVCYWNrZHJvcC5maWxsU3R5bGUoMHgwYjBlMTYsIDAuNzIpO1xuICAgIHRoaXMudGl0bGVCYWNrZHJvcC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IGVtYmxlbVNjYWxlID0gY29tcGFjdCA/IDAuMjQgOiAwLjM2O1xuICAgIGNvbnN0IGVtYmxlbVkgPSBjb21wYWN0ID8gY3kgLSAxMTggOiBjeSAtIDE2ODtcbiAgICB0aGlzLnRpdGxlRW1ibGVtQmFzZVkgPSBlbWJsZW1ZO1xuICAgIHRoaXMudGl0bGVFbWJsZW0uc2V0UG9zaXRpb24oY3gsIGVtYmxlbVkpLnNldFNjYWxlKGVtYmxlbVNjYWxlKTtcblxuICAgIGNvbnN0IGN1dHRlclNjYWxlID0gY29tcGFjdCA/IDAuMjYgOiAwLjM4O1xuICAgIGNvbnN0IGN1dHRlck9mZnNldCA9IGNvbXBhY3QgPyA3NCA6IDExMjtcbiAgICB0aGlzLnRpdGxlQ3V0dGVyTGVmdC5zZXRQb3NpdGlvbihjeCAtIGN1dHRlck9mZnNldCwgZW1ibGVtWSArIDYpLnNldFNjYWxlKGN1dHRlclNjYWxlKTtcbiAgICB0aGlzLnRpdGxlQ3V0dGVyUmlnaHQuc2V0UG9zaXRpb24oY3ggKyBjdXR0ZXJPZmZzZXQsIGVtYmxlbVkgKyA2KS5zZXRTY2FsZShjdXR0ZXJTY2FsZSk7XG5cbiAgICB0aGlzLnRpdGxlSGVhZGluZ1xuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjhweCcgOiAnNDRweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGNvbXBhY3QgPyBjeSAtIDQ0IDogY3kgLSA1NCk7XG5cbiAgICB0aGlzLnRpdGxlU3VidGl0bGVcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjb21wYWN0ID8gY3kgKyAxMCA6IGN5ICsgMjApO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMzYsIGNvbXBhY3QgPyA1NDAgOiA2MjApO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDcyIDogOTY7XG4gICAgY29uc3QgY2FyZFkgPSBjb21wYWN0ID8gY3kgKyA2MiA6IGN5ICsgODg7XG4gICAgdGhpcy50aXRsZUd1aWRlQ2FyZC5jbGVhcigpO1xuICAgIHRoaXMudGl0bGVHdWlkZUNhcmQuZmlsbFN0eWxlKDB4MTUxYTI2LCAwLjkpO1xuICAgIHRoaXMudGl0bGVHdWlkZUNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjYXJkWSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgdGhpcy50aXRsZUd1aWRlQ2FyZC5saW5lU3R5bGUoMS42LCAweGM4OTA1MCwgMC44KTtcbiAgICB0aGlzLnRpdGxlR3VpZGVDYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjYXJkWSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMik7XG5cbiAgICB0aGlzLnRpdGxlR3VpZGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gMjgpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGNhcmRZKTtcblxuICAgIHRoaXMuc3RhcnRCdG5cbiAgICAgIC5zZXRTaXplKGNvbXBhY3QgPyAyMDAgOiAyMzYsIGNvbXBhY3QgPyA0OCA6IDU0LCBjb21wYWN0ID8gMTggOiAyMClcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY29tcGFjdCA/IGN5ICsgMTMyIDogY3kgKyAxNzgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRIZWxwKHc6IG51bWJlciwgaDogbnVtYmVyLCBjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDM2LCA1ODApO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IE1hdGgubWluKGggLSAzMiwgMzEwKSA6IDM2MDtcblxuICAgIHRoaXMuaGVscEJhY2tkcm9wLmNsZWFyKCk7XG4gICAgdGhpcy5oZWxwQmFja2Ryb3AuZmlsbFN0eWxlKDB4MDcwOTBmLCAwLjgyKTtcbiAgICB0aGlzLmhlbHBCYWNrZHJvcC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIHRoaXMuaGVscENhcmQuY2xlYXIoKTtcbiAgICB0aGlzLmhlbHBDYXJkLmZpbGxTdHlsZSgweDE1MWEyNiwgMC45OCk7XG4gICAgdGhpcy5oZWxwQ2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICB0aGlzLmhlbHBDYXJkLmxpbmVTdHlsZSgyLCAweGQ5YTE1NywgMC45Mik7XG4gICAgdGhpcy5oZWxwQ2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTQpO1xuXG4gICAgdGhpcy5oZWxwSGVhZGluZ1xuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjBweCcgOiAnMjVweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5IC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyAzMiA6IDQyKSk7XG5cbiAgICB0aGlzLmhlbHBCb2R5XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gNDQpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5IC0gNik7XG5cbiAgICB0aGlzLmhlbHBDbG9zZUJ0blxuICAgICAgLnNldFNpemUoMTg0LCA0NCwgMTUpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzNCA6IDQyKSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEVuZCh3OiBudW1iZXIsIGg6IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzNiwgNTIwKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyBNYXRoLm1pbihoIC0gMjQsIDMzMCkgOiA0MTA7XG5cbiAgICB0aGlzLmVuZEJhY2tkcm9wLmNsZWFyKCk7XG4gICAgdGhpcy5lbmRCYWNrZHJvcC5maWxsU3R5bGUoMHgwODBiMTIsIDAuOCk7XG4gICAgdGhpcy5lbmRCYWNrZHJvcC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIHRoaXMuZW5kQ2FyZC5jbGVhcigpO1xuICAgIHRoaXMuZW5kQ2FyZC5maWxsU3R5bGUoMHgxNjFiMjgsIDAuOTYpO1xuICAgIHRoaXMuZW5kQ2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICB0aGlzLmVuZENhcmQubGluZVN0eWxlKDIuMiwgMHhmZmQxNjYsIDAuOTIpO1xuICAgIHRoaXMuZW5kQ2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTQpO1xuXG4gICAgdGhpcy5lbmRFbWJsZW1cbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDY0IDogODQpKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjI0IDogMC4zNCk7XG5cbiAgICB0aGlzLmVuZEhlYWRpbmdcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzI0cHgnIDogJzMycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIChjb21wYWN0ID8gMjggOiAyMikpO1xuXG4gICAgdGhpcy5lbmRTdGF0c1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIChjb21wYWN0ID8gNDIgOiA2MCkpO1xuXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzOCA6IDQ4KTtcbiAgICB0aGlzLnBsYXlBZ2FpbkJ0bi5zZXRTaXplKGNvbXBhY3QgPyAxNjAgOiAxODUsIDQ2LCBjb21wYWN0ID8gMTQgOiAxNikuc2V0UG9zaXRpb24oY3ggLSAoY29tcGFjdCA/IDkyIDogMTA2KSwgYnRuWSk7XG4gICAgdGhpcy5lbmRsZXNzQnRuLnNldFNpemUoY29tcGFjdCA/IDE2MCA6IDE4NSwgNDYsIGNvbXBhY3QgPyAxNCA6IDE2KS5zZXRQb3NpdGlvbihjeCArIChjb21wYWN0ID8gOTIgOiAxMDYpLCBidG5ZKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gRHJpZnQgZ2xvd2luZyBmb3JnZSBlbWJlcnMgdXB3YXJkXG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZW1iZXJzKSB7XG4gICAgICBlLmxpZmUgKz0gZHQ7XG4gICAgICBlLmdmeC54ICs9IChlLnZ4ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMS40ICsgZS5saWZlKSAqIDgpICogZHQ7XG4gICAgICBlLmdmeC55ICs9IGUudnkgKiBkdDtcbiAgICAgIGNvbnN0IHQgPSAoZS5saWZlICUgZS5tYXhMaWZlKSAvIGUubWF4TGlmZTtcbiAgICAgIGUuZ2Z4LmFscGhhID0gZS5iYXNlQWxwaGEgKiBNYXRoLnNpbih0ICogTWF0aC5QSSk7XG4gICAgICBpZiAoZS5nZngueSA8IC0xMiB8fCBlLmxpZmUgPj0gZS5tYXhMaWZlKSB7XG4gICAgICAgIGUubGlmZSA9IDA7XG4gICAgICAgIGUuZ2Z4LnggPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgdyk7XG4gICAgICAgIGUuZ2Z4LnkgPSBoICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQsIDI0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bGUgZW1ibGVtIGZsb2F0IG9uIHRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiB0aGlzLnRpdGxlRW1ibGVtQmFzZVkgPiAwKSB7XG4gICAgICB0aGlzLnRpdGxlRW1ibGVtLnkgPSB0aGlzLnRpdGxlRW1ibGVtQmFzZVkgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjEpICogNTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY3J5c3RhbCBiYXJzIChzbGljZSBmbGFzaCArIG1hdGNoZWQgZ29sZGVuIHB1bHNlKVxuICAgIHRoaXMuYmFyQS51cGRhdGUoZHQsIHRoaXMuc2ltVGltZSk7XG4gICAgdGhpcy5iYXJCLnVwZGF0ZShkdCwgdGhpcy5zaW1UaW1lKTtcblxuICAgIC8vIFBvbGwgaGFyZHdhcmUgZ2FtZXBhZCBpZiBjb25uZWN0ZWRcbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSB0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCkgOiBudWxsO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGJ0biA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoYnRuKDApIHx8IGJ0big5KSkpIHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoYnRuKDApIHx8IGJ0big5KSkpIHtcbiAgICAgIHRoaXMucmVzdGFydEdhbWUoKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yNTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGlmIChidG4oMCkpIHtcbiAgICAgIGlmICh0aGlzLmZvcmdlZCkgdGhpcy5uZXh0T3JkZXIoKTtcbiAgICAgIGVsc2UgdGhpcy5mb3JnZSgpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjI1O1xuICAgIH0gZWxzZSBpZiAoYnRuKDE0KSkge1xuICAgICAgdGhpcy5zbGljZUEoLTEpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjE4O1xuICAgIH0gZWxzZSBpZiAoYnRuKDE1KSkge1xuICAgICAgdGhpcy5zbGljZUEoMSk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMTg7XG4gICAgfSBlbHNlIGlmIChidG4oMTIpKSB7XG4gICAgICB0aGlzLnNsaWNlQigxKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xODtcbiAgICB9IGVsc2UgaWYgKGJ0bigxMykpIHtcbiAgICAgIHRoaXMuc2xpY2VCKC0xKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xODtcbiAgICB9IGVsc2UgaWYgKGJ0bigyKSkge1xuICAgICAgdGhpcy5yZXNldEN1dHMoKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yMjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgZGVuQSA9IHRoaXMuZ2V0RGVuQSgpO1xuICAgIGNvbnN0IGRlbkIgPSB0aGlzLmdldERlbkIoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbDogdGhpcy5vcmRlckluZGV4ICsgMSxcbiAgICAgIHRvdGFsTGV2ZWxzOiBGT1JHRV9PUkRFUlMubGVuZ3RoLFxuICAgICAgZW5kbGVzczogdGhpcy5lbmRsZXNzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIGxjZEhpdHM6IHRoaXMubGNkSGl0cyxcbiAgICAgIG9yZGVyc0ZvcmdlZDogdGhpcy5vcmRlcnNGb3JnZWQsXG4gICAgICBvcGVyYXRpb246IHRoaXMuY3VycmVudE9yZGVyLm9wLFxuICAgICAgYmFyQToge1xuICAgICAgICBiYXNlTnVtOiB0aGlzLmN1cnJlbnRPcmRlci5hLm51bSxcbiAgICAgICAgYmFzZURlbjogdGhpcy5jdXJyZW50T3JkZXIuYS5kZW4sXG4gICAgICAgIG11bHRpcGxpZXI6IHRoaXMubXVsdEEsXG4gICAgICAgIG51bTogdGhpcy5jdXJyZW50T3JkZXIuYS5udW0gKiB0aGlzLm11bHRBLFxuICAgICAgICBkZW46IGRlbkEsXG4gICAgICB9LFxuICAgICAgYmFyQjoge1xuICAgICAgICBiYXNlTnVtOiB0aGlzLmN1cnJlbnRPcmRlci5iLm51bSxcbiAgICAgICAgYmFzZURlbjogdGhpcy5jdXJyZW50T3JkZXIuYi5kZW4sXG4gICAgICAgIG11bHRpcGxpZXI6IHRoaXMubXVsdEIsXG4gICAgICAgIG51bTogdGhpcy5jdXJyZW50T3JkZXIuYi5udW0gKiB0aGlzLm11bHRCLFxuICAgICAgICBkZW46IGRlbkIsXG4gICAgICB9LFxuICAgICAgZGVub21pbmF0b3JzTWF0Y2g6IGRlbkEgPT09IGRlbkIsXG4gICAgICBmb3JnZWQ6IHRoaXMuZm9yZ2VkLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8/LmlzTXV0ZWQoKSA/PyBmYWxzZSxcbiAgICAgIGxhc3RGZWVkYmFjazogdGhpcy5sYXN0RmVlZGJhY2ssXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnNjYWxlLndpZHRoIC8gMiksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5zY2FsZS5oZWlnaHQgLyAyKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRm9yZ2VPcmRlciwgRnJhY3Rpb24sIE9wZXJhdGlvbiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGdjZChhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCB4ID0gTWF0aC5hYnMoTWF0aC5yb3VuZChhKSk7XG4gIGxldCB5ID0gTWF0aC5hYnMoTWF0aC5yb3VuZChiKSk7XG4gIHdoaWxlICh5ICE9PSAwKSB7XG4gICAgY29uc3QgdCA9IHk7XG4gICAgeSA9IHggJSB5O1xuICAgIHggPSB0O1xuICB9XG4gIHJldHVybiB4IHx8IDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsY20oYTogbnVtYmVyLCBiOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5hYnMoTWF0aC5yb3VuZChhICogYikpIC8gZ2NkKGEsIGIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2ltcGxpZnkobnVtOiBudW1iZXIsIGRlbjogbnVtYmVyKTogRnJhY3Rpb24ge1xuICBjb25zdCBnID0gZ2NkKG51bSwgZGVuKTtcbiAgcmV0dXJuIHsgbnVtOiBudW0gLyBnLCBkZW46IGRlbiAvIGcgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEZyYWN0aW9uUmVzdWx0KG51bTogbnVtYmVyLCBkZW46IG51bWJlcik6IHtcbiAgcmF3OiBzdHJpbmc7XG4gIHNpbXBsaWZpZWQ6IHN0cmluZyB8IG51bGw7XG4gIG1peGVkOiBzdHJpbmcgfCBudWxsO1xufSB7XG4gIGNvbnN0IHJhdyA9IGAke251bX0vJHtkZW59YDtcbiAgaWYgKG51bSA9PT0gMCkge1xuICAgIHJldHVybiB7IHJhdywgc2ltcGxpZmllZDogJzAnLCBtaXhlZDogbnVsbCB9O1xuICB9XG4gIGNvbnN0IHNpbXAgPSBzaW1wbGlmeShudW0sIGRlbik7XG4gIGxldCBzaW1wbGlmaWVkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgaWYgKHNpbXAuZGVuICE9PSBkZW4pIHtcbiAgICBzaW1wbGlmaWVkID0gc2ltcC5kZW4gPT09IDEgPyBgJHtzaW1wLm51bX1gIDogYCR7c2ltcC5udW19LyR7c2ltcC5kZW59YDtcbiAgfVxuICBsZXQgbWl4ZWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBpZiAoc2ltcC5udW0gPiBzaW1wLmRlbiAmJiBzaW1wLmRlbiA+IDEpIHtcbiAgICBjb25zdCB3aG9sZSA9IE1hdGguZmxvb3Ioc2ltcC5udW0gLyBzaW1wLmRlbik7XG4gICAgY29uc3QgcmVtID0gc2ltcC5udW0gJSBzaW1wLmRlbjtcbiAgICBtaXhlZCA9IGAke3dob2xlfSAke3JlbX0vJHtzaW1wLmRlbn1gO1xuICB9IGVsc2UgaWYgKHNpbXAubnVtID09PSBzaW1wLmRlbikge1xuICAgIHNpbXBsaWZpZWQgPSAnMSc7XG4gIH1cbiAgcmV0dXJuIHsgcmF3LCBzaW1wbGlmaWVkLCBtaXhlZCB9O1xufVxuXG5jb25zdCBPUkRJTkFMX05BTUVTOiBSZWNvcmQ8bnVtYmVyLCBzdHJpbmc+ID0ge1xuICAxOiAnd2hvbGVzJyxcbiAgMjogJ2hhbHZlcycsXG4gIDM6ICd0aGlyZHMnLFxuICA0OiAnZm91cnRocycsXG4gIDU6ICdmaWZ0aHMnLFxuICA2OiAnc2l4dGhzJyxcbiAgNzogJ3NldmVudGhzJyxcbiAgODogJ2VpZ2h0aHMnLFxuICA5OiAnbmludGhzJyxcbiAgMTA6ICd0ZW50aHMnLFxuICAxMTogJ2VsZXZlbnRocycsXG4gIDEyOiAndHdlbGZ0aHMnLFxuICAxNDogJ2ZvdXJ0ZWVudGhzJyxcbiAgMTU6ICdmaWZ0ZWVudGhzJyxcbiAgMTY6ICdzaXh0ZWVudGhzJyxcbiAgMTg6ICdlaWdodGVlbnRocycsXG4gIDIwOiAndHdlbnRpZXRocycsXG4gIDI0OiAndHdlbnR5LWZvdXJ0aHMnLFxuICAzMDogJ3RoaXJ0aWV0aHMnLFxuICAzNjogJ3RoaXJ0eS1zaXh0aHMnLFxuICA0MDogJ2ZvcnRpZXRocycsXG4gIDQ4OiAnZm9ydHktZWlnaHRocycsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZGVub21pbmF0b3JOYW1lKGRlbjogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKE9SRElOQUxfTkFNRVNbZGVuXSkgcmV0dXJuIE9SRElOQUxfTkFNRVNbZGVuXTtcbiAgY29uc3QgbW9kMTAwID0gZGVuICUgMTAwO1xuICBpZiAobW9kMTAwID49IDExICYmIG1vZDEwMCA8PSAxMykgcmV0dXJuIGAke2Rlbn10aHNgO1xuICBjb25zdCBtb2QxMCA9IGRlbiAlIDEwO1xuICBpZiAobW9kMTAgPT09IDEpIHJldHVybiBgJHtkZW59c3RzYDtcbiAgaWYgKG1vZDEwID09PSAyKSByZXR1cm4gYCR7ZGVufW5kc2A7XG4gIGlmIChtb2QxMCA9PT0gMykgcmV0dXJuIGAke2Rlbn1yZHNgO1xuICByZXR1cm4gYCR7ZGVufXRoc2A7XG59XG5cbmV4cG9ydCBjb25zdCBGT1JHRV9PUkRFUlM6IEZvcmdlT3JkZXJbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnQXBwcmVudGljZSBTZWFtJyxcbiAgICBhOiB7IG51bTogMSwgZGVuOiAyIH0sXG4gICAgYjogeyBudW06IDEsIGRlbjogNCB9LFxuICAgIG9wOiAnKycsXG4gICAgaGludDogJ1NsaWNlIHRoZSBhbWV0aHlzdCBiYXIgKDEvMikgaG9yaXpvbnRhbGx5IGJ5IDIgdG8gbWF0Y2ggZm91cnRocyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdUd2VsZnRoLUdyaWQgQWxsb3knLFxuICAgIGE6IHsgbnVtOiAyLCBkZW46IDMgfSxcbiAgICBiOiB7IG51bTogMSwgZGVuOiA0IH0sXG4gICAgb3A6ICcrJyxcbiAgICBoaW50OiAnQ3V0IHRoaXJkcyBcdTAwRDc0IGFuZCBmb3VydGhzIFx1MDBENzMgc28gYm90aCBiYXJzIGJlY29tZSB0d2VsZnRocy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdTYXBwaGlyZSBDYXJ2ZScsXG4gICAgYTogeyBudW06IDMsIGRlbjogNCB9LFxuICAgIGI6IHsgbnVtOiAxLCBkZW46IDMgfSxcbiAgICBvcDogJy0nLFxuICAgIGhpbnQ6ICdNYXRjaCBib3RoIGJhcnMgdG8gdHdlbGZ0aHMsIHRoZW4gc3VidHJhY3QgdGhlIHNhcHBoaXJlIHVuaXRzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ1RlbnRoLVByaXNtIEZ1c2UnLFxuICAgIGE6IHsgbnVtOiAyLCBkZW46IDUgfSxcbiAgICBiOiB7IG51bTogMSwgZGVuOiAyIH0sXG4gICAgb3A6ICcrJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnQXJ0aXNhbiBUcmltJyxcbiAgICBhOiB7IG51bTogNSwgZGVuOiA2IH0sXG4gICAgYjogeyBudW06IDEsIGRlbjogNCB9LFxuICAgIG9wOiAnLScsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICB0aXRsZTogJ1R3ZW50aWV0aCBFdGNoaW5nJyxcbiAgICBhOiB7IG51bTogMywgZGVuOiA1IH0sXG4gICAgYjogeyBudW06IDEsIGRlbjogNCB9LFxuICAgIG9wOiAnLScsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICB0aXRsZTogJ092ZXJmbG93IEluZ290JyxcbiAgICBhOiB7IG51bTogMiwgZGVuOiAzIH0sXG4gICAgYjogeyBudW06IDMsIGRlbjogNCB9LFxuICAgIG9wOiAnKycsXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICB0aXRsZTogJ1NpeHRoLUZhY2V0IEN1dCcsXG4gICAgYTogeyBudW06IDUsIGRlbjogNiB9LFxuICAgIGI6IHsgbnVtOiAxLCBkZW46IDMgfSxcbiAgICBvcDogJy0nLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgdGl0bGU6ICdUd2luLUJhciBDcnVjaWJsZScsXG4gICAgYTogeyBudW06IDMsIGRlbjogNCB9LFxuICAgIGI6IHsgbnVtOiAyLCBkZW46IDUgfSxcbiAgICBvcDogJysnLFxuICB9LFxuICB7XG4gICAgaWQ6IDEwLFxuICAgIHRpdGxlOiAnTWFzdGVyIEZvdW5kcnkgU2VhbCcsXG4gICAgYTogeyBudW06IDcsIGRlbjogOCB9LFxuICAgIGI6IHsgbnVtOiAxLCBkZW46IDYgfSxcbiAgICBvcDogJy0nLFxuICB9LFxuXTtcblxuY29uc3QgRU5ETEVTU19ERU5PTV9QQUlSUzogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIFsyLCAzXSxcbiAgWzIsIDVdLFxuICBbMywgNF0sXG4gIFszLCA1XSxcbiAgWzQsIDVdLFxuICBbNCwgNl0sXG4gIFszLCA4XSxcbiAgWzYsIDhdLFxuICBbNCwgMTBdLFxuICBbNSwgNl0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVFbmRsZXNzT3JkZXIob3JkZXJOdW06IG51bWJlcik6IEZvcmdlT3JkZXIge1xuICAvLyBEZXRlcm1pbmlzdGljLWZyaWVuZGx5IHBzZXVkby1yYW5kb20gc2VlZGVkIGJ5IG9yZGVyTnVtXG4gIGNvbnN0IHBhaXIgPSBFTkRMRVNTX0RFTk9NX1BBSVJTWyhvcmRlck51bSAqIDcgKyAzKSAlIEVORExFU1NfREVOT01fUEFJUlMubGVuZ3RoXTtcbiAgY29uc3Qgc3dhcCA9IG9yZGVyTnVtICUgMiA9PT0gMTtcbiAgY29uc3QgZGVuQSA9IHN3YXAgPyBwYWlyWzFdIDogcGFpclswXTtcbiAgY29uc3QgZGVuQiA9IHN3YXAgPyBwYWlyWzBdIDogcGFpclsxXTtcbiAgY29uc3Qgb3A6IE9wZXJhdGlvbiA9IG9yZGVyTnVtICUgMyA9PT0gMCA/ICctJyA6ICcrJztcblxuICBsZXQgbnVtQSA9ICgob3JkZXJOdW0gKiA1ICsgMSkgJSAoZGVuQSAtIDEpKSArIDE7XG4gIGxldCBudW1CID0gKChvcmRlck51bSAqIDMgKyAxKSAlIChkZW5CIC0gMSkpICsgMTtcblxuICBpZiAob3AgPT09ICctJykge1xuICAgIC8vIEVuc3VyZSBhID4gYiBzbyBzdWJ0cmFjdGlvbiByZXN1bHQgaXMgc3RyaWN0bHkgcG9zaXRpdmVcbiAgICBpZiAobnVtQSAqIGRlbkIgPD0gbnVtQiAqIGRlbkEpIHtcbiAgICAgIG51bUEgPSBkZW5BIC0gMTtcbiAgICAgIG51bUIgPSAxO1xuICAgICAgaWYgKG51bUEgKiBkZW5CIDw9IG51bUIgKiBkZW5BKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgaWQ6IG9yZGVyTnVtLFxuICAgICAgICAgIHRpdGxlOiBgTWFzdGVyIE9yZGVyICMke29yZGVyTnVtfWAsXG4gICAgICAgICAgYTogeyBudW06IDUsIGRlbjogNiB9LFxuICAgICAgICAgIGI6IHsgbnVtOiAxLCBkZW46IDQgfSxcbiAgICAgICAgICBvcDogJy0nLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgaWQ6IG9yZGVyTnVtLFxuICAgIHRpdGxlOiBgTWFzdGVyIE9yZGVyICMke29yZGVyTnVtfWAsXG4gICAgYTogeyBudW06IG51bUEsIGRlbjogZGVuQSB9LFxuICAgIGI6IHsgbnVtOiBudW1CLCBkZW46IGRlbkIgfSxcbiAgICBvcCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBkZW5vbWluYXRvck5hbWUgfSBmcm9tICcuLi9tYXRoL2ZyYWN0aW9ucyc7XG5cbmV4cG9ydCB0eXBlIENyeXN0YWxUaGVtZSA9ICdhbWV0aHlzdCcgfCAnc2FwcGhpcmUnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENlbGxQb2ludCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENyeXN0YWxCYXJWaWV3IHtcbiAgcHVibGljIHJlYWRvbmx5IGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZWFkb25seSB0aGVtZTogQ3J5c3RhbFRoZW1lO1xuICBwcml2YXRlIHJlYWRvbmx5IHNjZW5lOiBQaGFzZXIuU2NlbmU7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBnbG93R2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmFyR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmVhZG9ubHkgcHJldmlld0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJlYWRvbmx5IGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgaGVhZGVyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlYWRvbmx5IGZyYWNPcmlnaW5hbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlYWRvbmx5IGZyYWNBcnJvd1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlYWRvbmx5IGZyYWNFcXVpdlRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlYWRvbmx5IHVuaXRTdWJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGJhc2VOdW0gPSAxO1xuICBwcml2YXRlIGJhc2VEZW4gPSAyO1xuICBwcml2YXRlIG11bHRpcGxpZXIgPSAxO1xuICBwcml2YXRlIGJhclcgPSAyODA7XG4gIHByaXZhdGUgYmFySCA9IDE0MDtcbiAgcHJpdmF0ZSBiYXNlWCA9IDA7XG4gIHByaXZhdGUgYmFzZVkgPSAwO1xuICBwcml2YXRlIG1hdGNoZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2xpY2VGbGFzaCA9IDA7XG4gIHByaXZhdGUgbG9ja2VkID0gZmFsc2U7XG5cbiAgcHVibGljIG9uU2xpY2VDbGljaz86IChkZWx0YTogbnVtYmVyKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIHRoZW1lOiBDcnlzdGFsVGhlbWUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy50aGVtZSA9IHRoZW1lO1xuXG4gICAgdGhpcy5jb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZ2xvd0dmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYmFyR2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wcmV2aWV3R2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oZWFkZXJCZyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3QgYWNjZW50SGV4ID0gdGhlbWUgPT09ICdhbWV0aHlzdCcgPyAnI2UwYWFmZicgOiAnIzkwZTBlZic7XG5cbiAgICB0aGlzLnRpdGxlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGhlbWUgPT09ICdhbWV0aHlzdCcgPyAnQU1FVEhZU1QgQkFSJyA6ICdTQVBQSElSRSBCQVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiBhY2NlbnRIZXgsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEuNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZnJhY09yaWdpbmFsVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEvMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmMmU0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZnJhY0Fycm93VGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjE5MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjRjNTZhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZnJhY0VxdWl2VGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzIvNCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudW5pdFN1YlRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdoYWx2ZXMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNjOWMyYjInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5oaXRab25lID0gc2NlbmUuYWRkLnpvbmUoMCwgMCwgdGhpcy5iYXJXLCB0aGlzLmJhckgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMuaGl0Wm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5sb2NrZWQpIHJldHVybjtcbiAgICAgIHRoaXMuaG92ZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLmRyYXdQcmV2aWV3KCk7XG4gICAgfSk7XG4gICAgdGhpcy5oaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlcmVkID0gZmFsc2U7XG4gICAgICB0aGlzLnByZXZpZXdHZnguY2xlYXIoKTtcbiAgICB9KTtcbiAgICB0aGlzLmhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5sb2NrZWQpIHJldHVybjtcbiAgICAgIGlmIChwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpKSB7XG4gICAgICAgIHRoaXMub25TbGljZUNsaWNrPy4oLTEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5vblNsaWNlQ2xpY2s/LigxKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmdsb3dHZngsXG4gICAgICB0aGlzLmJhckdmeCxcbiAgICAgIHRoaXMucHJldmlld0dmeCxcbiAgICAgIHRoaXMuaGVhZGVyQmcsXG4gICAgICB0aGlzLnRpdGxlVGV4dCxcbiAgICAgIHRoaXMuZnJhY09yaWdpbmFsVGV4dCxcbiAgICAgIHRoaXMuZnJhY0Fycm93VGV4dCxcbiAgICAgIHRoaXMuZnJhY0VxdWl2VGV4dCxcbiAgICAgIHRoaXMudW5pdFN1YlRleHQsXG4gICAgICB0aGlzLmhpdFpvbmUsXG4gICAgXSk7XG4gIH1cblxuICBwdWJsaWMgc2V0RnJhY3Rpb24oYmFzZU51bTogbnVtYmVyLCBiYXNlRGVuOiBudW1iZXIsIG11bHRpcGxpZXI6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmFzZU51bSA9IGJhc2VOdW07XG4gICAgdGhpcy5iYXNlRGVuID0gYmFzZURlbjtcbiAgICB0aGlzLm11bHRpcGxpZXIgPSBtdWx0aXBsaWVyO1xuICAgIHRoaXMucmVkcmF3KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0TWF0Y2hlZChtYXRjaGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWF0Y2hlZCAhPT0gbWF0Y2hlZCkge1xuICAgICAgdGhpcy5tYXRjaGVkID0gbWF0Y2hlZDtcbiAgICAgIHRoaXMucmVkcmF3KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldExvY2tlZChsb2NrZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxvY2tlZCA9IGxvY2tlZDtcbiAgICBpZiAobG9ja2VkKSB7XG4gICAgICB0aGlzLmhvdmVyZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucHJldmlld0dmeC5jbGVhcigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2xpY2VGbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWNlRmxhc2ggPSAxO1xuICAgIHRoaXMucmVkcmF3KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0TGF5b3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgY29tcGFjdCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5iYXNlWCA9IHg7XG4gICAgdGhpcy5iYXNlWSA9IHk7XG4gICAgdGhpcy5iYXJXID0gTWF0aC5yb3VuZCh3KTtcbiAgICB0aGlzLmJhckggPSBNYXRoLnJvdW5kKGgpO1xuICAgIHRoaXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHgsIHkpO1xuXG4gICAgdGhpcy5oaXRab25lLnNldFNpemUodGhpcy5iYXJXICsgMTAsIHRoaXMuYmFySCArIDEwKTtcbiAgICB0aGlzLmhpdFpvbmUuc2V0UG9zaXRpb24oMCwgMCk7XG5cbiAgICBjb25zdCBoZWFkZXJZID0gLXRoaXMuYmFySCAvIDIgLSAoY29tcGFjdCA/IDI1IDogMzgpO1xuICAgIHRoaXMudGl0bGVUZXh0LnNldFZpc2libGUoIWNvbXBhY3QpLnNldEZvbnRTaXplKCcxMnB4Jyk7XG4gICAgdGhpcy5mcmFjT3JpZ2luYWxUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjFweCcgOiAnMjVweCcpO1xuICAgIHRoaXMuZnJhY0Fycm93VGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE4cHgnIDogJzIxcHgnKTtcbiAgICB0aGlzLmZyYWNFcXVpdlRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyM3B4JyA6ICcyOHB4Jyk7XG4gICAgdGhpcy51bml0U3ViVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKTtcblxuICAgIHRoaXMudGl0bGVUZXh0LnNldFBvc2l0aW9uKDAsIGhlYWRlclkgLSAyMik7XG4gICAgdGhpcy51bml0U3ViVGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLmJhckggLyAyICsgKGNvbXBhY3QgPyAxMyA6IDE2KSk7XG5cbiAgICB0aGlzLnJlZHJhdygpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyLCB0aW1lU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgbmVlZHNSZWRyYXcgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5zbGljZUZsYXNoID4gMCkge1xuICAgICAgdGhpcy5zbGljZUZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5zbGljZUZsYXNoIC0gZHQgKiAzLjQpO1xuICAgICAgbmVlZHNSZWRyYXcgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5tYXRjaGVkKSB7XG4gICAgICB0aGlzLmRyYXdHbG93KHRpbWVTZWMpO1xuICAgIH0gZWxzZSBpZiAobmVlZHNSZWRyYXcpIHtcbiAgICAgIHRoaXMuZHJhd0dsb3codGltZVNlYyk7XG4gICAgfVxuICAgIGlmIChuZWVkc1JlZHJhdykge1xuICAgICAgdGhpcy5kcmF3QmFyKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlCb3VuY2UoZGlyZWN0aW9uOiAtMSB8IDEpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5jb250YWluZXIpO1xuICAgIHRoaXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuYmFzZVgsIHRoaXMuYmFzZVkpO1xuICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNvbnRhaW5lcixcbiAgICAgIHg6IHRoaXMuYmFzZVggKyBkaXJlY3Rpb24gKiAyNixcbiAgICAgIGR1cmF0aW9uOiA5NSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbicsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGhpcy5jb250YWluZXIsXG4gICAgICAgICAgeDogdGhpcy5iYXNlWCAtIGRpcmVjdGlvbiAqIDE4LFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5zY2VuZS50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5jb250YWluZXIsXG4gICAgICAgICAgICAgIHg6IHRoaXMuYmFzZVgsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgICAgICAgIGVhc2U6ICdFbGFzdGljLmVhc2VPdXQnLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldFNoYWRlZENlbGxXb3JsZFBvc2l0aW9ucygpOiBDZWxsUG9pbnRbXSB7XG4gICAgY29uc3QgcHRzOiBDZWxsUG9pbnRbXSA9IFtdO1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmNvbnRhaW5lci54IC0gdGhpcy5iYXJXIC8gMjtcbiAgICBjb25zdCB0b3AgPSB0aGlzLmNvbnRhaW5lci55IC0gdGhpcy5iYXJIIC8gMjtcblxuICAgIGlmICh0aGlzLnRoZW1lID09PSAnYW1ldGh5c3QnKSB7XG4gICAgICAvLyBCYXNlOiB2ZXJ0aWNhbCBjb2x1bW5zIChiYXNlRGVuKSwgc2xpY2VkIGhvcml6b250YWxseSAobXVsdGlwbGllciByb3dzKVxuICAgICAgY29uc3QgY29scyA9IHRoaXMuYmFzZURlbjtcbiAgICAgIGNvbnN0IHJvd3MgPSB0aGlzLm11bHRpcGxpZXI7XG4gICAgICBjb25zdCBjdyA9IHRoaXMuYmFyVyAvIGNvbHM7XG4gICAgICBjb25zdCBjaCA9IHRoaXMuYmFySCAvIHJvd3M7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuYmFzZU51bTsgYysrKSB7XG4gICAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICAgICAgcHRzLnB1c2goe1xuICAgICAgICAgICAgeDogbGVmdCArIChjICsgMC41KSAqIGN3LFxuICAgICAgICAgICAgeTogdG9wICsgKHIgKyAwLjUpICogY2gsXG4gICAgICAgICAgICB3OiBjdyxcbiAgICAgICAgICAgIGg6IGNoLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEJhc2U6IGhvcml6b250YWwgcm93cyAoYmFzZURlbiksIHNsaWNlZCB2ZXJ0aWNhbGx5IChtdWx0aXBsaWVyIGNvbHMpXG4gICAgICBjb25zdCByb3dzID0gdGhpcy5iYXNlRGVuO1xuICAgICAgY29uc3QgY29scyA9IHRoaXMubXVsdGlwbGllcjtcbiAgICAgIGNvbnN0IGN3ID0gdGhpcy5iYXJXIC8gY29scztcbiAgICAgIGNvbnN0IGNoID0gdGhpcy5iYXJIIC8gcm93cztcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5iYXNlTnVtOyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgICAgICBwdHMucHVzaCh7XG4gICAgICAgICAgICB4OiBsZWZ0ICsgKGMgKyAwLjUpICogY3csXG4gICAgICAgICAgICB5OiB0b3AgKyAociArIDAuNSkgKiBjaCxcbiAgICAgICAgICAgIHc6IGN3LFxuICAgICAgICAgICAgaDogY2gsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHB0cztcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3KCk6IHZvaWQge1xuICAgIHRoaXMudXBkYXRlTGFiZWxzKCk7XG4gICAgdGhpcy5kcmF3R2xvdygwKTtcbiAgICB0aGlzLmRyYXdCYXIoKTtcbiAgICB0aGlzLmRyYXdQcmV2aWV3KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxhYmVscygpOiB2b2lkIHtcbiAgICBjb25zdCBudW0gPSB0aGlzLmJhc2VOdW0gKiB0aGlzLm11bHRpcGxpZXI7XG4gICAgY29uc3QgZGVuID0gdGhpcy5iYXNlRGVuICogdGhpcy5tdWx0aXBsaWVyO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLmJhckggPCAxMDU7XG4gICAgY29uc3QgbGFiZWxZID0gLXRoaXMuYmFySCAvIDIgLSAoY29tcGFjdCA/IDI1IDogMzIpO1xuXG4gICAgdGhpcy5mcmFjT3JpZ2luYWxUZXh0LnNldFRleHQoYCR7dGhpcy5iYXNlTnVtfS8ke3RoaXMuYmFzZURlbn1gKTtcbiAgICB0aGlzLnVuaXRTdWJUZXh0LnNldFRleHQoXG4gICAgICB0aGlzLm11bHRpcGxpZXIgPiAxXG4gICAgICAgID8gYCR7bnVtfSBvZiAke2Rlbn0gJHtkZW5vbWluYXRvck5hbWUoZGVuKX0gIChcdTAwRDcke3RoaXMubXVsdGlwbGllcn0pYFxuICAgICAgICA6IGAke3RoaXMuYmFzZU51bX0gb2YgJHt0aGlzLmJhc2VEZW59ICR7ZGVub21pbmF0b3JOYW1lKHRoaXMuYmFzZURlbil9YFxuICAgICk7XG5cbiAgICBpZiAodGhpcy5tdWx0aXBsaWVyID09PSAxKSB7XG4gICAgICB0aGlzLmZyYWNPcmlnaW5hbFRleHQuc2V0UG9zaXRpb24oMCwgbGFiZWxZKS5zZXRDb2xvcignI2Y4ZjJlNCcpO1xuICAgICAgdGhpcy5mcmFjQXJyb3dUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5mcmFjRXF1aXZUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZyYWNPcmlnaW5hbFRleHQuc2V0UG9zaXRpb24oLTU0LCBsYWJlbFkpLnNldENvbG9yKCcjYjhiMmE2Jyk7XG4gICAgICB0aGlzLmZyYWNBcnJvd1RleHQuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbigtMTIsIGxhYmVsWSk7XG4gICAgICB0aGlzLmZyYWNFcXVpdlRleHRcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFRleHQoYCR7bnVtfS8ke2Rlbn1gKVxuICAgICAgICAuc2V0UG9zaXRpb24oNDQsIGxhYmVsWSlcbiAgICAgICAgLnNldENvbG9yKHRoaXMubWF0Y2hlZCA/ICcjZmZkMTY2JyA6IHRoaXMudGhlbWUgPT09ICdhbWV0aHlzdCcgPyAnI2U1YjhmZicgOiAnIzhjZTlmZicpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBkYXJrLWJyYXNzIGhlYWRlciBwbGF0ZSBiZWhpbmQgZnJhY3Rpb24gcmVhZG91dFxuICAgIHRoaXMuaGVhZGVyQmcuY2xlYXIoKTtcbiAgICBjb25zdCBwbGF0ZVcgPSBNYXRoLm1pbih0aGlzLmJhclcsIDIyNCk7XG4gICAgY29uc3QgcGxhdGVIID0gY29tcGFjdCA/IDMyIDogMzY7XG4gICAgdGhpcy5oZWFkZXJCZy5maWxsU3R5bGUoMHgxMzE3MjIsIDAuODYpO1xuICAgIHRoaXMuaGVhZGVyQmcuZmlsbFJvdW5kZWRSZWN0KC1wbGF0ZVcgLyAyLCBsYWJlbFkgLSBwbGF0ZUggLyAyLCBwbGF0ZVcsIHBsYXRlSCwgOCk7XG4gICAgdGhpcy5oZWFkZXJCZy5saW5lU3R5bGUoXG4gICAgICAxLjUsXG4gICAgICB0aGlzLm1hdGNoZWQgPyAweGZmZDE2NiA6IHRoaXMudGhlbWUgPT09ICdhbWV0aHlzdCcgPyAweDlkNGVkZCA6IDB4MmVhOGU2LFxuICAgICAgdGhpcy5tYXRjaGVkID8gMC45IDogMC42NVxuICAgICk7XG4gICAgdGhpcy5oZWFkZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtcGxhdGVXIC8gMiwgbGFiZWxZIC0gcGxhdGVIIC8gMiwgcGxhdGVXLCBwbGF0ZUgsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2xvdyh0aW1lU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdsb3dHZnguY2xlYXIoKTtcbiAgICBjb25zdCBodyA9IHRoaXMuYmFyVyAvIDI7XG4gICAgY29uc3QgaGggPSB0aGlzLmJhckggLyAyO1xuXG4gICAgaWYgKHRoaXMubWF0Y2hlZCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjIyICsgMC4xNCAqIE1hdGguc2luKHRpbWVTZWMgKiA1LjIpO1xuICAgICAgdGhpcy5nbG93R2Z4LmZpbGxTdHlsZSgweGZmZDE2NiwgcHVsc2UpO1xuICAgICAgdGhpcy5nbG93R2Z4LmZpbGxSb3VuZGVkUmVjdCgtaHcgLSAxMiwgLWhoIC0gMTIsIHRoaXMuYmFyVyArIDI0LCB0aGlzLmJhckggKyAyNCwgMTQpO1xuICAgICAgdGhpcy5nbG93R2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZkZjg1LCAwLjg1KTtcbiAgICAgIHRoaXMuZ2xvd0dmeC5zdHJva2VSb3VuZGVkUmVjdCgtaHcgLSA3LCAtaGggLSA3LCB0aGlzLmJhclcgKyAxNCwgdGhpcy5iYXJIICsgMTQsIDEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ2xvd0NvbG9yID0gdGhpcy50aGVtZSA9PT0gJ2FtZXRoeXN0JyA/IDB4OWQ0ZWRkIDogMHgxZTk2ZmM7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbFN0eWxlKGdsb3dDb2xvciwgMC4xMik7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbFJvdW5kZWRSZWN0KC1odyAtIDgsIC1oaCAtIDgsIHRoaXMuYmFyVyArIDE2LCB0aGlzLmJhckggKyAxNiwgMTEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhcigpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iYXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuYmFyVztcbiAgICBjb25zdCBoID0gdGhpcy5iYXJIO1xuICAgIGNvbnN0IHgwID0gLXcgLyAyO1xuICAgIGNvbnN0IHkwID0gLWggLyAyO1xuXG4gICAgLy8gT3V0ZXIgZHJvcCBzaGFkb3cgKyBoYW1tZXJlZCBicmFzcyBob3VzaW5nXG4gICAgZy5maWxsU3R5bGUoMHgwOTBiMTAsIDAuODgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgwIC0gNiwgeTAgLSA0LCB3ICsgMTIsIGggKyAxMiwgOSk7XG5cbiAgICBnLmZpbGxTdHlsZSgweDUyMzcyMiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeDAgLSA1LCB5MCAtIDUsIHcgKyAxMCwgaCArIDEwLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGM4OTA1MCwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4MCAtIDUsIHkwIC0gNSwgdyArIDEwLCBoICsgMTAsIDgpO1xuXG4gICAgLy8gU21va2VkIGdsYXNzIGJhc2VcbiAgICBnLmZpbGxTdHlsZSgweDE2MWIyNiwgMC45Nik7XG4gICAgZy5maWxsUmVjdCh4MCwgeTAsIHcsIGgpO1xuXG4gICAgY29uc3QgY29scyA9IHRoaXMudGhlbWUgPT09ICdhbWV0aHlzdCcgPyB0aGlzLmJhc2VEZW4gOiB0aGlzLm11bHRpcGxpZXI7XG4gICAgY29uc3Qgcm93cyA9IHRoaXMudGhlbWUgPT09ICdhbWV0aHlzdCcgPyB0aGlzLm11bHRpcGxpZXIgOiB0aGlzLmJhc2VEZW47XG4gICAgY29uc3QgY3cgPSB3IC8gY29scztcbiAgICBjb25zdCBjaCA9IGggLyByb3dzO1xuXG4gICAgY29uc3QgYmFzZUZpbGwgPSB0aGlzLnRoZW1lID09PSAnYW1ldGh5c3QnID8gMHg3YjJjYmYgOiAweDBiNjZjMztcbiAgICBjb25zdCBtaWRGYWNldCA9IHRoaXMudGhlbWUgPT09ICdhbWV0aHlzdCcgPyAweGE2NGRmZiA6IDB4MjVhMmY1O1xuICAgIGNvbnN0IGJyaWdodEVkZ2UgPSB0aGlzLnRoZW1lID09PSAnYW1ldGh5c3QnID8gMHhlOWM0ZmYgOiAweGFlZjFmZjtcbiAgICBjb25zdCBkZWVwQ29ybmVyID0gdGhpcy50aGVtZSA9PT0gJ2FtZXRoeXN0JyA/IDB4NGIxODdhIDogMHgwNzNiNzg7XG5cbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgICAgY29uc3QgY3ggPSB4MCArIGMgKiBjdztcbiAgICAgICAgY29uc3QgY3kgPSB5MCArIHIgKiBjaDtcbiAgICAgICAgY29uc3QgaXNTaGFkZWQgPSB0aGlzLnRoZW1lID09PSAnYW1ldGh5c3QnID8gYyA8IHRoaXMuYmFzZU51bSA6IHIgPCB0aGlzLmJhc2VOdW07XG5cbiAgICAgICAgaWYgKGlzU2hhZGVkKSB7XG4gICAgICAgICAgLy8gTHVtaW5vdXMgc3RhaW5lZC1nbGFzcyBmYWNldGVkIGZpbGxcbiAgICAgICAgICBnLmZpbGxTdHlsZShiYXNlRmlsbCwgMC45Mik7XG4gICAgICAgICAgZy5maWxsUmVjdChjeCArIDEsIGN5ICsgMSwgY3cgLSAyLCBjaCAtIDIpO1xuXG4gICAgICAgICAgLy8gVXBwZXItbGVmdCBsdW1pbm91cyBmYWNldCB0cmlhbmdsZVxuICAgICAgICAgIGcuZmlsbFN0eWxlKG1pZEZhY2V0LCAwLjYyKTtcbiAgICAgICAgICBnLmZpbGxUcmlhbmdsZShjeCArIDIsIGN5ICsgMiwgY3ggKyBjdyAtIDIsIGN5ICsgMiwgY3ggKyAyLCBjeSArIGNoIC0gMik7XG5cbiAgICAgICAgICAvLyBEZWVwIGxvd2VyLXJpZ2h0IHJlZnJhY3Rpb25cbiAgICAgICAgICBnLmZpbGxTdHlsZShkZWVwQ29ybmVyLCAwLjM1KTtcbiAgICAgICAgICBnLmZpbGxUcmlhbmdsZShjeCArIGN3IC0gMiwgY3kgKyAyLCBjeCArIGN3IC0gMiwgY3kgKyBjaCAtIDIsIGN4ICsgMiwgY3kgKyBjaCAtIDIpO1xuXG4gICAgICAgICAgLy8gQ3Jpc3AgZ2xhc3Mgc3BlY3VsYXIgaGlnaGxpZ2h0IGFsb25nIHRvcCAmIGxlZnRcbiAgICAgICAgICBnLmZpbGxTdHlsZShicmlnaHRFZGdlLCAwLjQyKTtcbiAgICAgICAgICBnLmZpbGxSZWN0KGN4ICsgMiwgY3kgKyAyLCBNYXRoLm1heCgyLCBjdyAtIDQpLCBNYXRoLm1heCgyLCBNYXRoLm1pbig1LCBjaCAqIDAuMTYpKSk7XG4gICAgICAgICAgZy5maWxsU3R5bGUoYnJpZ2h0RWRnZSwgMC4yMik7XG4gICAgICAgICAgZy5maWxsUmVjdChjeCArIDIsIGN5ICsgMiwgTWF0aC5tYXgoMiwgTWF0aC5taW4oNCwgY3cgKiAwLjE0KSksIE1hdGgubWF4KDIsIGNoIC0gNCkpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFVuc2hhZGVkIHNtb2tlZCBzdGFpbmVkIGdsYXNzXG4gICAgICAgICAgZy5maWxsU3R5bGUoMHgxZDIzMzIsIDAuOTIpO1xuICAgICAgICAgIGcuZmlsbFJlY3QoY3ggKyAxLCBjeSArIDEsIGN3IC0gMiwgY2ggLSAyKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDJhMzM0NywgMC4zNSk7XG4gICAgICAgICAgZy5maWxsUmVjdChjeCArIDIsIGN5ICsgMiwgTWF0aC5tYXgoMiwgY3cgLSA0KSwgTWF0aC5tYXgoMSwgTWF0aC5taW4oMywgY2ggKiAwLjEyKSkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBvcmlnaW5hbCBiYXNlIGxlYWR3b3JrIGxpbmVzIChib2xkIGRhcmsgbGVhZCArIHN1YnRsZSBicmFzcyBlZGdlKVxuICAgIGcubGluZVN0eWxlKDMuNSwgMHgwZjEyMWEsIDAuOTUpO1xuICAgIGlmICh0aGlzLnRoZW1lID09PSAnYW1ldGh5c3QnKSB7XG4gICAgICBmb3IgKGxldCBjID0gMTsgYyA8IHRoaXMuYmFzZURlbjsgYysrKSB7XG4gICAgICAgIGNvbnN0IGx4ID0geDAgKyBjICogKHcgLyB0aGlzLmJhc2VEZW4pO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGx4LCB5MCwgbHgsIHkwICsgaCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAobGV0IHIgPSAxOyByIDwgdGhpcy5iYXNlRGVuOyByKyspIHtcbiAgICAgICAgY29uc3QgbHkgPSB5MCArIHIgKiAoaCAvIHRoaXMuYmFzZURlbik7XG4gICAgICAgIGcubGluZUJldHdlZW4oeDAsIGx5LCB4MCArIHcsIGx5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IHByZWNpc2lvbiBncmlkLWN1dHRlciBvdmVybGF5IGxpbmVzIChsdW1pbm91cyBnb2xkL2FtYmVyKVxuICAgIGlmICh0aGlzLm11bHRpcGxpZXIgPiAxKSB7XG4gICAgICBjb25zdCBmbGFzaEFscGhhID0gMC43MiArIHRoaXMuc2xpY2VGbGFzaCAqIDAuMjg7XG4gICAgICBjb25zdCBnbG93VyA9IDQuNSArIHRoaXMuc2xpY2VGbGFzaCAqIDQuNTtcbiAgICAgIGNvbnN0IGxpbmVDb2xvciA9IHRoaXMuc2xpY2VGbGFzaCA+IDAuMjUgPyAweGZmZjNiMCA6IDB4ZmZjODU3O1xuXG4gICAgICBpZiAodGhpcy50aGVtZSA9PT0gJ2FtZXRoeXN0Jykge1xuICAgICAgICAvLyBIb3Jpem9udGFsIGN1dHNcbiAgICAgICAgZm9yIChsZXQgciA9IDE7IHIgPCB0aGlzLm11bHRpcGxpZXI7IHIrKykge1xuICAgICAgICAgIGNvbnN0IGx5ID0geTAgKyByICogKGggLyB0aGlzLm11bHRpcGxpZXIpO1xuICAgICAgICAgIGcubGluZVN0eWxlKGdsb3dXLCBsaW5lQ29sb3IsIDAuMjggKyB0aGlzLnNsaWNlRmxhc2ggKiAwLjQ1KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHgwLCBseSwgeDAgKyB3LCBseSk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMiwgbGluZUNvbG9yLCBmbGFzaEFscGhhKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHgwLCBseSwgeDAgKyB3LCBseSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFZlcnRpY2FsIGN1dHNcbiAgICAgICAgZm9yIChsZXQgYyA9IDE7IGMgPCB0aGlzLm11bHRpcGxpZXI7IGMrKykge1xuICAgICAgICAgIGNvbnN0IGx4ID0geDAgKyBjICogKHcgLyB0aGlzLm11bHRpcGxpZXIpO1xuICAgICAgICAgIGcubGluZVN0eWxlKGdsb3dXLCBsaW5lQ29sb3IsIDAuMjggKyB0aGlzLnNsaWNlRmxhc2ggKiAwLjQ1KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGx4LCB5MCwgbHgsIHkwICsgaCk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMiwgbGluZUNvbG9yLCBmbGFzaEFscGhhKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGx4LCB5MCwgbHgsIHkwICsgaCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmlzcCBpbm5lciBsZWFkd29yayBib3JkZXJcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MTAxMzFjLCAxKTtcbiAgICBnLnN0cm9rZVJlY3QoeDAsIHkwLCB3LCBoKTtcblxuICAgIC8vIENvcm5lciBicmFzcyByaXZldHNcbiAgICBjb25zdCByaXZldE9mZnNldHMgPSBbXG4gICAgICBbeDAgLSAyLCB5MCAtIDJdLFxuICAgICAgW3gwICsgdyArIDIsIHkwIC0gMl0sXG4gICAgICBbeDAgLSAyLCB5MCArIGggKyAyXSxcbiAgICAgIFt4MCArIHcgKyAyLCB5MCArIGggKyAyXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW3J4LCByeV0gb2Ygcml2ZXRPZmZzZXRzKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGYwYzI3YiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUocngsIHJ5LCAyLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ByZXZpZXcoKTogdm9pZCB7XG4gICAgdGhpcy5wcmV2aWV3R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmhvdmVyZWQgfHwgdGhpcy5sb2NrZWQpIHJldHVybjtcblxuICAgIGNvbnN0IG5leHRNdWx0ID0gdGhpcy5tdWx0aXBsaWVyICsgMTtcbiAgICBpZiAodGhpcy5iYXNlRGVuICogbmV4dE11bHQgPiA0OCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuYmFyVztcbiAgICBjb25zdCBoID0gdGhpcy5iYXJIO1xuICAgIGNvbnN0IHgwID0gLXcgLyAyO1xuICAgIGNvbnN0IHkwID0gLWggLyAyO1xuXG4gICAgdGhpcy5wcmV2aWV3R2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmZlMjlhLCAwLjQ4KTtcbiAgICBpZiAodGhpcy50aGVtZSA9PT0gJ2FtZXRoeXN0Jykge1xuICAgICAgZm9yIChsZXQgciA9IDE7IHIgPCBuZXh0TXVsdDsgcisrKSB7XG4gICAgICAgIGNvbnN0IGx5ID0geTAgKyByICogKGggLyBuZXh0TXVsdCk7XG4gICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUodGhpcy5wcmV2aWV3R2Z4LCB4MCArIDQsIGx5LCB4MCArIHcgLSA0LCBseSwgOCwgNik7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAobGV0IGMgPSAxOyBjIDwgbmV4dE11bHQ7IGMrKykge1xuICAgICAgICBjb25zdCBseCA9IHgwICsgYyAqICh3IC8gbmV4dE11bHQpO1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKHRoaXMucHJldmlld0dmeCwgbHgsIHkwICsgNCwgbHgsIHkwICsgaCAtIDQsIDgsIDYpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZExpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgZGFzaDogbnVtYmVyLFxuICAgIGdhcDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0geDIgLSB4MTtcbiAgICBjb25zdCBkeSA9IHkyIC0geTE7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoZGlzdCA8PSAwKSByZXR1cm47XG4gICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgY29uc3QgdXkgPSBkeSAvIGRpc3Q7XG4gICAgbGV0IHBvcyA9IDA7XG4gICAgd2hpbGUgKHBvcyA8IGRpc3QpIHtcbiAgICAgIGNvbnN0IGVuZCA9IE1hdGgubWluKGRpc3QsIHBvcyArIGRhc2gpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4MSArIHV4ICogcG9zLCB5MSArIHV5ICogcG9zLCB4MSArIHV4ICogZW5kLCB5MSArIHV5ICogZW5kKTtcbiAgICAgIHBvcyArPSBkYXNoICsgZ2FwO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgT3BlcmF0aW9uIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBDZWxsUG9pbnQgfSBmcm9tICcuL2NyeXN0YWxCYXInO1xuaW1wb3J0IHsgZGVub21pbmF0b3JOYW1lLCBmb3JtYXRGcmFjdGlvblJlc3VsdCB9IGZyb20gJy4uL21hdGgvZnJhY3Rpb25zJztcblxuZXhwb3J0IGludGVyZmFjZSBGb3JnZUFuaW1hdGlvblBhcmFtcyB7XG4gIG51bUE6IG51bWJlcjtcbiAgbnVtQjogbnVtYmVyO1xuICBkZW46IG51bWJlcjtcbiAgb3A6IE9wZXJhdGlvbjtcbiAgZnJvbUE6IENlbGxQb2ludFtdO1xuICBmcm9tQjogQ2VsbFBvaW50W107XG4gIG9uVW5pdExhbmQ/OiAoKSA9PiB2b2lkO1xuICBvbkNvbXBsZXRlPzogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEFsbG95TW9sZFZpZXcge1xuICBwdWJsaWMgcmVhZG9ubHkgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlYWRvbmx5IHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgcmVhZG9ubHkgZnJhbWVHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByZWFkb25seSBjZWxsc0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJlYWRvbmx5IGZseWluZ0xheWVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlYWRvbmx5IGVxdWF0aW9uVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgd2hvbGVCYWRnZUE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlYWRvbmx5IHdob2xlQmFkZ2VCOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG1vbGRXID0gNTIwO1xuICBwcml2YXRlIG1vbGRIID0gNzQ7XG4gIHByaXZhdGUgbWF0Y2hlZERlbjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZm9yZ2VkU3RhdGU6IHtcbiAgICBudW1BOiBudW1iZXI7XG4gICAgbnVtQjogbnVtYmVyO1xuICAgIGRlbjogbnVtYmVyO1xuICAgIG9wOiBPcGVyYXRpb247XG4gICAgZmlsbGVkQW1ldGh5c3Q6IG51bWJlcjtcbiAgICBmaWxsZWRTYXBwaGlyZTogbnVtYmVyO1xuICAgIGNhbmNlbGxlZENvdW50OiBudW1iZXI7XG4gIH0gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuY29udGFpbmVyID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmZyYW1lR2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jZWxsc0dmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZmx5aW5nTGF5ZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5zdGF0dXNUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQUxMT1kgTU9MRCBcdTIwMTQgU1VCRElWSURFIEJPVEggQkFSUyBUTyBNQVRDSElORyBVTklUUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjYjhiMGEwJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZXF1YXRpb25UZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU1OTknLFxuICAgICAgICBzdHJva2U6ICcjMTAxMzFjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLndob2xlQmFkZ2VBID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMSBXSE9MRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy53aG9sZUJhZGdlQiA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09WRVJGTE9XJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM5MGUwZWYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5mcmFtZUdmeCxcbiAgICAgIHRoaXMuY2VsbHNHZngsXG4gICAgICB0aGlzLnN0YXR1c1RleHQsXG4gICAgICB0aGlzLmVxdWF0aW9uVGV4dCxcbiAgICAgIHRoaXMud2hvbGVCYWRnZUEsXG4gICAgICB0aGlzLndob2xlQmFkZ2VCLFxuICAgICAgdGhpcy5mbHlpbmdMYXllcixcbiAgICBdKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMYXlvdXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyLCBjb21wYWN0ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICB0aGlzLm1vbGRXID0gTWF0aC5yb3VuZCh3KTtcbiAgICB0aGlzLm1vbGRIID0gTWF0aC5yb3VuZChoKTtcblxuICAgIHRoaXMuc3RhdHVzVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmVxdWF0aW9uVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE3cHgnIDogJzIycHgnKTtcbiAgICB0aGlzLmVxdWF0aW9uVGV4dC5zZXRQb3NpdGlvbigwLCAtdGhpcy5tb2xkSCAvIDIgLSAoY29tcGFjdCA/IDE4IDogMjIpKTtcbiAgICB0aGlzLnN0YXR1c1RleHQuc2V0UG9zaXRpb24oMCwgMCk7XG5cbiAgICB0aGlzLnJlZHJhdygpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KG1hdGNoZWREZW46IG51bWJlciB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLm1hdGNoZWREZW4gPSBtYXRjaGVkRGVuO1xuICAgIHRoaXMuZm9yZ2VkU3RhdGUgPSBudWxsO1xuICAgIHRoaXMuZmx5aW5nTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuZXF1YXRpb25UZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMud2hvbGVCYWRnZUEuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy53aG9sZUJhZGdlQi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YXR1c1RleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnVwZGF0ZVN0YXR1c0NvcHkoKTtcbiAgICB0aGlzLnJlZHJhdygpO1xuICB9XG5cbiAgcHVibGljIHNldE1hdGNoZWREZW5vbWluYXRvcihkZW46IG51bWJlciB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mb3JnZWRTdGF0ZSkgcmV0dXJuO1xuICAgIHRoaXMubWF0Y2hlZERlbiA9IGRlbjtcbiAgICB0aGlzLnVwZGF0ZVN0YXR1c0NvcHkoKTtcbiAgICB0aGlzLnJlZHJhdygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdGF0dXNDb3B5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1hdGNoZWREZW4pIHtcbiAgICAgIHRoaXMuc3RhdHVzVGV4dFxuICAgICAgICAuc2V0VGV4dChgUkVTT05BTkNFIExPQ0tFRCAoJHtkZW5vbWluYXRvck5hbWUodGhpcy5tYXRjaGVkRGVuKS50b1VwcGVyQ2FzZSgpfSkgXHUyMDE0IFJFQURZIFRPIEZPUkdFYClcbiAgICAgICAgLnNldENvbG9yKCcjZmZkMTY2Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdHVzVGV4dFxuICAgICAgICAuc2V0VGV4dCgnQUxMT1kgTU9MRCBcdTIwMTQgTUFUQ0ggVU5JVCBTSVpFUyBUTyBGT1JHRScpXG4gICAgICAgIC5zZXRDb2xvcignI2E3YTA5NicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Rm9yZ2VBbmltYXRpb24ocGFyYW1zOiBGb3JnZUFuaW1hdGlvblBhcmFtcyk6IHZvaWQge1xuICAgIGNvbnN0IHsgbnVtQSwgbnVtQiwgZGVuLCBvcCwgZnJvbUEsIGZyb21CLCBvblVuaXRMYW5kLCBvbkNvbXBsZXRlIH0gPSBwYXJhbXM7XG4gICAgdGhpcy5mbHlpbmdMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5zdGF0dXNUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5mb3JnZWRTdGF0ZSA9IHtcbiAgICAgIG51bUEsXG4gICAgICBudW1CLFxuICAgICAgZGVuLFxuICAgICAgb3AsXG4gICAgICBmaWxsZWRBbWV0aHlzdDogMCxcbiAgICAgIGZpbGxlZFNhcHBoaXJlOiAwLFxuICAgICAgY2FuY2VsbGVkQ291bnQ6IDAsXG4gICAgfTtcblxuICAgIGNvbnN0IHJlc3VsdE51bSA9IG9wID09PSAnKycgPyBudW1BICsgbnVtQiA6IG51bUEgLSBudW1CO1xuICAgIGNvbnN0IGlzT3ZlcmZsb3cgPSBvcCA9PT0gJysnICYmIHJlc3VsdE51bSA+IGRlbjtcbiAgICBjb25zdCBvcFN5bWJvbCA9IG9wID09PSAnKycgPyAnKycgOiAnXHUyMjEyJztcbiAgICBjb25zdCBmbXQgPSBmb3JtYXRGcmFjdGlvblJlc3VsdChyZXN1bHROdW0sIGRlbik7XG4gICAgbGV0IGVxID0gYCR7bnVtQX0vJHtkZW59ICR7b3BTeW1ib2x9ICR7bnVtQn0vJHtkZW59ID0gJHtmbXQucmF3fWA7XG4gICAgaWYgKGZtdC5zaW1wbGlmaWVkICYmIGZtdC5zaW1wbGlmaWVkICE9PSBmbXQucmF3KSB7XG4gICAgICBlcSArPSBgID0gJHtmbXQuc2ltcGxpZmllZH1gO1xuICAgIH1cbiAgICBpZiAoZm10Lm1peGVkKSB7XG4gICAgICBlcSArPSBgID0gJHtmbXQubWl4ZWR9YDtcbiAgICB9XG5cbiAgICB0aGlzLmVxdWF0aW9uVGV4dC5zZXRUZXh0KGVxKS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDApO1xuICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmVxdWF0aW9uVGV4dCxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDM4MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWRyYXcoKTtcblxuICAgIGNvbnN0IG1heFRpbGVzID0gTWF0aC5tYXgobnVtQSArIG51bUIsIDEpO1xuICAgIGNvbnN0IHN0YWdnZXJNcyA9IE1hdGgubWF4KDI0LCBNYXRoLm1pbig2MCwgTWF0aC5yb3VuZCg0ODAgLyBtYXhUaWxlcykpKTtcbiAgICBjb25zdCB0cmF2ZWxNcyA9IDI4MDtcblxuICAgIC8vIFN0ZXAgMTogRmx5IEFtZXRoeXN0IGNlbGxzIGludG8gc2xvdHMgMCAuLiBudW1BIC0gMVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbnVtQTsgaSsrKSB7XG4gICAgICBjb25zdCBzcmMgPSBmcm9tQVtpICUgZnJvbUEubGVuZ3RoXTtcbiAgICAgIGNvbnN0IGRzdCA9IHRoaXMuZ2V0U2xvdExvY2FsUmVjdChpLCBkZW4sIGlzT3ZlcmZsb3cpO1xuICAgICAgdGhpcy5zcGF3bkZseWluZ1RpbGUoXG4gICAgICAgIHNyYy54IC0gdGhpcy5jb250YWluZXIueCxcbiAgICAgICAgc3JjLnkgLSB0aGlzLmNvbnRhaW5lci55LFxuICAgICAgICBkc3QueCArIGRzdC53IC8gMixcbiAgICAgICAgZHN0LnkgKyBkc3QuaCAvIDIsXG4gICAgICAgIGRzdC53LFxuICAgICAgICBkc3QuaCxcbiAgICAgICAgMHg5ZDRlZGQsXG4gICAgICAgIDB4ZTViOGZmLFxuICAgICAgICBpICogc3RhZ2dlck1zLFxuICAgICAgICB0cmF2ZWxNcyxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy5mb3JnZWRTdGF0ZSkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuZm9yZ2VkU3RhdGUuZmlsbGVkQW1ldGh5c3QgPSBNYXRoLm1pbihudW1BLCB0aGlzLmZvcmdlZFN0YXRlLmZpbGxlZEFtZXRoeXN0ICsgMSk7XG4gICAgICAgICAgdGhpcy5yZWRyYXcoKTtcbiAgICAgICAgICBpZiAoaSAlIDIgPT09IDAgfHwgbnVtQSA8PSA2KSBvblVuaXRMYW5kPy4oKTtcbiAgICAgICAgfVxuICAgICAgKTtcbiAgICB9XG5cbiAgICBjb25zdCBwaGFzZTJTdGFydCA9IG51bUEgKiBzdGFnZ2VyTXMgKyAxNDA7XG5cbiAgICAvLyBTdGVwIDI6IEZseSBTYXBwaGlyZSBjZWxsc1xuICAgIGZvciAobGV0IGogPSAwOyBqIDwgbnVtQjsgaisrKSB7XG4gICAgICBjb25zdCBzcmMgPSBmcm9tQltqICUgZnJvbUIubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHRhcmdldEluZGV4ID0gb3AgPT09ICcrJyA/IG51bUEgKyBqIDogbnVtQSAtIDEgLSBqO1xuICAgICAgY29uc3QgZHN0ID0gdGhpcy5nZXRTbG90TG9jYWxSZWN0KE1hdGgubWF4KDAsIHRhcmdldEluZGV4KSwgZGVuLCBpc092ZXJmbG93KTtcblxuICAgICAgdGhpcy5zcGF3bkZseWluZ1RpbGUoXG4gICAgICAgIHNyYy54IC0gdGhpcy5jb250YWluZXIueCxcbiAgICAgICAgc3JjLnkgLSB0aGlzLmNvbnRhaW5lci55LFxuICAgICAgICBkc3QueCArIGRzdC53IC8gMixcbiAgICAgICAgZHN0LnkgKyBkc3QuaCAvIDIsXG4gICAgICAgIGRzdC53LFxuICAgICAgICBkc3QuaCxcbiAgICAgICAgMHgyMTk2ZjMsXG4gICAgICAgIDB4OTBlMGVmLFxuICAgICAgICBwaGFzZTJTdGFydCArIGogKiBzdGFnZ2VyTXMsXG4gICAgICAgIHRyYXZlbE1zLFxuICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgaWYgKCF0aGlzLmZvcmdlZFN0YXRlKSByZXR1cm47XG4gICAgICAgICAgaWYgKG9wID09PSAnKycpIHtcbiAgICAgICAgICAgIHRoaXMuZm9yZ2VkU3RhdGUuZmlsbGVkU2FwcGhpcmUgPSBNYXRoLm1pbihudW1CLCB0aGlzLmZvcmdlZFN0YXRlLmZpbGxlZFNhcHBoaXJlICsgMSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuZm9yZ2VkU3RhdGUuY2FuY2VsbGVkQ291bnQgPSBNYXRoLm1pbihudW1CLCB0aGlzLmZvcmdlZFN0YXRlLmNhbmNlbGxlZENvdW50ICsgMSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduQ2FuY2VsQnVyc3QoZHN0LnggKyBkc3QudyAvIDIsIGRzdC55ICsgZHN0LmggLyAyKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5yZWRyYXcoKTtcbiAgICAgICAgICBpZiAoaiAlIDIgPT09IDAgfHwgbnVtQiA8PSA2KSBvblVuaXRMYW5kPy4oKTtcbiAgICAgICAgfVxuICAgICAgKTtcbiAgICB9XG5cbiAgICBjb25zdCB0b3RhbE1zID0gcGhhc2UyU3RhcnQgKyBudW1CICogc3RhZ2dlck1zICsgdHJhdmVsTXMgKyAxMjA7XG4gICAgdGhpcy5zY2VuZS50aW1lLmRlbGF5ZWRDYWxsKHRvdGFsTXMsICgpID0+IHtcbiAgICAgIG9uQ29tcGxldGU/LigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZseWluZ1RpbGUoXG4gICAgc3g6IG51bWJlcixcbiAgICBzeTogbnVtYmVyLFxuICAgIHR4OiBudW1iZXIsXG4gICAgdHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIGJvcmRlckNvbG9yOiBudW1iZXIsXG4gICAgZGVsYXlNczogbnVtYmVyLFxuICAgIGR1cmF0aW9uTXM6IG51bWJlcixcbiAgICBvbkFycml2ZTogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5zY2VuZS5hZGQucmVjdGFuZ2xlKFxuICAgICAgc3gsXG4gICAgICBzeSxcbiAgICAgIE1hdGgubWF4KDgsIHcgLSAyKSxcbiAgICAgIE1hdGgubWF4KDEyLCBoIC0gNCksXG4gICAgICBmaWxsQ29sb3IsXG4gICAgICAwLjkyXG4gICAgKTtcbiAgICB0aWxlLnNldFN0cm9rZVN0eWxlKDEuNSwgYm9yZGVyQ29sb3IsIDAuOSk7XG4gICAgdGlsZS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLmZseWluZ0xheWVyLmFkZCh0aWxlKTtcblxuICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aWxlLFxuICAgICAgeDogdHgsXG4gICAgICB5OiB0eSxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZGVsYXk6IGRlbGF5TXMsXG4gICAgICBkdXJhdGlvbjogZHVyYXRpb25NcyxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW5PdXQnLFxuICAgICAgb25TdGFydDogKCkgPT4ge1xuICAgICAgICB0aWxlLnNldEFscGhhKDAuOTUpO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGlsZS5kZXN0cm95KCk7XG4gICAgICAgIG9uQXJyaXZlKCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbmNlbEJ1cnN0KGx4OiBudW1iZXIsIGx5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByaW5nID0gdGhpcy5zY2VuZS5hZGQuY2lyY2xlKGx4LCBseSwgOCwgMHhjOGY0ZmYsIDAuNyk7XG4gICAgdGhpcy5mbHlpbmdMYXllci5hZGQocmluZyk7XG4gICAgdGhpcy5zY2VuZS50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHJpbmcsXG4gICAgICBzY2FsZTogMi4zLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdExvY2FsUmVjdChcbiAgICBzbG90SW5kZXg6IG51bWJlcixcbiAgICBkZW46IG51bWJlcixcbiAgICBpc092ZXJmbG93OiBib29sZWFuXG4gICk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHBhZFggPSAxMDtcbiAgICBjb25zdCBwYWRZID0gOTtcbiAgICBjb25zdCBpbm5lckggPSB0aGlzLm1vbGRIIC0gcGFkWSAqIDI7XG4gICAgY29uc3QgeSA9IC1pbm5lckggLyAyO1xuXG4gICAgaWYgKCFpc092ZXJmbG93KSB7XG4gICAgICBjb25zdCBpbm5lclcgPSB0aGlzLm1vbGRXIC0gcGFkWCAqIDI7XG4gICAgICBjb25zdCBzdyA9IGlubmVyVyAvIGRlbjtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IC1pbm5lclcgLyAyICsgc2xvdEluZGV4ICogc3csXG4gICAgICAgIHksXG4gICAgICAgIHc6IHN3LFxuICAgICAgICBoOiBpbm5lckgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIFR3byBzaWRlLWJ5LXNpZGUgd2hvbGUgYmFycyBzZXBhcmF0ZWQgYnkgYSBicmFzcyBkaXZpZGVyIGdhcFxuICAgIGNvbnN0IGdhcCA9IDE4O1xuICAgIGNvbnN0IHNpbmdsZUJhclcgPSAodGhpcy5tb2xkVyAtIHBhZFggKiAyIC0gZ2FwKSAvIDI7XG4gICAgY29uc3Qgc3cgPSBzaW5nbGVCYXJXIC8gZGVuO1xuICAgIGlmIChzbG90SW5kZXggPCBkZW4pIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IC10aGlzLm1vbGRXIC8gMiArIHBhZFggKyBzbG90SW5kZXggKiBzdyxcbiAgICAgICAgeSxcbiAgICAgICAgdzogc3csXG4gICAgICAgIGg6IGlubmVySCxcbiAgICAgIH07XG4gICAgfVxuICAgIGNvbnN0IHJlbUlkeCA9IHNsb3RJbmRleCAtIGRlbjtcbiAgICByZXR1cm4ge1xuICAgICAgeDogZ2FwIC8gMiArIHJlbUlkeCAqIHN3LFxuICAgICAgeSxcbiAgICAgIHc6IHN3LFxuICAgICAgaDogaW5uZXJILFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZHJhdygpOiB2b2lkIHtcbiAgICBjb25zdCBmZyA9IHRoaXMuZnJhbWVHZng7XG4gICAgY29uc3QgY2cgPSB0aGlzLmNlbGxzR2Z4O1xuICAgIGZnLmNsZWFyKCk7XG4gICAgY2cuY2xlYXIoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLm1vbGRXO1xuICAgIGNvbnN0IGggPSB0aGlzLm1vbGRIO1xuICAgIGNvbnN0IHgwID0gLXcgLyAyO1xuICAgIGNvbnN0IHkwID0gLWggLyAyO1xuXG4gICAgLy8gUmVjZXNzZWQgYW52aWwgYWxsb3kgbW9sZCBob3VzaW5nXG4gICAgZmcuZmlsbFN0eWxlKDB4MGIwZTE1LCAwLjkyKTtcbiAgICBmZy5maWxsUm91bmRlZFJlY3QoeDAgLSA2LCB5MCAtIDYsIHcgKyAxMiwgaCArIDEyLCAxMCk7XG5cbiAgICBjb25zdCBib3JkZXJDb2xvciA9IHRoaXMuZm9yZ2VkU3RhdGVcbiAgICAgID8gMHhmZmQxNjZcbiAgICAgIDogdGhpcy5tYXRjaGVkRGVuXG4gICAgICA/IDB4ZjRjNTZhXG4gICAgICA6IDB4OGE2NDNiO1xuICAgIGZnLmxpbmVTdHlsZSgyLjIsIGJvcmRlckNvbG9yLCB0aGlzLmZvcmdlZFN0YXRlIHx8IHRoaXMubWF0Y2hlZERlbiA/IDAuOTUgOiAwLjcyKTtcbiAgICBmZy5zdHJva2VSb3VuZGVkUmVjdCh4MCAtIDQsIHkwIC0gNCwgdyArIDgsIGggKyA4LCA5KTtcblxuICAgIGZnLmZpbGxTdHlsZSgweDE0MTkyNCwgMC45NCk7XG4gICAgZmcuZmlsbFJvdW5kZWRSZWN0KHgwLCB5MCwgdywgaCwgNik7XG5cbiAgICBpZiAoIXRoaXMuZm9yZ2VkU3RhdGUpIHtcbiAgICAgIC8vIElmIGRlbm9taW5hdG9ycyBtYXRjaCwgc2hvdyBmYWludCBnb2xkZW4gdW5pdCBndWlkZWxpbmVzIGluc2lkZSB0aGUgbW9sZCFcbiAgICAgIGlmICh0aGlzLm1hdGNoZWREZW4gJiYgdGhpcy5tYXRjaGVkRGVuIDw9IDQ4KSB7XG4gICAgICAgIGNvbnN0IGlubmVyVyA9IHcgLSAyMDtcbiAgICAgICAgY29uc3Qgc3cgPSBpbm5lclcgLyB0aGlzLm1hdGNoZWREZW47XG4gICAgICAgIGNnLmxpbmVTdHlsZSgxLCAweGZmZDE2NiwgMC4yMik7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy5tYXRjaGVkRGVuOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBseCA9IC1pbm5lclcgLyAyICsgaSAqIHN3O1xuICAgICAgICAgIGNnLmxpbmVCZXR3ZWVuKGx4LCB5MCArIDgsIGx4LCB5MCArIGggLSA4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHsgbnVtQSwgbnVtQiwgZGVuLCBvcCwgZmlsbGVkQW1ldGh5c3QsIGZpbGxlZFNhcHBoaXJlLCBjYW5jZWxsZWRDb3VudCB9ID0gdGhpcy5mb3JnZWRTdGF0ZTtcbiAgICBjb25zdCByZXN1bHROdW0gPSBvcCA9PT0gJysnID8gbnVtQSArIG51bUIgOiBudW1BIC0gbnVtQjtcbiAgICBjb25zdCBpc092ZXJmbG93ID0gb3AgPT09ICcrJyAmJiByZXN1bHROdW0gPiBkZW47XG4gICAgY29uc3QgdG90YWxTbG90cyA9IGlzT3ZlcmZsb3cgPyBkZW4gKiAyIDogZGVuO1xuXG4gICAgdGhpcy53aG9sZUJhZGdlQS5zZXRWaXNpYmxlKGlzT3ZlcmZsb3cpO1xuICAgIHRoaXMud2hvbGVCYWRnZUIuc2V0VmlzaWJsZShpc092ZXJmbG93KTtcbiAgICBpZiAoaXNPdmVyZmxvdykge1xuICAgICAgY29uc3QgZ2FwID0gMTg7XG4gICAgICBjb25zdCBzaW5nbGVCYXJXID0gKHcgLSAyMCAtIGdhcCkgLyAyO1xuICAgICAgdGhpcy53aG9sZUJhZGdlQS5zZXRQb3NpdGlvbigtZ2FwIC8gMiAtIHNpbmdsZUJhclcgLyAyLCBoIC8gMiArIDEyKTtcbiAgICAgIHRoaXMud2hvbGVCYWRnZUIuc2V0UG9zaXRpb24oZ2FwIC8gMiArIHNpbmdsZUJhclcgLyAyLCBoIC8gMiArIDEyKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGFsbCBlbXB0eSBtb2xkIHNsb3RzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbFNsb3RzOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmdldFNsb3RMb2NhbFJlY3QoaSwgZGVuLCBpc092ZXJmbG93KTtcbiAgICAgIGNnLmZpbGxTdHlsZSgweDFjMjIzMSwgMC45KTtcbiAgICAgIGNnLmZpbGxSZWN0KHIueCArIDEsIHIueSArIDEsIE1hdGgubWF4KDEsIHIudyAtIDIpLCByLmggLSAyKTtcbiAgICAgIGNnLmxpbmVTdHlsZSgxLjIsIDB4MGUxMTE4LCAwLjk1KTtcbiAgICAgIGNnLnN0cm9rZVJlY3Qoci54LCByLnksIHIudywgci5oKTtcbiAgICB9XG5cbiAgICBpZiAob3AgPT09ICcrJykge1xuICAgICAgLy8gRmlsbGVkIGFtZXRoeXN0IHVuaXRzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGZpbGxlZEFtZXRoeXN0OyBpKyspIHtcbiAgICAgICAgY29uc3QgciA9IHRoaXMuZ2V0U2xvdExvY2FsUmVjdChpLCBkZW4sIGlzT3ZlcmZsb3cpO1xuICAgICAgICB0aGlzLmRyYXdGaWxsZWRDZWxsKGNnLCByLCAweDhkM2ZkNiwgMHhlMGFhZmYpO1xuICAgICAgfVxuICAgICAgLy8gRmlsbGVkIHNhcHBoaXJlIHVuaXRzXG4gICAgICBmb3IgKGxldCBqID0gMDsgaiA8IGZpbGxlZFNhcHBoaXJlOyBqKyspIHtcbiAgICAgICAgY29uc3QgciA9IHRoaXMuZ2V0U2xvdExvY2FsUmVjdChudW1BICsgaiwgZGVuLCBpc092ZXJmbG93KTtcbiAgICAgICAgdGhpcy5kcmF3RmlsbGVkQ2VsbChjZywgciwgMHgxZTg4ZTUsIDB4OTBlMGVmKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3VidHJhY3Rpb246IHJlbWFpbmluZyBhbWV0aHlzdCB1bml0cyBhcmUgMCAuLiBmaWxsZWRBbWV0aHlzdCAtIGNhbmNlbGxlZENvdW50IC0gMVxuICAgICAgY29uc3QgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgZmlsbGVkQW1ldGh5c3QgLSBjYW5jZWxsZWRDb3VudCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJlbWFpbmluZzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHIgPSB0aGlzLmdldFNsb3RMb2NhbFJlY3QoaSwgZGVuLCBpc092ZXJmbG93KTtcbiAgICAgICAgdGhpcy5kcmF3RmlsbGVkQ2VsbChjZywgciwgMHg4ZDNmZDYsIDB4ZTBhYWZmKTtcbiAgICAgIH1cbiAgICAgIC8vIEZhaW50IGdob3N0IG91dGxpbmVzIGZvciBjYW5jZWxsZWQgdW5pdHMgc28gc3R1ZGVudCB2aXN1YWxseSBzZWVzIHN1YnRyYWN0aW9uIVxuICAgICAgZm9yIChsZXQgayA9IHJlbWFpbmluZzsgayA8IGZpbGxlZEFtZXRoeXN0OyBrKyspIHtcbiAgICAgICAgY29uc3QgciA9IHRoaXMuZ2V0U2xvdExvY2FsUmVjdChrLCBkZW4sIGlzT3ZlcmZsb3cpO1xuICAgICAgICBjZy5saW5lU3R5bGUoMS41LCAweDkwZTBlZiwgMC40NSk7XG4gICAgICAgIGNnLnN0cm9rZVJlY3Qoci54ICsgMiwgci55ICsgMiwgTWF0aC5tYXgoMSwgci53IC0gNCksIHIuaCAtIDQpO1xuICAgICAgICBjZy5saW5lQmV0d2VlbihyLnggKyAzLCByLnkgKyAzLCByLnggKyByLncgLSAzLCByLnkgKyByLmggLSAzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgb3V0ZXIgYm9yZGVyIG9mIGVhY2ggd2hvbGUgYmFyXG4gICAgaWYgKGlzT3ZlcmZsb3cpIHtcbiAgICAgIGNvbnN0IGdhcCA9IDE4O1xuICAgICAgY29uc3Qgc2luZ2xlQmFyVyA9ICh3IC0gMjAgLSBnYXApIC8gMjtcbiAgICAgIGNnLmxpbmVTdHlsZSgyLCAweGZmZDE2NiwgMC45KTtcbiAgICAgIGNnLnN0cm9rZVJlY3QoLXcgLyAyICsgMTAsIC0oaCAtIDE4KSAvIDIsIHNpbmdsZUJhclcsIGggLSAxOCk7XG4gICAgICBjZy5saW5lU3R5bGUoMS44LCAweDkwZTBlZiwgMC43KTtcbiAgICAgIGNnLnN0cm9rZVJlY3QoZ2FwIC8gMiwgLShoIC0gMTgpIC8gMiwgc2luZ2xlQmFyVywgaCAtIDE4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2cubGluZVN0eWxlKDIsIDB4ZmZkMTY2LCAwLjg1KTtcbiAgICAgIGNnLnN0cm9rZVJlY3QoLXcgLyAyICsgMTAsIC0oaCAtIDE4KSAvIDIsIHcgLSAyMCwgaCAtIDE4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGaWxsZWRDZWxsKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICByOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9LFxuICAgIGZpbGw6IG51bWJlcixcbiAgICBoaWdobGlnaHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwYWQgPSByLncgPiAxMiA/IDEuNSA6IDAuNzU7XG4gICAgZy5maWxsU3R5bGUoZmlsbCwgMC45NSk7XG4gICAgZy5maWxsUmVjdChyLnggKyBwYWQsIHIueSArIHBhZCwgTWF0aC5tYXgoMSwgci53IC0gcGFkICogMiksIHIuaCAtIHBhZCAqIDIpO1xuICAgIGcuZmlsbFN0eWxlKGhpZ2hsaWdodCwgMC4zNik7XG4gICAgZy5maWxsUmVjdChyLnggKyBwYWQsIHIueSArIHBhZCwgTWF0aC5tYXgoMSwgci53IC0gcGFkICogMiksIE1hdGgubWF4KDIsIHIuaCAqIDAuMikpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4MTAxMzFjLCAwLjkpO1xuICAgIGcuc3Ryb2tlUmVjdChyLngsIHIueSwgci53LCByLmgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBCdXR0b25WYXJpYW50ID0gJ3ByaW1hcnknIHwgJ3NlY29uZGFyeScgfCAnYW1ldGh5c3QnIHwgJ3NhcHBoaXJlJyB8ICdpY29uJztcblxuZXhwb3J0IGludGVyZmFjZSBCcmFzc0J1dHRvbk9wdGlvbnMge1xuICBsYWJlbDogc3RyaW5nO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgdmFyaWFudD86IEJ1dHRvblZhcmlhbnQ7XG4gIGZvbnRTaXplPzogbnVtYmVyO1xuICBvbkNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBWQVJJQU5UX1BBTEVUVEU6IFJlY29yZDxcbiAgQnV0dG9uVmFyaWFudCxcbiAgeyBmaWxsOiBudW1iZXI7IGhvdmVyOiBudW1iZXI7IGJvcmRlcjogbnVtYmVyOyB0ZXh0OiBzdHJpbmcgfVxuPiA9IHtcbiAgcHJpbWFyeToge1xuICAgIGZpbGw6IDB4OGY1NjIyLFxuICAgIGhvdmVyOiAweGIzNmQyZCxcbiAgICBib3JkZXI6IDB4ZmZkMTY2LFxuICAgIHRleHQ6ICcjZmZmOGU3JyxcbiAgfSxcbiAgc2Vjb25kYXJ5OiB7XG4gICAgZmlsbDogMHgyMjI5MzgsXG4gICAgaG92ZXI6IDB4MmYzOTRlLFxuICAgIGJvcmRlcjogMHhiODhiNTUsXG4gICAgdGV4dDogJyNlOGRlYzgnLFxuICB9LFxuICBhbWV0aHlzdDoge1xuICAgIGZpbGw6IDB4NGMxZDczLFxuICAgIGhvdmVyOiAweDY3Mjk5OSxcbiAgICBib3JkZXI6IDB4ZDhhNmZmLFxuICAgIHRleHQ6ICcjZjhlY2ZmJyxcbiAgfSxcbiAgc2FwcGhpcmU6IHtcbiAgICBmaWxsOiAweDEwNDc4NSxcbiAgICBob3ZlcjogMHgxODYxYjMsXG4gICAgYm9yZGVyOiAweDhjZTVmZixcbiAgICB0ZXh0OiAnI2ViZmFmZicsXG4gIH0sXG4gIGljb246IHtcbiAgICBmaWxsOiAweDFjMjIzMCxcbiAgICBob3ZlcjogMHgyYTMzNDcsXG4gICAgYm9yZGVyOiAweGM5OTY1OCxcbiAgICB0ZXh0OiAnI2Y2ZWJkNCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY2xhc3MgQnJhc3NCdXR0b24ge1xuICBwdWJsaWMgcmVhZG9ubHkgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlYWRvbmx5IGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmVhZG9ubHkgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZWFkb25seSBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIHc6IG51bWJlcjtcbiAgcHJpdmF0ZSBoOiBudW1iZXI7XG4gIHByaXZhdGUgdmFyaWFudDogQnV0dG9uVmFyaWFudDtcbiAgcHJpdmF0ZSBob3ZlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgcHJlc3NlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhpZ2hsaWdodGVkID0gZmFsc2U7XG4gIHByaXZhdGUgZGlzYWJsZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBvcHRzOiBCcmFzc0J1dHRvbk9wdGlvbnMpIHtcbiAgICB0aGlzLncgPSBvcHRzLndpZHRoO1xuICAgIHRoaXMuaCA9IG9wdHMuaGVpZ2h0O1xuICAgIHRoaXMudmFyaWFudCA9IG9wdHMudmFyaWFudCA/PyAnc2Vjb25kYXJ5JztcblxuICAgIHRoaXMuY29udGFpbmVyID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJnID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5sYWJlbFRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIG9wdHMubGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke29wdHMuZm9udFNpemUgPz8gMTZ9cHhgLFxuICAgICAgICBjb2xvcjogVkFSSUFOVF9QQUxFVFRFW3RoaXMudmFyaWFudF0udGV4dCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgaGl0VyA9IE1hdGgubWF4KDQ0LCB0aGlzLncpO1xuICAgIGNvbnN0IGhpdEggPSBNYXRoLm1heCg0NCwgdGhpcy5oKTtcbiAgICB0aGlzLmhpdFpvbmUgPSBzY2VuZS5hZGQuem9uZSgwLCAwLCBoaXRXLCBoaXRIKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmhpdFpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZGlzYWJsZWQpIHJldHVybjtcbiAgICAgIHRoaXMuaG92ZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnJlZHJhdygpO1xuICAgIH0pO1xuICAgIHRoaXMuaGl0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHRoaXMuaG92ZXJlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5wcmVzc2VkID0gZmFsc2U7XG4gICAgICB0aGlzLmNvbnRhaW5lci5zZXRTY2FsZSgxKTtcbiAgICAgIHRoaXMucmVkcmF3KCk7XG4gICAgfSk7XG4gICAgdGhpcy5oaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmRpc2FibGVkKSByZXR1cm47XG4gICAgICB0aGlzLnByZXNzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5jb250YWluZXIuc2V0U2NhbGUoMC45NSk7XG4gICAgICB0aGlzLnJlZHJhdygpO1xuICAgIH0pO1xuICAgIHRoaXMuaGl0Wm9uZS5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZGlzYWJsZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IHdhc1ByZXNzZWQgPSB0aGlzLnByZXNzZWQ7XG4gICAgICB0aGlzLnByZXNzZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgICAgdGhpcy5yZWRyYXcoKTtcbiAgICAgIGlmICh3YXNQcmVzc2VkKSB7XG4gICAgICAgIG9wdHMub25DbGljaygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jb250YWluZXIuYWRkKFt0aGlzLmJnLCB0aGlzLmxhYmVsVGV4dCwgdGhpcy5oaXRab25lXSk7XG4gICAgdGhpcy5yZWRyYXcoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQb3NpdGlvbih4OiBudW1iZXIsIHk6IG51bWJlcik6IHRoaXMge1xuICAgIHRoaXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgcHVibGljIHNldFNpemUodzogbnVtYmVyLCBoOiBudW1iZXIsIGZvbnRTaXplPzogbnVtYmVyKTogdGhpcyB7XG4gICAgdGhpcy53ID0gTWF0aC5yb3VuZCh3KTtcbiAgICB0aGlzLmggPSBNYXRoLnJvdW5kKGgpO1xuICAgIHRoaXMuaGl0Wm9uZS5zZXRTaXplKE1hdGgubWF4KDQ0LCB0aGlzLncpLCBNYXRoLm1heCg0NCwgdGhpcy5oKSk7XG4gICAgaWYgKGZvbnRTaXplICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMubGFiZWxUZXh0LnNldEZvbnRTaXplKGAke2ZvbnRTaXplfXB4YCk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3KCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICBwdWJsaWMgc2V0TGFiZWwobGFiZWw6IHN0cmluZyk6IHRoaXMge1xuICAgIHRoaXMubGFiZWxUZXh0LnNldFRleHQobGFiZWwpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgcHVibGljIHNldFZhcmlhbnQodmFyaWFudDogQnV0dG9uVmFyaWFudCk6IHRoaXMge1xuICAgIHRoaXMudmFyaWFudCA9IHZhcmlhbnQ7XG4gICAgdGhpcy5sYWJlbFRleHQuc2V0Q29sb3IoVkFSSUFOVF9QQUxFVFRFW3ZhcmlhbnRdLnRleHQpO1xuICAgIHRoaXMucmVkcmF3KCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICBwdWJsaWMgc2V0SGlnaGxpZ2h0ZWQoaGlnaGxpZ2h0ZWQ6IGJvb2xlYW4pOiB0aGlzIHtcbiAgICBpZiAodGhpcy5oaWdobGlnaHRlZCAhPT0gaGlnaGxpZ2h0ZWQpIHtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0ZWQgPSBoaWdobGlnaHRlZDtcbiAgICAgIHRoaXMucmVkcmF3KCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgcHVibGljIHNldERpc2FibGVkKGRpc2FibGVkOiBib29sZWFuKTogdGhpcyB7XG4gICAgdGhpcy5kaXNhYmxlZCA9IGRpc2FibGVkO1xuICAgIHRoaXMuY29udGFpbmVyLnNldEFscGhhKGRpc2FibGVkID8gMC40NSA6IDEpO1xuICAgIHRoaXMucmVkcmF3KCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICBwdWJsaWMgc2V0VmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdGhpcyB7XG4gICAgdGhpcy5jb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmJnO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBwID0gVkFSSUFOVF9QQUxFVFRFW3RoaXMudmFyaWFudF07XG4gICAgY29uc3QgaHcgPSB0aGlzLncgLyAyO1xuICAgIGNvbnN0IGhoID0gdGhpcy5oIC8gMjtcbiAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1pbigxMCwgTWF0aC5yb3VuZCh0aGlzLmggKiAwLjI4KSk7XG5cbiAgICBpZiAodGhpcy5oaWdobGlnaHRlZCAmJiAhdGhpcy5kaXNhYmxlZCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmQxNjYsIDAuMjQpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWh3IC0gNSwgLWhoIC0gNSwgdGhpcy53ICsgMTAsIHRoaXMuaCArIDEwLCByYWRpdXMgKyAzKTtcbiAgICB9XG5cbiAgICAvLyBEcm9wIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MDgwYTBmLCAwLjcyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtaHcsIC1oaCArIDMsIHRoaXMudywgdGhpcy5oLCByYWRpdXMpO1xuXG4gICAgLy8gTWFpbiBmaWxsXG4gICAgY29uc3QgZmlsbENvbCA9IHRoaXMuaG92ZXJlZCAmJiAhdGhpcy5kaXNhYmxlZCA/IHAuaG92ZXIgOiBwLmZpbGw7XG4gICAgZy5maWxsU3R5bGUoZmlsbENvbCwgMC45Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWh3LCAtaGgsIHRoaXMudywgdGhpcy5oLCByYWRpdXMpO1xuXG4gICAgLy8gVG9wIHdhcm0gc3BlY3VsYXIgZ2xlYW1cbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgdGhpcy5wcmVzc2VkID8gMC4wNSA6IDAuMTQpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odyArIDIsIC1oaCArIDIsIHRoaXMudyAtIDQsIE1hdGgubWF4KDQsIHRoaXMuaCAqIDAuMzQpLCBNYXRoLm1heCgzLCByYWRpdXMgLSAyKSk7XG5cbiAgICAvLyBDcmlzcCBicmFzcyBib3JkZXJcbiAgICBnLmxpbmVTdHlsZSh0aGlzLmhpZ2hsaWdodGVkID8gMi40IDogMS43LCB0aGlzLmhpZ2hsaWdodGVkID8gMHhmZmU0OTMgOiBwLmJvcmRlciwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgdGhpcy53LCB0aGlzLmgsIHJhZGl1cyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVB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QUFBQSxNQUNwQixHQUFHLEVBQUUsS0FBSyxHQUFHLEtBQUssRUFBRTtBQUFBLE1BQ3BCLElBQUk7QUFBQSxJQUNOO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsR0FBRyxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNwQixHQUFHLEVBQUUsS0FBSyxHQUFHLEtBQUssRUFBRTtBQUFBLE1BQ3BCLElBQUk7QUFBQSxJQUNOO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsR0FBRyxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNwQixHQUFHLEVBQUUsS0FBSyxHQUFHLEtBQUssRUFBRTtBQUFBLE1BQ3BCLElBQUk7QUFBQSxJQUNOO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsR0FBRyxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNwQixHQUFHLEVBQUUsS0FBSyxHQUFHLEtBQUssRUFBRTtBQUFBLE1BQ3BCLElBQUk7QUFBQSxJQUNOO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsR0FBRyxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNwQixHQUFHLEVBQUUsS0FBSyxHQUFHLEtBQUssRUFBRTtBQUFBLE1BQ3BCLElBQUk7QUFBQSxJQUNOO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsR0FBRyxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNwQixHQUFHLEVBQUUsS0FBSyxHQUFHLEtBQUssRUFBRTtBQUFBLE1BQ3BCLElBQUk7QUFBQSxJQUNOO0FBQUEsRUFDRjtBQUVBLE1BQU0sc0JBQStDO0FBQUEsSUFDbkQsQ0FBQyxHQUFHLENBQUM7QUFBQSxJQUNMLENBQUMsR0FBRyxDQUFDO0FBQUEsSUFDTCxDQUFDLEdBQUcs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
