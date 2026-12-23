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

  // ../tmp/pf-build-phaser-shim-Z7K5LV/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Z7K5LV/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var AirfieldAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "skyline_geometry_airfield_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_airfield.mp3",
        gate_flip: "assets/audio/sfx_gate_flip.wav",
        scanner: "assets/audio/sfx_scanner.wav",
        stamp: "assets/audio/sfx_stamp.wav",
        bounce: "assets/audio/sfx_bounce.wav",
        crosswind: "assets/audio/sfx_crosswind.wav",
        boost: "assets/audio/sfx_boost.wav",
        wave_clear: "assets/audio/sfx_wave_clear.wav",
        gameover: "assets/audio/sfx_gameover.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.unlock();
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

  // src/scenes/AirfieldScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/geometry.ts
  var CATEGORY_META = {
    acute_triangle: {
      id: "acute_triangle",
      name: "Acute Triangle",
      shortName: "ACUTE \u25B3",
      family: "triangle",
      colorHex: "#2A9D8F",
      colorInt: 2792847,
      summary: "All 3 angles < 90\xB0"
    },
    right_triangle: {
      id: "right_triangle",
      name: "Right Triangle",
      shortName: "RIGHT \u25B3",
      family: "triangle",
      colorHex: "#E9B44C",
      colorInt: 15316044,
      summary: "1 right (90\xB0) angle"
    },
    obtuse_triangle: {
      id: "obtuse_triangle",
      name: "Obtuse Triangle",
      shortName: "OBTUSE \u25B3",
      family: "triangle",
      colorHex: "#E85D4A",
      colorInt: 15228234,
      summary: "1 obtuse (>90\xB0) angle"
    },
    trapezoid: {
      id: "trapezoid",
      name: "Trapezoid",
      shortName: "TRAPEZOID",
      family: "quadrilateral",
      colorHex: "#D97B48",
      colorInt: 14252872,
      summary: "1 pair parallel sides"
    },
    parallelogram: {
      id: "parallelogram",
      name: "Parallelogram",
      shortName: "PARALLELOGRAM",
      family: "quadrilateral",
      colorHex: "#4E89AE",
      colorInt: 5147054,
      summary: "2 parallel pairs, no 90\xB0"
    },
    rhombus: {
      id: "rhombus",
      name: "Rhombus",
      shortName: "RHOMBUS",
      family: "quadrilateral",
      colorHex: "#9B5DE5",
      colorInt: 10182117,
      summary: "4 equal sides, no 90\xB0"
    },
    rectangle: {
      id: "rectangle",
      name: "Rectangle",
      shortName: "RECTANGLE",
      family: "quadrilateral",
      colorHex: "#2D7DD2",
      colorInt: 2981330,
      summary: "4 right (90\xB0) angles"
    }
  };
  function centerVertices(verts) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const v of verts) {
      if (v.x < minX) minX = v.x;
      if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
    }
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    return verts.map((v) => ({ x: v.x - cx, y: v.y - cy }));
  }
  function rotateVertices(verts, deg) {
    const rad = deg * Math.PI / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return verts.map((v) => ({
      x: v.x * c - v.y * s,
      y: v.x * s + v.y * c
    }));
  }
  function computeAnglesDeg(verts) {
    const n = verts.length;
    const angles = [];
    for (let i = 0; i < n; i++) {
      const prev = verts[(i - 1 + n) % n];
      const curr = verts[i];
      const next = verts[(i + 1) % n];
      const ax = prev.x - curr.x;
      const ay = prev.y - curr.y;
      const bx = next.x - curr.x;
      const by = next.y - curr.y;
      const magA = Math.hypot(ax, ay);
      const magB = Math.hypot(bx, by);
      const dot = (ax * bx + ay * by) / (magA * magB);
      const clamped = Math.max(-1, Math.min(1, dot));
      angles.push(Math.acos(clamped) * 180 / Math.PI);
    }
    return angles;
  }
  function computeParallelPairs(verts) {
    const n = verts.length;
    const dirs = [];
    for (let i = 0; i < n; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % n];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      dirs.push({ x: dx / len, y: dy / len });
    }
    const pairs = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const cross = Math.abs(dirs[i].x * dirs[j].y - dirs[i].y * dirs[j].x);
        if (cross < 0.03) {
          pairs.push([i, j]);
        }
      }
    }
    return pairs;
  }
  function computeEqualSideGroups(verts) {
    const n = verts.length;
    const lens = [];
    for (let i = 0; i < n; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % n];
      lens.push(Math.hypot(b.x - a.x, b.y - a.y));
    }
    const used = new Array(n).fill(false);
    const groups = [];
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      const grp = [i];
      used[i] = true;
      for (let j = i + 1; j < n; j++) {
        if (!used[j] && Math.abs(lens[i] - lens[j]) / Math.max(lens[i], lens[j]) < 0.035) {
          grp.push(j);
          used[j] = true;
        }
      }
      if (grp.length > 1) {
        groups.push(grp);
      }
    }
    return groups;
  }
  function buildSpec(category, rawVerts, baseTiltDeg) {
    const centered = centerVertices(rawVerts);
    const rotated = rotateVertices(centered, baseTiltDeg);
    const anglesDeg = computeAnglesDeg(rotated);
    const rightAngleVertices = [];
    anglesDeg.forEach((deg, idx) => {
      if (Math.abs(deg - 90) <= 1.2) {
        rightAngleVertices.push(idx);
      }
    });
    const parallelPairs = computeParallelPairs(rotated);
    const equalSideGroups = computeEqualSideGroups(rotated);
    return {
      category,
      vertices: rotated,
      parallelPairs,
      rightAngleVertices,
      anglesDeg,
      equalSideGroups,
      baseTiltDeg
    };
  }
  function generateGeometrySpec(category, variantSeed) {
    const v = Math.abs(Math.floor(variantSeed)) % 4;
    const gentleTilts = [0, 8, -9, 12];
    const tilt = gentleTilts[v];
    switch (category) {
      case "acute_triangle": {
        const variants = [
          [{ x: 34, y: 0 }, { x: -24, y: -32 }, { x: -24, y: 32 }],
          // ~66°, 57°, 57°
          [{ x: 32, y: -4 }, { x: -26, y: -30 }, { x: -20, y: 32 }],
          // ~68°, 58°, 54°
          [{ x: 30, y: 0 }, { x: -26, y: -33 }, { x: -26, y: 33 }],
          // ~60°, 60°, 60°
          [{ x: 35, y: 3 }, { x: -22, y: -31 }, { x: -26, y: 29 }]
          // ~64°, 62°, 54°
        ];
        return buildSpec(category, variants[v], tilt);
      }
      case "right_triangle": {
        const variants = [
          [{ x: 34, y: -26 }, { x: -26, y: -26 }, { x: -26, y: 30 }],
          [{ x: 34, y: 26 }, { x: -26, y: 26 }, { x: -26, y: -28 }],
          [{ x: 32, y: -22 }, { x: -24, y: -22 }, { x: -24, y: 32 }],
          [{ x: 30, y: 28 }, { x: -26, y: 28 }, { x: -26, y: -24 }]
        ];
        return buildSpec(category, variants[v], tilt);
      }
      case "obtuse_triangle": {
        const variants = [
          [{ x: 36, y: 12 }, { x: -6, y: -14 }, { x: -34, y: 26 }],
          // ~126° at vertex 1
          [{ x: 36, y: -12 }, { x: -6, y: 14 }, { x: -34, y: -26 }],
          // ~126° at vertex 1
          [{ x: 38, y: 14 }, { x: -4, y: -12 }, { x: -36, y: 22 }],
          // ~132°
          [{ x: 35, y: -16 }, { x: -8, y: 10 }, { x: -34, y: -24 }]
          // ~124°
        ];
        return buildSpec(category, variants[v], tilt * 0.6);
      }
      case "trapezoid": {
        const variants = [
          [{ x: -16, y: -26 }, { x: 16, y: -26 }, { x: 34, y: 26 }, { x: -34, y: 26 }],
          // Isosceles trapezoid
          [{ x: -32, y: -26 }, { x: 32, y: -26 }, { x: 16, y: 26 }, { x: -16, y: 26 }],
          // Inverted trapezoid
          [{ x: -22, y: -25 }, { x: 12, y: -25 }, { x: 34, y: 25 }, { x: -32, y: 25 }],
          // Asymmetric trapezoid
          [{ x: -28, y: -24 }, { x: 26, y: -24 }, { x: 14, y: 24 }, { x: -28, y: 24 }]
          // Right trapezoid (still 1 parallel pair)
        ];
        return buildSpec(category, variants[v], tilt);
      }
      case "parallelogram": {
        const variants = [
          [{ x: -20, y: -22 }, { x: 36, y: -22 }, { x: 20, y: 22 }, { x: -36, y: 22 }],
          [{ x: -36, y: -22 }, { x: 20, y: -22 }, { x: 36, y: 22 }, { x: -20, y: 22 }],
          [{ x: -18, y: -20 }, { x: 38, y: -20 }, { x: 18, y: 20 }, { x: -38, y: 20 }],
          [{ x: -34, y: -21 }, { x: 22, y: -21 }, { x: 34, y: 21 }, { x: -22, y: 21 }]
        ];
        return buildSpec(category, variants[v], tilt);
      }
      case "rhombus": {
        const variants = [
          [{ x: 0, y: -32 }, { x: 24, y: 0 }, { x: 0, y: 32 }, { x: -24, y: 0 }],
          // Diamond orientation
          [{ x: 34, y: 0 }, { x: 0, y: 22 }, { x: -34, y: 0 }, { x: 0, y: -22 }],
          // Wide diamond
          [{ x: -14, y: -24 }, { x: 34, y: -24 }, { x: 14, y: 24 }, { x: -34, y: 24 }],
          // Slanted equal-side rhombus (side=48 vs sqrt(28^2+48^2) -> make exact!)
          [{ x: 0, y: -30 }, { x: 20, y: 0 }, { x: 0, y: 30 }, { x: -20, y: 0 }]
        ];
        const s = 42;
        const dx = s * Math.cos(Math.PI / 3);
        const dy = s * Math.sin(Math.PI / 3);
        variants[2] = [
          { x: -s / 2 + dx / 2, y: -dy / 2 },
          { x: s / 2 + dx / 2, y: -dy / 2 },
          { x: s / 2 - dx / 2, y: dy / 2 },
          { x: -s / 2 - dx / 2, y: dy / 2 }
        ];
        return buildSpec(category, variants[v], tilt * 0.7);
      }
      case "rectangle": {
        const variants = [
          [{ x: -33, y: -20 }, { x: 33, y: -20 }, { x: 33, y: 20 }, { x: -33, y: 20 }],
          [{ x: -21, y: -32 }, { x: 21, y: -32 }, { x: 21, y: 32 }, { x: -21, y: 32 }],
          [{ x: -35, y: -19 }, { x: 35, y: -19 }, { x: 35, y: 19 }, { x: -35, y: 19 }],
          [{ x: -20, y: -30 }, { x: 20, y: -30 }, { x: 20, y: 30 }, { x: -20, y: 30 }]
        ];
        return buildSpec(category, variants[v], tilt);
      }
    }
  }
  function getMismatchReason(actual, wrongHangar) {
    const actualMeta = CATEGORY_META[actual];
    const wrongMeta = CATEGORY_META[wrongHangar];
    if (actualMeta.family !== wrongMeta.family) {
      return actualMeta.family === "triangle" ? `3 sides (Triangle) \u2014 not a ${wrongMeta.name}!` : `4 sides (Quadrilateral) \u2014 not a ${wrongMeta.name}!`;
    }
    if (actual === "right_triangle") {
      return "Has a 90\xB0 right angle \u2014 belongs in Right Triangle!";
    }
    if (actual === "obtuse_triangle") {
      return "Has 1 obtuse angle (> 90\xB0) \u2014 belongs in Obtuse Triangle!";
    }
    if (actual === "acute_triangle") {
      return "All 3 angles are acute (< 90\xB0) \u2014 belongs in Acute Triangle!";
    }
    if (actual === "trapezoid") {
      return "Only 1 pair of parallel sides \u2014 belongs in Trapezoid!";
    }
    if (actual === "rectangle") {
      return "Has 4 right (90\xB0) angles \u2014 belongs in Rectangle!";
    }
    if (actual === "rhombus") {
      if (wrongHangar === "rectangle") {
        return "All 4 sides equal, but no 90\xB0 corners \u2014 Rhombus!";
      }
      return "All 4 sides are equal length \u2014 belongs in Rhombus!";
    }
    if (actual === "parallelogram") {
      if (wrongHangar === "trapezoid") {
        return "Has 2 pairs of parallel sides \u2014 belongs in Parallelogram!";
      }
      if (wrongHangar === "rectangle") {
        return "No 90\xB0 right angles \u2014 belongs in Parallelogram!";
      }
      return "Opposite sides equal, not all 4 \u2014 Parallelogram!";
    }
    return `Mismatch! That glider is a ${actualMeta.name}.`;
  }

  // src/waves.ts
  var BASE_WAVES = [
    {
      wave: 1,
      title: "Triangle Approach",
      subtitle: "Spot the 90\xB0 Right Angle vs. Acute Angles (< 90\xB0)",
      hangars: ["acute_triangle", "right_triangle"],
      targetCount: 6,
      gliderSpeed: 84,
      spawnInterval: 4.3,
      crosswindEnabled: false,
      crosswindInterval: 99
    },
    {
      wave: 2,
      title: "Full Triangle Wing",
      subtitle: "Route Acute, Right & Obtuse Triangles \u2014 Watch for Crosswinds!",
      hangars: ["acute_triangle", "right_triangle", "obtuse_triangle"],
      targetCount: 8,
      gliderSpeed: 88,
      spawnInterval: 4.1,
      crosswindEnabled: true,
      crosswindInterval: 11
    },
    {
      wave: 3,
      title: "Parallel Line Check",
      subtitle: "Compare Trapezoids (1 parallel pair) vs. Rectangles (4 right angles)",
      hangars: ["trapezoid", "rectangle"],
      targetCount: 7,
      gliderSpeed: 90,
      spawnInterval: 4,
      crosswindEnabled: true,
      crosswindInterval: 12
    },
    {
      wave: 4,
      title: "Quadrilateral Squadron",
      subtitle: "Distinguish Trapezoids, Parallelograms & Rectangles",
      hangars: ["trapezoid", "parallelogram", "rectangle"],
      targetCount: 9,
      gliderSpeed: 93,
      spawnInterval: 3.9,
      crosswindEnabled: true,
      crosswindInterval: 10
    },
    {
      wave: 5,
      title: "Four-Hangar Quad Deck",
      subtitle: "All 4 Quadrilaterals: Trapezoid, Parallelogram, Rhombus & Rectangle",
      hangars: ["trapezoid", "parallelogram", "rhombus", "rectangle"],
      targetCount: 10,
      gliderSpeed: 96,
      spawnInterval: 3.8,
      crosswindEnabled: true,
      crosswindInterval: 9.5
    }
  ];
  var ROTATING_MIXED_SETS = [
    {
      title: "Mixed Fleet Alpha",
      subtitle: "Right & Obtuse Triangles + Trapezoid & Rhombus",
      hangars: ["right_triangle", "obtuse_triangle", "trapezoid", "rhombus"]
    },
    {
      title: "Mixed Fleet Bravo",
      subtitle: "Acute & Right Triangles + Parallelogram & Rectangle",
      hangars: ["acute_triangle", "right_triangle", "parallelogram", "rectangle"]
    },
    {
      title: "Mixed Fleet Charlie",
      subtitle: "Acute & Obtuse Triangles + Rhombus & Rectangle",
      hangars: ["acute_triangle", "obtuse_triangle", "rhombus", "rectangle"]
    }
  ];
  function getWaveConfig(waveNumber) {
    if (waveNumber <= BASE_WAVES.length) {
      return BASE_WAVES[waveNumber - 1];
    }
    const extraIdx = waveNumber - BASE_WAVES.length - 1;
    const preset = ROTATING_MIXED_SETS[extraIdx % ROTATING_MIXED_SETS.length];
    return {
      wave: waveNumber,
      title: preset.title,
      subtitle: preset.subtitle,
      hangars: preset.hangars,
      targetCount: Math.min(14, 10 + Math.floor(extraIdx / 2)),
      gliderSpeed: Math.min(126, 98 + extraIdx * 4),
      spawnInterval: Math.max(2.9, 3.7 - extraIdx * 0.12),
      crosswindEnabled: true,
      crosswindInterval: Math.max(7.5, 9.5 - extraIdx * 0.35)
    };
  }

  // src/scenes/AirfieldScene.ts
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var APPROACH_START = { x: 48, y: 360 };
  var GATE_0_POS = { x: 430, y: 360 };
  var HANGAR_X = 1045;
  var HANGAR_BAY_X = 955;
  var AirfieldScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    screen = "title";
    waveConfig = getWaveConfig(1);
    waveNumber = 1;
    score = 0;
    streak = 0;
    bestStreak = 0;
    lives = 5;
    maxLives = 5;
    glidersSorted = 0;
    totalSorted = 0;
    totalMistakes = 0;
    boost = 1;
    boostActive = false;
    parallelScanOn = true;
    rightSquareOn = true;
    crosswindActive = false;
    crosswindTimer = 0;
    crosswindCooldown = 10;
    crosswindAngleDeg = 0;
    windStreakPhase = 0;
    spawnTimer = 0;
    spawnCounter = 0;
    gliderIdSeq = 1;
    chevronPhase = 0;
    radarAngle = 0;
    waveQueue = [];
    gates = [];
    hangars = [];
    gliders = [];
    callouts = [];
    hoveredGliderId = null;
    // World layers
    bgImage;
    runwayGfx;
    hangarGfx;
    gateGfx;
    gliderGfx;
    scannerGfx;
    fxGfx;
    towerSprite;
    windsockSprite;
    gateKeyTexts = [];
    resizeHandler;
    constructor() {
      super({ key: "AirfieldScene" });
    }
    setServices(audio, ui) {
      this.audio = audio;
      this.ui = ui;
    }
    preload() {
      if (!this.textures.exists("airfield_bg")) {
        this.load.image("airfield_bg", "assets/backgrounds/airfield_bg.png");
      }
      if (!this.textures.exists("control_tower")) {
        this.load.image("control_tower", "assets/sprites/control_tower.png");
      }
      if (!this.textures.exists("hangar_bay")) {
        this.load.image("hangar_bay", "assets/sprites/hangar_bay.png");
      }
      if (!this.textures.exists("windsock")) {
        this.load.image("windsock", "assets/sprites/windsock.png");
      }
    }
    create() {
      this.gliders = [];
      this.callouts = [];
      this.gateKeyTexts = [];
      this.hoveredGliderId = null;
      this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, "airfield_bg");
      this.bgImage.setDisplaySize(WORLD_W, WORLD_H);
      this.bgImage.setDepth(0);
      this.runwayGfx = this.add.graphics().setDepth(2);
      this.hangarGfx = this.add.graphics().setDepth(6);
      this.gateGfx = this.add.graphics().setDepth(8);
      this.gliderGfx = this.add.graphics().setDepth(12);
      this.scannerGfx = this.add.graphics().setDepth(15);
      this.fxGfx = this.add.graphics().setDepth(18);
      this.towerSprite = this.add.image(255, 182, "control_tower");
      this.towerSprite.setDisplaySize(136, 136);
      this.towerSprite.setDepth(14);
      this.windsockSprite = this.add.image(205, 520, "windsock");
      this.windsockSprite.setDisplaySize(102, 102);
      this.windsockSprite.setDepth(14);
      this.setupWave(1, true);
      this.spawnDemoGlider();
      this.input.on("pointermove", (pointer) => {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.updateHoveredGlider(worldPt.x, worldPt.y);
      });
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.updateHoveredGlider(worldPt.x, worldPt.y);
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.startGame();
          }
          return;
        }
        if (ev.code === "Escape" || ev.code === "KeyP") {
          this.togglePause();
          return;
        }
        if (this.screen === "wave_clear" && (ev.code === "Enter" || ev.code === "Space")) {
          this.nextWave();
          return;
        }
        if (this.screen === "gameover" && (ev.code === "Enter" || ev.code === "KeyR")) {
          this.restartGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (ev.code === "Digit1") this.flipGate(0);
        else if (ev.code === "Digit2") this.flipGate(1);
        else if (ev.code === "Digit3") this.flipGate(2);
        else if (ev.code === "ArrowUp" || ev.code === "KeyW") this.cycleTargetHangar(-1);
        else if (ev.code === "ArrowDown" || ev.code === "KeyS") this.cycleTargetHangar(1);
        else if (ev.code === "Space") {
          ev.preventDefault();
          this.toggleBoost();
        } else if (ev.code === "KeyR") {
          this.restartGame();
        }
      });
      this.layoutCamera();
      this.resizeHandler = () => this.layoutCamera();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.ui?.setMutedVisual(this.audio?.isMuted() ?? false);
      this.ui?.sync(this.getStateSnapshot());
    }
    layoutCamera() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const zoom = Math.min(vw / WORLD_W, vh / WORLD_H);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2);
    }
    // --- Public Control Methods (called by UI and window.game) ---
    startGame() {
      this.audio?.unlockAndStartBgm();
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.lives = this.maxLives;
      this.totalSorted = 0;
      this.totalMistakes = 0;
      this.boost = 1;
      this.boostActive = false;
      this.screen = "playing";
      this.ui?.clearFeedbackBanner();
      this.ui?.showStamp("RUNWAYS OPEN \u2014 READY");
      this.setupWave(1, false);
      this.ui?.sync(this.getStateSnapshot());
    }
    restartGame() {
      this.startGame();
    }
    nextWave() {
      this.audio?.unlockAndStartBgm();
      this.screen = "playing";
      this.boost = Math.min(1, this.boost + 0.45);
      this.boostActive = false;
      this.ui?.clearFeedbackBanner();
      this.setupWave(this.waveNumber + 1, false);
      this.ui?.showStamp(`WAVE ${this.waveNumber} \u2022 ${this.waveConfig.title.toUpperCase()}`);
      this.ui?.sync(this.getStateSnapshot());
    }
    pause() {
      if (this.screen === "playing") {
        this.screen = "paused";
        this.ui?.sync(this.getStateSnapshot());
      }
    }
    resume() {
      if (this.screen === "paused") {
        this.screen = "playing";
        this.ui?.sync(this.getStateSnapshot());
      }
    }
    togglePause() {
      if (this.screen === "playing") this.pause();
      else if (this.screen === "paused") this.resume();
    }
    toggleParallelScan() {
      this.parallelScanOn = !this.parallelScanOn;
      this.audio?.play("scanner", { volume: 0.45 });
      this.ui?.sync(this.getStateSnapshot());
    }
    toggleRightSquare() {
      this.rightSquareOn = !this.rightSquareOn;
      this.audio?.play("scanner", { volume: 0.45, rate: 1.15 });
      this.ui?.sync(this.getStateSnapshot());
    }
    toggleBoost() {
      if (this.screen !== "playing") return;
      if (!this.boostActive && this.boost < 0.15) return;
      this.boostActive = !this.boostActive;
      if (this.boostActive) {
        this.audio?.play("boost", { volume: 0.65 });
      }
      this.ui?.sync(this.getStateSnapshot());
    }
    flipGate(index) {
      if (this.screen !== "playing") return;
      const gate = this.gates[index];
      if (!gate) return;
      gate.state = gate.state === 0 ? 1 : 0;
      this.audio?.play("gate_flip", { jitter: 0.08 });
      this.ui?.sync(this.getStateSnapshot());
    }
    routeToHangar(hangarIndex) {
      if (this.screen !== "playing") return;
      const count = this.hangars.length;
      if (hangarIndex < 0 || hangarIndex >= count) return;
      if (count === 2) {
        this.gates[0].state = hangarIndex === 0 ? 0 : 1;
      } else if (count === 3) {
        if (hangarIndex === 0) {
          this.gates[0].state = 0;
        } else {
          this.gates[0].state = 1;
          this.gates[1].state = hangarIndex === 1 ? 0 : 1;
        }
      } else if (count === 4) {
        if (hangarIndex < 2) {
          this.gates[0].state = 0;
          this.gates[1].state = hangarIndex === 0 ? 0 : 1;
        } else {
          this.gates[0].state = 1;
          this.gates[2].state = hangarIndex === 2 ? 0 : 1;
        }
      }
      this.audio?.play("gate_flip", { jitter: 0.08 });
      this.ui?.sync(this.getStateSnapshot());
    }
    getCurrentActiveHangarIndex() {
      let curr = {
        type: "gate",
        index: 0
      };
      let guard = 0;
      while (curr.type === "gate" && guard < 6) {
        const g = this.gates[curr.index];
        curr = g.state === 0 ? g.upperTarget : g.lowerTarget;
        guard++;
      }
      return curr.type === "hangar" ? curr.index : 0;
    }
    cycleTargetHangar(delta) {
      const count = this.hangars.length;
      if (count === 0) return;
      const cur = this.getCurrentActiveHangarIndex();
      const next = (cur + delta + count) % count;
      this.routeToHangar(next);
    }
    // --- Wave & Topology Setup ---
    setupWave(waveNum, isTitleDemo) {
      this.waveNumber = waveNum;
      this.waveConfig = getWaveConfig(waveNum);
      this.glidersSorted = 0;
      this.spawnTimer = isTitleDemo ? 0.5 : 0.7;
      this.spawnCounter = 0;
      this.crosswindActive = false;
      this.crosswindTimer = 0;
      this.crosswindAngleDeg = 0;
      this.crosswindCooldown = this.waveConfig.crosswindInterval * 0.65;
      this.gliders = [];
      for (const c of this.callouts) c.text.destroy();
      this.callouts = [];
      for (const t of this.gateKeyTexts) t.destroy();
      this.gateKeyTexts = [];
      for (const g of this.gates) g.hitZone?.destroy();
      for (const h of this.hangars) {
        h.sprite?.destroy();
        h.labelText?.destroy();
        h.subText?.destroy();
        h.hitZone?.destroy();
      }
      this.waveQueue = [];
      const cats = this.waveConfig.hangars;
      for (let i = 0; i < this.waveConfig.targetCount + 6; i++) {
        this.waveQueue.push(cats[i % cats.length]);
      }
      let seed = waveNum * 9973 + 17;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = this.waveQueue.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        const tmp = this.waveQueue[i];
        this.waveQueue[i] = this.waveQueue[j];
        this.waveQueue[j] = tmp;
      }
      const count = cats.length;
      const hangarYs = count === 2 ? [225, 495] : count === 3 ? [172, 360, 548] : [148, 289, 431, 572];
      const hangarScale = count === 4 ? 0.34 : count === 3 ? 0.4 : 0.44;
      this.hangars = cats.map((cat, idx) => {
        const y = hangarYs[idx];
        const meta = CATEGORY_META[cat];
        const sprite = this.add.image(HANGAR_X + 26, y, "hangar_bay");
        sprite.setScale(hangarScale);
        sprite.setDepth(5);
        const labelText = this.add.text(HANGAR_X + 32, y - 8, meta.shortName, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: count === 4 ? "15px" : "17px",
          fontStyle: "bold",
          color: "#1F2933",
          align: "center"
        }).setOrigin(0.5).setDepth(10);
        const subText = this.add.text(HANGAR_X + 32, y + 12, meta.summary, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: count === 4 ? "10.5px" : "11.5px",
          color: "#2B3A46",
          align: "center"
        }).setOrigin(0.5).setDepth(10);
        const hitZone = this.add.zone(HANGAR_X + 20, y, 220, count === 4 ? 116 : 138).setInteractive({ useHandCursor: true }).setDepth(16);
        hitZone.on("pointerdown", () => {
          this.routeToHangar(idx);
        });
        return {
          index: idx,
          category: cat,
          x: HANGAR_X,
          y,
          bayX: HANGAR_BAY_X,
          sprite,
          labelText,
          subText,
          hitZone,
          shieldFlash: 0,
          acceptFlash: 0
        };
      });
      this.gates = [];
      if (count === 2) {
        this.gates.push({
          id: 0,
          x: GATE_0_POS.x,
          y: GATE_0_POS.y,
          state: 0,
          upperTarget: { type: "hangar", index: 0 },
          lowerTarget: { type: "hangar", index: 1 }
        });
      } else if (count === 3) {
        this.gates.push({
          id: 0,
          x: GATE_0_POS.x,
          y: GATE_0_POS.y,
          state: 0,
          upperTarget: { type: "hangar", index: 0 },
          lowerTarget: { type: "gate", index: 1 }
        });
        this.gates.push({
          id: 1,
          x: 700,
          y: 454,
          state: 0,
          upperTarget: { type: "hangar", index: 1 },
          lowerTarget: { type: "hangar", index: 2 }
        });
      } else {
        this.gates.push({
          id: 0,
          x: GATE_0_POS.x,
          y: GATE_0_POS.y,
          state: 0,
          upperTarget: { type: "gate", index: 1 },
          lowerTarget: { type: "gate", index: 2 }
        });
        this.gates.push({
          id: 1,
          x: 695,
          y: 218,
          state: 0,
          upperTarget: { type: "hangar", index: 0 },
          lowerTarget: { type: "hangar", index: 1 }
        });
        this.gates.push({
          id: 2,
          x: 695,
          y: 502,
          state: 0,
          upperTarget: { type: "hangar", index: 2 },
          lowerTarget: { type: "hangar", index: 3 }
        });
      }
      this.gates.forEach((gate, idx) => {
        const zone = this.add.zone(gate.x, gate.y, 88, 88).setInteractive({ useHandCursor: true }).setDepth(17);
        zone.on("pointerdown", () => {
          this.flipGate(idx);
        });
        gate.hitZone = zone;
        const keyLabel = this.add.text(gate.x, gate.y + 38, `GATE ${idx + 1}`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#1F2933",
          backgroundColor: "#F5EFE0",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5).setDepth(11);
        this.gateKeyTexts.push(keyLabel);
      });
    }
    spawnDemoGlider() {
      const spec = generateGeometrySpec("right_triangle", 0);
      this.gliders.push({
        id: this.gliderIdSeq++,
        spec,
        x: 180,
        y: APPROACH_START.y,
        vx: 72,
        vy: 0,
        visualAngleRad: 0,
        mode: "approaching",
        nextNode: { type: "gate", index: 0 },
        targetHangarIndex: -1,
        timer: 0,
        alpha: 1,
        scale: 1,
        highlightError: false
      });
    }
    spawnNextGlider() {
      const cat = this.waveQueue.length > 0 ? this.waveQueue.shift() : this.waveConfig.hangars[this.spawnCounter % this.waveConfig.hangars.length];
      const spec = generateGeometrySpec(cat, this.spawnCounter + this.waveNumber);
      this.spawnCounter++;
      this.gliders.push({
        id: this.gliderIdSeq++,
        spec,
        x: APPROACH_START.x,
        y: APPROACH_START.y,
        vx: this.waveConfig.gliderSpeed,
        vy: 0,
        visualAngleRad: 0,
        mode: "approaching",
        nextNode: { type: "gate", index: 0 },
        targetHangarIndex: -1,
        timer: 0,
        alpha: 1,
        scale: 1,
        highlightError: false
      });
    }
    getNodePos(node) {
      if (node.type === "gate") {
        const g = this.gates[node.index];
        return { x: g.x, y: g.y };
      }
      const h = this.hangars[node.index];
      return { x: h.bayX, y: h.y };
    }
    // --- Deterministic Simulation Step ---
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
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
    stepSimulation(dt) {
      this.radarAngle += dt * 1.4;
      this.chevronPhase = (this.chevronPhase + dt * 42) % 32;
      if (this.screen === "title") {
        this.updateTitleDemo(dt);
        this.renderAll();
        return;
      }
      if (this.screen !== "playing") {
        this.renderAll();
        return;
      }
      if (this.boostActive) {
        this.boost = Math.max(0, this.boost - dt * 0.28);
        if (this.boost <= 0) {
          this.boostActive = false;
        }
      } else {
        this.boost = Math.min(1, this.boost + dt * 0.14);
      }
      const simDt = this.boostActive ? dt * 0.35 : dt;
      if (this.waveConfig.crosswindEnabled) {
        if (this.crosswindActive) {
          this.crosswindTimer -= dt;
          this.windStreakPhase += dt * 360;
          if (this.crosswindTimer <= 0) {
            this.crosswindActive = false;
            this.crosswindAngleDeg = 0;
            this.crosswindCooldown = this.waveConfig.crosswindInterval;
          }
        } else {
          this.crosswindCooldown -= dt;
          if (this.crosswindCooldown <= 0 && this.gliders.length > 0) {
            this.crosswindActive = true;
            this.crosswindTimer = 5.2;
            this.crosswindAngleDeg = (this.spawnCounter % 2 === 0 ? 1 : -1) * 22;
            this.audio?.play("crosswind", { volume: 0.55 });
          }
        }
      }
      if (this.windsockSprite) {
        const targetRot = this.crosswindActive ? import_phaser.default.Math.DegToRad(this.crosswindAngleDeg * 1.3 + Math.sin(this.radarAngle * 10) * 8) : Math.sin(this.radarAngle * 2.2) * 0.08;
        this.windsockSprite.rotation = import_phaser.default.Math.Linear(this.windsockSprite.rotation, targetRot, Math.min(1, dt * 6));
      }
      const approachingCount = this.gliders.filter((g) => g.mode === "approaching").length;
      this.spawnTimer -= simDt;
      if (this.spawnTimer <= 0 && approachingCount < 3) {
        this.spawnNextGlider();
        this.spawnTimer = this.waveConfig.spawnInterval;
      }
      for (const h of this.hangars) {
        if (h.shieldFlash > 0) h.shieldFlash = Math.max(0, h.shieldFlash - dt * 2.2);
        if (h.acceptFlash > 0) h.acceptFlash = Math.max(0, h.acceptFlash - dt * 2.2);
      }
      const speed = this.waveConfig.gliderSpeed;
      for (let i = this.gliders.length - 1; i >= 0; i--) {
        const g = this.gliders[i];
        if (g.mode === "approaching") {
          const targetPos = this.getNodePos(g.nextNode);
          const dx = targetPos.x - g.x;
          const dy = targetPos.y - g.y;
          const dist = Math.hypot(dx, dy);
          const stepDist = speed * simDt;
          const pathAngle = Math.atan2(dy, dx);
          const windTilt = this.crosswindActive ? import_phaser.default.Math.DegToRad(this.crosswindAngleDeg) : 0;
          g.visualAngleRad = import_phaser.default.Math.Angle.RotateTo(g.visualAngleRad, pathAngle + windTilt, dt * 4.5);
          if (dist <= stepDist + 4) {
            g.x = targetPos.x;
            g.y = targetPos.y;
            if (g.nextNode.type === "gate") {
              const gate = this.gates[g.nextNode.index];
              g.nextNode = gate.state === 0 ? gate.upperTarget : gate.lowerTarget;
            } else {
              this.resolveHangarArrival(g, g.nextNode.index);
            }
          } else {
            g.x += dx / dist * stepDist;
            g.y += dy / dist * stepDist;
          }
        } else if (g.mode === "landing") {
          g.timer += dt;
          g.x += 120 * dt;
          g.scale = Math.max(0.25, 1 - g.timer * 1.4);
          g.alpha = Math.max(0, 1 - g.timer * 2.1);
          if (g.timer >= 0.48) {
            this.gliders.splice(i, 1);
          }
        } else if (g.mode === "bouncing") {
          g.timer += dt;
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          g.visualAngleRad += 4.2 * dt;
          g.alpha = Math.max(0, 1 - g.timer * 0.95);
          if (g.timer >= 1.05) {
            this.gliders.splice(i, 1);
          }
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life += dt;
        c.text.y += c.vy * dt;
        c.text.alpha = Math.max(0, 1 - c.life / c.maxLife);
        if (c.life >= c.maxLife) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
      this.ui?.sync(this.getStateSnapshot());
      this.renderAll();
    }
    updateTitleDemo(dt) {
      if (this.gliders.length === 0) {
        this.spawnDemoGlider();
      }
      for (let i = this.gliders.length - 1; i >= 0; i--) {
        const g = this.gliders[i];
        const targetPos = this.getNodePos(g.nextNode);
        const dx = targetPos.x - g.x;
        const dy = targetPos.y - g.y;
        const dist = Math.hypot(dx, dy);
        const stepDist = 78 * dt;
        g.visualAngleRad = Math.atan2(dy, dx);
        if (dist <= stepDist + 4) {
          if (g.nextNode.type === "gate") {
            this.gates[0].state = this.gates[0].state === 0 ? 1 : 0;
            g.nextNode = this.gates[0].state === 0 ? this.gates[0].upperTarget : this.gates[0].lowerTarget;
          } else {
            this.gliders.splice(i, 1);
          }
        } else {
          g.x += dx / dist * stepDist;
          g.y += dy / dist * stepDist;
        }
      }
    }
    resolveHangarArrival(glider, hangarIndex) {
      const hangar = this.hangars[hangarIndex];
      if (!hangar) return;
      if (glider.spec.category === hangar.category) {
        glider.mode = "landing";
        glider.timer = 0;
        hangar.acceptFlash = 1;
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const points = 100 * Math.min(5, this.streak);
        this.score += points;
        this.glidersSorted += 1;
        this.totalSorted += 1;
        const meta = CATEGORY_META[glider.spec.category];
        this.audio?.play("stamp", { volume: 0.72, jitter: 0.04 });
        this.ui?.showStamp(`CLEARED \u2022 ${meta.shortName}`, false);
        this.spawnFloatingCallout(hangar.bayX - 18, hangar.y - 26, `+${points} STAMPED!`, "#2A9D8F");
        if (this.glidersSorted >= this.waveConfig.targetCount) {
          this.screen = "wave_clear";
          this.boostActive = false;
          this.crosswindActive = false;
          this.audio?.play("wave_clear", { volume: 0.75 });
          this.ui?.sync(this.getStateSnapshot());
        }
      } else {
        glider.mode = "bouncing";
        glider.timer = 0;
        glider.highlightError = true;
        glider.vx = -175;
        glider.vy = hangar.y < WORLD_H / 2 ? -95 : 95;
        hangar.shieldFlash = 1;
        this.streak = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.totalMistakes += 1;
        const reason = getMismatchReason(glider.spec.category, hangar.category);
        this.audio?.play("bounce", { volume: 0.75 });
        this.cameras.main.shake(180, 45e-4);
        this.ui?.showStamp(`BOUNCED \u2022 ${CATEGORY_META[glider.spec.category].shortName}`, true);
        this.ui?.showFeedbackBanner(reason, 3600);
        this.spawnFloatingCallout(hangar.bayX - 24, hangar.y - 24, "SHIELD BOUNCE!", "#E85D4A");
        if (this.lives <= 0) {
          this.screen = "gameover";
          this.boostActive = false;
          this.crosswindActive = false;
          this.audio?.play("gameover", { volume: 0.75 });
          this.ui?.sync(this.getStateSnapshot());
        }
      }
    }
    spawnFloatingCallout(x, y, label, colorHex) {
      const txt = this.add.text(x, y, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: colorHex,
        stroke: "#F5EFE0",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(22);
      this.callouts.push({ text: txt, vy: -36, life: 0, maxLife: 1.15 });
    }
    updateHoveredGlider(wx, wy) {
      let bestId = null;
      let bestDist = 72;
      for (const g of this.gliders) {
        if (g.mode !== "approaching") continue;
        const d = Math.hypot(g.x - wx, g.y - wy);
        if (d < bestDist) {
          bestDist = d;
          bestId = g.id;
        }
      }
      this.hoveredGliderId = bestId;
    }
    getInspectedGlider() {
      if (this.hoveredGliderId !== null) {
        const hovered = this.gliders.find((g) => g.id === this.hoveredGliderId && g.mode === "approaching");
        if (hovered) return hovered;
      }
      let front = null;
      for (const g of this.gliders) {
        if (g.mode !== "approaching") continue;
        if (!front || g.x > front.x) front = g;
      }
      return front;
    }
    // --- Rendering ---
    renderAll() {
      this.renderRunways();
      this.renderHangars();
      this.renderGates();
      this.renderGliders();
      this.renderScannerAndCrosswind();
    }
    renderRunways() {
      const g = this.runwayGfx;
      g.clear();
      const segments = [];
      const activeSet = /* @__PURE__ */ new Set();
      activeSet.add("approach");
      let curr = {
        type: "gate",
        index: 0
      };
      let guard = 0;
      while (curr.type === "gate" && guard < 6) {
        const gate = this.gates[curr.index];
        const next = gate.state === 0 ? gate.upperTarget : gate.lowerTarget;
        activeSet.add(`g${gate.id}-${gate.state}`);
        curr = next;
        guard++;
      }
      segments.push({ from: APPROACH_START, to: GATE_0_POS, active: true });
      for (const gate of this.gates) {
        segments.push({
          from: { x: gate.x, y: gate.y },
          to: this.getNodePos(gate.upperTarget),
          active: activeSet.has(`g${gate.id}-0`)
        });
        segments.push({
          from: { x: gate.x, y: gate.y },
          to: this.getNodePos(gate.lowerTarget),
          active: activeSet.has(`g${gate.id}-1`)
        });
      }
      for (const seg of segments) {
        g.lineStyle(54, 2042163, 1);
        g.beginPath();
        g.moveTo(seg.from.x, seg.from.y);
        g.lineTo(seg.to.x, seg.to.y);
        g.strokePath();
      }
      for (const seg of segments) {
        g.lineStyle(46, seg.active ? 6138345 : 8174056, seg.active ? 1 : 0.72);
        g.beginPath();
        g.moveTo(seg.from.x, seg.from.y);
        g.lineTo(seg.to.x, seg.to.y);
        g.strokePath();
      }
      for (const seg of segments) {
        const dx = seg.to.x - seg.from.x;
        const dy = seg.to.y - seg.from.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        g.lineStyle(3, 16117728, seg.active ? 0.92 : 0.45);
        for (let d = 14; d < len - 14; d += 26) {
          const x1 = seg.from.x + ux * d;
          const y1 = seg.from.y + uy * d;
          const x2 = seg.from.x + ux * Math.min(len - 10, d + 13);
          const y2 = seg.from.y + uy * Math.min(len - 10, d + 13);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.strokePath();
        }
        if (seg.active) {
          g.lineStyle(3.5, 16769154, 0.95);
          for (let d = this.chevronPhase; d < len - 18; d += 32) {
            const cx = seg.from.x + ux * d;
            const cy = seg.from.y + uy * d;
            g.beginPath();
            g.moveTo(cx - ux * 8 + nx * 9, cy - uy * 8 + ny * 9);
            g.lineTo(cx + ux * 4, cy + uy * 4);
            g.lineTo(cx - ux * 8 - nx * 9, cy - uy * 8 - ny * 9);
            g.strokePath();
          }
        }
      }
    }
    renderHangars() {
      const g = this.hangarGfx;
      g.clear();
      const activeHangarIdx = this.getCurrentActiveHangarIndex();
      for (const h of this.hangars) {
        const meta = CATEGORY_META[h.category];
        const isSelected = h.index === activeHangarIdx;
        const pillW = 180;
        const pillH = 46;
        const px = h.x + 32 - pillW / 2;
        const py = h.y - pillH / 2;
        g.fillStyle(16117728, 0.96);
        g.fillRoundedRect(px, py, pillW, pillH, 8);
        g.lineStyle(isSelected ? 3.5 : 2.5, isSelected ? 15228234 : 2042163, 1);
        g.strokeRoundedRect(px, py, pillW, pillH, 8);
        g.fillStyle(meta.colorInt, 1);
        g.fillRoundedRect(px + 3, py + 3, 10, pillH - 6, 4);
        const shieldColor = h.shieldFlash > 0 ? 15228234 : h.acceptFlash > 0 ? 2792847 : meta.colorInt;
        const shieldAlpha = h.shieldFlash > 0 ? 0.95 : h.acceptFlash > 0 ? 0.9 : isSelected ? 0.85 : 0.45;
        const shieldWidth = h.shieldFlash > 0 ? 7 : isSelected ? 4.5 : 3;
        g.lineStyle(shieldWidth, shieldColor, shieldAlpha);
        g.beginPath();
        g.arc(h.bayX + 18, h.y, 44, import_phaser.default.Math.DegToRad(128), import_phaser.default.Math.DegToRad(232), false);
        g.strokePath();
        if (h.shieldFlash > 0) {
          g.lineStyle(12 * h.shieldFlash, 16747130, h.shieldFlash * 0.45);
          g.beginPath();
          g.arc(h.bayX + 18, h.y, 48 + (1 - h.shieldFlash) * 14, import_phaser.default.Math.DegToRad(122), import_phaser.default.Math.DegToRad(238), false);
          g.strokePath();
        }
        if (h.acceptFlash > 0) {
          g.lineStyle(10 * h.acceptFlash, 7532509, h.acceptFlash * 0.5);
          g.beginPath();
          g.arc(h.bayX + 18, h.y, 48 + (1 - h.acceptFlash) * 16, import_phaser.default.Math.DegToRad(122), import_phaser.default.Math.DegToRad(238), false);
          g.strokePath();
        }
      }
    }
    renderGates() {
      const g = this.gateGfx;
      g.clear();
      for (const gate of this.gates) {
        const target = gate.state === 0 ? gate.upperTarget : gate.lowerTarget;
        const tPos = this.getNodePos(target);
        const angle = Math.atan2(tPos.y - gate.y, tPos.x - gate.x);
        g.fillStyle(16117728, 1);
        g.fillCircle(gate.x, gate.y, 26);
        g.lineStyle(3.5, 2042163, 1);
        g.strokeCircle(gate.x, gate.y, 26);
        g.lineStyle(2, 2792847, 0.7);
        g.strokeCircle(gate.x, gate.y, 19);
        const tipX = gate.x + Math.cos(angle) * 20;
        const tipY = gate.y + Math.sin(angle) * 20;
        const leftX = gate.x + Math.cos(angle + 2.35) * 13;
        const leftY = gate.y + Math.sin(angle + 2.35) * 13;
        const rightX = gate.x + Math.cos(angle - 2.35) * 13;
        const rightY = gate.y + Math.sin(angle - 2.35) * 13;
        g.fillStyle(15228234, 1);
        g.beginPath();
        g.moveTo(tipX, tipY);
        g.lineTo(leftX, leftY);
        g.lineTo(rightX, rightY);
        g.closePath();
        g.fillPath();
        g.lineStyle(2, 2042163, 1);
        g.strokePath();
        g.fillStyle(2042163, 1);
        g.fillCircle(gate.x, gate.y, 4);
      }
    }
    renderGliders() {
      const g = this.gliderGfx;
      g.clear();
      for (const glider of this.gliders) {
        const meta = CATEGORY_META[glider.spec.category];
        const cos = Math.cos(glider.visualAngleRad);
        const sin = Math.sin(glider.visualAngleRad);
        const sc = glider.scale;
        const toWorld = (pt, ox = 0, oy = 0) => ({
          x: glider.x + (pt.x * cos - pt.y * sin) * sc + ox,
          y: glider.y + (pt.x * sin + pt.y * cos) * sc + oy
        });
        const worldVerts = glider.spec.vertices.map((v) => toWorld(v));
        const shadowVerts = glider.spec.vertices.map((v) => toWorld(v, 5, 7));
        g.fillStyle(2042163, 0.22 * glider.alpha);
        g.beginPath();
        shadowVerts.forEach((v, idx) => idx === 0 ? g.moveTo(v.x, v.y) : g.lineTo(v.x, v.y));
        g.closePath();
        g.fillPath();
        const wingFill = glider.highlightError ? 15228234 : 16117728;
        g.fillStyle(wingFill, glider.alpha);
        g.beginPath();
        worldVerts.forEach((v, idx) => idx === 0 ? g.moveTo(v.x, v.y) : g.lineTo(v.x, v.y));
        g.closePath();
        g.fillPath();
        const nose = toWorld({ x: 24, y: 0 });
        const tail = toWorld({ x: -24, y: 0 });
        g.lineStyle(6 * sc, meta.colorInt, 0.35 * glider.alpha);
        g.beginPath();
        g.moveTo(tail.x, tail.y);
        g.lineTo(nose.x, nose.y);
        g.strokePath();
        g.lineStyle(3.2 * sc, 2042163, glider.alpha);
        g.beginPath();
        worldVerts.forEach((v, idx) => idx === 0 ? g.moveTo(v.x, v.y) : g.lineTo(v.x, v.y));
        g.closePath();
        g.strokePath();
        const fuseNose = toWorld({ x: 18, y: 0 });
        const fuseTail = toWorld({ x: -20, y: 0 });
        g.lineStyle(5 * sc, 2042163, glider.alpha);
        g.beginPath();
        g.moveTo(fuseTail.x, fuseTail.y);
        g.lineTo(fuseNose.x, fuseNose.y);
        g.strokePath();
        const cockpit = toWorld({ x: 4, y: 0 });
        g.fillStyle(6138345, glider.alpha);
        g.fillCircle(cockpit.x, cockpit.y, 5.5 * sc);
        g.lineStyle(1.8 * sc, 2042163, glider.alpha);
        g.strokeCircle(cockpit.x, cockpit.y, 5.5 * sc);
      }
    }
    renderScannerAndCrosswind() {
      const s = this.scannerGfx;
      const fx = this.fxGfx;
      s.clear();
      fx.clear();
      const tx = this.towerSprite.x;
      const ty = this.towerSprite.y;
      s.lineStyle(2.5, 2792847, 0.45);
      s.beginPath();
      s.moveTo(tx, ty);
      s.lineTo(tx + Math.cos(this.radarAngle) * 56, ty + Math.sin(this.radarAngle) * 56);
      s.strokePath();
      if (this.boostActive) {
        fx.lineStyle(4, 6138345, 0.35);
        fx.strokeRect(4, 4, WORLD_W - 8, WORLD_H - 8);
      }
      const inspected = this.getInspectedGlider();
      if (inspected && (this.parallelScanOn || this.rightSquareOn)) {
        const cos = Math.cos(inspected.visualAngleRad);
        const sin = Math.sin(inspected.visualAngleRad);
        const sc = inspected.scale;
        const toW = (pt) => ({
          x: inspected.x + (pt.x * cos - pt.y * sin) * sc,
          y: inspected.y + (pt.x * sin + pt.y * cos) * sc
        });
        const verts = inspected.spec.vertices.map(toW);
        const n = verts.length;
        const dx = inspected.x - tx;
        const dy = inspected.y - ty;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;
        s.fillStyle(this.boostActive ? 15316044 : 6138345, 0.14);
        s.beginPath();
        s.moveTo(tx, ty);
        s.lineTo(inspected.x + nx * 42, inspected.y + ny * 42);
        s.lineTo(inspected.x - nx * 42, inspected.y - ny * 42);
        s.closePath();
        s.fillPath();
        s.lineStyle(2, this.boostActive ? 15316044 : 2792847, 0.72);
        s.strokeCircle(inspected.x, inspected.y, 49);
        if (this.parallelScanOn) {
          const pairColors = [46296, 15228234];
          inspected.spec.parallelPairs.forEach((pair, pIdx) => {
            const color = pairColors[pIdx % pairColors.length];
            for (const edgeIdx of pair) {
              const a = verts[edgeIdx];
              const b = verts[(edgeIdx + 1) % n];
              s.lineStyle(5, color, 0.95);
              s.beginPath();
              s.moveTo(a.x, a.y);
              s.lineTo(b.x, b.y);
              s.strokePath();
              const ex = b.x - a.x;
              const ey = b.y - a.y;
              const elen = Math.hypot(ex, ey) || 1;
              let ux = ex / elen;
              let uy = ey / elen;
              if (ux < -0.01 || Math.abs(ux) <= 0.01 && uy < 0) {
                ux = -ux;
                uy = -uy;
              }
              const enx = -uy;
              const eny = ux;
              const mx = (a.x + b.x) * 0.5;
              const my = (a.y + b.y) * 0.5;
              const offsets = pIdx === 0 ? [0] : [-4, 4];
              s.lineStyle(2.5, 2042163, 1);
              for (const off of offsets) {
                const cx = mx + ux * off;
                const cy = my + uy * off;
                s.beginPath();
                s.moveTo(cx - ux * 5 + enx * 6, cy - uy * 5 + eny * 6);
                s.lineTo(cx + ux * 4, cy + uy * 4);
                s.lineTo(cx - ux * 5 - enx * 6, cy - uy * 5 - eny * 6);
                s.strokePath();
              }
            }
          });
          if (inspected.spec.equalSideGroups.some((grp) => grp.length === 4)) {
            s.lineStyle(2.5, 10182117, 1);
            for (let e = 0; e < n; e++) {
              const a = verts[e];
              const b = verts[(e + 1) % n];
              const ex = b.x - a.x;
              const ey = b.y - a.y;
              const elen = Math.hypot(ex, ey) || 1;
              const enx = -ey / elen;
              const eny = ex / elen;
              const mx = a.x + ex * 0.32;
              const my = a.y + ey * 0.32;
              s.beginPath();
              s.moveTo(mx - enx * 6, my - eny * 6);
              s.lineTo(mx + enx * 6, my + eny * 6);
              s.strokePath();
            }
          }
        }
        if (this.rightSquareOn) {
          for (let i = 0; i < n; i++) {
            const prev = verts[(i - 1 + n) % n];
            const curr = verts[i];
            const next = verts[(i + 1) % n];
            const ax = prev.x - curr.x;
            const ay = prev.y - curr.y;
            const bx = next.x - curr.x;
            const by = next.y - curr.y;
            const magA = Math.hypot(ax, ay) || 1;
            const magB = Math.hypot(bx, by) || 1;
            const uax = ax / magA;
            const uay = ay / magA;
            const ubx = bx / magB;
            const uby = by / magB;
            const deg = inspected.spec.anglesDeg[i];
            if (Math.abs(deg - 90) <= 1.2) {
              const sz = 12;
              const p1 = { x: curr.x + uax * sz, y: curr.y + uay * sz };
              const p2 = { x: curr.x + (uax + ubx) * sz, y: curr.y + (uay + uby) * sz };
              const p3 = { x: curr.x + ubx * sz, y: curr.y + uby * sz };
              s.fillStyle(15316044, 0.55);
              s.beginPath();
              s.moveTo(curr.x, curr.y);
              s.lineTo(p1.x, p1.y);
              s.lineTo(p2.x, p2.y);
              s.lineTo(p3.x, p3.y);
              s.closePath();
              s.fillPath();
              s.lineStyle(2.5, 2042163, 1);
              s.beginPath();
              s.moveTo(p1.x, p1.y);
              s.lineTo(p2.x, p2.y);
              s.lineTo(p3.x, p3.y);
              s.strokePath();
            } else if (deg > 96) {
              const r = 13;
              const a1 = Math.atan2(uay, uax);
              const a2 = Math.atan2(uby, ubx);
              let diff = import_phaser.default.Math.Angle.Wrap(a2 - a1);
              s.lineStyle(3, 15228234, 0.95);
              s.beginPath();
              s.arc(curr.x, curr.y, r, a1, a1 + diff, diff < 0);
              s.strokePath();
            } else if (n === 3) {
              const r = 11;
              const a1 = Math.atan2(uay, uax);
              const a2 = Math.atan2(uby, ubx);
              let diff = import_phaser.default.Math.Angle.Wrap(a2 - a1);
              s.lineStyle(2.5, 2792847, 0.85);
              s.beginPath();
              s.arc(curr.x, curr.y, r, a1, a1 + diff, diff < 0);
              s.strokePath();
            }
          }
        }
      }
      if (this.crosswindActive) {
        fx.lineStyle(2.5, 16117728, 0.55);
        const dir = this.crosswindAngleDeg >= 0 ? 1 : -1;
        for (let i = 0; i < 8; i++) {
          const yBase = 110 + i * 74;
          const xStart = (this.windStreakPhase + i * 190) % (WORLD_W + 240) - 120;
          fx.beginPath();
          fx.moveTo(xStart, yBase);
          fx.lineTo(xStart + 115, yBase + dir * 24);
          fx.strokePath();
        }
      }
    }
    getStateSnapshot() {
      const inspected = this.getInspectedGlider();
      return {
        screen: this.screen,
        score: this.score,
        streak: this.streak,
        bestStreak: this.bestStreak,
        lives: this.lives,
        maxLives: this.maxLives,
        wave: this.waveNumber,
        glidersSorted: this.glidersSorted,
        waveTarget: this.waveConfig.targetCount,
        totalSorted: this.totalSorted,
        totalMistakes: this.totalMistakes,
        boost: this.boost,
        boostActive: this.boostActive,
        parallelScanOn: this.parallelScanOn,
        rightSquareOn: this.rightSquareOn,
        crosswindActive: this.crosswindActive,
        crosswindAngleDeg: this.crosswindAngleDeg,
        gates: this.gates.map((g) => g.state),
        hangars: this.hangars.map((h) => h.category),
        activeGliders: this.gliders.length,
        player: {
          x: this.towerSprite ? this.towerSprite.x : 255,
          y: this.towerSprite ? this.towerSprite.y : 182,
          inspectedCategory: inspected ? inspected.spec.category : null
        }
      };
    }
  };

  // src/ui.ts
  var UIController = class {
    constructor(cb) {
      this.cb = cb;
      const q = (id) => document.getElementById(id);
      this.hudTop = q("hud-top");
      this.hudBottom = q("hud-bottom");
      this.overlayTitle = q("overlay-title");
      this.overlayPause = q("overlay-pause");
      this.overlayWave = q("overlay-wave");
      this.overlayGameOver = q("overlay-gameover");
      this.hudWave = q("hud-wave");
      this.hudProgress = q("hud-progress");
      this.hudScore = q("hud-score");
      this.hudStreak = q("hud-streak");
      this.hudShields = q("hud-shields");
      this.btnMute = q("btn-mute");
      this.btnPause = q("btn-pause");
      this.btnParallel = q("btn-parallel");
      this.btnSquare = q("btn-square");
      this.btnBoost = q("btn-boost");
      this.boostFill = q("boost-fill");
      this.boostKeyLabel = q("boost-key-label");
      this.bannerWind = q("banner-wind");
      this.bannerFeedback = q("banner-feedback");
      this.stampBadge = q("stamp-badge");
      this.waveKicker = q("wave-kicker");
      this.waveTitle = q("wave-title");
      this.waveNextDesc = q("wave-next-desc");
      this.waveStatScore = q("wave-stat-score");
      this.waveStatAcc = q("wave-stat-acc");
      this.waveStatStreak = q("wave-stat-streak");
      this.goStatScore = q("go-stat-score");
      this.goStatWave = q("go-stat-wave");
      this.goStatSorted = q("go-stat-sorted");
      this.bindEvents();
      this.applyDeviceCopy();
    }
    cb;
    hudTop;
    hudBottom;
    overlayTitle;
    overlayPause;
    overlayWave;
    overlayGameOver;
    hudWave;
    hudProgress;
    hudScore;
    hudStreak;
    hudShields;
    btnMute;
    btnPause;
    btnParallel;
    btnSquare;
    btnBoost;
    boostFill;
    boostKeyLabel;
    bannerWind;
    bannerFeedback;
    stampBadge;
    waveKicker;
    waveTitle;
    waveNextDesc;
    waveStatScore;
    waveStatAcc;
    waveStatStreak;
    goStatScore;
    goStatWave;
    goStatSorted;
    feedbackTimer = null;
    lastScreen = null;
    lastShieldCount = -1;
    applyDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const hint = document.getElementById("title-controls-hint");
      if (isCoarse) {
        if (hint) {
          hint.textContent = "Tap gates or hangars to route \u2022 Tap Scanner Boost to slow time";
        }
        this.boostKeyLabel.textContent = "TAP";
      }
    }
    bindEvents() {
      const on = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", fn);
      };
      on("btn-start", () => this.cb.onStart());
      on("btn-resume", () => this.cb.onResume());
      on("btn-restart-pause", () => this.cb.onRestart());
      on("btn-next-wave", () => this.cb.onNextWave());
      on("btn-restart-go", () => this.cb.onRestart());
      on("btn-pause", () => this.cb.onTogglePause());
      on("btn-parallel", () => this.cb.onToggleParallel());
      on("btn-square", () => this.cb.onToggleSquare());
      on("btn-boost", () => this.cb.onToggleBoost());
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMutedVisual(muted);
      });
    }
    setMutedVisual(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    showStamp(text, isError = false) {
      this.stampBadge.textContent = text;
      this.stampBadge.classList.remove("stamp-pop", "stamp-err");
      if (isError) {
        this.stampBadge.classList.add("stamp-err");
      }
      void this.stampBadge.offsetWidth;
      this.stampBadge.classList.add("stamp-pop");
    }
    showFeedbackBanner(message, durationMs = 3400) {
      this.bannerFeedback.textContent = message;
      this.bannerFeedback.classList.remove("hidden");
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
      }
      this.feedbackTimer = window.setTimeout(() => {
        this.bannerFeedback.classList.add("hidden");
        this.feedbackTimer = null;
      }, durationMs);
    }
    clearFeedbackBanner() {
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
      this.bannerFeedback.classList.add("hidden");
    }
    sync(state) {
      if (state.screen !== this.lastScreen) {
        this.lastScreen = state.screen;
        const showHud = state.screen === "playing" || state.screen === "paused";
        this.hudTop.classList.toggle("hidden", !showHud);
        this.hudBottom.classList.toggle("hidden", !showHud);
        this.overlayTitle.classList.toggle("hidden", state.screen !== "title");
        this.overlayPause.classList.toggle("hidden", state.screen !== "paused");
        this.overlayWave.classList.toggle("hidden", state.screen !== "wave_clear");
        this.overlayGameOver.classList.toggle("hidden", state.screen !== "gameover");
        if (state.screen === "wave_clear") {
          const nextCfg = getWaveConfig(state.wave + 1);
          const totalAttempts = state.totalSorted + state.totalMistakes;
          const acc = totalAttempts > 0 ? Math.round(state.totalSorted / totalAttempts * 100) : 100;
          this.waveKicker.textContent = `Wave ${state.wave} Cleared`;
          this.waveTitle.textContent = "Runway Log Stamped!";
          this.waveNextDesc.textContent = `Next: Wave ${nextCfg.wave} \u2014 ${nextCfg.title} (${nextCfg.subtitle})`;
          this.waveStatScore.textContent = String(state.score);
          this.waveStatAcc.textContent = `${acc}%`;
          this.waveStatStreak.textContent = `x${Math.max(1, state.bestStreak)}`;
        } else if (state.screen === "gameover") {
          this.goStatScore.textContent = String(state.score);
          this.goStatWave.textContent = String(state.wave);
          this.goStatSorted.textContent = String(state.totalSorted);
        }
      }
      this.hudWave.textContent = String(state.wave);
      this.hudProgress.textContent = `${state.glidersSorted}/${state.waveTarget}`;
      this.hudScore.textContent = String(state.score);
      this.hudStreak.textContent = `x${Math.max(1, state.streak)}`;
      if (state.lives !== this.lastShieldCount) {
        this.lastShieldCount = state.lives;
        this.hudShields.innerHTML = "";
        for (let i = 0; i < state.maxLives; i++) {
          const dot = document.createElement("span");
          dot.className = "shield-dot" + (i >= state.lives ? " lost" : "");
          this.hudShields.appendChild(dot);
        }
      }
      this.btnParallel.classList.toggle("on", state.parallelScanOn);
      this.btnSquare.classList.toggle("on-gold", state.rightSquareOn);
      this.btnBoost.classList.toggle("active", state.boostActive);
      this.boostFill.style.width = `${Math.round(state.boost * 100)}%`;
      this.bannerWind.classList.toggle("hidden", !state.crosswindActive || state.screen !== "playing");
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
    const audio = new AirfieldAudio();
    void audio.init();
    const scene = new AirfieldScene();
    const ui = new UIController({
      onStart: () => scene.startGame(),
      onResume: () => scene.resume(),
      onRestart: () => scene.restartGame(),
      onNextWave: () => scene.nextWave(),
      onTogglePause: () => scene.togglePause(),
      onToggleMute: () => audio.toggleMute(),
      onToggleParallel: () => scene.toggleParallelScan(),
      onToggleSquare: () => scene.toggleRightSquare(),
      onToggleBoost: () => scene.toggleBoost()
    });
    scene.setServices(audio, ui);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2C5E5E",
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
          scene.pause();
        });
      }
    });
    const handle = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.pause();
      },
      resume() {
        scene.resume();
      },
      startGame() {
        scene.startGame();
      },
      restartGame() {
        scene.restartGame();
      },
      nextWave() {
        scene.nextWave();
      },
      flipGate(index) {
        scene.flipGate(index);
      },
      routeToHangar(index) {
        scene.routeToHangar(index);
      },
      toggleBoost() {
        scene.toggleBoost();
      },
      toggleParallelScan() {
        scene.toggleParallelScan();
      },
      toggleRightSquare() {
        scene.toggleRightSquare();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVo3SzVMVi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9BaXJmaWVsZFNjZW5lLnRzIiwgIi4uL3NyYy9nZW9tZXRyeS50cyIsICIuLi9zcmMvd2F2ZXMudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEFpcmZpZWxkQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEFpcmZpZWxkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9BaXJmaWVsZFNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyBzbyBQaGFzZXIgY2FudmFzIHRleHQgcmVuZGVycyB3aXRoIENoYWtyYVBldGNoICYgVmFyZWxhUm91bmRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250cyBpZiBicm93c2VyIHJlamVjdHMgZm9udCBwcm9taXNlXG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQWlyZmllbGRBdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBBaXJmaWVsZFNjZW5lKCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0OiAoKSA9PiBzY2VuZS5zdGFydEdhbWUoKSxcbiAgICBvblJlc3VtZTogKCkgPT4gc2NlbmUucmVzdW1lKCksXG4gICAgb25SZXN0YXJ0OiAoKSA9PiBzY2VuZS5yZXN0YXJ0R2FtZSgpLFxuICAgIG9uTmV4dFdhdmU6ICgpID0+IHNjZW5lLm5leHRXYXZlKCksXG4gICAgb25Ub2dnbGVQYXVzZTogKCkgPT4gc2NlbmUudG9nZ2xlUGF1c2UoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGF1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICBvblRvZ2dsZVBhcmFsbGVsOiAoKSA9PiBzY2VuZS50b2dnbGVQYXJhbGxlbFNjYW4oKSxcbiAgICBvblRvZ2dsZVNxdWFyZTogKCkgPT4gc2NlbmUudG9nZ2xlUmlnaHRTcXVhcmUoKSxcbiAgICBvblRvZ2dsZUJvb3N0OiAoKSA9PiBzY2VuZS50b2dnbGVCb29zdCgpLFxuICB9KTtcblxuICBzY2VuZS5zZXRTZXJ2aWNlcyhhdWRpbywgdWkpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzJDNUU1RScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gV2ViR0wgY29udGV4dCBsb3NzIHNhZmVndWFyZFxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2NlbmUucGF1c2UoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvcGxheXRlc3QgaGFuZGxlIG9uIHdpbmRvdy5nYW1lXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc2NlbmUuc2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5wYXVzZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUucmVzdW1lKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIHJlc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUucmVzdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIG5leHRXYXZlKCkge1xuICAgICAgc2NlbmUubmV4dFdhdmUoKTtcbiAgICB9LFxuICAgIGZsaXBHYXRlKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLmZsaXBHYXRlKGluZGV4KTtcbiAgICB9LFxuICAgIHJvdXRlVG9IYW5nYXIoaW5kZXg6IG51bWJlcikge1xuICAgICAgc2NlbmUucm91dGVUb0hhbmdhcihpbmRleCk7XG4gICAgfSxcbiAgICB0b2dnbGVCb29zdCgpIHtcbiAgICAgIHNjZW5lLnRvZ2dsZUJvb3N0KCk7XG4gICAgfSxcbiAgICB0b2dnbGVQYXJhbGxlbFNjYW4oKSB7XG4gICAgICBzY2VuZS50b2dnbGVQYXJhbGxlbFNjYW4oKTtcbiAgICB9LFxuICAgIHRvZ2dsZVJpZ2h0U3F1YXJlKCkge1xuICAgICAgc2NlbmUudG9nZ2xlUmlnaHRTcXVhcmUoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnZ2F0ZV9mbGlwJ1xuICB8ICdzY2FubmVyJ1xuICB8ICdzdGFtcCdcbiAgfCAnYm91bmNlJ1xuICB8ICdjcm9zc3dpbmQnXG4gIHwgJ2Jvb3N0J1xuICB8ICd3YXZlX2NsZWFyJ1xuICB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCBjbGFzcyBBaXJmaWVsZEF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NreWxpbmVfZ2VvbWV0cnlfYWlyZmllbGRfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9haXJmaWVsZC5tcDMnLFxuICAgICAgZ2F0ZV9mbGlwOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYXRlX2ZsaXAud2F2JyxcbiAgICAgIHNjYW5uZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW5uZXIud2F2JyxcbiAgICAgIHN0YW1wOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcC53YXYnLFxuICAgICAgYm91bmNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9ib3VuY2Uud2F2JyxcbiAgICAgIGNyb3Nzd2luZDogJ2Fzc2V0cy9hdWRpby9zZnhfY3Jvc3N3aW5kLndhdicsXG4gICAgICBib29zdDogJ2Fzc2V0cy9hdWRpby9zZnhfYm9vc3Qud2F2JyxcbiAgICAgIHdhdmVfY2xlYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3dhdmVfY2xlYXIud2F2JyxcbiAgICAgIGdhbWVvdmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYW1lb3Zlci53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQWlyZmllbGRBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IENBVEVHT1JZX01FVEEsIGdlbmVyYXRlR2VvbWV0cnlTcGVjLCBnZXRNaXNtYXRjaFJlYXNvbiB9IGZyb20gJy4uL2dlb21ldHJ5JztcbmltcG9ydCB7XG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBHZW9tZXRyeVNwZWMsXG4gIFBvbHlnb25DYXRlZ29yeSxcbiAgU2NyZWVuU3RhdGUsXG4gIFZlYzIsXG4gIFdhdmVDb25maWcsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4uL3VpJztcbmltcG9ydCB7IGdldFdhdmVDb25maWcgfSBmcm9tICcuLi93YXZlcyc7XG5cbmNvbnN0IFdPUkxEX1cgPSAxMjgwO1xuY29uc3QgV09STERfSCA9IDcyMDtcblxuY29uc3QgQVBQUk9BQ0hfU1RBUlQ6IFZlYzIgPSB7IHg6IDQ4LCB5OiAzNjAgfTtcbmNvbnN0IEdBVEVfMF9QT1M6IFZlYzIgPSB7IHg6IDQzMCwgeTogMzYwIH07XG5jb25zdCBIQU5HQVJfWCA9IDEwNDU7XG5jb25zdCBIQU5HQVJfQkFZX1ggPSA5NTU7XG5cbmludGVyZmFjZSBSdW53YXlHYXRlTm9kZSB7XG4gIGlkOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzdGF0ZTogMCB8IDE7IC8vIDAgPSB1cHBlciBicmFuY2gsIDEgPSBsb3dlciBicmFuY2hcbiAgdXBwZXJUYXJnZXQ6IHsgdHlwZTogJ2dhdGUnOyBpbmRleDogbnVtYmVyIH0gfCB7IHR5cGU6ICdoYW5nYXInOyBpbmRleDogbnVtYmVyIH07XG4gIGxvd2VyVGFyZ2V0OiB7IHR5cGU6ICdnYXRlJzsgaW5kZXg6IG51bWJlciB9IHwgeyB0eXBlOiAnaGFuZ2FyJzsgaW5kZXg6IG51bWJlciB9O1xuICBoaXRab25lPzogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmludGVyZmFjZSBIYW5nYXJOb2RlIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgY2F0ZWdvcnk6IFBvbHlnb25DYXRlZ29yeTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGJheVg6IG51bWJlcjtcbiAgc3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lPzogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHNoaWVsZEZsYXNoOiBudW1iZXI7IC8vIDAuLjFcbiAgYWNjZXB0Rmxhc2g6IG51bWJlcjsgLy8gMC4uMVxufVxuXG5pbnRlcmZhY2UgQWN0aXZlR2xpZGVyIHtcbiAgaWQ6IG51bWJlcjtcbiAgc3BlYzogR2VvbWV0cnlTcGVjO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdmlzdWFsQW5nbGVSYWQ6IG51bWJlcjtcbiAgbW9kZTogJ2FwcHJvYWNoaW5nJyB8ICdsYW5kaW5nJyB8ICdib3VuY2luZyc7XG4gIG5leHROb2RlOiB7IHR5cGU6ICdnYXRlJzsgaW5kZXg6IG51bWJlciB9IHwgeyB0eXBlOiAnaGFuZ2FyJzsgaW5kZXg6IG51bWJlciB9O1xuICB0YXJnZXRIYW5nYXJJbmRleDogbnVtYmVyO1xuICB0aW1lcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBzY2FsZTogbnVtYmVyO1xuICBoaWdobGlnaHRFcnJvcjogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQ2FsbG91dCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEFpcmZpZWxkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQWlyZmllbGRBdWRpbztcbiAgcHJpdmF0ZSB1aSE6IFVJQ29udHJvbGxlcjtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHdhdmVDb25maWc6IFdhdmVDb25maWcgPSBnZXRXYXZlQ29uZmlnKDEpO1xuICBwcml2YXRlIHdhdmVOdW1iZXIgPSAxO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gNTtcbiAgcHJpdmF0ZSByZWFkb25seSBtYXhMaXZlcyA9IDU7XG4gIHByaXZhdGUgZ2xpZGVyc1NvcnRlZCA9IDA7XG4gIHByaXZhdGUgdG90YWxTb3J0ZWQgPSAwO1xuICBwcml2YXRlIHRvdGFsTWlzdGFrZXMgPSAwO1xuXG4gIHByaXZhdGUgYm9vc3QgPSAxLjA7XG4gIHByaXZhdGUgYm9vc3RBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXJhbGxlbFNjYW5PbiA9IHRydWU7XG4gIHByaXZhdGUgcmlnaHRTcXVhcmVPbiA9IHRydWU7XG5cbiAgcHJpdmF0ZSBjcm9zc3dpbmRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjcm9zc3dpbmRUaW1lciA9IDA7XG4gIHByaXZhdGUgY3Jvc3N3aW5kQ29vbGRvd24gPSAxMDtcbiAgcHJpdmF0ZSBjcm9zc3dpbmRBbmdsZURlZyA9IDA7XG4gIHByaXZhdGUgd2luZFN0cmVha1BoYXNlID0gMDtcblxuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHNwYXduQ291bnRlciA9IDA7XG4gIHByaXZhdGUgZ2xpZGVySWRTZXEgPSAxO1xuICBwcml2YXRlIGNoZXZyb25QaGFzZSA9IDA7XG4gIHByaXZhdGUgcmFkYXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgd2F2ZVF1ZXVlOiBQb2x5Z29uQ2F0ZWdvcnlbXSA9IFtdO1xuXG4gIHByaXZhdGUgZ2F0ZXM6IFJ1bndheUdhdGVOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBoYW5nYXJzOiBIYW5nYXJOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBnbGlkZXJzOiBBY3RpdmVHbGlkZXJbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuICBwcml2YXRlIGhvdmVyZWRHbGlkZXJJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gV29ybGQgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBydW53YXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGFuZ2FyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdhdGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2xpZGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjYW5uZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG93ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd2luZHNvY2tTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2F0ZUtleVRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0FpcmZpZWxkU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0U2VydmljZXMoYXVkaW86IEFpcmZpZWxkQXVkaW8sIHVpOiBVSUNvbnRyb2xsZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy51aSA9IHVpO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdhaXJmaWVsZF9iZycpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FpcmZpZWxkX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9haXJmaWVsZF9iZy5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnY29udHJvbF90b3dlcicpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbnRyb2xfdG93ZXInLCAnYXNzZXRzL3Nwcml0ZXMvY29udHJvbF90b3dlci5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnaGFuZ2FyX2JheScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhbmdhcl9iYXknLCAnYXNzZXRzL3Nwcml0ZXMvaGFuZ2FyX2JheS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnd2luZHNvY2snKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd3aW5kc29jaycsICdhc3NldHMvc3ByaXRlcy93aW5kc29jay5wbmcnKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5nbGlkZXJzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuZ2F0ZUtleVRleHRzID0gW107XG4gICAgdGhpcy5ob3ZlcmVkR2xpZGVySWQgPSBudWxsO1xuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZSBzdHJldGNoZWQgdG8gY292ZXIgbG9naWNhbCB3b3JsZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMiwgJ2FpcmZpZWxkX2JnJyk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldERpc3BsYXlTaXplKFdPUkxEX1csIFdPUkxEX0gpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXREZXB0aCgwKTtcblxuICAgIC8vIExheWVyZWQgZ3JhcGhpY3MgZm9yIGNyaXNwIHZlY3RvciBydW53YXlzLCBnYXRlcywgZ2xpZGVycywgYW5kIGxpdmUgZ2VvbWV0cnkgc2Nhbm5lclxuICAgIHRoaXMucnVud2F5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmhhbmdhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5nYXRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLmdsaWRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuc2Nhbm5lckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcblxuICAgIC8vIENvbnRyb2wgVG93ZXIgKHVwcGVyLWxlZnQgb3Zlcmxvb2tpbmcganVuY3Rpb24pXG4gICAgdGhpcy50b3dlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDI1NSwgMTgyLCAnY29udHJvbF90b3dlcicpO1xuICAgIHRoaXMudG93ZXJTcHJpdGUuc2V0RGlzcGxheVNpemUoMTM2LCAxMzYpO1xuICAgIHRoaXMudG93ZXJTcHJpdGUuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gV2luZHNvY2sgKGxvd2VyLWxlZnQgbmVhciBhcHByb2FjaCBydW53YXkpXG4gICAgdGhpcy53aW5kc29ja1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDIwNSwgNTIwLCAnd2luZHNvY2snKTtcbiAgICB0aGlzLndpbmRzb2NrU3ByaXRlLnNldERpc3BsYXlTaXplKDEwMiwgMTAyKTtcbiAgICB0aGlzLndpbmRzb2NrU3ByaXRlLnNldERlcHRoKDE0KTtcblxuICAgIC8vIEJ1aWxkIGluaXRpYWwgd2F2ZSB0b3BvbG9neSBzbyB0aGUgdGl0bGUgc2NyZWVuIHNpdHMgb3ZlciBhIGxpdmUgYW5pbWF0ZWQgYWlyZmllbGRcbiAgICB0aGlzLnNldHVwV2F2ZSgxLCB0cnVlKTtcbiAgICB0aGlzLnNwYXduRGVtb0dsaWRlcigpO1xuXG4gICAgLy8gUG9pbnRlciBob3Zlci90YXAgaW5zcGVjdGlvbiBvbiBnbGlkZXJzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXJlZEdsaWRlcih3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnVwZGF0ZUhvdmVyZWRHbGlkZXIod29ybGRQdC54LCB3b3JsZFB0LnkpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgYmluZGluZ3NcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5jb2RlID09PSAnRXNjYXBlJyB8fCBldi5jb2RlID09PSAnS2V5UCcpIHtcbiAgICAgICAgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd3YXZlX2NsZWFyJyAmJiAoZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSkge1xuICAgICAgICB0aGlzLm5leHRXYXZlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnS2V5UicpKSB7XG4gICAgICAgIHRoaXMucmVzdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDEnKSB0aGlzLmZsaXBHYXRlKDApO1xuICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0MicpIHRoaXMuZmxpcEdhdGUoMSk7XG4gICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQzJykgdGhpcy5mbGlwR2F0ZSgyKTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdBcnJvd1VwJyB8fCBldi5jb2RlID09PSAnS2V5VycpIHRoaXMuY3ljbGVUYXJnZXRIYW5nYXIoLTEpO1xuICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZXYuY29kZSA9PT0gJ0tleVMnKSB0aGlzLmN5Y2xlVGFyZ2V0SGFuZ2FyKDEpO1xuICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnRvZ2dsZUJvb3N0KCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLnJlc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSBmcmFtaW5nXG4gICAgdGhpcy5sYXlvdXRDYW1lcmEoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmxheW91dENhbWVyYSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy51aT8uc2V0TXV0ZWRWaXN1YWwodGhpcy5hdWRpbz8uaXNNdXRlZCgpID8/IGZhbHNlKTtcbiAgICB0aGlzLnVpPy5zeW5jKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHZ3IC8gV09STERfVywgdmggLyBXT1JMRF9IKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAvIDIsIFdPUkxEX0ggLyAyKTtcbiAgfVxuXG4gIC8vIC0tLSBQdWJsaWMgQ29udHJvbCBNZXRob2RzIChjYWxsZWQgYnkgVUkgYW5kIHdpbmRvdy5nYW1lKSAtLS1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmxpdmVzID0gdGhpcy5tYXhMaXZlcztcbiAgICB0aGlzLnRvdGFsU29ydGVkID0gMDtcbiAgICB0aGlzLnRvdGFsTWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuYm9vc3QgPSAxLjA7XG4gICAgdGhpcy5ib29zdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWk/LmNsZWFyRmVlZGJhY2tCYW5uZXIoKTtcbiAgICB0aGlzLnVpPy5zaG93U3RhbXAoJ1JVTldBWVMgT1BFTiBcdTIwMTQgUkVBRFknKTtcbiAgICB0aGlzLnNldHVwV2F2ZSgxLCBmYWxzZSk7XG4gICAgdGhpcy51aT8uc3luYyh0aGlzLmdldFN0YXRlU25hcHNob3QoKSk7XG4gIH1cblxuICByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICB9XG5cbiAgbmV4dFdhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmJvb3N0ID0gTWF0aC5taW4oMS4wLCB0aGlzLmJvb3N0ICsgMC40NSk7XG4gICAgdGhpcy5ib29zdEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudWk/LmNsZWFyRmVlZGJhY2tCYW5uZXIoKTtcbiAgICB0aGlzLnNldHVwV2F2ZSh0aGlzLndhdmVOdW1iZXIgKyAxLCBmYWxzZSk7XG4gICAgdGhpcy51aT8uc2hvd1N0YW1wKGBXQVZFICR7dGhpcy53YXZlTnVtYmVyfSBcdTIwMjIgJHt0aGlzLndhdmVDb25maWcudGl0bGUudG9VcHBlckNhc2UoKX1gKTtcbiAgICB0aGlzLnVpPy5zeW5jKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwYXVzZWQnO1xuICAgICAgdGhpcy51aT8uc3luYyh0aGlzLmdldFN0YXRlU25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgcmVzdW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy51aT8uc3luYyh0aGlzLmdldFN0YXRlU25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMucGF1c2UoKTtcbiAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHRoaXMucmVzdW1lKCk7XG4gIH1cblxuICB0b2dnbGVQYXJhbGxlbFNjYW4oKTogdm9pZCB7XG4gICAgdGhpcy5wYXJhbGxlbFNjYW5PbiA9ICF0aGlzLnBhcmFsbGVsU2Nhbk9uO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NjYW5uZXInLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB0aGlzLnVpPy5zeW5jKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHRvZ2dsZVJpZ2h0U3F1YXJlKCk6IHZvaWQge1xuICAgIHRoaXMucmlnaHRTcXVhcmVPbiA9ICF0aGlzLnJpZ2h0U3F1YXJlT247XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnc2Nhbm5lcicsIHsgdm9sdW1lOiAwLjQ1LCByYXRlOiAxLjE1IH0pO1xuICAgIHRoaXMudWk/LnN5bmModGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICB9XG5cbiAgdG9nZ2xlQm9vc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuYm9vc3RBY3RpdmUgJiYgdGhpcy5ib29zdCA8IDAuMTUpIHJldHVybjtcbiAgICB0aGlzLmJvb3N0QWN0aXZlID0gIXRoaXMuYm9vc3RBY3RpdmU7XG4gICAgaWYgKHRoaXMuYm9vc3RBY3RpdmUpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2Jvb3N0JywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgfVxuICAgIHRoaXMudWk/LnN5bmModGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICB9XG5cbiAgZmxpcEdhdGUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgZ2F0ZSA9IHRoaXMuZ2F0ZXNbaW5kZXhdO1xuICAgIGlmICghZ2F0ZSkgcmV0dXJuO1xuICAgIGdhdGUuc3RhdGUgPSBnYXRlLnN0YXRlID09PSAwID8gMSA6IDA7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnZ2F0ZV9mbGlwJywgeyBqaXR0ZXI6IDAuMDggfSk7XG4gICAgdGhpcy51aT8uc3luYyh0aGlzLmdldFN0YXRlU25hcHNob3QoKSk7XG4gIH1cblxuICByb3V0ZVRvSGFuZ2FyKGhhbmdhckluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5oYW5nYXJzLmxlbmd0aDtcbiAgICBpZiAoaGFuZ2FySW5kZXggPCAwIHx8IGhhbmdhckluZGV4ID49IGNvdW50KSByZXR1cm47XG5cbiAgICBpZiAoY291bnQgPT09IDIpIHtcbiAgICAgIHRoaXMuZ2F0ZXNbMF0uc3RhdGUgPSBoYW5nYXJJbmRleCA9PT0gMCA/IDAgOiAxO1xuICAgIH0gZWxzZSBpZiAoY291bnQgPT09IDMpIHtcbiAgICAgIGlmIChoYW5nYXJJbmRleCA9PT0gMCkge1xuICAgICAgICB0aGlzLmdhdGVzWzBdLnN0YXRlID0gMDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2F0ZXNbMF0uc3RhdGUgPSAxO1xuICAgICAgICB0aGlzLmdhdGVzWzFdLnN0YXRlID0gaGFuZ2FySW5kZXggPT09IDEgPyAwIDogMTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNvdW50ID09PSA0KSB7XG4gICAgICBpZiAoaGFuZ2FySW5kZXggPCAyKSB7XG4gICAgICAgIHRoaXMuZ2F0ZXNbMF0uc3RhdGUgPSAwO1xuICAgICAgICB0aGlzLmdhdGVzWzFdLnN0YXRlID0gaGFuZ2FySW5kZXggPT09IDAgPyAwIDogMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2F0ZXNbMF0uc3RhdGUgPSAxO1xuICAgICAgICB0aGlzLmdhdGVzWzJdLnN0YXRlID0gaGFuZ2FySW5kZXggPT09IDIgPyAwIDogMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdnYXRlX2ZsaXAnLCB7IGppdHRlcjogMC4wOCB9KTtcbiAgICB0aGlzLnVpPy5zeW5jKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudEFjdGl2ZUhhbmdhckluZGV4KCk6IG51bWJlciB7XG4gICAgbGV0IGN1cnI6IHsgdHlwZTogJ2dhdGUnOyBpbmRleDogbnVtYmVyIH0gfCB7IHR5cGU6ICdoYW5nYXInOyBpbmRleDogbnVtYmVyIH0gPSB7XG4gICAgICB0eXBlOiAnZ2F0ZScsXG4gICAgICBpbmRleDogMCxcbiAgICB9O1xuICAgIGxldCBndWFyZCA9IDA7XG4gICAgd2hpbGUgKGN1cnIudHlwZSA9PT0gJ2dhdGUnICYmIGd1YXJkIDwgNikge1xuICAgICAgY29uc3QgZyA9IHRoaXMuZ2F0ZXNbY3Vyci5pbmRleF07XG4gICAgICBjdXJyID0gZy5zdGF0ZSA9PT0gMCA/IGcudXBwZXJUYXJnZXQgOiBnLmxvd2VyVGFyZ2V0O1xuICAgICAgZ3VhcmQrKztcbiAgICB9XG4gICAgcmV0dXJuIGN1cnIudHlwZSA9PT0gJ2hhbmdhcicgPyBjdXJyLmluZGV4IDogMDtcbiAgfVxuXG4gIHByaXZhdGUgY3ljbGVUYXJnZXRIYW5nYXIoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5oYW5nYXJzLmxlbmd0aDtcbiAgICBpZiAoY291bnQgPT09IDApIHJldHVybjtcbiAgICBjb25zdCBjdXIgPSB0aGlzLmdldEN1cnJlbnRBY3RpdmVIYW5nYXJJbmRleCgpO1xuICAgIGNvbnN0IG5leHQgPSAoY3VyICsgZGVsdGEgKyBjb3VudCkgJSBjb3VudDtcbiAgICB0aGlzLnJvdXRlVG9IYW5nYXIobmV4dCk7XG4gIH1cblxuICAvLyAtLS0gV2F2ZSAmIFRvcG9sb2d5IFNldHVwIC0tLVxuXG4gIHByaXZhdGUgc2V0dXBXYXZlKHdhdmVOdW06IG51bWJlciwgaXNUaXRsZURlbW86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLndhdmVOdW1iZXIgPSB3YXZlTnVtO1xuICAgIHRoaXMud2F2ZUNvbmZpZyA9IGdldFdhdmVDb25maWcod2F2ZU51bSk7XG4gICAgdGhpcy5nbGlkZXJzU29ydGVkID0gMDtcbiAgICB0aGlzLnNwYXduVGltZXIgPSBpc1RpdGxlRGVtbyA/IDAuNSA6IDAuNztcbiAgICB0aGlzLnNwYXduQ291bnRlciA9IDA7XG4gICAgdGhpcy5jcm9zc3dpbmRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmNyb3Nzd2luZFRpbWVyID0gMDtcbiAgICB0aGlzLmNyb3Nzd2luZEFuZ2xlRGVnID0gMDtcbiAgICB0aGlzLmNyb3Nzd2luZENvb2xkb3duID0gdGhpcy53YXZlQ29uZmlnLmNyb3Nzd2luZEludGVydmFsICogMC42NTtcblxuICAgIC8vIENsZWFyIHByZXZpb3VzIGdsaWRlcnMgYW5kIGludGVyYWN0aXZlIGRpc3BsYXkgb2JqZWN0c1xuICAgIHRoaXMuZ2xpZGVycyA9IFtdO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhbGxvdXRzKSBjLnRleHQuZGVzdHJveSgpO1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy5nYXRlS2V5VGV4dHMpIHQuZGVzdHJveSgpO1xuICAgIHRoaXMuZ2F0ZUtleVRleHRzID0gW107XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2F0ZXMpIGcuaGl0Wm9uZT8uZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgaCBvZiB0aGlzLmhhbmdhcnMpIHtcbiAgICAgIGguc3ByaXRlPy5kZXN0cm95KCk7XG4gICAgICBoLmxhYmVsVGV4dD8uZGVzdHJveSgpO1xuICAgICAgaC5zdWJUZXh0Py5kZXN0cm95KCk7XG4gICAgICBoLmhpdFpvbmU/LmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICAvLyBCdWlsZCBiYWxhbmNlZCB3YXZlIHNwYXduIHF1ZXVlIHNvIGV2ZXJ5IGFjdGl2ZSBoYW5nYXIgY2F0ZWdvcnkgYXBwZWFycyBmYWlybHlcbiAgICB0aGlzLndhdmVRdWV1ZSA9IFtdO1xuICAgIGNvbnN0IGNhdHMgPSB0aGlzLndhdmVDb25maWcuaGFuZ2FycztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMud2F2ZUNvbmZpZy50YXJnZXRDb3VudCArIDY7IGkrKykge1xuICAgICAgdGhpcy53YXZlUXVldWUucHVzaChjYXRzW2kgJSBjYXRzLmxlbmd0aF0pO1xuICAgIH1cbiAgICAvLyBEZXRlcm1pbmlzdGljIEZpc2hlci1ZYXRlcyBzaHVmZmxlIHNlZWRlZCBieSB3YXZlTnVtXG4gICAgbGV0IHNlZWQgPSB3YXZlTnVtICogOTk3MyArIDE3O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2F2ZVF1ZXVlLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKHJhbmQoKSAqIChpICsgMSkpO1xuICAgICAgY29uc3QgdG1wID0gdGhpcy53YXZlUXVldWVbaV07XG4gICAgICB0aGlzLndhdmVRdWV1ZVtpXSA9IHRoaXMud2F2ZVF1ZXVlW2pdO1xuICAgICAgdGhpcy53YXZlUXVldWVbal0gPSB0bXA7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgaGFuZ2FyIG5vZGVzIGJhc2VkIG9uIGhhbmdhciBjb3VudCAoMiwgMywgb3IgNClcbiAgICBjb25zdCBjb3VudCA9IGNhdHMubGVuZ3RoO1xuICAgIGNvbnN0IGhhbmdhcllzID1cbiAgICAgIGNvdW50ID09PSAyXG4gICAgICAgID8gWzIyNSwgNDk1XVxuICAgICAgICA6IGNvdW50ID09PSAzXG4gICAgICAgICAgPyBbMTcyLCAzNjAsIDU0OF1cbiAgICAgICAgICA6IFsxNDgsIDI4OSwgNDMxLCA1NzJdO1xuXG4gICAgY29uc3QgaGFuZ2FyU2NhbGUgPSBjb3VudCA9PT0gNCA/IDAuMzQgOiBjb3VudCA9PT0gMyA/IDAuNDAgOiAwLjQ0O1xuXG4gICAgdGhpcy5oYW5nYXJzID0gY2F0cy5tYXAoKGNhdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB5ID0gaGFuZ2FyWXNbaWR4XTtcbiAgICAgIGNvbnN0IG1ldGEgPSBDQVRFR09SWV9NRVRBW2NhdF07XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShIQU5HQVJfWCArIDI2LCB5LCAnaGFuZ2FyX2JheScpO1xuICAgICAgc3ByaXRlLnNldFNjYWxlKGhhbmdhclNjYWxlKTtcbiAgICAgIHNwcml0ZS5zZXREZXB0aCg1KTtcblxuICAgICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoSEFOR0FSX1ggKyAzMiwgeSAtIDgsIG1ldGEuc2hvcnROYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY291bnQgPT09IDQgPyAnMTVweCcgOiAnMTdweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMUYyOTMzJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoSEFOR0FSX1ggKyAzMiwgeSArIDEyLCBtZXRhLnN1bW1hcnksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb3VudCA9PT0gNCA/ICcxMC41cHgnIDogJzExLjVweCcsXG4gICAgICAgICAgY29sb3I6ICcjMkIzQTQ2JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoSEFOR0FSX1ggKyAyMCwgeSwgMjIwLCBjb3VudCA9PT0gNCA/IDExNiA6IDEzOClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucm91dGVUb0hhbmdhcihpZHgpO1xuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiB7XG4gICAgICAgIGluZGV4OiBpZHgsXG4gICAgICAgIGNhdGVnb3J5OiBjYXQsXG4gICAgICAgIHg6IEhBTkdBUl9YLFxuICAgICAgICB5LFxuICAgICAgICBiYXlYOiBIQU5HQVJfQkFZX1gsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgbGFiZWxUZXh0LFxuICAgICAgICBzdWJUZXh0LFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBzaGllbGRGbGFzaDogMCxcbiAgICAgICAgYWNjZXB0Rmxhc2g6IDAsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgLy8gQnVpbGQgUnVud2F5IEdhdGUgdHJlZVxuICAgIHRoaXMuZ2F0ZXMgPSBbXTtcbiAgICBpZiAoY291bnQgPT09IDIpIHtcbiAgICAgIHRoaXMuZ2F0ZXMucHVzaCh7XG4gICAgICAgIGlkOiAwLFxuICAgICAgICB4OiBHQVRFXzBfUE9TLngsXG4gICAgICAgIHk6IEdBVEVfMF9QT1MueSxcbiAgICAgICAgc3RhdGU6IDAsXG4gICAgICAgIHVwcGVyVGFyZ2V0OiB7IHR5cGU6ICdoYW5nYXInLCBpbmRleDogMCB9LFxuICAgICAgICBsb3dlclRhcmdldDogeyB0eXBlOiAnaGFuZ2FyJywgaW5kZXg6IDEgfSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoY291bnQgPT09IDMpIHtcbiAgICAgIHRoaXMuZ2F0ZXMucHVzaCh7XG4gICAgICAgIGlkOiAwLFxuICAgICAgICB4OiBHQVRFXzBfUE9TLngsXG4gICAgICAgIHk6IEdBVEVfMF9QT1MueSxcbiAgICAgICAgc3RhdGU6IDAsXG4gICAgICAgIHVwcGVyVGFyZ2V0OiB7IHR5cGU6ICdoYW5nYXInLCBpbmRleDogMCB9LFxuICAgICAgICBsb3dlclRhcmdldDogeyB0eXBlOiAnZ2F0ZScsIGluZGV4OiAxIH0sXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZ2F0ZXMucHVzaCh7XG4gICAgICAgIGlkOiAxLFxuICAgICAgICB4OiA3MDAsXG4gICAgICAgIHk6IDQ1NCxcbiAgICAgICAgc3RhdGU6IDAsXG4gICAgICAgIHVwcGVyVGFyZ2V0OiB7IHR5cGU6ICdoYW5nYXInLCBpbmRleDogMSB9LFxuICAgICAgICBsb3dlclRhcmdldDogeyB0eXBlOiAnaGFuZ2FyJywgaW5kZXg6IDIgfSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmdhdGVzLnB1c2goe1xuICAgICAgICBpZDogMCxcbiAgICAgICAgeDogR0FURV8wX1BPUy54LFxuICAgICAgICB5OiBHQVRFXzBfUE9TLnksXG4gICAgICAgIHN0YXRlOiAwLFxuICAgICAgICB1cHBlclRhcmdldDogeyB0eXBlOiAnZ2F0ZScsIGluZGV4OiAxIH0sXG4gICAgICAgIGxvd2VyVGFyZ2V0OiB7IHR5cGU6ICdnYXRlJywgaW5kZXg6IDIgfSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5nYXRlcy5wdXNoKHtcbiAgICAgICAgaWQ6IDEsXG4gICAgICAgIHg6IDY5NSxcbiAgICAgICAgeTogMjE4LFxuICAgICAgICBzdGF0ZTogMCxcbiAgICAgICAgdXBwZXJUYXJnZXQ6IHsgdHlwZTogJ2hhbmdhcicsIGluZGV4OiAwIH0sXG4gICAgICAgIGxvd2VyVGFyZ2V0OiB7IHR5cGU6ICdoYW5nYXInLCBpbmRleDogMSB9LFxuICAgICAgfSk7XG4gICAgICB0aGlzLmdhdGVzLnB1c2goe1xuICAgICAgICBpZDogMixcbiAgICAgICAgeDogNjk1LFxuICAgICAgICB5OiA1MDIsXG4gICAgICAgIHN0YXRlOiAwLFxuICAgICAgICB1cHBlclRhcmdldDogeyB0eXBlOiAnaGFuZ2FyJywgaW5kZXg6IDIgfSxcbiAgICAgICAgbG93ZXJUYXJnZXQ6IHsgdHlwZTogJ2hhbmdhcicsIGluZGV4OiAzIH0sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBjbGljayB6b25lcyBhbmQgbnVtYmVyIGJhZGdlcyBmb3IgZWFjaCBnYXRlXG4gICAgdGhpcy5nYXRlcy5mb3JFYWNoKChnYXRlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZShnYXRlLngsIGdhdGUueSwgODgsIDg4KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgxNyk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5mbGlwR2F0ZShpZHgpO1xuICAgICAgfSk7XG4gICAgICBnYXRlLmhpdFpvbmUgPSB6b25lO1xuXG4gICAgICBjb25zdCBrZXlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGdhdGUueCwgZ2F0ZS55ICsgMzgsIGBHQVRFICR7aWR4ICsgMX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzFGMjkzMycsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI0Y1RUZFMCcsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTEpO1xuICAgICAgdGhpcy5nYXRlS2V5VGV4dHMucHVzaChrZXlMYWJlbCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRGVtb0dsaWRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjID0gZ2VuZXJhdGVHZW9tZXRyeVNwZWMoJ3JpZ2h0X3RyaWFuZ2xlJywgMCk7XG4gICAgdGhpcy5nbGlkZXJzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMuZ2xpZGVySWRTZXErKyxcbiAgICAgIHNwZWMsXG4gICAgICB4OiAxODAsXG4gICAgICB5OiBBUFBST0FDSF9TVEFSVC55LFxuICAgICAgdng6IDcyLFxuICAgICAgdnk6IDAsXG4gICAgICB2aXN1YWxBbmdsZVJhZDogMCxcbiAgICAgIG1vZGU6ICdhcHByb2FjaGluZycsXG4gICAgICBuZXh0Tm9kZTogeyB0eXBlOiAnZ2F0ZScsIGluZGV4OiAwIH0sXG4gICAgICB0YXJnZXRIYW5nYXJJbmRleDogLTEsXG4gICAgICB0aW1lcjogMCxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBoaWdobGlnaHRFcnJvcjogZmFsc2UsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTmV4dEdsaWRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjYXQgPVxuICAgICAgdGhpcy53YXZlUXVldWUubGVuZ3RoID4gMFxuICAgICAgICA/IHRoaXMud2F2ZVF1ZXVlLnNoaWZ0KCkhXG4gICAgICAgIDogdGhpcy53YXZlQ29uZmlnLmhhbmdhcnNbdGhpcy5zcGF3bkNvdW50ZXIgJSB0aGlzLndhdmVDb25maWcuaGFuZ2Fycy5sZW5ndGhdO1xuICAgIGNvbnN0IHNwZWMgPSBnZW5lcmF0ZUdlb21ldHJ5U3BlYyhjYXQsIHRoaXMuc3Bhd25Db3VudGVyICsgdGhpcy53YXZlTnVtYmVyKTtcbiAgICB0aGlzLnNwYXduQ291bnRlcisrO1xuXG4gICAgdGhpcy5nbGlkZXJzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMuZ2xpZGVySWRTZXErKyxcbiAgICAgIHNwZWMsXG4gICAgICB4OiBBUFBST0FDSF9TVEFSVC54LFxuICAgICAgeTogQVBQUk9BQ0hfU1RBUlQueSxcbiAgICAgIHZ4OiB0aGlzLndhdmVDb25maWcuZ2xpZGVyU3BlZWQsXG4gICAgICB2eTogMCxcbiAgICAgIHZpc3VhbEFuZ2xlUmFkOiAwLFxuICAgICAgbW9kZTogJ2FwcHJvYWNoaW5nJyxcbiAgICAgIG5leHROb2RlOiB7IHR5cGU6ICdnYXRlJywgaW5kZXg6IDAgfSxcbiAgICAgIHRhcmdldEhhbmdhckluZGV4OiAtMSxcbiAgICAgIHRpbWVyOiAwLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGhpZ2hsaWdodEVycm9yOiBmYWxzZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Tm9kZVBvcyhub2RlOiB7IHR5cGU6ICdnYXRlJzsgaW5kZXg6IG51bWJlciB9IHwgeyB0eXBlOiAnaGFuZ2FyJzsgaW5kZXg6IG51bWJlciB9KTogVmVjMiB7XG4gICAgaWYgKG5vZGUudHlwZSA9PT0gJ2dhdGUnKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5nYXRlc1tub2RlLmluZGV4XTtcbiAgICAgIHJldHVybiB7IHg6IGcueCwgeTogZy55IH07XG4gICAgfVxuICAgIGNvbnN0IGggPSB0aGlzLmhhbmdhcnNbbm9kZS5pbmRleF07XG4gICAgcmV0dXJuIHsgeDogaC5iYXlYLCB5OiBoLnkgfTtcbiAgfVxuXG4gIC8vIC0tLSBEZXRlcm1pbmlzdGljIFNpbXVsYXRpb24gU3RlcCAtLS1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yYWRhckFuZ2xlICs9IGR0ICogMS40O1xuICAgIHRoaXMuY2hldnJvblBoYXNlID0gKHRoaXMuY2hldnJvblBoYXNlICsgZHQgKiA0MikgJSAzMjtcblxuICAgIC8vIEdlbnRsZSBsaXZlIGRlbW8gYW5pbWF0aW9uIG9uIHRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy51cGRhdGVUaXRsZURlbW8oZHQpO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTY2FubmVyIEJvb3N0IG1ldGVyICYgdGltZSBkaWxhdGlvblxuICAgIGlmICh0aGlzLmJvb3N0QWN0aXZlKSB7XG4gICAgICB0aGlzLmJvb3N0ID0gTWF0aC5tYXgoMCwgdGhpcy5ib29zdCAtIGR0ICogMC4yOCk7XG4gICAgICBpZiAodGhpcy5ib29zdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuYm9vc3RBY3RpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ib29zdCA9IE1hdGgubWluKDEsIHRoaXMuYm9vc3QgKyBkdCAqIDAuMTQpO1xuICAgIH1cblxuICAgIGNvbnN0IHNpbUR0ID0gdGhpcy5ib29zdEFjdGl2ZSA/IGR0ICogMC4zNSA6IGR0O1xuXG4gICAgLy8gQ3Jvc3N3aW5kIGV2ZW50IHNjaGVkdWxlclxuICAgIGlmICh0aGlzLndhdmVDb25maWcuY3Jvc3N3aW5kRW5hYmxlZCkge1xuICAgICAgaWYgKHRoaXMuY3Jvc3N3aW5kQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuY3Jvc3N3aW5kVGltZXIgLT0gZHQ7XG4gICAgICAgIHRoaXMud2luZFN0cmVha1BoYXNlICs9IGR0ICogMzYwO1xuICAgICAgICBpZiAodGhpcy5jcm9zc3dpbmRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5jcm9zc3dpbmRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmNyb3Nzd2luZEFuZ2xlRGVnID0gMDtcbiAgICAgICAgICB0aGlzLmNyb3Nzd2luZENvb2xkb3duID0gdGhpcy53YXZlQ29uZmlnLmNyb3Nzd2luZEludGVydmFsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNyb3Nzd2luZENvb2xkb3duIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5jcm9zc3dpbmRDb29sZG93biA8PSAwICYmIHRoaXMuZ2xpZGVycy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgdGhpcy5jcm9zc3dpbmRBY3RpdmUgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuY3Jvc3N3aW5kVGltZXIgPSA1LjI7XG4gICAgICAgICAgdGhpcy5jcm9zc3dpbmRBbmdsZURlZyA9ICh0aGlzLnNwYXduQ291bnRlciAlIDIgPT09IDAgPyAxIDogLTEpICogMjI7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY3Jvc3N3aW5kJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXaW5kc29jayBmbHV0dGVyIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLndpbmRzb2NrU3ByaXRlKSB7XG4gICAgICBjb25zdCB0YXJnZXRSb3QgPSB0aGlzLmNyb3Nzd2luZEFjdGl2ZVxuICAgICAgICA/IFBoYXNlci5NYXRoLkRlZ1RvUmFkKHRoaXMuY3Jvc3N3aW5kQW5nbGVEZWcgKiAxLjMgKyBNYXRoLnNpbih0aGlzLnJhZGFyQW5nbGUgKiAxMCkgKiA4KVxuICAgICAgICA6IE1hdGguc2luKHRoaXMucmFkYXJBbmdsZSAqIDIuMikgKiAwLjA4O1xuICAgICAgdGhpcy53aW5kc29ja1Nwcml0ZS5yb3RhdGlvbiA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLndpbmRzb2NrU3ByaXRlLnJvdGF0aW9uLCB0YXJnZXRSb3QsIE1hdGgubWluKDEsIGR0ICogNikpO1xuICAgIH1cblxuICAgIC8vIEdsaWRlciBzcGF3bmluZyAoY2FwIHNpbXVsdGFuZW91cyBnbGlkZXJzIGF0IDMgc28gc2NyZWVuIHN0YXlzIGNyaXNwKVxuICAgIGNvbnN0IGFwcHJvYWNoaW5nQ291bnQgPSB0aGlzLmdsaWRlcnMuZmlsdGVyKChnKSA9PiBnLm1vZGUgPT09ICdhcHByb2FjaGluZycpLmxlbmd0aDtcbiAgICB0aGlzLnNwYXduVGltZXIgLT0gc2ltRHQ7XG4gICAgaWYgKHRoaXMuc3Bhd25UaW1lciA8PSAwICYmIGFwcHJvYWNoaW5nQ291bnQgPCAzKSB7XG4gICAgICB0aGlzLnNwYXduTmV4dEdsaWRlcigpO1xuICAgICAgdGhpcy5zcGF3blRpbWVyID0gdGhpcy53YXZlQ29uZmlnLnNwYXduSW50ZXJ2YWw7XG4gICAgfVxuXG4gICAgLy8gRGVjYXkgaGFuZ2FyIGZsYXNoZXNcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5oYW5nYXJzKSB7XG4gICAgICBpZiAoaC5zaGllbGRGbGFzaCA+IDApIGguc2hpZWxkRmxhc2ggPSBNYXRoLm1heCgwLCBoLnNoaWVsZEZsYXNoIC0gZHQgKiAyLjIpO1xuICAgICAgaWYgKGguYWNjZXB0Rmxhc2ggPiAwKSBoLmFjY2VwdEZsYXNoID0gTWF0aC5tYXgoMCwgaC5hY2NlcHRGbGFzaCAtIGR0ICogMi4yKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYWN0aXZlIGdsaWRlcnNcbiAgICBjb25zdCBzcGVlZCA9IHRoaXMud2F2ZUNvbmZpZy5nbGlkZXJTcGVlZDtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5nbGlkZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5nbGlkZXJzW2ldO1xuXG4gICAgICBpZiAoZy5tb2RlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldFBvcyA9IHRoaXMuZ2V0Tm9kZVBvcyhnLm5leHROb2RlKTtcbiAgICAgICAgY29uc3QgZHggPSB0YXJnZXRQb3MueCAtIGcueDtcbiAgICAgICAgY29uc3QgZHkgPSB0YXJnZXRQb3MueSAtIGcueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3Qgc3RlcERpc3QgPSBzcGVlZCAqIHNpbUR0O1xuXG4gICAgICAgIC8vIFNtb290aCBoZWFkaW5nICsgY3Jvc3N3aW5kIHRpbHRcbiAgICAgICAgY29uc3QgcGF0aEFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICBjb25zdCB3aW5kVGlsdCA9IHRoaXMuY3Jvc3N3aW5kQWN0aXZlID8gUGhhc2VyLk1hdGguRGVnVG9SYWQodGhpcy5jcm9zc3dpbmRBbmdsZURlZykgOiAwO1xuICAgICAgICBnLnZpc3VhbEFuZ2xlUmFkID0gUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8oZy52aXN1YWxBbmdsZVJhZCwgcGF0aEFuZ2xlICsgd2luZFRpbHQsIGR0ICogNC41KTtcblxuICAgICAgICBpZiAoZGlzdCA8PSBzdGVwRGlzdCArIDQpIHtcbiAgICAgICAgICBnLnggPSB0YXJnZXRQb3MueDtcbiAgICAgICAgICBnLnkgPSB0YXJnZXRQb3MueTtcbiAgICAgICAgICBpZiAoZy5uZXh0Tm9kZS50eXBlID09PSAnZ2F0ZScpIHtcbiAgICAgICAgICAgIGNvbnN0IGdhdGUgPSB0aGlzLmdhdGVzW2cubmV4dE5vZGUuaW5kZXhdO1xuICAgICAgICAgICAgZy5uZXh0Tm9kZSA9IGdhdGUuc3RhdGUgPT09IDAgPyBnYXRlLnVwcGVyVGFyZ2V0IDogZ2F0ZS5sb3dlclRhcmdldDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5yZXNvbHZlSGFuZ2FyQXJyaXZhbChnLCBnLm5leHROb2RlLmluZGV4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZy54ICs9IChkeCAvIGRpc3QpICogc3RlcERpc3Q7XG4gICAgICAgICAgZy55ICs9IChkeSAvIGRpc3QpICogc3RlcERpc3Q7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZy5tb2RlID09PSAnbGFuZGluZycpIHtcbiAgICAgICAgZy50aW1lciArPSBkdDtcbiAgICAgICAgZy54ICs9IDEyMCAqIGR0O1xuICAgICAgICBnLnNjYWxlID0gTWF0aC5tYXgoMC4yNSwgMSAtIGcudGltZXIgKiAxLjQpO1xuICAgICAgICBnLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIGcudGltZXIgKiAyLjEpO1xuICAgICAgICBpZiAoZy50aW1lciA+PSAwLjQ4KSB7XG4gICAgICAgICAgdGhpcy5nbGlkZXJzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChnLm1vZGUgPT09ICdib3VuY2luZycpIHtcbiAgICAgICAgZy50aW1lciArPSBkdDtcbiAgICAgICAgZy54ICs9IGcudnggKiBkdDtcbiAgICAgICAgZy55ICs9IGcudnkgKiBkdDtcbiAgICAgICAgZy52aXN1YWxBbmdsZVJhZCArPSA0LjIgKiBkdDtcbiAgICAgICAgZy5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBnLnRpbWVyICogMC45NSk7XG4gICAgICAgIGlmIChnLnRpbWVyID49IDEuMDUpIHtcbiAgICAgICAgICB0aGlzLmdsaWRlcnMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIHNjb3JlL2ZlZWRiYWNrIGNhbGxvdXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgYy5saWZlICs9IGR0O1xuICAgICAgYy50ZXh0LnkgKz0gYy52eSAqIGR0O1xuICAgICAgYy50ZXh0LmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIGMubGlmZSAvIGMubWF4TGlmZSk7XG4gICAgICBpZiAoYy5saWZlID49IGMubWF4TGlmZSkge1xuICAgICAgICBjLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNhbGxvdXRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVpPy5zeW5jKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUaXRsZURlbW8oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdsaWRlcnMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNwYXduRGVtb0dsaWRlcigpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5nbGlkZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5nbGlkZXJzW2ldO1xuICAgICAgY29uc3QgdGFyZ2V0UG9zID0gdGhpcy5nZXROb2RlUG9zKGcubmV4dE5vZGUpO1xuICAgICAgY29uc3QgZHggPSB0YXJnZXRQb3MueCAtIGcueDtcbiAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0UG9zLnkgLSBnLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3Qgc3RlcERpc3QgPSA3OCAqIGR0O1xuICAgICAgZy52aXN1YWxBbmdsZVJhZCA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICAgIGlmIChkaXN0IDw9IHN0ZXBEaXN0ICsgNCkge1xuICAgICAgICBpZiAoZy5uZXh0Tm9kZS50eXBlID09PSAnZ2F0ZScpIHtcbiAgICAgICAgICB0aGlzLmdhdGVzWzBdLnN0YXRlID0gdGhpcy5nYXRlc1swXS5zdGF0ZSA9PT0gMCA/IDEgOiAwO1xuICAgICAgICAgIGcubmV4dE5vZGUgPSB0aGlzLmdhdGVzWzBdLnN0YXRlID09PSAwID8gdGhpcy5nYXRlc1swXS51cHBlclRhcmdldCA6IHRoaXMuZ2F0ZXNbMF0ubG93ZXJUYXJnZXQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5nbGlkZXJzLnNwbGljZShpLCAxKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZy54ICs9IChkeCAvIGRpc3QpICogc3RlcERpc3Q7XG4gICAgICAgIGcueSArPSAoZHkgLyBkaXN0KSAqIHN0ZXBEaXN0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUhhbmdhckFycml2YWwoZ2xpZGVyOiBBY3RpdmVHbGlkZXIsIGhhbmdhckluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBoYW5nYXIgPSB0aGlzLmhhbmdhcnNbaGFuZ2FySW5kZXhdO1xuICAgIGlmICghaGFuZ2FyKSByZXR1cm47XG5cbiAgICBpZiAoZ2xpZGVyLnNwZWMuY2F0ZWdvcnkgPT09IGhhbmdhci5jYXRlZ29yeSkge1xuICAgICAgLy8gQ29ycmVjdCBzb3J0IVxuICAgICAgZ2xpZGVyLm1vZGUgPSAnbGFuZGluZyc7XG4gICAgICBnbGlkZXIudGltZXIgPSAwO1xuICAgICAgaGFuZ2FyLmFjY2VwdEZsYXNoID0gMS4wO1xuXG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcbiAgICAgIGNvbnN0IHBvaW50cyA9IDEwMCAqIE1hdGgubWluKDUsIHRoaXMuc3RyZWFrKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgICAgdGhpcy5nbGlkZXJzU29ydGVkICs9IDE7XG4gICAgICB0aGlzLnRvdGFsU29ydGVkICs9IDE7XG5cbiAgICAgIGNvbnN0IG1ldGEgPSBDQVRFR09SWV9NRVRBW2dsaWRlci5zcGVjLmNhdGVnb3J5XTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3N0YW1wJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNCB9KTtcbiAgICAgIHRoaXMudWk/LnNob3dTdGFtcChgQ0xFQVJFRCBcdTIwMjIgJHttZXRhLnNob3J0TmFtZX1gLCBmYWxzZSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdDYWxsb3V0KGhhbmdhci5iYXlYIC0gMTgsIGhhbmdhci55IC0gMjYsIGArJHtwb2ludHN9IFNUQU1QRUQhYCwgJyMyQTlEOEYnKTtcblxuICAgICAgLy8gQ2hlY2sgd2F2ZSBjbGVhclxuICAgICAgaWYgKHRoaXMuZ2xpZGVyc1NvcnRlZCA+PSB0aGlzLndhdmVDb25maWcudGFyZ2V0Q291bnQpIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnd2F2ZV9jbGVhcic7XG4gICAgICAgIHRoaXMuYm9vc3RBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5jcm9zc3dpbmRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnd2F2ZV9jbGVhcicsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgICB0aGlzLnVpPy5zeW5jKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTWlzcm91dGVkIFx1MjAxNCBib3VuY2Ugb2ZmIGhhbmdhciBzaGllbGQgd2l0aCBlZHVjYXRpb25hbCBhdHRyaWJ1dGUgaGlnaGxpZ2h0IVxuICAgICAgZ2xpZGVyLm1vZGUgPSAnYm91bmNpbmcnO1xuICAgICAgZ2xpZGVyLnRpbWVyID0gMDtcbiAgICAgIGdsaWRlci5oaWdobGlnaHRFcnJvciA9IHRydWU7XG4gICAgICBnbGlkZXIudnggPSAtMTc1O1xuICAgICAgZ2xpZGVyLnZ5ID0gaGFuZ2FyLnkgPCBXT1JMRF9IIC8gMiA/IC05NSA6IDk1O1xuICAgICAgaGFuZ2FyLnNoaWVsZEZsYXNoID0gMS4wO1xuXG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgdGhpcy50b3RhbE1pc3Rha2VzICs9IDE7XG5cbiAgICAgIGNvbnN0IHJlYXNvbiA9IGdldE1pc21hdGNoUmVhc29uKGdsaWRlci5zcGVjLmNhdGVnb3J5LCBoYW5nYXIuY2F0ZWdvcnkpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnYm91bmNlJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA0NSk7XG4gICAgICB0aGlzLnVpPy5zaG93U3RhbXAoYEJPVU5DRUQgXHUyMDIyICR7Q0FURUdPUllfTUVUQVtnbGlkZXIuc3BlYy5jYXRlZ29yeV0uc2hvcnROYW1lfWAsIHRydWUpO1xuICAgICAgdGhpcy51aT8uc2hvd0ZlZWRiYWNrQmFubmVyKHJlYXNvbiwgMzYwMCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdDYWxsb3V0KGhhbmdhci5iYXlYIC0gMjQsIGhhbmdhci55IC0gMjQsICdTSElFTEQgQk9VTkNFIScsICcjRTg1RDRBJyk7XG5cbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmJvb3N0QWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuY3Jvc3N3aW5kQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2dhbWVvdmVyJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gICAgICAgIHRoaXMudWk/LnN5bmModGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ0NhbGxvdXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIGxhYmVsOiBzdHJpbmcsIGNvbG9ySGV4OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBjb2xvckhleCxcbiAgICAgICAgc3Ryb2tlOiAnI0Y1RUZFMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG4gICAgdGhpcy5jYWxsb3V0cy5wdXNoKHsgdGV4dDogdHh0LCB2eTogLTM2LCBsaWZlOiAwLCBtYXhMaWZlOiAxLjE1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlcmVkR2xpZGVyKHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgYmVzdElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSA3MjtcbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5nbGlkZXJzKSB7XG4gICAgICBpZiAoZy5tb2RlICE9PSAnYXBwcm9hY2hpbmcnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGcueCAtIHd4LCBnLnkgLSB3eSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdElkID0gZy5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5ob3ZlcmVkR2xpZGVySWQgPSBiZXN0SWQ7XG4gIH1cblxuICBwcml2YXRlIGdldEluc3BlY3RlZEdsaWRlcigpOiBBY3RpdmVHbGlkZXIgfCBudWxsIHtcbiAgICBpZiAodGhpcy5ob3ZlcmVkR2xpZGVySWQgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGhvdmVyZWQgPSB0aGlzLmdsaWRlcnMuZmluZCgoZykgPT4gZy5pZCA9PT0gdGhpcy5ob3ZlcmVkR2xpZGVySWQgJiYgZy5tb2RlID09PSAnYXBwcm9hY2hpbmcnKTtcbiAgICAgIGlmIChob3ZlcmVkKSByZXR1cm4gaG92ZXJlZDtcbiAgICB9XG4gICAgLy8gRGVmYXVsdCB0byB0aGUgZnJvbnRtb3N0IGFwcHJvYWNoaW5nIGdsaWRlciAobGFyZ2VzdCBYKVxuICAgIGxldCBmcm9udDogQWN0aXZlR2xpZGVyIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2xpZGVycykge1xuICAgICAgaWYgKGcubW9kZSAhPT0gJ2FwcHJvYWNoaW5nJykgY29udGludWU7XG4gICAgICBpZiAoIWZyb250IHx8IGcueCA+IGZyb250LngpIGZyb250ID0gZztcbiAgICB9XG4gICAgcmV0dXJuIGZyb250O1xuICB9XG5cbiAgLy8gLS0tIFJlbmRlcmluZyAtLS1cblxuICBwcml2YXRlIHJlbmRlckFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlclJ1bndheXMoKTtcbiAgICB0aGlzLnJlbmRlckhhbmdhcnMoKTtcbiAgICB0aGlzLnJlbmRlckdhdGVzKCk7XG4gICAgdGhpcy5yZW5kZXJHbGlkZXJzKCk7XG4gICAgdGhpcy5yZW5kZXJTY2FubmVyQW5kQ3Jvc3N3aW5kKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJ1bndheXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucnVud2F5R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIENvbGxlY3QgYWxsIHJ1bndheSBzZWdtZW50c1xuICAgIGNvbnN0IHNlZ21lbnRzOiBBcnJheTx7IGZyb206IFZlYzI7IHRvOiBWZWMyOyBhY3RpdmU6IGJvb2xlYW4gfT4gPSBbXTtcbiAgICBjb25zdCBhY3RpdmVTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIC8vIERldGVybWluZSBjdXJyZW50bHkgcm91dGVkIHBhdGggZnJvbSBHYXRlIDAgdG8gYWN0aXZlIGhhbmdhclxuICAgIGFjdGl2ZVNldC5hZGQoJ2FwcHJvYWNoJyk7XG4gICAgbGV0IGN1cnI6IHsgdHlwZTogJ2dhdGUnOyBpbmRleDogbnVtYmVyIH0gfCB7IHR5cGU6ICdoYW5nYXInOyBpbmRleDogbnVtYmVyIH0gPSB7XG4gICAgICB0eXBlOiAnZ2F0ZScsXG4gICAgICBpbmRleDogMCxcbiAgICB9O1xuICAgIGxldCBndWFyZCA9IDA7XG4gICAgd2hpbGUgKGN1cnIudHlwZSA9PT0gJ2dhdGUnICYmIGd1YXJkIDwgNikge1xuICAgICAgY29uc3QgZ2F0ZSA9IHRoaXMuZ2F0ZXNbY3Vyci5pbmRleF07XG4gICAgICBjb25zdCBuZXh0ID0gZ2F0ZS5zdGF0ZSA9PT0gMCA/IGdhdGUudXBwZXJUYXJnZXQgOiBnYXRlLmxvd2VyVGFyZ2V0O1xuICAgICAgYWN0aXZlU2V0LmFkZChgZyR7Z2F0ZS5pZH0tJHtnYXRlLnN0YXRlfWApO1xuICAgICAgY3VyciA9IG5leHQ7XG4gICAgICBndWFyZCsrO1xuICAgIH1cblxuICAgIHNlZ21lbnRzLnB1c2goeyBmcm9tOiBBUFBST0FDSF9TVEFSVCwgdG86IEdBVEVfMF9QT1MsIGFjdGl2ZTogdHJ1ZSB9KTtcbiAgICBmb3IgKGNvbnN0IGdhdGUgb2YgdGhpcy5nYXRlcykge1xuICAgICAgc2VnbWVudHMucHVzaCh7XG4gICAgICAgIGZyb206IHsgeDogZ2F0ZS54LCB5OiBnYXRlLnkgfSxcbiAgICAgICAgdG86IHRoaXMuZ2V0Tm9kZVBvcyhnYXRlLnVwcGVyVGFyZ2V0KSxcbiAgICAgICAgYWN0aXZlOiBhY3RpdmVTZXQuaGFzKGBnJHtnYXRlLmlkfS0wYCksXG4gICAgICB9KTtcbiAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICBmcm9tOiB7IHg6IGdhdGUueCwgeTogZ2F0ZS55IH0sXG4gICAgICAgIHRvOiB0aGlzLmdldE5vZGVQb3MoZ2F0ZS5sb3dlclRhcmdldCksXG4gICAgICAgIGFjdGl2ZTogYWN0aXZlU2V0LmhhcyhgZyR7Z2F0ZS5pZH0tMWApLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMS4gQ2hhcmNvYWwgb3V0ZXIgcnVud2F5IGJvcmRlclxuICAgIGZvciAoY29uc3Qgc2VnIG9mIHNlZ21lbnRzKSB7XG4gICAgICBnLmxpbmVTdHlsZSg1NCwgMHgxZjI5MzMsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHNlZy5mcm9tLngsIHNlZy5mcm9tLnkpO1xuICAgICAgZy5saW5lVG8oc2VnLnRvLngsIHNlZy50by55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDIuIFNreS1ibHVlIHJ1bndheSBhc3BoYWx0IHN1cmZhY2VcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiBzZWdtZW50cykge1xuICAgICAgZy5saW5lU3R5bGUoNDYsIHNlZy5hY3RpdmUgPyAweDVkYTllOSA6IDB4N2NiOWU4LCBzZWcuYWN0aXZlID8gMSA6IDAuNzIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHNlZy5mcm9tLngsIHNlZy5mcm9tLnkpO1xuICAgICAgZy5saW5lVG8oc2VnLnRvLngsIHNlZy50by55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDMuIENyZWFtIGNlbnRlcmxpbmUgZGFzaGVzICYgYW5pbWF0ZWQgZ29sZGVucm9kIGNoZXZyb25zIG9uIGFjdGl2ZSByb3V0ZVxuICAgIGZvciAoY29uc3Qgc2VnIG9mIHNlZ21lbnRzKSB7XG4gICAgICBjb25zdCBkeCA9IHNlZy50by54IC0gc2VnLmZyb20ueDtcbiAgICAgIGNvbnN0IGR5ID0gc2VnLnRvLnkgLSBzZWcuZnJvbS55O1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgdXggPSBkeCAvIGxlbjtcbiAgICAgIGNvbnN0IHV5ID0gZHkgLyBsZW47XG4gICAgICBjb25zdCBueCA9IC11eTtcbiAgICAgIGNvbnN0IG55ID0gdXg7XG5cbiAgICAgIC8vIERhc2hlZCBjcmVhbSBjZW50ZXJsaW5lXG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGY1ZWZlMCwgc2VnLmFjdGl2ZSA/IDAuOTIgOiAwLjQ1KTtcbiAgICAgIGZvciAobGV0IGQgPSAxNDsgZCA8IGxlbiAtIDE0OyBkICs9IDI2KSB7XG4gICAgICAgIGNvbnN0IHgxID0gc2VnLmZyb20ueCArIHV4ICogZDtcbiAgICAgICAgY29uc3QgeTEgPSBzZWcuZnJvbS55ICsgdXkgKiBkO1xuICAgICAgICBjb25zdCB4MiA9IHNlZy5mcm9tLnggKyB1eCAqIE1hdGgubWluKGxlbiAtIDEwLCBkICsgMTMpO1xuICAgICAgICBjb25zdCB5MiA9IHNlZy5mcm9tLnkgKyB1eSAqIE1hdGgubWluKGxlbiAtIDEwLCBkICsgMTMpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyh4MSwgeTEpO1xuICAgICAgICBnLmxpbmVUbyh4MiwgeTIpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQWN0aXZlIHBhdGggbW92aW5nIGNoZXZyb25zXG4gICAgICBpZiAoc2VnLmFjdGl2ZSkge1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjUsIDB4ZmZlMDgyLCAwLjk1KTtcbiAgICAgICAgZm9yIChsZXQgZCA9IHRoaXMuY2hldnJvblBoYXNlOyBkIDwgbGVuIC0gMTg7IGQgKz0gMzIpIHtcbiAgICAgICAgICBjb25zdCBjeCA9IHNlZy5mcm9tLnggKyB1eCAqIGQ7XG4gICAgICAgICAgY29uc3QgY3kgPSBzZWcuZnJvbS55ICsgdXkgKiBkO1xuICAgICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgICAgZy5tb3ZlVG8oY3ggLSB1eCAqIDggKyBueCAqIDksIGN5IC0gdXkgKiA4ICsgbnkgKiA5KTtcbiAgICAgICAgICBnLmxpbmVUbyhjeCArIHV4ICogNCwgY3kgKyB1eSAqIDQpO1xuICAgICAgICAgIGcubGluZVRvKGN4IC0gdXggKiA4IC0gbnggKiA5LCBjeSAtIHV5ICogOCAtIG55ICogOSk7XG4gICAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhhbmdhcnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuaGFuZ2FyR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGFjdGl2ZUhhbmdhcklkeCA9IHRoaXMuZ2V0Q3VycmVudEFjdGl2ZUhhbmdhckluZGV4KCk7XG5cbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5oYW5nYXJzKSB7XG4gICAgICBjb25zdCBtZXRhID0gQ0FURUdPUllfTUVUQVtoLmNhdGVnb3J5XTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBoLmluZGV4ID09PSBhY3RpdmVIYW5nYXJJZHg7XG5cbiAgICAgIC8vIENhdGVnb3J5IG5hbWVwbGF0ZSBwaWxsIG92ZXIgaGFuZ2FyIHJvb2ZcbiAgICAgIGNvbnN0IHBpbGxXID0gMTgwO1xuICAgICAgY29uc3QgcGlsbEggPSA0NjtcbiAgICAgIGNvbnN0IHB4ID0gaC54ICsgMzIgLSBwaWxsVyAvIDI7XG4gICAgICBjb25zdCBweSA9IGgueSAtIHBpbGxIIC8gMjtcblxuICAgICAgZy5maWxsU3R5bGUoMHhmNWVmZTAsIDAuOTYpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocHgsIHB5LCBwaWxsVywgcGlsbEgsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoaXNTZWxlY3RlZCA/IDMuNSA6IDIuNSwgaXNTZWxlY3RlZCA/IDB4ZTg1ZDRhIDogMHgxZjI5MzMsIDEpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChweCwgcHksIHBpbGxXLCBwaWxsSCwgOCk7XG5cbiAgICAgIC8vIExlZnQgY29sb3IgYWNjZW50IGJhciBpbnNpZGUgbmFtZXBsYXRlXG4gICAgICBnLmZpbGxTdHlsZShtZXRhLmNvbG9ySW50LCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHB4ICsgMywgcHkgKyAzLCAxMCwgcGlsbEggLSA2LCA0KTtcblxuICAgICAgLy8gRW5lcmd5IFNoaWVsZCBBcmMgYXQgaGFuZ2FyIGVudHJhbmNlXG4gICAgICBjb25zdCBzaGllbGRDb2xvciA9IGguc2hpZWxkRmxhc2ggPiAwID8gMHhlODVkNGEgOiBoLmFjY2VwdEZsYXNoID4gMCA/IDB4MmE5ZDhmIDogbWV0YS5jb2xvckludDtcbiAgICAgIGNvbnN0IHNoaWVsZEFscGhhID0gaC5zaGllbGRGbGFzaCA+IDAgPyAwLjk1IDogaC5hY2NlcHRGbGFzaCA+IDAgPyAwLjkgOiBpc1NlbGVjdGVkID8gMC44NSA6IDAuNDU7XG4gICAgICBjb25zdCBzaGllbGRXaWR0aCA9IGguc2hpZWxkRmxhc2ggPiAwID8gNyA6IGlzU2VsZWN0ZWQgPyA0LjUgOiAzO1xuXG4gICAgICBnLmxpbmVTdHlsZShzaGllbGRXaWR0aCwgc2hpZWxkQ29sb3IsIHNoaWVsZEFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhoLmJheVggKyAxOCwgaC55LCA0NCwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMTI4KSwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMjMyKSwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGlmIChoLnNoaWVsZEZsYXNoID4gMCkge1xuICAgICAgICBnLmxpbmVTdHlsZSgxMiAqIGguc2hpZWxkRmxhc2gsIDB4ZmY4YTdhLCBoLnNoaWVsZEZsYXNoICogMC40NSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKGguYmF5WCArIDE4LCBoLnksIDQ4ICsgKDEgLSBoLnNoaWVsZEZsYXNoKSAqIDE0LCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgxMjIpLCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgyMzgpLCBmYWxzZSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgICAgaWYgKGguYWNjZXB0Rmxhc2ggPiAwKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDEwICogaC5hY2NlcHRGbGFzaCwgMHg3MmVmZGQsIGguYWNjZXB0Rmxhc2ggKiAwLjUpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLmFyYyhoLmJheVggKyAxOCwgaC55LCA0OCArICgxIC0gaC5hY2NlcHRGbGFzaCkgKiAxNiwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMTIyKSwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMjM4KSwgZmFsc2UpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdhdGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBnYXRlIG9mIHRoaXMuZ2F0ZXMpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGdhdGUuc3RhdGUgPT09IDAgPyBnYXRlLnVwcGVyVGFyZ2V0IDogZ2F0ZS5sb3dlclRhcmdldDtcbiAgICAgIGNvbnN0IHRQb3MgPSB0aGlzLmdldE5vZGVQb3ModGFyZ2V0KTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMih0UG9zLnkgLSBnYXRlLnksIHRQb3MueCAtIGdhdGUueCk7XG5cbiAgICAgIC8vIE91dGVyIGNpcmN1bGFyIHR1cm50YWJsZSBwYWRcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjVlZmUwLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShnYXRlLngsIGdhdGUueSwgMjYpO1xuICAgICAgZy5saW5lU3R5bGUoMy41LCAweDFmMjkzMywgMSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShnYXRlLngsIGdhdGUueSwgMjYpO1xuXG4gICAgICAvLyBJbm5lciBhY2NlbnQgcmluZ1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHgyYTlkOGYsIDAuNyk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShnYXRlLngsIGdhdGUueSwgMTkpO1xuXG4gICAgICAvLyBEaXJlY3Rpb25hbCBzd2l0Y2ggcG9pbnRlciBhcnJvd1xuICAgICAgY29uc3QgdGlwWCA9IGdhdGUueCArIE1hdGguY29zKGFuZ2xlKSAqIDIwO1xuICAgICAgY29uc3QgdGlwWSA9IGdhdGUueSArIE1hdGguc2luKGFuZ2xlKSAqIDIwO1xuICAgICAgY29uc3QgbGVmdFggPSBnYXRlLnggKyBNYXRoLmNvcyhhbmdsZSArIDIuMzUpICogMTM7XG4gICAgICBjb25zdCBsZWZ0WSA9IGdhdGUueSArIE1hdGguc2luKGFuZ2xlICsgMi4zNSkgKiAxMztcbiAgICAgIGNvbnN0IHJpZ2h0WCA9IGdhdGUueCArIE1hdGguY29zKGFuZ2xlIC0gMi4zNSkgKiAxMztcbiAgICAgIGNvbnN0IHJpZ2h0WSA9IGdhdGUueSArIE1hdGguc2luKGFuZ2xlIC0gMi4zNSkgKiAxMztcblxuICAgICAgZy5maWxsU3R5bGUoMHhlODVkNGEsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHRpcFgsIHRpcFkpO1xuICAgICAgZy5saW5lVG8obGVmdFgsIGxlZnRZKTtcbiAgICAgIGcubGluZVRvKHJpZ2h0WCwgcmlnaHRZKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDFmMjkzMywgMSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQ2VudGVyIHJpdmV0XG4gICAgICBnLmZpbGxTdHlsZSgweDFmMjkzMywgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoZ2F0ZS54LCBnYXRlLnksIDQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2xpZGVycygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nbGlkZXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBnbGlkZXIgb2YgdGhpcy5nbGlkZXJzKSB7XG4gICAgICBjb25zdCBtZXRhID0gQ0FURUdPUllfTUVUQVtnbGlkZXIuc3BlYy5jYXRlZ29yeV07XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhnbGlkZXIudmlzdWFsQW5nbGVSYWQpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oZ2xpZGVyLnZpc3VhbEFuZ2xlUmFkKTtcbiAgICAgIGNvbnN0IHNjID0gZ2xpZGVyLnNjYWxlO1xuXG4gICAgICBjb25zdCB0b1dvcmxkID0gKHB0OiBWZWMyLCBveCA9IDAsIG95ID0gMCk6IFZlYzIgPT4gKHtcbiAgICAgICAgeDogZ2xpZGVyLnggKyAocHQueCAqIGNvcyAtIHB0LnkgKiBzaW4pICogc2MgKyBveCxcbiAgICAgICAgeTogZ2xpZGVyLnkgKyAocHQueCAqIHNpbiArIHB0LnkgKiBjb3MpICogc2MgKyBveSxcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCB3b3JsZFZlcnRzID0gZ2xpZGVyLnNwZWMudmVydGljZXMubWFwKCh2KSA9PiB0b1dvcmxkKHYpKTtcbiAgICAgIGNvbnN0IHNoYWRvd1ZlcnRzID0gZ2xpZGVyLnNwZWMudmVydGljZXMubWFwKCh2KSA9PiB0b1dvcmxkKHYsIDUsIDcpKTtcblxuICAgICAgLy8gMS4gU29mdCB0YXJtYWMgZHJvcCBzaGFkb3dcbiAgICAgIGcuZmlsbFN0eWxlKDB4MWYyOTMzLCAwLjIyICogZ2xpZGVyLmFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBzaGFkb3dWZXJ0cy5mb3JFYWNoKCh2LCBpZHgpID0+IChpZHggPT09IDAgPyBnLm1vdmVUbyh2LngsIHYueSkgOiBnLmxpbmVUbyh2LngsIHYueSkpKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIDIuIEV4YWN0IGdlb21ldHJpYyB3aW5nIHBvbHlnb24gZmlsbFxuICAgICAgY29uc3Qgd2luZ0ZpbGwgPSBnbGlkZXIuaGlnaGxpZ2h0RXJyb3IgPyAweGU4NWQ0YSA6IDB4ZjVlZmUwO1xuICAgICAgZy5maWxsU3R5bGUod2luZ0ZpbGwsIGdsaWRlci5hbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgd29ybGRWZXJ0cy5mb3JFYWNoKCh2LCBpZHgpID0+IChpZHggPT09IDAgPyBnLm1vdmVUbyh2LngsIHYueSkgOiBnLmxpbmVUbyh2LngsIHYueSkpKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIDMuIFN1YnRsZSBtaWQtY2VudHVyeSBhY2NlbnQgc3RyaXBlIGFjcm9zcyB3aW5nIGNlbnRlclxuICAgICAgY29uc3Qgbm9zZSA9IHRvV29ybGQoeyB4OiAyNCwgeTogMCB9KTtcbiAgICAgIGNvbnN0IHRhaWwgPSB0b1dvcmxkKHsgeDogLTI0LCB5OiAwIH0pO1xuICAgICAgZy5saW5lU3R5bGUoNiAqIHNjLCBtZXRhLmNvbG9ySW50LCAwLjM1ICogZ2xpZGVyLmFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh0YWlsLngsIHRhaWwueSk7XG4gICAgICBnLmxpbmVUbyhub3NlLngsIG5vc2UueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gNC4gQ3Jpc3AgY2hhcmNvYWwgcG9seWdvbiB3aW5nIG91dGxpbmVcbiAgICAgIGcubGluZVN0eWxlKDMuMiAqIHNjLCAweDFmMjkzMywgZ2xpZGVyLmFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICB3b3JsZFZlcnRzLmZvckVhY2goKHYsIGlkeCkgPT4gKGlkeCA9PT0gMCA/IGcubW92ZVRvKHYueCwgdi55KSA6IGcubGluZVRvKHYueCwgdi55KSkpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyA1LiBTbGVlayBtaWQtY2VudHVyeSBmdXNlbGFnZSAmIGNvY2twaXQgY2Fub3B5XG4gICAgICBjb25zdCBmdXNlTm9zZSA9IHRvV29ybGQoeyB4OiAxOCwgeTogMCB9KTtcbiAgICAgIGNvbnN0IGZ1c2VUYWlsID0gdG9Xb3JsZCh7IHg6IC0yMCwgeTogMCB9KTtcbiAgICAgIGcubGluZVN0eWxlKDUgKiBzYywgMHgxZjI5MzMsIGdsaWRlci5hbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oZnVzZVRhaWwueCwgZnVzZVRhaWwueSk7XG4gICAgICBnLmxpbmVUbyhmdXNlTm9zZS54LCBmdXNlTm9zZS55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBjb25zdCBjb2NrcGl0ID0gdG9Xb3JsZCh7IHg6IDQsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweDVkYTllOSwgZ2xpZGVyLmFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShjb2NrcGl0LngsIGNvY2twaXQueSwgNS41ICogc2MpO1xuICAgICAgZy5saW5lU3R5bGUoMS44ICogc2MsIDB4MWYyOTMzLCBnbGlkZXIuYWxwaGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY29ja3BpdC54LCBjb2NrcGl0LnksIDUuNSAqIHNjKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjYW5uZXJBbmRDcm9zc3dpbmQoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2Nhbm5lckdmeDtcbiAgICBjb25zdCBmeCA9IHRoaXMuZnhHZng7XG4gICAgcy5jbGVhcigpO1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICAvLyBDb250cm9sIHRvd2VyIHJhZGFyIHN3ZWVwIGxpbmVcbiAgICBjb25zdCB0eCA9IHRoaXMudG93ZXJTcHJpdGUueDtcbiAgICBjb25zdCB0eSA9IHRoaXMudG93ZXJTcHJpdGUueTtcbiAgICBzLmxpbmVTdHlsZSgyLjUsIDB4MmE5ZDhmLCAwLjQ1KTtcbiAgICBzLmJlZ2luUGF0aCgpO1xuICAgIHMubW92ZVRvKHR4LCB0eSk7XG4gICAgcy5saW5lVG8odHggKyBNYXRoLmNvcyh0aGlzLnJhZGFyQW5nbGUpICogNTYsIHR5ICsgTWF0aC5zaW4odGhpcy5yYWRhckFuZ2xlKSAqIDU2KTtcbiAgICBzLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFNjYW5uZXIgQm9vc3Qgc2xvdy1tbyB0aW50IHJpbmcgYXJvdW5kIHRvd2VyXG4gICAgaWYgKHRoaXMuYm9vc3RBY3RpdmUpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZSg0LCAweDVkYTllOSwgMC4zNSk7XG4gICAgICBmeC5zdHJva2VSZWN0KDQsIDQsIFdPUkxEX1cgLSA4LCBXT1JMRF9IIC0gOCk7XG4gICAgfVxuXG4gICAgLy8gTGl2ZSBQYXJhbGxlbC1MaW5lIFNjYW5uZXIgJiBSaWdodC1BbmdsZSBTcXVhcmUgb24gaW5zcGVjdGVkIGdsaWRlclxuICAgIGNvbnN0IGluc3BlY3RlZCA9IHRoaXMuZ2V0SW5zcGVjdGVkR2xpZGVyKCk7XG4gICAgaWYgKGluc3BlY3RlZCAmJiAodGhpcy5wYXJhbGxlbFNjYW5PbiB8fCB0aGlzLnJpZ2h0U3F1YXJlT24pKSB7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhpbnNwZWN0ZWQudmlzdWFsQW5nbGVSYWQpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oaW5zcGVjdGVkLnZpc3VhbEFuZ2xlUmFkKTtcbiAgICAgIGNvbnN0IHNjID0gaW5zcGVjdGVkLnNjYWxlO1xuICAgICAgY29uc3QgdG9XID0gKHB0OiBWZWMyKTogVmVjMiA9PiAoe1xuICAgICAgICB4OiBpbnNwZWN0ZWQueCArIChwdC54ICogY29zIC0gcHQueSAqIHNpbikgKiBzYyxcbiAgICAgICAgeTogaW5zcGVjdGVkLnkgKyAocHQueCAqIHNpbiArIHB0LnkgKiBjb3MpICogc2MsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHZlcnRzID0gaW5zcGVjdGVkLnNwZWMudmVydGljZXMubWFwKHRvVyk7XG4gICAgICBjb25zdCBuID0gdmVydHMubGVuZ3RoO1xuXG4gICAgICAvLyBUcmFuc2x1Y2VudCBzY2FubmVyIGJlYW0gZnJvbSBDb250cm9sIFRvd2VyIHRvIGluc3BlY3RlZCBnbGlkZXJcbiAgICAgIGNvbnN0IGR4ID0gaW5zcGVjdGVkLnggLSB0eDtcbiAgICAgIGNvbnN0IGR5ID0gaW5zcGVjdGVkLnkgLSB0eTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIGNvbnN0IG54ID0gLWR5IC8gZGlzdDtcbiAgICAgIGNvbnN0IG55ID0gZHggLyBkaXN0O1xuICAgICAgcy5maWxsU3R5bGUodGhpcy5ib29zdEFjdGl2ZSA/IDB4ZTliNDRjIDogMHg1ZGE5ZTksIDAuMTQpO1xuICAgICAgcy5iZWdpblBhdGgoKTtcbiAgICAgIHMubW92ZVRvKHR4LCB0eSk7XG4gICAgICBzLmxpbmVUbyhpbnNwZWN0ZWQueCArIG54ICogNDIsIGluc3BlY3RlZC55ICsgbnkgKiA0Mik7XG4gICAgICBzLmxpbmVUbyhpbnNwZWN0ZWQueCAtIG54ICogNDIsIGluc3BlY3RlZC55IC0gbnkgKiA0Mik7XG4gICAgICBzLmNsb3NlUGF0aCgpO1xuICAgICAgcy5maWxsUGF0aCgpO1xuXG4gICAgICAvLyBJbnNwZWN0aW9uIHJldGljbGUgcmluZyBhcm91bmQgZ2xpZGVyXG4gICAgICBzLmxpbmVTdHlsZSgyLCB0aGlzLmJvb3N0QWN0aXZlID8gMHhlOWI0NGMgOiAweDJhOWQ4ZiwgMC43Mik7XG4gICAgICBzLnN0cm9rZUNpcmNsZShpbnNwZWN0ZWQueCwgaW5zcGVjdGVkLnksIDQ5KTtcblxuICAgICAgLy8gQSkgTGl2ZSBQYXJhbGxlbC1MaW5lIFNjYW5uZXJcbiAgICAgIGlmICh0aGlzLnBhcmFsbGVsU2Nhbk9uKSB7XG4gICAgICAgIGNvbnN0IHBhaXJDb2xvcnMgPSBbMHgwMGI0ZDgsIDB4ZTg1ZDRhXTtcbiAgICAgICAgaW5zcGVjdGVkLnNwZWMucGFyYWxsZWxQYWlycy5mb3JFYWNoKChwYWlyLCBwSWR4KSA9PiB7XG4gICAgICAgICAgY29uc3QgY29sb3IgPSBwYWlyQ29sb3JzW3BJZHggJSBwYWlyQ29sb3JzLmxlbmd0aF07XG4gICAgICAgICAgZm9yIChjb25zdCBlZGdlSWR4IG9mIHBhaXIpIHtcbiAgICAgICAgICAgIGNvbnN0IGEgPSB2ZXJ0c1tlZGdlSWR4XTtcbiAgICAgICAgICAgIGNvbnN0IGIgPSB2ZXJ0c1soZWRnZUlkeCArIDEpICUgbl07XG4gICAgICAgICAgICAvLyBIaWdobGlnaHQgcGFyYWxsZWwgZWRnZVxuICAgICAgICAgICAgcy5saW5lU3R5bGUoNSwgY29sb3IsIDAuOTUpO1xuICAgICAgICAgICAgcy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIHMubW92ZVRvKGEueCwgYS55KTtcbiAgICAgICAgICAgIHMubGluZVRvKGIueCwgYi55KTtcbiAgICAgICAgICAgIHMuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgICAgICAvLyBEcmF3IG1hdGNoaW5nIHBhcmFsbGVsIGFycm93IGNoZXZyb25zICg+IGZvciBwYWlyIDAsID4+IGZvciBwYWlyIDEpXG4gICAgICAgICAgICBjb25zdCBleCA9IGIueCAtIGEueDtcbiAgICAgICAgICAgIGNvbnN0IGV5ID0gYi55IC0gYS55O1xuICAgICAgICAgICAgY29uc3QgZWxlbiA9IE1hdGguaHlwb3QoZXgsIGV5KSB8fCAxO1xuICAgICAgICAgICAgbGV0IHV4ID0gZXggLyBlbGVuO1xuICAgICAgICAgICAgbGV0IHV5ID0gZXkgLyBlbGVuO1xuICAgICAgICAgICAgLy8gQ2Fub25pY2FsIGRpcmVjdGlvbiBzbyBib3RoIHBhcmFsbGVsIGVkZ2VzIHBvaW50IHRoZSBzYW1lIHdheVxuICAgICAgICAgICAgaWYgKHV4IDwgLTAuMDEgfHwgKE1hdGguYWJzKHV4KSA8PSAwLjAxICYmIHV5IDwgMCkpIHtcbiAgICAgICAgICAgICAgdXggPSAtdXg7XG4gICAgICAgICAgICAgIHV5ID0gLXV5O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29uc3QgZW54ID0gLXV5O1xuICAgICAgICAgICAgY29uc3QgZW55ID0gdXg7XG4gICAgICAgICAgICBjb25zdCBteCA9IChhLnggKyBiLngpICogMC41O1xuICAgICAgICAgICAgY29uc3QgbXkgPSAoYS55ICsgYi55KSAqIDAuNTtcblxuICAgICAgICAgICAgY29uc3Qgb2Zmc2V0cyA9IHBJZHggPT09IDAgPyBbMF0gOiBbLTQsIDRdO1xuICAgICAgICAgICAgcy5saW5lU3R5bGUoMi41LCAweDFmMjkzMywgMSk7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IG9mZiBvZiBvZmZzZXRzKSB7XG4gICAgICAgICAgICAgIGNvbnN0IGN4ID0gbXggKyB1eCAqIG9mZjtcbiAgICAgICAgICAgICAgY29uc3QgY3kgPSBteSArIHV5ICogb2ZmO1xuICAgICAgICAgICAgICBzLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgICBzLm1vdmVUbyhjeCAtIHV4ICogNSArIGVueCAqIDYsIGN5IC0gdXkgKiA1ICsgZW55ICogNik7XG4gICAgICAgICAgICAgIHMubGluZVRvKGN4ICsgdXggKiA0LCBjeSArIHV5ICogNCk7XG4gICAgICAgICAgICAgIHMubGluZVRvKGN4IC0gdXggKiA1IC0gZW54ICogNiwgY3kgLSB1eSAqIDUgLSBlbnkgKiA2KTtcbiAgICAgICAgICAgICAgcy5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICAvLyBJZiBhbGwgNCBzaWRlcyBhcmUgZXF1YWwgKFJob21idXMpLCBkcmF3IGNyaXNwIGVxdWFsLXNpZGUgdGljayBtYXJrcyBzbyBpdCBzdGFuZHMgb3V0IGZyb20gUGFyYWxsZWxvZ3JhbSFcbiAgICAgICAgaWYgKGluc3BlY3RlZC5zcGVjLmVxdWFsU2lkZUdyb3Vwcy5zb21lKChncnApID0+IGdycC5sZW5ndGggPT09IDQpKSB7XG4gICAgICAgICAgcy5saW5lU3R5bGUoMi41LCAweDliNWRlNSwgMSk7XG4gICAgICAgICAgZm9yIChsZXQgZSA9IDA7IGUgPCBuOyBlKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGEgPSB2ZXJ0c1tlXTtcbiAgICAgICAgICAgIGNvbnN0IGIgPSB2ZXJ0c1soZSArIDEpICUgbl07XG4gICAgICAgICAgICBjb25zdCBleCA9IGIueCAtIGEueDtcbiAgICAgICAgICAgIGNvbnN0IGV5ID0gYi55IC0gYS55O1xuICAgICAgICAgICAgY29uc3QgZWxlbiA9IE1hdGguaHlwb3QoZXgsIGV5KSB8fCAxO1xuICAgICAgICAgICAgY29uc3QgZW54ID0gLWV5IC8gZWxlbjtcbiAgICAgICAgICAgIGNvbnN0IGVueSA9IGV4IC8gZWxlbjtcbiAgICAgICAgICAgIGNvbnN0IG14ID0gYS54ICsgZXggKiAwLjMyO1xuICAgICAgICAgICAgY29uc3QgbXkgPSBhLnkgKyBleSAqIDAuMzI7XG4gICAgICAgICAgICBzLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgcy5tb3ZlVG8obXggLSBlbnggKiA2LCBteSAtIGVueSAqIDYpO1xuICAgICAgICAgICAgcy5saW5lVG8obXggKyBlbnggKiA2LCBteSArIGVueSAqIDYpO1xuICAgICAgICAgICAgcy5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEIpIExpdmUgUmlnaHQtQW5nbGUgU3F1YXJlICYgQW5nbGUgQXJjc1xuICAgICAgaWYgKHRoaXMucmlnaHRTcXVhcmVPbikge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgICAgIGNvbnN0IHByZXYgPSB2ZXJ0c1soaSAtIDEgKyBuKSAlIG5dO1xuICAgICAgICAgIGNvbnN0IGN1cnIgPSB2ZXJ0c1tpXTtcbiAgICAgICAgICBjb25zdCBuZXh0ID0gdmVydHNbKGkgKyAxKSAlIG5dO1xuICAgICAgICAgIGNvbnN0IGF4ID0gcHJldi54IC0gY3Vyci54O1xuICAgICAgICAgIGNvbnN0IGF5ID0gcHJldi55IC0gY3Vyci55O1xuICAgICAgICAgIGNvbnN0IGJ4ID0gbmV4dC54IC0gY3Vyci54O1xuICAgICAgICAgIGNvbnN0IGJ5ID0gbmV4dC55IC0gY3Vyci55O1xuICAgICAgICAgIGNvbnN0IG1hZ0EgPSBNYXRoLmh5cG90KGF4LCBheSkgfHwgMTtcbiAgICAgICAgICBjb25zdCBtYWdCID0gTWF0aC5oeXBvdChieCwgYnkpIHx8IDE7XG4gICAgICAgICAgY29uc3QgdWF4ID0gYXggLyBtYWdBO1xuICAgICAgICAgIGNvbnN0IHVheSA9IGF5IC8gbWFnQTtcbiAgICAgICAgICBjb25zdCB1YnggPSBieCAvIG1hZ0I7XG4gICAgICAgICAgY29uc3QgdWJ5ID0gYnkgLyBtYWdCO1xuXG4gICAgICAgICAgY29uc3QgZGVnID0gaW5zcGVjdGVkLnNwZWMuYW5nbGVzRGVnW2ldO1xuICAgICAgICAgIGlmIChNYXRoLmFicyhkZWcgLSA5MCkgPD0gMS4yKSB7XG4gICAgICAgICAgICAvLyBDcmlzcCBnb2xkZW5yb2QgOTBcdTAwQjAgUmlnaHQtQW5nbGUgU3F1YXJlIVxuICAgICAgICAgICAgY29uc3Qgc3ogPSAxMjtcbiAgICAgICAgICAgIGNvbnN0IHAxID0geyB4OiBjdXJyLnggKyB1YXggKiBzeiwgeTogY3Vyci55ICsgdWF5ICogc3ogfTtcbiAgICAgICAgICAgIGNvbnN0IHAyID0geyB4OiBjdXJyLnggKyAodWF4ICsgdWJ4KSAqIHN6LCB5OiBjdXJyLnkgKyAodWF5ICsgdWJ5KSAqIHN6IH07XG4gICAgICAgICAgICBjb25zdCBwMyA9IHsgeDogY3Vyci54ICsgdWJ4ICogc3osIHk6IGN1cnIueSArIHVieSAqIHN6IH07XG4gICAgICAgICAgICBzLmZpbGxTdHlsZSgweGU5YjQ0YywgMC41NSk7XG4gICAgICAgICAgICBzLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgcy5tb3ZlVG8oY3Vyci54LCBjdXJyLnkpO1xuICAgICAgICAgICAgcy5saW5lVG8ocDEueCwgcDEueSk7XG4gICAgICAgICAgICBzLmxpbmVUbyhwMi54LCBwMi55KTtcbiAgICAgICAgICAgIHMubGluZVRvKHAzLngsIHAzLnkpO1xuICAgICAgICAgICAgcy5jbG9zZVBhdGgoKTtcbiAgICAgICAgICAgIHMuZmlsbFBhdGgoKTtcblxuICAgICAgICAgICAgcy5saW5lU3R5bGUoMi41LCAweDFmMjkzMywgMSk7XG4gICAgICAgICAgICBzLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgcy5tb3ZlVG8ocDEueCwgcDEueSk7XG4gICAgICAgICAgICBzLmxpbmVUbyhwMi54LCBwMi55KTtcbiAgICAgICAgICAgIHMubGluZVRvKHAzLngsIHAzLnkpO1xuICAgICAgICAgICAgcy5zdHJva2VQYXRoKCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChkZWcgPiA5Nikge1xuICAgICAgICAgICAgLy8gT2J0dXNlIGFuZ2xlIGhpZ2hsaWdodCAoPjkwXHUwMEIwKSBpbiBjb3JhbFxuICAgICAgICAgICAgY29uc3QgciA9IDEzO1xuICAgICAgICAgICAgY29uc3QgYTEgPSBNYXRoLmF0YW4yKHVheSwgdWF4KTtcbiAgICAgICAgICAgIGNvbnN0IGEyID0gTWF0aC5hdGFuMih1YnksIHVieCk7XG4gICAgICAgICAgICBsZXQgZGlmZiA9IFBoYXNlci5NYXRoLkFuZ2xlLldyYXAoYTIgLSBhMSk7XG4gICAgICAgICAgICBzLmxpbmVTdHlsZSgzLCAweGU4NWQ0YSwgMC45NSk7XG4gICAgICAgICAgICBzLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgcy5hcmMoY3Vyci54LCBjdXJyLnksIHIsIGExLCBhMSArIGRpZmYsIGRpZmYgPCAwKTtcbiAgICAgICAgICAgIHMuc3Ryb2tlUGF0aCgpO1xuICAgICAgICAgIH0gZWxzZSBpZiAobiA9PT0gMykge1xuICAgICAgICAgICAgLy8gQWN1dGUgYW5nbGUgYXJjIG9uIHRyaWFuZ2xlcyBpbiB0ZWFsXG4gICAgICAgICAgICBjb25zdCByID0gMTE7XG4gICAgICAgICAgICBjb25zdCBhMSA9IE1hdGguYXRhbjIodWF5LCB1YXgpO1xuICAgICAgICAgICAgY29uc3QgYTIgPSBNYXRoLmF0YW4yKHVieSwgdWJ4KTtcbiAgICAgICAgICAgIGxldCBkaWZmID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcChhMiAtIGExKTtcbiAgICAgICAgICAgIHMubGluZVN0eWxlKDIuNSwgMHgyYTlkOGYsIDAuODUpO1xuICAgICAgICAgICAgcy5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIHMuYXJjKGN1cnIueCwgY3Vyci55LCByLCBhMSwgYTEgKyBkaWZmLCBkaWZmIDwgMCk7XG4gICAgICAgICAgICBzLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcm9zc3dpbmQgdmlzdWFsIHdpbmQgc3RyZWFrcyBzd2VlcGluZyBhY3Jvc3MgYWlyZmllbGRcbiAgICBpZiAodGhpcy5jcm9zc3dpbmRBY3RpdmUpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZSgyLjUsIDB4ZjVlZmUwLCAwLjU1KTtcbiAgICAgIGNvbnN0IGRpciA9IHRoaXMuY3Jvc3N3aW5kQW5nbGVEZWcgPj0gMCA/IDEgOiAtMTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHlCYXNlID0gMTEwICsgaSAqIDc0O1xuICAgICAgICBjb25zdCB4U3RhcnQgPSAoKHRoaXMud2luZFN0cmVha1BoYXNlICsgaSAqIDE5MCkgJSAoV09STERfVyArIDI0MCkpIC0gMTIwO1xuICAgICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgZngubW92ZVRvKHhTdGFydCwgeUJhc2UpO1xuICAgICAgICBmeC5saW5lVG8oeFN0YXJ0ICsgMTE1LCB5QmFzZSArIGRpciAqIDI0KTtcbiAgICAgICAgZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGluc3BlY3RlZCA9IHRoaXMuZ2V0SW5zcGVjdGVkR2xpZGVyKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiB0aGlzLm1heExpdmVzLFxuICAgICAgd2F2ZTogdGhpcy53YXZlTnVtYmVyLFxuICAgICAgZ2xpZGVyc1NvcnRlZDogdGhpcy5nbGlkZXJzU29ydGVkLFxuICAgICAgd2F2ZVRhcmdldDogdGhpcy53YXZlQ29uZmlnLnRhcmdldENvdW50LFxuICAgICAgdG90YWxTb3J0ZWQ6IHRoaXMudG90YWxTb3J0ZWQsXG4gICAgICB0b3RhbE1pc3Rha2VzOiB0aGlzLnRvdGFsTWlzdGFrZXMsXG4gICAgICBib29zdDogdGhpcy5ib29zdCxcbiAgICAgIGJvb3N0QWN0aXZlOiB0aGlzLmJvb3N0QWN0aXZlLFxuICAgICAgcGFyYWxsZWxTY2FuT246IHRoaXMucGFyYWxsZWxTY2FuT24sXG4gICAgICByaWdodFNxdWFyZU9uOiB0aGlzLnJpZ2h0U3F1YXJlT24sXG4gICAgICBjcm9zc3dpbmRBY3RpdmU6IHRoaXMuY3Jvc3N3aW5kQWN0aXZlLFxuICAgICAgY3Jvc3N3aW5kQW5nbGVEZWc6IHRoaXMuY3Jvc3N3aW5kQW5nbGVEZWcsXG4gICAgICBnYXRlczogdGhpcy5nYXRlcy5tYXAoKGcpID0+IGcuc3RhdGUpLFxuICAgICAgaGFuZ2FyczogdGhpcy5oYW5nYXJzLm1hcCgoaCkgPT4gaC5jYXRlZ29yeSksXG4gICAgICBhY3RpdmVHbGlkZXJzOiB0aGlzLmdsaWRlcnMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IHRoaXMudG93ZXJTcHJpdGUgPyB0aGlzLnRvd2VyU3ByaXRlLnggOiAyNTUsXG4gICAgICAgIHk6IHRoaXMudG93ZXJTcHJpdGUgPyB0aGlzLnRvd2VyU3ByaXRlLnkgOiAxODIsXG4gICAgICAgIGluc3BlY3RlZENhdGVnb3J5OiBpbnNwZWN0ZWQgPyBpbnNwZWN0ZWQuc3BlYy5jYXRlZ29yeSA6IG51bGwsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDYXRlZ29yeU1ldGEsIEdlb21ldHJ5U3BlYywgUG9seWdvbkNhdGVnb3J5LCBWZWMyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDQVRFR09SWV9NRVRBOiBSZWNvcmQ8UG9seWdvbkNhdGVnb3J5LCBDYXRlZ29yeU1ldGE+ID0ge1xuICBhY3V0ZV90cmlhbmdsZToge1xuICAgIGlkOiAnYWN1dGVfdHJpYW5nbGUnLFxuICAgIG5hbWU6ICdBY3V0ZSBUcmlhbmdsZScsXG4gICAgc2hvcnROYW1lOiAnQUNVVEUgXHUyNUIzJyxcbiAgICBmYW1pbHk6ICd0cmlhbmdsZScsXG4gICAgY29sb3JIZXg6ICcjMkE5RDhGJyxcbiAgICBjb2xvckludDogMHgyYTlkOGYsXG4gICAgc3VtbWFyeTogJ0FsbCAzIGFuZ2xlcyA8IDkwXHUwMEIwJyxcbiAgfSxcbiAgcmlnaHRfdHJpYW5nbGU6IHtcbiAgICBpZDogJ3JpZ2h0X3RyaWFuZ2xlJyxcbiAgICBuYW1lOiAnUmlnaHQgVHJpYW5nbGUnLFxuICAgIHNob3J0TmFtZTogJ1JJR0hUIFx1MjVCMycsXG4gICAgZmFtaWx5OiAndHJpYW5nbGUnLFxuICAgIGNvbG9ySGV4OiAnI0U5QjQ0QycsXG4gICAgY29sb3JJbnQ6IDB4ZTliNDRjLFxuICAgIHN1bW1hcnk6ICcxIHJpZ2h0ICg5MFx1MDBCMCkgYW5nbGUnLFxuICB9LFxuICBvYnR1c2VfdHJpYW5nbGU6IHtcbiAgICBpZDogJ29idHVzZV90cmlhbmdsZScsXG4gICAgbmFtZTogJ09idHVzZSBUcmlhbmdsZScsXG4gICAgc2hvcnROYW1lOiAnT0JUVVNFIFx1MjVCMycsXG4gICAgZmFtaWx5OiAndHJpYW5nbGUnLFxuICAgIGNvbG9ySGV4OiAnI0U4NUQ0QScsXG4gICAgY29sb3JJbnQ6IDB4ZTg1ZDRhLFxuICAgIHN1bW1hcnk6ICcxIG9idHVzZSAoPjkwXHUwMEIwKSBhbmdsZScsXG4gIH0sXG4gIHRyYXBlem9pZDoge1xuICAgIGlkOiAndHJhcGV6b2lkJyxcbiAgICBuYW1lOiAnVHJhcGV6b2lkJyxcbiAgICBzaG9ydE5hbWU6ICdUUkFQRVpPSUQnLFxuICAgIGZhbWlseTogJ3F1YWRyaWxhdGVyYWwnLFxuICAgIGNvbG9ySGV4OiAnI0Q5N0I0OCcsXG4gICAgY29sb3JJbnQ6IDB4ZDk3YjQ4LFxuICAgIHN1bW1hcnk6ICcxIHBhaXIgcGFyYWxsZWwgc2lkZXMnLFxuICB9LFxuICBwYXJhbGxlbG9ncmFtOiB7XG4gICAgaWQ6ICdwYXJhbGxlbG9ncmFtJyxcbiAgICBuYW1lOiAnUGFyYWxsZWxvZ3JhbScsXG4gICAgc2hvcnROYW1lOiAnUEFSQUxMRUxPR1JBTScsXG4gICAgZmFtaWx5OiAncXVhZHJpbGF0ZXJhbCcsXG4gICAgY29sb3JIZXg6ICcjNEU4OUFFJyxcbiAgICBjb2xvckludDogMHg0ZTg5YWUsXG4gICAgc3VtbWFyeTogJzIgcGFyYWxsZWwgcGFpcnMsIG5vIDkwXHUwMEIwJyxcbiAgfSxcbiAgcmhvbWJ1czoge1xuICAgIGlkOiAncmhvbWJ1cycsXG4gICAgbmFtZTogJ1Job21idXMnLFxuICAgIHNob3J0TmFtZTogJ1JIT01CVVMnLFxuICAgIGZhbWlseTogJ3F1YWRyaWxhdGVyYWwnLFxuICAgIGNvbG9ySGV4OiAnIzlCNURFNScsXG4gICAgY29sb3JJbnQ6IDB4OWI1ZGU1LFxuICAgIHN1bW1hcnk6ICc0IGVxdWFsIHNpZGVzLCBubyA5MFx1MDBCMCcsXG4gIH0sXG4gIHJlY3RhbmdsZToge1xuICAgIGlkOiAncmVjdGFuZ2xlJyxcbiAgICBuYW1lOiAnUmVjdGFuZ2xlJyxcbiAgICBzaG9ydE5hbWU6ICdSRUNUQU5HTEUnLFxuICAgIGZhbWlseTogJ3F1YWRyaWxhdGVyYWwnLFxuICAgIGNvbG9ySGV4OiAnIzJEN0REMicsXG4gICAgY29sb3JJbnQ6IDB4MmQ3ZGQyLFxuICAgIHN1bW1hcnk6ICc0IHJpZ2h0ICg5MFx1MDBCMCkgYW5nbGVzJyxcbiAgfSxcbn07XG5cbmZ1bmN0aW9uIGNlbnRlclZlcnRpY2VzKHZlcnRzOiBWZWMyW10pOiBWZWMyW10ge1xuICBsZXQgbWluWCA9IEluZmluaXR5O1xuICBsZXQgbWF4WCA9IC1JbmZpbml0eTtcbiAgbGV0IG1pblkgPSBJbmZpbml0eTtcbiAgbGV0IG1heFkgPSAtSW5maW5pdHk7XG4gIGZvciAoY29uc3QgdiBvZiB2ZXJ0cykge1xuICAgIGlmICh2LnggPCBtaW5YKSBtaW5YID0gdi54O1xuICAgIGlmICh2LnggPiBtYXhYKSBtYXhYID0gdi54O1xuICAgIGlmICh2LnkgPCBtaW5ZKSBtaW5ZID0gdi55O1xuICAgIGlmICh2LnkgPiBtYXhZKSBtYXhZID0gdi55O1xuICB9XG4gIGNvbnN0IGN4ID0gKG1pblggKyBtYXhYKSAqIDAuNTtcbiAgY29uc3QgY3kgPSAobWluWSArIG1heFkpICogMC41O1xuICByZXR1cm4gdmVydHMubWFwKCh2KSA9PiAoeyB4OiB2LnggLSBjeCwgeTogdi55IC0gY3kgfSkpO1xufVxuXG5mdW5jdGlvbiByb3RhdGVWZXJ0aWNlcyh2ZXJ0czogVmVjMltdLCBkZWc6IG51bWJlcik6IFZlYzJbXSB7XG4gIGNvbnN0IHJhZCA9IChkZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgY29uc3QgYyA9IE1hdGguY29zKHJhZCk7XG4gIGNvbnN0IHMgPSBNYXRoLnNpbihyYWQpO1xuICByZXR1cm4gdmVydHMubWFwKCh2KSA9PiAoe1xuICAgIHg6IHYueCAqIGMgLSB2LnkgKiBzLFxuICAgIHk6IHYueCAqIHMgKyB2LnkgKiBjLFxuICB9KSk7XG59XG5cbmZ1bmN0aW9uIGNvbXB1dGVBbmdsZXNEZWcodmVydHM6IFZlYzJbXSk6IG51bWJlcltdIHtcbiAgY29uc3QgbiA9IHZlcnRzLmxlbmd0aDtcbiAgY29uc3QgYW5nbGVzOiBudW1iZXJbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGNvbnN0IHByZXYgPSB2ZXJ0c1soaSAtIDEgKyBuKSAlIG5dO1xuICAgIGNvbnN0IGN1cnIgPSB2ZXJ0c1tpXTtcbiAgICBjb25zdCBuZXh0ID0gdmVydHNbKGkgKyAxKSAlIG5dO1xuICAgIGNvbnN0IGF4ID0gcHJldi54IC0gY3Vyci54O1xuICAgIGNvbnN0IGF5ID0gcHJldi55IC0gY3Vyci55O1xuICAgIGNvbnN0IGJ4ID0gbmV4dC54IC0gY3Vyci54O1xuICAgIGNvbnN0IGJ5ID0gbmV4dC55IC0gY3Vyci55O1xuICAgIGNvbnN0IG1hZ0EgPSBNYXRoLmh5cG90KGF4LCBheSk7XG4gICAgY29uc3QgbWFnQiA9IE1hdGguaHlwb3QoYngsIGJ5KTtcbiAgICBjb25zdCBkb3QgPSAoYXggKiBieCArIGF5ICogYnkpIC8gKG1hZ0EgKiBtYWdCKTtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIGRvdCkpO1xuICAgIGFuZ2xlcy5wdXNoKChNYXRoLmFjb3MoY2xhbXBlZCkgKiAxODApIC8gTWF0aC5QSSk7XG4gIH1cbiAgcmV0dXJuIGFuZ2xlcztcbn1cblxuZnVuY3Rpb24gY29tcHV0ZVBhcmFsbGVsUGFpcnModmVydHM6IFZlYzJbXSk6IFtudW1iZXIsIG51bWJlcl1bXSB7XG4gIGNvbnN0IG4gPSB2ZXJ0cy5sZW5ndGg7XG4gIGNvbnN0IGRpcnM6IFZlYzJbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGNvbnN0IGEgPSB2ZXJ0c1tpXTtcbiAgICBjb25zdCBiID0gdmVydHNbKGkgKyAxKSAlIG5dO1xuICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBkaXJzLnB1c2goeyB4OiBkeCAvIGxlbiwgeTogZHkgLyBsZW4gfSk7XG4gIH1cbiAgY29uc3QgcGFpcnM6IFtudW1iZXIsIG51bWJlcl1bXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IG47IGorKykge1xuICAgICAgY29uc3QgY3Jvc3MgPSBNYXRoLmFicyhkaXJzW2ldLnggKiBkaXJzW2pdLnkgLSBkaXJzW2ldLnkgKiBkaXJzW2pdLngpO1xuICAgICAgaWYgKGNyb3NzIDwgMC4wMykge1xuICAgICAgICBwYWlycy5wdXNoKFtpLCBqXSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiBwYWlycztcbn1cblxuZnVuY3Rpb24gY29tcHV0ZUVxdWFsU2lkZUdyb3Vwcyh2ZXJ0czogVmVjMltdKTogbnVtYmVyW11bXSB7XG4gIGNvbnN0IG4gPSB2ZXJ0cy5sZW5ndGg7XG4gIGNvbnN0IGxlbnM6IG51bWJlcltdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgY29uc3QgYSA9IHZlcnRzW2ldO1xuICAgIGNvbnN0IGIgPSB2ZXJ0c1soaSArIDEpICUgbl07XG4gICAgbGVucy5wdXNoKE1hdGguaHlwb3QoYi54IC0gYS54LCBiLnkgLSBhLnkpKTtcbiAgfVxuICBjb25zdCB1c2VkID0gbmV3IEFycmF5PGJvb2xlYW4+KG4pLmZpbGwoZmFsc2UpO1xuICBjb25zdCBncm91cHM6IG51bWJlcltdW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICBpZiAodXNlZFtpXSkgY29udGludWU7XG4gICAgY29uc3QgZ3JwID0gW2ldO1xuICAgIHVzZWRbaV0gPSB0cnVlO1xuICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IG47IGorKykge1xuICAgICAgaWYgKCF1c2VkW2pdICYmIE1hdGguYWJzKGxlbnNbaV0gLSBsZW5zW2pdKSAvIE1hdGgubWF4KGxlbnNbaV0sIGxlbnNbal0pIDwgMC4wMzUpIHtcbiAgICAgICAgZ3JwLnB1c2goaik7XG4gICAgICAgIHVzZWRbal0gPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoZ3JwLmxlbmd0aCA+IDEpIHtcbiAgICAgIGdyb3Vwcy5wdXNoKGdycCk7XG4gICAgfVxuICB9XG4gIHJldHVybiBncm91cHM7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkU3BlYyhjYXRlZ29yeTogUG9seWdvbkNhdGVnb3J5LCByYXdWZXJ0czogVmVjMltdLCBiYXNlVGlsdERlZzogbnVtYmVyKTogR2VvbWV0cnlTcGVjIHtcbiAgY29uc3QgY2VudGVyZWQgPSBjZW50ZXJWZXJ0aWNlcyhyYXdWZXJ0cyk7XG4gIGNvbnN0IHJvdGF0ZWQgPSByb3RhdGVWZXJ0aWNlcyhjZW50ZXJlZCwgYmFzZVRpbHREZWcpO1xuICBjb25zdCBhbmdsZXNEZWcgPSBjb21wdXRlQW5nbGVzRGVnKHJvdGF0ZWQpO1xuICBjb25zdCByaWdodEFuZ2xlVmVydGljZXM6IG51bWJlcltdID0gW107XG4gIGFuZ2xlc0RlZy5mb3JFYWNoKChkZWcsIGlkeCkgPT4ge1xuICAgIGlmIChNYXRoLmFicyhkZWcgLSA5MCkgPD0gMS4yKSB7XG4gICAgICByaWdodEFuZ2xlVmVydGljZXMucHVzaChpZHgpO1xuICAgIH1cbiAgfSk7XG4gIGNvbnN0IHBhcmFsbGVsUGFpcnMgPSBjb21wdXRlUGFyYWxsZWxQYWlycyhyb3RhdGVkKTtcbiAgY29uc3QgZXF1YWxTaWRlR3JvdXBzID0gY29tcHV0ZUVxdWFsU2lkZUdyb3Vwcyhyb3RhdGVkKTtcblxuICByZXR1cm4ge1xuICAgIGNhdGVnb3J5LFxuICAgIHZlcnRpY2VzOiByb3RhdGVkLFxuICAgIHBhcmFsbGVsUGFpcnMsXG4gICAgcmlnaHRBbmdsZVZlcnRpY2VzLFxuICAgIGFuZ2xlc0RlZyxcbiAgICBlcXVhbFNpZGVHcm91cHMsXG4gICAgYmFzZVRpbHREZWcsXG4gIH07XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGFuIHVubWlzdGFrYWJsZSwgbWF0aGVtYXRpY2FsbHkgZXhhY3QgcG9seWdvbiB3aW5nIGZvciBhIEdyYWRlIDQgZ2VvbWV0cnkgZ2xpZGVyLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVHZW9tZXRyeVNwZWMoY2F0ZWdvcnk6IFBvbHlnb25DYXRlZ29yeSwgdmFyaWFudFNlZWQ6IG51bWJlcik6IEdlb21ldHJ5U3BlYyB7XG4gIGNvbnN0IHYgPSBNYXRoLmFicyhNYXRoLmZsb29yKHZhcmlhbnRTZWVkKSkgJSA0O1xuICAvLyBTdWJ0bGUgbm9uLWF4aXMgdGlsdCBvcHRpb25zIHNvIHN0dWRlbnRzIHJlYWQgdHJ1ZSBhbmdsZXMgcmF0aGVyIHRoYW4gc2NyZWVuIGFsaWdubWVudFxuICBjb25zdCBnZW50bGVUaWx0cyA9IFswLCA4LCAtOSwgMTJdO1xuICBjb25zdCB0aWx0ID0gZ2VudGxlVGlsdHNbdl07XG5cbiAgc3dpdGNoIChjYXRlZ29yeSkge1xuICAgIGNhc2UgJ2FjdXRlX3RyaWFuZ2xlJzoge1xuICAgICAgLy8gRXF1aWxhdGVyYWwgb3IgY3Jpc3AgYWN1dGUgaXNvc2NlbGVzIChhbGwgYW5nbGVzIGJldHdlZW4gNTBcdTAwQjAgYW5kIDcwXHUwMEIwKVxuICAgICAgY29uc3QgdmFyaWFudHM6IFZlYzJbXVtdID0gW1xuICAgICAgICBbeyB4OiAzNCwgeTogMCB9LCB7IHg6IC0yNCwgeTogLTMyIH0sIHsgeDogLTI0LCB5OiAzMiB9XSwgLy8gfjY2XHUwMEIwLCA1N1x1MDBCMCwgNTdcdTAwQjBcbiAgICAgICAgW3sgeDogMzIsIHk6IC00IH0sIHsgeDogLTI2LCB5OiAtMzAgfSwgeyB4OiAtMjAsIHk6IDMyIH1dLCAvLyB+NjhcdTAwQjAsIDU4XHUwMEIwLCA1NFx1MDBCMFxuICAgICAgICBbeyB4OiAzMCwgeTogMCB9LCB7IHg6IC0yNiwgeTogLTMzIH0sIHsgeDogLTI2LCB5OiAzMyB9XSwgLy8gfjYwXHUwMEIwLCA2MFx1MDBCMCwgNjBcdTAwQjBcbiAgICAgICAgW3sgeDogMzUsIHk6IDMgfSwgeyB4OiAtMjIsIHk6IC0zMSB9LCB7IHg6IC0yNiwgeTogMjkgfV0sIC8vIH42NFx1MDBCMCwgNjJcdTAwQjAsIDU0XHUwMEIwXG4gICAgICBdO1xuICAgICAgcmV0dXJuIGJ1aWxkU3BlYyhjYXRlZ29yeSwgdmFyaWFudHNbdl0sIHRpbHQpO1xuICAgIH1cblxuICAgIGNhc2UgJ3JpZ2h0X3RyaWFuZ2xlJzoge1xuICAgICAgLy8gRXhhY3QgOTBcdTAwQjAgY29ybmVyIGF0IHZlcnRleCAxXG4gICAgICBjb25zdCB2YXJpYW50czogVmVjMltdW10gPSBbXG4gICAgICAgIFt7IHg6IDM0LCB5OiAtMjYgfSwgeyB4OiAtMjYsIHk6IC0yNiB9LCB7IHg6IC0yNiwgeTogMzAgfV0sXG4gICAgICAgIFt7IHg6IDM0LCB5OiAyNiB9LCB7IHg6IC0yNiwgeTogMjYgfSwgeyB4OiAtMjYsIHk6IC0yOCB9XSxcbiAgICAgICAgW3sgeDogMzIsIHk6IC0yMiB9LCB7IHg6IC0yNCwgeTogLTIyIH0sIHsgeDogLTI0LCB5OiAzMiB9XSxcbiAgICAgICAgW3sgeDogMzAsIHk6IDI4IH0sIHsgeDogLTI2LCB5OiAyOCB9LCB7IHg6IC0yNiwgeTogLTI0IH1dLFxuICAgICAgXTtcbiAgICAgIHJldHVybiBidWlsZFNwZWMoY2F0ZWdvcnksIHZhcmlhbnRzW3ZdLCB0aWx0KTtcbiAgICB9XG5cbiAgICBjYXNlICdvYnR1c2VfdHJpYW5nbGUnOiB7XG4gICAgICAvLyBVbm1pc3Rha2FibGUgd2lkZSBvYnR1c2UgYW5nbGUgKD4gMTE4XHUwMEIwKVxuICAgICAgY29uc3QgdmFyaWFudHM6IFZlYzJbXVtdID0gW1xuICAgICAgICBbeyB4OiAzNiwgeTogMTIgfSwgeyB4OiAtNiwgeTogLTE0IH0sIHsgeDogLTM0LCB5OiAyNiB9XSwgLy8gfjEyNlx1MDBCMCBhdCB2ZXJ0ZXggMVxuICAgICAgICBbeyB4OiAzNiwgeTogLTEyIH0sIHsgeDogLTYsIHk6IDE0IH0sIHsgeDogLTM0LCB5OiAtMjYgfV0sIC8vIH4xMjZcdTAwQjAgYXQgdmVydGV4IDFcbiAgICAgICAgW3sgeDogMzgsIHk6IDE0IH0sIHsgeDogLTQsIHk6IC0xMiB9LCB7IHg6IC0zNiwgeTogMjIgfV0sIC8vIH4xMzJcdTAwQjBcbiAgICAgICAgW3sgeDogMzUsIHk6IC0xNiB9LCB7IHg6IC04LCB5OiAxMCB9LCB7IHg6IC0zNCwgeTogLTI0IH1dLCAvLyB+MTI0XHUwMEIwXG4gICAgICBdO1xuICAgICAgcmV0dXJuIGJ1aWxkU3BlYyhjYXRlZ29yeSwgdmFyaWFudHNbdl0sIHRpbHQgKiAwLjYpO1xuICAgIH1cblxuICAgIGNhc2UgJ3RyYXBlem9pZCc6IHtcbiAgICAgIC8vIFN0cmljdGx5IDEgcGFpciBvZiBwYXJhbGxlbCBzaWRlcyAodG9wICYgYm90dG9tIGhvcml6b250YWwgYmVmb3JlIHRpbHQpLCBsZWdzIGNsZWFybHkgbm9uLXBhcmFsbGVsXG4gICAgICBjb25zdCB2YXJpYW50czogVmVjMltdW10gPSBbXG4gICAgICAgIFt7IHg6IC0xNiwgeTogLTI2IH0sIHsgeDogMTYsIHk6IC0yNiB9LCB7IHg6IDM0LCB5OiAyNiB9LCB7IHg6IC0zNCwgeTogMjYgfV0sIC8vIElzb3NjZWxlcyB0cmFwZXpvaWRcbiAgICAgICAgW3sgeDogLTMyLCB5OiAtMjYgfSwgeyB4OiAzMiwgeTogLTI2IH0sIHsgeDogMTYsIHk6IDI2IH0sIHsgeDogLTE2LCB5OiAyNiB9XSwgLy8gSW52ZXJ0ZWQgdHJhcGV6b2lkXG4gICAgICAgIFt7IHg6IC0yMiwgeTogLTI1IH0sIHsgeDogMTIsIHk6IC0yNSB9LCB7IHg6IDM0LCB5OiAyNSB9LCB7IHg6IC0zMiwgeTogMjUgfV0sIC8vIEFzeW1tZXRyaWMgdHJhcGV6b2lkXG4gICAgICAgIFt7IHg6IC0yOCwgeTogLTI0IH0sIHsgeDogMjYsIHk6IC0yNCB9LCB7IHg6IDE0LCB5OiAyNCB9LCB7IHg6IC0yOCwgeTogMjQgfV0sIC8vIFJpZ2h0IHRyYXBlem9pZCAoc3RpbGwgMSBwYXJhbGxlbCBwYWlyKVxuICAgICAgXTtcbiAgICAgIHJldHVybiBidWlsZFNwZWMoY2F0ZWdvcnksIHZhcmlhbnRzW3ZdLCB0aWx0KTtcbiAgICB9XG5cbiAgICBjYXNlICdwYXJhbGxlbG9ncmFtJzoge1xuICAgICAgLy8gMiBwYWlycyBvZiBwYXJhbGxlbCBzaWRlcywgb3Bwb3NpdGUgc2lkZXMgZXF1YWwsIGFkamFjZW50IHNpZGVzIGNsZWFybHkgdW5lcXVhbCAocmF0aW8gfjEuNyksIGFuZ2xlcyB+NjBcdTAwQjAvMTIwXHUwMEIwIChubyA5MFx1MDBCMClcbiAgICAgIGNvbnN0IHZhcmlhbnRzOiBWZWMyW11bXSA9IFtcbiAgICAgICAgW3sgeDogLTIwLCB5OiAtMjIgfSwgeyB4OiAzNiwgeTogLTIyIH0sIHsgeDogMjAsIHk6IDIyIH0sIHsgeDogLTM2LCB5OiAyMiB9XSxcbiAgICAgICAgW3sgeDogLTM2LCB5OiAtMjIgfSwgeyB4OiAyMCwgeTogLTIyIH0sIHsgeDogMzYsIHk6IDIyIH0sIHsgeDogLTIwLCB5OiAyMiB9XSxcbiAgICAgICAgW3sgeDogLTE4LCB5OiAtMjAgfSwgeyB4OiAzOCwgeTogLTIwIH0sIHsgeDogMTgsIHk6IDIwIH0sIHsgeDogLTM4LCB5OiAyMCB9XSxcbiAgICAgICAgW3sgeDogLTM0LCB5OiAtMjEgfSwgeyB4OiAyMiwgeTogLTIxIH0sIHsgeDogMzQsIHk6IDIxIH0sIHsgeDogLTIyLCB5OiAyMSB9XSxcbiAgICAgIF07XG4gICAgICByZXR1cm4gYnVpbGRTcGVjKGNhdGVnb3J5LCB2YXJpYW50c1t2XSwgdGlsdCk7XG4gICAgfVxuXG4gICAgY2FzZSAncmhvbWJ1cyc6IHtcbiAgICAgIC8vIEFsbCA0IHNpZGVzIHN0cmljdGx5IGVxdWFsLCBhbmdsZXMgfjYyXHUwMEIwIGFuZCB+MTE4XHUwMEIwIChuZXZlciA5MFx1MDBCMCBzbyBpdCBkb2Vzbid0IGNvbGxpZGUgd2l0aCByZWN0YW5nbGUpXG4gICAgICBjb25zdCB2YXJpYW50czogVmVjMltdW10gPSBbXG4gICAgICAgIFt7IHg6IDAsIHk6IC0zMiB9LCB7IHg6IDI0LCB5OiAwIH0sIHsgeDogMCwgeTogMzIgfSwgeyB4OiAtMjQsIHk6IDAgfV0sIC8vIERpYW1vbmQgb3JpZW50YXRpb25cbiAgICAgICAgW3sgeDogMzQsIHk6IDAgfSwgeyB4OiAwLCB5OiAyMiB9LCB7IHg6IC0zNCwgeTogMCB9LCB7IHg6IDAsIHk6IC0yMiB9XSwgLy8gV2lkZSBkaWFtb25kXG4gICAgICAgIFt7IHg6IC0xNCwgeTogLTI0IH0sIHsgeDogMzQsIHk6IC0yNCB9LCB7IHg6IDE0LCB5OiAyNCB9LCB7IHg6IC0zNCwgeTogMjQgfV0sIC8vIFNsYW50ZWQgZXF1YWwtc2lkZSByaG9tYnVzIChzaWRlPTQ4IHZzIHNxcnQoMjheMis0OF4yKSAtPiBtYWtlIGV4YWN0ISlcbiAgICAgICAgW3sgeDogMCwgeTogLTMwIH0sIHsgeDogMjAsIHk6IDAgfSwgeyB4OiAwLCB5OiAzMCB9LCB7IHg6IC0yMCwgeTogMCB9XSxcbiAgICAgIF07XG4gICAgICAvLyBFbnN1cmUgdmFyaWFudCAyIGlzIHN0cmljdGx5IGVxdWlsYXRlcmFsIChzaWRlID0gNDIsIGFuZ2xlID0gNjBcdTAwQjA6IGR4ID0gMjEsIGR5ID0gMzYuMzczKVxuICAgICAgY29uc3QgcyA9IDQyO1xuICAgICAgY29uc3QgZHggPSBzICogTWF0aC5jb3MoTWF0aC5QSSAvIDMpO1xuICAgICAgY29uc3QgZHkgPSBzICogTWF0aC5zaW4oTWF0aC5QSSAvIDMpO1xuICAgICAgdmFyaWFudHNbMl0gPSBbXG4gICAgICAgIHsgeDogLXMgLyAyICsgZHggLyAyLCB5OiAtZHkgLyAyIH0sXG4gICAgICAgIHsgeDogcyAvIDIgKyBkeCAvIDIsIHk6IC1keSAvIDIgfSxcbiAgICAgICAgeyB4OiBzIC8gMiAtIGR4IC8gMiwgeTogZHkgLyAyIH0sXG4gICAgICAgIHsgeDogLXMgLyAyIC0gZHggLyAyLCB5OiBkeSAvIDIgfSxcbiAgICAgIF07XG4gICAgICByZXR1cm4gYnVpbGRTcGVjKGNhdGVnb3J5LCB2YXJpYW50c1t2XSwgdGlsdCAqIDAuNyk7XG4gICAgfVxuXG4gICAgY2FzZSAncmVjdGFuZ2xlJzoge1xuICAgICAgLy8gRXhhY3QgNCByaWdodCAoOTBcdTAwQjApIGFuZ2xlcywgY2xlYXJseSByZWN0YW5ndWxhciAoYXNwZWN0IH4xLjY1KVxuICAgICAgY29uc3QgdmFyaWFudHM6IFZlYzJbXVtdID0gW1xuICAgICAgICBbeyB4OiAtMzMsIHk6IC0yMCB9LCB7IHg6IDMzLCB5OiAtMjAgfSwgeyB4OiAzMywgeTogMjAgfSwgeyB4OiAtMzMsIHk6IDIwIH1dLFxuICAgICAgICBbeyB4OiAtMjEsIHk6IC0zMiB9LCB7IHg6IDIxLCB5OiAtMzIgfSwgeyB4OiAyMSwgeTogMzIgfSwgeyB4OiAtMjEsIHk6IDMyIH1dLFxuICAgICAgICBbeyB4OiAtMzUsIHk6IC0xOSB9LCB7IHg6IDM1LCB5OiAtMTkgfSwgeyB4OiAzNSwgeTogMTkgfSwgeyB4OiAtMzUsIHk6IDE5IH1dLFxuICAgICAgICBbeyB4OiAtMjAsIHk6IC0zMCB9LCB7IHg6IDIwLCB5OiAtMzAgfSwgeyB4OiAyMCwgeTogMzAgfSwgeyB4OiAtMjAsIHk6IDMwIH1dLFxuICAgICAgXTtcbiAgICAgIHJldHVybiBidWlsZFNwZWMoY2F0ZWdvcnksIHZhcmlhbnRzW3ZdLCB0aWx0KTtcbiAgICB9XG4gIH1cbn1cblxuLyoqXG4gKiBQcm9kdWNlcyBhIGNvbmNpc2UgR3JhZGUgNCBtYXRoIGV4cGxhbmF0aW9uIHdoZW4gYSBnbGlkZXIgYm91bmNlcyBvZmYgdGhlIHdyb25nIGhhbmdhciBzaGllbGQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRNaXNtYXRjaFJlYXNvbihhY3R1YWw6IFBvbHlnb25DYXRlZ29yeSwgd3JvbmdIYW5nYXI6IFBvbHlnb25DYXRlZ29yeSk6IHN0cmluZyB7XG4gIGNvbnN0IGFjdHVhbE1ldGEgPSBDQVRFR09SWV9NRVRBW2FjdHVhbF07XG4gIGNvbnN0IHdyb25nTWV0YSA9IENBVEVHT1JZX01FVEFbd3JvbmdIYW5nYXJdO1xuXG4gIGlmIChhY3R1YWxNZXRhLmZhbWlseSAhPT0gd3JvbmdNZXRhLmZhbWlseSkge1xuICAgIHJldHVybiBhY3R1YWxNZXRhLmZhbWlseSA9PT0gJ3RyaWFuZ2xlJ1xuICAgICAgPyBgMyBzaWRlcyAoVHJpYW5nbGUpIFx1MjAxNCBub3QgYSAke3dyb25nTWV0YS5uYW1lfSFgXG4gICAgICA6IGA0IHNpZGVzIChRdWFkcmlsYXRlcmFsKSBcdTIwMTQgbm90IGEgJHt3cm9uZ01ldGEubmFtZX0hYDtcbiAgfVxuXG4gIC8vIFRyaWFuZ2xlIG1pc21hdGNoZXNcbiAgaWYgKGFjdHVhbCA9PT0gJ3JpZ2h0X3RyaWFuZ2xlJykge1xuICAgIHJldHVybiAnSGFzIGEgOTBcdTAwQjAgcmlnaHQgYW5nbGUgXHUyMDE0IGJlbG9uZ3MgaW4gUmlnaHQgVHJpYW5nbGUhJztcbiAgfVxuICBpZiAoYWN0dWFsID09PSAnb2J0dXNlX3RyaWFuZ2xlJykge1xuICAgIHJldHVybiAnSGFzIDEgb2J0dXNlIGFuZ2xlICg+IDkwXHUwMEIwKSBcdTIwMTQgYmVsb25ncyBpbiBPYnR1c2UgVHJpYW5nbGUhJztcbiAgfVxuICBpZiAoYWN0dWFsID09PSAnYWN1dGVfdHJpYW5nbGUnKSB7XG4gICAgcmV0dXJuICdBbGwgMyBhbmdsZXMgYXJlIGFjdXRlICg8IDkwXHUwMEIwKSBcdTIwMTQgYmVsb25ncyBpbiBBY3V0ZSBUcmlhbmdsZSEnO1xuICB9XG5cbiAgLy8gUXVhZHJpbGF0ZXJhbCBtaXNtYXRjaGVzXG4gIGlmIChhY3R1YWwgPT09ICd0cmFwZXpvaWQnKSB7XG4gICAgcmV0dXJuICdPbmx5IDEgcGFpciBvZiBwYXJhbGxlbCBzaWRlcyBcdTIwMTQgYmVsb25ncyBpbiBUcmFwZXpvaWQhJztcbiAgfVxuICBpZiAoYWN0dWFsID09PSAncmVjdGFuZ2xlJykge1xuICAgIHJldHVybiAnSGFzIDQgcmlnaHQgKDkwXHUwMEIwKSBhbmdsZXMgXHUyMDE0IGJlbG9uZ3MgaW4gUmVjdGFuZ2xlISc7XG4gIH1cbiAgaWYgKGFjdHVhbCA9PT0gJ3Job21idXMnKSB7XG4gICAgaWYgKHdyb25nSGFuZ2FyID09PSAncmVjdGFuZ2xlJykge1xuICAgICAgcmV0dXJuICdBbGwgNCBzaWRlcyBlcXVhbCwgYnV0IG5vIDkwXHUwMEIwIGNvcm5lcnMgXHUyMDE0IFJob21idXMhJztcbiAgICB9XG4gICAgcmV0dXJuICdBbGwgNCBzaWRlcyBhcmUgZXF1YWwgbGVuZ3RoIFx1MjAxNCBiZWxvbmdzIGluIFJob21idXMhJztcbiAgfVxuICBpZiAoYWN0dWFsID09PSAncGFyYWxsZWxvZ3JhbScpIHtcbiAgICBpZiAod3JvbmdIYW5nYXIgPT09ICd0cmFwZXpvaWQnKSB7XG4gICAgICByZXR1cm4gJ0hhcyAyIHBhaXJzIG9mIHBhcmFsbGVsIHNpZGVzIFx1MjAxNCBiZWxvbmdzIGluIFBhcmFsbGVsb2dyYW0hJztcbiAgICB9XG4gICAgaWYgKHdyb25nSGFuZ2FyID09PSAncmVjdGFuZ2xlJykge1xuICAgICAgcmV0dXJuICdObyA5MFx1MDBCMCByaWdodCBhbmdsZXMgXHUyMDE0IGJlbG9uZ3MgaW4gUGFyYWxsZWxvZ3JhbSEnO1xuICAgIH1cbiAgICByZXR1cm4gJ09wcG9zaXRlIHNpZGVzIGVxdWFsLCBub3QgYWxsIDQgXHUyMDE0IFBhcmFsbGVsb2dyYW0hJztcbiAgfVxuXG4gIHJldHVybiBgTWlzbWF0Y2ghIFRoYXQgZ2xpZGVyIGlzIGEgJHthY3R1YWxNZXRhLm5hbWV9LmA7XG59XG4iLCAiaW1wb3J0IHsgUG9seWdvbkNhdGVnb3J5LCBXYXZlQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IEJBU0VfV0FWRVM6IFdhdmVDb25maWdbXSA9IFtcbiAge1xuICAgIHdhdmU6IDEsXG4gICAgdGl0bGU6ICdUcmlhbmdsZSBBcHByb2FjaCcsXG4gICAgc3VidGl0bGU6ICdTcG90IHRoZSA5MFx1MDBCMCBSaWdodCBBbmdsZSB2cy4gQWN1dGUgQW5nbGVzICg8IDkwXHUwMEIwKScsXG4gICAgaGFuZ2FyczogWydhY3V0ZV90cmlhbmdsZScsICdyaWdodF90cmlhbmdsZSddLFxuICAgIHRhcmdldENvdW50OiA2LFxuICAgIGdsaWRlclNwZWVkOiA4NCxcbiAgICBzcGF3bkludGVydmFsOiA0LjMsXG4gICAgY3Jvc3N3aW5kRW5hYmxlZDogZmFsc2UsXG4gICAgY3Jvc3N3aW5kSW50ZXJ2YWw6IDk5LFxuICB9LFxuICB7XG4gICAgd2F2ZTogMixcbiAgICB0aXRsZTogJ0Z1bGwgVHJpYW5nbGUgV2luZycsXG4gICAgc3VidGl0bGU6ICdSb3V0ZSBBY3V0ZSwgUmlnaHQgJiBPYnR1c2UgVHJpYW5nbGVzIFx1MjAxNCBXYXRjaCBmb3IgQ3Jvc3N3aW5kcyEnLFxuICAgIGhhbmdhcnM6IFsnYWN1dGVfdHJpYW5nbGUnLCAncmlnaHRfdHJpYW5nbGUnLCAnb2J0dXNlX3RyaWFuZ2xlJ10sXG4gICAgdGFyZ2V0Q291bnQ6IDgsXG4gICAgZ2xpZGVyU3BlZWQ6IDg4LFxuICAgIHNwYXduSW50ZXJ2YWw6IDQuMSxcbiAgICBjcm9zc3dpbmRFbmFibGVkOiB0cnVlLFxuICAgIGNyb3Nzd2luZEludGVydmFsOiAxMSxcbiAgfSxcbiAge1xuICAgIHdhdmU6IDMsXG4gICAgdGl0bGU6ICdQYXJhbGxlbCBMaW5lIENoZWNrJyxcbiAgICBzdWJ0aXRsZTogJ0NvbXBhcmUgVHJhcGV6b2lkcyAoMSBwYXJhbGxlbCBwYWlyKSB2cy4gUmVjdGFuZ2xlcyAoNCByaWdodCBhbmdsZXMpJyxcbiAgICBoYW5nYXJzOiBbJ3RyYXBlem9pZCcsICdyZWN0YW5nbGUnXSxcbiAgICB0YXJnZXRDb3VudDogNyxcbiAgICBnbGlkZXJTcGVlZDogOTAsXG4gICAgc3Bhd25JbnRlcnZhbDogNC4wLFxuICAgIGNyb3Nzd2luZEVuYWJsZWQ6IHRydWUsXG4gICAgY3Jvc3N3aW5kSW50ZXJ2YWw6IDEyLFxuICB9LFxuICB7XG4gICAgd2F2ZTogNCxcbiAgICB0aXRsZTogJ1F1YWRyaWxhdGVyYWwgU3F1YWRyb24nLFxuICAgIHN1YnRpdGxlOiAnRGlzdGluZ3Vpc2ggVHJhcGV6b2lkcywgUGFyYWxsZWxvZ3JhbXMgJiBSZWN0YW5nbGVzJyxcbiAgICBoYW5nYXJzOiBbJ3RyYXBlem9pZCcsICdwYXJhbGxlbG9ncmFtJywgJ3JlY3RhbmdsZSddLFxuICAgIHRhcmdldENvdW50OiA5LFxuICAgIGdsaWRlclNwZWVkOiA5MyxcbiAgICBzcGF3bkludGVydmFsOiAzLjksXG4gICAgY3Jvc3N3aW5kRW5hYmxlZDogdHJ1ZSxcbiAgICBjcm9zc3dpbmRJbnRlcnZhbDogMTAsXG4gIH0sXG4gIHtcbiAgICB3YXZlOiA1LFxuICAgIHRpdGxlOiAnRm91ci1IYW5nYXIgUXVhZCBEZWNrJyxcbiAgICBzdWJ0aXRsZTogJ0FsbCA0IFF1YWRyaWxhdGVyYWxzOiBUcmFwZXpvaWQsIFBhcmFsbGVsb2dyYW0sIFJob21idXMgJiBSZWN0YW5nbGUnLFxuICAgIGhhbmdhcnM6IFsndHJhcGV6b2lkJywgJ3BhcmFsbGVsb2dyYW0nLCAncmhvbWJ1cycsICdyZWN0YW5nbGUnXSxcbiAgICB0YXJnZXRDb3VudDogMTAsXG4gICAgZ2xpZGVyU3BlZWQ6IDk2LFxuICAgIHNwYXduSW50ZXJ2YWw6IDMuOCxcbiAgICBjcm9zc3dpbmRFbmFibGVkOiB0cnVlLFxuICAgIGNyb3Nzd2luZEludGVydmFsOiA5LjUsXG4gIH0sXG5dO1xuXG5jb25zdCBST1RBVElOR19NSVhFRF9TRVRTOiBBcnJheTx7IHRpdGxlOiBzdHJpbmc7IHN1YnRpdGxlOiBzdHJpbmc7IGhhbmdhcnM6IFBvbHlnb25DYXRlZ29yeVtdIH0+ID0gW1xuICB7XG4gICAgdGl0bGU6ICdNaXhlZCBGbGVldCBBbHBoYScsXG4gICAgc3VidGl0bGU6ICdSaWdodCAmIE9idHVzZSBUcmlhbmdsZXMgKyBUcmFwZXpvaWQgJiBSaG9tYnVzJyxcbiAgICBoYW5nYXJzOiBbJ3JpZ2h0X3RyaWFuZ2xlJywgJ29idHVzZV90cmlhbmdsZScsICd0cmFwZXpvaWQnLCAncmhvbWJ1cyddLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdNaXhlZCBGbGVldCBCcmF2bycsXG4gICAgc3VidGl0bGU6ICdBY3V0ZSAmIFJpZ2h0IFRyaWFuZ2xlcyArIFBhcmFsbGVsb2dyYW0gJiBSZWN0YW5nbGUnLFxuICAgIGhhbmdhcnM6IFsnYWN1dGVfdHJpYW5nbGUnLCAncmlnaHRfdHJpYW5nbGUnLCAncGFyYWxsZWxvZ3JhbScsICdyZWN0YW5nbGUnXSxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnTWl4ZWQgRmxlZXQgQ2hhcmxpZScsXG4gICAgc3VidGl0bGU6ICdBY3V0ZSAmIE9idHVzZSBUcmlhbmdsZXMgKyBSaG9tYnVzICYgUmVjdGFuZ2xlJyxcbiAgICBoYW5nYXJzOiBbJ2FjdXRlX3RyaWFuZ2xlJywgJ29idHVzZV90cmlhbmdsZScsICdyaG9tYnVzJywgJ3JlY3RhbmdsZSddLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFdhdmVDb25maWcod2F2ZU51bWJlcjogbnVtYmVyKTogV2F2ZUNvbmZpZyB7XG4gIGlmICh3YXZlTnVtYmVyIDw9IEJBU0VfV0FWRVMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIEJBU0VfV0FWRVNbd2F2ZU51bWJlciAtIDFdO1xuICB9XG4gIGNvbnN0IGV4dHJhSWR4ID0gd2F2ZU51bWJlciAtIEJBU0VfV0FWRVMubGVuZ3RoIC0gMTtcbiAgY29uc3QgcHJlc2V0ID0gUk9UQVRJTkdfTUlYRURfU0VUU1tleHRyYUlkeCAlIFJPVEFUSU5HX01JWEVEX1NFVFMubGVuZ3RoXTtcbiAgcmV0dXJuIHtcbiAgICB3YXZlOiB3YXZlTnVtYmVyLFxuICAgIHRpdGxlOiBwcmVzZXQudGl0bGUsXG4gICAgc3VidGl0bGU6IHByZXNldC5zdWJ0aXRsZSxcbiAgICBoYW5nYXJzOiBwcmVzZXQuaGFuZ2FycyxcbiAgICB0YXJnZXRDb3VudDogTWF0aC5taW4oMTQsIDEwICsgTWF0aC5mbG9vcihleHRyYUlkeCAvIDIpKSxcbiAgICBnbGlkZXJTcGVlZDogTWF0aC5taW4oMTI2LCA5OCArIGV4dHJhSWR4ICogNCksXG4gICAgc3Bhd25JbnRlcnZhbDogTWF0aC5tYXgoMi45LCAzLjcgLSBleHRyYUlkeCAqIDAuMTIpLFxuICAgIGNyb3Nzd2luZEVuYWJsZWQ6IHRydWUsXG4gICAgY3Jvc3N3aW5kSW50ZXJ2YWw6IE1hdGgubWF4KDcuNSwgOS41IC0gZXh0cmFJZHggKiAwLjM1KSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCwgU2NyZWVuU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGdldFdhdmVDb25maWcgfSBmcm9tICcuL3dhdmVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdW1lOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dFdhdmU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25Ub2dnbGVQYXJhbGxlbDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVTcXVhcmU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlQm9vc3Q6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIGh1ZFRvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQm90dG9tOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvdmVybGF5VGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsYXlQYXVzZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3ZlcmxheVdhdmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG92ZXJsYXlHYW1lT3ZlcjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRXYXZlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQcm9ncmVzczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVhazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2hpZWxkczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGF1c2U6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBhcmFsbGVsOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcXVhcmU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkJvb3N0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBib29zdEZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJvb3N0S2V5TGFiZWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYmFubmVyV2luZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFubmVyRmVlZGJhY2s6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YW1wQmFkZ2U6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgd2F2ZUtpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2F2ZVRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3YXZlTmV4dERlc2M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdhdmVTdGF0U2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHdhdmVTdGF0QWNjOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3YXZlU3RhdFN0cmVhazogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnb1N0YXRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TdGF0V2F2ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TdGF0U29ydGVkOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGZlZWRiYWNrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RTY3JlZW46IFNjcmVlblN0YXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFNoaWVsZENvdW50ID0gLTE7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYjogVUlDYWxsYmFja3MpIHtcbiAgICBjb25zdCBxID0gPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQgPT4gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpIGFzIFQ7XG5cbiAgICB0aGlzLmh1ZFRvcCA9IHEoJ2h1ZC10b3AnKTtcbiAgICB0aGlzLmh1ZEJvdHRvbSA9IHEoJ2h1ZC1ib3R0b20nKTtcbiAgICB0aGlzLm92ZXJsYXlUaXRsZSA9IHEoJ292ZXJsYXktdGl0bGUnKTtcbiAgICB0aGlzLm92ZXJsYXlQYXVzZSA9IHEoJ292ZXJsYXktcGF1c2UnKTtcbiAgICB0aGlzLm92ZXJsYXlXYXZlID0gcSgnb3ZlcmxheS13YXZlJyk7XG4gICAgdGhpcy5vdmVybGF5R2FtZU92ZXIgPSBxKCdvdmVybGF5LWdhbWVvdmVyJyk7XG5cbiAgICB0aGlzLmh1ZFdhdmUgPSBxKCdodWQtd2F2ZScpO1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3MgPSBxKCdodWQtcHJvZ3Jlc3MnKTtcbiAgICB0aGlzLmh1ZFNjb3JlID0gcSgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5odWRTdHJlYWsgPSBxKCdodWQtc3RyZWFrJyk7XG4gICAgdGhpcy5odWRTaGllbGRzID0gcSgnaHVkLXNoaWVsZHMnKTtcbiAgICB0aGlzLmJ0bk11dGUgPSBxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgICB0aGlzLmJ0blBhdXNlID0gcTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1wYXVzZScpO1xuICAgIHRoaXMuYnRuUGFyYWxsZWwgPSBxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBhcmFsbGVsJyk7XG4gICAgdGhpcy5idG5TcXVhcmUgPSBxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNxdWFyZScpO1xuICAgIHRoaXMuYnRuQm9vc3QgPSBxPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWJvb3N0Jyk7XG4gICAgdGhpcy5ib29zdEZpbGwgPSBxKCdib29zdC1maWxsJyk7XG4gICAgdGhpcy5ib29zdEtleUxhYmVsID0gcSgnYm9vc3Qta2V5LWxhYmVsJyk7XG5cbiAgICB0aGlzLmJhbm5lcldpbmQgPSBxKCdiYW5uZXItd2luZCcpO1xuICAgIHRoaXMuYmFubmVyRmVlZGJhY2sgPSBxKCdiYW5uZXItZmVlZGJhY2snKTtcbiAgICB0aGlzLnN0YW1wQmFkZ2UgPSBxKCdzdGFtcC1iYWRnZScpO1xuXG4gICAgdGhpcy53YXZlS2lja2VyID0gcSgnd2F2ZS1raWNrZXInKTtcbiAgICB0aGlzLndhdmVUaXRsZSA9IHEoJ3dhdmUtdGl0bGUnKTtcbiAgICB0aGlzLndhdmVOZXh0RGVzYyA9IHEoJ3dhdmUtbmV4dC1kZXNjJyk7XG4gICAgdGhpcy53YXZlU3RhdFNjb3JlID0gcSgnd2F2ZS1zdGF0LXNjb3JlJyk7XG4gICAgdGhpcy53YXZlU3RhdEFjYyA9IHEoJ3dhdmUtc3RhdC1hY2MnKTtcbiAgICB0aGlzLndhdmVTdGF0U3RyZWFrID0gcSgnd2F2ZS1zdGF0LXN0cmVhaycpO1xuXG4gICAgdGhpcy5nb1N0YXRTY29yZSA9IHEoJ2dvLXN0YXQtc2NvcmUnKTtcbiAgICB0aGlzLmdvU3RhdFdhdmUgPSBxKCdnby1zdGF0LXdhdmUnKTtcbiAgICB0aGlzLmdvU3RhdFNvcnRlZCA9IHEoJ2dvLXN0YXQtc29ydGVkJyk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmFwcGx5RGV2aWNlQ29weSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseURldmljZUNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1oaW50Jyk7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICBpZiAoaGludCkge1xuICAgICAgICBoaW50LnRleHRDb250ZW50ID0gJ1RhcCBnYXRlcyBvciBoYW5nYXJzIHRvIHJvdXRlIFx1MjAyMiBUYXAgU2Nhbm5lciBCb29zdCB0byBzbG93IHRpbWUnO1xuICAgICAgfVxuICAgICAgdGhpcy5ib29zdEtleUxhYmVsLnRleHRDb250ZW50ID0gJ1RBUCc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uID0gKGlkOiBzdHJpbmcsIGZuOiAoKSA9PiB2b2lkKSA9PiB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICAgIGlmIChlbCkgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBmbik7XG4gICAgfTtcblxuICAgIG9uKCdidG4tc3RhcnQnLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnQoKSk7XG4gICAgb24oJ2J0bi1yZXN1bWUnLCAoKSA9PiB0aGlzLmNiLm9uUmVzdW1lKCkpO1xuICAgIG9uKCdidG4tcmVzdGFydC1wYXVzZScsICgpID0+IHRoaXMuY2Iub25SZXN0YXJ0KCkpO1xuICAgIG9uKCdidG4tbmV4dC13YXZlJywgKCkgPT4gdGhpcy5jYi5vbk5leHRXYXZlKCkpO1xuICAgIG9uKCdidG4tcmVzdGFydC1nbycsICgpID0+IHRoaXMuY2Iub25SZXN0YXJ0KCkpO1xuICAgIG9uKCdidG4tcGF1c2UnLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlUGF1c2UoKSk7XG4gICAgb24oJ2J0bi1wYXJhbGxlbCcsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVQYXJhbGxlbCgpKTtcbiAgICBvbignYnRuLXNxdWFyZScsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVTcXVhcmUoKSk7XG4gICAgb24oJ2J0bi1ib29zdCcsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVCb29zdCgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRWaXN1YWwobXV0ZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgc2V0TXV0ZWRWaXN1YWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHNob3dTdGFtcCh0ZXh0OiBzdHJpbmcsIGlzRXJyb3IgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuc3RhbXBCYWRnZS50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5zdGFtcEJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ3N0YW1wLXBvcCcsICdzdGFtcC1lcnInKTtcbiAgICBpZiAoaXNFcnJvcikge1xuICAgICAgdGhpcy5zdGFtcEJhZGdlLmNsYXNzTGlzdC5hZGQoJ3N0YW1wLWVycicpO1xuICAgIH1cbiAgICAvLyBUcmlnZ2VyIHJlZmxvdyBmb3IgYW5pbWF0aW9uIHJlc3RhcnRcbiAgICB2b2lkIHRoaXMuc3RhbXBCYWRnZS5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLnN0YW1wQmFkZ2UuY2xhc3NMaXN0LmFkZCgnc3RhbXAtcG9wJyk7XG4gIH1cblxuICBzaG93RmVlZGJhY2tCYW5uZXIobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbk1zID0gMzQwMCk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyRmVlZGJhY2sudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuYmFubmVyRmVlZGJhY2suY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgIH1cbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmJhbm5lckZlZWRiYWNrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIGNsZWFyRmVlZGJhY2tCYW5uZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJGZWVkYmFjay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHN5bmMoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gU2NyZWVuIG92ZXJsYXkgc3dpdGNoaW5nXG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gdGhpcy5sYXN0U2NyZWVuKSB7XG4gICAgICB0aGlzLmxhc3RTY3JlZW4gPSBzdGF0ZS5zY3JlZW47XG4gICAgICBjb25zdCBzaG93SHVkID0gc3RhdGUuc2NyZWVuID09PSAncGxheWluZycgfHwgc3RhdGUuc2NyZWVuID09PSAncGF1c2VkJztcbiAgICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcblxuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICAgIHRoaXMub3ZlcmxheVBhdXNlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ3BhdXNlZCcpO1xuICAgICAgdGhpcy5vdmVybGF5V2F2ZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICd3YXZlX2NsZWFyJyk7XG4gICAgICB0aGlzLm92ZXJsYXlHYW1lT3Zlci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAnd2F2ZV9jbGVhcicpIHtcbiAgICAgICAgY29uc3QgbmV4dENmZyA9IGdldFdhdmVDb25maWcoc3RhdGUud2F2ZSArIDEpO1xuICAgICAgICBjb25zdCB0b3RhbEF0dGVtcHRzID0gc3RhdGUudG90YWxTb3J0ZWQgKyBzdGF0ZS50b3RhbE1pc3Rha2VzO1xuICAgICAgICBjb25zdCBhY2MgPSB0b3RhbEF0dGVtcHRzID4gMCA/IE1hdGgucm91bmQoKHN0YXRlLnRvdGFsU29ydGVkIC8gdG90YWxBdHRlbXB0cykgKiAxMDApIDogMTAwO1xuICAgICAgICB0aGlzLndhdmVLaWNrZXIudGV4dENvbnRlbnQgPSBgV2F2ZSAke3N0YXRlLndhdmV9IENsZWFyZWRgO1xuICAgICAgICB0aGlzLndhdmVUaXRsZS50ZXh0Q29udGVudCA9ICdSdW53YXkgTG9nIFN0YW1wZWQhJztcbiAgICAgICAgdGhpcy53YXZlTmV4dERlc2MudGV4dENvbnRlbnQgPSBgTmV4dDogV2F2ZSAke25leHRDZmcud2F2ZX0gXHUyMDE0ICR7bmV4dENmZy50aXRsZX0gKCR7bmV4dENmZy5zdWJ0aXRsZX0pYDtcbiAgICAgICAgdGhpcy53YXZlU3RhdFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICAgICAgdGhpcy53YXZlU3RhdEFjYy50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcbiAgICAgICAgdGhpcy53YXZlU3RhdFN0cmVhay50ZXh0Q29udGVudCA9IGB4JHtNYXRoLm1heCgxLCBzdGF0ZS5iZXN0U3RyZWFrKX1gO1xuICAgICAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5nb1N0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG4gICAgICAgIHRoaXMuZ29TdGF0V2F2ZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS53YXZlKTtcbiAgICAgICAgdGhpcy5nb1N0YXRTb3J0ZWQudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUudG90YWxTb3J0ZWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhVRCBjb3VudGVyc1xuICAgIHRoaXMuaHVkV2F2ZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS53YXZlKTtcbiAgICB0aGlzLmh1ZFByb2dyZXNzLnRleHRDb250ZW50ID0gYCR7c3RhdGUuZ2xpZGVyc1NvcnRlZH0vJHtzdGF0ZS53YXZlVGFyZ2V0fWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgeCR7TWF0aC5tYXgoMSwgc3RhdGUuc3RyZWFrKX1gO1xuXG4gICAgLy8gU2hpZWxkIGRvdHNcbiAgICBpZiAoc3RhdGUubGl2ZXMgIT09IHRoaXMubGFzdFNoaWVsZENvdW50KSB7XG4gICAgICB0aGlzLmxhc3RTaGllbGRDb3VudCA9IHN0YXRlLmxpdmVzO1xuICAgICAgdGhpcy5odWRTaGllbGRzLmlubmVySFRNTCA9ICcnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0ZS5tYXhMaXZlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgZG90LmNsYXNzTmFtZSA9ICdzaGllbGQtZG90JyArIChpID49IHN0YXRlLmxpdmVzID8gJyBsb3N0JyA6ICcnKTtcbiAgICAgICAgdGhpcy5odWRTaGllbGRzLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVG9vbCB0b2dnbGUgc3RhdGVzXG4gICAgdGhpcy5idG5QYXJhbGxlbC5jbGFzc0xpc3QudG9nZ2xlKCdvbicsIHN0YXRlLnBhcmFsbGVsU2Nhbk9uKTtcbiAgICB0aGlzLmJ0blNxdWFyZS5jbGFzc0xpc3QudG9nZ2xlKCdvbi1nb2xkJywgc3RhdGUucmlnaHRTcXVhcmVPbik7XG4gICAgdGhpcy5idG5Cb29zdC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0ZS5ib29zdEFjdGl2ZSk7XG4gICAgdGhpcy5ib29zdEZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHN0YXRlLmJvb3N0ICogMTAwKX0lYDtcblxuICAgIC8vIENyb3Nzd2luZCBiYW5uZXJcbiAgICB0aGlzLmJhbm5lcldpbmQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN0YXRlLmNyb3Nzd2luZEFjdGl2ZSB8fCBzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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QUUsR0FBRyxLQUFLLEdBQUcsR0FBRyxDQUFDO0FBQUEsVUFDM0UsQ0FBQyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxFQUFFLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxFQUFFLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFLEdBQUcsS0FBSyxHQUFHLEdBQUcsQ0FBQztBQUFBLFVBQzNFLENBQUMsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHLEdBQUcsRUFBRSxHQUFHLEtBQUssR0FBRyxHQUFHLENBQUM7QUFBQSxVQUMzRSxDQUFDLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEVBQUUsR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUUsR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxLQUFLLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDN0U7QUFDQSxlQUFPLFVBQVUsVUFBVSxTQUFTLENBQUMsR0FBRyxJQUFJO0FBQUEsTUFDOUM7QUFBQSxNQUVBLEtBQUssV0FBVztBQUVkLGNBQU0sV0FBcUI7QUFBQSxVQUN6QixDQUFDLEVBQUUsR0FBRyxHQUFHLEdBQUcsSUFBSSxHQUFHLEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxLQUFLLEdBQUcsRUFBRSxDQUFDO0FBQUE7QUFBQSxVQUNyRSxDQUFDLEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUUsR0FBRyxLQUFLLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEdBQUcsSUFBSSxDQUFDO0FBQUE7QUFBQSxVQUNyRSxDQUFDLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEVBQUUsR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUUsR0FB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
