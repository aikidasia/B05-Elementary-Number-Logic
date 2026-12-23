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

  // ../tmp/pf-build-phaser-shim-kCXere/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-kCXere/phaser-global-shim.cjs"(exports, module) {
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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/bgm_trattoria.mp3",
    dough: "assets/audio/sfx_dough_slap.wav",
    cut: "assets/audio/sfx_cut_slice.wav",
    fairPass: "assets/audio/sfx_fair_pass.wav",
    fairFail: "assets/audio/sfx_fair_fail.wav",
    pick: "assets/audio/sfx_slice_pick.wav",
    drop: "assets/audio/sfx_plate_drop.wav",
    bell: "assets/audio/sfx_bell_ding.wav",
    stamp: "assets/audio/sfx_stamp_slam.wav",
    click: "assets/audio/sfx_ui_click.wav",
    cleanup: "assets/audio/sfx_cleanup.wav"
  };
  var KitchenAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.8,
        muteStorageKey: "pizza_fraction_kitchen_mute",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(AUDIO_TRACKS);
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var kitchenAudio = new KitchenAudio();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 5121042);
      bg.setOrigin(0.5);
      const label = this.add.text(width / 2, height / 2, "Heating the Stone Oven...", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "32px",
        color: "#fff3d6"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        label.setText(`Heating the Stone Oven... ${Math.round(val * 100)}%`);
      });
      this.load.image("trattoria_counter", "assets/backgrounds/trattoria_counter.png");
      this.load.image("pizza_margherita_round", "assets/sprites/pizza_margherita_round.png");
      this.load.image("pizza_pepperoni_round", "assets/sprites/pizza_pepperoni_round.png");
      this.load.image("pizza_veggie_rect", "assets/sprites/pizza_veggie_rect.png");
      this.load.image("pizza_pepperoni_rect", "assets/sprites/pizza_pepperoni_rect.png");
      this.load.image("wooden_peel", "assets/sprites/wooden_peel.png");
      this.load.image("serving_plate", "assets/sprites/serving_plate.png");
      this.load.image("service_bell", "assets/sprites/service_bell.png");
      this.load.image("stone_oven_top", "assets/sprites/stone_oven_top.png");
      this.load.image("chef_pizzaiolo", "assets/sprites/chef_pizzaiolo.png");
      this.load.spritesheet("critic_portraits", "assets/sprites/critic_portraits_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    async create() {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
      void kitchenAudio.preload();
      this.scene.start("KitchenScene");
    }
  };

  // src/scenes/KitchenScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/fractionMath.ts
  var TWO_PI = Math.PI * 2;
  function normalizeAngle(rad) {
    let a = rad % TWO_PI;
    if (a < 0) a += TWO_PI;
    return a;
  }
  function snapRadialAngle(rad) {
    const norm = normalizeAngle(rad);
    const step15 = Math.PI / 12;
    const nearest15 = Math.round(norm / step15) * step15;
    if (Math.abs(norm - nearest15) < Math.PI / 36) {
      return normalizeAngle(nearest15);
    }
    const step5 = Math.PI / 36;
    return normalizeAngle(Math.round(norm / step5) * step5);
  }
  var RECT_SNAP_TICKS = [
    1 / 8,
    1 / 6,
    1 / 4,
    1 / 3,
    3 / 8,
    1 / 2,
    5 / 8,
    2 / 3,
    3 / 4,
    5 / 6,
    7 / 8
  ];
  function snapRectCoord(t) {
    const clamped = Math.max(0.06, Math.min(0.94, t));
    let best = clamped;
    let bestDist = 0.026;
    for (const tick of RECT_SNAP_TICKS) {
      const d = Math.abs(clamped - tick);
      if (d < bestDist) {
        bestDist = d;
        best = tick;
      }
    }
    return best;
  }
  function buildRoundSlices(spokeAngles) {
    if (spokeAngles.length < 2) return [];
    const sorted = [...spokeAngles].map(normalizeAngle).sort((a, b) => a - b);
    const slices = [];
    for (let i = 0; i < sorted.length; i++) {
      const startAngle = sorted[i];
      const nextAngle = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + TWO_PI;
      const span = nextAngle - startAngle;
      slices.push({
        index: i,
        startAngle,
        endAngle: nextAngle,
        span,
        areaRatio: span / TWO_PI,
        midAngle: startAngle + span * 0.5
      });
    }
    return slices;
  }
  function buildRectSlices(vCuts, hCuts) {
    const xs = [0, ...vCuts.filter((v) => v > 0.02 && v < 0.98).sort((a, b) => a - b), 1];
    const ys = [0, ...hCuts.filter((h) => h > 0.02 && h < 0.98).sort((a, b) => a - b), 1];
    if (xs.length - 1 === 1 && ys.length - 1 === 1) return [];
    const slices = [];
    let idx = 0;
    for (let r = 0; r < ys.length - 1; r++) {
      for (let c = 0; c < xs.length - 1; c++) {
        const x0 = xs[c];
        const x1 = xs[c + 1];
        const y0 = ys[r];
        const y1 = ys[r + 1];
        slices.push({
          index: idx++,
          x0,
          y0,
          x1,
          y1,
          areaRatio: (x1 - x0) * (y1 - y0)
        });
      }
    }
    return slices;
  }
  function evaluateFairness(areas, targetDenominator) {
    const sliceCount = areas.length;
    if (sliceCount < 2) {
      return {
        sliceCount,
        areas,
        minArea: 1,
        maxArea: 1,
        isEqualArea: false,
        isPristine: false,
        matchesDenominator: false,
        unequalIndices: [],
        message: "Place cuts to partition the pizza!"
      };
    }
    const idealArea = 1 / sliceCount;
    let minArea = Infinity;
    let maxArea = -Infinity;
    let maxRelDev = 0;
    const unequalIndices = [];
    for (let i = 0; i < areas.length; i++) {
      const a = areas[i];
      if (a < minArea) minArea = a;
      if (a > maxArea) maxArea = a;
      const relDev = Math.abs(a - idealArea) / idealArea;
      if (relDev > maxRelDev) maxRelDev = relDev;
      if (relDev > 0.085) {
        unequalIndices.push(i);
      }
    }
    const isEqualArea = maxRelDev <= 0.085 && maxArea / Math.max(minArea, 1e-4) <= 1.18;
    const isPristine = isEqualArea && maxRelDev <= 0.03;
    const matchesDenominator = sliceCount === targetDenominator;
    let message = "";
    if (!isEqualArea) {
      message = `Unequal areas! Slices must all be the same size.`;
    } else if (!matchesDenominator) {
      message = `Equal 1/${sliceCount} slices \u2014 order needs 1/${targetDenominator}!`;
    } else if (isPristine) {
      message = `Pristine 1/${targetDenominator} slices! Move to serving plate.`;
    } else {
      message = `Fair 1/${targetDenominator} slices! Move to serving plate.`;
    }
    return {
      sliceCount,
      areas,
      minArea,
      maxArea,
      isEqualArea,
      isPristine,
      matchesDenominator,
      unequalIndices,
      message
    };
  }
  function getIdealRoundSpokes(denominator) {
    const spokes = [];
    const start = -Math.PI / 2;
    for (let i = 0; i < denominator; i++) {
      spokes.push(normalizeAngle(start + i * TWO_PI / denominator));
    }
    return spokes;
  }
  function getIdealRectCuts(denominator) {
    if (denominator === 2) return { vCuts: [0.5], hCuts: [] };
    if (denominator === 3) return { vCuts: [1 / 3, 2 / 3], hCuts: [] };
    if (denominator === 4) return { vCuts: [0.5], hCuts: [0.5] };
    if (denominator === 6) return { vCuts: [1 / 3, 2 / 3], hCuts: [0.5] };
    if (denominator === 8) return { vCuts: [0.25, 0.5, 0.75], hCuts: [0.5] };
    const vCuts = [];
    for (let i = 1; i < denominator; i++) vCuts.push(i / denominator);
    return { vCuts, hCuts: [] };
  }

  // src/orders.ts
  var SHIFT_ORDERS = [
    {
      id: 1,
      title: "Margherita Classica",
      shape: "round",
      texture: "pizza_margherita_round",
      numerator: 1,
      denominator: 2,
      hint: "Place 2 opposite radial cuts to make halves (1/2)."
    },
    {
      id: 2,
      title: "Pepperoni Tradizionale",
      shape: "round",
      texture: "pizza_pepperoni_round",
      numerator: 3,
      denominator: 4,
      hint: "Place 4 equal radial cuts to make fourths (1/4)."
    },
    {
      id: 3,
      title: "Sicilian Ortolana",
      shape: "rect",
      texture: "pizza_veggie_rect",
      numerator: 2,
      denominator: 3,
      hint: "Place 2 evenly spaced cuts to make thirds (1/3)."
    },
    {
      id: 4,
      title: "Margherita Tre Parti",
      shape: "round",
      texture: "pizza_margherita_round",
      numerator: 2,
      denominator: 3,
      hint: "Place 3 evenly spaced spokes (120\xB0 apart) for thirds!"
    },
    {
      id: 5,
      title: "Sicilian Pepperoni",
      shape: "rect",
      texture: "pizza_pepperoni_rect",
      numerator: 3,
      denominator: 4,
      hint: "Make 4 equal strips or a 2\xD72 grid for fourths (1/4)."
    },
    {
      id: 6,
      title: "Pepperoni Sesta",
      shape: "round",
      texture: "pizza_pepperoni_round",
      numerator: 5,
      denominator: 6,
      hint: "Place 6 equal spokes (60\xB0 apart) for sixths (1/6)."
    },
    {
      id: 7,
      title: "Sicilian Ortolana",
      shape: "rect",
      texture: "pizza_veggie_rect",
      numerator: 5,
      denominator: 6,
      hint: "Make a 3\xD72 grid or 6 equal strips for sixths (1/6)."
    },
    {
      id: 8,
      title: "Margherita Gran Finale",
      shape: "round",
      texture: "pizza_margherita_round",
      numerator: 7,
      denominator: 8,
      hint: "Place 8 equal spokes (45\xB0 apart) for eighths (1/8)!"
    }
  ];
  var CRITIC_QUIPS = {
    waiting: [
      "Make every slice identical!",
      "My monocle spots uneven cuts!",
      "Precision is true artistry.",
      "Equal shares only, chef!"
    ],
    delighted: [
      "Bellissimo! Magnifico!",
      "Perfetto! Exact unit fractions!",
      "Exquisite symmetry, bravissimo!",
      "A culinary masterpiece!"
    ],
    unequal: [
      "Preposterous! Unequal slices!",
      "One slice is bigger! Unacceptable!",
      "My fairness sensor says NO!",
      "Re-cut! Every share must match!"
    ],
    wrongDenom: [
      "Equal slices, wrong unit fraction!",
      "Check the bottom number on the ticket!"
    ],
    wrongCount: [
      "Count the slices on my plate!",
      "Check the top number on the ticket!"
    ],
    cleanup: [
      "Flour everywhere! Clean up, pronto!",
      "Rush-hour mess! Clear the board!"
    ]
  };

  // src/sliceRenderer.ts
  function createRoundSliceTexture(scene, sourceKey, slice, displayDiameter, uniqueId) {
    const texKey = `slice_round_${uniqueId}_${slice.index}`;
    if (scene.textures.exists(texKey)) {
      scene.textures.remove(texKey);
    }
    const size = Math.max(64, Math.ceil(displayDiameter) + 12);
    const cx = size / 2;
    const cy = size / 2;
    const r = displayDiameter / 2;
    const canvasTex = scene.textures.createCanvas(texKey, size, size);
    if (!canvasTex) {
      return { key: sourceKey, offsetX: 0, offsetY: 0, width: size, height: size };
    }
    const ctx = canvasTex.getContext();
    const srcImg = scene.textures.get(sourceKey).getSourceImage();
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r + 2, slice.startAngle, slice.endAngle);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(srcImg, cx - r, cy - r, displayDiameter, displayDiameter);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, slice.startAngle, slice.endAngle);
    ctx.closePath();
    ctx.strokeStyle = "#5c2d13";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(slice.startAngle) * r, cy + Math.sin(slice.startAngle) * r);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(slice.endAngle) * r, cy + Math.sin(slice.endAngle) * r);
    ctx.strokeStyle = "rgba(255, 232, 175, 0.72)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
    canvasTex.refresh();
    return {
      key: texKey,
      offsetX: Math.cos(slice.midAngle) * (r * 0.52),
      offsetY: Math.sin(slice.midAngle) * (r * 0.52),
      width: size,
      height: size
    };
  }
  function createRectSliceTexture(scene, sourceKey, slice, displayW, displayH, uniqueId) {
    const texKey = `slice_rect_${uniqueId}_${slice.index}`;
    if (scene.textures.exists(texKey)) {
      scene.textures.remove(texKey);
    }
    const srcImg = scene.textures.get(sourceKey).getSourceImage();
    const srcW = srcImg.width || 512;
    const srcH = srcImg.height || 512;
    const trimY0 = sourceKey === "pizza_veggie_rect" ? 96 : 82;
    const trimH = sourceKey === "pizza_veggie_rect" ? 320 : 348;
    const pad = 6;
    const sliceW = Math.max(20, Math.round((slice.x1 - slice.x0) * displayW));
    const sliceH = Math.max(20, Math.round((slice.y1 - slice.y0) * displayH));
    const cw = sliceW + pad * 2;
    const ch = sliceH + pad * 2;
    const canvasTex = scene.textures.createCanvas(texKey, cw, ch);
    if (!canvasTex) {
      return { key: sourceKey, offsetX: 0, offsetY: 0, width: cw, height: ch };
    }
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, cw, ch);
    const sx = slice.x0 * srcW;
    const sy = trimY0 + slice.y0 * trimH;
    const sw = (slice.x1 - slice.x0) * srcW;
    const sh = (slice.y1 - slice.y0) * trimH;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, sliceW, sliceH, 5);
    ctx.clip();
    ctx.drawImage(srcImg, sx, sy, sw, sh, pad, pad, sliceW, sliceH);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, sliceW, sliceH, 5);
    ctx.strokeStyle = "#5c2d13";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    canvasTex.refresh();
    const cxNorm = (slice.x0 + slice.x1) * 0.5 - 0.5;
    const cyNorm = (slice.y0 + slice.y1) * 0.5 - 0.5;
    return {
      key: texKey,
      offsetX: cxNorm * displayW,
      offsetY: cyNorm * displayH,
      width: cw,
      height: ch
    };
  }

  // src/scenes/KitchenScene.ts
  var KitchenScene = class extends import_phaser2.default.Scene {
    // Core state
    screen = "title";
    phase = "cutting";
    orderIndex = 0;
    score = 0;
    patience = 100;
    maxPatience = 100;
    streak = 0;
    pristineCount = 0;
    mistakesOnOrder = 0;
    consecutiveMistakes = 0;
    cleanupTimer = 0;
    cleanupDuration = 2.3;
    elapsedTime = 0;
    sliceGenCounter = 0;
    // Cutting state
    spokeAngles = [];
    vCuts = [];
    hCuts = [];
    cutHistory = [];
    rectCutMode = "vertical";
    pointerHoveringPan = false;
    hoverAngle = 0;
    hoverNormX = 0.5;
    hoverNormY = 0.5;
    lastEvaluation = null;
    failHighlightTimer = 0;
    failSliceIndices = [];
    // Serving state
    slices = [];
    activeDragSlice = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // Layout cache
    m;
    // Background & static props
    counterTile;
    vignetteGfx;
    stoneOven;
    emberParticles = [];
    emberGfx;
    // Top HUD
    hudBarGfx;
    orderProgressText;
    scoreText;
    streakText;
    criticMedallionGfx;
    criticPortrait;
    patienceBarGfx;
    patienceLabelText;
    criticSpeechBg;
    criticSpeechText;
    muteBtn;
    // Left Order Ticket
    ticketContainer;
    ticketGfx;
    ticketTitleText;
    ticketPanBadge;
    ticketNumText;
    ticketDenText;
    ticketSubText;
    stampContainer;
    stampGfx;
    stampText;
    // Center Cutting Station
    stepBannerGfx;
    stepBannerText;
    peelSprite;
    rectTrayGfx;
    pizzaSprite;
    panGuideGfx;
    cutOverlayGfx;
    sensorSweepGfx;
    sensorPillGfx;
    sensorPillText;
    panHitZone;
    // Cutting Action Buttons
    orientBtn;
    undoBtn;
    clearBtn;
    checkBtn;
    // Right Serving Station
    plateCounterBg;
    plateCounterText;
    plateSprite;
    plateRingGfx;
    bellSprite;
    serveBtn;
    // Cleanup overlay
    cleanupContainer;
    cleanupGfx;
    cleanupText;
    cleanupBarGfx;
    // Title & End Modals
    titleContainer;
    titleBackdrop;
    titleCardGfx;
    titleChef;
    titleHeading;
    titleTagline;
    startBtn;
    endContainer;
    endBackdrop;
    endCardGfx;
    endTitleText;
    endStarsText;
    endStatsText;
    restartBtn;
    // Resize handler reference for clean unsubscribe
    onResizeBound;
    constructor() {
      super("KitchenScene");
    }
    init() {
      this.screen = "title";
      this.phase = "cutting";
      this.orderIndex = 0;
      this.score = 0;
      this.patience = this.maxPatience;
      this.streak = 0;
      this.pristineCount = 0;
      this.mistakesOnOrder = 0;
      this.consecutiveMistakes = 0;
      this.cleanupTimer = 0;
      this.elapsedTime = 0;
      this.spokeAngles = [];
      this.vCuts = [];
      this.hCuts = [];
      this.cutHistory = [];
      this.rectCutMode = "vertical";
      this.pointerHoveringPan = false;
      this.hoverAngle = 0;
      this.hoverNormX = 0.5;
      this.hoverNormY = 0.5;
      this.lastEvaluation = null;
      this.failHighlightTimer = 0;
      this.failSliceIndices = [];
      this.slices = [];
      this.activeDragSlice = null;
      this.emberParticles = [];
    }
    create() {
      this.computeMetrics(this.scale.width, this.scale.height);
      this.counterTile = this.add.tileSprite(0, 0, this.m.w, this.m.h, "trattoria_counter").setOrigin(0, 0);
      this.counterTile.setDepth(0);
      this.vignetteGfx = this.add.graphics().setDepth(1);
      this.stoneOven = this.add.image(0, 0, "stone_oven_top").setDepth(2).setAlpha(0.95);
      this.emberGfx = this.add.graphics().setDepth(3);
      this.hudBarGfx = this.add.graphics().setDepth(20);
      this.orderProgressText = this.add.text(0, 0, "ORDER 1/8", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "22px",
        color: "#fff4dc",
        stroke: "#3c190a",
        strokeThickness: 4
      }).setDepth(22).setOrigin(0, 0.5);
      this.scoreText = this.add.text(0, 0, "$0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "24px",
        color: "#ffd65c",
        stroke: "#3c190a",
        strokeThickness: 4
      }).setDepth(22).setOrigin(0, 0.5);
      this.streakText = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#ffdf8c",
        stroke: "#3c190a",
        strokeThickness: 3
      }).setDepth(22).setOrigin(0, 0.5);
      this.criticMedallionGfx = this.add.graphics().setDepth(21);
      this.criticPortrait = this.add.sprite(0, 0, "critic_portraits", 0).setDepth(22);
      this.criticPortrait.setOrigin(0.5, 0.68);
      this.patienceBarGfx = this.add.graphics().setDepth(21);
      this.patienceLabelText = this.add.text(0, 0, "CRITIC PATIENCE", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "14px",
        color: "#fff0d2",
        stroke: "#3c190a",
        strokeThickness: 3
      }).setDepth(22).setOrigin(0, 0.5);
      this.criticSpeechBg = this.add.graphics().setDepth(21);
      this.criticSpeechText = this.add.text(0, 0, CRITIC_QUIPS.waiting[0], {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#431d0b"
      }).setDepth(22).setOrigin(0.5, 0.5);
      this.muteBtn = this.createButton(0, 0, 92, 44, kitchenAudio.isMuted() ? "MUTED" : "SOUND", 7025176, 14195796, () => {
        kitchenAudio.unlockAndStartBgm();
        const muted = kitchenAudio.toggleMute();
        this.muteBtn.label.setText(muted ? "MUTED" : "SOUND");
        if (!muted) kitchenAudio.play("click");
      }, 23);
      this.ticketContainer = this.add.container(0, 0).setDepth(10);
      this.ticketGfx = this.add.graphics();
      this.ticketTitleText = this.add.text(0, 0, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#471e0c",
        align: "center",
        wordWrap: { width: 220 }
      }).setOrigin(0.5, 0);
      this.ticketPanBadge = this.add.text(0, 0, "ROUND PIE", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#ffffff",
        backgroundColor: "#b84220",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5);
      this.ticketNumText = this.add.text(0, 0, "1", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "52px",
        color: "#b82a18"
      }).setOrigin(0.5, 0.5);
      this.ticketDenText = this.add.text(0, 0, "2", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "52px",
        color: "#471e0c"
      }).setOrigin(0.5, 0.5);
      this.ticketSubText = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "15px",
        color: "#5a2b14",
        align: "center",
        wordWrap: { width: 210 }
      }).setOrigin(0.5, 0.5);
      this.stampContainer = this.add.container(0, 0).setVisible(false);
      this.stampGfx = this.add.graphics();
      this.stampText = this.add.text(0, 0, "PERFETTO!", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "22px",
        color: "#b51e16"
      }).setOrigin(0.5, 0.5);
      this.stampContainer.add([this.stampGfx, this.stampText]);
      this.ticketContainer.add([
        this.ticketGfx,
        this.ticketTitleText,
        this.ticketPanBadge,
        this.ticketNumText,
        this.ticketDenText,
        this.ticketSubText,
        this.stampContainer
      ]);
      this.stepBannerGfx = this.add.graphics().setDepth(12);
      this.stepBannerText = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "16px",
        color: "#fff6e0",
        align: "center"
      }).setDepth(13).setOrigin(0.5, 0.5);
      this.peelSprite = this.add.image(0, 0, "wooden_peel").setDepth(4).setOrigin(0.5, 0.42);
      this.rectTrayGfx = this.add.graphics().setDepth(4);
      this.pizzaSprite = this.add.image(0, 0, "pizza_margherita_round").setDepth(5).setOrigin(0.5, 0.5);
      this.panGuideGfx = this.add.graphics().setDepth(6);
      this.cutOverlayGfx = this.add.graphics().setDepth(8);
      this.sensorSweepGfx = this.add.graphics().setDepth(9);
      this.sensorPillGfx = this.add.graphics().setDepth(12);
      this.sensorPillText = this.add.text(0, 0, "Fairness Sensor: Ready", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#fff8e8"
      }).setDepth(13).setOrigin(0.5, 0.5);
      this.panHitZone = this.add.zone(0, 0, 300, 300).setInteractive({ cursor: "crosshair" }).setDepth(7);
      this.orientBtn = this.createButton(0, 0, 126, 44, "CUT: VERT |", 6043169, 15251051, () => {
        if (this.phase !== "cutting") return;
        kitchenAudio.play("click");
        this.rectCutMode = this.rectCutMode === "vertical" ? "horizontal" : "vertical";
        this.orientBtn.label.setText(this.rectCutMode === "vertical" ? "CUT: VERT |" : "CUT: HORIZ \u2014");
        this.redrawCutOverlays();
      }, 14);
      this.undoBtn = this.createButton(0, 0, 88, 44, "UNDO", 8141600, 15251051, () => {
        if (this.phase !== "cutting") return;
        this.undoLastCut();
      }, 14);
      this.clearBtn = this.createButton(0, 0, 92, 44, "CLEAR", 9055774, 15768440, () => {
        if (this.phase !== "cutting") return;
        this.clearAllCuts();
      }, 14);
      this.checkBtn = this.createButton(0, 0, 158, 46, "SLICE & CHECK", 2522182, 9168547, () => {
        if (this.phase !== "cutting") return;
        this.runFairnessCheck();
      }, 14);
      this.plateCounterBg = this.add.graphics().setDepth(12);
      this.plateCounterText = this.add.text(0, 0, "PLATE: 0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#fff6e0",
        stroke: "#3c190a",
        strokeThickness: 3
      }).setDepth(13).setOrigin(0.5, 0.5);
      this.plateSprite = this.add.image(0, 0, "serving_plate").setDepth(4).setOrigin(0.5, 0.5);
      this.plateRingGfx = this.add.graphics().setDepth(5);
      this.bellSprite = this.add.image(0, 0, "service_bell").setDepth(12).setInteractive({ useHandCursor: true });
      this.bellSprite.on("pointerdown", () => {
        if (this.screen === "playing" && this.phase === "serving") {
          this.ringBellAndServe();
        }
      });
      this.serveBtn = this.createButton(0, 0, 146, 46, "RING & SERVE", 13204246, 16770180, () => {
        if (this.screen === "playing" && this.phase === "serving") {
          this.ringBellAndServe();
        }
      }, 14);
      this.cleanupContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
      this.cleanupGfx = this.add.graphics();
      this.cleanupBarGfx = this.add.graphics();
      this.cleanupText = this.add.text(0, -18, "RUSH-HOUR CLEANUP!\nSweeping flour mess...", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "24px",
        color: "#fff5dd",
        align: "center",
        stroke: "#4e1d0d",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.cleanupContainer.add([this.cleanupGfx, this.cleanupBarGfx, this.cleanupText]);
      this.createTitleOverlay();
      this.createEndOverlay();
      this.bindInputs();
      this.loadOrder(0, false);
      this.applyLayout();
      this.onResizeBound = (gameSize) => {
        this.computeMetrics(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser2.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.destroySlices();
      });
      this.syncWindowHandle();
    }
    createTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(50);
      this.titleBackdrop = this.add.rectangle(0, 0, 1280, 720, 2494470, 0.62).setOrigin(0.5).setInteractive();
      this.titleCardGfx = this.add.graphics();
      this.titleChef = this.add.image(0, 0, "chef_pizzaiolo").setOrigin(0.5, 0.5);
      this.titleHeading = this.add.text(0, 0, "PIZZA FRACTION\nKITCHEN", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "48px",
        color: "#fff4d4",
        align: "center",
        stroke: "#5e1e0c",
        strokeThickness: 8,
        lineSpacing: 4
      }).setOrigin(0.5, 0.5);
      this.titleTagline = this.add.text(
        0,
        0,
        "Cut equal unit-fraction slices (1/2, 1/3, 1/4, 1/6, 1/8)\nand serve picky critics before patience runs out!",
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "17px",
          color: "#ffe8bf",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5, 0.5);
      this.startBtn = this.createButton(0, 0, 230, 58, "OPEN KITCHEN", 13580316, 16769149, () => {
        this.startNewGame();
      }, 52);
      this.titleContainer.add([
        this.titleBackdrop,
        this.titleCardGfx,
        this.titleChef,
        this.titleHeading,
        this.titleTagline,
        this.startBtn.container
      ]);
    }
    createEndOverlay() {
      this.endContainer = this.add.container(0, 0).setDepth(60).setVisible(false);
      this.endBackdrop = this.add.rectangle(0, 0, 1280, 720, 1968900, 0.72).setOrigin(0.5).setInteractive();
      this.endCardGfx = this.add.graphics();
      this.endTitleText = this.add.text(0, 0, "SHIFT COMPLETE!", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "42px",
        color: "#ffe07d",
        stroke: "#4f1b0a",
        strokeThickness: 7,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.endStarsText = this.add.text(0, 0, "\u2605\u2605\u2605", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "46px",
        color: "#ffd03b",
        stroke: "#5e2809",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      this.endStatsText = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "18px",
        color: "#fff2d8",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5);
      this.restartBtn = this.createButton(0, 0, 210, 54, "PLAY AGAIN", 2522182, 10088624, () => {
        this.startNewGame();
      }, 62);
      this.endContainer.add([
        this.endBackdrop,
        this.endCardGfx,
        this.endTitleText,
        this.endStarsText,
        this.endStatsText,
        this.restartBtn.container
      ]);
    }
    createButton(x, y, w, h, text, baseColor, borderColor, onClick, depth) {
      const container = this.add.container(x, y).setDepth(depth);
      const bg = this.add.graphics();
      const label = this.add.text(0, 0, text, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#fff9eb",
        stroke: "#2d1206",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      container.add([bg, label]);
      const btn = {
        container,
        bg,
        label,
        w,
        h,
        enabled: true,
        baseColor,
        borderColor
      };
      this.drawButton(btn, false);
      container.setSize(w, h);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerover", () => {
        if (btn.enabled) this.drawButton(btn, true);
      });
      container.on("pointerout", () => {
        this.drawButton(btn, false);
        container.setScale(1);
      });
      container.on("pointerdown", () => {
        if (!btn.enabled) return;
        container.setScale(0.95);
        onClick();
      });
      container.on("pointerup", () => {
        container.setScale(1);
      });
      return btn;
    }
    drawButton(btn, hovered) {
      const g = btn.bg;
      g.clear();
      const hw = btn.w / 2;
      const hh = btn.h / 2;
      const radius = 12;
      g.fillStyle(2100228, 0.5);
      g.fillRoundedRect(-hw, -hh + 4, btn.w, btn.h, radius);
      const fill = !btn.enabled ? 6048320 : hovered ? import_phaser2.default.Display.Color.IntegerToColor(btn.baseColor).brighten(16).color : btn.baseColor;
      g.fillStyle(fill, 1);
      g.fillRoundedRect(-hw, -hh, btn.w, btn.h, radius);
      if (btn.enabled) {
        g.fillStyle(16777215, 0.16);
        g.fillRoundedRect(-hw + 3, -hh + 2, btn.w - 6, btn.h * 0.42, radius - 2);
      }
      g.lineStyle(2.5, btn.enabled ? btn.borderColor : 8417383, 1);
      g.strokeRoundedRect(-hw, -hh, btn.w, btn.h, radius);
      btn.label.setAlpha(btn.enabled ? 1 : 0.6);
    }
    setButtonEnabled(btn, enabled) {
      btn.enabled = enabled;
      this.drawButton(btn, false);
    }
    bindInputs() {
      this.panHitZone.on("pointermove", (p) => {
        if (this.screen !== "playing" || this.phase !== "cutting") return;
        this.pointerHoveringPan = true;
        this.updateHoverCutCoords(p.x, p.y);
        this.redrawCutOverlays();
      });
      this.panHitZone.on("pointerout", () => {
        this.pointerHoveringPan = false;
        this.redrawCutOverlays();
      });
      this.panHitZone.on("pointerdown", (p) => {
        if (this.screen !== "playing" || this.phase !== "cutting") return;
        kitchenAudio.unlockAndStartBgm();
        this.pointerHoveringPan = true;
        this.updateHoverCutCoords(p.x, p.y);
        this.placeCutAtHover();
      });
      this.input.on("pointermove", (p) => {
        if (!this.activeDragSlice) return;
        const dist = import_phaser2.default.Math.Distance.Between(this.dragStartX, this.dragStartY, p.x, p.y);
        if (dist > 8) this.dragMoved = true;
        this.activeDragSlice.container.setPosition(p.x, p.y);
      });
      this.input.on("pointerup", (p) => {
        if (!this.activeDragSlice) return;
        const slice = this.activeDragSlice;
        this.activeDragSlice = null;
        slice.container.setScale(1);
        slice.container.setDepth(11);
        const distToPlate = import_phaser2.default.Math.Distance.Between(p.x, p.y, this.m.plateX, this.m.plateY);
        const droppedOnPlate = distToPlate <= this.m.plateRadius * 1.18;
        if (!this.dragMoved) {
          if (slice.onPlate) {
            this.returnSliceToPan(slice);
          } else {
            this.placeSliceOnPlate(slice);
          }
        } else if (droppedOnPlate) {
          this.placeSliceOnPlate(slice);
        } else {
          this.returnSliceToPan(slice);
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.screen === "title" || this.screen === "gameover" || this.screen === "victory") {
          this.startNewGame();
        } else if (this.phase === "cutting") {
          this.runFairnessCheck();
        } else if (this.phase === "serving") {
          this.ringBellAndServe();
        }
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "title") {
          this.startNewGame();
        } else if (this.phase === "cutting") {
          this.runFairnessCheck();
        } else if (this.phase === "serving") {
          this.ringBellAndServe();
        }
      });
      this.input.keyboard?.on("keydown-Z", () => {
        if (this.screen === "playing" && this.phase === "cutting") {
          this.undoLastCut();
        }
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screen === "playing" && this.phase === "cutting") {
          if (this.getCurrentOrder().shape === "rect") {
            this.rectCutMode = this.rectCutMode === "vertical" ? "horizontal" : "vertical";
            this.orientBtn.label.setText(this.rectCutMode === "vertical" ? "CUT: VERT |" : "CUT: HORIZ \u2014");
            kitchenAudio.play("click");
            this.redrawCutOverlays();
          }
        }
      });
    }
    getCurrentOrder() {
      return SHIFT_ORDERS[Math.min(this.orderIndex, SHIFT_ORDERS.length - 1)];
    }
    startNewGame() {
      kitchenAudio.unlockAndStartBgm();
      kitchenAudio.play("dough");
      this.screen = "playing";
      this.orderIndex = 0;
      this.score = 0;
      this.patience = this.maxPatience;
      this.streak = 0;
      this.pristineCount = 0;
      this.mistakesOnOrder = 0;
      this.consecutiveMistakes = 0;
      this.cleanupTimer = 0;
      this.titleContainer.setVisible(false);
      this.endContainer.setVisible(false);
      this.cleanupContainer.setVisible(false);
      this.loadOrder(0, true);
      this.updateHudText();
      this.syncWindowHandle();
    }
    loadOrder(idx, playAudio) {
      this.orderIndex = idx;
      this.phase = "cutting";
      this.mistakesOnOrder = 0;
      this.spokeAngles = [];
      this.vCuts = [];
      this.hCuts = [];
      this.cutHistory = [];
      this.rectCutMode = "vertical";
      this.orientBtn.label.setText("CUT: VERT |");
      this.lastEvaluation = null;
      this.failHighlightTimer = 0;
      this.failSliceIndices = [];
      this.stampContainer.setVisible(false);
      this.destroySlices();
      const order = this.getCurrentOrder();
      this.pizzaSprite.setTexture(order.texture).setVisible(true).setAlpha(1);
      this.ticketTitleText.setText(order.title);
      this.ticketPanBadge.setText(order.shape === "round" ? "ROUND PIE" : "RECTANGULAR PAN");
      this.ticketNumText.setText(String(order.numerator));
      this.ticketDenText.setText(String(order.denominator));
      this.ticketSubText.setText(
        `Serve ${order.numerator} ${order.numerator === 1 ? "slice" : "slices"} of 1/${order.denominator}`
      );
      this.setCriticReaction(0, CRITIC_QUIPS.waiting[idx % CRITIC_QUIPS.waiting.length]);
      this.redrawStepBanner(
        order.shape === "round" ? `STEP 1: Tap pizza to place ${order.denominator} equal radial cuts (1/${order.denominator})` : `STEP 1: Place cuts to split into ${order.denominator} equal slices (1/${order.denominator})`
      );
      if (playAudio) {
        kitchenAudio.play("dough");
        this.pizzaSprite.setScale(0.2);
        this.tweens.add({
          targets: this.pizzaSprite,
          scaleX: this.getPizzaScaleX(),
          scaleY: this.getPizzaScaleY(),
          duration: 280,
          ease: "Back.easeOut"
        });
      }
      this.applyLayout();
      this.updateCuttingButtons();
      this.updatePlateCounter();
      this.redrawCutOverlays();
      this.syncWindowHandle();
    }
    updateHoverCutCoords(px, py) {
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        const raw = Math.atan2(py - this.m.panY, px - this.m.panX);
        this.hoverAngle = snapRadialAngle(raw);
      } else {
        const left = this.m.panX - this.m.rectW / 2;
        const top = this.m.panY - this.m.rectH / 2;
        this.hoverNormX = snapRectCoord((px - left) / this.m.rectW);
        this.hoverNormY = snapRectCoord((py - top) / this.m.rectH);
      }
    }
    placeCutAtHover() {
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        const ang = normalizeAngle(this.hoverAngle);
        for (const existing of this.spokeAngles) {
          const diff = Math.abs(Math.atan2(Math.sin(ang - existing), Math.cos(ang - existing)));
          if (diff < 0.11) return;
        }
        if (this.spokeAngles.length >= 12) return;
        this.spokeAngles.push(ang);
        this.cutHistory.push({ type: "spoke" });
        kitchenAudio.play("cut", { jitter: 0.08 });
      } else {
        if (this.rectCutMode === "vertical") {
          const x = this.hoverNormX;
          if (this.vCuts.some((v) => Math.abs(v - x) < 0.045)) return;
          if (this.vCuts.length >= 7) return;
          this.vCuts.push(x);
          this.cutHistory.push({ type: "v" });
          kitchenAudio.play("cut", { jitter: 0.08 });
        } else {
          const y = this.hoverNormY;
          if (this.hCuts.some((h) => Math.abs(h - y) < 0.045)) return;
          if (this.hCuts.length >= 5) return;
          this.hCuts.push(y);
          this.cutHistory.push({ type: "h" });
          kitchenAudio.play("cut", { jitter: 0.08 });
        }
      }
      this.failHighlightTimer = 0;
      this.failSliceIndices = [];
      this.updateLiveSensorPreview();
      this.updateCuttingButtons();
      this.redrawCutOverlays();
      this.syncWindowHandle();
    }
    undoLastCut() {
      const last = this.cutHistory.pop();
      if (!last) return;
      if (last.type === "spoke") this.spokeAngles.pop();
      else if (last.type === "v") this.vCuts.pop();
      else if (last.type === "h") this.hCuts.pop();
      kitchenAudio.play("click");
      this.failHighlightTimer = 0;
      this.failSliceIndices = [];
      this.updateLiveSensorPreview();
      this.updateCuttingButtons();
      this.redrawCutOverlays();
      this.syncWindowHandle();
    }
    clearAllCuts() {
      if (this.cutHistory.length === 0) return;
      this.spokeAngles = [];
      this.vCuts = [];
      this.hCuts = [];
      this.cutHistory = [];
      this.failHighlightTimer = 0;
      this.failSliceIndices = [];
      kitchenAudio.play("click");
      this.updateLiveSensorPreview();
      this.updateCuttingButtons();
      this.redrawCutOverlays();
      this.syncWindowHandle();
    }
    evaluateCurrentCuts() {
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        const slices = buildRoundSlices(this.spokeAngles);
        return evaluateFairness(
          slices.map((s) => s.areaRatio),
          order.denominator
        );
      } else {
        const slices = buildRectSlices(this.vCuts, this.hCuts);
        return evaluateFairness(
          slices.map((s) => s.areaRatio),
          order.denominator
        );
      }
    }
    updateLiveSensorPreview() {
      const evalRes = this.evaluateCurrentCuts();
      this.lastEvaluation = evalRes;
      let color = 6043424;
      let text = "Fairness Sensor: Place cuts";
      if (evalRes.sliceCount >= 2) {
        if (evalRes.isEqualArea && evalRes.matchesDenominator) {
          color = 2059837;
          text = `Sensor: ${evalRes.sliceCount} Equal 1/${evalRes.sliceCount} Slices!`;
        } else if (evalRes.isEqualArea) {
          color = 9067284;
          text = `Sensor: ${evalRes.sliceCount} Equal Slices (Need ${this.getCurrentOrder().denominator})`;
        } else {
          color = 9380376;
          text = `Sensor: ${evalRes.sliceCount} Slices \u2014 Unequal Areas!`;
        }
      }
      this.drawSensorPill(color, text);
    }
    drawSensorPill(fillColor, text) {
      this.sensorPillText.setText(text);
      const pw = Math.max(240 * this.m.s, this.sensorPillText.width + 28);
      const ph = 30 * this.m.s;
      const x = this.m.panX;
      const y = this.m.panY + (this.getCurrentOrder().shape === "round" ? this.m.panRadius : this.m.rectH / 2) + 26 * this.m.s;
      this.sensorPillText.setPosition(x, y);
      this.sensorPillGfx.clear();
      this.sensorPillGfx.fillStyle(fillColor, 0.94);
      this.sensorPillGfx.fillRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
      this.sensorPillGfx.lineStyle(2, 16769702, 0.85);
      this.sensorPillGfx.strokeRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
    }
    runFairnessCheck() {
      const order = this.getCurrentOrder();
      const evalRes = this.evaluateCurrentCuts();
      this.lastEvaluation = evalRes;
      if (evalRes.sliceCount < 2) {
        this.drawSensorPill(9067284, "Place at least 2 slices first!");
        kitchenAudio.play("click");
        return;
      }
      this.playSensorSweep(evalRes.isEqualArea && evalRes.matchesDenominator);
      if (!evalRes.isEqualArea) {
        kitchenAudio.play("fairFail");
        this.mistakesOnOrder++;
        this.consecutiveMistakes++;
        this.streak = 0;
        this.patience = Math.max(0, this.patience - 16);
        this.failHighlightTimer = 1.6;
        this.failSliceIndices = evalRes.unequalIndices.length > 0 ? evalRes.unequalIndices : Array.from({ length: evalRes.sliceCount }, (_, i) => i);
        this.drawSensorPill(10886420, evalRes.message);
        this.setCriticReaction(
          this.patience < 35 ? 3 : 2,
          CRITIC_QUIPS.unequal[this.mistakesOnOrder % CRITIC_QUIPS.unequal.length]
        );
        this.cameras.main.shake(180, 6e-3);
        this.updateHudText();
        this.redrawCutOverlays();
        if (this.patience <= 0) {
          this.triggerGameOver();
          return;
        }
        if (this.consecutiveMistakes >= 2) {
          this.triggerCleanupDelay();
        }
        this.syncWindowHandle();
        return;
      }
      if (!evalRes.matchesDenominator) {
        kitchenAudio.play("fairFail");
        this.mistakesOnOrder++;
        this.patience = Math.max(0, this.patience - 8);
        this.drawSensorPill(10116111, evalRes.message);
        this.setCriticReaction(2, CRITIC_QUIPS.wrongDenom[this.mistakesOnOrder % CRITIC_QUIPS.wrongDenom.length]);
        this.updateHudText();
        if (this.patience <= 0) {
          this.triggerGameOver();
        }
        this.syncWindowHandle();
        return;
      }
      kitchenAudio.play("fairPass");
      this.consecutiveMistakes = 0;
      this.phase = "serving";
      this.drawSensorPill(2062911, evalRes.message);
      this.setCriticReaction(1, `Bellissimo! Now serve ${order.numerator}/${order.denominator}!`);
      this.redrawStepBanner(
        `STEP 2: Drag or tap ${order.numerator} ${order.numerator === 1 ? "slice" : "slices"} (1/${order.denominator}) to plate, then Serve!`
      );
      this.spawnInteractiveSlices();
      this.updateCuttingButtons();
      this.updatePlateCounter();
      this.syncWindowHandle();
    }
    playSensorSweep(passed) {
      const color = passed ? 5439368 : 16728632;
      const obj = { t: 0 };
      this.tweens.add({
        targets: obj,
        t: 1,
        duration: 360,
        ease: "Cubic.easeOut",
        onUpdate: () => {
          this.sensorSweepGfx.clear();
          const alpha = (1 - obj.t) * 0.75;
          const r = (this.m.panRadius + 16) * (0.4 + 0.75 * obj.t);
          this.sensorSweepGfx.lineStyle(6 * (1 - obj.t * 0.5), color, alpha);
          this.sensorSweepGfx.strokeCircle(this.m.panX, this.m.panY, r);
        },
        onComplete: () => {
          this.sensorSweepGfx.clear();
        }
      });
    }
    triggerCleanupDelay() {
      this.phase = "cleanup";
      this.cleanupTimer = this.cleanupDuration;
      this.consecutiveMistakes = 0;
      kitchenAudio.play("cleanup");
      this.setCriticReaction(3, CRITIC_QUIPS.cleanup[Math.floor(Math.random() * CRITIC_QUIPS.cleanup.length)]);
      this.cleanupContainer.setVisible(true);
      this.updateCuttingButtons();
      this.syncWindowHandle();
    }
    spawnInteractiveSlices() {
      this.destroySlices();
      const order = this.getCurrentOrder();
      const uid = String(++this.sliceGenCounter);
      this.pizzaSprite.setVisible(false);
      this.cutOverlayGfx.clear();
      if (order.shape === "round") {
        const geos = buildRoundSlices(this.spokeAngles);
        const dia = this.m.panRadius * 2;
        for (const geo of geos) {
          const res = createRoundSliceTexture(this, order.texture, geo, dia, uid);
          const sep = 5 * this.m.s;
          const hx = this.m.panX + Math.cos(geo.midAngle) * sep;
          const hy = this.m.panY + Math.sin(geo.midAngle) * sep;
          const badgeLocalX = res.offsetX;
          const badgeLocalY = res.offsetY;
          this.createSliceEntity(geo.index, res.key, hx, hy, badgeLocalX, badgeLocalY, order.denominator, geo.span);
        }
      } else {
        const geos = buildRectSlices(this.vCuts, this.hCuts);
        for (const geo of geos) {
          const res = createRectSliceTexture(this, order.texture, geo, this.m.rectW, this.m.rectH, uid);
          const hx = this.m.panX + res.offsetX * 1.04;
          const hy = this.m.panY + res.offsetY * 1.04;
          this.createSliceEntity(geo.index, res.key, hx, hy, 0, 0, order.denominator, 0);
        }
      }
    }
    createSliceEntity(index, texKey, homeX, homeY, badgeX, badgeY, denominator, _span) {
      const container = this.add.container(homeX, homeY).setDepth(11);
      const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5);
      const badgeBg = this.add.graphics();
      const br = Math.max(16, 20 * this.m.s);
      badgeBg.fillStyle(16775140, 0.95);
      badgeBg.fillCircle(badgeX, badgeY, br);
      badgeBg.lineStyle(2.5, 7547920, 1);
      badgeBg.strokeCircle(badgeX, badgeY, br);
      const badgeText = this.add.text(badgeX, badgeY, `1/${denominator}`, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${Math.round(Math.max(13, 16 * this.m.s))}px`,
        color: "#6b1f0d"
      }).setOrigin(0.5, 0.5);
      container.add([sprite, badgeBg, badgeText]);
      const hitR = Math.max(28, 42 * this.m.s);
      const hitCircle = new import_phaser2.default.Geom.Circle(badgeX, badgeY, hitR);
      container.setInteractive(hitCircle, import_phaser2.default.Geom.Circle.Contains);
      if (container.input) {
        container.input.cursor = "grab";
      }
      const sliceObj = {
        index,
        container,
        sprite,
        badgeBg,
        badgeText,
        texKey,
        homeX,
        homeY,
        onPlate: false,
        plateSlot: -1
      };
      container.on("pointerdown", (p) => {
        if (this.screen !== "playing" || this.phase !== "serving") return;
        kitchenAudio.unlockAndStartBgm();
        kitchenAudio.play("pick", { jitter: 0.08 });
        this.activeDragSlice = sliceObj;
        this.dragStartX = p.x;
        this.dragStartY = p.y;
        this.dragMoved = false;
        container.setDepth(28);
        container.setScale(1.08);
      });
      this.slices.push(sliceObj);
    }
    placeSliceOnPlate(slice) {
      const order = this.getCurrentOrder();
      if (!slice.onPlate) {
        slice.onPlate = true;
        slice.plateSlot = this.getServedCount() - 1;
      }
      kitchenAudio.play("drop", { jitter: 0.06 });
      let targetX = this.m.plateX;
      let targetY = this.m.plateY;
      if (order.shape === "round") {
        const sep = 3 * this.m.s;
        const geos = buildRoundSlices(this.spokeAngles);
        const geo = geos[slice.index];
        const ang = geo ? geo.midAngle : 0;
        targetX = this.m.plateX + Math.cos(ang) * sep;
        targetY = this.m.plateY + Math.sin(ang) * sep;
      } else {
        const served = this.slices.filter((s) => s.onPlate);
        const cols = Math.min(3, Math.max(1, Math.ceil(Math.sqrt(served.length))));
        served.forEach((s, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const rows = Math.ceil(served.length / cols);
          const sx = this.m.plateX + (c - (cols - 1) / 2) * (this.m.plateRadius * 0.56);
          const sy = this.m.plateY + (r - (rows - 1) / 2) * (this.m.plateRadius * 0.52);
          this.tweens.add({
            targets: s.container,
            x: sx,
            y: sy,
            scaleX: 0.68,
            scaleY: 0.68,
            duration: 180,
            ease: "Back.easeOut"
          });
        });
        this.updatePlateCounter();
        this.syncWindowHandle();
        return;
      }
      const plateScale = this.m.plateRadius * 0.82 / Math.max(1, this.m.panRadius);
      this.tweens.add({
        targets: slice.container,
        x: targetX,
        y: targetY,
        scaleX: plateScale,
        scaleY: plateScale,
        duration: 180,
        ease: "Back.easeOut"
      });
      this.updatePlateCounter();
      this.syncWindowHandle();
    }
    returnSliceToPan(slice) {
      slice.onPlate = false;
      slice.plateSlot = -1;
      this.tweens.add({
        targets: slice.container,
        x: slice.homeX,
        y: slice.homeY,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: "Cubic.easeOut"
      });
      this.updatePlateCounter();
      this.syncWindowHandle();
    }
    getServedCount() {
      return this.slices.filter((s) => s.onPlate).length;
    }
    updatePlateCounter() {
      const order = this.getCurrentOrder();
      const count = this.getServedCount();
      const text = this.phase === "serving" ? `ON PLATE: ${count}/${order.denominator}` : `SERVING PLATE`;
      this.plateCounterText.setFontSize(`${Math.round(Math.max(13, 19 * this.m.s))}px`);
      this.plateCounterText.setText(text);
      const pw = Math.max(150 * this.m.s, this.plateCounterText.width + 26);
      const ph = 32 * this.m.s;
      const x = this.m.plateX;
      const y = this.m.plateY - this.m.plateRadius - 24 * this.m.s;
      this.plateCounterText.setPosition(x, y);
      const fillColor = this.phase === "serving" && count === order.numerator ? 2062911 : 5712404;
      this.plateCounterBg.clear();
      this.plateCounterBg.fillStyle(fillColor, 0.94);
      this.plateCounterBg.fillRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
      this.plateCounterBg.lineStyle(2, 16769180, 0.9);
      this.plateCounterBg.strokeRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
      this.setButtonEnabled(this.serveBtn, this.phase === "serving" && count > 0);
    }
    ringBellAndServe() {
      const order = this.getCurrentOrder();
      const count = this.getServedCount();
      kitchenAudio.play("bell");
      this.tweens.add({
        targets: this.bellSprite,
        scaleY: this.bellSprite.scaleY * 0.84,
        duration: 70,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      if (count !== order.numerator) {
        kitchenAudio.play("fairFail");
        this.mistakesOnOrder++;
        this.consecutiveMistakes++;
        this.streak = 0;
        this.patience = Math.max(0, this.patience - 14);
        this.setCriticReaction(
          this.patience < 35 ? 3 : 2,
          `I ordered ${order.numerator}/${order.denominator}, not ${count}/${order.denominator}!`
        );
        this.cameras.main.shake(150, 5e-3);
        this.updateHudText();
        if (this.patience <= 0) {
          this.triggerGameOver();
          return;
        }
        this.syncWindowHandle();
        return;
      }
      this.phase = "transition";
      this.streak++;
      const isPristine = this.mistakesOnOrder === 0 && (this.lastEvaluation?.isPristine ?? false);
      const baseTip = 100;
      const pristineBonus = isPristine ? 50 : 0;
      const streakBonus = this.streak >= 2 ? 25 * (this.streak - 1) : 0;
      const totalEarned = baseTip + pristineBonus + streakBonus;
      this.score += totalEarned;
      if (isPristine) this.pristineCount++;
      this.patience = Math.min(this.maxPatience, this.patience + 12);
      this.setCriticReaction(
        1,
        `${CRITIC_QUIPS.delighted[this.orderIndex % CRITIC_QUIPS.delighted.length]} +$${totalEarned}`
      );
      this.slamGourmetStamp(isPristine ? "PERFETTO!" : "BELLISSIMO!");
      this.updateHudText();
      this.syncWindowHandle();
      this.time.delayedCall(1250, () => {
        if (this.screen !== "playing") return;
        if (this.orderIndex + 1 >= SHIFT_ORDERS.length) {
          this.triggerVictory();
        } else {
          this.loadOrder(this.orderIndex + 1, true);
        }
      });
    }
    slamGourmetStamp(label) {
      kitchenAudio.play("stamp");
      this.stampText.setText(label);
      const w = 142 * this.m.s;
      const h = 42 * this.m.s;
      this.stampGfx.clear();
      this.stampGfx.fillStyle(16774622, 0.88);
      this.stampGfx.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.stampGfx.lineStyle(4, 11869718, 0.94);
      this.stampGfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      this.stampGfx.lineStyle(1.5, 11869718, 0.72);
      this.stampGfx.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 5);
      this.stampContainer.setPosition(10 * this.m.s, this.m.ticketH * 0.36).setRotation(-0.14).setScale(2.1).setAlpha(0).setVisible(true);
      this.tweens.add({
        targets: this.stampContainer,
        scale: 1,
        alpha: 1,
        duration: 180,
        ease: "Back.easeOut"
      });
      this.cameras.main.shake(120, 4e-3);
    }
    triggerVictory() {
      this.screen = "victory";
      this.phase = "transition";
      kitchenAudio.play("fairPass");
      const stars = this.pristineCount >= 6 ? "\u2605\u2605\u2605" : this.pristineCount >= 3 ? "\u2605\u2605\u2606" : "\u2605\u2606\u2606";
      this.endTitleText.setText("SHIFT COMPLETE!");
      this.endStarsText.setText(stars);
      this.endStatsText.setText(
        `Total Tips Earned: $${this.score}
Orders Completed: ${SHIFT_ORDERS.length} / ${SHIFT_ORDERS.length}
Pristine Equal Cuts: ${this.pristineCount}`
      );
      this.endContainer.setVisible(true);
      this.syncWindowHandle();
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.phase = "transition";
      kitchenAudio.play("fairFail");
      this.endTitleText.setText("CRITIC WALKED OUT!");
      this.endStarsText.setText("\u2606\u2606\u2606");
      this.endStatsText.setText(
        `Total Tips Earned: $${this.score}
Orders Completed: ${this.orderIndex} / ${SHIFT_ORDERS.length}
Pristine Equal Cuts: ${this.pristineCount}`
      );
      this.endContainer.setVisible(true);
      this.syncWindowHandle();
    }
    setCriticReaction(frame, speech) {
      this.criticPortrait.setFrame(frame);
      this.criticSpeechText.setText(speech);
      this.drawCriticSpeechBubble();
    }
    drawCriticSpeechBubble() {
      const padX = 16 * this.m.s;
      const bw = Math.min(this.m.w * 0.42, Math.max(190 * this.m.s, this.criticSpeechText.width + padX * 2));
      const bh = 28 * this.m.s;
      const bx = this.m.w * 0.5;
      const by = this.m.topH + 17 * this.m.s;
      this.criticSpeechText.setPosition(bx, by);
      this.criticSpeechBg.clear();
      this.criticSpeechBg.fillStyle(16774622, 0.96);
      this.criticSpeechBg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 12);
      this.criticSpeechBg.lineStyle(2, 9126939, 0.9);
      this.criticSpeechBg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 12);
    }
    updateCuttingButtons() {
      const isCutting = this.phase === "cutting";
      const order = this.getCurrentOrder();
      const hasCuts = this.cutHistory.length > 0;
      const sliceCount = this.evaluateCurrentCuts().sliceCount;
      this.orientBtn.container.setVisible(isCutting && order.shape === "rect");
      this.undoBtn.container.setVisible(isCutting);
      this.clearBtn.container.setVisible(isCutting);
      this.checkBtn.container.setVisible(isCutting);
      this.setButtonEnabled(this.undoBtn, isCutting && hasCuts);
      this.setButtonEnabled(this.clearBtn, isCutting && hasCuts);
      this.setButtonEnabled(this.checkBtn, isCutting && sliceCount >= 2);
    }
    destroySlices() {
      for (const s of this.slices) {
        s.container.destroy();
        if (this.textures.exists(s.texKey)) {
          this.textures.remove(s.texKey);
        }
      }
      this.slices = [];
      this.activeDragSlice = null;
    }
    getPizzaScaleX() {
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        return this.m.panRadius * 2 / 503;
      }
      return this.m.rectW / 504;
    }
    getPizzaScaleY() {
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        return this.m.panRadius * 2 / 503;
      }
      const trimH = order.texture === "pizza_veggie_rect" ? 320 : 348;
      return this.m.rectH / trimH;
    }
    computeMetrics(w, h) {
      const s = Math.max(0.52, Math.min(1.18, Math.min(w / 1180, h / 660)));
      const topH = Math.round(64 * s);
      const workTop = topH + Math.round(38 * s);
      const workH = h - workTop;
      const centerY = workTop + workH * 0.49;
      const ticketW = Math.round(220 * s);
      const ticketH = Math.round(270 * s);
      const ticketX = Math.max(ticketW * 0.54 + 12, w * 0.13);
      const ticketY = workTop + ticketH * 0.5 + 18 * s;
      const panX = w * 0.49;
      const panY = centerY + 6 * s;
      const panRadius = Math.round(Math.min(148 * s, workH * 0.3, w * 0.145));
      const rectW = Math.round(Math.min(320 * s, w * 0.31));
      const rectH = Math.round(rectW * 0.66);
      const plateRadius = Math.round(Math.min(112 * s, workH * 0.22, w * 0.11));
      const plateX = Math.min(w - plateRadius - 18 * s, w * 0.84);
      const plateY = centerY - 28 * s;
      const bellX = plateX;
      const bellY = Math.min(h - 70 * s, plateY + plateRadius + 56 * s);
      this.m = {
        w,
        h,
        s,
        topH,
        ticketX,
        ticketY,
        ticketW,
        ticketH,
        panX,
        panY,
        panRadius,
        rectW,
        rectH,
        plateX,
        plateY,
        plateRadius,
        bellX,
        bellY
      };
    }
    redrawStepBanner(text) {
      if (text !== void 0) {
        this.stepBannerText.setText(text);
      }
      const m = this.m;
      const order = this.getCurrentOrder();
      this.stepBannerText.setFontSize(`${Math.round(Math.max(13, 15 * m.s))}px`);
      const bannerY = m.panY - (order.shape === "round" ? m.panRadius : m.rectH / 2) - 34 * m.s;
      this.stepBannerText.setPosition(m.panX, bannerY);
      const bw = Math.min(m.w * 0.56, Math.max(260 * m.s, this.stepBannerText.width + 36));
      const bh = 30 * m.s;
      this.stepBannerGfx.clear();
      this.stepBannerGfx.fillStyle(3807241, 0.9);
      this.stepBannerGfx.fillRoundedRect(m.panX - bw / 2, bannerY - bh / 2, bw, bh, 14);
      this.stepBannerGfx.lineStyle(2, 14193476, 0.88);
      this.stepBannerGfx.strokeRoundedRect(m.panX - bw / 2, bannerY - bh / 2, bw, bh, 14);
    }
    applyLayout() {
      const m = this.m;
      const order = this.getCurrentOrder();
      this.counterTile.setSize(m.w, m.h);
      this.counterTile.setTileScale(0.55 * m.s, 0.55 * m.s);
      this.vignetteGfx.clear();
      this.vignetteGfx.fillStyle(3807240, 0.24);
      this.vignetteGfx.fillRect(0, m.topH, m.w, m.h - m.topH);
      const ovenSize = 180 * m.s;
      this.stoneOven.setPosition(ovenSize * 0.46, m.h - ovenSize * 0.42);
      this.stoneOven.setDisplaySize(ovenSize, ovenSize);
      this.hudBarGfx.clear();
      this.hudBarGfx.fillStyle(4004107, 0.96);
      this.hudBarGfx.fillRect(0, 0, m.w, m.topH);
      this.hudBarGfx.lineStyle(3, 14193476, 0.95);
      this.hudBarGfx.lineBetween(0, m.topH, m.w, m.topH);
      const leftSafe = m.w < 920 ? 68 : 22;
      this.orderProgressText.setFontSize(`${Math.round(20 * m.s)}px`).setPosition(leftSafe, m.topH * 0.34);
      this.scoreText.setFontSize(`${Math.round(22 * m.s)}px`).setPosition(leftSafe, m.topH * 0.72);
      this.streakText.setFontSize(`${Math.round(14 * m.s)}px`).setPosition(leftSafe + 92 * m.s, m.topH * 0.72);
      const medR = 26 * m.s;
      const medX = m.w * 0.5 - 120 * m.s;
      const medY = m.topH * 0.5;
      this.criticMedallionGfx.clear();
      this.criticMedallionGfx.fillStyle(16771522, 1);
      this.criticMedallionGfx.fillCircle(medX, medY, medR);
      this.criticMedallionGfx.lineStyle(3, 14193476, 1);
      this.criticMedallionGfx.strokeCircle(medX, medY, medR);
      this.criticPortrait.setPosition(medX, medY + 4 * m.s);
      this.criticPortrait.setScale(medR * 2.65 / 512);
      this.patienceLabelText.setFontSize(`${Math.round(13 * m.s)}px`).setPosition(medX + medR + 12 * m.s, m.topH * 0.28);
      this.criticSpeechText.setFontSize(`${Math.round(Math.max(12, 14 * m.s))}px`);
      this.drawCriticSpeechBubble();
      this.redrawPatienceBar();
      this.muteBtn.container.setPosition(m.w - 58 * m.s - 10, m.topH * 0.5);
      this.muteBtn.container.setScale(Math.max(0.78, m.s));
      this.ticketContainer.setPosition(m.ticketX, m.ticketY);
      this.redrawTicketGraphic();
      this.ticketTitleText.setFontSize(`${Math.round(19 * m.s)}px`).setWordWrapWidth(m.ticketW - 22).setPosition(0, -m.ticketH * 0.41);
      this.ticketPanBadge.setFontSize(`${Math.round(12 * m.s)}px`).setPosition(0, -m.ticketH * 0.22);
      this.ticketNumText.setFontSize(`${Math.round(48 * m.s)}px`).setPosition(0, -m.ticketH * 0.03);
      this.ticketDenText.setFontSize(`${Math.round(48 * m.s)}px`).setPosition(0, m.ticketH * 0.19);
      this.ticketSubText.setFontSize(`${Math.round(14 * m.s)}px`).setWordWrapWidth(m.ticketW - 24).setPosition(0, m.ticketH * 0.38);
      this.redrawStepBanner();
      this.peelSprite.setVisible(order.shape === "round");
      this.peelSprite.setPosition(m.panX, m.panY);
      const peelDia = m.panRadius * 2.95;
      this.peelSprite.setDisplaySize(peelDia, peelDia);
      this.rectTrayGfx.clear();
      if (order.shape === "rect") {
        const tw = m.rectW + 26 * m.s;
        const th = m.rectH + 26 * m.s;
        this.rectTrayGfx.fillStyle(2888714, 0.45);
        this.rectTrayGfx.fillRoundedRect(m.panX - tw / 2 + 4, m.panY - th / 2 + 6, tw, th, 14);
        this.rectTrayGfx.fillStyle(4672082, 1);
        this.rectTrayGfx.fillRoundedRect(m.panX - tw / 2, m.panY - th / 2, tw, th, 14);
        this.rectTrayGfx.lineStyle(3, 9410211, 1);
        this.rectTrayGfx.strokeRoundedRect(m.panX - tw / 2, m.panY - th / 2, tw, th, 14);
      }
      this.pizzaSprite.setPosition(m.panX, m.panY);
      this.pizzaSprite.setScale(this.getPizzaScaleX(), this.getPizzaScaleY());
      if (order.shape === "round") {
        this.panHitZone.setPosition(m.panX, m.panY).setSize(m.panRadius * 2.15, m.panRadius * 2.15);
      } else {
        this.panHitZone.setPosition(m.panX, m.panY).setSize(m.rectW + 16, m.rectH + 16);
      }
      this.panHitZone.input?.hitArea?.setSize?.(this.panHitZone.width, this.panHitZone.height);
      const btnY = Math.min(m.h - 32 * m.s, m.panY + (order.shape === "round" ? m.panRadius : m.rectH / 2) + 72 * m.s);
      const btnScale = Math.max(0.76, m.s);
      if (order.shape === "rect") {
        this.orientBtn.container.setPosition(m.panX - 185 * btnScale, btnY).setScale(btnScale);
        this.undoBtn.container.setPosition(m.panX - 70 * btnScale, btnY).setScale(btnScale);
        this.clearBtn.container.setPosition(m.panX + 28 * btnScale, btnY).setScale(btnScale);
        this.checkBtn.container.setPosition(m.panX + 160 * btnScale, btnY).setScale(btnScale);
      } else {
        this.undoBtn.container.setPosition(m.panX - 134 * btnScale, btnY).setScale(btnScale);
        this.clearBtn.container.setPosition(m.panX - 36 * btnScale, btnY).setScale(btnScale);
        this.checkBtn.container.setPosition(m.panX + 98 * btnScale, btnY).setScale(btnScale);
      }
      this.plateSprite.setPosition(m.plateX, m.plateY);
      this.plateSprite.setDisplaySize(m.plateRadius * 2.1, m.plateRadius * 2.1);
      this.plateRingGfx.clear();
      this.plateRingGfx.lineStyle(2.5, 16770216, 0.5);
      this.plateRingGfx.strokeCircle(m.plateX, m.plateY, m.plateRadius * 0.92);
      this.bellSprite.setPosition(m.bellX, m.bellY - 12 * m.s);
      const bellSize = 72 * m.s;
      this.bellSprite.setDisplaySize(bellSize, bellSize);
      this.serveBtn.container.setPosition(m.bellX, Math.min(m.h - 30 * m.s, m.bellY + 34 * m.s)).setScale(btnScale);
      this.cleanupContainer.setPosition(m.panX, m.panY);
      this.cleanupGfx.clear();
      const cw = 320 * m.s;
      const ch = 128 * m.s;
      this.cleanupGfx.fillStyle(5381388, 0.94);
      this.cleanupGfx.fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 16);
      this.cleanupGfx.lineStyle(3, 16765557, 1);
      this.cleanupGfx.strokeRoundedRect(-cw / 2, -ch / 2, cw, ch, 16);
      this.titleContainer.setPosition(m.w / 2, m.h / 2);
      this.titleBackdrop.setSize(m.w, m.h);
      const tcW = Math.min(m.w - 40, 620 * m.s);
      const tcH = Math.min(m.h - 40, 390 * m.s);
      this.titleCardGfx.clear();
      this.titleCardGfx.fillStyle(4857101, 0.96);
      this.titleCardGfx.fillRoundedRect(-tcW / 2, -tcH / 2, tcW, tcH, 24);
      this.titleCardGfx.lineStyle(4, 15907157, 1);
      this.titleCardGfx.strokeRoundedRect(-tcW / 2, -tcH / 2, tcW, tcH, 24);
      const chefSize = 180 * m.s;
      this.titleChef.setPosition(-tcW * 0.3, -10 * m.s).setDisplaySize(chefSize, chefSize);
      this.titleHeading.setFontSize(`${Math.round(42 * m.s)}px`).setPosition(tcW * 0.14, -tcH * 0.22);
      this.titleTagline.setFontSize(`${Math.round(Math.max(13, 16 * m.s))}px`).setWordWrapWidth(tcW * 0.62).setPosition(tcW * 0.14, tcH * 0.08);
      this.startBtn.container.setPosition(tcW * 0.14, tcH * 0.31).setScale(Math.max(0.82, m.s));
      this.endContainer.setPosition(m.w / 2, m.h / 2);
      this.endBackdrop.setSize(m.w, m.h);
      const ecW = Math.min(m.w - 40, 480 * m.s);
      const ecH = Math.min(m.h - 40, 340 * m.s);
      this.endCardGfx.clear();
      this.endCardGfx.fillStyle(4857101, 0.97);
      this.endCardGfx.fillRoundedRect(-ecW / 2, -ecH / 2, ecW, ecH, 22);
      this.endCardGfx.lineStyle(4, 15907157, 1);
      this.endCardGfx.strokeRoundedRect(-ecW / 2, -ecH / 2, ecW, ecH, 22);
      this.endTitleText.setFontSize(`${Math.round(36 * m.s)}px`).setPosition(0, -ecH * 0.31);
      this.endStarsText.setFontSize(`${Math.round(44 * m.s)}px`).setPosition(0, -ecH * 0.11);
      this.endStatsText.setFontSize(`${Math.round(17 * m.s)}px`).setPosition(0, ecH * 0.11);
      this.restartBtn.container.setPosition(0, ecH * 0.35).setScale(Math.max(0.82, m.s));
      this.redrawPanGuides();
      this.updateLiveSensorPreview();
      this.updatePlateCounter();
      this.redrawCutOverlays();
    }
    redrawTicketGraphic() {
      const g = this.ticketGfx;
      const w = this.m.ticketW;
      const h = this.m.ticketH;
      g.clear();
      g.fillStyle(2165764, 0.42);
      g.fillRoundedRect(-w / 2 + 5, -h / 2 + 7, w, h, 10);
      g.fillStyle(16774880, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(3, 12090176, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.fillStyle(14261304, 1);
      g.fillRoundedRect(-26 * this.m.s, -h / 2 - 8 * this.m.s, 52 * this.m.s, 18 * this.m.s, 5);
      g.lineStyle(2, 7029008, 1);
      g.strokeRoundedRect(-26 * this.m.s, -h / 2 - 8 * this.m.s, 52 * this.m.s, 18 * this.m.s, 5);
      const barW = 76 * this.m.s;
      g.fillStyle(4660748, 1);
      g.fillRoundedRect(-barW / 2, h * 0.075, barW, 5 * this.m.s, 2);
    }
    redrawPatienceBar() {
      const g = this.patienceBarGfx;
      g.clear();
      const medR = 26 * this.m.s;
      const bx = this.m.w * 0.5 - 120 * this.m.s + medR + 12 * this.m.s;
      const by = this.m.topH * 0.62;
      const bw = Math.min(220 * this.m.s, this.m.w * 0.22);
      const bh = 16 * this.m.s;
      g.fillStyle(2362886, 1);
      g.fillRoundedRect(bx, by - bh / 2, bw, bh, bh / 2);
      const pct = import_phaser2.default.Math.Clamp(this.patience / this.maxPatience, 0, 1);
      const barColor = pct > 0.55 ? 4573534 : pct > 0.28 ? 15904041 : 14891307;
      if (pct > 0) {
        g.fillStyle(barColor, 1);
        g.fillRoundedRect(bx + 2, by - bh / 2 + 2, Math.max(8, (bw - 4) * pct), bh - 4, (bh - 4) / 2);
      }
      g.lineStyle(2, 15911299, 0.9);
      g.strokeRoundedRect(bx, by - bh / 2, bw, bh, bh / 2);
    }
    redrawPanGuides() {
      const g = this.panGuideGfx;
      g.clear();
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        const rIn = this.m.panRadius + 4 * this.m.s;
        for (let i = 0; i < 24; i++) {
          const ang = i * Math.PI * 2 / 24 - Math.PI / 2;
          const major = i % 2 === 0;
          const rOut = rIn + (major ? 10 : 5) * this.m.s;
          g.lineStyle(major ? 2.2 : 1.3, 16773324, major ? 0.65 : 0.35);
          g.lineBetween(
            this.m.panX + Math.cos(ang) * rIn,
            this.m.panY + Math.sin(ang) * rIn,
            this.m.panX + Math.cos(ang) * rOut,
            this.m.panY + Math.sin(ang) * rOut
          );
        }
        g.fillStyle(16774614, 0.85);
        g.fillCircle(this.m.panX, this.m.panY, 4.5 * this.m.s);
      } else {
        const left = this.m.panX - this.m.rectW / 2;
        const top = this.m.panY - this.m.rectH / 2;
        for (const frac of [1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4]) {
          const tx = left + frac * this.m.rectW;
          g.lineStyle(2, 16773324, 0.55);
          g.lineBetween(tx, top - 9 * this.m.s, tx, top - 2 * this.m.s);
          g.lineBetween(tx, top + this.m.rectH + 2 * this.m.s, tx, top + this.m.rectH + 9 * this.m.s);
        }
        const midY = top + this.m.rectH * 0.5;
        g.lineStyle(2, 16773324, 0.55);
        g.lineBetween(left - 9 * this.m.s, midY, left - 2 * this.m.s, midY);
        g.lineBetween(left + this.m.rectW + 2 * this.m.s, midY, left + this.m.rectW + 9 * this.m.s, midY);
      }
    }
    redrawCutOverlays() {
      const g = this.cutOverlayGfx;
      g.clear();
      if (this.phase !== "cutting") return;
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        const r = this.m.panRadius;
        if (this.failHighlightTimer > 0 && this.failSliceIndices.length > 0) {
          const geos = buildRoundSlices(this.spokeAngles);
          for (const idx of this.failSliceIndices) {
            const sl = geos[idx];
            if (!sl) continue;
            g.fillStyle(16722463, 0.38 * Math.min(1, this.failHighlightTimer));
            g.slice(this.m.panX, this.m.panY, r, sl.startAngle, sl.endAngle, false);
            g.fillPath();
          }
        }
        for (const ang of this.spokeAngles) {
          const ex = this.m.panX + Math.cos(ang) * r;
          const ey = this.m.panY + Math.sin(ang) * r;
          g.lineStyle(6, 3872007, 0.65);
          g.lineBetween(this.m.panX, this.m.panY, ex, ey);
          g.lineStyle(3, 16774614, 0.98);
          g.lineBetween(this.m.panX, this.m.panY, ex, ey);
        }
        if (this.pointerHoveringPan) {
          const ex = this.m.panX + Math.cos(this.hoverAngle) * (r + 6);
          const ey = this.m.panY + Math.sin(this.hoverAngle) * (r + 6);
          g.lineStyle(2.5, 16769126, 0.85);
          this.drawDashedLine(g, this.m.panX, this.m.panY, ex, ey, 8, 6);
        }
      } else {
        const left = this.m.panX - this.m.rectW / 2;
        const top = this.m.panY - this.m.rectH / 2;
        if (this.failHighlightTimer > 0 && this.failSliceIndices.length > 0) {
          const geos = buildRectSlices(this.vCuts, this.hCuts);
          for (const idx of this.failSliceIndices) {
            const sl = geos[idx];
            if (!sl) continue;
            g.fillStyle(16722463, 0.38 * Math.min(1, this.failHighlightTimer));
            g.fillRect(
              left + sl.x0 * this.m.rectW,
              top + sl.y0 * this.m.rectH,
              (sl.x1 - sl.x0) * this.m.rectW,
              (sl.y1 - sl.y0) * this.m.rectH
            );
          }
        }
        for (const vx of this.vCuts) {
          const x = left + vx * this.m.rectW;
          g.lineStyle(6, 3872007, 0.65);
          g.lineBetween(x, top, x, top + this.m.rectH);
          g.lineStyle(3, 16774614, 0.98);
          g.lineBetween(x, top, x, top + this.m.rectH);
        }
        for (const hy of this.hCuts) {
          const y = top + hy * this.m.rectH;
          g.lineStyle(6, 3872007, 0.65);
          g.lineBetween(left, y, left + this.m.rectW, y);
          g.lineStyle(3, 16774614, 0.98);
          g.lineBetween(left, y, left + this.m.rectW, y);
        }
        if (this.pointerHoveringPan) {
          g.lineStyle(2.5, 16769126, 0.85);
          if (this.rectCutMode === "vertical") {
            const x = left + this.hoverNormX * this.m.rectW;
            this.drawDashedLine(g, x, top - 4, x, top + this.m.rectH + 4, 8, 6);
          } else {
            const y = top + this.hoverNormY * this.m.rectH;
            this.drawDashedLine(g, left - 4, y, left + this.m.rectW + 4, y, 8, 6);
          }
        }
      }
    }
    drawDashedLine(g, x0, y0, x1, y1, dash, gap) {
      const total = import_phaser2.default.Math.Distance.Between(x0, y0, x1, y1);
      if (total <= 1) return;
      const dx = (x1 - x0) / total;
      const dy = (y1 - y0) / total;
      let d = 0;
      while (d < total) {
        const end = Math.min(d + dash, total);
        g.lineBetween(x0 + dx * d, y0 + dy * d, x0 + dx * end, y0 + dy * end);
        d += dash + gap;
      }
    }
    updateHudText() {
      this.orderProgressText.setText(`ORDER ${Math.min(this.orderIndex + 1, SHIFT_ORDERS.length)}/${SHIFT_ORDERS.length}`);
      this.scoreText.setText(`$${this.score}`);
      this.streakText.setText(this.streak >= 2 ? `\u2605 ${this.streak}x STREAK` : "");
      this.redrawPatienceBar();
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.updateEmbers(dt);
      if (this.screen !== "playing") return;
      if (this.phase === "cutting" || this.phase === "serving") {
        this.patience = Math.max(0, this.patience - dt * 1.15);
        this.redrawPatienceBar();
        if (this.patience <= 0) {
          this.triggerGameOver();
          return;
        }
      }
      if (this.failHighlightTimer > 0) {
        this.failHighlightTimer = Math.max(0, this.failHighlightTimer - dt);
        this.redrawCutOverlays();
      }
      if (this.phase === "cleanup") {
        this.cleanupTimer = Math.max(0, this.cleanupTimer - dt);
        const pct = 1 - this.cleanupTimer / this.cleanupDuration;
        const bw = 240 * this.m.s;
        const bh = 16 * this.m.s;
        this.cleanupBarGfx.clear();
        this.cleanupBarGfx.fillStyle(2690565, 1);
        this.cleanupBarGfx.fillRoundedRect(-bw / 2, 26 * this.m.s, bw, bh, 8);
        this.cleanupBarGfx.fillStyle(16763213, 1);
        this.cleanupBarGfx.fillRoundedRect(-bw / 2 + 2, 26 * this.m.s + 2, Math.max(6, (bw - 4) * pct), bh - 4, 6);
        if (this.cleanupTimer <= 0) {
          this.cleanupContainer.setVisible(false);
          this.phase = "cutting";
          this.clearAllCuts();
          this.setCriticReaction(0, "Board is clean! Try equal slices now.");
          this.updateCuttingButtons();
        }
      }
      this.syncWindowHandle();
    }
    updateEmbers(dt) {
      if (this.emberParticles.length < 14 && Math.random() < dt * 7) {
        const ox = this.stoneOven.x + (Math.random() - 0.5) * 60 * this.m.s;
        const oy = this.stoneOven.y - 10 * this.m.s;
        this.emberParticles.push({
          x: ox,
          y: oy,
          vy: -(18 + Math.random() * 26) * this.m.s,
          alpha: 0.9,
          r: (2.2 + Math.random() * 2.5) * this.m.s,
          life: 0.9 + Math.random() * 0.8
        });
      }
      this.emberGfx.clear();
      for (let i = this.emberParticles.length - 1; i >= 0; i--) {
        const p = this.emberParticles[i];
        p.y += p.vy * dt;
        p.x += Math.sin(this.elapsedTime * 4 + i) * 8 * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.emberParticles.splice(i, 1);
          continue;
        }
        this.emberGfx.fillStyle(16756275, Math.min(0.85, p.life));
        this.emberGfx.fillCircle(p.x, p.y, p.r);
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    // Deterministic helpers for window.game playtest probes
    placeDemoFairCuts() {
      if (this.screen !== "playing" || this.phase !== "cutting") return;
      const order = this.getCurrentOrder();
      if (order.shape === "round") {
        this.spokeAngles = getIdealRoundSpokes(order.denominator);
        this.cutHistory = this.spokeAngles.map(() => ({ type: "spoke" }));
      } else {
        const ideal = getIdealRectCuts(order.denominator);
        this.vCuts = [...ideal.vCuts];
        this.hCuts = [...ideal.hCuts];
        this.cutHistory = [
          ...this.vCuts.map(() => ({ type: "v" })),
          ...this.hCuts.map(() => ({ type: "h" }))
        ];
      }
      this.updateLiveSensorPreview();
      this.updateCuttingButtons();
      this.redrawCutOverlays();
      this.runFairnessCheck();
    }
    serveDemoExact() {
      if (this.screen !== "playing" || this.phase !== "serving") return;
      const order = this.getCurrentOrder();
      for (let i = 0; i < Math.min(order.numerator, this.slices.length); i++) {
        this.placeSliceOnPlate(this.slices[i]);
      }
      this.ringBellAndServe();
    }
    getStateSnapshot() {
      const order = this.getCurrentOrder();
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        lives: Math.ceil(this.patience / this.maxPatience * 3),
        patience: Math.round(this.patience),
        maxPatience: this.maxPatience,
        orderIndex: this.orderIndex,
        totalOrders: SHIFT_ORDERS.length,
        streak: this.streak,
        pristineCount: this.pristineCount,
        servedSlices: this.getServedCount(),
        targetNumerator: order.numerator,
        targetDenominator: order.denominator,
        cutCount: this.cutHistory.length,
        player: {
          x: Math.round(this.m?.panX ?? 640),
          y: Math.round(this.m?.panY ?? 360)
        }
      };
    }
    syncWindowHandle() {
      const snap = this.getStateSnapshot();
      if (window.game) {
        window.game.state = snap;
      }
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#4e2412",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, KitchenScene]
  };
  var phaserGame = new import_phaser3.default.Game(config);
  function getKitchenScene() {
    const s = phaserGame.scene.getScene("KitchenScene");
    return s && s.scene.isActive() ? s : null;
  }
  window.game = {
    state: {
      screen: "title",
      phase: "cutting",
      score: 0,
      lives: 3,
      patience: 100,
      maxPatience: 100,
      orderIndex: 0,
      totalOrders: SHIFT_ORDERS.length,
      streak: 0,
      pristineCount: 0,
      servedSlices: 0,
      targetNumerator: 1,
      targetDenominator: 2,
      cutCount: 0,
      player: { x: 640, y: 360 }
    },
    sim(seconds) {
      const kitchen = getKitchenScene();
      if (!kitchen) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        kitchen.stepSimulation(dt);
      }
      window.game.state = kitchen.getStateSnapshot();
    },
    pause() {
      const kitchen = getKitchenScene();
      kitchen?.scene.pause();
    },
    resume() {
      const kitchen = getKitchenScene();
      kitchen?.scene.resume();
    },
    startGame() {
      const kitchen = getKitchenScene();
      kitchen?.startNewGame();
    },
    placeDemoFairCuts() {
      const kitchen = getKitchenScene();
      kitchen?.placeDemoFairCuts();
    },
    serveDemoExact() {
      const kitchen = getKitchenScene();
      kitchen?.serveDemoExact();
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWtDWGVyZS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9LaXRjaGVuU2NlbmUudHMiLCAiLi4vc3JjL2ZyYWN0aW9uTWF0aC50cyIsICIuLi9zcmMvb3JkZXJzLnRzIiwgIi4uL3NyYy9zbGljZVJlbmRlcmVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBLaXRjaGVuU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9LaXRjaGVuU2NlbmUnO1xuaW1wb3J0IHsgU0hJRlRfT1JERVJTIH0gZnJvbSAnLi9vcmRlcnMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyM0ZTI0MTInLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIEtpdGNoZW5TY2VuZV0sXG59O1xuXG5jb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbmZ1bmN0aW9uIGdldEtpdGNoZW5TY2VuZSgpOiBLaXRjaGVuU2NlbmUgfCBudWxsIHtcbiAgY29uc3QgcyA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0tpdGNoZW5TY2VuZScpO1xuICByZXR1cm4gcyAmJiBzLnNjZW5lLmlzQWN0aXZlKCkgPyAocyBhcyBLaXRjaGVuU2NlbmUpIDogbnVsbDtcbn1cblxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHBoYXNlOiAnY3V0dGluZycsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgcGF0aWVuY2U6IDEwMCxcbiAgICBtYXhQYXRpZW5jZTogMTAwLFxuICAgIG9yZGVySW5kZXg6IDAsXG4gICAgdG90YWxPcmRlcnM6IFNISUZUX09SREVSUy5sZW5ndGgsXG4gICAgc3RyZWFrOiAwLFxuICAgIHByaXN0aW5lQ291bnQ6IDAsXG4gICAgc2VydmVkU2xpY2VzOiAwLFxuICAgIHRhcmdldE51bWVyYXRvcjogMSxcbiAgICB0YXJnZXREZW5vbWluYXRvcjogMixcbiAgICBjdXRDb3VudDogMCxcbiAgICBwbGF5ZXI6IHsgeDogNjQwLCB5OiAzNjAgfSxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGtpdGNoZW4gPSBnZXRLaXRjaGVuU2NlbmUoKTtcbiAgICBpZiAoIWtpdGNoZW4pIHJldHVybjtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBraXRjaGVuLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgd2luZG93LmdhbWUhLnN0YXRlID0ga2l0Y2hlbi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gIH0sXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGtpdGNoZW4gPSBnZXRLaXRjaGVuU2NlbmUoKTtcbiAgICBraXRjaGVuPy5zY2VuZS5wYXVzZSgpO1xuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgY29uc3Qga2l0Y2hlbiA9IGdldEtpdGNoZW5TY2VuZSgpO1xuICAgIGtpdGNoZW4/LnNjZW5lLnJlc3VtZSgpO1xuICB9LFxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgY29uc3Qga2l0Y2hlbiA9IGdldEtpdGNoZW5TY2VuZSgpO1xuICAgIGtpdGNoZW4/LnN0YXJ0TmV3R2FtZSgpO1xuICB9LFxuICBwbGFjZURlbW9GYWlyQ3V0cygpOiB2b2lkIHtcbiAgICBjb25zdCBraXRjaGVuID0gZ2V0S2l0Y2hlblNjZW5lKCk7XG4gICAga2l0Y2hlbj8ucGxhY2VEZW1vRmFpckN1dHMoKTtcbiAgfSxcbiAgc2VydmVEZW1vRXhhY3QoKTogdm9pZCB7XG4gICAgY29uc3Qga2l0Y2hlbiA9IGdldEtpdGNoZW5TY2VuZSgpO1xuICAgIGtpdGNoZW4/LnNlcnZlRGVtb0V4YWN0KCk7XG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGtpdGNoZW5BdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdCb290U2NlbmUnKTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgd2lkdGgsIGhlaWdodCwgMHg0ZTI0MTIpO1xuICAgIGJnLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAnSGVhdGluZyB0aGUgU3RvbmUgT3Zlbi4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmM2Q2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBsYWJlbC5zZXRUZXh0KGBIZWF0aW5nIHRoZSBTdG9uZSBPdmVuLi4uICR7TWF0aC5yb3VuZCh2YWwgKiAxMDApfSVgKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmQgJiBwcm9wc1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJhdHRvcmlhX2NvdW50ZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL3RyYXR0b3JpYV9jb3VudGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGl6emFfbWFyZ2hlcml0YV9yb3VuZCcsICdhc3NldHMvc3ByaXRlcy9waXp6YV9tYXJnaGVyaXRhX3JvdW5kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGl6emFfcGVwcGVyb25pX3JvdW5kJywgJ2Fzc2V0cy9zcHJpdGVzL3BpenphX3BlcHBlcm9uaV9yb3VuZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpenphX3ZlZ2dpZV9yZWN0JywgJ2Fzc2V0cy9zcHJpdGVzL3BpenphX3ZlZ2dpZV9yZWN0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGl6emFfcGVwcGVyb25pX3JlY3QnLCAnYXNzZXRzL3Nwcml0ZXMvcGl6emFfcGVwcGVyb25pX3JlY3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b29kZW5fcGVlbCcsICdhc3NldHMvc3ByaXRlcy93b29kZW5fcGVlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NlcnZpbmdfcGxhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvc2VydmluZ19wbGF0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NlcnZpY2VfYmVsbCcsICdhc3NldHMvc3ByaXRlcy9zZXJ2aWNlX2JlbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdG9uZV9vdmVuX3RvcCcsICdhc3NldHMvc3ByaXRlcy9zdG9uZV9vdmVuX3RvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NoZWZfcGl6emFpb2xvJywgJ2Fzc2V0cy9zcHJpdGVzL2NoZWZfcGl6emFpb2xvLnBuZycpO1xuXG4gICAgLy8gNC1mcmFtZSBjcml0aWMgcG9ydHJhaXQgc3ByaXRlc2hlZXQgKDIwNDh4NTEyIC0+IDUxMng1MTIgcGVyIGZyYW1lKVxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY3JpdGljX3BvcnRyYWl0cycsICdhc3NldHMvc3ByaXRlcy9jcml0aWNfcG9ydHJhaXRzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgY3JlYXRlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIEVuc3VyZSBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgYXJlIHJlYWR5IGJlZm9yZSByZW5kZXJpbmcgQ2FudmFzIHRleHRcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnRzIEFQSSBpcyB1bmF2YWlsYWJsZVxuICAgIH1cblxuICAgIC8vIEtpY2sgb2ZmIGF1ZGlvIHByZWxvYWQgaW4gYmFja2dyb3VuZCAobm9uLWJsb2NraW5nKVxuICAgIHZvaWQga2l0Y2hlbkF1ZGlvLnByZWxvYWQoKTtcblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0tpdGNoZW5TY2VuZScpO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY29uc3QgQVVESU9fVFJBQ0tTID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3RyYXR0b3JpYS5tcDMnLFxuICBkb3VnaDogJ2Fzc2V0cy9hdWRpby9zZnhfZG91Z2hfc2xhcC53YXYnLFxuICBjdXQ6ICdhc3NldHMvYXVkaW8vc2Z4X2N1dF9zbGljZS53YXYnLFxuICBmYWlyUGFzczogJ2Fzc2V0cy9hdWRpby9zZnhfZmFpcl9wYXNzLndhdicsXG4gIGZhaXJGYWlsOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYWlyX2ZhaWwud2F2JyxcbiAgcGljazogJ2Fzc2V0cy9hdWRpby9zZnhfc2xpY2VfcGljay53YXYnLFxuICBkcm9wOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGF0ZV9kcm9wLndhdicsXG4gIGJlbGw6ICdhc3NldHMvYXVkaW8vc2Z4X2JlbGxfZGluZy53YXYnLFxuICBzdGFtcDogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhbXBfc2xhbS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2JyxcbiAgY2xlYW51cDogJ2Fzc2V0cy9hdWRpby9zZnhfY2xlYW51cC53YXYnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID0gRXhjbHVkZTxrZXlvZiB0eXBlb2YgQVVESU9fVFJBQ0tTLCAnYmdtJz47XG5cbmNsYXNzIEtpdGNoZW5BdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuOCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGl6emFfZnJhY3Rpb25fa2l0Y2hlbl9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChBVURJT19UUkFDS1MpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGtpdGNoZW5BdWRpbyA9IG5ldyBLaXRjaGVuQXVkaW8oKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBraXRjaGVuQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBidWlsZFJlY3RTbGljZXMsXG4gIGJ1aWxkUm91bmRTbGljZXMsXG4gIGV2YWx1YXRlRmFpcm5lc3MsXG4gIGdldElkZWFsUmVjdEN1dHMsXG4gIGdldElkZWFsUm91bmRTcG9rZXMsXG4gIG5vcm1hbGl6ZUFuZ2xlLFxuICBzbmFwUmFkaWFsQW5nbGUsXG4gIHNuYXBSZWN0Q29vcmQsXG59IGZyb20gJy4uL2ZyYWN0aW9uTWF0aCc7XG5pbXBvcnQgeyBDUklUSUNfUVVJUFMsIFNISUZUX09SREVSUyB9IGZyb20gJy4uL29yZGVycyc7XG5pbXBvcnQgeyBjcmVhdGVSZWN0U2xpY2VUZXh0dXJlLCBjcmVhdGVSb3VuZFNsaWNlVGV4dHVyZSB9IGZyb20gJy4uL3NsaWNlUmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgQ3V0T3JpZW50YXRpb24sXG4gIEZhaXJuZXNzRXZhbHVhdGlvbixcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEtpdGNoZW5QaGFzZSxcbiAgT3JkZXJTcGVjLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBJbnRlcmFjdGl2ZVNsaWNlIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0ZXhLZXk6IHN0cmluZztcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgb25QbGF0ZTogYm9vbGVhbjtcbiAgcGxhdGVTbG90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdXR0b25PYmoge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGVuYWJsZWQ6IGJvb2xlYW47XG4gIGJhc2VDb2xvcjogbnVtYmVyO1xuICBib3JkZXJDb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBzOiBudW1iZXI7XG4gIHRvcEg6IG51bWJlcjtcbiAgdGlja2V0WDogbnVtYmVyO1xuICB0aWNrZXRZOiBudW1iZXI7XG4gIHRpY2tldFc6IG51bWJlcjtcbiAgdGlja2V0SDogbnVtYmVyO1xuICBwYW5YOiBudW1iZXI7XG4gIHBhblk6IG51bWJlcjtcbiAgcGFuUmFkaXVzOiBudW1iZXI7XG4gIHJlY3RXOiBudW1iZXI7XG4gIHJlY3RIOiBudW1iZXI7XG4gIHBsYXRlWDogbnVtYmVyO1xuICBwbGF0ZVk6IG51bWJlcjtcbiAgcGxhdGVSYWRpdXM6IG51bWJlcjtcbiAgYmVsbFg6IG51bWJlcjtcbiAgYmVsbFk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEtpdGNoZW5TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIENvcmUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBLaXRjaGVuUGhhc2UgPSAnY3V0dGluZyc7XG4gIHByaXZhdGUgb3JkZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHBhdGllbmNlID0gMTAwO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heFBhdGllbmNlID0gMTAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgcHJpc3RpbmVDb3VudCA9IDA7XG4gIHByaXZhdGUgbWlzdGFrZXNPbk9yZGVyID0gMDtcbiAgcHJpdmF0ZSBjb25zZWN1dGl2ZU1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBjbGVhbnVwVGltZXIgPSAwO1xuICBwcml2YXRlIHJlYWRvbmx5IGNsZWFudXBEdXJhdGlvbiA9IDIuMztcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgc2xpY2VHZW5Db3VudGVyID0gMDtcblxuICAvLyBDdXR0aW5nIHN0YXRlXG4gIHByaXZhdGUgc3Bva2VBbmdsZXM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgdkN1dHM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgaEN1dHM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgY3V0SGlzdG9yeTogQXJyYXk8eyB0eXBlOiAnc3Bva2UnIHwgJ3YnIHwgJ2gnIH0+ID0gW107XG4gIHByaXZhdGUgcmVjdEN1dE1vZGU6IEN1dE9yaWVudGF0aW9uID0gJ3ZlcnRpY2FsJztcbiAgcHJpdmF0ZSBwb2ludGVySG92ZXJpbmdQYW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBob3ZlckFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBob3Zlck5vcm1YID0gMC41O1xuICBwcml2YXRlIGhvdmVyTm9ybVkgPSAwLjU7XG4gIHByaXZhdGUgbGFzdEV2YWx1YXRpb246IEZhaXJuZXNzRXZhbHVhdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZhaWxIaWdobGlnaHRUaW1lciA9IDA7XG4gIHByaXZhdGUgZmFpbFNsaWNlSW5kaWNlczogbnVtYmVyW10gPSBbXTtcblxuICAvLyBTZXJ2aW5nIHN0YXRlXG4gIHByaXZhdGUgc2xpY2VzOiBJbnRlcmFjdGl2ZVNsaWNlW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVEcmFnU2xpY2U6IEludGVyYWN0aXZlU2xpY2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgY2FjaGVcbiAgcHJpdmF0ZSBtITogTGF5b3V0TWV0cmljcztcblxuICAvLyBCYWNrZ3JvdW5kICYgc3RhdGljIHByb3BzXG4gIHByaXZhdGUgY291bnRlclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB2aWduZXR0ZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdG9uZU92ZW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZW1iZXJQYXJ0aWNsZXM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZ5OiBudW1iZXI7IGFscGhhOiBudW1iZXI7IHI6IG51bWJlcjsgbGlmZTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgZW1iZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gVG9wIEhVRFxuICBwcml2YXRlIGh1ZEJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvcmRlclByb2dyZXNzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjcml0aWNNZWRhbGxpb25HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3JpdGljUG9ydHJhaXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHBhdGllbmNlQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhdGllbmNlTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3JpdGljU3BlZWNoQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3JpdGljU3BlZWNoVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBCdXR0b25PYmo7XG5cbiAgLy8gTGVmdCBPcmRlciBUaWNrZXRcbiAgcHJpdmF0ZSB0aWNrZXRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpY2tldEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aWNrZXRUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aWNrZXRQYW5CYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpY2tldE51bVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aWNrZXREZW5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGlja2V0U3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YW1wQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFtcEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFtcFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBDZW50ZXIgQ3V0dGluZyBTdGF0aW9uXG4gIHByaXZhdGUgc3RlcEJhbm5lckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGVwQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBlZWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmVjdFRyYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGl6emFTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFuR3VpZGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3V0T3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZW5zb3JTd2VlcEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZW5zb3JQaWxsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNlbnNvclBpbGxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGFuSGl0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIC8vIEN1dHRpbmcgQWN0aW9uIEJ1dHRvbnNcbiAgcHJpdmF0ZSBvcmllbnRCdG4hOiBCdXR0b25PYmo7XG4gIHByaXZhdGUgdW5kb0J0biE6IEJ1dHRvbk9iajtcbiAgcHJpdmF0ZSBjbGVhckJ0biE6IEJ1dHRvbk9iajtcbiAgcHJpdmF0ZSBjaGVja0J0biE6IEJ1dHRvbk9iajtcblxuICAvLyBSaWdodCBTZXJ2aW5nIFN0YXRpb25cbiAgcHJpdmF0ZSBwbGF0ZUNvdW50ZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbGF0ZUNvdW50ZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGxhdGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGxhdGVSaW5nR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJlbGxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2VydmVCdG4hOiBCdXR0b25PYmo7XG5cbiAgLy8gQ2xlYW51cCBvdmVybGF5XG4gIHByaXZhdGUgY2xlYW51cENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2xlYW51cEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjbGVhbnVwVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNsZWFudXBCYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gVGl0bGUgJiBFbmQgTW9kYWxzXG4gIHByaXZhdGUgdGl0bGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlQmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRpdGxlQ2FyZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZUNoZWYhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGl0bGVIZWFkaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVUYWdsaW5lITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhcnRCdG4hOiBCdXR0b25PYmo7XG5cbiAgcHJpdmF0ZSBlbmRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGVuZEJhY2tkcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBlbmRDYXJkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVuZFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZFN0YXJzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZFN0YXRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlc3RhcnRCdG4hOiBCdXR0b25PYmo7XG5cbiAgLy8gUmVzaXplIGhhbmRsZXIgcmVmZXJlbmNlIGZvciBjbGVhbiB1bnN1YnNjcmliZVxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0tpdGNoZW5TY2VuZScpO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5waGFzZSA9ICdjdXR0aW5nJztcbiAgICB0aGlzLm9yZGVySW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucGF0aWVuY2UgPSB0aGlzLm1heFBhdGllbmNlO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnByaXN0aW5lQ291bnQgPSAwO1xuICAgIHRoaXMubWlzdGFrZXNPbk9yZGVyID0gMDtcbiAgICB0aGlzLmNvbnNlY3V0aXZlTWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuY2xlYW51cFRpbWVyID0gMDtcbiAgICB0aGlzLmVsYXBzZWRUaW1lID0gMDtcbiAgICB0aGlzLnNwb2tlQW5nbGVzID0gW107XG4gICAgdGhpcy52Q3V0cyA9IFtdO1xuICAgIHRoaXMuaEN1dHMgPSBbXTtcbiAgICB0aGlzLmN1dEhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLnJlY3RDdXRNb2RlID0gJ3ZlcnRpY2FsJztcbiAgICB0aGlzLnBvaW50ZXJIb3ZlcmluZ1BhbiA9IGZhbHNlO1xuICAgIHRoaXMuaG92ZXJBbmdsZSA9IDA7XG4gICAgdGhpcy5ob3Zlck5vcm1YID0gMC41O1xuICAgIHRoaXMuaG92ZXJOb3JtWSA9IDAuNTtcbiAgICB0aGlzLmxhc3RFdmFsdWF0aW9uID0gbnVsbDtcbiAgICB0aGlzLmZhaWxIaWdobGlnaHRUaW1lciA9IDA7XG4gICAgdGhpcy5mYWlsU2xpY2VJbmRpY2VzID0gW107XG4gICAgdGhpcy5zbGljZXMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZURyYWdTbGljZSA9IG51bGw7XG4gICAgdGhpcy5lbWJlclBhcnRpY2xlcyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY29tcHV0ZU1ldHJpY3ModGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCB0ZXJyYWNvdHRhIGNvdW50ZXJcbiAgICB0aGlzLmNvdW50ZXJUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLm0udywgdGhpcy5tLmgsICd0cmF0dG9yaWFfY291bnRlcicpLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLmNvdW50ZXJUaWxlLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy52aWduZXR0ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBTdG9uZSBvdmVuIGFjY2VudCBpbiBib3R0b20tbGVmdCBjb3JuZXJcbiAgICB0aGlzLnN0b25lT3ZlbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdG9uZV9vdmVuX3RvcCcpLnNldERlcHRoKDIpLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMuZW1iZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gMi4gVG9wIEhVRFxuICAgIHRoaXMuaHVkQmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5vcmRlclByb2dyZXNzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ09SREVSIDEvOCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgY29sb3I6ICcjZmZmNGRjJyxcbiAgICAgIHN0cm9rZTogJyMzYzE5MGEnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldERlcHRoKDIyKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJDAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZDY1YycsXG4gICAgICBzdHJva2U6ICcjM2MxOTBhJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9KS5zZXREZXB0aCgyMikuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnN0cmVha1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZmZkZjhjJyxcbiAgICAgIHN0cm9rZTogJyMzYzE5MGEnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldERlcHRoKDIyKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuY3JpdGljTWVkYWxsaW9uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5jcml0aWNQb3J0cmFpdCA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnY3JpdGljX3BvcnRyYWl0cycsIDApLnNldERlcHRoKDIyKTtcbiAgICAvLyBQb3J0cmFpdCBoZWFkIHNpdHMgYXJvdW5kIHk9MC42OCBvZiB0aGUgNTEycHggZnJhbWVcbiAgICB0aGlzLmNyaXRpY1BvcnRyYWl0LnNldE9yaWdpbigwLjUsIDAuNjgpO1xuXG4gICAgdGhpcy5wYXRpZW5jZUJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjEpO1xuICAgIHRoaXMucGF0aWVuY2VMYWJlbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDUklUSUMgUEFUSUVOQ0UnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZjBkMicsXG4gICAgICBzdHJva2U6ICcjM2MxOTBhJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KS5zZXREZXB0aCgyMikuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmNyaXRpY1NwZWVjaEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5jcml0aWNTcGVlY2hUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBDUklUSUNfUVVJUFMud2FpdGluZ1swXSwge1xuICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnIzQzMWQwYicsXG4gICAgfSkuc2V0RGVwdGgoMjIpLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbigwLCAwLCA5MiwgNDQsIGtpdGNoZW5BdWRpby5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NPVU5EJywgMHg2YjMyMTgsIDB4ZDg5YzU0LCAoKSA9PiB7XG4gICAgICBraXRjaGVuQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0ga2l0Y2hlbkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi5sYWJlbC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTT1VORCcpO1xuICAgICAgaWYgKCFtdXRlZCkga2l0Y2hlbkF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgfSwgMjMpO1xuXG4gICAgLy8gMy4gTGVmdCBPcmRlciBUaWNrZXRcbiAgICB0aGlzLnRpY2tldENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy50aWNrZXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGlja2V0VGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBjb2xvcjogJyM0NzFlMGMnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDIyMCB9LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgdGhpcy50aWNrZXRQYW5CYWRnZSA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1JPVU5EIFBJRScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2I4NDIyMCcsXG4gICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aWNrZXROdW1UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzUycHgnLFxuICAgICAgY29sb3I6ICcjYjgyYTE4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aWNrZXREZW5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzUycHgnLFxuICAgICAgY29sb3I6ICcjNDcxZTBjJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aWNrZXRTdWJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnIzVhMmIxNCcsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB3b3JkV3JhcDogeyB3aWR0aDogMjEwIH0sXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc3RhbXBDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zdGFtcEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGFtcFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQRVJGRVRUTyEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgIGNvbG9yOiAnI2I1MWUxNicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLmFkZChbdGhpcy5zdGFtcEdmeCwgdGhpcy5zdGFtcFRleHRdKTtcblxuICAgIHRoaXMudGlja2V0Q29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnRpY2tldEdmeCxcbiAgICAgIHRoaXMudGlja2V0VGl0bGVUZXh0LFxuICAgICAgdGhpcy50aWNrZXRQYW5CYWRnZSxcbiAgICAgIHRoaXMudGlja2V0TnVtVGV4dCxcbiAgICAgIHRoaXMudGlja2V0RGVuVGV4dCxcbiAgICAgIHRoaXMudGlja2V0U3ViVGV4dCxcbiAgICAgIHRoaXMuc3RhbXBDb250YWluZXIsXG4gICAgXSk7XG5cbiAgICAvLyA0LiBDZW50ZXIgQ3V0dGluZyBTdGF0aW9uXG4gICAgdGhpcy5zdGVwQmFubmVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5zdGVwQmFubmVyVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldERlcHRoKDEzKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5wZWVsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvb2Rlbl9wZWVsJykuc2V0RGVwdGgoNCkuc2V0T3JpZ2luKDAuNSwgMC40Mik7XG4gICAgdGhpcy5yZWN0VHJheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5waXp6YVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwaXp6YV9tYXJnaGVyaXRhX3JvdW5kJykuc2V0RGVwdGgoNSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnBhbkd1aWRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmN1dE92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMuc2Vuc29yU3dlZXBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5zZW5zb3JQaWxsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5zZW5zb3JQaWxsVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0ZhaXJuZXNzIFNlbnNvcjogUmVhZHknLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZmZmOGU4JyxcbiAgICB9KS5zZXREZXB0aCgxMykuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMucGFuSGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMzAwLCAzMDApLnNldEludGVyYWN0aXZlKHsgY3Vyc29yOiAnY3Jvc3NoYWlyJyB9KS5zZXREZXB0aCg3KTtcblxuICAgIC8vIEN1dHRpbmcgYWN0aW9uIGJ1dHRvbnNcbiAgICB0aGlzLm9yaWVudEJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDAsIDAsIDEyNiwgNDQsICdDVVQ6IFZFUlQgfCcsIDB4NWMzNjIxLCAweGU4YjY2YiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdjdXR0aW5nJykgcmV0dXJuO1xuICAgICAga2l0Y2hlbkF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJlY3RDdXRNb2RlID0gdGhpcy5yZWN0Q3V0TW9kZSA9PT0gJ3ZlcnRpY2FsJyA/ICdob3Jpem9udGFsJyA6ICd2ZXJ0aWNhbCc7XG4gICAgICB0aGlzLm9yaWVudEJ0bi5sYWJlbC5zZXRUZXh0KHRoaXMucmVjdEN1dE1vZGUgPT09ICd2ZXJ0aWNhbCcgPyAnQ1VUOiBWRVJUIHwnIDogJ0NVVDogSE9SSVogXHUyMDE0Jyk7XG4gICAgICB0aGlzLnJlZHJhd0N1dE92ZXJsYXlzKCk7XG4gICAgfSwgMTQpO1xuXG4gICAgdGhpcy51bmRvQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oMCwgMCwgODgsIDQ0LCAnVU5ETycsIDB4N2MzYjIwLCAweGU4YjY2YiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdjdXR0aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy51bmRvTGFzdEN1dCgpO1xuICAgIH0sIDE0KTtcblxuICAgIHRoaXMuY2xlYXJCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbigwLCAwLCA5MiwgNDQsICdDTEVBUicsIDB4OGEyZTFlLCAweGYwOWI3OCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdjdXR0aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5jbGVhckFsbEN1dHMoKTtcbiAgICB9LCAxNCk7XG5cbiAgICB0aGlzLmNoZWNrQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oMCwgMCwgMTU4LCA0NiwgJ1NMSUNFICYgQ0hFQ0snLCAweDI2N2M0NiwgMHg4YmU2YTMsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnY3V0dGluZycpIHJldHVybjtcbiAgICAgIHRoaXMucnVuRmFpcm5lc3NDaGVjaygpO1xuICAgIH0sIDE0KTtcblxuICAgIC8vIDUuIFJpZ2h0IFNlcnZpbmcgU3RhdGlvblxuICAgIHRoaXMucGxhdGVDb3VudGVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnBsYXRlQ291bnRlclRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQTEFURTogMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgIHN0cm9rZTogJyMzYzE5MGEnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldERlcHRoKDEzKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5wbGF0ZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzZXJ2aW5nX3BsYXRlJykuc2V0RGVwdGgoNCkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnBsYXRlUmluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLmJlbGxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2VydmljZV9iZWxsJykuc2V0RGVwdGgoMTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJlbGxTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ3NlcnZpbmcnKSB7XG4gICAgICAgIHRoaXMucmluZ0JlbGxBbmRTZXJ2ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zZXJ2ZUJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDAsIDAsIDE0NiwgNDYsICdSSU5HICYgU0VSVkUnLCAweGM5N2IxNiwgMHhmZmU0ODQsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdzZXJ2aW5nJykge1xuICAgICAgICB0aGlzLnJpbmdCZWxsQW5kU2VydmUoKTtcbiAgICAgIH1cbiAgICB9LCAxNCk7XG5cbiAgICAvLyA2LiBSdXNoLUhvdXIgQ2xlYW51cCBPdmVybGF5XG4gICAgdGhpcy5jbGVhbnVwQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNsZWFudXBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY2xlYW51cEJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jbGVhbnVwVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgLTE4LCAnUlVTSC1IT1VSIENMRUFOVVAhXFxuU3dlZXBpbmcgZmxvdXIgbWVzcy4uLicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgY29sb3I6ICcjZmZmNWRkJyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIHN0cm9rZTogJyM0ZTFkMGQnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5jbGVhbnVwQ29udGFpbmVyLmFkZChbdGhpcy5jbGVhbnVwR2Z4LCB0aGlzLmNsZWFudXBCYXJHZngsIHRoaXMuY2xlYW51cFRleHRdKTtcblxuICAgIC8vIDcuIFRpdGxlIE92ZXJsYXlcbiAgICB0aGlzLmNyZWF0ZVRpdGxlT3ZlcmxheSgpO1xuXG4gICAgLy8gOC4gRW5kLW9mLVNoaWZ0IC8gR2FtZSBPdmVyIE1vZGFsXG4gICAgdGhpcy5jcmVhdGVFbmRPdmVybGF5KCk7XG5cbiAgICAvLyA5LiBQb2ludGVyICYga2V5Ym9hcmQgYmluZGluZ3NcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIExvYWQgT3JkZXIgMSB2aXN1YWxseSBiZWhpbmQgdGl0bGUgc28gbGl2ZSBraXRjaGVuIGlzIHZpc2libGVcbiAgICB0aGlzLmxvYWRPcmRlcigwLCBmYWxzZSk7XG5cbiAgICAvLyBBcHBseSBpbml0aWFsIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgcmVzaXplIGxpc3RlbmVyIChjbGVhbmVkIHVwIG9uIHNodXRkb3duKVxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRlTWV0cmljcyhnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgdGhpcy5kZXN0cm95U2xpY2VzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBFeHBvc2UgbGl2ZSBoYW5kbGUgdG8gd2luZG93LmdhbWVcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuICAgIHRoaXMudGl0bGVCYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MjYxMDA2LCAwLjYyKS5zZXRPcmlnaW4oMC41KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRpdGxlQ2hlZiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaGVmX3BpenphaW9sbycpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy50aXRsZUhlYWRpbmcgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQSVpaQSBGUkFDVElPTlxcbktJVENIRU4nLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc0OHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZjRkNCcsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICBzdHJva2U6ICcjNWUxZTBjJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogOCxcbiAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlVGFnbGluZSA9IHRoaXMuYWRkLnRleHQoXG4gICAgICAwLFxuICAgICAgMCxcbiAgICAgICdDdXQgZXF1YWwgdW5pdC1mcmFjdGlvbiBzbGljZXMgKDEvMiwgMS8zLCAxLzQsIDEvNiwgMS84KVxcbmFuZCBzZXJ2ZSBwaWNreSBjcml0aWNzIGJlZm9yZSBwYXRpZW5jZSBydW5zIG91dCEnLFxuICAgICAge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThiZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5zdGFydEJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDAsIDAsIDIzMCwgNTgsICdPUEVOIEtJVENIRU4nLCAweGNmMzgxYywgMHhmZmUwN2QsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgfSwgNTIpO1xuXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50aXRsZUJhY2tkcm9wLFxuICAgICAgdGhpcy50aXRsZUNhcmRHZngsXG4gICAgICB0aGlzLnRpdGxlQ2hlZixcbiAgICAgIHRoaXMudGl0bGVIZWFkaW5nLFxuICAgICAgdGhpcy50aXRsZVRhZ2xpbmUsXG4gICAgICB0aGlzLnN0YXJ0QnRuLmNvbnRhaW5lcixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRW5kT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmVuZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5lbmRCYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MWUwYjA0LCAwLjcyKS5zZXRPcmlnaW4oMC41KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMuZW5kQ2FyZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5lbmRUaXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTSElGVCBDT01QTEVURSEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZTA3ZCcsXG4gICAgICBzdHJva2U6ICcjNGYxYjBhJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmRTdGFyc1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTI2MDVcdTI2MDVcdTI2MDUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZDAzYicsXG4gICAgICBzdHJva2U6ICcjNWUyODA5JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmRTdGF0c1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmMmQ4JyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnJlc3RhcnRCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbigwLCAwLCAyMTAsIDU0LCAnUExBWSBBR0FJTicsIDB4MjY3YzQ2LCAweDk5ZjBiMCwgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICB9LCA2Mik7XG5cbiAgICB0aGlzLmVuZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5lbmRCYWNrZHJvcCxcbiAgICAgIHRoaXMuZW5kQ2FyZEdmeCxcbiAgICAgIHRoaXMuZW5kVGl0bGVUZXh0LFxuICAgICAgdGhpcy5lbmRTdGFyc1RleHQsXG4gICAgICB0aGlzLmVuZFN0YXRzVGV4dCxcbiAgICAgIHRoaXMucmVzdGFydEJ0bi5jb250YWluZXIsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGJhc2VDb2xvcjogbnVtYmVyLFxuICAgIGJvcmRlckNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgICBkZXB0aDogbnVtYmVyXG4gICk6IEJ1dHRvbk9iaiB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpLnNldERlcHRoKGRlcHRoKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIHRleHQsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmOWViJyxcbiAgICAgIHN0cm9rZTogJyMyZDEyMDYnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWxdKTtcbiAgICBjb25zdCBidG46IEJ1dHRvbk9iaiA9IHtcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGJnLFxuICAgICAgbGFiZWwsXG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgICBiYXNlQ29sb3IsXG4gICAgICBib3JkZXJDb2xvcixcbiAgICB9O1xuXG4gICAgdGhpcy5kcmF3QnV0dG9uKGJ0biwgZmFsc2UpO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgaWYgKGJ0bi5lbmFibGVkKSB0aGlzLmRyYXdCdXR0b24oYnRuLCB0cnVlKTtcbiAgICB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdCdXR0b24oYnRuLCBmYWxzZSk7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICghYnRuLmVuYWJsZWQpIHJldHVybjtcbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgwLjk1KTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgxKTtcbiAgICB9KTtcblxuICAgIHJldHVybiBidG47XG4gIH1cblxuICBwcml2YXRlIGRyYXdCdXR0b24oYnRuOiBCdXR0b25PYmosIGhvdmVyZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gYnRuLmJnO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBodyA9IGJ0bi53IC8gMjtcbiAgICBjb25zdCBoaCA9IGJ0bi5oIC8gMjtcbiAgICBjb25zdCByYWRpdXMgPSAxMjtcblxuICAgIC8vIFNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MjAwYzA0LCAwLjUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoICsgNCwgYnRuLncsIGJ0bi5oLCByYWRpdXMpO1xuXG4gICAgLy8gQm9keVxuICAgIGNvbnN0IGZpbGwgPSAhYnRuLmVuYWJsZWRcbiAgICAgID8gMHg1YzRhNDBcbiAgICAgIDogaG92ZXJlZFxuICAgICAgICA/IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVnZXJUb0NvbG9yKGJ0bi5iYXNlQ29sb3IpLmJyaWdodGVuKDE2KS5jb2xvclxuICAgICAgICA6IGJ0bi5iYXNlQ29sb3I7XG4gICAgZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWh3LCAtaGgsIGJ0bi53LCBidG4uaCwgcmFkaXVzKTtcblxuICAgIC8vIFRvcCB3YXJtIGhpZ2hsaWdodFxuICAgIGlmIChidG4uZW5hYmxlZCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMTYpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWh3ICsgMywgLWhoICsgMiwgYnRuLncgLSA2LCBidG4uaCAqIDAuNDIsIHJhZGl1cyAtIDIpO1xuICAgIH1cblxuICAgIC8vIEJvcmRlclxuICAgIGcubGluZVN0eWxlKDIuNSwgYnRuLmVuYWJsZWQgPyBidG4uYm9yZGVyQ29sb3IgOiAweDgwNzA2NywgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgYnRuLncsIGJ0bi5oLCByYWRpdXMpO1xuXG4gICAgYnRuLmxhYmVsLnNldEFscGhhKGJ0bi5lbmFibGVkID8gMSA6IDAuNik7XG4gIH1cblxuICBwcml2YXRlIHNldEJ1dHRvbkVuYWJsZWQoYnRuOiBCdXR0b25PYmosIGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBidG4uZW5hYmxlZCA9IGVuYWJsZWQ7XG4gICAgdGhpcy5kcmF3QnV0dG9uKGJ0biwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIC8vIFBhbiBjdXR0aW5nIGludGVyYWN0aW9uXG4gICAgdGhpcy5wYW5IaXRab25lLm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2N1dHRpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnBvaW50ZXJIb3ZlcmluZ1BhbiA9IHRydWU7XG4gICAgICB0aGlzLnVwZGF0ZUhvdmVyQ3V0Q29vcmRzKHAueCwgcC55KTtcbiAgICAgIHRoaXMucmVkcmF3Q3V0T3ZlcmxheXMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucGFuSGl0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckhvdmVyaW5nUGFuID0gZmFsc2U7XG4gICAgICB0aGlzLnJlZHJhd0N1dE92ZXJsYXlzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBhbkhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnY3V0dGluZycpIHJldHVybjtcbiAgICAgIGtpdGNoZW5BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wb2ludGVySG92ZXJpbmdQYW4gPSB0cnVlO1xuICAgICAgdGhpcy51cGRhdGVIb3ZlckN1dENvb3JkcyhwLngsIHAueSk7XG4gICAgICB0aGlzLnBsYWNlQ3V0QXRIb3ZlcigpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgZHJhZyBmb3Igc2xpY2VzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVEcmFnU2xpY2UpIHJldHVybjtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMuZHJhZ1N0YXJ0WCwgdGhpcy5kcmFnU3RhcnRZLCBwLngsIHAueSk7XG4gICAgICBpZiAoZGlzdCA+IDgpIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYWN0aXZlRHJhZ1NsaWNlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVEcmFnU2xpY2UpIHJldHVybjtcbiAgICAgIGNvbnN0IHNsaWNlID0gdGhpcy5hY3RpdmVEcmFnU2xpY2U7XG4gICAgICB0aGlzLmFjdGl2ZURyYWdTbGljZSA9IG51bGw7XG4gICAgICBzbGljZS5jb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgICBzbGljZS5jb250YWluZXIuc2V0RGVwdGgoMTEpO1xuXG4gICAgICBjb25zdCBkaXN0VG9QbGF0ZSA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocC54LCBwLnksIHRoaXMubS5wbGF0ZVgsIHRoaXMubS5wbGF0ZVkpO1xuICAgICAgY29uc3QgZHJvcHBlZE9uUGxhdGUgPSBkaXN0VG9QbGF0ZSA8PSB0aGlzLm0ucGxhdGVSYWRpdXMgKiAxLjE4O1xuXG4gICAgICBpZiAoIXRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICAgIC8vIFF1aWNrIHRhcCB0b2dnbGVzIHNsaWNlIGJldHdlZW4gcGFuIGFuZCBwbGF0ZSBmb3IgZWZmb3J0bGVzcyBtb2JpbGUgJiBkZXNrdG9wIHBsYXkhXG4gICAgICAgIGlmIChzbGljZS5vblBsYXRlKSB7XG4gICAgICAgICAgdGhpcy5yZXR1cm5TbGljZVRvUGFuKHNsaWNlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBsYWNlU2xpY2VPblBsYXRlKHNsaWNlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChkcm9wcGVkT25QbGF0ZSkge1xuICAgICAgICB0aGlzLnBsYWNlU2xpY2VPblBsYXRlKHNsaWNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmV0dXJuU2xpY2VUb1BhbihzbGljZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdjdXR0aW5nJykge1xuICAgICAgICB0aGlzLnJ1bkZhaXJuZXNzQ2hlY2soKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3NlcnZpbmcnKSB7XG4gICAgICAgIHRoaXMucmluZ0JlbGxBbmRTZXJ2ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2N1dHRpbmcnKSB7XG4gICAgICAgIHRoaXMucnVuRmFpcm5lc3NDaGVjaygpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc2VydmluZycpIHtcbiAgICAgICAgdGhpcy5yaW5nQmVsbEFuZFNlcnZlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1aJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ2N1dHRpbmcnKSB7XG4gICAgICAgIHRoaXMudW5kb0xhc3RDdXQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnY3V0dGluZycpIHtcbiAgICAgICAgaWYgKHRoaXMuZ2V0Q3VycmVudE9yZGVyKCkuc2hhcGUgPT09ICdyZWN0Jykge1xuICAgICAgICAgIHRoaXMucmVjdEN1dE1vZGUgPSB0aGlzLnJlY3RDdXRNb2RlID09PSAndmVydGljYWwnID8gJ2hvcml6b250YWwnIDogJ3ZlcnRpY2FsJztcbiAgICAgICAgICB0aGlzLm9yaWVudEJ0bi5sYWJlbC5zZXRUZXh0KHRoaXMucmVjdEN1dE1vZGUgPT09ICd2ZXJ0aWNhbCcgPyAnQ1VUOiBWRVJUIHwnIDogJ0NVVDogSE9SSVogXHUyMDE0Jyk7XG4gICAgICAgICAga2l0Y2hlbkF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgICAgdGhpcy5yZWRyYXdDdXRPdmVybGF5cygpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRPcmRlcigpOiBPcmRlclNwZWMge1xuICAgIHJldHVybiBTSElGVF9PUkRFUlNbTWF0aC5taW4odGhpcy5vcmRlckluZGV4LCBTSElGVF9PUkRFUlMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICBraXRjaGVuQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBraXRjaGVuQXVkaW8ucGxheSgnZG91Z2gnKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5wYXRpZW5jZSA9IHRoaXMubWF4UGF0aWVuY2U7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMucHJpc3RpbmVDb3VudCA9IDA7XG4gICAgdGhpcy5taXN0YWtlc09uT3JkZXIgPSAwO1xuICAgIHRoaXMuY29uc2VjdXRpdmVNaXN0YWtlcyA9IDA7XG4gICAgdGhpcy5jbGVhbnVwVGltZXIgPSAwO1xuXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmVuZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNsZWFudXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmxvYWRPcmRlcigwLCB0cnVlKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE9yZGVyKGlkeDogbnVtYmVyLCBwbGF5QXVkaW86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVySW5kZXggPSBpZHg7XG4gICAgdGhpcy5waGFzZSA9ICdjdXR0aW5nJztcbiAgICB0aGlzLm1pc3Rha2VzT25PcmRlciA9IDA7XG4gICAgdGhpcy5zcG9rZUFuZ2xlcyA9IFtdO1xuICAgIHRoaXMudkN1dHMgPSBbXTtcbiAgICB0aGlzLmhDdXRzID0gW107XG4gICAgdGhpcy5jdXRIaXN0b3J5ID0gW107XG4gICAgdGhpcy5yZWN0Q3V0TW9kZSA9ICd2ZXJ0aWNhbCc7XG4gICAgdGhpcy5vcmllbnRCdG4ubGFiZWwuc2V0VGV4dCgnQ1VUOiBWRVJUIHwnKTtcbiAgICB0aGlzLmxhc3RFdmFsdWF0aW9uID0gbnVsbDtcbiAgICB0aGlzLmZhaWxIaWdobGlnaHRUaW1lciA9IDA7XG4gICAgdGhpcy5mYWlsU2xpY2VJbmRpY2VzID0gW107XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmRlc3Ryb3lTbGljZXMoKTtcblxuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICB0aGlzLnBpenphU3ByaXRlLnNldFRleHR1cmUob3JkZXIudGV4dHVyZSkuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKTtcblxuICAgIC8vIFVwZGF0ZSB0aWNrZXRcbiAgICB0aGlzLnRpY2tldFRpdGxlVGV4dC5zZXRUZXh0KG9yZGVyLnRpdGxlKTtcbiAgICB0aGlzLnRpY2tldFBhbkJhZGdlLnNldFRleHQob3JkZXIuc2hhcGUgPT09ICdyb3VuZCcgPyAnUk9VTkQgUElFJyA6ICdSRUNUQU5HVUxBUiBQQU4nKTtcbiAgICB0aGlzLnRpY2tldE51bVRleHQuc2V0VGV4dChTdHJpbmcob3JkZXIubnVtZXJhdG9yKSk7XG4gICAgdGhpcy50aWNrZXREZW5UZXh0LnNldFRleHQoU3RyaW5nKG9yZGVyLmRlbm9taW5hdG9yKSk7XG4gICAgdGhpcy50aWNrZXRTdWJUZXh0LnNldFRleHQoXG4gICAgICBgU2VydmUgJHtvcmRlci5udW1lcmF0b3J9ICR7b3JkZXIubnVtZXJhdG9yID09PSAxID8gJ3NsaWNlJyA6ICdzbGljZXMnfSBvZiAxLyR7b3JkZXIuZGVub21pbmF0b3J9YFxuICAgICk7XG5cbiAgICAvLyBDcml0aWMgY2FsbSBleHByZXNzaW9uXG4gICAgdGhpcy5zZXRDcml0aWNSZWFjdGlvbigwLCBDUklUSUNfUVVJUFMud2FpdGluZ1tpZHggJSBDUklUSUNfUVVJUFMud2FpdGluZy5sZW5ndGhdKTtcblxuICAgIC8vIFN0ZXAgYmFubmVyXG4gICAgdGhpcy5yZWRyYXdTdGVwQmFubmVyKFxuICAgICAgb3JkZXIuc2hhcGUgPT09ICdyb3VuZCdcbiAgICAgICAgPyBgU1RFUCAxOiBUYXAgcGl6emEgdG8gcGxhY2UgJHtvcmRlci5kZW5vbWluYXRvcn0gZXF1YWwgcmFkaWFsIGN1dHMgKDEvJHtvcmRlci5kZW5vbWluYXRvcn0pYFxuICAgICAgICA6IGBTVEVQIDE6IFBsYWNlIGN1dHMgdG8gc3BsaXQgaW50byAke29yZGVyLmRlbm9taW5hdG9yfSBlcXVhbCBzbGljZXMgKDEvJHtvcmRlci5kZW5vbWluYXRvcn0pYFxuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgZG91Z2ggYXJyaXZhbCBib3VuY2VcbiAgICBpZiAocGxheUF1ZGlvKSB7XG4gICAgICBraXRjaGVuQXVkaW8ucGxheSgnZG91Z2gnKTtcbiAgICAgIHRoaXMucGl6emFTcHJpdGUuc2V0U2NhbGUoMC4yKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMucGl6emFTcHJpdGUsXG4gICAgICAgIHNjYWxlWDogdGhpcy5nZXRQaXp6YVNjYWxlWCgpLFxuICAgICAgICBzY2FsZVk6IHRoaXMuZ2V0UGl6emFTY2FsZVkoKSxcbiAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy51cGRhdGVDdXR0aW5nQnV0dG9ucygpO1xuICAgIHRoaXMudXBkYXRlUGxhdGVDb3VudGVyKCk7XG4gICAgdGhpcy5yZWRyYXdDdXRPdmVybGF5cygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlckN1dENvb3JkcyhweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JvdW5kJykge1xuICAgICAgY29uc3QgcmF3ID0gTWF0aC5hdGFuMihweSAtIHRoaXMubS5wYW5ZLCBweCAtIHRoaXMubS5wYW5YKTtcbiAgICAgIHRoaXMuaG92ZXJBbmdsZSA9IHNuYXBSYWRpYWxBbmdsZShyYXcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBsZWZ0ID0gdGhpcy5tLnBhblggLSB0aGlzLm0ucmVjdFcgLyAyO1xuICAgICAgY29uc3QgdG9wID0gdGhpcy5tLnBhblkgLSB0aGlzLm0ucmVjdEggLyAyO1xuICAgICAgdGhpcy5ob3Zlck5vcm1YID0gc25hcFJlY3RDb29yZCgocHggLSBsZWZ0KSAvIHRoaXMubS5yZWN0Vyk7XG4gICAgICB0aGlzLmhvdmVyTm9ybVkgPSBzbmFwUmVjdENvb3JkKChweSAtIHRvcCkgLyB0aGlzLm0ucmVjdEgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VDdXRBdEhvdmVyKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBpZiAob3JkZXIuc2hhcGUgPT09ICdyb3VuZCcpIHtcbiAgICAgIGNvbnN0IGFuZyA9IG5vcm1hbGl6ZUFuZ2xlKHRoaXMuaG92ZXJBbmdsZSk7XG4gICAgICAvLyBBdm9pZCBkdXBsaWNhdGUgc3Bva2VzIHdpdGhpbiA2IGRlZ3JlZXNcbiAgICAgIGZvciAoY29uc3QgZXhpc3Rpbmcgb2YgdGhpcy5zcG9rZUFuZ2xlcykge1xuICAgICAgICBjb25zdCBkaWZmID0gTWF0aC5hYnMoTWF0aC5hdGFuMihNYXRoLnNpbihhbmcgLSBleGlzdGluZyksIE1hdGguY29zKGFuZyAtIGV4aXN0aW5nKSkpO1xuICAgICAgICBpZiAoZGlmZiA8IDAuMTEpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNwb2tlQW5nbGVzLmxlbmd0aCA+PSAxMikgcmV0dXJuO1xuICAgICAgdGhpcy5zcG9rZUFuZ2xlcy5wdXNoKGFuZyk7XG4gICAgICB0aGlzLmN1dEhpc3RvcnkucHVzaCh7IHR5cGU6ICdzcG9rZScgfSk7XG4gICAgICBraXRjaGVuQXVkaW8ucGxheSgnY3V0JywgeyBqaXR0ZXI6IDAuMDggfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLnJlY3RDdXRNb2RlID09PSAndmVydGljYWwnKSB7XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLmhvdmVyTm9ybVg7XG4gICAgICAgIGlmICh0aGlzLnZDdXRzLnNvbWUoKHYpID0+IE1hdGguYWJzKHYgLSB4KSA8IDAuMDQ1KSkgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy52Q3V0cy5sZW5ndGggPj0gNykgcmV0dXJuO1xuICAgICAgICB0aGlzLnZDdXRzLnB1c2goeCk7XG4gICAgICAgIHRoaXMuY3V0SGlzdG9yeS5wdXNoKHsgdHlwZTogJ3YnIH0pO1xuICAgICAgICBraXRjaGVuQXVkaW8ucGxheSgnY3V0JywgeyBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB5ID0gdGhpcy5ob3Zlck5vcm1ZO1xuICAgICAgICBpZiAodGhpcy5oQ3V0cy5zb21lKChoKSA9PiBNYXRoLmFicyhoIC0geSkgPCAwLjA0NSkpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuaEN1dHMubGVuZ3RoID49IDUpIHJldHVybjtcbiAgICAgICAgdGhpcy5oQ3V0cy5wdXNoKHkpO1xuICAgICAgICB0aGlzLmN1dEhpc3RvcnkucHVzaCh7IHR5cGU6ICdoJyB9KTtcbiAgICAgICAga2l0Y2hlbkF1ZGlvLnBsYXkoJ2N1dCcsIHsgaml0dGVyOiAwLjA4IH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZmFpbEhpZ2hsaWdodFRpbWVyID0gMDtcbiAgICB0aGlzLmZhaWxTbGljZUluZGljZXMgPSBbXTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVTZW5zb3JQcmV2aWV3KCk7XG4gICAgdGhpcy51cGRhdGVDdXR0aW5nQnV0dG9ucygpO1xuICAgIHRoaXMucmVkcmF3Q3V0T3ZlcmxheXMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5kb0xhc3RDdXQoKTogdm9pZCB7XG4gICAgY29uc3QgbGFzdCA9IHRoaXMuY3V0SGlzdG9yeS5wb3AoKTtcbiAgICBpZiAoIWxhc3QpIHJldHVybjtcbiAgICBpZiAobGFzdC50eXBlID09PSAnc3Bva2UnKSB0aGlzLnNwb2tlQW5nbGVzLnBvcCgpO1xuICAgIGVsc2UgaWYgKGxhc3QudHlwZSA9PT0gJ3YnKSB0aGlzLnZDdXRzLnBvcCgpO1xuICAgIGVsc2UgaWYgKGxhc3QudHlwZSA9PT0gJ2gnKSB0aGlzLmhDdXRzLnBvcCgpO1xuXG4gICAga2l0Y2hlbkF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5mYWlsSGlnaGxpZ2h0VGltZXIgPSAwO1xuICAgIHRoaXMuZmFpbFNsaWNlSW5kaWNlcyA9IFtdO1xuICAgIHRoaXMudXBkYXRlTGl2ZVNlbnNvclByZXZpZXcoKTtcbiAgICB0aGlzLnVwZGF0ZUN1dHRpbmdCdXR0b25zKCk7XG4gICAgdGhpcy5yZWRyYXdDdXRPdmVybGF5cygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbEN1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3V0SGlzdG9yeS5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLnNwb2tlQW5nbGVzID0gW107XG4gICAgdGhpcy52Q3V0cyA9IFtdO1xuICAgIHRoaXMuaEN1dHMgPSBbXTtcbiAgICB0aGlzLmN1dEhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLmZhaWxIaWdobGlnaHRUaW1lciA9IDA7XG4gICAgdGhpcy5mYWlsU2xpY2VJbmRpY2VzID0gW107XG4gICAga2l0Y2hlbkF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy51cGRhdGVMaXZlU2Vuc29yUHJldmlldygpO1xuICAgIHRoaXMudXBkYXRlQ3V0dGluZ0J1dHRvbnMoKTtcbiAgICB0aGlzLnJlZHJhd0N1dE92ZXJsYXlzKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlQ3VycmVudEN1dHMoKTogRmFpcm5lc3NFdmFsdWF0aW9uIHtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgaWYgKG9yZGVyLnNoYXBlID09PSAncm91bmQnKSB7XG4gICAgICBjb25zdCBzbGljZXMgPSBidWlsZFJvdW5kU2xpY2VzKHRoaXMuc3Bva2VBbmdsZXMpO1xuICAgICAgcmV0dXJuIGV2YWx1YXRlRmFpcm5lc3MoXG4gICAgICAgIHNsaWNlcy5tYXAoKHMpID0+IHMuYXJlYVJhdGlvKSxcbiAgICAgICAgb3JkZXIuZGVub21pbmF0b3JcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNsaWNlcyA9IGJ1aWxkUmVjdFNsaWNlcyh0aGlzLnZDdXRzLCB0aGlzLmhDdXRzKTtcbiAgICAgIHJldHVybiBldmFsdWF0ZUZhaXJuZXNzKFxuICAgICAgICBzbGljZXMubWFwKChzKSA9PiBzLmFyZWFSYXRpbyksXG4gICAgICAgIG9yZGVyLmRlbm9taW5hdG9yXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGl2ZVNlbnNvclByZXZpZXcoKTogdm9pZCB7XG4gICAgY29uc3QgZXZhbFJlcyA9IHRoaXMuZXZhbHVhdGVDdXJyZW50Q3V0cygpO1xuICAgIHRoaXMubGFzdEV2YWx1YXRpb24gPSBldmFsUmVzO1xuXG4gICAgbGV0IGNvbG9yID0gMHg1YzM3MjA7XG4gICAgbGV0IHRleHQgPSAnRmFpcm5lc3MgU2Vuc29yOiBQbGFjZSBjdXRzJztcbiAgICBpZiAoZXZhbFJlcy5zbGljZUNvdW50ID49IDIpIHtcbiAgICAgIGlmIChldmFsUmVzLmlzRXF1YWxBcmVhICYmIGV2YWxSZXMubWF0Y2hlc0Rlbm9taW5hdG9yKSB7XG4gICAgICAgIGNvbG9yID0gMHgxZjZlM2Q7XG4gICAgICAgIHRleHQgPSBgU2Vuc29yOiAke2V2YWxSZXMuc2xpY2VDb3VudH0gRXF1YWwgMS8ke2V2YWxSZXMuc2xpY2VDb3VudH0gU2xpY2VzIWA7XG4gICAgICB9IGVsc2UgaWYgKGV2YWxSZXMuaXNFcXVhbEFyZWEpIHtcbiAgICAgICAgY29sb3IgPSAweDhhNWIxNDtcbiAgICAgICAgdGV4dCA9IGBTZW5zb3I6ICR7ZXZhbFJlcy5zbGljZUNvdW50fSBFcXVhbCBTbGljZXMgKE5lZWQgJHt0aGlzLmdldEN1cnJlbnRPcmRlcigpLmRlbm9taW5hdG9yfSlgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29sb3IgPSAweDhmMjIxODtcbiAgICAgICAgdGV4dCA9IGBTZW5zb3I6ICR7ZXZhbFJlcy5zbGljZUNvdW50fSBTbGljZXMgXHUyMDE0IFVuZXF1YWwgQXJlYXMhYDtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5kcmF3U2Vuc29yUGlsbChjb2xvciwgdGV4dCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZW5zb3JQaWxsKGZpbGxDb2xvcjogbnVtYmVyLCB0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNlbnNvclBpbGxUZXh0LnNldFRleHQodGV4dCk7XG4gICAgY29uc3QgcHcgPSBNYXRoLm1heCgyNDAgKiB0aGlzLm0ucywgdGhpcy5zZW5zb3JQaWxsVGV4dC53aWR0aCArIDI4KTtcbiAgICBjb25zdCBwaCA9IDMwICogdGhpcy5tLnM7XG4gICAgY29uc3QgeCA9IHRoaXMubS5wYW5YO1xuICAgIGNvbnN0IHkgPSB0aGlzLm0ucGFuWSArICh0aGlzLmdldEN1cnJlbnRPcmRlcigpLnNoYXBlID09PSAncm91bmQnID8gdGhpcy5tLnBhblJhZGl1cyA6IHRoaXMubS5yZWN0SCAvIDIpICsgMjYgKiB0aGlzLm0ucztcblxuICAgIHRoaXMuc2Vuc29yUGlsbFRleHQuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgdGhpcy5zZW5zb3JQaWxsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5zZW5zb3JQaWxsR2Z4LmZpbGxTdHlsZShmaWxsQ29sb3IsIDAuOTQpO1xuICAgIHRoaXMuc2Vuc29yUGlsbEdmeC5maWxsUm91bmRlZFJlY3QoeCAtIHB3IC8gMiwgeSAtIHBoIC8gMiwgcHcsIHBoLCBwaCAvIDIpO1xuICAgIHRoaXMuc2Vuc29yUGlsbEdmeC5saW5lU3R5bGUoMiwgMHhmZmUyYTYsIDAuODUpO1xuICAgIHRoaXMuc2Vuc29yUGlsbEdmeC5zdHJva2VSb3VuZGVkUmVjdCh4IC0gcHcgLyAyLCB5IC0gcGggLyAyLCBwdywgcGgsIHBoIC8gMik7XG4gIH1cblxuICBwcml2YXRlIHJ1bkZhaXJuZXNzQ2hlY2soKTogdm9pZCB7XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGNvbnN0IGV2YWxSZXMgPSB0aGlzLmV2YWx1YXRlQ3VycmVudEN1dHMoKTtcbiAgICB0aGlzLmxhc3RFdmFsdWF0aW9uID0gZXZhbFJlcztcblxuICAgIGlmIChldmFsUmVzLnNsaWNlQ291bnQgPCAyKSB7XG4gICAgICB0aGlzLmRyYXdTZW5zb3JQaWxsKDB4OGE1YjE0LCAnUGxhY2UgYXQgbGVhc3QgMiBzbGljZXMgZmlyc3QhJyk7XG4gICAgICBraXRjaGVuQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBWaXN1YWwgZmFpcm5lc3Mgc2NhbiBzd2VlcCBhbmltYXRpb25cbiAgICB0aGlzLnBsYXlTZW5zb3JTd2VlcChldmFsUmVzLmlzRXF1YWxBcmVhICYmIGV2YWxSZXMubWF0Y2hlc0Rlbm9taW5hdG9yKTtcblxuICAgIGlmICghZXZhbFJlcy5pc0VxdWFsQXJlYSkge1xuICAgICAgLy8gSW1tZWRpYXRlIEZhaXJuZXNzIEZhaWx1cmUhXG4gICAgICBraXRjaGVuQXVkaW8ucGxheSgnZmFpckZhaWwnKTtcbiAgICAgIHRoaXMubWlzdGFrZXNPbk9yZGVyKys7XG4gICAgICB0aGlzLmNvbnNlY3V0aXZlTWlzdGFrZXMrKztcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMucGF0aWVuY2UgPSBNYXRoLm1heCgwLCB0aGlzLnBhdGllbmNlIC0gMTYpO1xuICAgICAgdGhpcy5mYWlsSGlnaGxpZ2h0VGltZXIgPSAxLjY7XG4gICAgICB0aGlzLmZhaWxTbGljZUluZGljZXMgPSBldmFsUmVzLnVuZXF1YWxJbmRpY2VzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBldmFsUmVzLnVuZXF1YWxJbmRpY2VzXG4gICAgICAgIDogQXJyYXkuZnJvbSh7IGxlbmd0aDogZXZhbFJlcy5zbGljZUNvdW50IH0sIChfLCBpKSA9PiBpKTtcblxuICAgICAgdGhpcy5kcmF3U2Vuc29yUGlsbCgweGE2MWQxNCwgZXZhbFJlcy5tZXNzYWdlKTtcbiAgICAgIHRoaXMuc2V0Q3JpdGljUmVhY3Rpb24oXG4gICAgICAgIHRoaXMucGF0aWVuY2UgPCAzNSA/IDMgOiAyLFxuICAgICAgICBDUklUSUNfUVVJUFMudW5lcXVhbFt0aGlzLm1pc3Rha2VzT25PcmRlciAlIENSSVRJQ19RVUlQUy51bmVxdWFsLmxlbmd0aF1cbiAgICAgICk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA2KTtcbiAgICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICAgICAgdGhpcy5yZWRyYXdDdXRPdmVybGF5cygpO1xuXG4gICAgICBpZiAodGhpcy5wYXRpZW5jZSA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gUmVwZWF0ZWQgbWlzdGFrZXMgdHJpZ2dlciBicmllZiBydXNoLWhvdXIgY2xlYW51cCBkZWxheVxuICAgICAgaWYgKHRoaXMuY29uc2VjdXRpdmVNaXN0YWtlcyA+PSAyKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNsZWFudXBEZWxheSgpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCFldmFsUmVzLm1hdGNoZXNEZW5vbWluYXRvcikge1xuICAgICAgLy8gRXF1YWwgYXJlYSwgYnV0IHdyb25nIHVuaXQtZnJhY3Rpb24gZGVub21pbmF0b3IhXG4gICAgICBraXRjaGVuQXVkaW8ucGxheSgnZmFpckZhaWwnKTtcbiAgICAgIHRoaXMubWlzdGFrZXNPbk9yZGVyKys7XG4gICAgICB0aGlzLnBhdGllbmNlID0gTWF0aC5tYXgoMCwgdGhpcy5wYXRpZW5jZSAtIDgpO1xuICAgICAgdGhpcy5kcmF3U2Vuc29yUGlsbCgweDlhNWMwZiwgZXZhbFJlcy5tZXNzYWdlKTtcbiAgICAgIHRoaXMuc2V0Q3JpdGljUmVhY3Rpb24oMiwgQ1JJVElDX1FVSVBTLndyb25nRGVub21bdGhpcy5taXN0YWtlc09uT3JkZXIgJSBDUklUSUNfUVVJUFMud3JvbmdEZW5vbS5sZW5ndGhdKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICAgICAgaWYgKHRoaXMucGF0aWVuY2UgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU1VDQ0VTUyEgUGFydGl0aW9uIGlzIGVxdWFsLWFyZWEgYW5kIG1hdGNoZXMgdGFyZ2V0IGRlbm9taW5hdG9yIVxuICAgIGtpdGNoZW5BdWRpby5wbGF5KCdmYWlyUGFzcycpO1xuICAgIHRoaXMuY29uc2VjdXRpdmVNaXN0YWtlcyA9IDA7XG4gICAgdGhpcy5waGFzZSA9ICdzZXJ2aW5nJztcbiAgICB0aGlzLmRyYXdTZW5zb3JQaWxsKDB4MWY3YTNmLCBldmFsUmVzLm1lc3NhZ2UpO1xuICAgIHRoaXMuc2V0Q3JpdGljUmVhY3Rpb24oMSwgYEJlbGxpc3NpbW8hIE5vdyBzZXJ2ZSAke29yZGVyLm51bWVyYXRvcn0vJHtvcmRlci5kZW5vbWluYXRvcn0hYCk7XG4gICAgdGhpcy5yZWRyYXdTdGVwQmFubmVyKFxuICAgICAgYFNURVAgMjogRHJhZyBvciB0YXAgJHtvcmRlci5udW1lcmF0b3J9ICR7b3JkZXIubnVtZXJhdG9yID09PSAxID8gJ3NsaWNlJyA6ICdzbGljZXMnfSAoMS8ke29yZGVyLmRlbm9taW5hdG9yfSkgdG8gcGxhdGUsIHRoZW4gU2VydmUhYFxuICAgICk7XG5cbiAgICB0aGlzLnNwYXduSW50ZXJhY3RpdmVTbGljZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUN1dHRpbmdCdXR0b25zKCk7XG4gICAgdGhpcy51cGRhdGVQbGF0ZUNvdW50ZXIoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNlbnNvclN3ZWVwKHBhc3NlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yID0gcGFzc2VkID8gMHg1MmZmODggOiAweGZmNDIzODtcbiAgICBjb25zdCBvYmogPSB7IHQ6IDAgfTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogb2JqLFxuICAgICAgdDogMSxcbiAgICAgIGR1cmF0aW9uOiAzNjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvblVwZGF0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNlbnNvclN3ZWVwR2Z4LmNsZWFyKCk7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBvYmoudCkgKiAwLjc1O1xuICAgICAgICBjb25zdCByID0gKHRoaXMubS5wYW5SYWRpdXMgKyAxNikgKiAoMC40ICsgMC43NSAqIG9iai50KTtcbiAgICAgICAgdGhpcy5zZW5zb3JTd2VlcEdmeC5saW5lU3R5bGUoNiAqICgxIC0gb2JqLnQgKiAwLjUpLCBjb2xvciwgYWxwaGEpO1xuICAgICAgICB0aGlzLnNlbnNvclN3ZWVwR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLm0ucGFuWCwgdGhpcy5tLnBhblksIHIpO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zZW5zb3JTd2VlcEdmeC5jbGVhcigpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNsZWFudXBEZWxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2NsZWFudXAnO1xuICAgIHRoaXMuY2xlYW51cFRpbWVyID0gdGhpcy5jbGVhbnVwRHVyYXRpb247XG4gICAgdGhpcy5jb25zZWN1dGl2ZU1pc3Rha2VzID0gMDtcbiAgICBraXRjaGVuQXVkaW8ucGxheSgnY2xlYW51cCcpO1xuICAgIHRoaXMuc2V0Q3JpdGljUmVhY3Rpb24oMywgQ1JJVElDX1FVSVBTLmNsZWFudXBbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogQ1JJVElDX1FVSVBTLmNsZWFudXAubGVuZ3RoKV0pO1xuICAgIHRoaXMuY2xlYW51cENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudXBkYXRlQ3V0dGluZ0J1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25JbnRlcmFjdGl2ZVNsaWNlcygpOiB2b2lkIHtcbiAgICB0aGlzLmRlc3Ryb3lTbGljZXMoKTtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgY29uc3QgdWlkID0gU3RyaW5nKCsrdGhpcy5zbGljZUdlbkNvdW50ZXIpO1xuXG4gICAgdGhpcy5waXp6YVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmN1dE92ZXJsYXlHZnguY2xlYXIoKTtcblxuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JvdW5kJykge1xuICAgICAgY29uc3QgZ2VvcyA9IGJ1aWxkUm91bmRTbGljZXModGhpcy5zcG9rZUFuZ2xlcyk7XG4gICAgICBjb25zdCBkaWEgPSB0aGlzLm0ucGFuUmFkaXVzICogMjtcbiAgICAgIGZvciAoY29uc3QgZ2VvIG9mIGdlb3MpIHtcbiAgICAgICAgY29uc3QgcmVzID0gY3JlYXRlUm91bmRTbGljZVRleHR1cmUodGhpcywgb3JkZXIudGV4dHVyZSwgZ2VvLCBkaWEsIHVpZCk7XG4gICAgICAgIC8vIFNsaWdodGx5IHNlcGFyYXRlIHNsaWNlcyByYWRpYWxseSBieSA1cHggc28gdGhlIGN1dCBmZWVscyBzdXBlciBjcmlzcFxuICAgICAgICBjb25zdCBzZXAgPSA1ICogdGhpcy5tLnM7XG4gICAgICAgIGNvbnN0IGh4ID0gdGhpcy5tLnBhblggKyBNYXRoLmNvcyhnZW8ubWlkQW5nbGUpICogc2VwO1xuICAgICAgICBjb25zdCBoeSA9IHRoaXMubS5wYW5ZICsgTWF0aC5zaW4oZ2VvLm1pZEFuZ2xlKSAqIHNlcDtcbiAgICAgICAgY29uc3QgYmFkZ2VMb2NhbFggPSByZXMub2Zmc2V0WDtcbiAgICAgICAgY29uc3QgYmFkZ2VMb2NhbFkgPSByZXMub2Zmc2V0WTtcbiAgICAgICAgdGhpcy5jcmVhdGVTbGljZUVudGl0eShnZW8uaW5kZXgsIHJlcy5rZXksIGh4LCBoeSwgYmFkZ2VMb2NhbFgsIGJhZGdlTG9jYWxZLCBvcmRlci5kZW5vbWluYXRvciwgZ2VvLnNwYW4pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBnZW9zID0gYnVpbGRSZWN0U2xpY2VzKHRoaXMudkN1dHMsIHRoaXMuaEN1dHMpO1xuICAgICAgZm9yIChjb25zdCBnZW8gb2YgZ2Vvcykge1xuICAgICAgICBjb25zdCByZXMgPSBjcmVhdGVSZWN0U2xpY2VUZXh0dXJlKHRoaXMsIG9yZGVyLnRleHR1cmUsIGdlbywgdGhpcy5tLnJlY3RXLCB0aGlzLm0ucmVjdEgsIHVpZCk7XG4gICAgICAgIGNvbnN0IGh4ID0gdGhpcy5tLnBhblggKyByZXMub2Zmc2V0WCAqIDEuMDQ7XG4gICAgICAgIGNvbnN0IGh5ID0gdGhpcy5tLnBhblkgKyByZXMub2Zmc2V0WSAqIDEuMDQ7XG4gICAgICAgIHRoaXMuY3JlYXRlU2xpY2VFbnRpdHkoZ2VvLmluZGV4LCByZXMua2V5LCBoeCwgaHksIDAsIDAsIG9yZGVyLmRlbm9taW5hdG9yLCAwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNsaWNlRW50aXR5KFxuICAgIGluZGV4OiBudW1iZXIsXG4gICAgdGV4S2V5OiBzdHJpbmcsXG4gICAgaG9tZVg6IG51bWJlcixcbiAgICBob21lWTogbnVtYmVyLFxuICAgIGJhZGdlWDogbnVtYmVyLFxuICAgIGJhZGdlWTogbnVtYmVyLFxuICAgIGRlbm9taW5hdG9yOiBudW1iZXIsXG4gICAgX3NwYW46IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoaG9tZVgsIGhvbWVZKS5zZXREZXB0aCgxMSk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGV4S2V5KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYnIgPSBNYXRoLm1heCgxNiwgMjAgKiB0aGlzLm0ucyk7XG4gICAgYmFkZ2VCZy5maWxsU3R5bGUoMHhmZmY3ZTQsIDAuOTUpO1xuICAgIGJhZGdlQmcuZmlsbENpcmNsZShiYWRnZVgsIGJhZGdlWSwgYnIpO1xuICAgIGJhZGdlQmcubGluZVN0eWxlKDIuNSwgMHg3MzJjMTAsIDEpO1xuICAgIGJhZGdlQmcuc3Ryb2tlQ2lyY2xlKGJhZGdlWCwgYmFkZ2VZLCBicik7XG5cbiAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZC50ZXh0KGJhZGdlWCwgYmFkZ2VZLCBgMS8ke2Rlbm9taW5hdG9yfWAsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxMywgMTYgKiB0aGlzLm0ucykpfXB4YCxcbiAgICAgIGNvbG9yOiAnIzZiMWYwZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgYmFkZ2VCZywgYmFkZ2VUZXh0XSk7XG5cbiAgICAvLyBIaXQgYXJlYSBjZW50ZXJlZCBvbiB0aGUgc2xpY2UgYm9keSAoYXJvdW5kIGJhZGdlWCwgYmFkZ2VZKSBzbyB3ZWRnZXMgZG9uJ3Qgb3ZlcmxhcCBlYWNoIG90aGVyJ3MgaGl0Ym94ZXMhXG4gICAgY29uc3QgaGl0UiA9IE1hdGgubWF4KDI4LCA0MiAqIHRoaXMubS5zKTtcbiAgICBjb25zdCBoaXRDaXJjbGUgPSBuZXcgUGhhc2VyLkdlb20uQ2lyY2xlKGJhZGdlWCwgYmFkZ2VZLCBoaXRSKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoaGl0Q2lyY2xlLCBQaGFzZXIuR2VvbS5DaXJjbGUuQ29udGFpbnMpO1xuICAgIGlmIChjb250YWluZXIuaW5wdXQpIHtcbiAgICAgIGNvbnRhaW5lci5pbnB1dC5jdXJzb3IgPSAnZ3JhYic7XG4gICAgfVxuXG4gICAgY29uc3Qgc2xpY2VPYmo6IEludGVyYWN0aXZlU2xpY2UgPSB7XG4gICAgICBpbmRleCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHNwcml0ZSxcbiAgICAgIGJhZGdlQmcsXG4gICAgICBiYWRnZVRleHQsXG4gICAgICB0ZXhLZXksXG4gICAgICBob21lWCxcbiAgICAgIGhvbWVZLFxuICAgICAgb25QbGF0ZTogZmFsc2UsXG4gICAgICBwbGF0ZVNsb3Q6IC0xLFxuICAgIH07XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnc2VydmluZycpIHJldHVybjtcbiAgICAgIGtpdGNoZW5BdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAga2l0Y2hlbkF1ZGlvLnBsYXkoJ3BpY2snLCB7IGppdHRlcjogMC4wOCB9KTtcbiAgICAgIHRoaXMuYWN0aXZlRHJhZ1NsaWNlID0gc2xpY2VPYmo7XG4gICAgICB0aGlzLmRyYWdTdGFydFggPSBwLng7XG4gICAgICB0aGlzLmRyYWdTdGFydFkgPSBwLnk7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgY29udGFpbmVyLnNldERlcHRoKDI4KTtcbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgxLjA4KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpY2VzLnB1c2goc2xpY2VPYmopO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVNsaWNlT25QbGF0ZShzbGljZTogSW50ZXJhY3RpdmVTbGljZSk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBpZiAoIXNsaWNlLm9uUGxhdGUpIHtcbiAgICAgIHNsaWNlLm9uUGxhdGUgPSB0cnVlO1xuICAgICAgc2xpY2UucGxhdGVTbG90ID0gdGhpcy5nZXRTZXJ2ZWRDb3VudCgpIC0gMTtcbiAgICB9XG5cbiAgICBraXRjaGVuQXVkaW8ucGxheSgnZHJvcCcsIHsgaml0dGVyOiAwLjA2IH0pO1xuXG4gICAgLy8gQXJyYW5nZSBzZXJ2ZWQgc2xpY2VzIG5lYXRseSBvbiB0aGUgc2VydmluZyBwbGF0ZVxuICAgIGxldCB0YXJnZXRYID0gdGhpcy5tLnBsYXRlWDtcbiAgICBsZXQgdGFyZ2V0WSA9IHRoaXMubS5wbGF0ZVk7XG5cbiAgICBpZiAob3JkZXIuc2hhcGUgPT09ICdyb3VuZCcpIHtcbiAgICAgIC8vIFJvdW5kIHdlZGdlcyByZWFzc2VtYmxlIGNsZWFubHkgcmlnaHQgb24gdGhlIGNlcmFtaWMgcGxhdGUgY2VudGVyIVxuICAgICAgY29uc3Qgc2VwID0gMyAqIHRoaXMubS5zO1xuICAgICAgY29uc3QgZ2VvcyA9IGJ1aWxkUm91bmRTbGljZXModGhpcy5zcG9rZUFuZ2xlcyk7XG4gICAgICBjb25zdCBnZW8gPSBnZW9zW3NsaWNlLmluZGV4XTtcbiAgICAgIGNvbnN0IGFuZyA9IGdlbyA/IGdlby5taWRBbmdsZSA6IDA7XG4gICAgICB0YXJnZXRYID0gdGhpcy5tLnBsYXRlWCArIE1hdGguY29zKGFuZykgKiBzZXA7XG4gICAgICB0YXJnZXRZID0gdGhpcy5tLnBsYXRlWSArIE1hdGguc2luKGFuZykgKiBzZXA7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFJlY3Rhbmd1bGFyIHNsaWNlcyBhcnJhbmdlIG5lYXRseSBpbiBhIGNvbXBhY3QgZmFuL2dyaWQgb24gdGhlIHBsYXRlXG4gICAgICBjb25zdCBzZXJ2ZWQgPSB0aGlzLnNsaWNlcy5maWx0ZXIoKHMpID0+IHMub25QbGF0ZSk7XG4gICAgICBjb25zdCBjb2xzID0gTWF0aC5taW4oMywgTWF0aC5tYXgoMSwgTWF0aC5jZWlsKE1hdGguc3FydChzZXJ2ZWQubGVuZ3RoKSkpKTtcbiAgICAgIHNlcnZlZC5mb3JFYWNoKChzLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKGkgLyBjb2xzKTtcbiAgICAgICAgY29uc3QgYyA9IGkgJSBjb2xzO1xuICAgICAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKHNlcnZlZC5sZW5ndGggLyBjb2xzKTtcbiAgICAgICAgY29uc3Qgc3ggPSB0aGlzLm0ucGxhdGVYICsgKGMgLSAoY29scyAtIDEpIC8gMikgKiAodGhpcy5tLnBsYXRlUmFkaXVzICogMC41Nik7XG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5tLnBsYXRlWSArIChyIC0gKHJvd3MgLSAxKSAvIDIpICogKHRoaXMubS5wbGF0ZVJhZGl1cyAqIDAuNTIpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHMuY29udGFpbmVyLFxuICAgICAgICAgIHg6IHN4LFxuICAgICAgICAgIHk6IHN5LFxuICAgICAgICAgIHNjYWxlWDogMC42OCxcbiAgICAgICAgICBzY2FsZVk6IDAuNjgsXG4gICAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudXBkYXRlUGxhdGVDb3VudGVyKCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwbGF0ZVNjYWxlID0gKHRoaXMubS5wbGF0ZVJhZGl1cyAqIDAuODIpIC8gTWF0aC5tYXgoMSwgdGhpcy5tLnBhblJhZGl1cyk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNsaWNlLmNvbnRhaW5lcixcbiAgICAgIHg6IHRhcmdldFgsXG4gICAgICB5OiB0YXJnZXRZLFxuICAgICAgc2NhbGVYOiBwbGF0ZVNjYWxlLFxuICAgICAgc2NhbGVZOiBwbGF0ZVNjYWxlLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy51cGRhdGVQbGF0ZUNvdW50ZXIoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuU2xpY2VUb1BhbihzbGljZTogSW50ZXJhY3RpdmVTbGljZSk6IHZvaWQge1xuICAgIHNsaWNlLm9uUGxhdGUgPSBmYWxzZTtcbiAgICBzbGljZS5wbGF0ZVNsb3QgPSAtMTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc2xpY2UuY29udGFpbmVyLFxuICAgICAgeDogc2xpY2UuaG9tZVgsXG4gICAgICB5OiBzbGljZS5ob21lWSxcbiAgICAgIHNjYWxlWDogMSxcbiAgICAgIHNjYWxlWTogMSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy51cGRhdGVQbGF0ZUNvdW50ZXIoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2VydmVkQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zbGljZXMuZmlsdGVyKChzKSA9PiBzLm9uUGxhdGUpLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxhdGVDb3VudGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuZ2V0U2VydmVkQ291bnQoKTtcbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5waGFzZSA9PT0gJ3NlcnZpbmcnXG4gICAgICA/IGBPTiBQTEFURTogJHtjb3VudH0vJHtvcmRlci5kZW5vbWluYXRvcn1gXG4gICAgICA6IGBTRVJWSU5HIFBMQVRFYDtcbiAgICB0aGlzLnBsYXRlQ291bnRlclRleHQuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxMywgMTkgKiB0aGlzLm0ucykpfXB4YCk7XG4gICAgdGhpcy5wbGF0ZUNvdW50ZXJUZXh0LnNldFRleHQodGV4dCk7XG5cbiAgICBjb25zdCBwdyA9IE1hdGgubWF4KDE1MCAqIHRoaXMubS5zLCB0aGlzLnBsYXRlQ291bnRlclRleHQud2lkdGggKyAyNik7XG4gICAgY29uc3QgcGggPSAzMiAqIHRoaXMubS5zO1xuICAgIGNvbnN0IHggPSB0aGlzLm0ucGxhdGVYO1xuICAgIGNvbnN0IHkgPSB0aGlzLm0ucGxhdGVZIC0gdGhpcy5tLnBsYXRlUmFkaXVzIC0gMjQgKiB0aGlzLm0ucztcbiAgICB0aGlzLnBsYXRlQ291bnRlclRleHQuc2V0UG9zaXRpb24oeCwgeSk7XG5cbiAgICBjb25zdCBmaWxsQ29sb3IgPSB0aGlzLnBoYXNlID09PSAnc2VydmluZycgJiYgY291bnQgPT09IG9yZGVyLm51bWVyYXRvciA/IDB4MWY3YTNmIDogMHg1NzJhMTQ7XG4gICAgdGhpcy5wbGF0ZUNvdW50ZXJCZy5jbGVhcigpO1xuICAgIHRoaXMucGxhdGVDb3VudGVyQmcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMC45NCk7XG4gICAgdGhpcy5wbGF0ZUNvdW50ZXJCZy5maWxsUm91bmRlZFJlY3QoeCAtIHB3IC8gMiwgeSAtIHBoIC8gMiwgcHcsIHBoLCBwaCAvIDIpO1xuICAgIHRoaXMucGxhdGVDb3VudGVyQmcubGluZVN0eWxlKDIsIDB4ZmZlMDljLCAwLjkpO1xuICAgIHRoaXMucGxhdGVDb3VudGVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHB3IC8gMiwgeSAtIHBoIC8gMiwgcHcsIHBoLCBwaCAvIDIpO1xuXG4gICAgLy8gRW5hYmxlIFNlcnZlIGJ1dHRvbiBvbmx5IGR1cmluZyBzZXJ2aW5nIHBoYXNlIHdpdGggYXQgbGVhc3QgMSBzbGljZVxuICAgIHRoaXMuc2V0QnV0dG9uRW5hYmxlZCh0aGlzLnNlcnZlQnRuLCB0aGlzLnBoYXNlID09PSAnc2VydmluZycgJiYgY291bnQgPiAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmluZ0JlbGxBbmRTZXJ2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLmdldFNlcnZlZENvdW50KCk7XG5cbiAgICBraXRjaGVuQXVkaW8ucGxheSgnYmVsbCcpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmJlbGxTcHJpdGUsXG4gICAgICBzY2FsZVk6IHRoaXMuYmVsbFNwcml0ZS5zY2FsZVkgKiAwLjg0LFxuICAgICAgZHVyYXRpb246IDcwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgaWYgKGNvdW50ICE9PSBvcmRlci5udW1lcmF0b3IpIHtcbiAgICAgIC8vIFdyb25nIG51bWVyYXRvciBzZXJ2ZWQhXG4gICAgICBraXRjaGVuQXVkaW8ucGxheSgnZmFpckZhaWwnKTtcbiAgICAgIHRoaXMubWlzdGFrZXNPbk9yZGVyKys7XG4gICAgICB0aGlzLmNvbnNlY3V0aXZlTWlzdGFrZXMrKztcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMucGF0aWVuY2UgPSBNYXRoLm1heCgwLCB0aGlzLnBhdGllbmNlIC0gMTQpO1xuICAgICAgdGhpcy5zZXRDcml0aWNSZWFjdGlvbihcbiAgICAgICAgdGhpcy5wYXRpZW5jZSA8IDM1ID8gMyA6IDIsXG4gICAgICAgIGBJIG9yZGVyZWQgJHtvcmRlci5udW1lcmF0b3J9LyR7b3JkZXIuZGVub21pbmF0b3J9LCBub3QgJHtjb3VudH0vJHtvcmRlci5kZW5vbWluYXRvcn0hYFxuICAgICAgKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgMC4wMDUpO1xuICAgICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG5cbiAgICAgIGlmICh0aGlzLnBhdGllbmNlIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gT1JERVIgU0VSVkVEIFBFUkZFQ1RMWSFcbiAgICB0aGlzLnBoYXNlID0gJ3RyYW5zaXRpb24nO1xuICAgIHRoaXMuc3RyZWFrKys7XG4gICAgY29uc3QgaXNQcmlzdGluZSA9IHRoaXMubWlzdGFrZXNPbk9yZGVyID09PSAwICYmICh0aGlzLmxhc3RFdmFsdWF0aW9uPy5pc1ByaXN0aW5lID8/IGZhbHNlKTtcbiAgICBjb25zdCBiYXNlVGlwID0gMTAwO1xuICAgIGNvbnN0IHByaXN0aW5lQm9udXMgPSBpc1ByaXN0aW5lID8gNTAgOiAwO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gdGhpcy5zdHJlYWsgPj0gMiA/IDI1ICogKHRoaXMuc3RyZWFrIC0gMSkgOiAwO1xuICAgIGNvbnN0IHRvdGFsRWFybmVkID0gYmFzZVRpcCArIHByaXN0aW5lQm9udXMgKyBzdHJlYWtCb251cztcbiAgICB0aGlzLnNjb3JlICs9IHRvdGFsRWFybmVkO1xuICAgIGlmIChpc1ByaXN0aW5lKSB0aGlzLnByaXN0aW5lQ291bnQrKztcblxuICAgIC8vIFJlc3RvcmUgYSBiaXQgb2YgY3JpdGljIHBhdGllbmNlIG9uIHN1Y2Nlc3NcbiAgICB0aGlzLnBhdGllbmNlID0gTWF0aC5taW4odGhpcy5tYXhQYXRpZW5jZSwgdGhpcy5wYXRpZW5jZSArIDEyKTtcblxuICAgIHRoaXMuc2V0Q3JpdGljUmVhY3Rpb24oXG4gICAgICAxLFxuICAgICAgYCR7Q1JJVElDX1FVSVBTLmRlbGlnaHRlZFt0aGlzLm9yZGVySW5kZXggJSBDUklUSUNfUVVJUFMuZGVsaWdodGVkLmxlbmd0aF19ICskJHt0b3RhbEVhcm5lZH1gXG4gICAgKTtcblxuICAgIC8vIFNsYW0gZ291cm1ldCBzdGFtcCBvbnRvIG9yZGVyIHRpY2tldCFcbiAgICB0aGlzLnNsYW1Hb3VybWV0U3RhbXAoaXNQcmlzdGluZSA/ICdQRVJGRVRUTyEnIDogJ0JFTExJU1NJTU8hJyk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBBZHZhbmNlIHRvIG5leHQgb3JkZXIgb3IgdmljdG9yeSBhZnRlciBicmllZiBjZWxlYnJhdGlvblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMjUwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMub3JkZXJJbmRleCArIDEgPj0gU0hJRlRfT1JERVJTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJWaWN0b3J5KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxvYWRPcmRlcih0aGlzLm9yZGVySW5kZXggKyAxLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2xhbUdvdXJtZXRTdGFtcChsYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAga2l0Y2hlbkF1ZGlvLnBsYXkoJ3N0YW1wJyk7XG4gICAgdGhpcy5zdGFtcFRleHQuc2V0VGV4dChsYWJlbCk7XG5cbiAgICBjb25zdCB3ID0gMTQyICogdGhpcy5tLnM7XG4gICAgY29uc3QgaCA9IDQyICogdGhpcy5tLnM7XG4gICAgdGhpcy5zdGFtcEdmeC5jbGVhcigpO1xuICAgIHRoaXMuc3RhbXBHZnguZmlsbFN0eWxlKDB4ZmZmNWRlLCAwLjg4KTtcbiAgICB0aGlzLnN0YW1wR2Z4LmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgdGhpcy5zdGFtcEdmeC5saW5lU3R5bGUoNCwgMHhiNTFlMTYsIDAuOTQpO1xuICAgIHRoaXMuc3RhbXBHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgIHRoaXMuc3RhbXBHZngubGluZVN0eWxlKDEuNSwgMHhiNTFlMTYsIDAuNzIpO1xuICAgIHRoaXMuc3RhbXBHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyICsgNCwgLWggLyAyICsgNCwgdyAtIDgsIGggLSA4LCA1KTtcblxuICAgIHRoaXMuc3RhbXBDb250YWluZXJcbiAgICAgIC5zZXRQb3NpdGlvbigxMCAqIHRoaXMubS5zLCB0aGlzLm0udGlja2V0SCAqIDAuMzYpXG4gICAgICAuc2V0Um90YXRpb24oLTAuMTQpXG4gICAgICAuc2V0U2NhbGUoMi4xKVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN0YW1wQ29udGFpbmVyLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMjAsIDAuMDA0KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgdGhpcy5waGFzZSA9ICd0cmFuc2l0aW9uJztcbiAgICBraXRjaGVuQXVkaW8ucGxheSgnZmFpclBhc3MnKTtcblxuICAgIGNvbnN0IHN0YXJzID0gdGhpcy5wcmlzdGluZUNvdW50ID49IDYgPyAnXHUyNjA1XHUyNjA1XHUyNjA1JyA6IHRoaXMucHJpc3RpbmVDb3VudCA+PSAzID8gJ1x1MjYwNVx1MjYwNVx1MjYwNicgOiAnXHUyNjA1XHUyNjA2XHUyNjA2JztcbiAgICB0aGlzLmVuZFRpdGxlVGV4dC5zZXRUZXh0KCdTSElGVCBDT01QTEVURSEnKTtcbiAgICB0aGlzLmVuZFN0YXJzVGV4dC5zZXRUZXh0KHN0YXJzKTtcbiAgICB0aGlzLmVuZFN0YXRzVGV4dC5zZXRUZXh0KFxuICAgICAgYFRvdGFsIFRpcHMgRWFybmVkOiAkJHt0aGlzLnNjb3JlfVxcbmAgK1xuICAgICAgYE9yZGVycyBDb21wbGV0ZWQ6ICR7U0hJRlRfT1JERVJTLmxlbmd0aH0gLyAke1NISUZUX09SREVSUy5sZW5ndGh9XFxuYCArXG4gICAgICBgUHJpc3RpbmUgRXF1YWwgQ3V0czogJHt0aGlzLnByaXN0aW5lQ291bnR9YFxuICAgICk7XG4gICAgdGhpcy5lbmRDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnBoYXNlID0gJ3RyYW5zaXRpb24nO1xuICAgIGtpdGNoZW5BdWRpby5wbGF5KCdmYWlyRmFpbCcpO1xuXG4gICAgdGhpcy5lbmRUaXRsZVRleHQuc2V0VGV4dCgnQ1JJVElDIFdBTEtFRCBPVVQhJyk7XG4gICAgdGhpcy5lbmRTdGFyc1RleHQuc2V0VGV4dCgnXHUyNjA2XHUyNjA2XHUyNjA2Jyk7XG4gICAgdGhpcy5lbmRTdGF0c1RleHQuc2V0VGV4dChcbiAgICAgIGBUb3RhbCBUaXBzIEVhcm5lZDogJCR7dGhpcy5zY29yZX1cXG5gICtcbiAgICAgIGBPcmRlcnMgQ29tcGxldGVkOiAke3RoaXMub3JkZXJJbmRleH0gLyAke1NISUZUX09SREVSUy5sZW5ndGh9XFxuYCArXG4gICAgICBgUHJpc3RpbmUgRXF1YWwgQ3V0czogJHt0aGlzLnByaXN0aW5lQ291bnR9YFxuICAgICk7XG4gICAgdGhpcy5lbmRDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0Q3JpdGljUmVhY3Rpb24oZnJhbWU6IG51bWJlciwgc3BlZWNoOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmNyaXRpY1BvcnRyYWl0LnNldEZyYW1lKGZyYW1lKTtcbiAgICB0aGlzLmNyaXRpY1NwZWVjaFRleHQuc2V0VGV4dChzcGVlY2gpO1xuICAgIHRoaXMuZHJhd0NyaXRpY1NwZWVjaEJ1YmJsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q3JpdGljU3BlZWNoQnViYmxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZFggPSAxNiAqIHRoaXMubS5zO1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4odGhpcy5tLncgKiAwLjQyLCBNYXRoLm1heCgxOTAgKiB0aGlzLm0ucywgdGhpcy5jcml0aWNTcGVlY2hUZXh0LndpZHRoICsgcGFkWCAqIDIpKTtcbiAgICBjb25zdCBiaCA9IDI4ICogdGhpcy5tLnM7XG4gICAgY29uc3QgYnggPSB0aGlzLm0udyAqIDAuNTtcbiAgICBjb25zdCBieSA9IHRoaXMubS50b3BIICsgMTcgKiB0aGlzLm0ucztcblxuICAgIHRoaXMuY3JpdGljU3BlZWNoVGV4dC5zZXRQb3NpdGlvbihieCwgYnkpO1xuICAgIHRoaXMuY3JpdGljU3BlZWNoQmcuY2xlYXIoKTtcbiAgICB0aGlzLmNyaXRpY1NwZWVjaEJnLmZpbGxTdHlsZSgweGZmZjVkZSwgMC45Nik7XG4gICAgdGhpcy5jcml0aWNTcGVlY2hCZy5maWxsUm91bmRlZFJlY3QoYnggLSBidyAvIDIsIGJ5IC0gYmggLyAyLCBidywgYmgsIDEyKTtcbiAgICB0aGlzLmNyaXRpY1NwZWVjaEJnLmxpbmVTdHlsZSgyLCAweDhiNDQxYiwgMC45KTtcbiAgICB0aGlzLmNyaXRpY1NwZWVjaEJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gYncgLyAyLCBieSAtIGJoIC8gMiwgYncsIGJoLCAxMik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUN1dHRpbmdCdXR0b25zKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ3V0dGluZyA9IHRoaXMucGhhc2UgPT09ICdjdXR0aW5nJztcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgY29uc3QgaGFzQ3V0cyA9IHRoaXMuY3V0SGlzdG9yeS5sZW5ndGggPiAwO1xuICAgIGNvbnN0IHNsaWNlQ291bnQgPSB0aGlzLmV2YWx1YXRlQ3VycmVudEN1dHMoKS5zbGljZUNvdW50O1xuXG4gICAgdGhpcy5vcmllbnRCdG4uY29udGFpbmVyLnNldFZpc2libGUoaXNDdXR0aW5nICYmIG9yZGVyLnNoYXBlID09PSAncmVjdCcpO1xuICAgIHRoaXMudW5kb0J0bi5jb250YWluZXIuc2V0VmlzaWJsZShpc0N1dHRpbmcpO1xuICAgIHRoaXMuY2xlYXJCdG4uY29udGFpbmVyLnNldFZpc2libGUoaXNDdXR0aW5nKTtcbiAgICB0aGlzLmNoZWNrQnRuLmNvbnRhaW5lci5zZXRWaXNpYmxlKGlzQ3V0dGluZyk7XG5cbiAgICB0aGlzLnNldEJ1dHRvbkVuYWJsZWQodGhpcy51bmRvQnRuLCBpc0N1dHRpbmcgJiYgaGFzQ3V0cyk7XG4gICAgdGhpcy5zZXRCdXR0b25FbmFibGVkKHRoaXMuY2xlYXJCdG4sIGlzQ3V0dGluZyAmJiBoYXNDdXRzKTtcbiAgICB0aGlzLnNldEJ1dHRvbkVuYWJsZWQodGhpcy5jaGVja0J0biwgaXNDdXR0aW5nICYmIHNsaWNlQ291bnQgPj0gMik7XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lTbGljZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xpY2VzKSB7XG4gICAgICBzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICBpZiAodGhpcy50ZXh0dXJlcy5leGlzdHMocy50ZXhLZXkpKSB7XG4gICAgICAgIHRoaXMudGV4dHVyZXMucmVtb3ZlKHMudGV4S2V5KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zbGljZXMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZURyYWdTbGljZSA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGdldFBpenphU2NhbGVYKCk6IG51bWJlciB7XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JvdW5kJykge1xuICAgICAgcmV0dXJuICh0aGlzLm0ucGFuUmFkaXVzICogMikgLyA1MDM7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm0ucmVjdFcgLyA1MDQ7XG4gIH1cblxuICBwcml2YXRlIGdldFBpenphU2NhbGVZKCk6IG51bWJlciB7XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JvdW5kJykge1xuICAgICAgcmV0dXJuICh0aGlzLm0ucGFuUmFkaXVzICogMikgLyA1MDM7XG4gICAgfVxuICAgIGNvbnN0IHRyaW1IID0gb3JkZXIudGV4dHVyZSA9PT0gJ3BpenphX3ZlZ2dpZV9yZWN0JyA/IDMyMCA6IDM0ODtcbiAgICByZXR1cm4gdGhpcy5tLnJlY3RIIC8gdHJpbUg7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVNZXRyaWNzKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IE1hdGgubWF4KDAuNTIsIE1hdGgubWluKDEuMTgsIE1hdGgubWluKHcgLyAxMTgwLCBoIC8gNjYwKSkpO1xuICAgIGNvbnN0IHRvcEggPSBNYXRoLnJvdW5kKDY0ICogcyk7XG4gICAgY29uc3Qgd29ya1RvcCA9IHRvcEggKyBNYXRoLnJvdW5kKDM4ICogcyk7XG4gICAgY29uc3Qgd29ya0ggPSBoIC0gd29ya1RvcDtcbiAgICBjb25zdCBjZW50ZXJZID0gd29ya1RvcCArIHdvcmtIICogMC40OTtcblxuICAgIGNvbnN0IHRpY2tldFcgPSBNYXRoLnJvdW5kKDIyMCAqIHMpO1xuICAgIGNvbnN0IHRpY2tldEggPSBNYXRoLnJvdW5kKDI3MCAqIHMpO1xuICAgIGNvbnN0IHRpY2tldFggPSBNYXRoLm1heCh0aWNrZXRXICogMC41NCArIDEyLCB3ICogMC4xMyk7XG4gICAgY29uc3QgdGlja2V0WSA9IHdvcmtUb3AgKyB0aWNrZXRIICogMC41ICsgMTggKiBzO1xuXG4gICAgY29uc3QgcGFuWCA9IHcgKiAwLjQ5O1xuICAgIGNvbnN0IHBhblkgPSBjZW50ZXJZICsgNiAqIHM7XG4gICAgY29uc3QgcGFuUmFkaXVzID0gTWF0aC5yb3VuZChNYXRoLm1pbigxNDggKiBzLCB3b3JrSCAqIDAuMzAsIHcgKiAwLjE0NSkpO1xuICAgIGNvbnN0IHJlY3RXID0gTWF0aC5yb3VuZChNYXRoLm1pbigzMjAgKiBzLCB3ICogMC4zMSkpO1xuICAgIGNvbnN0IHJlY3RIID0gTWF0aC5yb3VuZChyZWN0VyAqIDAuNjYpO1xuXG4gICAgY29uc3QgcGxhdGVSYWRpdXMgPSBNYXRoLnJvdW5kKE1hdGgubWluKDExMiAqIHMsIHdvcmtIICogMC4yMiwgdyAqIDAuMTEpKTtcbiAgICBjb25zdCBwbGF0ZVggPSBNYXRoLm1pbih3IC0gcGxhdGVSYWRpdXMgLSAxOCAqIHMsIHcgKiAwLjg0KTtcbiAgICBjb25zdCBwbGF0ZVkgPSBjZW50ZXJZIC0gMjggKiBzO1xuXG4gICAgY29uc3QgYmVsbFggPSBwbGF0ZVg7XG4gICAgY29uc3QgYmVsbFkgPSBNYXRoLm1pbihoIC0gNzAgKiBzLCBwbGF0ZVkgKyBwbGF0ZVJhZGl1cyArIDU2ICogcyk7XG5cbiAgICB0aGlzLm0gPSB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIHMsXG4gICAgICB0b3BILFxuICAgICAgdGlja2V0WCxcbiAgICAgIHRpY2tldFksXG4gICAgICB0aWNrZXRXLFxuICAgICAgdGlja2V0SCxcbiAgICAgIHBhblgsXG4gICAgICBwYW5ZLFxuICAgICAgcGFuUmFkaXVzLFxuICAgICAgcmVjdFcsXG4gICAgICByZWN0SCxcbiAgICAgIHBsYXRlWCxcbiAgICAgIHBsYXRlWSxcbiAgICAgIHBsYXRlUmFkaXVzLFxuICAgICAgYmVsbFgsXG4gICAgICBiZWxsWSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdTdGVwQmFubmVyKHRleHQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGV4dCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLnN0ZXBCYW5uZXJUZXh0LnNldFRleHQodGV4dCk7XG4gICAgfVxuICAgIGNvbnN0IG0gPSB0aGlzLm07XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIHRoaXMuc3RlcEJhbm5lclRleHQuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxMywgMTUgKiBtLnMpKX1weGApO1xuICAgIGNvbnN0IGJhbm5lclkgPSBtLnBhblkgLSAob3JkZXIuc2hhcGUgPT09ICdyb3VuZCcgPyBtLnBhblJhZGl1cyA6IG0ucmVjdEggLyAyKSAtIDM0ICogbS5zO1xuICAgIHRoaXMuc3RlcEJhbm5lclRleHQuc2V0UG9zaXRpb24obS5wYW5YLCBiYW5uZXJZKTtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKG0udyAqIDAuNTYsIE1hdGgubWF4KDI2MCAqIG0ucywgdGhpcy5zdGVwQmFubmVyVGV4dC53aWR0aCArIDM2KSk7XG4gICAgY29uc3QgYmggPSAzMCAqIG0ucztcbiAgICB0aGlzLnN0ZXBCYW5uZXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLnN0ZXBCYW5uZXJHZnguZmlsbFN0eWxlKDB4M2ExODA5LCAwLjkpO1xuICAgIHRoaXMuc3RlcEJhbm5lckdmeC5maWxsUm91bmRlZFJlY3QobS5wYW5YIC0gYncgLyAyLCBiYW5uZXJZIC0gYmggLyAyLCBidywgYmgsIDE0KTtcbiAgICB0aGlzLnN0ZXBCYW5uZXJHZngubGluZVN0eWxlKDIsIDB4ZDg5MzQ0LCAwLjg4KTtcbiAgICB0aGlzLnN0ZXBCYW5uZXJHZnguc3Ryb2tlUm91bmRlZFJlY3QobS5wYW5YIC0gYncgLyAyLCBiYW5uZXJZIC0gYmggLyAyLCBidywgYmgsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubTtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kICYgdmlnbmV0dGVcbiAgICB0aGlzLmNvdW50ZXJUaWxlLnNldFNpemUobS53LCBtLmgpO1xuICAgIHRoaXMuY291bnRlclRpbGUuc2V0VGlsZVNjYWxlKDAuNTUgKiBtLnMsIDAuNTUgKiBtLnMpO1xuXG4gICAgdGhpcy52aWduZXR0ZUdmeC5jbGVhcigpO1xuICAgIC8vIFN1YnRsZSB3YXJtIHdvb2QgY291bnRlciBtYXQgaW4gY2VudGVyXG4gICAgdGhpcy52aWduZXR0ZUdmeC5maWxsU3R5bGUoMHgzYTE4MDgsIDAuMjQpO1xuICAgIHRoaXMudmlnbmV0dGVHZnguZmlsbFJlY3QoMCwgbS50b3BILCBtLncsIG0uaCAtIG0udG9wSCk7XG5cbiAgICAvLyBTdG9uZSBvdmVuIGluIGJvdHRvbS1sZWZ0IGNvcm5lclxuICAgIGNvbnN0IG92ZW5TaXplID0gMTgwICogbS5zO1xuICAgIHRoaXMuc3RvbmVPdmVuLnNldFBvc2l0aW9uKG92ZW5TaXplICogMC40NiwgbS5oIC0gb3ZlblNpemUgKiAwLjQyKTtcbiAgICB0aGlzLnN0b25lT3Zlbi5zZXREaXNwbGF5U2l6ZShvdmVuU2l6ZSwgb3ZlblNpemUpO1xuXG4gICAgLy8gVG9wIEhVRCBiYXJcbiAgICB0aGlzLmh1ZEJhckdmeC5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmFyR2Z4LmZpbGxTdHlsZSgweDNkMTkwYiwgMC45Nik7XG4gICAgdGhpcy5odWRCYXJHZnguZmlsbFJlY3QoMCwgMCwgbS53LCBtLnRvcEgpO1xuICAgIHRoaXMuaHVkQmFyR2Z4LmxpbmVTdHlsZSgzLCAweGQ4OTM0NCwgMC45NSk7XG4gICAgdGhpcy5odWRCYXJHZngubGluZUJldHdlZW4oMCwgbS50b3BILCBtLncsIG0udG9wSCk7XG5cbiAgICAvLyBMZWZ0IEhVRCAobGVhdmUgc2FmZSByb29tIG9uIG1vYmlsZSBmb3IgdG9wLWxlZnQgaG9zdCBQbGF5IG1lbnUpXG4gICAgY29uc3QgbGVmdFNhZmUgPSBtLncgPCA5MjAgPyA2OCA6IDIyO1xuICAgIHRoaXMub3JkZXJQcm9ncmVzc1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDIwICogbS5zKX1weGApXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFNhZmUsIG0udG9wSCAqIDAuMzQpO1xuICAgIHRoaXMuc2NvcmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZCgyMiAqIG0ucyl9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRTYWZlLCBtLnRvcEggKiAwLjcyKTtcbiAgICB0aGlzLnN0cmVha1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDE0ICogbS5zKX1weGApXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFNhZmUgKyA5MiAqIG0ucywgbS50b3BIICogMC43Mik7XG5cbiAgICAvLyBDZW50ZXIgSFVEOiBDcml0aWMgTWVkYWxsaW9uICsgUGF0aWVuY2UgTWV0ZXJcbiAgICBjb25zdCBtZWRSID0gMjYgKiBtLnM7XG4gICAgY29uc3QgbWVkWCA9IG0udyAqIDAuNSAtIDEyMCAqIG0ucztcbiAgICBjb25zdCBtZWRZID0gbS50b3BIICogMC41O1xuICAgIHRoaXMuY3JpdGljTWVkYWxsaW9uR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jcml0aWNNZWRhbGxpb25HZnguZmlsbFN0eWxlKDB4ZmZlOWMyLCAxKTtcbiAgICB0aGlzLmNyaXRpY01lZGFsbGlvbkdmeC5maWxsQ2lyY2xlKG1lZFgsIG1lZFksIG1lZFIpO1xuICAgIHRoaXMuY3JpdGljTWVkYWxsaW9uR2Z4LmxpbmVTdHlsZSgzLCAweGQ4OTM0NCwgMSk7XG4gICAgdGhpcy5jcml0aWNNZWRhbGxpb25HZnguc3Ryb2tlQ2lyY2xlKG1lZFgsIG1lZFksIG1lZFIpO1xuXG4gICAgdGhpcy5jcml0aWNQb3J0cmFpdC5zZXRQb3NpdGlvbihtZWRYLCBtZWRZICsgNCAqIG0ucyk7XG4gICAgdGhpcy5jcml0aWNQb3J0cmFpdC5zZXRTY2FsZSgobWVkUiAqIDIuNjUpIC8gNTEyKTtcblxuICAgIHRoaXMucGF0aWVuY2VMYWJlbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDEzICogbS5zKX1weGApXG4gICAgICAuc2V0UG9zaXRpb24obWVkWCArIG1lZFIgKyAxMiAqIG0ucywgbS50b3BIICogMC4yOCk7XG5cbiAgICB0aGlzLmNyaXRpY1NwZWVjaFRleHQuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxMiwgMTQgKiBtLnMpKX1weGApO1xuICAgIHRoaXMuZHJhd0NyaXRpY1NwZWVjaEJ1YmJsZSgpO1xuICAgIHRoaXMucmVkcmF3UGF0aWVuY2VCYXIoKTtcblxuICAgIC8vIE11dGUgYnV0dG9uIHRvcC1yaWdodFxuICAgIHRoaXMubXV0ZUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS53IC0gNTggKiBtLnMgLSAxMCwgbS50b3BIICogMC41KTtcbiAgICB0aGlzLm11dGVCdG4uY29udGFpbmVyLnNldFNjYWxlKE1hdGgubWF4KDAuNzgsIG0ucykpO1xuXG4gICAgLy8gTGVmdCBPcmRlciBUaWNrZXRcbiAgICB0aGlzLnRpY2tldENvbnRhaW5lci5zZXRQb3NpdGlvbihtLnRpY2tldFgsIG0udGlja2V0WSk7XG4gICAgdGhpcy5yZWRyYXdUaWNrZXRHcmFwaGljKCk7XG4gICAgdGhpcy50aWNrZXRUaXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDE5ICogbS5zKX1weGApXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChtLnRpY2tldFcgLSAyMilcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtbS50aWNrZXRIICogMC40MSk7XG4gICAgdGhpcy50aWNrZXRQYW5CYWRnZVxuICAgICAgLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoMTIgKiBtLnMpfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtbS50aWNrZXRIICogMC4yMik7XG4gICAgdGhpcy50aWNrZXROdW1UZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZCg0OCAqIG0ucyl9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKDAsIC1tLnRpY2tldEggKiAwLjAzKTtcbiAgICB0aGlzLnRpY2tldERlblRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKDQ4ICogbS5zKX1weGApXG4gICAgICAuc2V0UG9zaXRpb24oMCwgbS50aWNrZXRIICogMC4xOSk7XG4gICAgdGhpcy50aWNrZXRTdWJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZCgxNCAqIG0ucyl9cHhgKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgobS50aWNrZXRXIC0gMjQpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgbS50aWNrZXRIICogMC4zOCk7XG5cbiAgICAvLyBTdGVwIEJhbm5lciBhYm92ZSBQYW5cbiAgICB0aGlzLnJlZHJhd1N0ZXBCYW5uZXIoKTtcblxuICAgIC8vIENlbnRlciBQYW4gJiBQaXp6YVxuICAgIHRoaXMucGVlbFNwcml0ZS5zZXRWaXNpYmxlKG9yZGVyLnNoYXBlID09PSAncm91bmQnKTtcbiAgICB0aGlzLnBlZWxTcHJpdGUuc2V0UG9zaXRpb24obS5wYW5YLCBtLnBhblkpO1xuICAgIGNvbnN0IHBlZWxEaWEgPSBtLnBhblJhZGl1cyAqIDIuOTU7XG4gICAgdGhpcy5wZWVsU3ByaXRlLnNldERpc3BsYXlTaXplKHBlZWxEaWEsIHBlZWxEaWEpO1xuXG4gICAgdGhpcy5yZWN0VHJheUdmeC5jbGVhcigpO1xuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JlY3QnKSB7XG4gICAgICBjb25zdCB0dyA9IG0ucmVjdFcgKyAyNiAqIG0ucztcbiAgICAgIGNvbnN0IHRoID0gbS5yZWN0SCArIDI2ICogbS5zO1xuICAgICAgdGhpcy5yZWN0VHJheUdmeC5maWxsU3R5bGUoMHgyYzE0MGEsIDAuNDUpO1xuICAgICAgdGhpcy5yZWN0VHJheUdmeC5maWxsUm91bmRlZFJlY3QobS5wYW5YIC0gdHcgLyAyICsgNCwgbS5wYW5ZIC0gdGggLyAyICsgNiwgdHcsIHRoLCAxNCk7XG4gICAgICB0aGlzLnJlY3RUcmF5R2Z4LmZpbGxTdHlsZSgweDQ3NGE1MiwgMSk7XG4gICAgICB0aGlzLnJlY3RUcmF5R2Z4LmZpbGxSb3VuZGVkUmVjdChtLnBhblggLSB0dyAvIDIsIG0ucGFuWSAtIHRoIC8gMiwgdHcsIHRoLCAxNCk7XG4gICAgICB0aGlzLnJlY3RUcmF5R2Z4LmxpbmVTdHlsZSgzLCAweDhmOTZhMywgMSk7XG4gICAgICB0aGlzLnJlY3RUcmF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KG0ucGFuWCAtIHR3IC8gMiwgbS5wYW5ZIC0gdGggLyAyLCB0dywgdGgsIDE0KTtcbiAgICB9XG5cbiAgICB0aGlzLnBpenphU3ByaXRlLnNldFBvc2l0aW9uKG0ucGFuWCwgbS5wYW5ZKTtcbiAgICB0aGlzLnBpenphU3ByaXRlLnNldFNjYWxlKHRoaXMuZ2V0UGl6emFTY2FsZVgoKSwgdGhpcy5nZXRQaXp6YVNjYWxlWSgpKTtcblxuICAgIC8vIFBhbiBIaXQgWm9uZVxuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JvdW5kJykge1xuICAgICAgdGhpcy5wYW5IaXRab25lLnNldFBvc2l0aW9uKG0ucGFuWCwgbS5wYW5ZKS5zZXRTaXplKG0ucGFuUmFkaXVzICogMi4xNSwgbS5wYW5SYWRpdXMgKiAyLjE1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wYW5IaXRab25lLnNldFBvc2l0aW9uKG0ucGFuWCwgbS5wYW5ZKS5zZXRTaXplKG0ucmVjdFcgKyAxNiwgbS5yZWN0SCArIDE2KTtcbiAgICB9XG4gICAgdGhpcy5wYW5IaXRab25lLmlucHV0Py5oaXRBcmVhPy5zZXRTaXplPy4odGhpcy5wYW5IaXRab25lLndpZHRoLCB0aGlzLnBhbkhpdFpvbmUuaGVpZ2h0KTtcblxuICAgIC8vIEFjdGlvbiBCdXR0b25zIHVuZGVyIFBhblxuICAgIGNvbnN0IGJ0blkgPSBNYXRoLm1pbihtLmggLSAzMiAqIG0ucywgbS5wYW5ZICsgKG9yZGVyLnNoYXBlID09PSAncm91bmQnID8gbS5wYW5SYWRpdXMgOiBtLnJlY3RIIC8gMikgKyA3MiAqIG0ucyk7XG4gICAgY29uc3QgYnRuU2NhbGUgPSBNYXRoLm1heCgwLjc2LCBtLnMpO1xuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JlY3QnKSB7XG4gICAgICB0aGlzLm9yaWVudEJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS5wYW5YIC0gMTg1ICogYnRuU2NhbGUsIGJ0blkpLnNldFNjYWxlKGJ0blNjYWxlKTtcbiAgICAgIHRoaXMudW5kb0J0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS5wYW5YIC0gNzAgKiBidG5TY2FsZSwgYnRuWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgICAgdGhpcy5jbGVhckJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS5wYW5YICsgMjggKiBidG5TY2FsZSwgYnRuWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgICAgdGhpcy5jaGVja0J0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS5wYW5YICsgMTYwICogYnRuU2NhbGUsIGJ0blkpLnNldFNjYWxlKGJ0blNjYWxlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51bmRvQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihtLnBhblggLSAxMzQgKiBidG5TY2FsZSwgYnRuWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgICAgdGhpcy5jbGVhckJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS5wYW5YIC0gMzYgKiBidG5TY2FsZSwgYnRuWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgICAgdGhpcy5jaGVja0J0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS5wYW5YICsgOTggKiBidG5TY2FsZSwgYnRuWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0IFNlcnZpbmcgU3RhdGlvblxuICAgIHRoaXMucGxhdGVTcHJpdGUuc2V0UG9zaXRpb24obS5wbGF0ZVgsIG0ucGxhdGVZKTtcbiAgICB0aGlzLnBsYXRlU3ByaXRlLnNldERpc3BsYXlTaXplKG0ucGxhdGVSYWRpdXMgKiAyLjEsIG0ucGxhdGVSYWRpdXMgKiAyLjEpO1xuXG4gICAgdGhpcy5wbGF0ZVJpbmdHZnguY2xlYXIoKTtcbiAgICB0aGlzLnBsYXRlUmluZ0dmeC5saW5lU3R5bGUoMi41LCAweGZmZTRhOCwgMC41KTtcbiAgICB0aGlzLnBsYXRlUmluZ0dmeC5zdHJva2VDaXJjbGUobS5wbGF0ZVgsIG0ucGxhdGVZLCBtLnBsYXRlUmFkaXVzICogMC45Mik7XG5cbiAgICB0aGlzLmJlbGxTcHJpdGUuc2V0UG9zaXRpb24obS5iZWxsWCwgbS5iZWxsWSAtIDEyICogbS5zKTtcbiAgICBjb25zdCBiZWxsU2l6ZSA9IDcyICogbS5zO1xuICAgIHRoaXMuYmVsbFNwcml0ZS5zZXREaXNwbGF5U2l6ZShiZWxsU2l6ZSwgYmVsbFNpemUpO1xuXG4gICAgdGhpcy5zZXJ2ZUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24obS5iZWxsWCwgTWF0aC5taW4obS5oIC0gMzAgKiBtLnMsIG0uYmVsbFkgKyAzNCAqIG0ucykpLnNldFNjYWxlKGJ0blNjYWxlKTtcblxuICAgIC8vIENsZWFudXAgb3ZlcmxheVxuICAgIHRoaXMuY2xlYW51cENvbnRhaW5lci5zZXRQb3NpdGlvbihtLnBhblgsIG0ucGFuWSk7XG4gICAgdGhpcy5jbGVhbnVwR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgY3cgPSAzMjAgKiBtLnM7XG4gICAgY29uc3QgY2ggPSAxMjggKiBtLnM7XG4gICAgdGhpcy5jbGVhbnVwR2Z4LmZpbGxTdHlsZSgweDUyMWQwYywgMC45NCk7XG4gICAgdGhpcy5jbGVhbnVwR2Z4LmZpbGxSb3VuZGVkUmVjdCgtY3cgLyAyLCAtY2ggLyAyLCBjdywgY2gsIDE2KTtcbiAgICB0aGlzLmNsZWFudXBHZngubGluZVN0eWxlKDMsIDB4ZmZkMjc1LCAxKTtcbiAgICB0aGlzLmNsZWFudXBHZnguc3Ryb2tlUm91bmRlZFJlY3QoLWN3IC8gMiwgLWNoIC8gMiwgY3csIGNoLCAxNik7XG5cbiAgICAvLyBUaXRsZSBvdmVybGF5IGxheW91dFxuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0UG9zaXRpb24obS53IC8gMiwgbS5oIC8gMik7XG4gICAgdGhpcy50aXRsZUJhY2tkcm9wLnNldFNpemUobS53LCBtLmgpO1xuICAgIGNvbnN0IHRjVyA9IE1hdGgubWluKG0udyAtIDQwLCA2MjAgKiBtLnMpO1xuICAgIGNvbnN0IHRjSCA9IE1hdGgubWluKG0uaCAtIDQwLCAzOTAgKiBtLnMpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy50aXRsZUNhcmRHZnguZmlsbFN0eWxlKDB4NGExZDBkLCAwLjk2KTtcbiAgICB0aGlzLnRpdGxlQ2FyZEdmeC5maWxsUm91bmRlZFJlY3QoLXRjVyAvIDIsIC10Y0ggLyAyLCB0Y1csIHRjSCwgMjQpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmxpbmVTdHlsZSg0LCAweGYyYjk1NSwgMSk7XG4gICAgdGhpcy50aXRsZUNhcmRHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXRjVyAvIDIsIC10Y0ggLyAyLCB0Y1csIHRjSCwgMjQpO1xuXG4gICAgY29uc3QgY2hlZlNpemUgPSAxODAgKiBtLnM7XG4gICAgdGhpcy50aXRsZUNoZWYuc2V0UG9zaXRpb24oLXRjVyAqIDAuMzAsIC0xMCAqIG0ucykuc2V0RGlzcGxheVNpemUoY2hlZlNpemUsIGNoZWZTaXplKTtcbiAgICB0aGlzLnRpdGxlSGVhZGluZ1xuICAgICAgLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoNDIgKiBtLnMpfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbih0Y1cgKiAwLjE0LCAtdGNIICogMC4yMik7XG4gICAgdGhpcy50aXRsZVRhZ2xpbmVcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDEzLCAxNiAqIG0ucykpfXB4YClcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHRjVyAqIDAuNjIpXG4gICAgICAuc2V0UG9zaXRpb24odGNXICogMC4xNCwgdGNIICogMC4wOCk7XG4gICAgdGhpcy5zdGFydEJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24odGNXICogMC4xNCwgdGNIICogMC4zMSkuc2V0U2NhbGUoTWF0aC5tYXgoMC44MiwgbS5zKSk7XG5cbiAgICAvLyBFbmQgbW9kYWwgbGF5b3V0XG4gICAgdGhpcy5lbmRDb250YWluZXIuc2V0UG9zaXRpb24obS53IC8gMiwgbS5oIC8gMik7XG4gICAgdGhpcy5lbmRCYWNrZHJvcC5zZXRTaXplKG0udywgbS5oKTtcbiAgICBjb25zdCBlY1cgPSBNYXRoLm1pbihtLncgLSA0MCwgNDgwICogbS5zKTtcbiAgICBjb25zdCBlY0ggPSBNYXRoLm1pbihtLmggLSA0MCwgMzQwICogbS5zKTtcbiAgICB0aGlzLmVuZENhcmRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmVuZENhcmRHZnguZmlsbFN0eWxlKDB4NGExZDBkLCAwLjk3KTtcbiAgICB0aGlzLmVuZENhcmRHZnguZmlsbFJvdW5kZWRSZWN0KC1lY1cgLyAyLCAtZWNIIC8gMiwgZWNXLCBlY0gsIDIyKTtcbiAgICB0aGlzLmVuZENhcmRHZngubGluZVN0eWxlKDQsIDB4ZjJiOTU1LCAxKTtcbiAgICB0aGlzLmVuZENhcmRHZnguc3Ryb2tlUm91bmRlZFJlY3QoLWVjVyAvIDIsIC1lY0ggLyAyLCBlY1csIGVjSCwgMjIpO1xuICAgIHRoaXMuZW5kVGl0bGVUZXh0LnNldEZvbnRTaXplKGAke01hdGgucm91bmQoMzYgKiBtLnMpfXB4YCkuc2V0UG9zaXRpb24oMCwgLWVjSCAqIDAuMzEpO1xuICAgIHRoaXMuZW5kU3RhcnNUZXh0LnNldEZvbnRTaXplKGAke01hdGgucm91bmQoNDQgKiBtLnMpfXB4YCkuc2V0UG9zaXRpb24oMCwgLWVjSCAqIDAuMTEpO1xuICAgIHRoaXMuZW5kU3RhdHNUZXh0LnNldEZvbnRTaXplKGAke01hdGgucm91bmQoMTcgKiBtLnMpfXB4YCkuc2V0UG9zaXRpb24oMCwgZWNIICogMC4xMSk7XG4gICAgdGhpcy5yZXN0YXJ0QnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbigwLCBlY0ggKiAwLjM1KS5zZXRTY2FsZShNYXRoLm1heCgwLjgyLCBtLnMpKTtcblxuICAgIHRoaXMucmVkcmF3UGFuR3VpZGVzKCk7XG4gICAgdGhpcy51cGRhdGVMaXZlU2Vuc29yUHJldmlldygpO1xuICAgIHRoaXMudXBkYXRlUGxhdGVDb3VudGVyKCk7XG4gICAgdGhpcy5yZWRyYXdDdXRPdmVybGF5cygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdUaWNrZXRHcmFwaGljKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRpY2tldEdmeDtcbiAgICBjb25zdCB3ID0gdGhpcy5tLnRpY2tldFc7XG4gICAgY29uc3QgaCA9IHRoaXMubS50aWNrZXRIO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MjEwYzA0LCAwLjQyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyA1LCAtaCAvIDIgKyA3LCB3LCBoLCAxMCk7XG5cbiAgICAvLyBDcmVhbSBwYXJjaG1lbnQgY2FyZFxuICAgIGcuZmlsbFN0eWxlKDB4ZmZmNmUwLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIGcubGluZVN0eWxlKDMsIDB4Yjg3YjQwLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG5cbiAgICAvLyBCcmFzcyBjbGlwIGF0IHRvcFxuICAgIGcuZmlsbFN0eWxlKDB4ZDk5YzM4LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtMjYgKiB0aGlzLm0ucywgLWggLyAyIC0gOCAqIHRoaXMubS5zLCA1MiAqIHRoaXMubS5zLCAxOCAqIHRoaXMubS5zLCA1KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDZiNDExMCwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMjYgKiB0aGlzLm0ucywgLWggLyAyIC0gOCAqIHRoaXMubS5zLCA1MiAqIHRoaXMubS5zLCAxOCAqIHRoaXMubS5zLCA1KTtcblxuICAgIC8vIENyaXNwIGZyYWN0aW9uIHZpbmN1bHVtIGJhciBiZXR3ZWVuIG51bWVyYXRvciAmIGRlbm9taW5hdG9yXG4gICAgY29uc3QgYmFyVyA9IDc2ICogdGhpcy5tLnM7XG4gICAgZy5maWxsU3R5bGUoMHg0NzFlMGMsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1iYXJXIC8gMiwgaCAqIDAuMDc1LCBiYXJXLCA1ICogdGhpcy5tLnMsIDIpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdQYXRpZW5jZUJhcigpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wYXRpZW5jZUJhckdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgbWVkUiA9IDI2ICogdGhpcy5tLnM7XG4gICAgY29uc3QgYnggPSB0aGlzLm0udyAqIDAuNSAtIDEyMCAqIHRoaXMubS5zICsgbWVkUiArIDEyICogdGhpcy5tLnM7XG4gICAgY29uc3QgYnkgPSB0aGlzLm0udG9wSCAqIDAuNjI7XG4gICAgY29uc3QgYncgPSBNYXRoLm1pbigyMjAgKiB0aGlzLm0ucywgdGhpcy5tLncgKiAwLjIyKTtcbiAgICBjb25zdCBiaCA9IDE2ICogdGhpcy5tLnM7XG5cbiAgICBnLmZpbGxTdHlsZSgweDI0MGUwNiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYngsIGJ5IC0gYmggLyAyLCBidywgYmgsIGJoIC8gMik7XG5cbiAgICBjb25zdCBwY3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBhdGllbmNlIC8gdGhpcy5tYXhQYXRpZW5jZSwgMCwgMSk7XG4gICAgY29uc3QgYmFyQ29sb3IgPSBwY3QgPiAwLjU1ID8gMHg0NWM5NWUgOiBwY3QgPiAwLjI4ID8gMHhmMmFkMjkgOiAweGUzMzkyYjtcbiAgICBpZiAocGN0ID4gMCkge1xuICAgICAgZy5maWxsU3R5bGUoYmFyQ29sb3IsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYnggKyAyLCBieSAtIGJoIC8gMiArIDIsIE1hdGgubWF4KDgsIChidyAtIDQpICogcGN0KSwgYmggLSA0LCAoYmggLSA0KSAvIDIpO1xuICAgIH1cblxuICAgIGcubGluZVN0eWxlKDIsIDB4ZjJjOTgzLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYngsIGJ5IC0gYmggLyAyLCBidywgYmgsIGJoIC8gMik7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1Bhbkd1aWRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wYW5HdWlkZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGlmIChvcmRlci5zaGFwZSA9PT0gJ3JvdW5kJykge1xuICAgICAgLy8gU3VidGxlIDI0LXRpY2sgY29tcGFzcy9jbG9jayByaW0gbWFya3MgYXJvdW5kIHRoZSByb3VuZCBwaXp6YSBzbyBwbGF5ZXJzIGNhbiBleWViYWxsIGVxdWFsIGFuZ2xlc1xuICAgICAgY29uc3QgckluID0gdGhpcy5tLnBhblJhZGl1cyArIDQgKiB0aGlzLm0ucztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoaSAqIE1hdGguUEkgKiAyKSAvIDI0IC0gTWF0aC5QSSAvIDI7XG4gICAgICAgIGNvbnN0IG1ham9yID0gaSAlIDIgPT09IDA7IC8vIGV2ZXJ5IDMwIGRlZ3JlZXMgKGhpdHMgNjAsIDkwLCAxMjAsIDE4MClcbiAgICAgICAgY29uc3Qgck91dCA9IHJJbiArIChtYWpvciA/IDEwIDogNSkgKiB0aGlzLm0ucztcbiAgICAgICAgZy5saW5lU3R5bGUobWFqb3IgPyAyLjIgOiAxLjMsIDB4ZmZmMGNjLCBtYWpvciA/IDAuNjUgOiAwLjM1KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihcbiAgICAgICAgICB0aGlzLm0ucGFuWCArIE1hdGguY29zKGFuZykgKiBySW4sXG4gICAgICAgICAgdGhpcy5tLnBhblkgKyBNYXRoLnNpbihhbmcpICogckluLFxuICAgICAgICAgIHRoaXMubS5wYW5YICsgTWF0aC5jb3MoYW5nKSAqIHJPdXQsXG4gICAgICAgICAgdGhpcy5tLnBhblkgKyBNYXRoLnNpbihhbmcpICogck91dFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgLy8gU21hbGwgY2VudGVyIHBpdm90IGRvdFxuICAgICAgZy5maWxsU3R5bGUoMHhmZmY1ZDYsIDAuODUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHRoaXMubS5wYW5YLCB0aGlzLm0ucGFuWSwgNC41ICogdGhpcy5tLnMpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdWJ0bGUgZWRnZSB0aWNrcyBhbG9uZyByZWN0YW5ndWxhciBiYWtpbmcgdHJheVxuICAgICAgY29uc3QgbGVmdCA9IHRoaXMubS5wYW5YIC0gdGhpcy5tLnJlY3RXIC8gMjtcbiAgICAgIGNvbnN0IHRvcCA9IHRoaXMubS5wYW5ZIC0gdGhpcy5tLnJlY3RIIC8gMjtcbiAgICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMSAvIDQsIDEgLyAzLCAxIC8gMiwgMiAvIDMsIDMgLyA0XSkge1xuICAgICAgICBjb25zdCB0eCA9IGxlZnQgKyBmcmFjICogdGhpcy5tLnJlY3RXO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZjBjYywgMC41NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4odHgsIHRvcCAtIDkgKiB0aGlzLm0ucywgdHgsIHRvcCAtIDIgKiB0aGlzLm0ucyk7XG4gICAgICAgIGcubGluZUJldHdlZW4odHgsIHRvcCArIHRoaXMubS5yZWN0SCArIDIgKiB0aGlzLm0ucywgdHgsIHRvcCArIHRoaXMubS5yZWN0SCArIDkgKiB0aGlzLm0ucyk7XG4gICAgICB9XG4gICAgICBjb25zdCBtaWRZID0gdG9wICsgdGhpcy5tLnJlY3RIICogMC41O1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmYwY2MsIDAuNTUpO1xuICAgICAgZy5saW5lQmV0d2VlbihsZWZ0IC0gOSAqIHRoaXMubS5zLCBtaWRZLCBsZWZ0IC0gMiAqIHRoaXMubS5zLCBtaWRZKTtcbiAgICAgIGcubGluZUJldHdlZW4obGVmdCArIHRoaXMubS5yZWN0VyArIDIgKiB0aGlzLm0ucywgbWlkWSwgbGVmdCArIHRoaXMubS5yZWN0VyArIDkgKiB0aGlzLm0ucywgbWlkWSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdDdXRPdmVybGF5cygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5jdXRPdmVybGF5R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2N1dHRpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG5cbiAgICBpZiAob3JkZXIuc2hhcGUgPT09ICdyb3VuZCcpIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLm0ucGFuUmFkaXVzO1xuXG4gICAgICAvLyBIaWdobGlnaHQgdW5lcXVhbCBzbGljZXMgaW4gcmVkIGlmIGZhaXJuZXNzIHNlbnNvciBqdXN0IGZhaWxlZFxuICAgICAgaWYgKHRoaXMuZmFpbEhpZ2hsaWdodFRpbWVyID4gMCAmJiB0aGlzLmZhaWxTbGljZUluZGljZXMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBnZW9zID0gYnVpbGRSb3VuZFNsaWNlcyh0aGlzLnNwb2tlQW5nbGVzKTtcbiAgICAgICAgZm9yIChjb25zdCBpZHggb2YgdGhpcy5mYWlsU2xpY2VJbmRpY2VzKSB7XG4gICAgICAgICAgY29uc3Qgc2wgPSBnZW9zW2lkeF07XG4gICAgICAgICAgaWYgKCFzbCkgY29udGludWU7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHhmZjJhMWYsIDAuMzggKiBNYXRoLm1pbigxLCB0aGlzLmZhaWxIaWdobGlnaHRUaW1lcikpO1xuICAgICAgICAgIGcuc2xpY2UodGhpcy5tLnBhblgsIHRoaXMubS5wYW5ZLCByLCBzbC5zdGFydEFuZ2xlLCBzbC5lbmRBbmdsZSwgZmFsc2UpO1xuICAgICAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IHBsYWNlZCByYWRpYWwgc3Bva2VzXG4gICAgICBmb3IgKGNvbnN0IGFuZyBvZiB0aGlzLnNwb2tlQW5nbGVzKSB7XG4gICAgICAgIGNvbnN0IGV4ID0gdGhpcy5tLnBhblggKyBNYXRoLmNvcyhhbmcpICogcjtcbiAgICAgICAgY29uc3QgZXkgPSB0aGlzLm0ucGFuWSArIE1hdGguc2luKGFuZykgKiByO1xuICAgICAgICBnLmxpbmVTdHlsZSg2LCAweDNiMTUwNywgMC42NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4odGhpcy5tLnBhblgsIHRoaXMubS5wYW5ZLCBleCwgZXkpO1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCAweGZmZjVkNiwgMC45OCk7XG4gICAgICAgIGcubGluZUJldHdlZW4odGhpcy5tLnBhblgsIHRoaXMubS5wYW5ZLCBleCwgZXkpO1xuICAgICAgfVxuXG4gICAgICAvLyBMaXZlIGhvdmVyIGd1aWRlIGxpbmVcbiAgICAgIGlmICh0aGlzLnBvaW50ZXJIb3ZlcmluZ1Bhbikge1xuICAgICAgICBjb25zdCBleCA9IHRoaXMubS5wYW5YICsgTWF0aC5jb3ModGhpcy5ob3ZlckFuZ2xlKSAqIChyICsgNik7XG4gICAgICAgIGNvbnN0IGV5ID0gdGhpcy5tLnBhblkgKyBNYXRoLnNpbih0aGlzLmhvdmVyQW5nbGUpICogKHIgKyA2KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZTA2NiwgMC44NSk7XG4gICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgdGhpcy5tLnBhblgsIHRoaXMubS5wYW5ZLCBleCwgZXksIDgsIDYpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBsZWZ0ID0gdGhpcy5tLnBhblggLSB0aGlzLm0ucmVjdFcgLyAyO1xuICAgICAgY29uc3QgdG9wID0gdGhpcy5tLnBhblkgLSB0aGlzLm0ucmVjdEggLyAyO1xuXG4gICAgICBpZiAodGhpcy5mYWlsSGlnaGxpZ2h0VGltZXIgPiAwICYmIHRoaXMuZmFpbFNsaWNlSW5kaWNlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGdlb3MgPSBidWlsZFJlY3RTbGljZXModGhpcy52Q3V0cywgdGhpcy5oQ3V0cyk7XG4gICAgICAgIGZvciAoY29uc3QgaWR4IG9mIHRoaXMuZmFpbFNsaWNlSW5kaWNlcykge1xuICAgICAgICAgIGNvbnN0IHNsID0gZ2Vvc1tpZHhdO1xuICAgICAgICAgIGlmICghc2wpIGNvbnRpbnVlO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmYyYTFmLCAwLjM4ICogTWF0aC5taW4oMSwgdGhpcy5mYWlsSGlnaGxpZ2h0VGltZXIpKTtcbiAgICAgICAgICBnLmZpbGxSZWN0KFxuICAgICAgICAgICAgbGVmdCArIHNsLngwICogdGhpcy5tLnJlY3RXLFxuICAgICAgICAgICAgdG9wICsgc2wueTAgKiB0aGlzLm0ucmVjdEgsXG4gICAgICAgICAgICAoc2wueDEgLSBzbC54MCkgKiB0aGlzLm0ucmVjdFcsXG4gICAgICAgICAgICAoc2wueTEgLSBzbC55MCkgKiB0aGlzLm0ucmVjdEhcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBsYWNlZCB2ZXJ0aWNhbCBjdXRzXG4gICAgICBmb3IgKGNvbnN0IHZ4IG9mIHRoaXMudkN1dHMpIHtcbiAgICAgICAgY29uc3QgeCA9IGxlZnQgKyB2eCAqIHRoaXMubS5yZWN0VztcbiAgICAgICAgZy5saW5lU3R5bGUoNiwgMHgzYjE1MDcsIDAuNjUpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHgsIHRvcCwgeCwgdG9wICsgdGhpcy5tLnJlY3RIKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmY1ZDYsIDAuOTgpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHgsIHRvcCwgeCwgdG9wICsgdGhpcy5tLnJlY3RIKTtcbiAgICAgIH1cbiAgICAgIC8vIFBsYWNlZCBob3Jpem9udGFsIGN1dHNcbiAgICAgIGZvciAoY29uc3QgaHkgb2YgdGhpcy5oQ3V0cykge1xuICAgICAgICBjb25zdCB5ID0gdG9wICsgaHkgKiB0aGlzLm0ucmVjdEg7XG4gICAgICAgIGcubGluZVN0eWxlKDYsIDB4M2IxNTA3LCAwLjY1KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihsZWZ0LCB5LCBsZWZ0ICsgdGhpcy5tLnJlY3RXLCB5KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmY1ZDYsIDAuOTgpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGxlZnQsIHksIGxlZnQgKyB0aGlzLm0ucmVjdFcsIHkpO1xuICAgICAgfVxuXG4gICAgICAvLyBMaXZlIGhvdmVyIGd1aWRlIGxpbmVcbiAgICAgIGlmICh0aGlzLnBvaW50ZXJIb3ZlcmluZ1Bhbikge1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZlMDY2LCAwLjg1KTtcbiAgICAgICAgaWYgKHRoaXMucmVjdEN1dE1vZGUgPT09ICd2ZXJ0aWNhbCcpIHtcbiAgICAgICAgICBjb25zdCB4ID0gbGVmdCArIHRoaXMuaG92ZXJOb3JtWCAqIHRoaXMubS5yZWN0VztcbiAgICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIHgsIHRvcCAtIDQsIHgsIHRvcCArIHRoaXMubS5yZWN0SCArIDQsIDgsIDYpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IHkgPSB0b3AgKyB0aGlzLmhvdmVyTm9ybVkgKiB0aGlzLm0ucmVjdEg7XG4gICAgICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCBsZWZ0IC0gNCwgeSwgbGVmdCArIHRoaXMubS5yZWN0VyArIDQsIHksIDgsIDYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDA6IG51bWJlcixcbiAgICB5MDogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICBkYXNoOiBudW1iZXIsXG4gICAgZ2FwOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWwgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgwLCB5MCwgeDEsIHkxKTtcbiAgICBpZiAodG90YWwgPD0gMSkgcmV0dXJuO1xuICAgIGNvbnN0IGR4ID0gKHgxIC0geDApIC8gdG90YWw7XG4gICAgY29uc3QgZHkgPSAoeTEgLSB5MCkgLyB0b3RhbDtcbiAgICBsZXQgZCA9IDA7XG4gICAgd2hpbGUgKGQgPCB0b3RhbCkge1xuICAgICAgY29uc3QgZW5kID0gTWF0aC5taW4oZCArIGRhc2gsIHRvdGFsKTtcbiAgICAgIGcubGluZUJldHdlZW4oeDAgKyBkeCAqIGQsIHkwICsgZHkgKiBkLCB4MCArIGR4ICogZW5kLCB5MCArIGR5ICogZW5kKTtcbiAgICAgIGQgKz0gZGFzaCArIGdhcDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHQoKTogdm9pZCB7XG4gICAgdGhpcy5vcmRlclByb2dyZXNzVGV4dC5zZXRUZXh0KGBPUkRFUiAke01hdGgubWluKHRoaXMub3JkZXJJbmRleCArIDEsIFNISUZUX09SREVSUy5sZW5ndGgpfS8ke1NISUZUX09SREVSUy5sZW5ndGh9YCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgJCR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLnN0cmVha1RleHQuc2V0VGV4dCh0aGlzLnN0cmVhayA+PSAyID8gYFx1MjYwNSAke3RoaXMuc3RyZWFrfXggU1RSRUFLYCA6ICcnKTtcbiAgICB0aGlzLnJlZHJhd1BhdGllbmNlQmFyKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc3RvbmUtb3ZlbiBlbWJlciBwYXJ0aWNsZXNcbiAgICB0aGlzLnVwZGF0ZUVtYmVycyhkdCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gR2VudGxlIGNyaXRpYyBwYXRpZW5jZSBkcmFpbiBkdXJpbmcgYWN0aXZlIHBsYXkgKHZlcnkgZmFpciBmb3IgR3JhZGUgMyBtYXRoISlcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2N1dHRpbmcnIHx8IHRoaXMucGhhc2UgPT09ICdzZXJ2aW5nJykge1xuICAgICAgdGhpcy5wYXRpZW5jZSA9IE1hdGgubWF4KDAsIHRoaXMucGF0aWVuY2UgLSBkdCAqIDEuMTUpO1xuICAgICAgdGhpcy5yZWRyYXdQYXRpZW5jZUJhcigpO1xuICAgICAgaWYgKHRoaXMucGF0aWVuY2UgPD0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRmFpbCBoaWdobGlnaHQgZGVjYXlcbiAgICBpZiAodGhpcy5mYWlsSGlnaGxpZ2h0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZhaWxIaWdobGlnaHRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZmFpbEhpZ2hsaWdodFRpbWVyIC0gZHQpO1xuICAgICAgdGhpcy5yZWRyYXdDdXRPdmVybGF5cygpO1xuICAgIH1cblxuICAgIC8vIFJ1c2gtaG91ciBjbGVhbnVwIHRpbWVyXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdjbGVhbnVwJykge1xuICAgICAgdGhpcy5jbGVhbnVwVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNsZWFudXBUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IHBjdCA9IDEgLSB0aGlzLmNsZWFudXBUaW1lciAvIHRoaXMuY2xlYW51cER1cmF0aW9uO1xuICAgICAgY29uc3QgYncgPSAyNDAgKiB0aGlzLm0ucztcbiAgICAgIGNvbnN0IGJoID0gMTYgKiB0aGlzLm0ucztcbiAgICAgIHRoaXMuY2xlYW51cEJhckdmeC5jbGVhcigpO1xuICAgICAgdGhpcy5jbGVhbnVwQmFyR2Z4LmZpbGxTdHlsZSgweDI5MGUwNSwgMSk7XG4gICAgICB0aGlzLmNsZWFudXBCYXJHZnguZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIDI2ICogdGhpcy5tLnMsIGJ3LCBiaCwgOCk7XG4gICAgICB0aGlzLmNsZWFudXBCYXJHZnguZmlsbFN0eWxlKDB4ZmZjOTRkLCAxKTtcbiAgICAgIHRoaXMuY2xlYW51cEJhckdmeC5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiArIDIsIDI2ICogdGhpcy5tLnMgKyAyLCBNYXRoLm1heCg2LCAoYncgLSA0KSAqIHBjdCksIGJoIC0gNCwgNik7XG5cbiAgICAgIGlmICh0aGlzLmNsZWFudXBUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuY2xlYW51cENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdjdXR0aW5nJztcbiAgICAgICAgdGhpcy5jbGVhckFsbEN1dHMoKTtcbiAgICAgICAgdGhpcy5zZXRDcml0aWNSZWFjdGlvbigwLCAnQm9hcmQgaXMgY2xlYW4hIFRyeSBlcXVhbCBzbGljZXMgbm93LicpO1xuICAgICAgICB0aGlzLnVwZGF0ZUN1dHRpbmdCdXR0b25zKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVtYmVycyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZW1iZXJQYXJ0aWNsZXMubGVuZ3RoIDwgMTQgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogNykge1xuICAgICAgY29uc3Qgb3ggPSB0aGlzLnN0b25lT3Zlbi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjAgKiB0aGlzLm0ucztcbiAgICAgIGNvbnN0IG95ID0gdGhpcy5zdG9uZU92ZW4ueSAtIDEwICogdGhpcy5tLnM7XG4gICAgICB0aGlzLmVtYmVyUGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBveCxcbiAgICAgICAgeTogb3ksXG4gICAgICAgIHZ5OiAtKDE4ICsgTWF0aC5yYW5kb20oKSAqIDI2KSAqIHRoaXMubS5zLFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICByOiAoMi4yICsgTWF0aC5yYW5kb20oKSAqIDIuNSkgKiB0aGlzLm0ucyxcbiAgICAgICAgbGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuOCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1iZXJHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5lbWJlclBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZW1iZXJQYXJ0aWNsZXNbaV07XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC54ICs9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA0ICsgaSkgKiA4ICogZHQ7XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5lbWJlclBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWJlckdmeC5maWxsU3R5bGUoMHhmZmFlMzMsIE1hdGgubWluKDAuODUsIHAubGlmZSkpO1xuICAgICAgdGhpcy5lbWJlckdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnIpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyBoZWxwZXJzIGZvciB3aW5kb3cuZ2FtZSBwbGF5dGVzdCBwcm9iZXNcbiAgcHVibGljIHBsYWNlRGVtb0ZhaXJDdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdjdXR0aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBpZiAob3JkZXIuc2hhcGUgPT09ICdyb3VuZCcpIHtcbiAgICAgIHRoaXMuc3Bva2VBbmdsZXMgPSBnZXRJZGVhbFJvdW5kU3Bva2VzKG9yZGVyLmRlbm9taW5hdG9yKTtcbiAgICAgIHRoaXMuY3V0SGlzdG9yeSA9IHRoaXMuc3Bva2VBbmdsZXMubWFwKCgpID0+ICh7IHR5cGU6ICdzcG9rZScgYXMgY29uc3QgfSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBpZGVhbCA9IGdldElkZWFsUmVjdEN1dHMob3JkZXIuZGVub21pbmF0b3IpO1xuICAgICAgdGhpcy52Q3V0cyA9IFsuLi5pZGVhbC52Q3V0c107XG4gICAgICB0aGlzLmhDdXRzID0gWy4uLmlkZWFsLmhDdXRzXTtcbiAgICAgIHRoaXMuY3V0SGlzdG9yeSA9IFtcbiAgICAgICAgLi4udGhpcy52Q3V0cy5tYXAoKCkgPT4gKHsgdHlwZTogJ3YnIGFzIGNvbnN0IH0pKSxcbiAgICAgICAgLi4udGhpcy5oQ3V0cy5tYXAoKCkgPT4gKHsgdHlwZTogJ2gnIGFzIGNvbnN0IH0pKSxcbiAgICAgIF07XG4gICAgfVxuICAgIHRoaXMudXBkYXRlTGl2ZVNlbnNvclByZXZpZXcoKTtcbiAgICB0aGlzLnVwZGF0ZUN1dHRpbmdCdXR0b25zKCk7XG4gICAgdGhpcy5yZWRyYXdDdXRPdmVybGF5cygpO1xuICAgIHRoaXMucnVuRmFpcm5lc3NDaGVjaygpO1xuICB9XG5cbiAgcHVibGljIHNlcnZlRGVtb0V4YWN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdzZXJ2aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWluKG9yZGVyLm51bWVyYXRvciwgdGhpcy5zbGljZXMubGVuZ3RoKTsgaSsrKSB7XG4gICAgICB0aGlzLnBsYWNlU2xpY2VPblBsYXRlKHRoaXMuc2xpY2VzW2ldKTtcbiAgICB9XG4gICAgdGhpcy5yaW5nQmVsbEFuZFNlcnZlKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLmNlaWwoKHRoaXMucGF0aWVuY2UgLyB0aGlzLm1heFBhdGllbmNlKSAqIDMpLFxuICAgICAgcGF0aWVuY2U6IE1hdGgucm91bmQodGhpcy5wYXRpZW5jZSksXG4gICAgICBtYXhQYXRpZW5jZTogdGhpcy5tYXhQYXRpZW5jZSxcbiAgICAgIG9yZGVySW5kZXg6IHRoaXMub3JkZXJJbmRleCxcbiAgICAgIHRvdGFsT3JkZXJzOiBTSElGVF9PUkRFUlMubGVuZ3RoLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHByaXN0aW5lQ291bnQ6IHRoaXMucHJpc3RpbmVDb3VudCxcbiAgICAgIHNlcnZlZFNsaWNlczogdGhpcy5nZXRTZXJ2ZWRDb3VudCgpLFxuICAgICAgdGFyZ2V0TnVtZXJhdG9yOiBvcmRlci5udW1lcmF0b3IsXG4gICAgICB0YXJnZXREZW5vbWluYXRvcjogb3JkZXIuZGVub21pbmF0b3IsXG4gICAgICBjdXRDb3VudDogdGhpcy5jdXRIaXN0b3J5Lmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMubT8ucGFuWCA/PyA2NDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMubT8ucGFuWSA/PyAzNjApLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gc25hcDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBGYWlybmVzc0V2YWx1YXRpb24sIFJlY3RTbGljZUdlbywgUm91bmRTbGljZUdlbyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBUV09fUEkgPSBNYXRoLlBJICogMjtcblxuZXhwb3J0IGZ1bmN0aW9uIG5vcm1hbGl6ZUFuZ2xlKHJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IGEgPSByYWQgJSBUV09fUEk7XG4gIGlmIChhIDwgMCkgYSArPSBUV09fUEk7XG4gIHJldHVybiBhO1xufVxuXG4vKipcbiAqIFNuYXAgcmFkaWFsIGFuZ2xlIHRvIDE1LWRlZ3JlZSBpbmNyZW1lbnRzIChQSSAvIDEyKSB3aGVuIGNsb3NlLFxuICogb3IgNS1kZWdyZWUgaW5jcmVtZW50cyBvdGhlcndpc2Ugc28gcGxheWVycyBjYW4gY2xlYW5seSBoaXQgNDUvNjAvOTAvMTIwLzE4MFxuICogd2hpbGUgc3RpbGwgYmVpbmcgYWJsZSB0byBtYWtlIGdlbnVpbmVseSB1bmVxdWFsIGN1dHMgaWYgdGhleSBtaXNqdWRnZSBzcGFjaW5nLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc25hcFJhZGlhbEFuZ2xlKHJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3Qgbm9ybSA9IG5vcm1hbGl6ZUFuZ2xlKHJhZCk7XG4gIGNvbnN0IHN0ZXAxNSA9IE1hdGguUEkgLyAxMjsgLy8gMTUgZGVnXG4gIGNvbnN0IG5lYXJlc3QxNSA9IE1hdGgucm91bmQobm9ybSAvIHN0ZXAxNSkgKiBzdGVwMTU7XG4gIGlmIChNYXRoLmFicyhub3JtIC0gbmVhcmVzdDE1KSA8IChNYXRoLlBJIC8gMzYpKSB7XG4gICAgcmV0dXJuIG5vcm1hbGl6ZUFuZ2xlKG5lYXJlc3QxNSk7XG4gIH1cbiAgY29uc3Qgc3RlcDUgPSBNYXRoLlBJIC8gMzY7IC8vIDUgZGVnXG4gIHJldHVybiBub3JtYWxpemVBbmdsZShNYXRoLnJvdW5kKG5vcm0gLyBzdGVwNSkgKiBzdGVwNSk7XG59XG5cbi8qKlxuICogU25hcCByZWN0YW5ndWxhciBjdXQgY29vcmRpbmF0ZSAoMC4uMSkgZ2VudGx5IHRvIGNvbW1vbiBmcmFjdGlvbiB0aWNrc1xuICogKDEvMiwgMS8zLCAyLzMsIDEvNCwgMy80LCAxLzYsIDUvNiwgMS84LCAzLzgsIDUvOCwgNy84KSB3aXRoaW4gMC4wMjRcbiAqIHNvIHRvdWNoL21vdXNlIGZlZWxzIGNyaXNwIHdpdGhvdXQgYXV0by1zb2x2aW5nIHVuZXF1YWwgcGxhY2VtZW50cy5cbiAqL1xuY29uc3QgUkVDVF9TTkFQX1RJQ0tTID0gW1xuICAxIC8gOCwgMSAvIDYsIDEgLyA0LCAxIC8gMywgMyAvIDgsIDEgLyAyLCA1IC8gOCwgMiAvIDMsIDMgLyA0LCA1IC8gNiwgNyAvIDgsXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gc25hcFJlY3RDb29yZCh0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMC4wNiwgTWF0aC5taW4oMC45NCwgdCkpO1xuICBsZXQgYmVzdCA9IGNsYW1wZWQ7XG4gIGxldCBiZXN0RGlzdCA9IDAuMDI2O1xuICBmb3IgKGNvbnN0IHRpY2sgb2YgUkVDVF9TTkFQX1RJQ0tTKSB7XG4gICAgY29uc3QgZCA9IE1hdGguYWJzKGNsYW1wZWQgLSB0aWNrKTtcbiAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICBiZXN0ID0gdGljaztcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGJlc3Q7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFJvdW5kU2xpY2VzKHNwb2tlQW5nbGVzOiBudW1iZXJbXSk6IFJvdW5kU2xpY2VHZW9bXSB7XG4gIGlmIChzcG9rZUFuZ2xlcy5sZW5ndGggPCAyKSByZXR1cm4gW107XG4gIGNvbnN0IHNvcnRlZCA9IFsuLi5zcG9rZUFuZ2xlc10ubWFwKG5vcm1hbGl6ZUFuZ2xlKS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gIGNvbnN0IHNsaWNlczogUm91bmRTbGljZUdlb1tdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc29ydGVkLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3Qgc3RhcnRBbmdsZSA9IHNvcnRlZFtpXTtcbiAgICBjb25zdCBuZXh0QW5nbGUgPSBpICsgMSA8IHNvcnRlZC5sZW5ndGggPyBzb3J0ZWRbaSArIDFdIDogc29ydGVkWzBdICsgVFdPX1BJO1xuICAgIGNvbnN0IHNwYW4gPSBuZXh0QW5nbGUgLSBzdGFydEFuZ2xlO1xuICAgIHNsaWNlcy5wdXNoKHtcbiAgICAgIGluZGV4OiBpLFxuICAgICAgc3RhcnRBbmdsZSxcbiAgICAgIGVuZEFuZ2xlOiBuZXh0QW5nbGUsXG4gICAgICBzcGFuLFxuICAgICAgYXJlYVJhdGlvOiBzcGFuIC8gVFdPX1BJLFxuICAgICAgbWlkQW5nbGU6IHN0YXJ0QW5nbGUgKyBzcGFuICogMC41LFxuICAgIH0pO1xuICB9XG4gIHJldHVybiBzbGljZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFJlY3RTbGljZXModkN1dHM6IG51bWJlcltdLCBoQ3V0czogbnVtYmVyW10pOiBSZWN0U2xpY2VHZW9bXSB7XG4gIGNvbnN0IHhzID0gWzAsIC4uLnZDdXRzLmZpbHRlcigodikgPT4gdiA+IDAuMDIgJiYgdiA8IDAuOTgpLnNvcnQoKGEsIGIpID0+IGEgLSBiKSwgMV07XG4gIGNvbnN0IHlzID0gWzAsIC4uLmhDdXRzLmZpbHRlcigoaCkgPT4gaCA+IDAuMDIgJiYgaCA8IDAuOTgpLnNvcnQoKGEsIGIpID0+IGEgLSBiKSwgMV07XG4gIGlmICh4cy5sZW5ndGggLSAxID09PSAxICYmIHlzLmxlbmd0aCAtIDEgPT09IDEpIHJldHVybiBbXTtcblxuICBjb25zdCBzbGljZXM6IFJlY3RTbGljZUdlb1tdID0gW107XG4gIGxldCBpZHggPSAwO1xuICBmb3IgKGxldCByID0gMDsgciA8IHlzLmxlbmd0aCAtIDE7IHIrKykge1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgeHMubGVuZ3RoIC0gMTsgYysrKSB7XG4gICAgICBjb25zdCB4MCA9IHhzW2NdO1xuICAgICAgY29uc3QgeDEgPSB4c1tjICsgMV07XG4gICAgICBjb25zdCB5MCA9IHlzW3JdO1xuICAgICAgY29uc3QgeTEgPSB5c1tyICsgMV07XG4gICAgICBzbGljZXMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpZHgrKyxcbiAgICAgICAgeDAsXG4gICAgICAgIHkwLFxuICAgICAgICB4MSxcbiAgICAgICAgeTEsXG4gICAgICAgIGFyZWFSYXRpbzogKHgxIC0geDApICogKHkxIC0geTApLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBzbGljZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUZhaXJuZXNzKFxuICBhcmVhczogbnVtYmVyW10sXG4gIHRhcmdldERlbm9taW5hdG9yOiBudW1iZXJcbik6IEZhaXJuZXNzRXZhbHVhdGlvbiB7XG4gIGNvbnN0IHNsaWNlQ291bnQgPSBhcmVhcy5sZW5ndGg7XG4gIGlmIChzbGljZUNvdW50IDwgMikge1xuICAgIHJldHVybiB7XG4gICAgICBzbGljZUNvdW50LFxuICAgICAgYXJlYXMsXG4gICAgICBtaW5BcmVhOiAxLFxuICAgICAgbWF4QXJlYTogMSxcbiAgICAgIGlzRXF1YWxBcmVhOiBmYWxzZSxcbiAgICAgIGlzUHJpc3RpbmU6IGZhbHNlLFxuICAgICAgbWF0Y2hlc0Rlbm9taW5hdG9yOiBmYWxzZSxcbiAgICAgIHVuZXF1YWxJbmRpY2VzOiBbXSxcbiAgICAgIG1lc3NhZ2U6ICdQbGFjZSBjdXRzIHRvIHBhcnRpdGlvbiB0aGUgcGl6emEhJyxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgaWRlYWxBcmVhID0gMSAvIHNsaWNlQ291bnQ7XG4gIGxldCBtaW5BcmVhID0gSW5maW5pdHk7XG4gIGxldCBtYXhBcmVhID0gLUluZmluaXR5O1xuICBsZXQgbWF4UmVsRGV2ID0gMDtcbiAgY29uc3QgdW5lcXVhbEluZGljZXM6IG51bWJlcltdID0gW107XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBhcmVhcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGEgPSBhcmVhc1tpXTtcbiAgICBpZiAoYSA8IG1pbkFyZWEpIG1pbkFyZWEgPSBhO1xuICAgIGlmIChhID4gbWF4QXJlYSkgbWF4QXJlYSA9IGE7XG4gICAgY29uc3QgcmVsRGV2ID0gTWF0aC5hYnMoYSAtIGlkZWFsQXJlYSkgLyBpZGVhbEFyZWE7XG4gICAgaWYgKHJlbERldiA+IG1heFJlbERldikgbWF4UmVsRGV2ID0gcmVsRGV2O1xuICAgIGlmIChyZWxEZXYgPiAwLjA4NSkge1xuICAgICAgdW5lcXVhbEluZGljZXMucHVzaChpKTtcbiAgICB9XG4gIH1cblxuICAvLyBFcXVhbC1hcmVhIHRvbGVyYW5jZTogbWF4IHJlbGF0aXZlIGRldmlhdGlvbiA8PSA4LjUlIChhbmQgcmF0aW8gPD0gMS4xOClcbiAgY29uc3QgaXNFcXVhbEFyZWEgPSBtYXhSZWxEZXYgPD0gMC4wODUgJiYgbWF4QXJlYSAvIE1hdGgubWF4KG1pbkFyZWEsIDAuMDAwMSkgPD0gMS4xODtcbiAgY29uc3QgaXNQcmlzdGluZSA9IGlzRXF1YWxBcmVhICYmIG1heFJlbERldiA8PSAwLjAzO1xuICBjb25zdCBtYXRjaGVzRGVub21pbmF0b3IgPSBzbGljZUNvdW50ID09PSB0YXJnZXREZW5vbWluYXRvcjtcblxuICBsZXQgbWVzc2FnZSA9ICcnO1xuICBpZiAoIWlzRXF1YWxBcmVhKSB7XG4gICAgbWVzc2FnZSA9IGBVbmVxdWFsIGFyZWFzISBTbGljZXMgbXVzdCBhbGwgYmUgdGhlIHNhbWUgc2l6ZS5gO1xuICB9IGVsc2UgaWYgKCFtYXRjaGVzRGVub21pbmF0b3IpIHtcbiAgICBtZXNzYWdlID0gYEVxdWFsIDEvJHtzbGljZUNvdW50fSBzbGljZXMgXHUyMDE0IG9yZGVyIG5lZWRzIDEvJHt0YXJnZXREZW5vbWluYXRvcn0hYDtcbiAgfSBlbHNlIGlmIChpc1ByaXN0aW5lKSB7XG4gICAgbWVzc2FnZSA9IGBQcmlzdGluZSAxLyR7dGFyZ2V0RGVub21pbmF0b3J9IHNsaWNlcyEgTW92ZSB0byBzZXJ2aW5nIHBsYXRlLmA7XG4gIH0gZWxzZSB7XG4gICAgbWVzc2FnZSA9IGBGYWlyIDEvJHt0YXJnZXREZW5vbWluYXRvcn0gc2xpY2VzISBNb3ZlIHRvIHNlcnZpbmcgcGxhdGUuYDtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc2xpY2VDb3VudCxcbiAgICBhcmVhcyxcbiAgICBtaW5BcmVhLFxuICAgIG1heEFyZWEsXG4gICAgaXNFcXVhbEFyZWEsXG4gICAgaXNQcmlzdGluZSxcbiAgICBtYXRjaGVzRGVub21pbmF0b3IsXG4gICAgdW5lcXVhbEluZGljZXMsXG4gICAgbWVzc2FnZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldElkZWFsUm91bmRTcG9rZXMoZGVub21pbmF0b3I6IG51bWJlcik6IG51bWJlcltdIHtcbiAgY29uc3Qgc3Bva2VzOiBudW1iZXJbXSA9IFtdO1xuICBjb25zdCBzdGFydCA9IC1NYXRoLlBJIC8gMjtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBkZW5vbWluYXRvcjsgaSsrKSB7XG4gICAgc3Bva2VzLnB1c2gobm9ybWFsaXplQW5nbGUoc3RhcnQgKyAoaSAqIFRXT19QSSkgLyBkZW5vbWluYXRvcikpO1xuICB9XG4gIHJldHVybiBzcG9rZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRJZGVhbFJlY3RDdXRzKGRlbm9taW5hdG9yOiBudW1iZXIpOiB7IHZDdXRzOiBudW1iZXJbXTsgaEN1dHM6IG51bWJlcltdIH0ge1xuICBpZiAoZGVub21pbmF0b3IgPT09IDIpIHJldHVybiB7IHZDdXRzOiBbMC41XSwgaEN1dHM6IFtdIH07XG4gIGlmIChkZW5vbWluYXRvciA9PT0gMykgcmV0dXJuIHsgdkN1dHM6IFsxIC8gMywgMiAvIDNdLCBoQ3V0czogW10gfTtcbiAgaWYgKGRlbm9taW5hdG9yID09PSA0KSByZXR1cm4geyB2Q3V0czogWzAuNV0sIGhDdXRzOiBbMC41XSB9O1xuICBpZiAoZGVub21pbmF0b3IgPT09IDYpIHJldHVybiB7IHZDdXRzOiBbMSAvIDMsIDIgLyAzXSwgaEN1dHM6IFswLjVdIH07XG4gIGlmIChkZW5vbWluYXRvciA9PT0gOCkgcmV0dXJuIHsgdkN1dHM6IFswLjI1LCAwLjUsIDAuNzVdLCBoQ3V0czogWzAuNV0gfTtcbiAgY29uc3QgdkN1dHM6IG51bWJlcltdID0gW107XG4gIGZvciAobGV0IGkgPSAxOyBpIDwgZGVub21pbmF0b3I7IGkrKykgdkN1dHMucHVzaChpIC8gZGVub21pbmF0b3IpO1xuICByZXR1cm4geyB2Q3V0cywgaEN1dHM6IFtdIH07XG59XG4iLCAiaW1wb3J0IHsgT3JkZXJTcGVjIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTSElGVF9PUkRFUlM6IE9yZGVyU3BlY1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdNYXJnaGVyaXRhIENsYXNzaWNhJyxcbiAgICBzaGFwZTogJ3JvdW5kJyxcbiAgICB0ZXh0dXJlOiAncGl6emFfbWFyZ2hlcml0YV9yb3VuZCcsXG4gICAgbnVtZXJhdG9yOiAxLFxuICAgIGRlbm9taW5hdG9yOiAyLFxuICAgIGhpbnQ6ICdQbGFjZSAyIG9wcG9zaXRlIHJhZGlhbCBjdXRzIHRvIG1ha2UgaGFsdmVzICgxLzIpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ1BlcHBlcm9uaSBUcmFkaXppb25hbGUnLFxuICAgIHNoYXBlOiAncm91bmQnLFxuICAgIHRleHR1cmU6ICdwaXp6YV9wZXBwZXJvbmlfcm91bmQnLFxuICAgIG51bWVyYXRvcjogMyxcbiAgICBkZW5vbWluYXRvcjogNCxcbiAgICBoaW50OiAnUGxhY2UgNCBlcXVhbCByYWRpYWwgY3V0cyB0byBtYWtlIGZvdXJ0aHMgKDEvNCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnU2ljaWxpYW4gT3J0b2xhbmEnLFxuICAgIHNoYXBlOiAncmVjdCcsXG4gICAgdGV4dHVyZTogJ3BpenphX3ZlZ2dpZV9yZWN0JyxcbiAgICBudW1lcmF0b3I6IDIsXG4gICAgZGVub21pbmF0b3I6IDMsXG4gICAgaGludDogJ1BsYWNlIDIgZXZlbmx5IHNwYWNlZCBjdXRzIHRvIG1ha2UgdGhpcmRzICgxLzMpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ01hcmdoZXJpdGEgVHJlIFBhcnRpJyxcbiAgICBzaGFwZTogJ3JvdW5kJyxcbiAgICB0ZXh0dXJlOiAncGl6emFfbWFyZ2hlcml0YV9yb3VuZCcsXG4gICAgbnVtZXJhdG9yOiAyLFxuICAgIGRlbm9taW5hdG9yOiAzLFxuICAgIGhpbnQ6ICdQbGFjZSAzIGV2ZW5seSBzcGFjZWQgc3Bva2VzICgxMjBcdTAwQjAgYXBhcnQpIGZvciB0aGlyZHMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnU2ljaWxpYW4gUGVwcGVyb25pJyxcbiAgICBzaGFwZTogJ3JlY3QnLFxuICAgIHRleHR1cmU6ICdwaXp6YV9wZXBwZXJvbmlfcmVjdCcsXG4gICAgbnVtZXJhdG9yOiAzLFxuICAgIGRlbm9taW5hdG9yOiA0LFxuICAgIGhpbnQ6ICdNYWtlIDQgZXF1YWwgc3RyaXBzIG9yIGEgMlx1MDBENzIgZ3JpZCBmb3IgZm91cnRocyAoMS80KS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdGl0bGU6ICdQZXBwZXJvbmkgU2VzdGEnLFxuICAgIHNoYXBlOiAncm91bmQnLFxuICAgIHRleHR1cmU6ICdwaXp6YV9wZXBwZXJvbmlfcm91bmQnLFxuICAgIG51bWVyYXRvcjogNSxcbiAgICBkZW5vbWluYXRvcjogNixcbiAgICBoaW50OiAnUGxhY2UgNiBlcXVhbCBzcG9rZXMgKDYwXHUwMEIwIGFwYXJ0KSBmb3Igc2l4dGhzICgxLzYpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICB0aXRsZTogJ1NpY2lsaWFuIE9ydG9sYW5hJyxcbiAgICBzaGFwZTogJ3JlY3QnLFxuICAgIHRleHR1cmU6ICdwaXp6YV92ZWdnaWVfcmVjdCcsXG4gICAgbnVtZXJhdG9yOiA1LFxuICAgIGRlbm9taW5hdG9yOiA2LFxuICAgIGhpbnQ6ICdNYWtlIGEgM1x1MDBENzIgZ3JpZCBvciA2IGVxdWFsIHN0cmlwcyBmb3Igc2l4dGhzICgxLzYpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICB0aXRsZTogJ01hcmdoZXJpdGEgR3JhbiBGaW5hbGUnLFxuICAgIHNoYXBlOiAncm91bmQnLFxuICAgIHRleHR1cmU6ICdwaXp6YV9tYXJnaGVyaXRhX3JvdW5kJyxcbiAgICBudW1lcmF0b3I6IDcsXG4gICAgZGVub21pbmF0b3I6IDgsXG4gICAgaGludDogJ1BsYWNlIDggZXF1YWwgc3Bva2VzICg0NVx1MDBCMCBhcGFydCkgZm9yIGVpZ2h0aHMgKDEvOCkhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDUklUSUNfUVVJUFMgPSB7XG4gIHdhaXRpbmc6IFtcbiAgICAnTWFrZSBldmVyeSBzbGljZSBpZGVudGljYWwhJyxcbiAgICAnTXkgbW9ub2NsZSBzcG90cyB1bmV2ZW4gY3V0cyEnLFxuICAgICdQcmVjaXNpb24gaXMgdHJ1ZSBhcnRpc3RyeS4nLFxuICAgICdFcXVhbCBzaGFyZXMgb25seSwgY2hlZiEnLFxuICBdLFxuICBkZWxpZ2h0ZWQ6IFtcbiAgICAnQmVsbGlzc2ltbyEgTWFnbmlmaWNvIScsXG4gICAgJ1BlcmZldHRvISBFeGFjdCB1bml0IGZyYWN0aW9ucyEnLFxuICAgICdFeHF1aXNpdGUgc3ltbWV0cnksIGJyYXZpc3NpbW8hJyxcbiAgICAnQSBjdWxpbmFyeSBtYXN0ZXJwaWVjZSEnLFxuICBdLFxuICB1bmVxdWFsOiBbXG4gICAgJ1ByZXBvc3Rlcm91cyEgVW5lcXVhbCBzbGljZXMhJyxcbiAgICAnT25lIHNsaWNlIGlzIGJpZ2dlciEgVW5hY2NlcHRhYmxlIScsXG4gICAgJ015IGZhaXJuZXNzIHNlbnNvciBzYXlzIE5PIScsXG4gICAgJ1JlLWN1dCEgRXZlcnkgc2hhcmUgbXVzdCBtYXRjaCEnLFxuICBdLFxuICB3cm9uZ0Rlbm9tOiBbXG4gICAgJ0VxdWFsIHNsaWNlcywgd3JvbmcgdW5pdCBmcmFjdGlvbiEnLFxuICAgICdDaGVjayB0aGUgYm90dG9tIG51bWJlciBvbiB0aGUgdGlja2V0IScsXG4gIF0sXG4gIHdyb25nQ291bnQ6IFtcbiAgICAnQ291bnQgdGhlIHNsaWNlcyBvbiBteSBwbGF0ZSEnLFxuICAgICdDaGVjayB0aGUgdG9wIG51bWJlciBvbiB0aGUgdGlja2V0IScsXG4gIF0sXG4gIGNsZWFudXA6IFtcbiAgICAnRmxvdXIgZXZlcnl3aGVyZSEgQ2xlYW4gdXAsIHByb250byEnLFxuICAgICdSdXNoLWhvdXIgbWVzcyEgQ2xlYXIgdGhlIGJvYXJkIScsXG4gIF0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFBpenphVGV4dHVyZUtleSwgUmVjdFNsaWNlR2VvLCBSb3VuZFNsaWNlR2VvIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2xpY2VkVGV4dHVyZVJlc3VsdCB7XG4gIGtleTogc3RyaW5nO1xuICBvZmZzZXRYOiBudW1iZXI7IC8vIGxvY2FsIG9mZnNldCBvZiBzbGljZSBjZW50ZXIgcmVsYXRpdmUgdG8gcGl6emEgY2VudGVyXG4gIG9mZnNldFk6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGFuIG9mZnNjcmVlbiBjbGlwcGVkIHJhc3RlciB0ZXh0dXJlIGZvciBhIHNpbmdsZSByYWRpYWwgd2VkZ2Ugc2xpY2VcbiAqIGRpcmVjdGx5IGZyb20gdGhlIGxvYWRlZCBQaGFzZXIgcGl6emEgaW1hZ2Ugc28gZXZlcnkgc2xpY2Ugc2hvd3MgcmVhbCB0b3BwaW5ncyFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJvdW5kU2xpY2VUZXh0dXJlKFxuICBzY2VuZTogUGhhc2VyLlNjZW5lLFxuICBzb3VyY2VLZXk6IFBpenphVGV4dHVyZUtleSxcbiAgc2xpY2U6IFJvdW5kU2xpY2VHZW8sXG4gIGRpc3BsYXlEaWFtZXRlcjogbnVtYmVyLFxuICB1bmlxdWVJZDogc3RyaW5nXG4pOiBTbGljZWRUZXh0dXJlUmVzdWx0IHtcbiAgY29uc3QgdGV4S2V5ID0gYHNsaWNlX3JvdW5kXyR7dW5pcXVlSWR9XyR7c2xpY2UuaW5kZXh9YDtcbiAgaWYgKHNjZW5lLnRleHR1cmVzLmV4aXN0cyh0ZXhLZXkpKSB7XG4gICAgc2NlbmUudGV4dHVyZXMucmVtb3ZlKHRleEtleSk7XG4gIH1cblxuICBjb25zdCBzaXplID0gTWF0aC5tYXgoNjQsIE1hdGguY2VpbChkaXNwbGF5RGlhbWV0ZXIpICsgMTIpO1xuICBjb25zdCBjeCA9IHNpemUgLyAyO1xuICBjb25zdCBjeSA9IHNpemUgLyAyO1xuICBjb25zdCByID0gZGlzcGxheURpYW1ldGVyIC8gMjtcblxuICBjb25zdCBjYW52YXNUZXggPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXModGV4S2V5LCBzaXplLCBzaXplKTtcbiAgaWYgKCFjYW52YXNUZXgpIHtcbiAgICByZXR1cm4geyBrZXk6IHNvdXJjZUtleSwgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMCwgd2lkdGg6IHNpemUsIGhlaWdodDogc2l6ZSB9O1xuICB9XG4gIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gIGNvbnN0IHNyY0ltZyA9IHNjZW5lLnRleHR1cmVzLmdldChzb3VyY2VLZXkpLmdldFNvdXJjZUltYWdlKCkgYXMgSFRNTEltYWdlRWxlbWVudCB8IEhUTUxDYW52YXNFbGVtZW50O1xuXG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgc2l6ZSwgc2l6ZSk7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyhjeCwgY3kpO1xuICBjdHguYXJjKGN4LCBjeSwgciArIDIsIHNsaWNlLnN0YXJ0QW5nbGUsIHNsaWNlLmVuZEFuZ2xlKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguY2xpcCgpO1xuXG4gIC8vIERyYXcgdGhlIGZ1bGwgcGl6emEgaW1hZ2Ugc2NhbGVkIGludG8gdGhlIGNhbnZhc1xuICBjdHguZHJhd0ltYWdlKHNyY0ltZywgY3ggLSByLCBjeSAtIHIsIGRpc3BsYXlEaWFtZXRlciwgZGlzcGxheURpYW1ldGVyKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICAvLyBDcmlzcCBmcmVzaGx5IGN1dCBjcnVzdCBlZGdlIG91dGxpbmVcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gIGN0eC5hcmMoY3gsIGN5LCByLCBzbGljZS5zdGFydEFuZ2xlLCBzbGljZS5lbmRBbmdsZSk7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyM1YzJkMTMnO1xuICBjdHgubGluZVdpZHRoID0gMztcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFN1YnRsZSB3YXJtIGlubmVyIGhpZ2hsaWdodCBhbG9uZyBjdXQgc2VhbXNcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKGN4LCBjeSk7XG4gIGN0eC5saW5lVG8oY3ggKyBNYXRoLmNvcyhzbGljZS5zdGFydEFuZ2xlKSAqIHIsIGN5ICsgTWF0aC5zaW4oc2xpY2Uuc3RhcnRBbmdsZSkgKiByKTtcbiAgY3R4Lm1vdmVUbyhjeCwgY3kpO1xuICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3Moc2xpY2UuZW5kQW5nbGUpICogciwgY3kgKyBNYXRoLnNpbihzbGljZS5lbmRBbmdsZSkgKiByKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyMzIsIDE3NSwgMC43MiknO1xuICBjdHgubGluZVdpZHRoID0gMS44O1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgY2FudmFzVGV4LnJlZnJlc2goKTtcblxuICByZXR1cm4ge1xuICAgIGtleTogdGV4S2V5LFxuICAgIG9mZnNldFg6IE1hdGguY29zKHNsaWNlLm1pZEFuZ2xlKSAqIChyICogMC41MiksXG4gICAgb2Zmc2V0WTogTWF0aC5zaW4oc2xpY2UubWlkQW5nbGUpICogKHIgKiAwLjUyKSxcbiAgICB3aWR0aDogc2l6ZSxcbiAgICBoZWlnaHQ6IHNpemUsXG4gIH07XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGFuIG9mZnNjcmVlbiBjbGlwcGVkIHJhc3RlciB0ZXh0dXJlIGZvciBhIHJlY3Rhbmd1bGFyIFNpY2lsaWFuIHBpenphIHNsaWNlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlUmVjdFNsaWNlVGV4dHVyZShcbiAgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAgc291cmNlS2V5OiBQaXp6YVRleHR1cmVLZXksXG4gIHNsaWNlOiBSZWN0U2xpY2VHZW8sXG4gIGRpc3BsYXlXOiBudW1iZXIsXG4gIGRpc3BsYXlIOiBudW1iZXIsXG4gIHVuaXF1ZUlkOiBzdHJpbmdcbik6IFNsaWNlZFRleHR1cmVSZXN1bHQge1xuICBjb25zdCB0ZXhLZXkgPSBgc2xpY2VfcmVjdF8ke3VuaXF1ZUlkfV8ke3NsaWNlLmluZGV4fWA7XG4gIGlmIChzY2VuZS50ZXh0dXJlcy5leGlzdHModGV4S2V5KSkge1xuICAgIHNjZW5lLnRleHR1cmVzLnJlbW92ZSh0ZXhLZXkpO1xuICB9XG5cbiAgLy8gTm90ZTogcmVjdGFuZ3VsYXIgcGl6emEgUE5HcyBhcmUgNTEyeDUxMiBwYWRkZWQgd2l0aCB0aGUgYm9keSBjZW50ZXJlZCB2ZXJ0aWNhbGx5XG4gIC8vICh2ZWdnaWVfcmVjdCBib2R5IGlzIHk9OTYuLjQxNiAtPiAzMjBweCB0YWxsOyBwZXBwZXJvbmlfcmVjdCBib2R5IGlzIHk9ODIuLjQzMCAtPiAzNDhweCB0YWxsKVxuICBjb25zdCBzcmNJbWcgPSBzY2VuZS50ZXh0dXJlcy5nZXQoc291cmNlS2V5KS5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCBIVE1MQ2FudmFzRWxlbWVudDtcbiAgY29uc3Qgc3JjVyA9IHNyY0ltZy53aWR0aCB8fCA1MTI7XG4gIGNvbnN0IHNyY0ggPSBzcmNJbWcuaGVpZ2h0IHx8IDUxMjtcbiAgY29uc3QgdHJpbVkwID0gc291cmNlS2V5ID09PSAncGl6emFfdmVnZ2llX3JlY3QnID8gOTYgOiA4MjtcbiAgY29uc3QgdHJpbUggPSBzb3VyY2VLZXkgPT09ICdwaXp6YV92ZWdnaWVfcmVjdCcgPyAzMjAgOiAzNDg7XG5cbiAgY29uc3QgcGFkID0gNjtcbiAgY29uc3Qgc2xpY2VXID0gTWF0aC5tYXgoMjAsIE1hdGgucm91bmQoKHNsaWNlLngxIC0gc2xpY2UueDApICogZGlzcGxheVcpKTtcbiAgY29uc3Qgc2xpY2VIID0gTWF0aC5tYXgoMjAsIE1hdGgucm91bmQoKHNsaWNlLnkxIC0gc2xpY2UueTApICogZGlzcGxheUgpKTtcbiAgY29uc3QgY3cgPSBzbGljZVcgKyBwYWQgKiAyO1xuICBjb25zdCBjaCA9IHNsaWNlSCArIHBhZCAqIDI7XG5cbiAgY29uc3QgY2FudmFzVGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKHRleEtleSwgY3csIGNoKTtcbiAgaWYgKCFjYW52YXNUZXgpIHtcbiAgICByZXR1cm4geyBrZXk6IHNvdXJjZUtleSwgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMCwgd2lkdGg6IGN3LCBoZWlnaHQ6IGNoIH07XG4gIH1cbiAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gIGNvbnN0IHN4ID0gc2xpY2UueDAgKiBzcmNXO1xuICBjb25zdCBzeSA9IHRyaW1ZMCArIHNsaWNlLnkwICogdHJpbUg7XG4gIGNvbnN0IHN3ID0gKHNsaWNlLngxIC0gc2xpY2UueDApICogc3JjVztcbiAgY29uc3Qgc2ggPSAoc2xpY2UueTEgLSBzbGljZS55MCkgKiB0cmltSDtcblxuICBjdHguc2F2ZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5yb3VuZFJlY3QocGFkLCBwYWQsIHNsaWNlVywgc2xpY2VILCA1KTtcbiAgY3R4LmNsaXAoKTtcbiAgY3R4LmRyYXdJbWFnZShzcmNJbWcsIHN4LCBzeSwgc3csIHNoLCBwYWQsIHBhZCwgc2xpY2VXLCBzbGljZUgpO1xuICBjdHgucmVzdG9yZSgpO1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LnJvdW5kUmVjdChwYWQsIHBhZCwgc2xpY2VXLCBzbGljZUgsIDUpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzVjMmQxMyc7XG4gIGN0eC5saW5lV2lkdGggPSAzO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgY2FudmFzVGV4LnJlZnJlc2goKTtcblxuICBjb25zdCBjeE5vcm0gPSAoc2xpY2UueDAgKyBzbGljZS54MSkgKiAwLjUgLSAwLjU7XG4gIGNvbnN0IGN5Tm9ybSA9IChzbGljZS55MCArIHNsaWNlLnkxKSAqIDAuNSAtIDAuNTtcblxuICByZXR1cm4ge1xuICAgIGtleTogdGV4S2V5LFxuICAgIG9mZnNldFg6IGN4Tm9ybSAqIGRpc3BsYXlXLFxuICAgIG9mZnNldFk6IGN5Tm9ybSAqIGRpc3BsYXlILFxuICAgIHdpZHRoOiBjdyxcbiAgICBoZWlnaHQ6IGNoLFxuICB9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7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QUFBQSxNQUMxQixRQUFRO0FBQUEsTUFDUixlQUFlO0FBQUEsTUFDZixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixtQkFBbUI7QUFBQSxNQUNuQixVQUFVO0FBQUEsTUFDVixRQUFRLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLElBQzNCO0FBQUEsSUFDQSxJQUFJLFNBQXVCO0FBQ3pCLFlBQU0sVUFBVSxnQkFBZ0I7QUFDaEMsVUFBSSxDQUFDLFFBQVM7QUFDZCxZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELFlBQU0sS0FBSyxVQUFVO0FBQ3JCLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFRLGVBQWUsRUFBRTtBQUFBLE1BQzNCO0FBQ0EsYUFBTyxLQUFNLFFBQVEsUUFBUSxpQkFBaUI7QUFBQSxJQUNoRDtBQUFBLElBQ0EsUUFBYztBQUNaLFlBQU0sVUFBVSxnQkFBZ0I7QUFDaEMsZUFBUyxNQUFNLE1BQU07QUFBQSxJQUN2QjtBQUFBLElBQ0EsU0FBZTtBQUNiLFlBQU0sVUFBVSxnQkFBZ0I7QUFDaEMsZUFBUyxNQUFNLE9BQU87QUFBQSxJQUN4QjtBQUFBLElBQ0EsWUFBa0I7QUFDaEIsWUFBTSxVQUFVLGdCQUFnQjtBQUNoQyxlQUFTLGFBQWE7QUFBQSxJQUN4QjtBQUFBLElBQ0Esb0JBQTBCO0FBQ3hCLFlBQU0sVUFBVSxnQkFBZ0I7QUFDaEMsZUFBUyxrQkFBa0I7QUFBQSxJQUM3QjtBQUFBLElBQ0EsaUJBQXVCO0FBQ3JCLFlBQU0sVUFBVSxnQkFBZ0I7QUFDaEMsZUFBUyxlQUFlO0FBQUEsSUFDMUI7QUFBQSxFQUNGOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
