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

  // ../tmp/pf-build-phaser-shim-wkL30t/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-wkL30t/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ObservatoryScene.ts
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

  // src/levels.ts
  var WORLD_W = 1e3;
  var WORLD_H = 640;
  var CHAMBERS = [
    // CHAMBER I: Acute Angle (< 90°)
    {
      index: 0,
      roman: "I",
      name: "The Acute Alcove",
      skillBadge: "Acute Angles (< 90\xB0)",
      goalText: "Rotate the brass mirror to form an Acute angle (< 90\xB0) and strike the crystal.",
      hintText: "An Acute angle is smaller than 90\xB0. Try aligning the protractor near 60\xB0!",
      winText: "You measured a 60\xB0 Acute angle! Acute angles are always greater than 0\xB0 and less than 90\xB0.",
      emitter: { x: 130, y: 420, dirDeg: 0, color: "gold" },
      mirrors: [
        {
          id: "m1",
          x: 640,
          y: 420,
          refBaseDeg: 180,
          arcSign: 1,
          // sweeps clockwise from 180° (West) upward toward 240° (Up-Left)
          initialAngleDeg: 115,
          targetAngleDeg: 60
        }
      ],
      // From (640, 420) along 240°: cos(240)=-0.5, sin(240)=-0.866 -> dist 260 => (510, 195)
      receivers: [{ id: "r1", x: 510, y: 195, requiredColor: "gold" }],
      walls: [
        { x: 260, y: 120, w: 72, h: 190 },
        { x: 760, y: 150, w: 72, h: 200 }
      ]
    },
    // CHAMBER II: Right Angles (= 90°)
    {
      index: 1,
      roman: "II",
      name: "Right-Angle Sanctum",
      skillBadge: "Right Angles (= 90\xB0)",
      goalText: "Use two crisp 90\xB0 Right-angle reflections to route the sunbeam around the pillar.",
      hintText: "A Right angle is exactly 90\xB0 \u2014 a square corner! Set both mirrors to 90\xB0.",
      winText: "Two perfect 90\xB0 Right angles! Right angles form square corners and bounce beams perpendicularly.",
      emitter: { x: 130, y: 180, dirDeg: 0, color: "gold" },
      mirrors: [
        {
          id: "m1",
          x: 740,
          y: 180,
          refBaseDeg: 180,
          arcSign: -1,
          // sweeps from 180° (West) down to 90° (South)
          initialAngleDeg: 55,
          targetAngleDeg: 90
        },
        {
          id: "m2",
          x: 740,
          y: 470,
          refBaseDeg: 270,
          // incoming from North
          arcSign: -1,
          // sweeps from 270° (North) left to 180° (West)
          initialAngleDeg: 125,
          targetAngleDeg: 90
        }
      ],
      receivers: [{ id: "r1", x: 240, y: 470, requiredColor: "gold" }],
      walls: [
        { x: 340, y: 270, w: 260, h: 110 }
      ]
    },
    // CHAMBER III: Obtuse Angles (> 90°)
    {
      index: 2,
      roman: "III",
      name: "The Obtuse Gallery",
      skillBadge: "Obtuse Angles (> 90\xB0)",
      goalText: "Open the first mirror wide to an Obtuse angle (> 90\xB0) to clear the temple wall.",
      hintText: "An Obtuse angle is wider than 90\xB0 and less than 180\xB0. Aim Mirror 1 around 130\xB0!",
      winText: "Brilliant! Mirror 1 used a 130\xB0 Obtuse angle to reach Mirror 2, then a 70\xB0 Acute angle hit the crystal.",
      emitter: { x: 120, y: 460, dirDeg: 0, color: "gold" },
      mirrors: [
        {
          id: "m1",
          x: 380,
          y: 460,
          refBaseDeg: 180,
          arcSign: 1,
          // 180 + 130 = 310° (Up-Right)
          initialAngleDeg: 75,
          targetAngleDeg: 130
        },
        {
          // From (380, 460) along 310° (cos=0.6428, sin=-0.7660), dist 350 => (605, 192)
          id: "m2",
          x: 605,
          y: 192,
          refBaseDeg: 130,
          // incoming was 310°, so back-ref is 130°
          arcSign: -1,
          // 130 - 70 = 60° (Down-Right)
          initialAngleDeg: 115,
          targetAngleDeg: 70
        }
      ],
      // From (605, 192) along 60° (cos=0.5, sin=0.866), dist 290 => (750, 443)
      receivers: [{ id: "r1", x: 750, y: 443, requiredColor: "gold" }],
      walls: [
        { x: 520, y: 390, w: 96, h: 160 },
        { x: 220, y: 150, w: 96, h: 160 }
      ]
    },
    // CHAMBER IV: Additive Angles in a 90° Corner
    {
      index: 3,
      roman: "IV",
      name: "Corner of Ninety",
      skillBadge: "Additive 90\xB0 Corners",
      goalText: "Solve the unknown adjacent angle inside the carved 90\xB0 corner: 35\xB0 + ? = 90\xB0.",
      hintText: "Subtract the known 35\xB0 sector from the 90\xB0 right corner: 90\xB0 - 35\xB0 = 55\xB0.",
      winText: "Spot on! 35\xB0 + 55\xB0 = 90\xB0. Adjacent angles inside a right angle always add up to 90\xB0.",
      emitter: { x: 130, y: 460, dirDeg: 0, color: "gold" },
      mirrors: [
        {
          id: "m1",
          x: 680,
          y: 460,
          refBaseDeg: 180,
          arcSign: 1,
          // 180 + 55 = 235° (Up-Left)
          initialAngleDeg: 25,
          targetAngleDeg: 55
        }
      ],
      // From (680, 460) along 235° (cos=-0.5736, sin=-0.8192), dist 340 => (485, 181)
      receivers: [{ id: "r1", x: 485, y: 181, requiredColor: "gold" }],
      walls: [
        { x: 250, y: 140, w: 80, h: 200 },
        { x: 750, y: 170, w: 80, h: 220 }
      ],
      clues: [
        {
          mirrorId: "m1",
          totalDeg: 90,
          knownDeg: 35,
          unknownDeg: 55,
          startDeg: 180,
          arcSign: 1,
          equationLabel: "35\xB0 + ? = 90\xB0"
        }
      ]
    },
    // CHAMBER V: Additive Angles on a 180° Straight Line
    {
      index: 4,
      roman: "V",
      name: "The Straight-Line Arch",
      skillBadge: "Additive 180\xB0 Lines",
      goalText: "Solve for the unknown angle along the 180\xB0 straight arch: 115\xB0 + ? = 180\xB0.",
      hintText: "A straight line measures 180\xB0. Compute 180\xB0 - 115\xB0 = 65\xB0 for Mirror 1, then bounce into the crystal!",
      winText: "Masterful! 115\xB0 + 65\xB0 = 180\xB0. Supplementary angles along a straight line always sum to 180\xB0.",
      emitter: { x: 130, y: 480, dirDeg: 0, color: "gold" },
      mirrors: [
        {
          id: "m1",
          x: 560,
          y: 480,
          refBaseDeg: 180,
          arcSign: 1,
          // 180 + 65 = 245° (Up-Left)
          initialAngleDeg: 120,
          targetAngleDeg: 65
        },
        {
          // From (560, 480) along 245° (cos=-0.4226, sin=-0.9063), dist 320 => (425, 190)
          id: "m2",
          x: 425,
          y: 190,
          refBaseDeg: 65,
          // incoming was 245°, back-ref is 65°
          arcSign: -1,
          // 65 - 65 = 0° (East)
          initialAngleDeg: 110,
          targetAngleDeg: 65
        }
      ],
      // From (425, 190) along 0° (East), dist 375 => (800, 190)
      receivers: [{ id: "r1", x: 800, y: 190, requiredColor: "gold" }],
      walls: [
        { x: 640, y: 270, w: 170, h: 80 }
      ],
      clues: [
        {
          mirrorId: "m1",
          totalDeg: 180,
          knownDeg: 115,
          unknownDeg: 65,
          startDeg: 180,
          arcSign: 1,
          equationLabel: "115\xB0 + ? = 180\xB0"
        }
      ]
    },
    // CHAMBER VI: Prism-Splitting Double Reflector
    {
      index: 5,
      roman: "VI",
      name: "Twin Prism Vault",
      skillBadge: "Prism Splitters",
      goalText: "Align the crystal prism splitter so its two rainbow rays strike both receivers at once!",
      hintText: "The prism splits one beam into two rays 120\xB0 apart. Set the prism angle to 120\xB0 (Obtuse) so both rays strike the crystals!",
      winText: "Dazzling! Setting the prism to 120\xB0 (Obtuse) sent twin rays at 300\xB0 and 60\xB0, awakening both crystals at once!",
      emitter: { x: 130, y: 340, dirDeg: 0, color: "gold" },
      mirrors: [
        {
          id: "p1",
          x: 460,
          y: 340,
          refBaseDeg: 180,
          arcSign: 1,
          initialAngleDeg: 75,
          targetAngleDeg: 120,
          isPrism: true,
          splitOffsetDeg: 120
        }
      ],
      // Primary from (460, 340) along 300° (0.5, -0.866), dist 220 => (570, 149)
      // Secondary from (460, 340) along 60° (0.5, +0.866), dist 220 => (570, 531)
      receivers: [
        { id: "r1", x: 570, y: 149, requiredColor: "gold" },
        { id: "r2", x: 570, y: 531, requiredColor: "gold" }
      ],
      walls: [
        { x: 740, y: 260, w: 90, h: 160 }
      ]
    },
    // CHAMBER VII: Moving Cloud Banks & Stained Glass Panels
    {
      index: 6,
      roman: "VII",
      name: "Cloud & Stained Glass Spire",
      skillBadge: "Filters & Timing",
      goalText: "Pass the sunbeam through the ruby stained glass and time your shot between drifting clouds!",
      hintText: "Wait for the cloud bank to drift clear, then set Mirror 1 to 90\xB0 (Right) through the ruby glass and Mirror 2 to 65\xB0 (Acute)!",
      winText: "Perfect timing and geometry! The ruby stained glass filtered the beam to match the ruby crystal.",
      emitter: { x: 130, y: 180, dirDeg: 0, color: "gold" },
      mirrors: [
        {
          id: "m1",
          x: 420,
          y: 180,
          refBaseDeg: 180,
          arcSign: -1,
          // 180 - 90 = 90° (South)
          initialAngleDeg: 50,
          targetAngleDeg: 90
        },
        {
          id: "m2",
          x: 420,
          y: 470,
          refBaseDeg: 270,
          arcSign: 1,
          // 270 + 65 = 335° (Up-Right)
          initialAngleDeg: 115,
          targetAngleDeg: 65
        }
      ],
      receivers: [{ id: "r1", x: 764, y: 309, requiredColor: "ruby" }],
      walls: [
        { x: 560, y: 150, w: 72, h: 130 }
      ],
      stainedGlass: [
        // Sits horizontally across the vertical beam from m1(420,180) to m2(420,470)
        { id: "sg1", x1: 350, y1: 325, x2: 490, y2: 325, color: "ruby" }
      ],
      clouds: [
        // Drifts vertically across the path between m2(420,470) and r1(764,309)
        {
          id: "c1",
          x1: 590,
          y1: 230,
          x2: 590,
          y2: 520,
          radiusX: 52,
          radiusY: 34,
          speed: 0.14,
          phase: 0.1
        }
      ]
    },
    // CHAMBER VIII: Grand Clockwork Observatory (Rotating Pillar Gear + Prism + Stained Glass + Cloud + 180° Clue)
    {
      index: 7,
      roman: "VIII",
      name: "Grand Clockwork Observatory",
      skillBadge: "Master Observatory",
      goalText: "Solve the 180\xB0 gear-mounted mirror, split through the prism, filter sapphire light, and dodge the cloud!",
      hintText: "On Mirror 1, solve 50\xB0 + ? = 180\xB0 (130\xB0) and fire when the brass gear aligns! Set the Prism to 130\xB0.",
      winText: "Grand Light-Keeper! You mastered acute, right, obtuse, and additive angles across the entire observatory!",
      emitter: { x: 110, y: 470, dirDeg: 0, color: "gold" },
      gears: [
        {
          id: "g1",
          cx: 350,
          cy: 470,
          radius: 68,
          mountRadius: 34,
          centerAngleRad: 0,
          // When angleRad == 0, mount is at (384, 470) right on y=470!
          swingRad: 0.55,
          speed: 0.55,
          phase: 0
        }
      ],
      mirrors: [
        {
          id: "m1",
          x: 384,
          y: 470,
          refBaseDeg: 180,
          arcSign: 1,
          // Wait: if incoming is East (0°), refBase=180°. To go Up-Right to prism at (560, 260):
          // dx = 176, dy = -210 -> atan2(-210, 176) = -50° = 310°!
          // 310° - 180° = 130° (Obtuse)! And on a 180° straight arch: 50° + ? = 180° => ? = 130°!
          initialAngleDeg: 85,
          targetAngleDeg: 130,
          gearId: "g1",
          gearAngleOffset: 0
        },
        {
          // From (384, 470) along 310° (cos=0.6428, sin=-0.7660), dist 274 => (560, 260)
          id: "p1",
          x: 560,
          y: 260,
          refBaseDeg: 130,
          // back toward m1
          arcSign: -1,
          // 130 - 130 = 0° (East), split +70° => 70° (Down-Right)
          initialAngleDeg: 70,
          targetAngleDeg: 130,
          isPrism: true,
          splitOffsetDeg: 70
        }
      ],
      receivers: [
        { id: "r1", x: 830, y: 260, requiredColor: "sapphire" },
        { id: "r2", x: 647, y: 500, requiredColor: "gold" }
      ],
      walls: [
        { x: 190, y: 150, w: 80, h: 170 }
      ],
      stainedGlass: [
        { id: "sg1", x1: 700, y1: 195, x2: 700, y2: 325, color: "sapphire" }
      ],
      clouds: [
        {
          id: "c1",
          x1: 745,
          y1: 145,
          x2: 745,
          y2: 390,
          radiusX: 46,
          radiusY: 32,
          speed: 0.13,
          phase: 0.45
        }
      ],
      clues: [
        {
          mirrorId: "m1",
          totalDeg: 180,
          knownDeg: 50,
          unknownDeg: 130,
          startDeg: 180,
          arcSign: 1,
          equationLabel: "50\xB0 + ? = 180\xB0"
        }
      ]
    }
  ];

  // src/geometry.ts
  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;
  function normDeg(deg) {
    let d = deg % 360;
    if (d < 0) d += 360;
    return d;
  }
  function classifyAngle(deg) {
    const rounded = Math.round(deg);
    if (rounded === 90) return "right";
    if (rounded === 180) return "straight";
    if (rounded < 90) return "acute";
    return "obtuse";
  }
  function formatAngleClass(cls) {
    switch (cls) {
      case "acute":
        return "Acute";
      case "right":
        return "Right";
      case "obtuse":
        return "Obtuse";
      case "straight":
        return "Straight";
    }
  }
  function getMirrorOutgoingDeg(mirror) {
    return normDeg(mirror.config.refBaseDeg + mirror.config.arcSign * mirror.angleDeg);
  }
  function getMirrorNormalDeg(mirror) {
    return normDeg(mirror.config.refBaseDeg + mirror.config.arcSign * (mirror.angleDeg * 0.5));
  }
  function dirFromDeg(deg) {
    const r = deg * DEG2RAD;
    return { x: Math.cos(r), y: Math.sin(r) };
  }
  function intersectRayCircle(ox, oy, dx, dy, cx, cy, r, minT = 2) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtD = Math.sqrt(disc);
    const t1 = (-b - sqrtD) * 0.5;
    if (t1 > minT) return t1;
    const t2 = (-b + sqrtD) * 0.5;
    if (t2 > minT) return t2;
    return null;
  }
  function intersectRayEllipse(ox, oy, dx, dy, cx, cy, rx, ry, minT = 2) {
    const sx = (ox - cx) / rx;
    const sy = (oy - cy) / ry;
    const vdx = dx / rx;
    const vdy = dy / ry;
    const a = vdx * vdx + vdy * vdy;
    const b = 2 * (sx * vdx + sy * vdy);
    const c = sx * sx + sy * sy - 1;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const sqrtD = Math.sqrt(disc);
    const t1 = (-b - sqrtD) / (2 * a);
    if (t1 > minT) return t1;
    const t2 = (-b + sqrtD) / (2 * a);
    if (t2 > minT) return t2;
    return null;
  }
  function intersectRayRect(ox, oy, dx, dy, rect, minT = 2) {
    let tmin = -Infinity;
    let tmax = Infinity;
    if (Math.abs(dx) > 1e-8) {
      const tx1 = (rect.x - ox) / dx;
      const tx2 = (rect.x + rect.w - ox) / dx;
      tmin = Math.max(tmin, Math.min(tx1, tx2));
      tmax = Math.min(tmax, Math.max(tx1, tx2));
    } else if (ox < rect.x || ox > rect.x + rect.w) {
      return null;
    }
    if (Math.abs(dy) > 1e-8) {
      const ty1 = (rect.y - oy) / dy;
      const ty2 = (rect.y + rect.h - oy) / dy;
      tmin = Math.max(tmin, Math.min(ty1, ty2));
      tmax = Math.min(tmax, Math.max(ty1, ty2));
    } else if (oy < rect.y || oy > rect.y + rect.h) {
      return null;
    }
    if (tmax < Math.max(tmin, minT)) return null;
    return tmin > minT ? tmin : tmax;
  }
  function intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2, minT = 2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-8) return null;
    const qpx = x1 - ox;
    const qpy = y1 - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;
    if (t > minT && u >= 0 && u <= 1) {
      return t;
    }
    return null;
  }
  function intersectChamberBounds(ox, oy, dx, dy) {
    const pad = 26;
    let best = 2e3;
    if (dx < -1e-6) best = Math.min(best, (pad - ox) / dx);
    if (dx > 1e-6) best = Math.min(best, (WORLD_W - pad - ox) / dx);
    if (dy < -1e-6) best = Math.min(best, (pad - oy) / dy);
    if (dy > 1e-6) best = Math.min(best, (WORLD_H - pad - oy) / dy);
    return Math.max(10, best);
  }
  function traceSunbeams(chamber, mirrors, clouds) {
    const segments = [];
    const hitReceiverSet = /* @__PURE__ */ new Set();
    const wrongColorHits = [];
    let blockedByCloud = false;
    let hitBackface = false;
    const startDir = dirFromDeg(chamber.emitter.dirDeg);
    const queue = [
      {
        ox: chamber.emitter.x + startDir.x * 28,
        oy: chamber.emitter.y + startDir.y * 28,
        dx: startDir.x,
        dy: startDir.y,
        color: chamber.emitter.color,
        bounces: 0
      }
    ];
    const MAX_BOUNCES = 8;
    const MIRROR_HIT_R = 27;
    const RECEIVER_HIT_R = 30;
    while (queue.length > 0) {
      const ray = queue.shift();
      if (ray.bounces > MAX_BOUNCES) continue;
      let bestT = intersectChamberBounds(ray.ox, ray.oy, ray.dx, ray.dy);
      let hitType = "bounds";
      let hitMirror = null;
      let hitReceiverId = null;
      let hitGlassColor = null;
      for (const wall of chamber.walls) {
        const t = intersectRayRect(ray.ox, ray.oy, ray.dx, ray.dy, wall, 2);
        if (t !== null && t < bestT) {
          bestT = t;
          hitType = "wall";
        }
      }
      for (const cloud of clouds) {
        const t = intersectRayEllipse(
          ray.ox,
          ray.oy,
          ray.dx,
          ray.dy,
          cloud.x,
          cloud.y,
          cloud.config.radiusX,
          cloud.config.radiusY,
          2
        );
        if (t !== null && t < bestT) {
          bestT = t;
          hitType = "cloud";
        }
      }
      if (chamber.stainedGlass) {
        for (const glass of chamber.stainedGlass) {
          const t = intersectRaySegment(
            ray.ox,
            ray.oy,
            ray.dx,
            ray.dy,
            glass.x1,
            glass.y1,
            glass.x2,
            glass.y2,
            4
          );
          if (t !== null && t < bestT) {
            bestT = t;
            hitType = "glass";
            hitGlassColor = glass.color;
          }
        }
      }
      for (const mirror of mirrors) {
        if (mirror.config.id === ray.ignoreMirrorId) continue;
        const t = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, mirror.x, mirror.y, MIRROR_HIT_R, 6);
        if (t !== null && t < bestT) {
          bestT = t;
          hitType = "mirror";
          hitMirror = mirror;
        }
      }
      for (const rec of chamber.receivers) {
        const t = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, rec.x, rec.y, RECEIVER_HIT_R, 6);
        if (t !== null && t < bestT) {
          bestT = t;
          hitType = "receiver";
          hitReceiverId = rec.id;
        }
      }
      let ex = ray.ox + ray.dx * bestT;
      let ey = ray.oy + ray.dy * bestT;
      if (hitType === "mirror" && hitMirror) {
        ex = hitMirror.x;
        ey = hitMirror.y;
        const normal = dirFromDeg(getMirrorNormalDeg(hitMirror));
        const dot = ray.dx * normal.x + ray.dy * normal.y;
        if (dot >= -0.05) {
          hitBackface = true;
          segments.push({
            x1: ray.ox,
            y1: ray.oy,
            x2: ex,
            y2: ey,
            color: ray.color,
            endReason: "backface"
          });
          continue;
        }
        const rx = ray.dx - 2 * dot * normal.x;
        const ry = ray.dy - 2 * dot * normal.y;
        const rLen = Math.hypot(rx, ry) || 1;
        const rdx = rx / rLen;
        const rdy = ry / rLen;
        segments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ex,
          y2: ey,
          color: ray.color,
          endReason: hitMirror.config.isPrism ? "prism" : "mirror"
        });
        queue.push({
          ox: ex,
          oy: ey,
          dx: rdx,
          dy: rdy,
          color: ray.color,
          bounces: ray.bounces + 1,
          ignoreMirrorId: hitMirror.config.id
        });
        if (hitMirror.config.isPrism && hitMirror.config.splitOffsetDeg) {
          const primaryDeg = Math.atan2(rdy, rdx) * RAD2DEG;
          const splitDir = dirFromDeg(normDeg(primaryDeg + hitMirror.config.splitOffsetDeg));
          queue.push({
            ox: ex,
            oy: ey,
            dx: splitDir.x,
            dy: splitDir.y,
            color: ray.color,
            bounces: ray.bounces + 1,
            ignoreMirrorId: hitMirror.config.id
          });
        }
      } else if (hitType === "glass" && hitGlassColor) {
        segments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ex,
          y2: ey,
          color: ray.color,
          endReason: "mirror"
        });
        queue.push({
          ox: ex + ray.dx * 2,
          oy: ey + ray.dy * 2,
          dx: ray.dx,
          dy: ray.dy,
          color: hitGlassColor,
          bounces: ray.bounces + 1
        });
      } else if (hitType === "receiver" && hitReceiverId) {
        const rec = chamber.receivers.find((r) => r.id === hitReceiverId);
        ex = rec.x;
        ey = rec.y;
        segments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ex,
          y2: ey,
          color: ray.color,
          endReason: "receiver"
        });
        if (rec.requiredColor === ray.color) {
          hitReceiverSet.add(rec.id);
        } else {
          wrongColorHits.push({ receiverId: rec.id, got: ray.color, want: rec.requiredColor });
        }
      } else if (hitType === "cloud") {
        blockedByCloud = true;
        segments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ex,
          y2: ey,
          color: ray.color,
          endReason: "cloud"
        });
      } else {
        segments.push({
          x1: ray.ox,
          y1: ray.oy,
          x2: ex,
          y2: ey,
          color: ray.color,
          endReason: hitType === "wall" ? "wall" : "bounds"
        });
      }
    }
    return {
      segments,
      hitReceiverIds: Array.from(hitReceiverSet),
      wrongColorHits,
      blockedByCloud,
      hitBackface
    };
  }

  // src/ui.ts
  var ObservatoryUI = class {
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    chamberTitle = document.getElementById("hud-chamber-title");
    chamberGoal = document.getElementById("hud-chamber-goal");
    angleDegEl = document.getElementById("angle-deg");
    angleClassEl = document.getElementById("angle-class");
    hintToast = document.getElementById("hint-toast");
    btnMute = document.getElementById("btn-mute");
    winModal = document.getElementById("win-modal");
    winEyebrow = document.getElementById("win-eyebrow");
    winTitle = document.getElementById("win-title");
    winSummary = document.getElementById("win-summary");
    btnNext = document.getElementById("btn-next");
    levelsModal = document.getElementById("levels-modal");
    levelGrid = document.getElementById("level-grid");
    toastTimer = null;
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      document.getElementById("btn-minus-5").addEventListener("click", () => this.callbacks.onStepAngle(-5));
      document.getElementById("btn-minus-1").addEventListener("click", () => this.callbacks.onStepAngle(-1));
      document.getElementById("btn-plus-1").addEventListener("click", () => this.callbacks.onStepAngle(1));
      document.getElementById("btn-plus-5").addEventListener("click", () => this.callbacks.onStepAngle(5));
      document.getElementById("btn-fire").addEventListener("click", () => this.callbacks.onFire());
      document.getElementById("btn-reset").addEventListener("click", () => this.callbacks.onReset());
      document.getElementById("btn-replay").addEventListener("click", () => {
        this.hideWinModal();
        this.callbacks.onReplayChamber();
      });
      this.btnNext.addEventListener("click", () => {
        this.hideWinModal();
        this.callbacks.onNextChamber();
      });
      document.getElementById("btn-chambers").addEventListener("click", () => {
        this.levelsModal.classList.remove("hidden");
      });
      document.getElementById("btn-close-levels").addEventListener("click", () => {
        this.levelsModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
    }
    setReady() {
      this.btnStart.disabled = false;
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.hideWinModal();
      this.levelsModal.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    updateChamberInfo(chamber, completed) {
      this.chamberTitle.textContent = `Chamber ${chamber.roman}: ${chamber.name}`;
      this.chamberGoal.textContent = chamber.goalText;
      this.rebuildLevelGrid(chamber.index, completed);
    }
    updateAngleReadout(angleDeg) {
      const rounded = Math.round(angleDeg);
      const cls = classifyAngle(rounded);
      this.angleDegEl.textContent = `${rounded}\xB0`;
      this.angleClassEl.textContent = formatAngleClass(cls);
      this.angleClassEl.className = `angle-class-tag ${cls}`;
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    showHint(message, durationMs = 3600) {
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.hintToast.textContent = message;
      this.hintToast.classList.add("visible");
      this.toastTimer = window.setTimeout(() => {
        this.hintToast.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    clearHint() {
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
        this.toastTimer = null;
      }
      this.hintToast.classList.remove("visible");
    }
    showWinModal(chamber, isFinal) {
      this.winEyebrow.textContent = isFinal ? "Observatory Mastered" : "Crystal Awakened";
      this.winTitle.textContent = isFinal ? "All Chambers Complete!" : `Chamber ${chamber.roman} Cleared!`;
      this.winSummary.textContent = chamber.winText;
      this.btnNext.textContent = isFinal ? "Play From Chamber I" : "Next Chamber";
      this.winModal.classList.remove("hidden");
    }
    hideWinModal() {
      this.winModal.classList.add("hidden");
    }
    rebuildLevelGrid(activeIndex, completed) {
      this.levelGrid.innerHTML = "";
      for (const c of CHAMBERS) {
        const btn = document.createElement("button");
        btn.className = "level-btn";
        if (c.index === activeIndex) btn.classList.add("active");
        if (completed.has(c.index)) btn.classList.add("completed");
        const head = document.createElement("div");
        head.className = "level-btn-head";
        const titleSpan = document.createElement("span");
        titleSpan.textContent = `${c.roman}. ${c.name}`;
        const statusSpan = document.createElement("span");
        statusSpan.textContent = completed.has(c.index) ? "\u2605" : "";
        statusSpan.style.color = "#38d39f";
        head.appendChild(titleSpan);
        head.appendChild(statusSpan);
        const skill = document.createElement("div");
        skill.className = "level-btn-skill";
        skill.textContent = c.skillBadge;
        btn.appendChild(head);
        btn.appendChild(skill);
        btn.addEventListener("click", () => {
          this.levelsModal.classList.add("hidden");
          this.hideWinModal();
          this.callbacks.onSelectChamber(c.index);
        });
        this.levelGrid.appendChild(btn);
      }
    }
  };

  // src/scenes/ObservatoryScene.ts
  var BEAM_HEX = {
    gold: { outer: 16758835, core: 16770170, inner: 16777215 },
    ruby: { outer: 16722517, core: 16740493, inner: 16768228 },
    sapphire: { outer: 2001151, core: 7390463, inner: 14939391 },
    emerald: { outer: 1096065, core: 7268279, inner: 15531509 }
  };
  var RECEIVER_TINT = {
    gold: 16769162,
    ruby: 16739208,
    sapphire: 7259647,
    emerald: 6746805
  };
  var ObservatoryScene = class extends import_phaser.default.Scene {
    ui;
    audio;
    audioLoaded = false;
    bgmStarted = false;
    screenMode = "title";
    chamberIndex = 0;
    completedChambers = /* @__PURE__ */ new Set();
    score = 0;
    chamber;
    mirrors = [];
    clouds = [];
    gears = [];
    selectedMirrorId = null;
    draggingMirrorId = null;
    // Display objects recreated per chamber
    floorTile;
    worldGroup;
    clueGraphics;
    glassGraphics;
    beamGraphics;
    protractorGraphics;
    protractorLabels = [];
    clueLabels = [];
    sparklesGraphics;
    mirrorSprites = /* @__PURE__ */ new Map();
    receiverSprites = /* @__PURE__ */ new Map();
    receiverHalos = /* @__PURE__ */ new Map();
    cloudSprites = /* @__PURE__ */ new Map();
    gearSprites = /* @__PURE__ */ new Map();
    emitterGlow;
    // Beam animation state
    activeTrace = null;
    beamProgress = 0;
    // 0..1 extends smoothly when fired
    beamFadeTimer = 0;
    beamPersistent = false;
    chamberCleared = false;
    simTime = 0;
    // Sparkle particles
    sparkles = [];
    resizeHandler;
    constructor() {
      super("ObservatoryScene");
    }
    preload() {
      this.load.image("floor", "assets/backgrounds/observatory_floor.png");
      this.load.image("mirror_brass", "assets/sprites/mirror_brass.png");
      this.load.image("prism_splitter", "assets/sprites/prism_splitter.png");
      this.load.image("sun_emitter", "assets/sprites/sun_emitter.png");
      this.load.image("crystal_receiver", "assets/sprites/crystal_receiver.png");
      this.load.image("pillar_gear", "assets/sprites/pillar_gear.png");
      this.load.image("cloud_bank", "assets/sprites/cloud_bank.png");
      this.load.image("sandstone_block", "assets/sprites/sandstone_block.png");
    }
    create() {
      this.screenMode = "title";
      this.chamberCleared = false;
      this.activeTrace = null;
      this.draggingMirrorId = null;
      this.sparkles = [];
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "protractor_prism_mute",
        defaultSfxMinGapMs: 35
      });
      this.ui = new ObservatoryUI({
        onStart: () => this.startGame(),
        onStepAngle: (delta) => this.stepSelectedAngle(delta),
        onFire: () => this.fireBeam(),
        onReset: () => this.loadChamber(this.chamberIndex),
        onSelectChamber: (idx) => {
          this.unlockAndPlayBgm();
          this.screenMode = "playing";
          this.ui.showGameplay();
          this.loadChamber(idx);
        },
        onNextChamber: () => {
          const nextIdx = (this.chamberIndex + 1) % CHAMBERS.length;
          this.loadChamber(nextIdx);
        },
        onReplayChamber: () => this.loadChamber(this.chamberIndex),
        onToggleMute: () => {
          this.unlockAndPlayBgm();
          const muted = this.audio.toggleMute();
          this.ui.updateMuteButton(muted);
        }
      });
      this.ui.updateMuteButton(this.audio.isMuted());
      this.floorTile = this.add.tileSprite(WORLD_W / 2, WORLD_H / 2, WORLD_W + 800, WORLD_H + 800, "floor").setTint(14271134).setDepth(0);
      const frameGfx = this.add.graphics().setDepth(1);
      frameGfx.fillStyle(1314055, 0.55);
      frameGfx.fillRect(-400, -400, WORLD_W + 800, 424);
      frameGfx.fillRect(-400, WORLD_H - 24, WORLD_W + 800, 424);
      frameGfx.fillRect(-400, 24, 424, WORLD_H - 48);
      frameGfx.fillRect(WORLD_W - 24, 24, 424, WORLD_H - 48);
      frameGfx.lineStyle(4, 13935690, 0.9);
      frameGfx.strokeRect(24, 24, WORLD_W - 48, WORLD_H - 48);
      frameGfx.lineStyle(1.5, 16770206, 0.45);
      frameGfx.strokeRect(30, 30, WORLD_W - 60, WORLD_H - 60);
      this.worldGroup = this.add.container(0, 0).setDepth(5);
      this.clueGraphics = this.add.graphics().setDepth(6);
      this.glassGraphics = this.add.graphics().setDepth(14);
      this.beamGraphics = this.add.graphics().setDepth(22);
      this.protractorGraphics = this.add.graphics().setDepth(26);
      this.sparklesGraphics = this.add.graphics().setDepth(30);
      this.protractorLabels = [];
      for (let i = 0; i <= 6; i++) {
        const deg = i * 30;
        const lbl = this.add.text(0, 0, `${deg}\xB0`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#ffe9a8",
          stroke: "#1a1007",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(28).setVisible(false);
        this.protractorLabels.push(lbl);
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screenMode !== "playing" || this.chamberCleared) return;
        this.unlockAndPlayBgm();
        const wx = pointer.worldX;
        const wy = pointer.worldY;
        let clickedMirror = null;
        let bestDist = 54;
        for (const m of this.mirrors) {
          const d = import_phaser.default.Math.Distance.Between(wx, wy, m.x, m.y);
          if (d < bestDist) {
            bestDist = d;
            clickedMirror = m;
          }
        }
        if (clickedMirror) {
          this.selectMirror(clickedMirror.config.id);
          this.draggingMirrorId = clickedMirror.config.id;
          this.playSfxSafe("ui_click", 0.5);
          return;
        }
        const selected = this.getSelectedMirror();
        if (selected) {
          const d = import_phaser.default.Math.Distance.Between(wx, wy, selected.x, selected.y);
          if (d >= 40 && d <= 145) {
            this.draggingMirrorId = selected.config.id;
            this.updateMirrorFromPointer(selected, wx, wy);
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingMirrorId || !pointer.isDown || this.screenMode !== "playing") return;
        const m = this.mirrors.find((item) => item.config.id === this.draggingMirrorId);
        if (!m) return;
        this.updateMirrorFromPointer(m, pointer.worldX, pointer.worldY);
      });
      this.input.on("pointerup", () => {
        this.draggingMirrorId = null;
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screenMode === "title") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.startGame();
          }
          return;
        }
        if (this.screenMode !== "playing") return;
        if (ev.code === "ArrowLeft" || ev.code === "KeyA") {
          this.stepSelectedAngle(ev.shiftKey ? -5 : -1);
        } else if (ev.code === "ArrowRight" || ev.code === "KeyD") {
          this.stepSelectedAngle(ev.shiftKey ? 5 : 1);
        } else if (ev.code === "Tab") {
          ev.preventDefault();
          this.cycleMirror();
        } else if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          if (!this.chamberCleared) this.fireBeam();
        } else if (ev.code === "KeyR") {
          this.loadChamber(this.chamberIndex);
        }
      });
      this.resizeHandler = () => this.applyCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
      });
      this.applyCameraLayout();
      this.loadChamber(0);
      this.activeTrace = traceSunbeams(this.chamber, this.mirrors, this.clouds);
      this.beamProgress = 1;
      this.beamPersistent = true;
      this.ui.setReady();
      this.exposeWindowHandle();
      loadState("observatory_progress", { completedChambers: [], lastChamber: 0 }).then((saved) => {
        if (saved && Array.isArray(saved.completedChambers)) {
          for (const idx of saved.completedChambers) {
            if (typeof idx === "number" && idx >= 0 && idx < CHAMBERS.length) {
              this.completedChambers.add(idx);
            }
          }
          this.score = this.completedChambers.size * 100;
          this.ui.updateChamberInfo(this.chamber, this.completedChambers);
        }
      });
    }
    applyCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width || 1280;
      const vh = this.scale.height || 720;
      const compact = vh < 480 || vw < 860;
      const topSafe = compact ? 58 : 78;
      const bottomSafe = compact ? 62 : 78;
      const sideSafe = compact ? 14 : 24;
      const availW = Math.max(300, vw - sideSafe * 2);
      const availH = Math.max(200, vh - topSafe - bottomSafe);
      const zoom = Math.min(availW / WORLD_W, availH / WORLD_H);
      cam.setZoom(zoom);
      const verticalOffsetPx = (topSafe - bottomSafe) * 0.5;
      cam.centerOn(WORLD_W / 2, WORLD_H / 2 - verticalOffsetPx / zoom);
    }
    async unlockAndPlayBgm() {
      this.audio.unlock();
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        await this.audio.load({
          bgm: "assets/audio/observatory_bgm.mp3",
          brass_tick: "assets/audio/brass_tick.wav",
          beam_fire: "assets/audio/beam_fire.wav",
          beam_fizzle: "assets/audio/beam_fizzle.wav",
          crystal_hit: "assets/audio/crystal_hit.wav",
          chamber_win: "assets/audio/chamber_win.wav",
          ui_click: "assets/audio/ui_click.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfxSafe(key, volume = 0.7, jitter = 0) {
      if (!this.audioLoaded) return;
      this.audio.playSfx(key, { volume, jitter });
    }
    startGame() {
      this.unlockAndPlayBgm();
      this.playSfxSafe("ui_click", 0.7);
      this.screenMode = "playing";
      this.ui.showGameplay();
      this.loadChamber(this.chamberIndex);
    }
    loadChamber(index) {
      const safeIdx = import_phaser.default.Math.Clamp(index, 0, CHAMBERS.length - 1);
      this.chamberIndex = safeIdx;
      this.chamber = CHAMBERS[safeIdx];
      this.chamberCleared = false;
      this.activeTrace = null;
      this.beamProgress = 0;
      this.beamFadeTimer = 0;
      this.beamPersistent = false;
      this.draggingMirrorId = null;
      this.ui.clearHint();
      this.ui.hideWinModal();
      this.worldGroup.removeAll(true);
      this.mirrorSprites.clear();
      this.receiverSprites.clear();
      this.receiverHalos.clear();
      this.cloudSprites.clear();
      this.gearSprites.clear();
      for (const lbl of this.clueLabels) lbl.destroy();
      this.clueLabels = [];
      this.gears = (this.chamber.gears || []).map((g) => ({
        config: g,
        angleRad: g.centerAngleRad + Math.sin(g.phase) * g.swingRad
      }));
      for (const g of this.gears) {
        const trackGfx = this.add.graphics();
        trackGfx.lineStyle(2, 16042084, 0.35);
        trackGfx.strokeCircle(g.config.cx, g.config.cy, g.config.mountRadius);
        const nx = g.config.cx + Math.cos(g.config.centerAngleRad) * g.config.mountRadius;
        const ny = g.config.cy + Math.sin(g.config.centerAngleRad) * g.config.mountRadius;
        trackGfx.fillStyle(16770170, 0.85);
        trackGfx.fillCircle(nx, ny, 6);
        this.worldGroup.add(trackGfx);
        const spr = this.add.image(g.config.cx, g.config.cy, "pillar_gear").setDisplaySize(g.config.radius * 2, g.config.radius * 2);
        this.worldGroup.add(spr);
        this.gearSprites.set(g.config.id, spr);
      }
      for (const w of this.chamber.walls) {
        const shadow = this.add.rectangle(w.x + w.w / 2 + 5, w.y + w.h / 2 + 6, w.w, w.h, 985349, 0.45).setOrigin(0.5);
        this.worldGroup.add(shadow);
        const blockSize = Math.min(84, Math.min(w.w, w.h));
        const cols = Math.max(1, Math.round(w.w / blockSize));
        const rows = Math.max(1, Math.round(w.h / blockSize));
        const cw = w.w / cols;
        const ch = w.h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const blk = this.add.image(w.x + (c + 0.5) * cw, w.y + (r + 0.5) * ch, "sandstone_block").setDisplaySize(cw + 1, ch + 1);
            this.worldGroup.add(blk);
          }
        }
      }
      const em = this.chamber.emitter;
      const emShadow = this.add.circle(em.x + 3, em.y + 4, 34, 985092, 0.45);
      const emSprite = this.add.image(em.x, em.y, "sun_emitter").setDisplaySize(72, 72).setRotation(em.dirDeg * DEG2RAD);
      const emDir = dirFromDeg(em.dirDeg);
      this.emitterGlow = this.add.circle(em.x + emDir.x * 26, em.y + emDir.y * 26, 9, 16770170, 0.85);
      this.worldGroup.add([emShadow, emSprite, this.emitterGlow]);
      for (const rec of this.chamber.receivers) {
        const halo = this.add.circle(rec.x, rec.y, 34, RECEIVER_TINT[rec.requiredColor], 0.22);
        halo.setStrokeStyle(2.5, RECEIVER_TINT[rec.requiredColor], 0.85);
        const spr = this.add.image(rec.x, rec.y, "crystal_receiver").setDisplaySize(66, 66).setTint(RECEIVER_TINT[rec.requiredColor]);
        this.worldGroup.add([halo, spr]);
        this.receiverHalos.set(rec.id, halo);
        this.receiverSprites.set(rec.id, spr);
      }
      this.mirrors = this.chamber.mirrors.map((mc) => ({
        config: mc,
        x: mc.x,
        y: mc.y,
        angleDeg: mc.initialAngleDeg
      }));
      for (const m of this.mirrors) {
        const key = m.config.isPrism ? "prism_splitter" : "mirror_brass";
        const spr = this.add.image(m.x, m.y, key).setDisplaySize(68, 68);
        this.worldGroup.add(spr);
        this.mirrorSprites.set(m.config.id, spr);
        this.syncMirrorSpriteTransform(m);
      }
      this.clouds = (this.chamber.clouds || []).map((c) => ({
        config: c,
        x: c.x1,
        y: c.y1
      }));
      for (const c of this.clouds) {
        const spr = this.add.image(c.x, c.y, "cloud_bank").setDisplaySize(c.config.radiusX * 2.5, c.config.radiusY * 2.5).setAlpha(0.88);
        this.worldGroup.add(spr);
        this.cloudSprites.set(c.config.id, spr);
      }
      this.createClueLabels();
      this.selectedMirrorId = this.mirrors.length > 0 ? this.mirrors[0].config.id : null;
      this.ui.updateChamberInfo(this.chamber, this.completedChambers);
      const sel = this.getSelectedMirror();
      if (sel) this.ui.updateAngleReadout(sel.angleDeg);
      this.updateMovingElements(0);
      this.redrawStaticOverlays();
      this.redrawProtractor();
      this.redrawBeams();
    }
    createClueLabels() {
      if (!this.chamber.clues) return;
      for (const clue of this.chamber.clues) {
        const m = this.mirrors.find((item) => item.config.id === clue.mirrorId);
        if (!m) continue;
        const knownMidDeg = normDeg(
          clue.startDeg + clue.arcSign * (clue.unknownDeg + clue.knownDeg * 0.5)
        );
        const kDir = dirFromDeg(knownMidDeg);
        const knownTxt = this.add.text(m.x + kDir.x * 116, m.y + kDir.y * 116, `${clue.knownDeg}\xB0`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "16px",
          color: "#7ee8fa",
          stroke: "#160e07",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(27);
        const eqTxt = this.add.text(m.x, m.y + 114, clue.equationLabel, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "18px",
          color: "#ffe69a",
          backgroundColor: "rgba(26, 16, 8, 0.85)",
          padding: { x: 10, y: 4 }
        }).setOrigin(0.5).setDepth(27);
        this.clueLabels.push(knownTxt, eqTxt);
      }
    }
    getSelectedMirror() {
      if (!this.selectedMirrorId) return null;
      return this.mirrors.find((m) => m.config.id === this.selectedMirrorId) || null;
    }
    selectMirror(id) {
      this.selectedMirrorId = id;
      const m = this.getSelectedMirror();
      if (m) {
        this.ui.updateAngleReadout(m.angleDeg);
      }
      this.redrawProtractor();
    }
    cycleMirror() {
      if (this.mirrors.length <= 1) return;
      const curIdx = this.mirrors.findIndex((m) => m.config.id === this.selectedMirrorId);
      const next = this.mirrors[(curIdx + 1) % this.mirrors.length];
      this.selectMirror(next.config.id);
      this.playSfxSafe("ui_click", 0.55);
    }
    setMirrorAngle(mirrorId, angleDeg) {
      const m = this.mirrors.find((item) => item.config.id === mirrorId);
      if (!m) return;
      const clamped = import_phaser.default.Math.Clamp(Math.round(angleDeg), 10, 170);
      if (clamped !== m.angleDeg) {
        m.angleDeg = clamped;
        this.syncMirrorSpriteTransform(m);
        this.playSfxSafe("brass_tick", 0.45, 0.08);
        if (this.selectedMirrorId === m.config.id) {
          this.ui.updateAngleReadout(m.angleDeg);
        }
        if (!this.chamberCleared) {
          this.activeTrace = null;
          this.beamPersistent = false;
        }
        this.redrawProtractor();
      }
    }
    stepSelectedAngle(delta) {
      if (this.screenMode !== "playing" || this.chamberCleared) return;
      this.unlockAndPlayBgm();
      const m = this.getSelectedMirror();
      if (!m) return;
      this.setMirrorAngle(m.config.id, m.angleDeg + delta);
    }
    updateMirrorFromPointer(mirror, wx, wy) {
      const dx = wx - mirror.x;
      const dy = wy - mirror.y;
      if (Math.hypot(dx, dy) < 12) return;
      const ptrDeg = normDeg(Math.atan2(dy, dx) * RAD2DEG);
      let diff = normDeg((ptrDeg - mirror.config.refBaseDeg) * mirror.config.arcSign);
      if (diff > 180) {
        diff = diff > 270 ? 10 : 170;
      }
      this.setMirrorAngle(mirror.config.id, diff);
    }
    syncMirrorSpriteTransform(mirror) {
      const spr = this.mirrorSprites.get(mirror.config.id);
      if (!spr) return;
      spr.setPosition(mirror.x, mirror.y);
      const normalDeg = getMirrorNormalDeg(mirror);
      spr.setRotation((normalDeg + 90) * DEG2RAD);
    }
    fireBeam() {
      if (this.screenMode !== "playing") return;
      this.unlockAndPlayBgm();
      this.playSfxSafe("beam_fire", 0.72);
      const trace = traceSunbeams(this.chamber, this.mirrors, this.clouds);
      this.activeTrace = trace;
      this.beamProgress = 0.05;
      this.beamFadeTimer = 2.4;
      const allHit = this.chamber.receivers.every((r) => trace.hitReceiverIds.includes(r.id));
      if (allHit) {
        this.beamPersistent = true;
        this.chamberCleared = true;
        this.completedChambers.add(this.chamberIndex);
        this.score = this.completedChambers.size * 100;
        saveState("observatory_progress", {
          completedChambers: Array.from(this.completedChambers),
          lastChamber: this.chamberIndex
        });
        this.playSfxSafe("crystal_hit", 0.8);
        this.time.delayedCall(260, () => {
          this.playSfxSafe("chamber_win", 0.78);
        });
        for (const rec of this.chamber.receivers) {
          this.spawnSparkles(rec.x, rec.y, RECEIVER_TINT[rec.requiredColor], 26);
        }
        this.ui.updateChamberInfo(this.chamber, this.completedChambers);
        this.time.delayedCall(650, () => {
          if (this.chamberCleared && this.screenMode === "playing") {
            this.ui.showWinModal(this.chamber, this.chamberIndex === CHAMBERS.length - 1);
          }
        });
      } else {
        this.beamPersistent = false;
        this.time.delayedCall(320, () => {
          if (!this.chamberCleared) {
            this.playSfxSafe("beam_fizzle", 0.6);
          }
        });
        for (const seg of trace.segments) {
          if (seg.endReason === "wall" || seg.endReason === "bounds" || seg.endReason === "cloud" || seg.endReason === "backface") {
            this.spawnSparkles(seg.x2, seg.y2, BEAM_HEX[seg.color].core, 10);
          } else if (seg.endReason === "receiver") {
            this.spawnSparkles(seg.x2, seg.y2, 16770170, 14);
          }
        }
        if (trace.blockedByCloud) {
          this.ui.showHint("Blocked by a drifting cloud bank! Wait a moment for clear skies, then fire again.");
        } else if (trace.wrongColorHits.length > 0) {
          const w = trace.wrongColorHits[0];
          this.ui.showHint(`That crystal needs ${w.want} light! Route the beam through the ${w.want} stained glass first.`);
        } else if (trace.hitReceiverIds.length > 0) {
          this.ui.showHint("One crystal lit! Adjust the prism angle so both rainbow rays hit their receivers.");
        } else {
          this.ui.showHint(this.chamber.hintText);
        }
      }
    }
    spawnSparkles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 35 + Math.random() * 120;
        const maxLife = 0.45 + Math.random() * 0.55;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: maxLife,
          maxLife,
          color,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.emitterGlow) {
        const s = 1 + Math.sin(this.simTime * 4) * 0.14;
        this.emitterGlow.setScale(s);
      }
      this.updateMovingElements(dt);
      if (this.activeTrace) {
        if (this.beamProgress < 1) {
          this.beamProgress = Math.min(1, this.beamProgress + dt * 3.6);
        }
        if (!this.beamPersistent) {
          this.beamFadeTimer -= dt;
          if (this.beamFadeTimer <= 0) {
            this.activeTrace = null;
          }
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        if (p.life <= 0) {
          this.sparkles.splice(i, 1);
        }
      }
      this.redrawStaticOverlays();
      this.redrawProtractor();
      this.redrawBeams();
      this.redrawSparkles();
    }
    updateMovingElements(dt) {
      for (const c of this.clouds) {
        const t = 0.5 + 0.5 * Math.sin(this.simTime * c.config.speed * Math.PI * 2 + c.config.phase * Math.PI * 2);
        c.x = import_phaser.default.Math.Linear(c.config.x1, c.config.x2, t);
        c.y = import_phaser.default.Math.Linear(c.config.y1, c.config.y2, t);
        const spr = this.cloudSprites.get(c.config.id);
        if (spr) spr.setPosition(c.x, c.y);
      }
      for (const g of this.gears) {
        const draggingMounted = this.draggingMirrorId !== null && this.mirrors.some((m) => m.config.id === this.draggingMirrorId && m.config.gearId === g.config.id);
        if (!draggingMounted && !this.chamberCleared) {
          g.angleRad = g.config.centerAngleRad + Math.sin(this.simTime * g.config.speed + g.config.phase) * g.config.swingRad;
        }
        const spr = this.gearSprites.get(g.config.id);
        if (spr) spr.setRotation(g.angleRad);
        for (const m of this.mirrors) {
          if (m.config.gearId === g.config.id) {
            const ang = g.angleRad + (m.config.gearAngleOffset || 0);
            m.x = g.config.cx + Math.cos(ang) * g.config.mountRadius;
            m.y = g.config.cy + Math.sin(ang) * g.config.mountRadius;
            this.syncMirrorSpriteTransform(m);
          }
        }
      }
      for (const rec of this.chamber.receivers) {
        const halo = this.receiverHalos.get(rec.id);
        const hit = this.activeTrace?.hitReceiverIds.includes(rec.id) ?? false;
        if (halo) {
          const pulse = hit ? 1.25 + Math.sin(this.simTime * 8) * 0.12 : 1 + Math.sin(this.simTime * 2.5) * 0.05;
          halo.setScale(pulse);
          halo.setFillStyle(RECEIVER_TINT[rec.requiredColor], hit ? 0.55 : 0.2);
        }
      }
      void dt;
    }
    redrawStaticOverlays() {
      this.clueGraphics.clear();
      if (this.chamber.clues) {
        for (const clue of this.chamber.clues) {
          const m = this.mirrors.find((item) => item.config.id === clue.mirrorId);
          if (!m) continue;
          const r = 132;
          const startRad = clue.startDeg * DEG2RAD;
          const splitRad = (clue.startDeg + clue.arcSign * clue.unknownDeg) * DEG2RAD;
          const endRad = (clue.startDeg + clue.arcSign * clue.totalDeg) * DEG2RAD;
          const anticlockwise = clue.arcSign < 0;
          this.clueGraphics.fillStyle(4118210, 0.16);
          this.clueGraphics.beginPath();
          this.clueGraphics.moveTo(m.x, m.y);
          this.clueGraphics.arc(m.x, m.y, r, splitRad, endRad, anticlockwise);
          this.clueGraphics.closePath();
          this.clueGraphics.fillPath();
          this.clueGraphics.lineStyle(2.5, 16770206, 0.7);
          const sDir = dirFromDeg(clue.startDeg);
          const eDir = dirFromDeg(clue.startDeg + clue.arcSign * clue.totalDeg);
          const kDir = dirFromDeg(clue.startDeg + clue.arcSign * clue.unknownDeg);
          this.clueGraphics.lineBetween(m.x, m.y, m.x + sDir.x * (r + 16), m.y + sDir.y * (r + 16));
          this.clueGraphics.lineBetween(m.x, m.y, m.x + eDir.x * (r + 16), m.y + eDir.y * (r + 16));
          this.clueGraphics.lineStyle(2, 8317178, 0.85);
          this.clueGraphics.lineBetween(m.x, m.y, m.x + kDir.x * (r + 8), m.y + kDir.y * (r + 8));
          if (clue.totalDeg === 90) {
            const sq = 24;
            const p1x = m.x + sDir.x * sq;
            const p1y = m.y + sDir.y * sq;
            const p2x = p1x + eDir.x * sq;
            const p2y = p1y + eDir.y * sq;
            const p3x = m.x + eDir.x * sq;
            const p3y = m.y + eDir.y * sq;
            this.clueGraphics.lineStyle(2.5, 3724191, 0.9);
            this.clueGraphics.lineBetween(p1x, p1y, p2x, p2y);
            this.clueGraphics.lineBetween(p2x, p2y, p3x, p3y);
          } else {
            this.clueGraphics.lineStyle(2, 16770206, 0.55);
            this.clueGraphics.beginPath();
            this.clueGraphics.arc(m.x, m.y, r + 6, startRad, endRad, anticlockwise);
            this.clueGraphics.strokePath();
          }
        }
      }
      this.glassGraphics.clear();
      if (this.chamber.stainedGlass) {
        for (const sg of this.chamber.stainedGlass) {
          const pal = BEAM_HEX[sg.color];
          this.glassGraphics.lineStyle(18, pal.outer, 0.28);
          this.glassGraphics.lineBetween(sg.x1, sg.y1, sg.x2, sg.y2);
          this.glassGraphics.lineStyle(8, pal.core, 0.85);
          this.glassGraphics.lineBetween(sg.x1, sg.y1, sg.x2, sg.y2);
          this.glassGraphics.lineStyle(2, pal.inner, 0.9);
          this.glassGraphics.lineBetween(sg.x1, sg.y1, sg.x2, sg.y2);
          this.glassGraphics.fillStyle(14197572, 1);
          this.glassGraphics.fillCircle(sg.x1, sg.y1, 8);
          this.glassGraphics.fillCircle(sg.x2, sg.y2, 8);
          this.glassGraphics.lineStyle(2, 16771496, 0.9);
          this.glassGraphics.strokeCircle(sg.x1, sg.y1, 8);
          this.glassGraphics.strokeCircle(sg.x2, sg.y2, 8);
        }
      }
    }
    redrawProtractor() {
      this.protractorGraphics.clear();
      const m = this.screenMode === "playing" ? this.getSelectedMirror() : null;
      if (!m) {
        for (const lbl of this.protractorLabels) lbl.setVisible(false);
        return;
      }
      const cx = m.x;
      const cy = m.y;
      const R = 96;
      const baseDeg = m.config.refBaseDeg;
      const sign = m.config.arcSign;
      const angle = m.angleDeg;
      const cls = classifyAngle(angle);
      const arcColor = cls === "right" ? 3724191 : cls === "obtuse" ? 12616956 : 16098851;
      this.protractorGraphics.fillStyle(1445641, 0.34);
      this.protractorGraphics.fillCircle(cx, cy, R);
      const startRad = baseDeg * DEG2RAD;
      const endRad = (baseDeg + sign * angle) * DEG2RAD;
      this.protractorGraphics.fillStyle(arcColor, 0.28);
      this.protractorGraphics.beginPath();
      this.protractorGraphics.moveTo(cx, cy);
      this.protractorGraphics.arc(cx, cy, R - 4, startRad, endRad, sign < 0);
      this.protractorGraphics.closePath();
      this.protractorGraphics.fillPath();
      this.protractorGraphics.lineStyle(2.5, 16042084, 0.88);
      this.protractorGraphics.strokeCircle(cx, cy, R);
      this.protractorGraphics.lineStyle(1, 16770206, 0.38);
      this.protractorGraphics.strokeCircle(cx, cy, R - 18);
      for (let deg = 0; deg <= 180; deg += 5) {
        const worldDeg = baseDeg + sign * deg;
        const dir = dirFromDeg(worldDeg);
        const isMajor = deg % 30 === 0;
        const isMed = deg % 15 === 0;
        const innerR = isMajor ? R - 16 : isMed ? R - 11 : R - 6;
        this.protractorGraphics.lineStyle(isMajor ? 2 : 1, isMajor ? 16771496 : 14728826, isMajor ? 0.95 : 0.65);
        this.protractorGraphics.lineBetween(cx + dir.x * innerR, cy + dir.y * innerR, cx + dir.x * R, cy + dir.y * R);
      }
      for (let i = 0; i <= 6; i++) {
        const deg = i * 30;
        const worldDeg = baseDeg + sign * deg;
        const dir = dirFromDeg(worldDeg);
        const lbl = this.protractorLabels[i];
        lbl.setPosition(cx + dir.x * (R - 27), cy + dir.y * (R - 27));
        lbl.setVisible(true);
      }
      const baseDir = dirFromDeg(baseDeg);
      this.protractorGraphics.lineStyle(2, 16771496, 0.7);
      this.protractorGraphics.lineBetween(cx, cy, cx + baseDir.x * R, cy + baseDir.y * R);
      const outDeg = getMirrorOutgoingDeg(m);
      const outDir = dirFromDeg(outDeg);
      this.protractorGraphics.lineStyle(3, arcColor, 0.95);
      this.protractorGraphics.lineBetween(cx, cy, cx + outDir.x * (R + 18), cy + outDir.y * (R + 18));
      this.protractorGraphics.fillStyle(arcColor, 0.75);
      for (let d = R + 28; d <= R + 76; d += 12) {
        this.protractorGraphics.fillCircle(cx + outDir.x * d, cy + outDir.y * d, 2.2);
      }
      if (m.config.isPrism && m.config.splitOffsetDeg) {
        const splitDir = dirFromDeg(normDeg(outDeg + m.config.splitOffsetDeg));
        this.protractorGraphics.lineStyle(2.5, 7268351, 0.85);
        this.protractorGraphics.lineBetween(cx, cy, cx + splitDir.x * (R + 10), cy + splitDir.y * (R + 10));
        this.protractorGraphics.fillStyle(7268351, 0.7);
        for (let d = R + 20; d <= R + 60; d += 12) {
          this.protractorGraphics.fillCircle(cx + splitDir.x * d, cy + splitDir.y * d, 2);
        }
      }
      if (cls === "right") {
        const sq = 18;
        const p1x = cx + baseDir.x * sq;
        const p1y = cy + baseDir.y * sq;
        const p2x = p1x + outDir.x * sq;
        const p2y = p1y + outDir.y * sq;
        const p3x = cx + outDir.x * sq;
        const p3y = cy + outDir.y * sq;
        this.protractorGraphics.lineStyle(2.5, 3724191, 1);
        this.protractorGraphics.lineBetween(p1x, p1y, p2x, p2y);
        this.protractorGraphics.lineBetween(p2x, p2y, p3x, p3y);
      }
      const hx = cx + outDir.x * R;
      const hy = cy + outDir.y * R;
      this.protractorGraphics.fillStyle(2036489, 0.9);
      this.protractorGraphics.fillCircle(hx, hy, 12);
      this.protractorGraphics.fillStyle(16768624, 1);
      this.protractorGraphics.fillCircle(hx, hy, 8.5);
      this.protractorGraphics.lineStyle(2, 16777215, 0.95);
      this.protractorGraphics.strokeCircle(hx, hy, 11);
    }
    redrawBeams() {
      this.beamGraphics.clear();
      if (!this.activeTrace || this.activeTrace.segments.length === 0) return;
      const fadeAlpha = this.beamPersistent ? 1 : import_phaser.default.Math.Clamp(this.beamFadeTimer / 0.6, 0, 1);
      const segs = this.activeTrace.segments;
      const totalLen = segs.reduce((acc, s) => acc + Math.hypot(s.x2 - s.x1, s.y2 - s.y1), 0);
      let remaining = totalLen * this.beamProgress;
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
        if (remaining <= 0) break;
        const frac = Math.min(1, remaining / Math.max(1, len));
        remaining -= len;
        const ex = import_phaser.default.Math.Linear(seg.x1, seg.x2, frac);
        const ey = import_phaser.default.Math.Linear(seg.y1, seg.y2, frac);
        const pal = BEAM_HEX[seg.color];
        const shimmer = 0.88 + Math.sin(this.simTime * 14 + i) * 0.12;
        this.beamGraphics.lineStyle(18, pal.outer, 0.24 * fadeAlpha * shimmer);
        this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);
        if (seg.color === "gold") {
          this.beamGraphics.lineStyle(11, 4118210, 0.15 * fadeAlpha);
          this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);
        }
        this.beamGraphics.lineStyle(7, pal.core, 0.9 * fadeAlpha);
        this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);
        this.beamGraphics.lineStyle(2.5, pal.inner, 0.98 * fadeAlpha);
        this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);
        if (frac >= 0.99) {
          this.beamGraphics.fillStyle(pal.core, 0.75 * fadeAlpha);
          this.beamGraphics.fillCircle(ex, ey, seg.endReason === "receiver" ? 14 : 7);
          this.beamGraphics.fillStyle(16777215, 0.9 * fadeAlpha);
          this.beamGraphics.fillCircle(ex, ey, seg.endReason === "receiver" ? 7 : 3.5);
        }
      }
    }
    redrawSparkles() {
      this.sparklesGraphics.clear();
      for (const p of this.sparkles) {
        const alpha = import_phaser.default.Math.Clamp(p.life / p.maxLife, 0, 1);
        this.sparklesGraphics.fillStyle(p.color, alpha);
        this.sparklesGraphics.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
    getSnapshot() {
      const sel = this.getSelectedMirror();
      return {
        screen: this.screenMode,
        score: this.score,
        lives: 3,
        chamberIndex: this.chamberIndex,
        chamberName: this.chamber?.name ?? "",
        selectedMirrorId: this.selectedMirrorId,
        selectedAngleDeg: sel ? sel.angleDeg : 0,
        selectedAngleClass: sel ? classifyAngle(sel.angleDeg) : "acute",
        completedChambers: Array.from(this.completedChambers),
        beamFired: this.activeTrace !== null,
        player: sel ? { x: sel.x, y: sel.y } : { x: WORLD_W / 2, y: WORLD_H / 2 }
      };
    }
    exposeWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
        },
        pause() {
          scene.scene.pause();
        },
        resume() {
          scene.scene.resume();
        },
        startGame() {
          scene.startGame();
        },
        loadChamber(index) {
          scene.loadChamber(index);
        },
        setMirrorAngle(mirrorId, angleDeg) {
          scene.setMirrorAngle(mirrorId, angleDeg);
        },
        fireBeam() {
          scene.fireBeam();
        }
      };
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
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#1a120b",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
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
      scene: [ObservatoryScene]
    };
    new import_phaser2.default.Game(config);
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXdrTDMwdC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT2JzZXJ2YXRvcnlTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvZ2VvbWV0cnkudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE9ic2VydmF0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnRzIEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMTIwYicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtPYnNlcnZhdG9yeVNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IENIQU1CRVJTLCBXT1JMRF9ILCBXT1JMRF9XIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7XG4gIGNsYXNzaWZ5QW5nbGUsXG4gIERFRzJSQUQsXG4gIGRpckZyb21EZWcsXG4gIGdldE1pcnJvck5vcm1hbERlZyxcbiAgZ2V0TWlycm9yT3V0Z29pbmdEZWcsXG4gIG5vcm1EZWcsXG4gIFJBRDJERUcsXG4gIHRyYWNlU3VuYmVhbXMsXG59IGZyb20gJy4uL2dlb21ldHJ5JztcbmltcG9ydCB7XG4gIEJlYW1Db2xvcixcbiAgQ2hhbWJlckNvbmZpZyxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFJ1bnRpbWVDbG91ZCxcbiAgUnVudGltZUdlYXIsXG4gIFJ1bnRpbWVNaXJyb3IsXG4gIFRyYWNlUmVzdWx0LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBPYnNlcnZhdG9yeVVJIH0gZnJvbSAnLi4vdWknO1xuXG5jb25zdCBCRUFNX0hFWDogUmVjb3JkPEJlYW1Db2xvciwgeyBvdXRlcjogbnVtYmVyOyBjb3JlOiBudW1iZXI7IGlubmVyOiBudW1iZXIgfT4gPSB7XG4gIGdvbGQ6IHsgb3V0ZXI6IDB4ZmZiODMzLCBjb3JlOiAweGZmZTQ3YSwgaW5uZXI6IDB4ZmZmZmZmIH0sXG4gIHJ1Ynk6IHsgb3V0ZXI6IDB4ZmYyYTU1LCBjb3JlOiAweGZmNzA4ZCwgaW5uZXI6IDB4ZmZkY2U0IH0sXG4gIHNhcHBoaXJlOiB7IG91dGVyOiAweDFlODhmZiwgY29yZTogMHg3MGM0ZmYsIGlubmVyOiAweGUzZjRmZiB9LFxuICBlbWVyYWxkOiB7IG91dGVyOiAweDEwYjk4MSwgY29yZTogMHg2ZWU3YjcsIGlubmVyOiAweGVjZmRmNSB9LFxufTtcblxuY29uc3QgUkVDRUlWRVJfVElOVDogUmVjb3JkPEJlYW1Db2xvciwgbnVtYmVyPiA9IHtcbiAgZ29sZDogMHhmZmUwOGEsXG4gIHJ1Ynk6IDB4ZmY2Yjg4LFxuICBzYXBwaGlyZTogMHg2ZWM1ZmYsXG4gIGVtZXJhbGQ6IDB4NjZmMmI1LFxufTtcblxuaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgY29tcGxldGVkQ2hhbWJlcnM6IG51bWJlcltdO1xuICBsYXN0Q2hhbWJlcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdWkhOiBPYnNlcnZhdG9yeVVJO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2NyZWVuTW9kZTogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIGNoYW1iZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgY29tcGxldGVkQ2hhbWJlcnMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG5cbiAgcHJpdmF0ZSBjaGFtYmVyITogQ2hhbWJlckNvbmZpZztcbiAgcHJpdmF0ZSBtaXJyb3JzOiBSdW50aW1lTWlycm9yW10gPSBbXTtcbiAgcHJpdmF0ZSBjbG91ZHM6IFJ1bnRpbWVDbG91ZFtdID0gW107XG4gIHByaXZhdGUgZ2VhcnM6IFJ1bnRpbWVHZWFyW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZE1pcnJvcklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2luZ01pcnJvcklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHMgcmVjcmVhdGVkIHBlciBjaGFtYmVyXG4gIHByaXZhdGUgZmxvb3JUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd29ybGRHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2x1ZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdsYXNzR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmVhbUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByb3RyYWN0b3JHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcm90cmFjdG9yTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgY2x1ZUxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVzR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBtaXJyb3JTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSByZWNlaXZlclNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIHJlY2VpdmVySGFsb3MgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkFyYz4oKTtcbiAgcHJpdmF0ZSBjbG91ZFNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGdlYXJTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBlbWl0dGVyR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG5cbiAgLy8gQmVhbSBhbmltYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBhY3RpdmVUcmFjZTogVHJhY2VSZXN1bHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZWFtUHJvZ3Jlc3MgPSAwOyAvLyAwLi4xIGV4dGVuZHMgc21vb3RobHkgd2hlbiBmaXJlZFxuICBwcml2YXRlIGJlYW1GYWRlVGltZXIgPSAwO1xuICBwcml2YXRlIGJlYW1QZXJzaXN0ZW50ID0gZmFsc2U7XG4gIHByaXZhdGUgY2hhbWJlckNsZWFyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcblxuICAvLyBTcGFya2xlIHBhcnRpY2xlc1xuICBwcml2YXRlIHNwYXJrbGVzOiBBcnJheTx7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICB2eDogbnVtYmVyO1xuICAgIHZ5OiBudW1iZXI7XG4gICAgbGlmZTogbnVtYmVyO1xuICAgIG1heExpZmU6IG51bWJlcjtcbiAgICBjb2xvcjogbnVtYmVyO1xuICAgIHNpemU6IG51bWJlcjtcbiAgfT4gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdPYnNlcnZhdG9yeVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9vYnNlcnZhdG9yeV9mbG9vci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21pcnJvcl9icmFzcycsICdhc3NldHMvc3ByaXRlcy9taXJyb3JfYnJhc3MucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmlzbV9zcGxpdHRlcicsICdhc3NldHMvc3ByaXRlcy9wcmlzbV9zcGxpdHRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1bl9lbWl0dGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3N1bl9lbWl0dGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3J5c3RhbF9yZWNlaXZlcicsICdhc3NldHMvc3ByaXRlcy9jcnlzdGFsX3JlY2VpdmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGlsbGFyX2dlYXInLCAnYXNzZXRzL3Nwcml0ZXMvcGlsbGFyX2dlYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbG91ZF9iYW5rJywgJ2Fzc2V0cy9zcHJpdGVzL2Nsb3VkX2JhbmsucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYW5kc3RvbmVfYmxvY2snLCAnYXNzZXRzL3Nwcml0ZXMvc2FuZHN0b25lX2Jsb2NrLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHlcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICAgIHRoaXMuY2hhbWJlckNsZWFyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZVRyYWNlID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nTWlycm9ySWQgPSBudWxsO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcblxuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3Byb3RyYWN0b3JfcHJpc21fbXV0ZScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuXG4gICAgdGhpcy51aSA9IG5ldyBPYnNlcnZhdG9yeVVJKHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblN0ZXBBbmdsZTogKGRlbHRhKSA9PiB0aGlzLnN0ZXBTZWxlY3RlZEFuZ2xlKGRlbHRhKSxcbiAgICAgIG9uRmlyZTogKCkgPT4gdGhpcy5maXJlQmVhbSgpLFxuICAgICAgb25SZXNldDogKCkgPT4gdGhpcy5sb2FkQ2hhbWJlcih0aGlzLmNoYW1iZXJJbmRleCksXG4gICAgICBvblNlbGVjdENoYW1iZXI6IChpZHgpID0+IHtcbiAgICAgICAgdGhpcy51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgICAgIHRoaXMuc2NyZWVuTW9kZSA9ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICAgICAgdGhpcy5sb2FkQ2hhbWJlcihpZHgpO1xuICAgICAgfSxcbiAgICAgIG9uTmV4dENoYW1iZXI6ICgpID0+IHtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLmNoYW1iZXJJbmRleCArIDEpICUgQ0hBTUJFUlMubGVuZ3RoO1xuICAgICAgICB0aGlzLmxvYWRDaGFtYmVyKG5leHRJZHgpO1xuICAgICAgfSxcbiAgICAgIG9uUmVwbGF5Q2hhbWJlcjogKCkgPT4gdGhpcy5sb2FkQ2hhbWJlcih0aGlzLmNoYW1iZXJJbmRleCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbih0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICAvLyBUaWxlZCBzYW5kc3RvbmUgYmFja2dyb3VuZCBjb3ZlcmluZyBjYW1lcmEgZXh0ZW50c1xuICAgIHRoaXMuZmxvb3JUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMiwgV09STERfVyArIDgwMCwgV09STERfSCArIDgwMCwgJ2Zsb29yJylcbiAgICAgIC5zZXRUaW50KDB4ZDljMjllKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgdmlnbmV0dGUgZnJhbWUgb3V0c2lkZSBjaGFtYmVyXG4gICAgY29uc3QgZnJhbWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIGZyYW1lR2Z4LmZpbGxTdHlsZSgweDE0MGQwNywgMC41NSk7XG4gICAgZnJhbWVHZnguZmlsbFJlY3QoLTQwMCwgLTQwMCwgV09STERfVyArIDgwMCwgNDI0KTtcbiAgICBmcmFtZUdmeC5maWxsUmVjdCgtNDAwLCBXT1JMRF9IIC0gMjQsIFdPUkxEX1cgKyA4MDAsIDQyNCk7XG4gICAgZnJhbWVHZnguZmlsbFJlY3QoLTQwMCwgMjQsIDQyNCwgV09STERfSCAtIDQ4KTtcbiAgICBmcmFtZUdmeC5maWxsUmVjdChXT1JMRF9XIC0gMjQsIDI0LCA0MjQsIFdPUkxEX0ggLSA0OCk7XG4gICAgLy8gV2FybSBicmFzcyBib3JkZXIgbGluZSBhcm91bmQgY2hhbWJlciBpbnRlcmlvclxuICAgIGZyYW1lR2Z4LmxpbmVTdHlsZSg0LCAweGQ0YTQ0YSwgMC45KTtcbiAgICBmcmFtZUdmeC5zdHJva2VSZWN0KDI0LCAyNCwgV09STERfVyAtIDQ4LCBXT1JMRF9IIC0gNDgpO1xuICAgIGZyYW1lR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmZlNDllLCAwLjQ1KTtcbiAgICBmcmFtZUdmeC5zdHJva2VSZWN0KDMwLCAzMCwgV09STERfVyAtIDYwLCBXT1JMRF9IIC0gNjApO1xuXG4gICAgdGhpcy53b3JsZEdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuY2x1ZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmdsYXNzR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmJlYW1HcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjIpO1xuICAgIHRoaXMucHJvdHJhY3RvckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNik7XG4gICAgdGhpcy5zcGFya2xlc0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG5cbiAgICAvLyBQcmUtY3JlYXRlIDcgcmV1c2FibGUgcHJvdHJhY3RvciBkZWdyZWUgbGFiZWxzICgwXHUwMEIwLCAzMFx1MDBCMCwgNjBcdTAwQjAsIDkwXHUwMEIwLCAxMjBcdTAwQjAsIDE1MFx1MDBCMCwgMTgwXHUwMEIwKVxuICAgIHRoaXMucHJvdHJhY3RvckxhYmVscyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDY7IGkrKykge1xuICAgICAgY29uc3QgZGVnID0gaSAqIDMwO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7ZGVnfVx1MDBCMGAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlOWE4JyxcbiAgICAgICAgICBzdHJva2U6ICcjMWExMDA3JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjgpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucHJvdHJhY3RvckxhYmVscy5wdXNoKGxibCk7XG4gICAgfVxuXG4gICAgLy8gSW5wdXQgaGFuZGxlcnMgZm9yIHNlbGVjdGluZyAmIGRyYWdnaW5nIG1pcnJvcnMvcHJvdHJhY3RvclxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5jaGFtYmVyQ2xlYXJlZCkgcmV0dXJuO1xuICAgICAgdGhpcy51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgICBjb25zdCB3eCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgY29uc3Qgd3kgPSBwb2ludGVyLndvcmxkWTtcblxuICAgICAgLy8gMS4gQ2hlY2sgaWYgY2xpY2tpbmcgbmVhciBhbnkgbWlycm9yIHZlcnRleFxuICAgICAgbGV0IGNsaWNrZWRNaXJyb3I6IFJ1bnRpbWVNaXJyb3IgfCBudWxsID0gbnVsbDtcbiAgICAgIGxldCBiZXN0RGlzdCA9IDU0O1xuICAgICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWlycm9ycykge1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih3eCwgd3ksIG0ueCwgbS55KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBjbGlja2VkTWlycm9yID0gbTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2xpY2tlZE1pcnJvcikge1xuICAgICAgICB0aGlzLnNlbGVjdE1pcnJvcihjbGlja2VkTWlycm9yLmNvbmZpZy5pZCk7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdNaXJyb3JJZCA9IGNsaWNrZWRNaXJyb3IuY29uZmlnLmlkO1xuICAgICAgICB0aGlzLnBsYXlTZnhTYWZlKCd1aV9jbGljaycsIDAuNSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMi4gQ2hlY2sgaWYgZHJhZ2dpbmcgb24gdGhlIHNlbGVjdGVkIG1pcnJvcidzIHByb3RyYWN0b3IgcmluZy9oYW5kbGVcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5nZXRTZWxlY3RlZE1pcnJvcigpO1xuICAgICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHd4LCB3eSwgc2VsZWN0ZWQueCwgc2VsZWN0ZWQueSk7XG4gICAgICAgIGlmIChkID49IDQwICYmIGQgPD0gMTQ1KSB7XG4gICAgICAgICAgdGhpcy5kcmFnZ2luZ01pcnJvcklkID0gc2VsZWN0ZWQuY29uZmlnLmlkO1xuICAgICAgICAgIHRoaXMudXBkYXRlTWlycm9yRnJvbVBvaW50ZXIoc2VsZWN0ZWQsIHd4LCB3eSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdNaXJyb3JJZCB8fCAhcG9pbnRlci5pc0Rvd24gfHwgdGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1pcnJvcnMuZmluZCgoaXRlbSkgPT4gaXRlbS5jb25maWcuaWQgPT09IHRoaXMuZHJhZ2dpbmdNaXJyb3JJZCk7XG4gICAgICBpZiAoIW0pIHJldHVybjtcbiAgICAgIHRoaXMudXBkYXRlTWlycm9yRnJvbVBvaW50ZXIobSwgcG9pbnRlci53b3JsZFgsIHBvaW50ZXIud29ybGRZKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdNaXJyb3JJZCA9IG51bGw7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGV2LmNvZGUgPT09ICdLZXlBJykge1xuICAgICAgICB0aGlzLnN0ZXBTZWxlY3RlZEFuZ2xlKGV2LnNoaWZ0S2V5ID8gLTUgOiAtMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBldi5jb2RlID09PSAnS2V5RCcpIHtcbiAgICAgICAgdGhpcy5zdGVwU2VsZWN0ZWRBbmdsZShldi5zaGlmdEtleSA/IDUgOiAxKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ1RhYicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jeWNsZU1pcnJvcigpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKCF0aGlzLmNoYW1iZXJDbGVhcmVkKSB0aGlzLmZpcmVCZWFtKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLmxvYWRDaGFtYmVyKHRoaXMuY2hhbWJlckluZGV4KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhIGZyYW1pbmdcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIH0pO1xuICAgIHRoaXMuYXBwbHlDYW1lcmFMYXlvdXQoKTtcblxuICAgIC8vIExvYWQgQ2hhbWJlciBJIGltbWVkaWF0ZWx5IHNvIHRoZSBsaXZlIG9ic2VydmF0b3J5IGFuaW1hdGVzIGJlaGluZCB0aGUgdGl0bGUgc2NyZWVuIVxuICAgIHRoaXMubG9hZENoYW1iZXIoMCk7XG4gICAgLy8gRmlyZSBhIGdlbnRsZSBwcmV2aWV3IGJlYW0gb24gdGl0bGUgc2NyZWVuIGZvciBsaXZpbmcgYXRtb3NwaGVyZVxuICAgIHRoaXMuYWN0aXZlVHJhY2UgPSB0cmFjZVN1bmJlYW1zKHRoaXMuY2hhbWJlciwgdGhpcy5taXJyb3JzLCB0aGlzLmNsb3Vkcyk7XG4gICAgdGhpcy5iZWFtUHJvZ3Jlc3MgPSAxO1xuICAgIHRoaXMuYmVhbVBlcnNpc3RlbnQgPSB0cnVlO1xuXG4gICAgdGhpcy51aS5zZXRSZWFkeSgpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5XG4gICAgbG9hZFN0YXRlPFNhdmVEYXRhPignb2JzZXJ2YXRvcnlfcHJvZ3Jlc3MnLCB7IGNvbXBsZXRlZENoYW1iZXJzOiBbXSwgbGFzdENoYW1iZXI6IDAgfSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmIChzYXZlZCAmJiBBcnJheS5pc0FycmF5KHNhdmVkLmNvbXBsZXRlZENoYW1iZXJzKSkge1xuICAgICAgICBmb3IgKGNvbnN0IGlkeCBvZiBzYXZlZC5jb21wbGV0ZWRDaGFtYmVycykge1xuICAgICAgICAgIGlmICh0eXBlb2YgaWR4ID09PSAnbnVtYmVyJyAmJiBpZHggPj0gMCAmJiBpZHggPCBDSEFNQkVSUy5sZW5ndGgpIHtcbiAgICAgICAgICAgIHRoaXMuY29tcGxldGVkQ2hhbWJlcnMuYWRkKGlkeCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2NvcmUgPSB0aGlzLmNvbXBsZXRlZENoYW1iZXJzLnNpemUgKiAxMDA7XG4gICAgICAgIHRoaXMudWkudXBkYXRlQ2hhbWJlckluZm8odGhpcy5jaGFtYmVyLCB0aGlzLmNvbXBsZXRlZENoYW1iZXJzKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0IHx8IDcyMDtcblxuICAgIC8vIFJlc2VydmUgY29tZm9ydGFibGUgdmVydGljYWwgcm9vbSBmb3IgdG9wIEhVRCAmIGJvdHRvbSBjb250cm9sIGRvY2tcbiAgICBjb25zdCBjb21wYWN0ID0gdmggPCA0ODAgfHwgdncgPCA4NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGNvbXBhY3QgPyA1OCA6IDc4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBjb21wYWN0ID8gNjIgOiA3ODtcbiAgICBjb25zdCBzaWRlU2FmZSA9IGNvbXBhY3QgPyAxNCA6IDI0O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMzAwLCB2dyAtIHNpZGVTYWZlICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjAwLCB2aCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbihhdmFpbFcgLyBXT1JMRF9XLCBhdmFpbEggLyBXT1JMRF9IKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcblxuICAgIC8vIFNoaWZ0IGNhbWVyYSBjZW50ZXIgc2xpZ2h0bHkgc28gcGxheWZpZWxkIHNpdHMgdmVydGljYWxseSBjZW50ZXJlZCBiZXR3ZWVuIHRvcFNhZmUgYW5kIGJvdHRvbVNhZmVcbiAgICBjb25zdCB2ZXJ0aWNhbE9mZnNldFB4ID0gKHRvcFNhZmUgLSBib3R0b21TYWZlKSAqIDAuNTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAvIDIsIFdPUkxEX0ggLyAyIC0gdmVydGljYWxPZmZzZXRQeCAvIHpvb20pO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyB1bmxvY2tBbmRQbGF5QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmF1ZGlvTG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9vYnNlcnZhdG9yeV9iZ20ubXAzJyxcbiAgICAgICAgYnJhc3NfdGljazogJ2Fzc2V0cy9hdWRpby9icmFzc190aWNrLndhdicsXG4gICAgICAgIGJlYW1fZmlyZTogJ2Fzc2V0cy9hdWRpby9iZWFtX2ZpcmUud2F2JyxcbiAgICAgICAgYmVhbV9maXp6bGU6ICdhc3NldHMvYXVkaW8vYmVhbV9maXp6bGUud2F2JyxcbiAgICAgICAgY3J5c3RhbF9oaXQ6ICdhc3NldHMvYXVkaW8vY3J5c3RhbF9oaXQud2F2JyxcbiAgICAgICAgY2hhbWJlcl93aW46ICdhc3NldHMvYXVkaW8vY2hhbWJlcl93aW4ud2F2JyxcbiAgICAgICAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeFNhZmUoa2V5OiBzdHJpbmcsIHZvbHVtZSA9IDAuNywgaml0dGVyID0gMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hdWRpb0xvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgdm9sdW1lLCBqaXR0ZXIgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQW5kUGxheUJnbSgpO1xuICAgIHRoaXMucGxheVNmeFNhZmUoJ3VpX2NsaWNrJywgMC43KTtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICB0aGlzLmxvYWRDaGFtYmVyKHRoaXMuY2hhbWJlckluZGV4KTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkQ2hhbWJlcihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZUlkeCA9IFBoYXNlci5NYXRoLkNsYW1wKGluZGV4LCAwLCBDSEFNQkVSUy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLmNoYW1iZXJJbmRleCA9IHNhZmVJZHg7XG4gICAgdGhpcy5jaGFtYmVyID0gQ0hBTUJFUlNbc2FmZUlkeF07XG4gICAgdGhpcy5jaGFtYmVyQ2xlYXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlVHJhY2UgPSBudWxsO1xuICAgIHRoaXMuYmVhbVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmJlYW1GYWRlVGltZXIgPSAwO1xuICAgIHRoaXMuYmVhbVBlcnNpc3RlbnQgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdnaW5nTWlycm9ySWQgPSBudWxsO1xuICAgIHRoaXMudWkuY2xlYXJIaW50KCk7XG4gICAgdGhpcy51aS5oaWRlV2luTW9kYWwoKTtcblxuICAgIC8vIENsZWFyIHByZXZpb3VzIGNoYW1iZXIgZGlzcGxheSBvYmplY3RzXG4gICAgdGhpcy53b3JsZEdyb3VwLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLm1pcnJvclNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnJlY2VpdmVyU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMucmVjZWl2ZXJIYWxvcy5jbGVhcigpO1xuICAgIHRoaXMuY2xvdWRTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5nZWFyU3ByaXRlcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMuY2x1ZUxhYmVscykgbGJsLmRlc3Ryb3koKTtcbiAgICB0aGlzLmNsdWVMYWJlbHMgPSBbXTtcblxuICAgIC8vIDEuIEdlYXJzXG4gICAgdGhpcy5nZWFycyA9ICh0aGlzLmNoYW1iZXIuZ2VhcnMgfHwgW10pLm1hcCgoZykgPT4gKHtcbiAgICAgIGNvbmZpZzogZyxcbiAgICAgIGFuZ2xlUmFkOiBnLmNlbnRlckFuZ2xlUmFkICsgTWF0aC5zaW4oZy5waGFzZSkgKiBnLnN3aW5nUmFkLFxuICAgIH0pKTtcbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5nZWFycykge1xuICAgICAgLy8gQWxpZ25tZW50IG5vdGNoIHJpbmcgb24gZmxvb3Igc2hvd2luZyB3aGVyZSBnZWFyIGxpbmVzIHVwXG4gICAgICBjb25zdCB0cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICB0cmFja0dmeC5saW5lU3R5bGUoMiwgMHhmNGM4NjQsIDAuMzUpO1xuICAgICAgdHJhY2tHZnguc3Ryb2tlQ2lyY2xlKGcuY29uZmlnLmN4LCBnLmNvbmZpZy5jeSwgZy5jb25maWcubW91bnRSYWRpdXMpO1xuICAgICAgLy8gR29sZGVuIHRhcmdldCBub3RjaCBhdCBjZW50ZXJBbmdsZVJhZFxuICAgICAgY29uc3QgbnggPSBnLmNvbmZpZy5jeCArIE1hdGguY29zKGcuY29uZmlnLmNlbnRlckFuZ2xlUmFkKSAqIGcuY29uZmlnLm1vdW50UmFkaXVzO1xuICAgICAgY29uc3QgbnkgPSBnLmNvbmZpZy5jeSArIE1hdGguc2luKGcuY29uZmlnLmNlbnRlckFuZ2xlUmFkKSAqIGcuY29uZmlnLm1vdW50UmFkaXVzO1xuICAgICAgdHJhY2tHZnguZmlsbFN0eWxlKDB4ZmZlNDdhLCAwLjg1KTtcbiAgICAgIHRyYWNrR2Z4LmZpbGxDaXJjbGUobngsIG55LCA2KTtcbiAgICAgIHRoaXMud29ybGRHcm91cC5hZGQodHJhY2tHZngpO1xuXG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoZy5jb25maWcuY3gsIGcuY29uZmlnLmN5LCAncGlsbGFyX2dlYXInKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoZy5jb25maWcucmFkaXVzICogMiwgZy5jb25maWcucmFkaXVzICogMik7XG4gICAgICB0aGlzLndvcmxkR3JvdXAuYWRkKHNwcik7XG4gICAgICB0aGlzLmdlYXJTcHJpdGVzLnNldChnLmNvbmZpZy5pZCwgc3ByKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTYW5kc3RvbmUgV2FsbHNcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5jaGFtYmVyLndhbGxzKSB7XG4gICAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHcueCArIHcudyAvIDIgKyA1LCB3LnkgKyB3LmggLyAyICsgNiwgdy53LCB3LmgsIDB4MGYwOTA1LCAwLjQ1KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLndvcmxkR3JvdXAuYWRkKHNoYWRvdyk7XG5cbiAgICAgIC8vIFRpbGUgYmxvY2tzIGNsZWFubHkgYWNyb3NzIHdhbGwgcmVjdFxuICAgICAgY29uc3QgYmxvY2tTaXplID0gTWF0aC5taW4oODQsIE1hdGgubWluKHcudywgdy5oKSk7XG4gICAgICBjb25zdCBjb2xzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZCh3LncgLyBibG9ja1NpemUpKTtcbiAgICAgIGNvbnN0IHJvd3MgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHcuaCAvIGJsb2NrU2l6ZSkpO1xuICAgICAgY29uc3QgY3cgPSB3LncgLyBjb2xzO1xuICAgICAgY29uc3QgY2ggPSB3LmggLyByb3dzO1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgICAgICBjb25zdCBibGsgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLmltYWdlKHcueCArIChjICsgMC41KSAqIGN3LCB3LnkgKyAociArIDAuNSkgKiBjaCwgJ3NhbmRzdG9uZV9ibG9jaycpXG4gICAgICAgICAgICAuc2V0RGlzcGxheVNpemUoY3cgKyAxLCBjaCArIDEpO1xuICAgICAgICAgIHRoaXMud29ybGRHcm91cC5hZGQoYmxrKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFN1biBFbWl0dGVyXG4gICAgY29uc3QgZW0gPSB0aGlzLmNoYW1iZXIuZW1pdHRlcjtcbiAgICBjb25zdCBlbVNoYWRvdyA9IHRoaXMuYWRkLmNpcmNsZShlbS54ICsgMywgZW0ueSArIDQsIDM0LCAweDBmMDgwNCwgMC40NSk7XG4gICAgY29uc3QgZW1TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGVtLngsIGVtLnksICdzdW5fZW1pdHRlcicpXG4gICAgICAuc2V0RGlzcGxheVNpemUoNzIsIDcyKVxuICAgICAgLnNldFJvdGF0aW9uKGVtLmRpckRlZyAqIERFRzJSQUQpO1xuICAgIGNvbnN0IGVtRGlyID0gZGlyRnJvbURlZyhlbS5kaXJEZWcpO1xuICAgIHRoaXMuZW1pdHRlckdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoZW0ueCArIGVtRGlyLnggKiAyNiwgZW0ueSArIGVtRGlyLnkgKiAyNiwgOSwgMHhmZmU0N2EsIDAuODUpO1xuICAgIHRoaXMud29ybGRHcm91cC5hZGQoW2VtU2hhZG93LCBlbVNwcml0ZSwgdGhpcy5lbWl0dGVyR2xvd10pO1xuXG4gICAgLy8gNC4gQ3J5c3RhbCBSZWNlaXZlcnNcbiAgICBmb3IgKGNvbnN0IHJlYyBvZiB0aGlzLmNoYW1iZXIucmVjZWl2ZXJzKSB7XG4gICAgICBjb25zdCBoYWxvID0gdGhpcy5hZGQuY2lyY2xlKHJlYy54LCByZWMueSwgMzQsIFJFQ0VJVkVSX1RJTlRbcmVjLnJlcXVpcmVkQ29sb3JdLCAwLjIyKTtcbiAgICAgIGhhbG8uc2V0U3Ryb2tlU3R5bGUoMi41LCBSRUNFSVZFUl9USU5UW3JlYy5yZXF1aXJlZENvbG9yXSwgMC44NSk7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocmVjLngsIHJlYy55LCAnY3J5c3RhbF9yZWNlaXZlcicpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSg2NiwgNjYpXG4gICAgICAgIC5zZXRUaW50KFJFQ0VJVkVSX1RJTlRbcmVjLnJlcXVpcmVkQ29sb3JdKTtcbiAgICAgIHRoaXMud29ybGRHcm91cC5hZGQoW2hhbG8sIHNwcl0pO1xuICAgICAgdGhpcy5yZWNlaXZlckhhbG9zLnNldChyZWMuaWQsIGhhbG8pO1xuICAgICAgdGhpcy5yZWNlaXZlclNwcml0ZXMuc2V0KHJlYy5pZCwgc3ByKTtcbiAgICB9XG5cbiAgICAvLyA1LiBNaXJyb3JzICYgUHJpc20gU3BsaXR0ZXJzXG4gICAgdGhpcy5taXJyb3JzID0gdGhpcy5jaGFtYmVyLm1pcnJvcnMubWFwKChtYykgPT4gKHtcbiAgICAgIGNvbmZpZzogbWMsXG4gICAgICB4OiBtYy54LFxuICAgICAgeTogbWMueSxcbiAgICAgIGFuZ2xlRGVnOiBtYy5pbml0aWFsQW5nbGVEZWcsXG4gICAgfSkpO1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWlycm9ycykge1xuICAgICAgY29uc3Qga2V5ID0gbS5jb25maWcuaXNQcmlzbSA/ICdwcmlzbV9zcGxpdHRlcicgOiAnbWlycm9yX2JyYXNzJztcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkLmltYWdlKG0ueCwgbS55LCBrZXkpLnNldERpc3BsYXlTaXplKDY4LCA2OCk7XG4gICAgICB0aGlzLndvcmxkR3JvdXAuYWRkKHNwcik7XG4gICAgICB0aGlzLm1pcnJvclNwcml0ZXMuc2V0KG0uY29uZmlnLmlkLCBzcHIpO1xuICAgICAgdGhpcy5zeW5jTWlycm9yU3ByaXRlVHJhbnNmb3JtKG0pO1xuICAgIH1cblxuICAgIC8vIDYuIENsb3Vkc1xuICAgIHRoaXMuY2xvdWRzID0gKHRoaXMuY2hhbWJlci5jbG91ZHMgfHwgW10pLm1hcCgoYykgPT4gKHtcbiAgICAgIGNvbmZpZzogYyxcbiAgICAgIHg6IGMueDEsXG4gICAgICB5OiBjLnkxLFxuICAgIH0pKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZHMpIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjLngsIGMueSwgJ2Nsb3VkX2JhbmsnKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoYy5jb25maWcucmFkaXVzWCAqIDIuNSwgYy5jb25maWcucmFkaXVzWSAqIDIuNSlcbiAgICAgICAgLnNldEFscGhhKDAuODgpO1xuICAgICAgdGhpcy53b3JsZEdyb3VwLmFkZChzcHIpO1xuICAgICAgdGhpcy5jbG91ZFNwcml0ZXMuc2V0KGMuY29uZmlnLmlkLCBzcHIpO1xuICAgIH1cblxuICAgIC8vIDcuIEFkZGl0aXZlIEFuZ2xlIENsdWUgTGFiZWxzXG4gICAgdGhpcy5jcmVhdGVDbHVlTGFiZWxzKCk7XG5cbiAgICAvLyBTZWxlY3QgZmlyc3QgbWlycm9yIGJ5IGRlZmF1bHRcbiAgICB0aGlzLnNlbGVjdGVkTWlycm9ySWQgPSB0aGlzLm1pcnJvcnMubGVuZ3RoID4gMCA/IHRoaXMubWlycm9yc1swXS5jb25maWcuaWQgOiBudWxsO1xuICAgIHRoaXMudWkudXBkYXRlQ2hhbWJlckluZm8odGhpcy5jaGFtYmVyLCB0aGlzLmNvbXBsZXRlZENoYW1iZXJzKTtcbiAgICBjb25zdCBzZWwgPSB0aGlzLmdldFNlbGVjdGVkTWlycm9yKCk7XG4gICAgaWYgKHNlbCkgdGhpcy51aS51cGRhdGVBbmdsZVJlYWRvdXQoc2VsLmFuZ2xlRGVnKTtcblxuICAgIHRoaXMudXBkYXRlTW92aW5nRWxlbWVudHMoMCk7XG4gICAgdGhpcy5yZWRyYXdTdGF0aWNPdmVybGF5cygpO1xuICAgIHRoaXMucmVkcmF3UHJvdHJhY3RvcigpO1xuICAgIHRoaXMucmVkcmF3QmVhbXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ2x1ZUxhYmVscygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2hhbWJlci5jbHVlcykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgY2x1ZSBvZiB0aGlzLmNoYW1iZXIuY2x1ZXMpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1pcnJvcnMuZmluZCgoaXRlbSkgPT4gaXRlbS5jb25maWcuaWQgPT09IGNsdWUubWlycm9ySWQpO1xuICAgICAgaWYgKCFtKSBjb250aW51ZTtcblxuICAgICAgLy8gS25vd24gc2VjdG9yIGxhYmVsXG4gICAgICBjb25zdCBrbm93bk1pZERlZyA9IG5vcm1EZWcoXG4gICAgICAgIGNsdWUuc3RhcnREZWcgKyBjbHVlLmFyY1NpZ24gKiAoY2x1ZS51bmtub3duRGVnICsgY2x1ZS5rbm93bkRlZyAqIDAuNSlcbiAgICAgICk7XG4gICAgICBjb25zdCBrRGlyID0gZGlyRnJvbURlZyhrbm93bk1pZERlZyk7XG4gICAgICBjb25zdCBrbm93blR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KG0ueCArIGtEaXIueCAqIDExNiwgbS55ICsga0Rpci55ICogMTE2LCBgJHtjbHVlLmtub3duRGVnfVx1MDBCMGAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjN2VlOGZhJyxcbiAgICAgICAgICBzdHJva2U6ICcjMTYwZTA3JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjcpO1xuXG4gICAgICAvLyBFcXVhdGlvbiBwbGFxdWUgYmVsb3cvYWJvdmUgdmVydGV4XG4gICAgICBjb25zdCBlcVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KG0ueCwgbS55ICsgMTE0LCBjbHVlLmVxdWF0aW9uTGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTY5YScsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNiwgMTYsIDgsIDAuODUpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjcpO1xuXG4gICAgICB0aGlzLmNsdWVMYWJlbHMucHVzaChrbm93blR4dCwgZXFUeHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2VsZWN0ZWRNaXJyb3IoKTogUnVudGltZU1pcnJvciB8IG51bGwge1xuICAgIGlmICghdGhpcy5zZWxlY3RlZE1pcnJvcklkKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5taXJyb3JzLmZpbmQoKG0pID0+IG0uY29uZmlnLmlkID09PSB0aGlzLnNlbGVjdGVkTWlycm9ySWQpIHx8IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdE1pcnJvcihpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZE1pcnJvcklkID0gaWQ7XG4gICAgY29uc3QgbSA9IHRoaXMuZ2V0U2VsZWN0ZWRNaXJyb3IoKTtcbiAgICBpZiAobSkge1xuICAgICAgdGhpcy51aS51cGRhdGVBbmdsZVJlYWRvdXQobS5hbmdsZURlZyk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3UHJvdHJhY3RvcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZU1pcnJvcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5taXJyb3JzLmxlbmd0aCA8PSAxKSByZXR1cm47XG4gICAgY29uc3QgY3VySWR4ID0gdGhpcy5taXJyb3JzLmZpbmRJbmRleCgobSkgPT4gbS5jb25maWcuaWQgPT09IHRoaXMuc2VsZWN0ZWRNaXJyb3JJZCk7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWlycm9yc1soY3VySWR4ICsgMSkgJSB0aGlzLm1pcnJvcnMubGVuZ3RoXTtcbiAgICB0aGlzLnNlbGVjdE1pcnJvcihuZXh0LmNvbmZpZy5pZCk7XG4gICAgdGhpcy5wbGF5U2Z4U2FmZSgndWlfY2xpY2snLCAwLjU1KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNaXJyb3JBbmdsZShtaXJyb3JJZDogc3RyaW5nLCBhbmdsZURlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbSA9IHRoaXMubWlycm9ycy5maW5kKChpdGVtKSA9PiBpdGVtLmNvbmZpZy5pZCA9PT0gbWlycm9ySWQpO1xuICAgIGlmICghbSkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGFuZ2xlRGVnKSwgMTAsIDE3MCk7XG4gICAgaWYgKGNsYW1wZWQgIT09IG0uYW5nbGVEZWcpIHtcbiAgICAgIG0uYW5nbGVEZWcgPSBjbGFtcGVkO1xuICAgICAgdGhpcy5zeW5jTWlycm9yU3ByaXRlVHJhbnNmb3JtKG0pO1xuICAgICAgdGhpcy5wbGF5U2Z4U2FmZSgnYnJhc3NfdGljaycsIDAuNDUsIDAuMDgpO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRNaXJyb3JJZCA9PT0gbS5jb25maWcuaWQpIHtcbiAgICAgICAgdGhpcy51aS51cGRhdGVBbmdsZVJlYWRvdXQobS5hbmdsZURlZyk7XG4gICAgICB9XG4gICAgICAvLyBDbGVhciBzdGFsZSBmaXp6bGVkIGJlYW0gd2hlbiBwbGF5ZXIgYWRqdXN0cyBtaXJyb3JcbiAgICAgIGlmICghdGhpcy5jaGFtYmVyQ2xlYXJlZCkge1xuICAgICAgICB0aGlzLmFjdGl2ZVRyYWNlID0gbnVsbDtcbiAgICAgICAgdGhpcy5iZWFtUGVyc2lzdGVudCA9IGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWRyYXdQcm90cmFjdG9yKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2VsZWN0ZWRBbmdsZShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuY2hhbWJlckNsZWFyZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICBjb25zdCBtID0gdGhpcy5nZXRTZWxlY3RlZE1pcnJvcigpO1xuICAgIGlmICghbSkgcmV0dXJuO1xuICAgIHRoaXMuc2V0TWlycm9yQW5nbGUobS5jb25maWcuaWQsIG0uYW5nbGVEZWcgKyBkZWx0YSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1pcnJvckZyb21Qb2ludGVyKG1pcnJvcjogUnVudGltZU1pcnJvciwgd3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0gd3ggLSBtaXJyb3IueDtcbiAgICBjb25zdCBkeSA9IHd5IC0gbWlycm9yLnk7XG4gICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA8IDEyKSByZXR1cm47XG4gICAgY29uc3QgcHRyRGVnID0gbm9ybURlZyhNYXRoLmF0YW4yKGR5LCBkeCkgKiBSQUQyREVHKTtcbiAgICAvLyBDb21wdXRlIHNpZ25lZCBzd2VlcCBmcm9tIHJlZkJhc2VEZWcgaW4gYXJjU2lnbiBkaXJlY3Rpb25cbiAgICBsZXQgZGlmZiA9IG5vcm1EZWcoKHB0ckRlZyAtIG1pcnJvci5jb25maWcucmVmQmFzZURlZykgKiBtaXJyb3IuY29uZmlnLmFyY1NpZ24pO1xuICAgIGlmIChkaWZmID4gMTgwKSB7XG4gICAgICAvLyBTbmFwIGNsZWFubHkgdG8gbmVhcmVzdCBlbmRwb2ludCAoMTBcdTAwQjAgb3IgMTcwXHUwMEIwKVxuICAgICAgZGlmZiA9IGRpZmYgPiAyNzAgPyAxMCA6IDE3MDtcbiAgICB9XG4gICAgdGhpcy5zZXRNaXJyb3JBbmdsZShtaXJyb3IuY29uZmlnLmlkLCBkaWZmKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY01pcnJvclNwcml0ZVRyYW5zZm9ybShtaXJyb3I6IFJ1bnRpbWVNaXJyb3IpOiB2b2lkIHtcbiAgICBjb25zdCBzcHIgPSB0aGlzLm1pcnJvclNwcml0ZXMuZ2V0KG1pcnJvci5jb25maWcuaWQpO1xuICAgIGlmICghc3ByKSByZXR1cm47XG4gICAgc3ByLnNldFBvc2l0aW9uKG1pcnJvci54LCBtaXJyb3IueSk7XG4gICAgY29uc3Qgbm9ybWFsRGVnID0gZ2V0TWlycm9yTm9ybWFsRGVnKG1pcnJvcik7XG4gICAgLy8gTWlycm9yIHNwcml0ZSBoYXMgaXRzIHJlZmxlY3RpdmUgZ2xhc3MgZWRnZSBmYWNpbmcgVVAgKC05MFx1MDBCMCksIHNvIGFkZCArOTBcdTAwQjBcbiAgICBzcHIuc2V0Um90YXRpb24oKG5vcm1hbERlZyArIDkwKSAqIERFRzJSQUQpO1xuICB9XG5cbiAgcHVibGljIGZpcmVCZWFtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrQW5kUGxheUJnbSgpO1xuICAgIHRoaXMucGxheVNmeFNhZmUoJ2JlYW1fZmlyZScsIDAuNzIpO1xuXG4gICAgY29uc3QgdHJhY2UgPSB0cmFjZVN1bmJlYW1zKHRoaXMuY2hhbWJlciwgdGhpcy5taXJyb3JzLCB0aGlzLmNsb3Vkcyk7XG4gICAgdGhpcy5hY3RpdmVUcmFjZSA9IHRyYWNlO1xuICAgIHRoaXMuYmVhbVByb2dyZXNzID0gMC4wNTtcbiAgICB0aGlzLmJlYW1GYWRlVGltZXIgPSAyLjQ7XG5cbiAgICBjb25zdCBhbGxIaXQgPSB0aGlzLmNoYW1iZXIucmVjZWl2ZXJzLmV2ZXJ5KChyKSA9PiB0cmFjZS5oaXRSZWNlaXZlcklkcy5pbmNsdWRlcyhyLmlkKSk7XG5cbiAgICBpZiAoYWxsSGl0KSB7XG4gICAgICB0aGlzLmJlYW1QZXJzaXN0ZW50ID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2hhbWJlckNsZWFyZWQgPSB0cnVlO1xuICAgICAgdGhpcy5jb21wbGV0ZWRDaGFtYmVycy5hZGQodGhpcy5jaGFtYmVySW5kZXgpO1xuICAgICAgdGhpcy5zY29yZSA9IHRoaXMuY29tcGxldGVkQ2hhbWJlcnMuc2l6ZSAqIDEwMDtcbiAgICAgIHNhdmVTdGF0ZTxTYXZlRGF0YT4oJ29ic2VydmF0b3J5X3Byb2dyZXNzJywge1xuICAgICAgICBjb21wbGV0ZWRDaGFtYmVyczogQXJyYXkuZnJvbSh0aGlzLmNvbXBsZXRlZENoYW1iZXJzKSxcbiAgICAgICAgbGFzdENoYW1iZXI6IHRoaXMuY2hhbWJlckluZGV4LFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucGxheVNmeFNhZmUoJ2NyeXN0YWxfaGl0JywgMC44KTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNjAsICgpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5U2Z4U2FmZSgnY2hhbWJlcl93aW4nLCAwLjc4KTtcbiAgICAgIH0pO1xuXG4gICAgICBmb3IgKGNvbnN0IHJlYyBvZiB0aGlzLmNoYW1iZXIucmVjZWl2ZXJzKSB7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyhyZWMueCwgcmVjLnksIFJFQ0VJVkVSX1RJTlRbcmVjLnJlcXVpcmVkQ29sb3JdLCAyNik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMudWkudXBkYXRlQ2hhbWJlckluZm8odGhpcy5jaGFtYmVyLCB0aGlzLmNvbXBsZXRlZENoYW1iZXJzKTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2NTAsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuY2hhbWJlckNsZWFyZWQgJiYgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnVpLnNob3dXaW5Nb2RhbCh0aGlzLmNoYW1iZXIsIHRoaXMuY2hhbWJlckluZGV4ID09PSBDSEFNQkVSUy5sZW5ndGggLSAxKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmVhbVBlcnNpc3RlbnQgPSBmYWxzZTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgzMjAsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmNoYW1iZXJDbGVhcmVkKSB7XG4gICAgICAgICAgdGhpcy5wbGF5U2Z4U2FmZSgnYmVhbV9maXp6bGUnLCAwLjYpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgLy8gU3Bhd24gc29mdCBmaXp6bGUgc3BhcmtsZXMgYXQgbm9uLXJlY2VpdmVyIGVuZHBvaW50c1xuICAgICAgZm9yIChjb25zdCBzZWcgb2YgdHJhY2Uuc2VnbWVudHMpIHtcbiAgICAgICAgaWYgKHNlZy5lbmRSZWFzb24gPT09ICd3YWxsJyB8fCBzZWcuZW5kUmVhc29uID09PSAnYm91bmRzJyB8fCBzZWcuZW5kUmVhc29uID09PSAnY2xvdWQnIHx8IHNlZy5lbmRSZWFzb24gPT09ICdiYWNrZmFjZScpIHtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtsZXMoc2VnLngyLCBzZWcueTIsIEJFQU1fSEVYW3NlZy5jb2xvcl0uY29yZSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlZy5lbmRSZWFzb24gPT09ICdyZWNlaXZlcicpIHtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtsZXMoc2VnLngyLCBzZWcueTIsIDB4ZmZlNDdhLCAxNCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRnJpZW5kbHkgZWR1Y2F0aW9uYWwgZmVlZGJhY2tcbiAgICAgIGlmICh0cmFjZS5ibG9ja2VkQnlDbG91ZCkge1xuICAgICAgICB0aGlzLnVpLnNob3dIaW50KCdCbG9ja2VkIGJ5IGEgZHJpZnRpbmcgY2xvdWQgYmFuayEgV2FpdCBhIG1vbWVudCBmb3IgY2xlYXIgc2tpZXMsIHRoZW4gZmlyZSBhZ2Fpbi4nKTtcbiAgICAgIH0gZWxzZSBpZiAodHJhY2Uud3JvbmdDb2xvckhpdHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCB3ID0gdHJhY2Uud3JvbmdDb2xvckhpdHNbMF07XG4gICAgICAgIHRoaXMudWkuc2hvd0hpbnQoYFRoYXQgY3J5c3RhbCBuZWVkcyAke3cud2FudH0gbGlnaHQhIFJvdXRlIHRoZSBiZWFtIHRocm91Z2ggdGhlICR7dy53YW50fSBzdGFpbmVkIGdsYXNzIGZpcnN0LmApO1xuICAgICAgfSBlbHNlIGlmICh0cmFjZS5oaXRSZWNlaXZlcklkcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMudWkuc2hvd0hpbnQoJ09uZSBjcnlzdGFsIGxpdCEgQWRqdXN0IHRoZSBwcmlzbSBhbmdsZSBzbyBib3RoIHJhaW5ib3cgcmF5cyBoaXQgdGhlaXIgcmVjZWl2ZXJzLicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy51aS5zaG93SGludCh0aGlzLmNoYW1iZXIuaGludFRleHQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMzUgKyBNYXRoLnJhbmRvbSgpICogMTIwO1xuICAgICAgY29uc3QgbWF4TGlmZSA9IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC41NTtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIFB1bHNlIGVtaXR0ZXIgbGVucyBnbG93XG4gICAgaWYgKHRoaXMuZW1pdHRlckdsb3cpIHtcbiAgICAgIGNvbnN0IHMgPSAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNCkgKiAwLjE0O1xuICAgICAgdGhpcy5lbWl0dGVyR2xvdy5zZXRTY2FsZShzKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZU1vdmluZ0VsZW1lbnRzKGR0KTtcblxuICAgIC8vIEFuaW1hdGUgYmVhbSBleHRlbnNpb24gYW5kIGdlbnRsZSBmaXp6bGUgZmFkZVxuICAgIGlmICh0aGlzLmFjdGl2ZVRyYWNlKSB7XG4gICAgICBpZiAodGhpcy5iZWFtUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIHRoaXMuYmVhbVByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5iZWFtUHJvZ3Jlc3MgKyBkdCAqIDMuNik7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmVhbVBlcnNpc3RlbnQpIHtcbiAgICAgICAgdGhpcy5iZWFtRmFkZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5iZWFtRmFkZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVRyYWNlID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcGFya2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zcGFya2xlc1tpXTtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk0O1xuICAgICAgcC52eSAqPSAwLjk0O1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVkcmF3U3RhdGljT3ZlcmxheXMoKTtcbiAgICB0aGlzLnJlZHJhd1Byb3RyYWN0b3IoKTtcbiAgICB0aGlzLnJlZHJhd0JlYW1zKCk7XG4gICAgdGhpcy5yZWRyYXdTcGFya2xlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNb3ZpbmdFbGVtZW50cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gMS4gVXBkYXRlIGRyaWZ0aW5nIGNsb3Vkc1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNsb3Vkcykge1xuICAgICAgY29uc3QgdCA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIGMuY29uZmlnLnNwZWVkICogTWF0aC5QSSAqIDIgKyBjLmNvbmZpZy5waGFzZSAqIE1hdGguUEkgKiAyKTtcbiAgICAgIGMueCA9IFBoYXNlci5NYXRoLkxpbmVhcihjLmNvbmZpZy54MSwgYy5jb25maWcueDIsIHQpO1xuICAgICAgYy55ID0gUGhhc2VyLk1hdGguTGluZWFyKGMuY29uZmlnLnkxLCBjLmNvbmZpZy55MiwgdCk7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmNsb3VkU3ByaXRlcy5nZXQoYy5jb25maWcuaWQpO1xuICAgICAgaWYgKHNwcikgc3ByLnNldFBvc2l0aW9uKGMueCwgYy55KTtcbiAgICB9XG5cbiAgICAvLyAyLiBVcGRhdGUgcm90YXRpbmcgcGlsbGFyIGdlYXJzIChwYXVzZSBnZW50bHkgd2hpbGUgcGxheWVyIGRyYWdzIGEgbWlycm9yIG1vdW50ZWQgb24gdGhhdCBnZWFyKVxuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdlYXJzKSB7XG4gICAgICBjb25zdCBkcmFnZ2luZ01vdW50ZWQgPVxuICAgICAgICB0aGlzLmRyYWdnaW5nTWlycm9ySWQgIT09IG51bGwgJiZcbiAgICAgICAgdGhpcy5taXJyb3JzLnNvbWUoKG0pID0+IG0uY29uZmlnLmlkID09PSB0aGlzLmRyYWdnaW5nTWlycm9ySWQgJiYgbS5jb25maWcuZ2VhcklkID09PSBnLmNvbmZpZy5pZCk7XG5cbiAgICAgIGlmICghZHJhZ2dpbmdNb3VudGVkICYmICF0aGlzLmNoYW1iZXJDbGVhcmVkKSB7XG4gICAgICAgIGcuYW5nbGVSYWQgPSBnLmNvbmZpZy5jZW50ZXJBbmdsZVJhZCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIGcuY29uZmlnLnNwZWVkICsgZy5jb25maWcucGhhc2UpICogZy5jb25maWcuc3dpbmdSYWQ7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuZ2VhclNwcml0ZXMuZ2V0KGcuY29uZmlnLmlkKTtcbiAgICAgIGlmIChzcHIpIHNwci5zZXRSb3RhdGlvbihnLmFuZ2xlUmFkKTtcblxuICAgICAgLy8gTW92ZSBhbnkgbWlycm9yIG1vdW50ZWQgb24gdGhpcyBnZWFyXG4gICAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5taXJyb3JzKSB7XG4gICAgICAgIGlmIChtLmNvbmZpZy5nZWFySWQgPT09IGcuY29uZmlnLmlkKSB7XG4gICAgICAgICAgY29uc3QgYW5nID0gZy5hbmdsZVJhZCArIChtLmNvbmZpZy5nZWFyQW5nbGVPZmZzZXQgfHwgMCk7XG4gICAgICAgICAgbS54ID0gZy5jb25maWcuY3ggKyBNYXRoLmNvcyhhbmcpICogZy5jb25maWcubW91bnRSYWRpdXM7XG4gICAgICAgICAgbS55ID0gZy5jb25maWcuY3kgKyBNYXRoLnNpbihhbmcpICogZy5jb25maWcubW91bnRSYWRpdXM7XG4gICAgICAgICAgdGhpcy5zeW5jTWlycm9yU3ByaXRlVHJhbnNmb3JtKG0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVjZWl2ZXIgcHVsc2Ugd2hlbiBlbmVyZ2l6ZWRcbiAgICBmb3IgKGNvbnN0IHJlYyBvZiB0aGlzLmNoYW1iZXIucmVjZWl2ZXJzKSB7XG4gICAgICBjb25zdCBoYWxvID0gdGhpcy5yZWNlaXZlckhhbG9zLmdldChyZWMuaWQpO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5hY3RpdmVUcmFjZT8uaGl0UmVjZWl2ZXJJZHMuaW5jbHVkZXMocmVjLmlkKSA/PyBmYWxzZTtcbiAgICAgIGlmIChoYWxvKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gaGl0ID8gMS4yNSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDgpICogMC4xMiA6IDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjUpICogMC4wNTtcbiAgICAgICAgaGFsby5zZXRTY2FsZShwdWxzZSk7XG4gICAgICAgIGhhbG8uc2V0RmlsbFN0eWxlKFJFQ0VJVkVSX1RJTlRbcmVjLnJlcXVpcmVkQ29sb3JdLCBoaXQgPyAwLjU1IDogMC4yKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdm9pZCBkdDtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3U3RhdGljT3ZlcmxheXMoKTogdm9pZCB7XG4gICAgLy8gMS4gQWRkaXRpdmUgQW5nbGUgQ2x1ZXMgY2FydmVkIGludG8gY2hhbWJlciBmbG9vclxuICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuY2hhbWJlci5jbHVlcykge1xuICAgICAgZm9yIChjb25zdCBjbHVlIG9mIHRoaXMuY2hhbWJlci5jbHVlcykge1xuICAgICAgICBjb25zdCBtID0gdGhpcy5taXJyb3JzLmZpbmQoKGl0ZW0pID0+IGl0ZW0uY29uZmlnLmlkID09PSBjbHVlLm1pcnJvcklkKTtcbiAgICAgICAgaWYgKCFtKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCByID0gMTMyO1xuICAgICAgICBjb25zdCBzdGFydFJhZCA9IGNsdWUuc3RhcnREZWcgKiBERUcyUkFEO1xuICAgICAgICBjb25zdCBzcGxpdFJhZCA9IChjbHVlLnN0YXJ0RGVnICsgY2x1ZS5hcmNTaWduICogY2x1ZS51bmtub3duRGVnKSAqIERFRzJSQUQ7XG4gICAgICAgIGNvbnN0IGVuZFJhZCA9IChjbHVlLnN0YXJ0RGVnICsgY2x1ZS5hcmNTaWduICogY2x1ZS50b3RhbERlZykgKiBERUcyUkFEO1xuICAgICAgICBjb25zdCBhbnRpY2xvY2t3aXNlID0gY2x1ZS5hcmNTaWduIDwgMDtcblxuICAgICAgICAvLyBEcmF3IGtub3duIHNlY3RvciB3ZWRnZSAodGVhbClcbiAgICAgICAgdGhpcy5jbHVlR3JhcGhpY3MuZmlsbFN0eWxlKDB4M2VkNmMyLCAwLjE2KTtcbiAgICAgICAgdGhpcy5jbHVlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLm1vdmVUbyhtLngsIG0ueSk7XG4gICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmFyYyhtLngsIG0ueSwgciwgc3BsaXRSYWQsIGVuZFJhZCwgYW50aWNsb2Nrd2lzZSk7XG4gICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmNsb3NlUGF0aCgpO1xuICAgICAgICB0aGlzLmNsdWVHcmFwaGljcy5maWxsUGF0aCgpO1xuXG4gICAgICAgIC8vIE91dGVyIHJlZmVyZW5jZSBib3VuZGFyeSByYXlzXG4gICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4ZmZlNDllLCAwLjcpO1xuICAgICAgICBjb25zdCBzRGlyID0gZGlyRnJvbURlZyhjbHVlLnN0YXJ0RGVnKTtcbiAgICAgICAgY29uc3QgZURpciA9IGRpckZyb21EZWcoY2x1ZS5zdGFydERlZyArIGNsdWUuYXJjU2lnbiAqIGNsdWUudG90YWxEZWcpO1xuICAgICAgICBjb25zdCBrRGlyID0gZGlyRnJvbURlZyhjbHVlLnN0YXJ0RGVnICsgY2x1ZS5hcmNTaWduICogY2x1ZS51bmtub3duRGVnKTtcbiAgICAgICAgdGhpcy5jbHVlR3JhcGhpY3MubGluZUJldHdlZW4obS54LCBtLnksIG0ueCArIHNEaXIueCAqIChyICsgMTYpLCBtLnkgKyBzRGlyLnkgKiAociArIDE2KSk7XG4gICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmxpbmVCZXR3ZWVuKG0ueCwgbS55LCBtLnggKyBlRGlyLnggKiAociArIDE2KSwgbS55ICsgZURpci55ICogKHIgKyAxNikpO1xuXG4gICAgICAgIC8vIERhc2hlZCBkaXZpZGVyIHJheSBmb3Iga25vd24gc2VjdG9yXG4gICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweDdlZThmYSwgMC44NSk7XG4gICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmxpbmVCZXR3ZWVuKG0ueCwgbS55LCBtLnggKyBrRGlyLnggKiAociArIDgpLCBtLnkgKyBrRGlyLnkgKiAociArIDgpKTtcblxuICAgICAgICAvLyA5MFx1MDBCMCBzcXVhcmUtY29ybmVyIHN5bWJvbCBvciAxODBcdTAwQjAgYXJjIHJpbVxuICAgICAgICBpZiAoY2x1ZS50b3RhbERlZyA9PT0gOTApIHtcbiAgICAgICAgICBjb25zdCBzcSA9IDI0O1xuICAgICAgICAgIGNvbnN0IHAxeCA9IG0ueCArIHNEaXIueCAqIHNxO1xuICAgICAgICAgIGNvbnN0IHAxeSA9IG0ueSArIHNEaXIueSAqIHNxO1xuICAgICAgICAgIGNvbnN0IHAyeCA9IHAxeCArIGVEaXIueCAqIHNxO1xuICAgICAgICAgIGNvbnN0IHAyeSA9IHAxeSArIGVEaXIueSAqIHNxO1xuICAgICAgICAgIGNvbnN0IHAzeCA9IG0ueCArIGVEaXIueCAqIHNxO1xuICAgICAgICAgIGNvbnN0IHAzeSA9IG0ueSArIGVEaXIueSAqIHNxO1xuICAgICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4MzhkMzlmLCAwLjkpO1xuICAgICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmxpbmVCZXR3ZWVuKHAxeCwgcDF5LCBwMngsIHAyeSk7XG4gICAgICAgICAgdGhpcy5jbHVlR3JhcGhpY3MubGluZUJldHdlZW4ocDJ4LCBwMnksIHAzeCwgcDN5KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmNsdWVHcmFwaGljcy5saW5lU3R5bGUoMiwgMHhmZmU0OWUsIDAuNTUpO1xuICAgICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLmFyYyhtLngsIG0ueSwgciArIDYsIHN0YXJ0UmFkLCBlbmRSYWQsIGFudGljbG9ja3dpc2UpO1xuICAgICAgICAgIHRoaXMuY2x1ZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFN0YWluZWQgR2xhc3MgRnJlcXVlbmN5IEZpbHRlciBQYW5lbHNcbiAgICB0aGlzLmdsYXNzR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5jaGFtYmVyLnN0YWluZWRHbGFzcykge1xuICAgICAgZm9yIChjb25zdCBzZyBvZiB0aGlzLmNoYW1iZXIuc3RhaW5lZEdsYXNzKSB7XG4gICAgICAgIGNvbnN0IHBhbCA9IEJFQU1fSEVYW3NnLmNvbG9yXTtcbiAgICAgICAgLy8gT3V0ZXIgZ2xvd1xuICAgICAgICB0aGlzLmdsYXNzR3JhcGhpY3MubGluZVN0eWxlKDE4LCBwYWwub3V0ZXIsIDAuMjgpO1xuICAgICAgICB0aGlzLmdsYXNzR3JhcGhpY3MubGluZUJldHdlZW4oc2cueDEsIHNnLnkxLCBzZy54Miwgc2cueTIpO1xuICAgICAgICAvLyBHbGFzcyBwYW5lIGJvZHlcbiAgICAgICAgdGhpcy5nbGFzc0dyYXBoaWNzLmxpbmVTdHlsZSg4LCBwYWwuY29yZSwgMC44NSk7XG4gICAgICAgIHRoaXMuZ2xhc3NHcmFwaGljcy5saW5lQmV0d2VlbihzZy54MSwgc2cueTEsIHNnLngyLCBzZy55Mik7XG4gICAgICAgIC8vIElubmVyIHNwZWN1bGFyIGhpZ2hsaWdodFxuICAgICAgICB0aGlzLmdsYXNzR3JhcGhpY3MubGluZVN0eWxlKDIsIHBhbC5pbm5lciwgMC45KTtcbiAgICAgICAgdGhpcy5nbGFzc0dyYXBoaWNzLmxpbmVCZXR3ZWVuKHNnLngxLCBzZy55MSwgc2cueDIsIHNnLnkyKTtcbiAgICAgICAgLy8gQnJhc3MgZW5kLXBvc3RzXG4gICAgICAgIHRoaXMuZ2xhc3NHcmFwaGljcy5maWxsU3R5bGUoMHhkOGEzNDQsIDEpO1xuICAgICAgICB0aGlzLmdsYXNzR3JhcGhpY3MuZmlsbENpcmNsZShzZy54MSwgc2cueTEsIDgpO1xuICAgICAgICB0aGlzLmdsYXNzR3JhcGhpY3MuZmlsbENpcmNsZShzZy54Miwgc2cueTIsIDgpO1xuICAgICAgICB0aGlzLmdsYXNzR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4ZmZlOWE4LCAwLjkpO1xuICAgICAgICB0aGlzLmdsYXNzR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHNnLngxLCBzZy55MSwgOCk7XG4gICAgICAgIHRoaXMuZ2xhc3NHcmFwaGljcy5zdHJva2VDaXJjbGUoc2cueDIsIHNnLnkyLCA4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1Byb3RyYWN0b3IoKTogdm9pZCB7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIGNvbnN0IG0gPSB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyA/IHRoaXMuZ2V0U2VsZWN0ZWRNaXJyb3IoKSA6IG51bGw7XG4gICAgaWYgKCFtKSB7XG4gICAgICBmb3IgKGNvbnN0IGxibCBvZiB0aGlzLnByb3RyYWN0b3JMYWJlbHMpIGxibC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjeCA9IG0ueDtcbiAgICBjb25zdCBjeSA9IG0ueTtcbiAgICBjb25zdCBSID0gOTY7XG4gICAgY29uc3QgYmFzZURlZyA9IG0uY29uZmlnLnJlZkJhc2VEZWc7XG4gICAgY29uc3Qgc2lnbiA9IG0uY29uZmlnLmFyY1NpZ247XG4gICAgY29uc3QgYW5nbGUgPSBtLmFuZ2xlRGVnO1xuICAgIGNvbnN0IGNscyA9IGNsYXNzaWZ5QW5nbGUoYW5nbGUpO1xuXG4gICAgY29uc3QgYXJjQ29sb3IgPVxuICAgICAgY2xzID09PSAncmlnaHQnID8gMHgzOGQzOWYgOiBjbHMgPT09ICdvYnR1c2UnID8gMHhjMDg0ZmMgOiAweGY1YTYyMztcblxuICAgIC8vIDEuIFRyYW5zbHVjZW50IGNpcmN1bGFyIGdsYXNzIGRpc2NcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5maWxsU3R5bGUoMHgxNjBmMDksIDAuMzQpO1xuICAgIHRoaXMucHJvdHJhY3RvckdyYXBoaWNzLmZpbGxDaXJjbGUoY3gsIGN5LCBSKTtcblxuICAgIC8vIDIuIFNoYWRlZCBtZWFzdXJlZCBhbmdsZSB3ZWRnZSBmcm9tIDBcdTAwQjAgYmFzZWxpbmUgdG8gb3V0Z29pbmcgcmF5XG4gICAgY29uc3Qgc3RhcnRSYWQgPSBiYXNlRGVnICogREVHMlJBRDtcbiAgICBjb25zdCBlbmRSYWQgPSAoYmFzZURlZyArIHNpZ24gKiBhbmdsZSkgKiBERUcyUkFEO1xuICAgIHRoaXMucHJvdHJhY3RvckdyYXBoaWNzLmZpbGxTdHlsZShhcmNDb2xvciwgMC4yOCk7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubW92ZVRvKGN4LCBjeSk7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuYXJjKGN4LCBjeSwgUiAtIDQsIHN0YXJ0UmFkLCBlbmRSYWQsIHNpZ24gPCAwKTtcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5jbG9zZVBhdGgoKTtcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5maWxsUGF0aCgpO1xuXG4gICAgLy8gMy4gT3V0ZXIgJiBpbm5lciBldGNoZWQgYnJhc3MgcmluZ3NcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweGY0Yzg2NCwgMC44OCk7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgUik7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZVN0eWxlKDEsIDB4ZmZlNDllLCAwLjM4KTtcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5zdHJva2VDaXJjbGUoY3gsIGN5LCBSIC0gMTgpO1xuXG4gICAgLy8gNC4gRGVncmVlIHRpY2sgbWFya3MgKDBcdTAwQjAuLjE4MFx1MDBCMCBhbG9uZyBhY3RpdmUgc2VtaWNpcmNsZSlcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPD0gMTgwOyBkZWcgKz0gNSkge1xuICAgICAgY29uc3Qgd29ybGREZWcgPSBiYXNlRGVnICsgc2lnbiAqIGRlZztcbiAgICAgIGNvbnN0IGRpciA9IGRpckZyb21EZWcod29ybGREZWcpO1xuICAgICAgY29uc3QgaXNNYWpvciA9IGRlZyAlIDMwID09PSAwO1xuICAgICAgY29uc3QgaXNNZWQgPSBkZWcgJSAxNSA9PT0gMDtcbiAgICAgIGNvbnN0IGlubmVyUiA9IGlzTWFqb3IgPyBSIC0gMTYgOiBpc01lZCA/IFIgLSAxMSA6IFIgLSA2O1xuICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZVN0eWxlKGlzTWFqb3IgPyAyIDogMSwgaXNNYWpvciA/IDB4ZmZlOWE4IDogMHhlMGJlN2EsIGlzTWFqb3IgPyAwLjk1IDogMC42NSk7XG4gICAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5saW5lQmV0d2VlbihjeCArIGRpci54ICogaW5uZXJSLCBjeSArIGRpci55ICogaW5uZXJSLCBjeCArIGRpci54ICogUiwgY3kgKyBkaXIueSAqIFIpO1xuICAgIH1cblxuICAgIC8vIDUuIFBvc2l0aW9uIG51bWJlcmVkIGRlZ3JlZSBsYWJlbHMgKDBcdTAwQjAsIDMwXHUwMEIwLCA2MFx1MDBCMCwgOTBcdTAwQjAsIDEyMFx1MDBCMCwgMTUwXHUwMEIwLCAxODBcdTAwQjApXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNjsgaSsrKSB7XG4gICAgICBjb25zdCBkZWcgPSBpICogMzA7XG4gICAgICBjb25zdCB3b3JsZERlZyA9IGJhc2VEZWcgKyBzaWduICogZGVnO1xuICAgICAgY29uc3QgZGlyID0gZGlyRnJvbURlZyh3b3JsZERlZyk7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLnByb3RyYWN0b3JMYWJlbHNbaV07XG4gICAgICBsYmwuc2V0UG9zaXRpb24oY3ggKyBkaXIueCAqIChSIC0gMjcpLCBjeSArIGRpci55ICogKFIgLSAyNykpO1xuICAgICAgbGJsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gNi4gQmFzZWxpbmUgcmF5ICgwXHUwMEIwIHJlZmVyZW5jZSlcbiAgICBjb25zdCBiYXNlRGlyID0gZGlyRnJvbURlZyhiYXNlRGVnKTtcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5saW5lU3R5bGUoMiwgMHhmZmU5YTgsIDAuNyk7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZUJldHdlZW4oY3gsIGN5LCBjeCArIGJhc2VEaXIueCAqIFIsIGN5ICsgYmFzZURpci55ICogUik7XG5cbiAgICAvLyA3LiBPdXRnb2luZyBhaW0gcmF5IHN0dWIgKyBkcmFnZ2FibGUgZ29sZGVuIG9yYiBoYW5kbGVcbiAgICBjb25zdCBvdXREZWcgPSBnZXRNaXJyb3JPdXRnb2luZ0RlZyhtKTtcbiAgICBjb25zdCBvdXREaXIgPSBkaXJGcm9tRGVnKG91dERlZyk7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZVN0eWxlKDMsIGFyY0NvbG9yLCAwLjk1KTtcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5saW5lQmV0d2VlbihjeCwgY3ksIGN4ICsgb3V0RGlyLnggKiAoUiArIDE4KSwgY3kgKyBvdXREaXIueSAqIChSICsgMTgpKTtcblxuICAgIC8vIFNob3J0IGRvdHRlZCBwcmV2aWV3IGd1aWRlIGJleW9uZCBwcm90cmFjdG9yXG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuZmlsbFN0eWxlKGFyY0NvbG9yLCAwLjc1KTtcbiAgICBmb3IgKGxldCBkID0gUiArIDI4OyBkIDw9IFIgKyA3NjsgZCArPSAxMikge1xuICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuZmlsbENpcmNsZShjeCArIG91dERpci54ICogZCwgY3kgKyBvdXREaXIueSAqIGQsIDIuMik7XG4gICAgfVxuXG4gICAgLy8gU2Vjb25kYXJ5IHByaXNtIHNwbGl0IHByZXZpZXcgc3R1YlxuICAgIGlmIChtLmNvbmZpZy5pc1ByaXNtICYmIG0uY29uZmlnLnNwbGl0T2Zmc2V0RGVnKSB7XG4gICAgICBjb25zdCBzcGxpdERpciA9IGRpckZyb21EZWcobm9ybURlZyhvdXREZWcgKyBtLmNvbmZpZy5zcGxpdE9mZnNldERlZykpO1xuICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHg2ZWU3ZmYsIDAuODUpO1xuICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZUJldHdlZW4oY3gsIGN5LCBjeCArIHNwbGl0RGlyLnggKiAoUiArIDEwKSwgY3kgKyBzcGxpdERpci55ICogKFIgKyAxMCkpO1xuICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuZmlsbFN0eWxlKDB4NmVlN2ZmLCAwLjcpO1xuICAgICAgZm9yIChsZXQgZCA9IFIgKyAyMDsgZCA8PSBSICsgNjA7IGQgKz0gMTIpIHtcbiAgICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuZmlsbENpcmNsZShjeCArIHNwbGl0RGlyLnggKiBkLCBjeSArIHNwbGl0RGlyLnkgKiBkLCAyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSaWdodC1hbmdsZSBzcXVhcmUgbWFya2VyIHdoZW4gZXhhY3RseSA5MFx1MDBCMFxuICAgIGlmIChjbHMgPT09ICdyaWdodCcpIHtcbiAgICAgIGNvbnN0IHNxID0gMTg7XG4gICAgICBjb25zdCBwMXggPSBjeCArIGJhc2VEaXIueCAqIHNxO1xuICAgICAgY29uc3QgcDF5ID0gY3kgKyBiYXNlRGlyLnkgKiBzcTtcbiAgICAgIGNvbnN0IHAyeCA9IHAxeCArIG91dERpci54ICogc3E7XG4gICAgICBjb25zdCBwMnkgPSBwMXkgKyBvdXREaXIueSAqIHNxO1xuICAgICAgY29uc3QgcDN4ID0gY3ggKyBvdXREaXIueCAqIHNxO1xuICAgICAgY29uc3QgcDN5ID0gY3kgKyBvdXREaXIueSAqIHNxO1xuICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHgzOGQzOWYsIDEpO1xuICAgICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MubGluZUJldHdlZW4ocDF4LCBwMXksIHAyeCwgcDJ5KTtcbiAgICAgIHRoaXMucHJvdHJhY3RvckdyYXBoaWNzLmxpbmVCZXR3ZWVuKHAyeCwgcDJ5LCBwM3gsIHAzeSk7XG4gICAgfVxuXG4gICAgLy8gRHJhZ2dhYmxlIGdvbGRlbiBzdW4tb3JiIGhhbmRsZSBvbiByaW1cbiAgICBjb25zdCBoeCA9IGN4ICsgb3V0RGlyLnggKiBSO1xuICAgIGNvbnN0IGh5ID0gY3kgKyBvdXREaXIueSAqIFI7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuZmlsbFN0eWxlKDB4MWYxMzA5LCAwLjkpO1xuICAgIHRoaXMucHJvdHJhY3RvckdyYXBoaWNzLmZpbGxDaXJjbGUoaHgsIGh5LCAxMik7XG4gICAgdGhpcy5wcm90cmFjdG9yR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZmZkZTcwLCAxKTtcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5maWxsQ2lyY2xlKGh4LCBoeSwgOC41KTtcbiAgICB0aGlzLnByb3RyYWN0b3JHcmFwaGljcy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuOTUpO1xuICAgIHRoaXMucHJvdHJhY3RvckdyYXBoaWNzLnN0cm9rZUNpcmNsZShoeCwgaHksIDExKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3QmVhbXMoKTogdm9pZCB7XG4gICAgdGhpcy5iZWFtR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlVHJhY2UgfHwgdGhpcy5hY3RpdmVUcmFjZS5zZWdtZW50cy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IGZhZGVBbHBoYSA9IHRoaXMuYmVhbVBlcnNpc3RlbnQgPyAxIDogUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5iZWFtRmFkZVRpbWVyIC8gMC42LCAwLCAxKTtcbiAgICBjb25zdCBzZWdzID0gdGhpcy5hY3RpdmVUcmFjZS5zZWdtZW50cztcbiAgICBjb25zdCB0b3RhbExlbiA9IHNlZ3MucmVkdWNlKChhY2MsIHMpID0+IGFjYyArIE1hdGguaHlwb3Qocy54MiAtIHMueDEsIHMueTIgLSBzLnkxKSwgMCk7XG4gICAgbGV0IHJlbWFpbmluZyA9IHRvdGFsTGVuICogdGhpcy5iZWFtUHJvZ3Jlc3M7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ3MubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNlZyA9IHNlZ3NbaV07XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KHNlZy54MiAtIHNlZy54MSwgc2VnLnkyIC0gc2VnLnkxKTtcbiAgICAgIGlmIChyZW1haW5pbmcgPD0gMCkgYnJlYWs7XG5cbiAgICAgIGNvbnN0IGZyYWMgPSBNYXRoLm1pbigxLCByZW1haW5pbmcgLyBNYXRoLm1heCgxLCBsZW4pKTtcbiAgICAgIHJlbWFpbmluZyAtPSBsZW47XG4gICAgICBjb25zdCBleCA9IFBoYXNlci5NYXRoLkxpbmVhcihzZWcueDEsIHNlZy54MiwgZnJhYyk7XG4gICAgICBjb25zdCBleSA9IFBoYXNlci5NYXRoLkxpbmVhcihzZWcueTEsIHNlZy55MiwgZnJhYyk7XG5cbiAgICAgIGNvbnN0IHBhbCA9IEJFQU1fSEVYW3NlZy5jb2xvcl07XG4gICAgICBjb25zdCBzaGltbWVyID0gMC44OCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE0ICsgaSkgKiAwLjEyO1xuXG4gICAgICAvLyBPdXRlciBhdG1vc3BoZXJpYyBnbG93XG4gICAgICB0aGlzLmJlYW1HcmFwaGljcy5saW5lU3R5bGUoMTgsIHBhbC5vdXRlciwgMC4yNCAqIGZhZGVBbHBoYSAqIHNoaW1tZXIpO1xuICAgICAgdGhpcy5iZWFtR3JhcGhpY3MubGluZUJldHdlZW4oc2VnLngxLCBzZWcueTEsIGV4LCBleSk7XG5cbiAgICAgIC8vIFN1YnRsZSBwcmlzbWF0aWMgcmFpbmJvdyBhdXJhIG9uIGdvbGQgYmVhbXNcbiAgICAgIGlmIChzZWcuY29sb3IgPT09ICdnb2xkJykge1xuICAgICAgICB0aGlzLmJlYW1HcmFwaGljcy5saW5lU3R5bGUoMTEsIDB4M2VkNmMyLCAwLjE1ICogZmFkZUFscGhhKTtcbiAgICAgICAgdGhpcy5iZWFtR3JhcGhpY3MubGluZUJldHdlZW4oc2VnLngxLCBzZWcueTEsIGV4LCBleSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFZpdmlkIGNvbG9yZWQgY29yZVxuICAgICAgdGhpcy5iZWFtR3JhcGhpY3MubGluZVN0eWxlKDcsIHBhbC5jb3JlLCAwLjkgKiBmYWRlQWxwaGEpO1xuICAgICAgdGhpcy5iZWFtR3JhcGhpY3MubGluZUJldHdlZW4oc2VnLngxLCBzZWcueTEsIGV4LCBleSk7XG5cbiAgICAgIC8vIFdoaXRlLWhvdCBpbm5lciBmaWxhbWVudFxuICAgICAgdGhpcy5iZWFtR3JhcGhpY3MubGluZVN0eWxlKDIuNSwgcGFsLmlubmVyLCAwLjk4ICogZmFkZUFscGhhKTtcbiAgICAgIHRoaXMuYmVhbUdyYXBoaWNzLmxpbmVCZXR3ZWVuKHNlZy54MSwgc2VnLnkxLCBleCwgZXkpO1xuXG4gICAgICAvLyBCcmlnaHQgaW1wYWN0IGZsYXJlIGF0IHJlZmxlY3Rpb24vcmVjZWl2ZXIgdmVydGV4XG4gICAgICBpZiAoZnJhYyA+PSAwLjk5KSB7XG4gICAgICAgIHRoaXMuYmVhbUdyYXBoaWNzLmZpbGxTdHlsZShwYWwuY29yZSwgMC43NSAqIGZhZGVBbHBoYSk7XG4gICAgICAgIHRoaXMuYmVhbUdyYXBoaWNzLmZpbGxDaXJjbGUoZXgsIGV5LCBzZWcuZW5kUmVhc29uID09PSAncmVjZWl2ZXInID8gMTQgOiA3KTtcbiAgICAgICAgdGhpcy5iZWFtR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjkgKiBmYWRlQWxwaGEpO1xuICAgICAgICB0aGlzLmJlYW1HcmFwaGljcy5maWxsQ2lyY2xlKGV4LCBleSwgc2VnLmVuZFJlYXNvbiA9PT0gJ3JlY2VpdmVyJyA/IDcgOiAzLjUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3U3BhcmtsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zcGFya2xlc0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3BhcmtsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gUGhhc2VyLk1hdGguQ2xhbXAocC5saWZlIC8gcC5tYXhMaWZlLCAwLCAxKTtcbiAgICAgIHRoaXMuc3BhcmtsZXNHcmFwaGljcy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5zcGFya2xlc0dyYXBoaWNzLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBzZWwgPSB0aGlzLmdldFNlbGVjdGVkTWlycm9yKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5Nb2RlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGNoYW1iZXJJbmRleDogdGhpcy5jaGFtYmVySW5kZXgsXG4gICAgICBjaGFtYmVyTmFtZTogdGhpcy5jaGFtYmVyPy5uYW1lID8/ICcnLFxuICAgICAgc2VsZWN0ZWRNaXJyb3JJZDogdGhpcy5zZWxlY3RlZE1pcnJvcklkLFxuICAgICAgc2VsZWN0ZWRBbmdsZURlZzogc2VsID8gc2VsLmFuZ2xlRGVnIDogMCxcbiAgICAgIHNlbGVjdGVkQW5nbGVDbGFzczogc2VsID8gY2xhc3NpZnlBbmdsZShzZWwuYW5nbGVEZWcpIDogJ2FjdXRlJyxcbiAgICAgIGNvbXBsZXRlZENoYW1iZXJzOiBBcnJheS5mcm9tKHRoaXMuY29tcGxldGVkQ2hhbWJlcnMpLFxuICAgICAgYmVhbUZpcmVkOiB0aGlzLmFjdGl2ZVRyYWNlICE9PSBudWxsLFxuICAgICAgcGxheWVyOiBzZWwgPyB7IHg6IHNlbC54LCB5OiBzZWwueSB9IDogeyB4OiBXT1JMRF9XIC8gMiwgeTogV09STERfSCAvIDIgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmUgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzY2VuZS5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2NlbmUuc2NlbmUucmVzdW1lKCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBsb2FkQ2hhbWJlcihpbmRleDogbnVtYmVyKSB7XG4gICAgICAgIHNjZW5lLmxvYWRDaGFtYmVyKGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBzZXRNaXJyb3JBbmdsZShtaXJyb3JJZDogc3RyaW5nLCBhbmdsZURlZzogbnVtYmVyKSB7XG4gICAgICAgIHNjZW5lLnNldE1pcnJvckFuZ2xlKG1pcnJvcklkLCBhbmdsZURlZyk7XG4gICAgICB9LFxuICAgICAgZmlyZUJlYW0oKSB7XG4gICAgICAgIHNjZW5lLmZpcmVCZWFtKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQ2hhbWJlckNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG4vLyBMb2dpY2FsIGNoYW1iZXIgY29vcmRpbmF0ZSBzcGFjZTogMTAwMCB4IDY0MFxuLy8gT3V0ZXIgd2FsbHMgZnJhbWUgdGhlIGNoYW1iZXIgY2xlYW5seSBpbnNpZGUgMC4uMTAwMCwgMC4uNjQwLlxuLy8gRXZlcnkgdGFyZ2V0IGFuZ2xlIGlzIHZlcmlmaWVkIHdpdGggZXhhY3QgTGF3IG9mIFJlZmxlY3Rpb246XG4vLyBHaXZlbiBpbmNvbWluZyBiZWFtIHRyYXZlbGluZyBhbG9uZyBkaXJEZWcsIHJlZkJhc2VEZWcgPSAoZGlyRGVnICsgMTgwKSAlIDM2MC5cbi8vIFJlZmxlY3RlZCByYXkgdHJhdmVscyBhbG9uZyBvdXREZWcgPSAocmVmQmFzZURlZyArIGFyY1NpZ24gKiB0YXJnZXRBbmdsZURlZyArIDM2MCkgJSAzNjAuXG4vLyBNaXJyb3Igbm9ybWFsIGJpc2VjdHMgcmVmQmFzZURlZyBhbmQgb3V0RGVnOiBub3JtYWxEZWcgPSByZWZCYXNlRGVnICsgYXJjU2lnbiAqICh0YXJnZXRBbmdsZURlZyAvIDIpLlxuXG5leHBvcnQgY29uc3QgV09STERfVyA9IDEwMDA7XG5leHBvcnQgY29uc3QgV09STERfSCA9IDY0MDtcblxuZXhwb3J0IGNvbnN0IENIQU1CRVJTOiBDaGFtYmVyQ29uZmlnW10gPSBbXG4gIC8vIENIQU1CRVIgSTogQWN1dGUgQW5nbGUgKDwgOTBcdTAwQjApXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICByb21hbjogJ0knLFxuICAgIG5hbWU6ICdUaGUgQWN1dGUgQWxjb3ZlJyxcbiAgICBza2lsbEJhZGdlOiAnQWN1dGUgQW5nbGVzICg8IDkwXHUwMEIwKScsXG4gICAgZ29hbFRleHQ6ICdSb3RhdGUgdGhlIGJyYXNzIG1pcnJvciB0byBmb3JtIGFuIEFjdXRlIGFuZ2xlICg8IDkwXHUwMEIwKSBhbmQgc3RyaWtlIHRoZSBjcnlzdGFsLicsXG4gICAgaGludFRleHQ6ICdBbiBBY3V0ZSBhbmdsZSBpcyBzbWFsbGVyIHRoYW4gOTBcdTAwQjAuIFRyeSBhbGlnbmluZyB0aGUgcHJvdHJhY3RvciBuZWFyIDYwXHUwMEIwIScsXG4gICAgd2luVGV4dDogJ1lvdSBtZWFzdXJlZCBhIDYwXHUwMEIwIEFjdXRlIGFuZ2xlISBBY3V0ZSBhbmdsZXMgYXJlIGFsd2F5cyBncmVhdGVyIHRoYW4gMFx1MDBCMCBhbmQgbGVzcyB0aGFuIDkwXHUwMEIwLicsXG4gICAgZW1pdHRlcjogeyB4OiAxMzAsIHk6IDQyMCwgZGlyRGVnOiAwLCBjb2xvcjogJ2dvbGQnIH0sXG4gICAgbWlycm9yczogW1xuICAgICAge1xuICAgICAgICBpZDogJ20xJyxcbiAgICAgICAgeDogNjQwLFxuICAgICAgICB5OiA0MjAsXG4gICAgICAgIHJlZkJhc2VEZWc6IDE4MCxcbiAgICAgICAgYXJjU2lnbjogMSwgLy8gc3dlZXBzIGNsb2Nrd2lzZSBmcm9tIDE4MFx1MDBCMCAoV2VzdCkgdXB3YXJkIHRvd2FyZCAyNDBcdTAwQjAgKFVwLUxlZnQpXG4gICAgICAgIGluaXRpYWxBbmdsZURlZzogMTE1LFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogNjAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgLy8gRnJvbSAoNjQwLCA0MjApIGFsb25nIDI0MFx1MDBCMDogY29zKDI0MCk9LTAuNSwgc2luKDI0MCk9LTAuODY2IC0+IGRpc3QgMjYwID0+ICg1MTAsIDE5NSlcbiAgICByZWNlaXZlcnM6IFt7IGlkOiAncjEnLCB4OiA1MTAsIHk6IDE5NSwgcmVxdWlyZWRDb2xvcjogJ2dvbGQnIH1dLFxuICAgIHdhbGxzOiBbXG4gICAgICB7IHg6IDI2MCwgeTogMTIwLCB3OiA3MiwgaDogMTkwIH0sXG4gICAgICB7IHg6IDc2MCwgeTogMTUwLCB3OiA3MiwgaDogMjAwIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyBDSEFNQkVSIElJOiBSaWdodCBBbmdsZXMgKD0gOTBcdTAwQjApXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICByb21hbjogJ0lJJyxcbiAgICBuYW1lOiAnUmlnaHQtQW5nbGUgU2FuY3R1bScsXG4gICAgc2tpbGxCYWRnZTogJ1JpZ2h0IEFuZ2xlcyAoPSA5MFx1MDBCMCknLFxuICAgIGdvYWxUZXh0OiAnVXNlIHR3byBjcmlzcCA5MFx1MDBCMCBSaWdodC1hbmdsZSByZWZsZWN0aW9ucyB0byByb3V0ZSB0aGUgc3VuYmVhbSBhcm91bmQgdGhlIHBpbGxhci4nLFxuICAgIGhpbnRUZXh0OiAnQSBSaWdodCBhbmdsZSBpcyBleGFjdGx5IDkwXHUwMEIwIFx1MjAxNCBhIHNxdWFyZSBjb3JuZXIhIFNldCBib3RoIG1pcnJvcnMgdG8gOTBcdTAwQjAuJyxcbiAgICB3aW5UZXh0OiAnVHdvIHBlcmZlY3QgOTBcdTAwQjAgUmlnaHQgYW5nbGVzISBSaWdodCBhbmdsZXMgZm9ybSBzcXVhcmUgY29ybmVycyBhbmQgYm91bmNlIGJlYW1zIHBlcnBlbmRpY3VsYXJseS4nLFxuICAgIGVtaXR0ZXI6IHsgeDogMTMwLCB5OiAxODAsIGRpckRlZzogMCwgY29sb3I6ICdnb2xkJyB9LFxuICAgIG1pcnJvcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMScsXG4gICAgICAgIHg6IDc0MCxcbiAgICAgICAgeTogMTgwLFxuICAgICAgICByZWZCYXNlRGVnOiAxODAsXG4gICAgICAgIGFyY1NpZ246IC0xLCAvLyBzd2VlcHMgZnJvbSAxODBcdTAwQjAgKFdlc3QpIGRvd24gdG8gOTBcdTAwQjAgKFNvdXRoKVxuICAgICAgICBpbml0aWFsQW5nbGVEZWc6IDU1LFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogOTAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20yJyxcbiAgICAgICAgeDogNzQwLFxuICAgICAgICB5OiA0NzAsXG4gICAgICAgIHJlZkJhc2VEZWc6IDI3MCwgLy8gaW5jb21pbmcgZnJvbSBOb3J0aFxuICAgICAgICBhcmNTaWduOiAtMSwgLy8gc3dlZXBzIGZyb20gMjcwXHUwMEIwIChOb3J0aCkgbGVmdCB0byAxODBcdTAwQjAgKFdlc3QpXG4gICAgICAgIGluaXRpYWxBbmdsZURlZzogMTI1LFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogOTAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVjZWl2ZXJzOiBbeyBpZDogJ3IxJywgeDogMjQwLCB5OiA0NzAsIHJlcXVpcmVkQ29sb3I6ICdnb2xkJyB9XSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiAzNDAsIHk6IDI3MCwgdzogMjYwLCBoOiAxMTAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIENIQU1CRVIgSUlJOiBPYnR1c2UgQW5nbGVzICg+IDkwXHUwMEIwKVxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgcm9tYW46ICdJSUknLFxuICAgIG5hbWU6ICdUaGUgT2J0dXNlIEdhbGxlcnknLFxuICAgIHNraWxsQmFkZ2U6ICdPYnR1c2UgQW5nbGVzICg+IDkwXHUwMEIwKScsXG4gICAgZ29hbFRleHQ6ICdPcGVuIHRoZSBmaXJzdCBtaXJyb3Igd2lkZSB0byBhbiBPYnR1c2UgYW5nbGUgKD4gOTBcdTAwQjApIHRvIGNsZWFyIHRoZSB0ZW1wbGUgd2FsbC4nLFxuICAgIGhpbnRUZXh0OiAnQW4gT2J0dXNlIGFuZ2xlIGlzIHdpZGVyIHRoYW4gOTBcdTAwQjAgYW5kIGxlc3MgdGhhbiAxODBcdTAwQjAuIEFpbSBNaXJyb3IgMSBhcm91bmQgMTMwXHUwMEIwIScsXG4gICAgd2luVGV4dDogJ0JyaWxsaWFudCEgTWlycm9yIDEgdXNlZCBhIDEzMFx1MDBCMCBPYnR1c2UgYW5nbGUgdG8gcmVhY2ggTWlycm9yIDIsIHRoZW4gYSA3MFx1MDBCMCBBY3V0ZSBhbmdsZSBoaXQgdGhlIGNyeXN0YWwuJyxcbiAgICBlbWl0dGVyOiB7IHg6IDEyMCwgeTogNDYwLCBkaXJEZWc6IDAsIGNvbG9yOiAnZ29sZCcgfSxcbiAgICBtaXJyb3JzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTEnLFxuICAgICAgICB4OiAzODAsXG4gICAgICAgIHk6IDQ2MCxcbiAgICAgICAgcmVmQmFzZURlZzogMTgwLFxuICAgICAgICBhcmNTaWduOiAxLCAvLyAxODAgKyAxMzAgPSAzMTBcdTAwQjAgKFVwLVJpZ2h0KVxuICAgICAgICBpbml0aWFsQW5nbGVEZWc6IDc1LFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogMTMwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgLy8gRnJvbSAoMzgwLCA0NjApIGFsb25nIDMxMFx1MDBCMCAoY29zPTAuNjQyOCwgc2luPS0wLjc2NjApLCBkaXN0IDM1MCA9PiAoNjA1LCAxOTIpXG4gICAgICAgIGlkOiAnbTInLFxuICAgICAgICB4OiA2MDUsXG4gICAgICAgIHk6IDE5MixcbiAgICAgICAgcmVmQmFzZURlZzogMTMwLCAvLyBpbmNvbWluZyB3YXMgMzEwXHUwMEIwLCBzbyBiYWNrLXJlZiBpcyAxMzBcdTAwQjBcbiAgICAgICAgYXJjU2lnbjogLTEsIC8vIDEzMCAtIDcwID0gNjBcdTAwQjAgKERvd24tUmlnaHQpXG4gICAgICAgIGluaXRpYWxBbmdsZURlZzogMTE1LFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogNzAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgLy8gRnJvbSAoNjA1LCAxOTIpIGFsb25nIDYwXHUwMEIwIChjb3M9MC41LCBzaW49MC44NjYpLCBkaXN0IDI5MCA9PiAoNzUwLCA0NDMpXG4gICAgcmVjZWl2ZXJzOiBbeyBpZDogJ3IxJywgeDogNzUwLCB5OiA0NDMsIHJlcXVpcmVkQ29sb3I6ICdnb2xkJyB9XSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiA1MjAsIHk6IDM5MCwgdzogOTYsIGg6IDE2MCB9LFxuICAgICAgeyB4OiAyMjAsIHk6IDE1MCwgdzogOTYsIGg6IDE2MCB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gQ0hBTUJFUiBJVjogQWRkaXRpdmUgQW5nbGVzIGluIGEgOTBcdTAwQjAgQ29ybmVyXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICByb21hbjogJ0lWJyxcbiAgICBuYW1lOiAnQ29ybmVyIG9mIE5pbmV0eScsXG4gICAgc2tpbGxCYWRnZTogJ0FkZGl0aXZlIDkwXHUwMEIwIENvcm5lcnMnLFxuICAgIGdvYWxUZXh0OiAnU29sdmUgdGhlIHVua25vd24gYWRqYWNlbnQgYW5nbGUgaW5zaWRlIHRoZSBjYXJ2ZWQgOTBcdTAwQjAgY29ybmVyOiAzNVx1MDBCMCArID8gPSA5MFx1MDBCMC4nLFxuICAgIGhpbnRUZXh0OiAnU3VidHJhY3QgdGhlIGtub3duIDM1XHUwMEIwIHNlY3RvciBmcm9tIHRoZSA5MFx1MDBCMCByaWdodCBjb3JuZXI6IDkwXHUwMEIwIC0gMzVcdTAwQjAgPSA1NVx1MDBCMC4nLFxuICAgIHdpblRleHQ6ICdTcG90IG9uISAzNVx1MDBCMCArIDU1XHUwMEIwID0gOTBcdTAwQjAuIEFkamFjZW50IGFuZ2xlcyBpbnNpZGUgYSByaWdodCBhbmdsZSBhbHdheXMgYWRkIHVwIHRvIDkwXHUwMEIwLicsXG4gICAgZW1pdHRlcjogeyB4OiAxMzAsIHk6IDQ2MCwgZGlyRGVnOiAwLCBjb2xvcjogJ2dvbGQnIH0sXG4gICAgbWlycm9yczogW1xuICAgICAge1xuICAgICAgICBpZDogJ20xJyxcbiAgICAgICAgeDogNjgwLFxuICAgICAgICB5OiA0NjAsXG4gICAgICAgIHJlZkJhc2VEZWc6IDE4MCxcbiAgICAgICAgYXJjU2lnbjogMSwgLy8gMTgwICsgNTUgPSAyMzVcdTAwQjAgKFVwLUxlZnQpXG4gICAgICAgIGluaXRpYWxBbmdsZURlZzogMjUsXG4gICAgICAgIHRhcmdldEFuZ2xlRGVnOiA1NSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICAvLyBGcm9tICg2ODAsIDQ2MCkgYWxvbmcgMjM1XHUwMEIwIChjb3M9LTAuNTczNiwgc2luPS0wLjgxOTIpLCBkaXN0IDM0MCA9PiAoNDg1LCAxODEpXG4gICAgcmVjZWl2ZXJzOiBbeyBpZDogJ3IxJywgeDogNDg1LCB5OiAxODEsIHJlcXVpcmVkQ29sb3I6ICdnb2xkJyB9XSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiAyNTAsIHk6IDE0MCwgdzogODAsIGg6IDIwMCB9LFxuICAgICAgeyB4OiA3NTAsIHk6IDE3MCwgdzogODAsIGg6IDIyMCB9LFxuICAgIF0sXG4gICAgY2x1ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgbWlycm9ySWQ6ICdtMScsXG4gICAgICAgIHRvdGFsRGVnOiA5MCxcbiAgICAgICAga25vd25EZWc6IDM1LFxuICAgICAgICB1bmtub3duRGVnOiA1NSxcbiAgICAgICAgc3RhcnREZWc6IDE4MCxcbiAgICAgICAgYXJjU2lnbjogMSxcbiAgICAgICAgZXF1YXRpb25MYWJlbDogJzM1XHUwMEIwICsgPyA9IDkwXHUwMEIwJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyBDSEFNQkVSIFY6IEFkZGl0aXZlIEFuZ2xlcyBvbiBhIDE4MFx1MDBCMCBTdHJhaWdodCBMaW5lXG4gIHtcbiAgICBpbmRleDogNCxcbiAgICByb21hbjogJ1YnLFxuICAgIG5hbWU6ICdUaGUgU3RyYWlnaHQtTGluZSBBcmNoJyxcbiAgICBza2lsbEJhZGdlOiAnQWRkaXRpdmUgMTgwXHUwMEIwIExpbmVzJyxcbiAgICBnb2FsVGV4dDogJ1NvbHZlIGZvciB0aGUgdW5rbm93biBhbmdsZSBhbG9uZyB0aGUgMTgwXHUwMEIwIHN0cmFpZ2h0IGFyY2g6IDExNVx1MDBCMCArID8gPSAxODBcdTAwQjAuJyxcbiAgICBoaW50VGV4dDogJ0Egc3RyYWlnaHQgbGluZSBtZWFzdXJlcyAxODBcdTAwQjAuIENvbXB1dGUgMTgwXHUwMEIwIC0gMTE1XHUwMEIwID0gNjVcdTAwQjAgZm9yIE1pcnJvciAxLCB0aGVuIGJvdW5jZSBpbnRvIHRoZSBjcnlzdGFsIScsXG4gICAgd2luVGV4dDogJ01hc3RlcmZ1bCEgMTE1XHUwMEIwICsgNjVcdTAwQjAgPSAxODBcdTAwQjAuIFN1cHBsZW1lbnRhcnkgYW5nbGVzIGFsb25nIGEgc3RyYWlnaHQgbGluZSBhbHdheXMgc3VtIHRvIDE4MFx1MDBCMC4nLFxuICAgIGVtaXR0ZXI6IHsgeDogMTMwLCB5OiA0ODAsIGRpckRlZzogMCwgY29sb3I6ICdnb2xkJyB9LFxuICAgIG1pcnJvcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMScsXG4gICAgICAgIHg6IDU2MCxcbiAgICAgICAgeTogNDgwLFxuICAgICAgICByZWZCYXNlRGVnOiAxODAsXG4gICAgICAgIGFyY1NpZ246IDEsIC8vIDE4MCArIDY1ID0gMjQ1XHUwMEIwIChVcC1MZWZ0KVxuICAgICAgICBpbml0aWFsQW5nbGVEZWc6IDEyMCxcbiAgICAgICAgdGFyZ2V0QW5nbGVEZWc6IDY1LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgLy8gRnJvbSAoNTYwLCA0ODApIGFsb25nIDI0NVx1MDBCMCAoY29zPS0wLjQyMjYsIHNpbj0tMC45MDYzKSwgZGlzdCAzMjAgPT4gKDQyNSwgMTkwKVxuICAgICAgICBpZDogJ20yJyxcbiAgICAgICAgeDogNDI1LFxuICAgICAgICB5OiAxOTAsXG4gICAgICAgIHJlZkJhc2VEZWc6IDY1LCAvLyBpbmNvbWluZyB3YXMgMjQ1XHUwMEIwLCBiYWNrLXJlZiBpcyA2NVx1MDBCMFxuICAgICAgICBhcmNTaWduOiAtMSwgLy8gNjUgLSA2NSA9IDBcdTAwQjAgKEVhc3QpXG4gICAgICAgIGluaXRpYWxBbmdsZURlZzogMTEwLFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogNjUsXG4gICAgICB9LFxuICAgIF0sXG4gICAgLy8gRnJvbSAoNDI1LCAxOTApIGFsb25nIDBcdTAwQjAgKEVhc3QpLCBkaXN0IDM3NSA9PiAoODAwLCAxOTApXG4gICAgcmVjZWl2ZXJzOiBbeyBpZDogJ3IxJywgeDogODAwLCB5OiAxOTAsIHJlcXVpcmVkQ29sb3I6ICdnb2xkJyB9XSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiA2NDAsIHk6IDI3MCwgdzogMTcwLCBoOiA4MCB9LFxuICAgIF0sXG4gICAgY2x1ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgbWlycm9ySWQ6ICdtMScsXG4gICAgICAgIHRvdGFsRGVnOiAxODAsXG4gICAgICAgIGtub3duRGVnOiAxMTUsXG4gICAgICAgIHVua25vd25EZWc6IDY1LFxuICAgICAgICBzdGFydERlZzogMTgwLFxuICAgICAgICBhcmNTaWduOiAxLFxuICAgICAgICBlcXVhdGlvbkxhYmVsOiAnMTE1XHUwMEIwICsgPyA9IDE4MFx1MDBCMCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gQ0hBTUJFUiBWSTogUHJpc20tU3BsaXR0aW5nIERvdWJsZSBSZWZsZWN0b3JcbiAge1xuICAgIGluZGV4OiA1LFxuICAgIHJvbWFuOiAnVkknLFxuICAgIG5hbWU6ICdUd2luIFByaXNtIFZhdWx0JyxcbiAgICBza2lsbEJhZGdlOiAnUHJpc20gU3BsaXR0ZXJzJyxcbiAgICBnb2FsVGV4dDogJ0FsaWduIHRoZSBjcnlzdGFsIHByaXNtIHNwbGl0dGVyIHNvIGl0cyB0d28gcmFpbmJvdyByYXlzIHN0cmlrZSBib3RoIHJlY2VpdmVycyBhdCBvbmNlIScsXG4gICAgaGludFRleHQ6ICdUaGUgcHJpc20gc3BsaXRzIG9uZSBiZWFtIGludG8gdHdvIHJheXMgMTIwXHUwMEIwIGFwYXJ0LiBTZXQgdGhlIHByaXNtIGFuZ2xlIHRvIDEyMFx1MDBCMCAoT2J0dXNlKSBzbyBib3RoIHJheXMgc3RyaWtlIHRoZSBjcnlzdGFscyEnLFxuICAgIHdpblRleHQ6ICdEYXp6bGluZyEgU2V0dGluZyB0aGUgcHJpc20gdG8gMTIwXHUwMEIwIChPYnR1c2UpIHNlbnQgdHdpbiByYXlzIGF0IDMwMFx1MDBCMCBhbmQgNjBcdTAwQjAsIGF3YWtlbmluZyBib3RoIGNyeXN0YWxzIGF0IG9uY2UhJyxcbiAgICBlbWl0dGVyOiB7IHg6IDEzMCwgeTogMzQwLCBkaXJEZWc6IDAsIGNvbG9yOiAnZ29sZCcgfSxcbiAgICBtaXJyb3JzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncDEnLFxuICAgICAgICB4OiA0NjAsXG4gICAgICAgIHk6IDM0MCxcbiAgICAgICAgcmVmQmFzZURlZzogMTgwLFxuICAgICAgICBhcmNTaWduOiAxLFxuICAgICAgICBpbml0aWFsQW5nbGVEZWc6IDc1LFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogMTIwLFxuICAgICAgICBpc1ByaXNtOiB0cnVlLFxuICAgICAgICBzcGxpdE9mZnNldERlZzogMTIwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIC8vIFByaW1hcnkgZnJvbSAoNDYwLCAzNDApIGFsb25nIDMwMFx1MDBCMCAoMC41LCAtMC44NjYpLCBkaXN0IDIyMCA9PiAoNTcwLCAxNDkpXG4gICAgLy8gU2Vjb25kYXJ5IGZyb20gKDQ2MCwgMzQwKSBhbG9uZyA2MFx1MDBCMCAoMC41LCArMC44NjYpLCBkaXN0IDIyMCA9PiAoNTcwLCA1MzEpXG4gICAgcmVjZWl2ZXJzOiBbXG4gICAgICB7IGlkOiAncjEnLCB4OiA1NzAsIHk6IDE0OSwgcmVxdWlyZWRDb2xvcjogJ2dvbGQnIH0sXG4gICAgICB7IGlkOiAncjInLCB4OiA1NzAsIHk6IDUzMSwgcmVxdWlyZWRDb2xvcjogJ2dvbGQnIH0sXG4gICAgXSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiA3NDAsIHk6IDI2MCwgdzogOTAsIGg6IDE2MCB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gQ0hBTUJFUiBWSUk6IE1vdmluZyBDbG91ZCBCYW5rcyAmIFN0YWluZWQgR2xhc3MgUGFuZWxzXG4gIHtcbiAgICBpbmRleDogNixcbiAgICByb21hbjogJ1ZJSScsXG4gICAgbmFtZTogJ0Nsb3VkICYgU3RhaW5lZCBHbGFzcyBTcGlyZScsXG4gICAgc2tpbGxCYWRnZTogJ0ZpbHRlcnMgJiBUaW1pbmcnLFxuICAgIGdvYWxUZXh0OiAnUGFzcyB0aGUgc3VuYmVhbSB0aHJvdWdoIHRoZSBydWJ5IHN0YWluZWQgZ2xhc3MgYW5kIHRpbWUgeW91ciBzaG90IGJldHdlZW4gZHJpZnRpbmcgY2xvdWRzIScsXG4gICAgaGludFRleHQ6ICdXYWl0IGZvciB0aGUgY2xvdWQgYmFuayB0byBkcmlmdCBjbGVhciwgdGhlbiBzZXQgTWlycm9yIDEgdG8gOTBcdTAwQjAgKFJpZ2h0KSB0aHJvdWdoIHRoZSBydWJ5IGdsYXNzIGFuZCBNaXJyb3IgMiB0byA2NVx1MDBCMCAoQWN1dGUpIScsXG4gICAgd2luVGV4dDogJ1BlcmZlY3QgdGltaW5nIGFuZCBnZW9tZXRyeSEgVGhlIHJ1Ynkgc3RhaW5lZCBnbGFzcyBmaWx0ZXJlZCB0aGUgYmVhbSB0byBtYXRjaCB0aGUgcnVieSBjcnlzdGFsLicsXG4gICAgZW1pdHRlcjogeyB4OiAxMzAsIHk6IDE4MCwgZGlyRGVnOiAwLCBjb2xvcjogJ2dvbGQnIH0sXG4gICAgbWlycm9yczogW1xuICAgICAge1xuICAgICAgICBpZDogJ20xJyxcbiAgICAgICAgeDogNDIwLFxuICAgICAgICB5OiAxODAsXG4gICAgICAgIHJlZkJhc2VEZWc6IDE4MCxcbiAgICAgICAgYXJjU2lnbjogLTEsIC8vIDE4MCAtIDkwID0gOTBcdTAwQjAgKFNvdXRoKVxuICAgICAgICBpbml0aWFsQW5nbGVEZWc6IDUwLFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogOTAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ20yJyxcbiAgICAgICAgeDogNDIwLFxuICAgICAgICB5OiA0NzAsXG4gICAgICAgIHJlZkJhc2VEZWc6IDI3MCxcbiAgICAgICAgYXJjU2lnbjogMSwgLy8gMjcwICsgNjUgPSAzMzVcdTAwQjAgKFVwLVJpZ2h0KVxuICAgICAgICBpbml0aWFsQW5nbGVEZWc6IDExNSxcbiAgICAgICAgdGFyZ2V0QW5nbGVEZWc6IDY1LFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlY2VpdmVyczogW3sgaWQ6ICdyMScsIHg6IDc2NCwgeTogMzA5LCByZXF1aXJlZENvbG9yOiAncnVieScgfV0sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogNTYwLCB5OiAxNTAsIHc6IDcyLCBoOiAxMzAgfSxcbiAgICBdLFxuICAgIHN0YWluZWRHbGFzczogW1xuICAgICAgLy8gU2l0cyBob3Jpem9udGFsbHkgYWNyb3NzIHRoZSB2ZXJ0aWNhbCBiZWFtIGZyb20gbTEoNDIwLDE4MCkgdG8gbTIoNDIwLDQ3MClcbiAgICAgIHsgaWQ6ICdzZzEnLCB4MTogMzUwLCB5MTogMzI1LCB4MjogNDkwLCB5MjogMzI1LCBjb2xvcjogJ3J1YnknIH0sXG4gICAgXSxcbiAgICBjbG91ZHM6IFtcbiAgICAgIC8vIERyaWZ0cyB2ZXJ0aWNhbGx5IGFjcm9zcyB0aGUgcGF0aCBiZXR3ZWVuIG0yKDQyMCw0NzApIGFuZCByMSg3NjQsMzA5KVxuICAgICAge1xuICAgICAgICBpZDogJ2MxJyxcbiAgICAgICAgeDE6IDU5MCxcbiAgICAgICAgeTE6IDIzMCxcbiAgICAgICAgeDI6IDU5MCxcbiAgICAgICAgeTI6IDUyMCxcbiAgICAgICAgcmFkaXVzWDogNTIsXG4gICAgICAgIHJhZGl1c1k6IDM0LFxuICAgICAgICBzcGVlZDogMC4xNCxcbiAgICAgICAgcGhhc2U6IDAuMSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyBDSEFNQkVSIFZJSUk6IEdyYW5kIENsb2Nrd29yayBPYnNlcnZhdG9yeSAoUm90YXRpbmcgUGlsbGFyIEdlYXIgKyBQcmlzbSArIFN0YWluZWQgR2xhc3MgKyBDbG91ZCArIDE4MFx1MDBCMCBDbHVlKVxuICB7XG4gICAgaW5kZXg6IDcsXG4gICAgcm9tYW46ICdWSUlJJyxcbiAgICBuYW1lOiAnR3JhbmQgQ2xvY2t3b3JrIE9ic2VydmF0b3J5JyxcbiAgICBza2lsbEJhZGdlOiAnTWFzdGVyIE9ic2VydmF0b3J5JyxcbiAgICBnb2FsVGV4dDogJ1NvbHZlIHRoZSAxODBcdTAwQjAgZ2Vhci1tb3VudGVkIG1pcnJvciwgc3BsaXQgdGhyb3VnaCB0aGUgcHJpc20sIGZpbHRlciBzYXBwaGlyZSBsaWdodCwgYW5kIGRvZGdlIHRoZSBjbG91ZCEnLFxuICAgIGhpbnRUZXh0OiAnT24gTWlycm9yIDEsIHNvbHZlIDUwXHUwMEIwICsgPyA9IDE4MFx1MDBCMCAoMTMwXHUwMEIwKSBhbmQgZmlyZSB3aGVuIHRoZSBicmFzcyBnZWFyIGFsaWducyEgU2V0IHRoZSBQcmlzbSB0byAxMzBcdTAwQjAuJyxcbiAgICB3aW5UZXh0OiAnR3JhbmQgTGlnaHQtS2VlcGVyISBZb3UgbWFzdGVyZWQgYWN1dGUsIHJpZ2h0LCBvYnR1c2UsIGFuZCBhZGRpdGl2ZSBhbmdsZXMgYWNyb3NzIHRoZSBlbnRpcmUgb2JzZXJ2YXRvcnkhJyxcbiAgICBlbWl0dGVyOiB7IHg6IDExMCwgeTogNDcwLCBkaXJEZWc6IDAsIGNvbG9yOiAnZ29sZCcgfSxcbiAgICBnZWFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2cxJyxcbiAgICAgICAgY3g6IDM1MCxcbiAgICAgICAgY3k6IDQ3MCxcbiAgICAgICAgcmFkaXVzOiA2OCxcbiAgICAgICAgbW91bnRSYWRpdXM6IDM0LFxuICAgICAgICBjZW50ZXJBbmdsZVJhZDogMCwgLy8gV2hlbiBhbmdsZVJhZCA9PSAwLCBtb3VudCBpcyBhdCAoMzg0LCA0NzApIHJpZ2h0IG9uIHk9NDcwIVxuICAgICAgICBzd2luZ1JhZDogMC41NSxcbiAgICAgICAgc3BlZWQ6IDAuNTUsXG4gICAgICAgIHBoYXNlOiAwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIG1pcnJvcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMScsXG4gICAgICAgIHg6IDM4NCxcbiAgICAgICAgeTogNDcwLFxuICAgICAgICByZWZCYXNlRGVnOiAxODAsXG4gICAgICAgIGFyY1NpZ246IDEsIC8vIFdhaXQ6IGlmIGluY29taW5nIGlzIEVhc3QgKDBcdTAwQjApLCByZWZCYXNlPTE4MFx1MDBCMC4gVG8gZ28gVXAtUmlnaHQgdG8gcHJpc20gYXQgKDU2MCwgMjYwKTpcbiAgICAgICAgLy8gZHggPSAxNzYsIGR5ID0gLTIxMCAtPiBhdGFuMigtMjEwLCAxNzYpID0gLTUwXHUwMEIwID0gMzEwXHUwMEIwIVxuICAgICAgICAvLyAzMTBcdTAwQjAgLSAxODBcdTAwQjAgPSAxMzBcdTAwQjAgKE9idHVzZSkhIEFuZCBvbiBhIDE4MFx1MDBCMCBzdHJhaWdodCBhcmNoOiA1MFx1MDBCMCArID8gPSAxODBcdTAwQjAgPT4gPyA9IDEzMFx1MDBCMCFcbiAgICAgICAgaW5pdGlhbEFuZ2xlRGVnOiA4NSxcbiAgICAgICAgdGFyZ2V0QW5nbGVEZWc6IDEzMCxcbiAgICAgICAgZ2VhcklkOiAnZzEnLFxuICAgICAgICBnZWFyQW5nbGVPZmZzZXQ6IDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICAvLyBGcm9tICgzODQsIDQ3MCkgYWxvbmcgMzEwXHUwMEIwIChjb3M9MC42NDI4LCBzaW49LTAuNzY2MCksIGRpc3QgMjc0ID0+ICg1NjAsIDI2MClcbiAgICAgICAgaWQ6ICdwMScsXG4gICAgICAgIHg6IDU2MCxcbiAgICAgICAgeTogMjYwLFxuICAgICAgICByZWZCYXNlRGVnOiAxMzAsIC8vIGJhY2sgdG93YXJkIG0xXG4gICAgICAgIGFyY1NpZ246IC0xLCAvLyAxMzAgLSAxMzAgPSAwXHUwMEIwIChFYXN0KSwgc3BsaXQgKzcwXHUwMEIwID0+IDcwXHUwMEIwIChEb3duLVJpZ2h0KVxuICAgICAgICBpbml0aWFsQW5nbGVEZWc6IDcwLFxuICAgICAgICB0YXJnZXRBbmdsZURlZzogMTMwLFxuICAgICAgICBpc1ByaXNtOiB0cnVlLFxuICAgICAgICBzcGxpdE9mZnNldERlZzogNzAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVjZWl2ZXJzOiBbXG4gICAgICB7IGlkOiAncjEnLCB4OiA4MzAsIHk6IDI2MCwgcmVxdWlyZWRDb2xvcjogJ3NhcHBoaXJlJyB9LFxuICAgICAgeyBpZDogJ3IyJywgeDogNjQ3LCB5OiA1MDAsIHJlcXVpcmVkQ29sb3I6ICdnb2xkJyB9LFxuICAgIF0sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogMTkwLCB5OiAxNTAsIHc6IDgwLCBoOiAxNzAgfSxcbiAgICBdLFxuICAgIHN0YWluZWRHbGFzczogW1xuICAgICAgeyBpZDogJ3NnMScsIHgxOiA3MDAsIHkxOiAxOTUsIHgyOiA3MDAsIHkyOiAzMjUsIGNvbG9yOiAnc2FwcGhpcmUnIH0sXG4gICAgXSxcbiAgICBjbG91ZHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMScsXG4gICAgICAgIHgxOiA3NDUsXG4gICAgICAgIHkxOiAxNDUsXG4gICAgICAgIHgyOiA3NDUsXG4gICAgICAgIHkyOiAzOTAsXG4gICAgICAgIHJhZGl1c1g6IDQ2LFxuICAgICAgICByYWRpdXNZOiAzMixcbiAgICAgICAgc3BlZWQ6IDAuMTMsXG4gICAgICAgIHBoYXNlOiAwLjQ1LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNsdWVzOiBbXG4gICAgICB7XG4gICAgICAgIG1pcnJvcklkOiAnbTEnLFxuICAgICAgICB0b3RhbERlZzogMTgwLFxuICAgICAgICBrbm93bkRlZzogNTAsXG4gICAgICAgIHVua25vd25EZWc6IDEzMCxcbiAgICAgICAgc3RhcnREZWc6IDE4MCxcbiAgICAgICAgYXJjU2lnbjogMSxcbiAgICAgICAgZXF1YXRpb25MYWJlbDogJzUwXHUwMEIwICsgPyA9IDE4MFx1MDBCMCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7XG4gIEFuZ2xlQ2xhc3MsXG4gIEJlYW1Db2xvcixcbiAgQ2hhbWJlckNvbmZpZyxcbiAgUmF5U2VnbWVudCxcbiAgUnVudGltZUNsb3VkLFxuICBSdW50aW1lTWlycm9yLFxuICBUcmFjZVJlc3VsdCxcbiAgVmVjMixcbiAgV2FsbFJlY3QsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgV09STERfSCwgV09STERfVyB9IGZyb20gJy4vbGV2ZWxzJztcblxuZXhwb3J0IGNvbnN0IERFRzJSQUQgPSBNYXRoLlBJIC8gMTgwO1xuZXhwb3J0IGNvbnN0IFJBRDJERUcgPSAxODAgLyBNYXRoLlBJO1xuXG5leHBvcnQgZnVuY3Rpb24gbm9ybURlZyhkZWc6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBkID0gZGVnICUgMzYwO1xuICBpZiAoZCA8IDApIGQgKz0gMzYwO1xuICByZXR1cm4gZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5QW5nbGUoZGVnOiBudW1iZXIpOiBBbmdsZUNsYXNzIHtcbiAgY29uc3Qgcm91bmRlZCA9IE1hdGgucm91bmQoZGVnKTtcbiAgaWYgKHJvdW5kZWQgPT09IDkwKSByZXR1cm4gJ3JpZ2h0JztcbiAgaWYgKHJvdW5kZWQgPT09IDE4MCkgcmV0dXJuICdzdHJhaWdodCc7XG4gIGlmIChyb3VuZGVkIDwgOTApIHJldHVybiAnYWN1dGUnO1xuICByZXR1cm4gJ29idHVzZSc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRBbmdsZUNsYXNzKGNsczogQW5nbGVDbGFzcyk6IHN0cmluZyB7XG4gIHN3aXRjaCAoY2xzKSB7XG4gICAgY2FzZSAnYWN1dGUnOlxuICAgICAgcmV0dXJuICdBY3V0ZSc7XG4gICAgY2FzZSAncmlnaHQnOlxuICAgICAgcmV0dXJuICdSaWdodCc7XG4gICAgY2FzZSAnb2J0dXNlJzpcbiAgICAgIHJldHVybiAnT2J0dXNlJztcbiAgICBjYXNlICdzdHJhaWdodCc6XG4gICAgICByZXR1cm4gJ1N0cmFpZ2h0JztcbiAgfVxufVxuXG4vKipcbiAqIENvbXB1dGVzIHRoZSBvdXRnb2luZyByYXkgZGlyZWN0aW9uIChpbiBkZWdyZWVzKSBmb3IgYSBtaXJyb3IgZ2l2ZW4gaXRzIHByb3RyYWN0b3IgYW5nbGVEZWcuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRNaXJyb3JPdXRnb2luZ0RlZyhtaXJyb3I6IFJ1bnRpbWVNaXJyb3IpOiBudW1iZXIge1xuICByZXR1cm4gbm9ybURlZyhtaXJyb3IuY29uZmlnLnJlZkJhc2VEZWcgKyBtaXJyb3IuY29uZmlnLmFyY1NpZ24gKiBtaXJyb3IuYW5nbGVEZWcpO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHRoZSBtaXJyb3IncyBwaHlzaWNhbCBzdXJmYWNlIG5vcm1hbCAoaW4gZGVncmVlcykgdGhhdCBiaXNlY3RzXG4gKiByZWZCYXNlRGVnIGFuZCB0aGUgb3V0Z29pbmcgcmF5IGRpcmVjdGlvbiwgb2JleWluZyBMYXcgb2YgUmVmbGVjdGlvbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldE1pcnJvck5vcm1hbERlZyhtaXJyb3I6IFJ1bnRpbWVNaXJyb3IpOiBudW1iZXIge1xuICByZXR1cm4gbm9ybURlZyhtaXJyb3IuY29uZmlnLnJlZkJhc2VEZWcgKyBtaXJyb3IuY29uZmlnLmFyY1NpZ24gKiAobWlycm9yLmFuZ2xlRGVnICogMC41KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkaXJGcm9tRGVnKGRlZzogbnVtYmVyKTogVmVjMiB7XG4gIGNvbnN0IHIgPSBkZWcgKiBERUcyUkFEO1xuICByZXR1cm4geyB4OiBNYXRoLmNvcyhyKSwgeTogTWF0aC5zaW4ocikgfTtcbn1cblxuLyoqXG4gKiBSYXktY2lyY2xlIGludGVyc2VjdGlvbiAocmV0dXJucyBzbWFsbGVzdCBwb3NpdGl2ZSB0ID4gbWluVCwgb3IgbnVsbCkuXG4gKi9cbmZ1bmN0aW9uIGludGVyc2VjdFJheUNpcmNsZShcbiAgb3g6IG51bWJlcixcbiAgb3k6IG51bWJlcixcbiAgZHg6IG51bWJlcixcbiAgZHk6IG51bWJlcixcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgcjogbnVtYmVyLFxuICBtaW5UID0gMlxuKTogbnVtYmVyIHwgbnVsbCB7XG4gIGNvbnN0IGZ4ID0gb3ggLSBjeDtcbiAgY29uc3QgZnkgPSBveSAtIGN5O1xuICBjb25zdCBiID0gMiAqIChmeCAqIGR4ICsgZnkgKiBkeSk7XG4gIGNvbnN0IGMgPSBmeCAqIGZ4ICsgZnkgKiBmeSAtIHIgKiByO1xuICBjb25zdCBkaXNjID0gYiAqIGIgLSA0ICogYztcbiAgaWYgKGRpc2MgPCAwKSByZXR1cm4gbnVsbDtcbiAgY29uc3Qgc3FydEQgPSBNYXRoLnNxcnQoZGlzYyk7XG4gIGNvbnN0IHQxID0gKC1iIC0gc3FydEQpICogMC41O1xuICBpZiAodDEgPiBtaW5UKSByZXR1cm4gdDE7XG4gIGNvbnN0IHQyID0gKC1iICsgc3FydEQpICogMC41O1xuICBpZiAodDIgPiBtaW5UKSByZXR1cm4gdDI7XG4gIHJldHVybiBudWxsO1xufVxuXG4vKipcbiAqIFJheS1lbGxpcHNlIGludGVyc2VjdGlvbiBmb3Igc29mdCBjbG91ZCBiYW5rcy5cbiAqL1xuZnVuY3Rpb24gaW50ZXJzZWN0UmF5RWxsaXBzZShcbiAgb3g6IG51bWJlcixcbiAgb3k6IG51bWJlcixcbiAgZHg6IG51bWJlcixcbiAgZHk6IG51bWJlcixcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgcng6IG51bWJlcixcbiAgcnk6IG51bWJlcixcbiAgbWluVCA9IDJcbik6IG51bWJlciB8IG51bGwge1xuICBjb25zdCBzeCA9IChveCAtIGN4KSAvIHJ4O1xuICBjb25zdCBzeSA9IChveSAtIGN5KSAvIHJ5O1xuICBjb25zdCB2ZHggPSBkeCAvIHJ4O1xuICBjb25zdCB2ZHkgPSBkeSAvIHJ5O1xuICBjb25zdCBhID0gdmR4ICogdmR4ICsgdmR5ICogdmR5O1xuICBjb25zdCBiID0gMiAqIChzeCAqIHZkeCArIHN5ICogdmR5KTtcbiAgY29uc3QgYyA9IHN4ICogc3ggKyBzeSAqIHN5IC0gMTtcbiAgY29uc3QgZGlzYyA9IGIgKiBiIC0gNCAqIGEgKiBjO1xuICBpZiAoZGlzYyA8IDApIHJldHVybiBudWxsO1xuICBjb25zdCBzcXJ0RCA9IE1hdGguc3FydChkaXNjKTtcbiAgY29uc3QgdDEgPSAoLWIgLSBzcXJ0RCkgLyAoMiAqIGEpO1xuICBpZiAodDEgPiBtaW5UKSByZXR1cm4gdDE7XG4gIGNvbnN0IHQyID0gKC1iICsgc3FydEQpIC8gKDIgKiBhKTtcbiAgaWYgKHQyID4gbWluVCkgcmV0dXJuIHQyO1xuICByZXR1cm4gbnVsbDtcbn1cblxuLyoqXG4gKiBSYXktQUFCQiBpbnRlcnNlY3Rpb24gZm9yIHNhbmRzdG9uZSB3YWxsIGJsb2Nrcy5cbiAqL1xuZnVuY3Rpb24gaW50ZXJzZWN0UmF5UmVjdChcbiAgb3g6IG51bWJlcixcbiAgb3k6IG51bWJlcixcbiAgZHg6IG51bWJlcixcbiAgZHk6IG51bWJlcixcbiAgcmVjdDogV2FsbFJlY3QsXG4gIG1pblQgPSAyXG4pOiBudW1iZXIgfCBudWxsIHtcbiAgbGV0IHRtaW4gPSAtSW5maW5pdHk7XG4gIGxldCB0bWF4ID0gSW5maW5pdHk7XG5cbiAgaWYgKE1hdGguYWJzKGR4KSA+IDFlLTgpIHtcbiAgICBjb25zdCB0eDEgPSAocmVjdC54IC0gb3gpIC8gZHg7XG4gICAgY29uc3QgdHgyID0gKHJlY3QueCArIHJlY3QudyAtIG94KSAvIGR4O1xuICAgIHRtaW4gPSBNYXRoLm1heCh0bWluLCBNYXRoLm1pbih0eDEsIHR4MikpO1xuICAgIHRtYXggPSBNYXRoLm1pbih0bWF4LCBNYXRoLm1heCh0eDEsIHR4MikpO1xuICB9IGVsc2UgaWYgKG94IDwgcmVjdC54IHx8IG94ID4gcmVjdC54ICsgcmVjdC53KSB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBpZiAoTWF0aC5hYnMoZHkpID4gMWUtOCkge1xuICAgIGNvbnN0IHR5MSA9IChyZWN0LnkgLSBveSkgLyBkeTtcbiAgICBjb25zdCB0eTIgPSAocmVjdC55ICsgcmVjdC5oIC0gb3kpIC8gZHk7XG4gICAgdG1pbiA9IE1hdGgubWF4KHRtaW4sIE1hdGgubWluKHR5MSwgdHkyKSk7XG4gICAgdG1heCA9IE1hdGgubWluKHRtYXgsIE1hdGgubWF4KHR5MSwgdHkyKSk7XG4gIH0gZWxzZSBpZiAob3kgPCByZWN0LnkgfHwgb3kgPiByZWN0LnkgKyByZWN0LmgpIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIGlmICh0bWF4IDwgTWF0aC5tYXgodG1pbiwgbWluVCkpIHJldHVybiBudWxsO1xuICByZXR1cm4gdG1pbiA+IG1pblQgPyB0bWluIDogdG1heDtcbn1cblxuLyoqXG4gKiBSYXktc2VnbWVudCBpbnRlcnNlY3Rpb24gZm9yIHN0YWluZWQgZ2xhc3MgZmlsdGVyIHBhbmVscy5cbiAqL1xuZnVuY3Rpb24gaW50ZXJzZWN0UmF5U2VnbWVudChcbiAgb3g6IG51bWJlcixcbiAgb3k6IG51bWJlcixcbiAgZHg6IG51bWJlcixcbiAgZHk6IG51bWJlcixcbiAgeDE6IG51bWJlcixcbiAgeTE6IG51bWJlcixcbiAgeDI6IG51bWJlcixcbiAgeTI6IG51bWJlcixcbiAgbWluVCA9IDJcbik6IG51bWJlciB8IG51bGwge1xuICBjb25zdCBzeCA9IHgyIC0geDE7XG4gIGNvbnN0IHN5ID0geTIgLSB5MTtcbiAgY29uc3QgZGVub20gPSBkeCAqIHN5IC0gZHkgKiBzeDtcbiAgaWYgKE1hdGguYWJzKGRlbm9tKSA8IDFlLTgpIHJldHVybiBudWxsO1xuICBjb25zdCBxcHggPSB4MSAtIG94O1xuICBjb25zdCBxcHkgPSB5MSAtIG95O1xuICBjb25zdCB0ID0gKHFweCAqIHN5IC0gcXB5ICogc3gpIC8gZGVub207XG4gIGNvbnN0IHUgPSAocXB4ICogZHkgLSBxcHkgKiBkeCkgLyBkZW5vbTtcbiAgaWYgKHQgPiBtaW5UICYmIHUgPj0gMCAmJiB1IDw9IDEpIHtcbiAgICByZXR1cm4gdDtcbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuLyoqXG4gKiBSYXktYm91bmRzIGludGVyc2VjdGlvbiB3aXRoIG91dGVyIGNoYW1iZXIgYm9yZGVyIChwYWRkaW5nIDI0cHgpLlxuICovXG5mdW5jdGlvbiBpbnRlcnNlY3RDaGFtYmVyQm91bmRzKG94OiBudW1iZXIsIG95OiBudW1iZXIsIGR4OiBudW1iZXIsIGR5OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBwYWQgPSAyNjtcbiAgbGV0IGJlc3QgPSAyMDAwO1xuICBpZiAoZHggPCAtMWUtNikgYmVzdCA9IE1hdGgubWluKGJlc3QsIChwYWQgLSBveCkgLyBkeCk7XG4gIGlmIChkeCA+IDFlLTYpIGJlc3QgPSBNYXRoLm1pbihiZXN0LCAoV09STERfVyAtIHBhZCAtIG94KSAvIGR4KTtcbiAgaWYgKGR5IDwgLTFlLTYpIGJlc3QgPSBNYXRoLm1pbihiZXN0LCAocGFkIC0gb3kpIC8gZHkpO1xuICBpZiAoZHkgPiAxZS02KSBiZXN0ID0gTWF0aC5taW4oYmVzdCwgKFdPUkxEX0ggLSBwYWQgLSBveSkgLyBkeSk7XG4gIHJldHVybiBNYXRoLm1heCgxMCwgYmVzdCk7XG59XG5cbmludGVyZmFjZSBQZW5kaW5nUmF5IHtcbiAgb3g6IG51bWJlcjtcbiAgb3k6IG51bWJlcjtcbiAgZHg6IG51bWJlcjtcbiAgZHk6IG51bWJlcjtcbiAgY29sb3I6IEJlYW1Db2xvcjtcbiAgYm91bmNlczogbnVtYmVyO1xuICBpZ25vcmVNaXJyb3JJZD86IHN0cmluZztcbn1cblxuLyoqXG4gKiBUcmFjZXMgc3VuYmVhbXMgdGhyb3VnaCB0aGUgY2hhbWJlciB1c2luZyB0cnVlIGdlb21ldHJpYyByZWZsZWN0aW9uIChhbmdsZSBvZiBpbmNpZGVuY2UgPSBhbmdsZSBvZiByZWZsZWN0aW9uKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRyYWNlU3VuYmVhbXMoXG4gIGNoYW1iZXI6IENoYW1iZXJDb25maWcsXG4gIG1pcnJvcnM6IFJ1bnRpbWVNaXJyb3JbXSxcbiAgY2xvdWRzOiBSdW50aW1lQ2xvdWRbXVxuKTogVHJhY2VSZXN1bHQge1xuICBjb25zdCBzZWdtZW50czogUmF5U2VnbWVudFtdID0gW107XG4gIGNvbnN0IGhpdFJlY2VpdmVyU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHdyb25nQ29sb3JIaXRzOiBBcnJheTx7IHJlY2VpdmVySWQ6IHN0cmluZzsgZ290OiBCZWFtQ29sb3I7IHdhbnQ6IEJlYW1Db2xvciB9PiA9IFtdO1xuICBsZXQgYmxvY2tlZEJ5Q2xvdWQgPSBmYWxzZTtcbiAgbGV0IGhpdEJhY2tmYWNlID0gZmFsc2U7XG5cbiAgY29uc3Qgc3RhcnREaXIgPSBkaXJGcm9tRGVnKGNoYW1iZXIuZW1pdHRlci5kaXJEZWcpO1xuICBjb25zdCBxdWV1ZTogUGVuZGluZ1JheVtdID0gW1xuICAgIHtcbiAgICAgIG94OiBjaGFtYmVyLmVtaXR0ZXIueCArIHN0YXJ0RGlyLnggKiAyOCxcbiAgICAgIG95OiBjaGFtYmVyLmVtaXR0ZXIueSArIHN0YXJ0RGlyLnkgKiAyOCxcbiAgICAgIGR4OiBzdGFydERpci54LFxuICAgICAgZHk6IHN0YXJ0RGlyLnksXG4gICAgICBjb2xvcjogY2hhbWJlci5lbWl0dGVyLmNvbG9yLFxuICAgICAgYm91bmNlczogMCxcbiAgICB9LFxuICBdO1xuXG4gIGNvbnN0IE1BWF9CT1VOQ0VTID0gODtcbiAgY29uc3QgTUlSUk9SX0hJVF9SID0gMjc7XG4gIGNvbnN0IFJFQ0VJVkVSX0hJVF9SID0gMzA7XG5cbiAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCByYXkgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICBpZiAocmF5LmJvdW5jZXMgPiBNQVhfQk9VTkNFUykgY29udGludWU7XG5cbiAgICBsZXQgYmVzdFQgPSBpbnRlcnNlY3RDaGFtYmVyQm91bmRzKHJheS5veCwgcmF5Lm95LCByYXkuZHgsIHJheS5keSk7XG4gICAgbGV0IGhpdFR5cGU6ICdib3VuZHMnIHwgJ3dhbGwnIHwgJ21pcnJvcicgfCAncmVjZWl2ZXInIHwgJ2Nsb3VkJyB8ICdnbGFzcycgPSAnYm91bmRzJztcbiAgICBsZXQgaGl0TWlycm9yOiBSdW50aW1lTWlycm9yIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGhpdFJlY2VpdmVySWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBoaXRHbGFzc0NvbG9yOiBCZWFtQ29sb3IgfCBudWxsID0gbnVsbDtcblxuICAgIC8vIDEuIFdhbGxzXG4gICAgZm9yIChjb25zdCB3YWxsIG9mIGNoYW1iZXIud2FsbHMpIHtcbiAgICAgIGNvbnN0IHQgPSBpbnRlcnNlY3RSYXlSZWN0KHJheS5veCwgcmF5Lm95LCByYXkuZHgsIHJheS5keSwgd2FsbCwgMik7XG4gICAgICBpZiAodCAhPT0gbnVsbCAmJiB0IDwgYmVzdFQpIHtcbiAgICAgICAgYmVzdFQgPSB0O1xuICAgICAgICBoaXRUeXBlID0gJ3dhbGwnO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENsb3Vkc1xuICAgIGZvciAoY29uc3QgY2xvdWQgb2YgY2xvdWRzKSB7XG4gICAgICBjb25zdCB0ID0gaW50ZXJzZWN0UmF5RWxsaXBzZShcbiAgICAgICAgcmF5Lm94LFxuICAgICAgICByYXkub3ksXG4gICAgICAgIHJheS5keCxcbiAgICAgICAgcmF5LmR5LFxuICAgICAgICBjbG91ZC54LFxuICAgICAgICBjbG91ZC55LFxuICAgICAgICBjbG91ZC5jb25maWcucmFkaXVzWCxcbiAgICAgICAgY2xvdWQuY29uZmlnLnJhZGl1c1ksXG4gICAgICAgIDJcbiAgICAgICk7XG4gICAgICBpZiAodCAhPT0gbnVsbCAmJiB0IDwgYmVzdFQpIHtcbiAgICAgICAgYmVzdFQgPSB0O1xuICAgICAgICBoaXRUeXBlID0gJ2Nsb3VkJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTdGFpbmVkIEdsYXNzIFBhbmVsc1xuICAgIGlmIChjaGFtYmVyLnN0YWluZWRHbGFzcykge1xuICAgICAgZm9yIChjb25zdCBnbGFzcyBvZiBjaGFtYmVyLnN0YWluZWRHbGFzcykge1xuICAgICAgICBjb25zdCB0ID0gaW50ZXJzZWN0UmF5U2VnbWVudChcbiAgICAgICAgICByYXkub3gsXG4gICAgICAgICAgcmF5Lm95LFxuICAgICAgICAgIHJheS5keCxcbiAgICAgICAgICByYXkuZHksXG4gICAgICAgICAgZ2xhc3MueDEsXG4gICAgICAgICAgZ2xhc3MueTEsXG4gICAgICAgICAgZ2xhc3MueDIsXG4gICAgICAgICAgZ2xhc3MueTIsXG4gICAgICAgICAgNFxuICAgICAgICApO1xuICAgICAgICBpZiAodCAhPT0gbnVsbCAmJiB0IDwgYmVzdFQpIHtcbiAgICAgICAgICBiZXN0VCA9IHQ7XG4gICAgICAgICAgaGl0VHlwZSA9ICdnbGFzcyc7XG4gICAgICAgICAgaGl0R2xhc3NDb2xvciA9IGdsYXNzLmNvbG9yO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gTWlycm9ycyAmIFByaXNtc1xuICAgIGZvciAoY29uc3QgbWlycm9yIG9mIG1pcnJvcnMpIHtcbiAgICAgIGlmIChtaXJyb3IuY29uZmlnLmlkID09PSByYXkuaWdub3JlTWlycm9ySWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdCA9IGludGVyc2VjdFJheUNpcmNsZShyYXkub3gsIHJheS5veSwgcmF5LmR4LCByYXkuZHksIG1pcnJvci54LCBtaXJyb3IueSwgTUlSUk9SX0hJVF9SLCA2KTtcbiAgICAgIGlmICh0ICE9PSBudWxsICYmIHQgPCBiZXN0VCkge1xuICAgICAgICBiZXN0VCA9IHQ7XG4gICAgICAgIGhpdFR5cGUgPSAnbWlycm9yJztcbiAgICAgICAgaGl0TWlycm9yID0gbWlycm9yO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFJlY2VpdmVyc1xuICAgIGZvciAoY29uc3QgcmVjIG9mIGNoYW1iZXIucmVjZWl2ZXJzKSB7XG4gICAgICBjb25zdCB0ID0gaW50ZXJzZWN0UmF5Q2lyY2xlKHJheS5veCwgcmF5Lm95LCByYXkuZHgsIHJheS5keSwgcmVjLngsIHJlYy55LCBSRUNFSVZFUl9ISVRfUiwgNik7XG4gICAgICBpZiAodCAhPT0gbnVsbCAmJiB0IDwgYmVzdFQpIHtcbiAgICAgICAgYmVzdFQgPSB0O1xuICAgICAgICBoaXRUeXBlID0gJ3JlY2VpdmVyJztcbiAgICAgICAgaGl0UmVjZWl2ZXJJZCA9IHJlYy5pZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb21wdXRlIGVuZHBvaW50IChzbmFwIGNsZWFubHkgdG8gbWlycm9yL3JlY2VpdmVyIGNlbnRlciBmb3IgY3Jpc3AgdmVydGV4IHZpc3VhbHMpXG4gICAgbGV0IGV4ID0gcmF5Lm94ICsgcmF5LmR4ICogYmVzdFQ7XG4gICAgbGV0IGV5ID0gcmF5Lm95ICsgcmF5LmR5ICogYmVzdFQ7XG5cbiAgICBpZiAoaGl0VHlwZSA9PT0gJ21pcnJvcicgJiYgaGl0TWlycm9yKSB7XG4gICAgICBleCA9IGhpdE1pcnJvci54O1xuICAgICAgZXkgPSBoaXRNaXJyb3IueTtcblxuICAgICAgLy8gUmVhbCBnZW9tZXRyaWMgTGF3IG9mIFJlZmxlY3Rpb24gdXNpbmcgbWlycm9yIG5vcm1hbFxuICAgICAgY29uc3Qgbm9ybWFsID0gZGlyRnJvbURlZyhnZXRNaXJyb3JOb3JtYWxEZWcoaGl0TWlycm9yKSk7XG4gICAgICBjb25zdCBkb3QgPSByYXkuZHggKiBub3JtYWwueCArIHJheS5keSAqIG5vcm1hbC55O1xuXG4gICAgICBpZiAoZG90ID49IC0wLjA1KSB7XG4gICAgICAgIC8vIEhpdCB0aGUgYnJhc3MgYmFja2luZyBvZiB0aGUgbWlycm9yXG4gICAgICAgIGhpdEJhY2tmYWNlID0gdHJ1ZTtcbiAgICAgICAgc2VnbWVudHMucHVzaCh7XG4gICAgICAgICAgeDE6IHJheS5veCxcbiAgICAgICAgICB5MTogcmF5Lm95LFxuICAgICAgICAgIHgyOiBleCxcbiAgICAgICAgICB5MjogZXksXG4gICAgICAgICAgY29sb3I6IHJheS5jb2xvcixcbiAgICAgICAgICBlbmRSZWFzb246ICdiYWNrZmFjZScsXG4gICAgICAgIH0pO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcnggPSByYXkuZHggLSAyICogZG90ICogbm9ybWFsLng7XG4gICAgICBjb25zdCByeSA9IHJheS5keSAtIDIgKiBkb3QgKiBub3JtYWwueTtcbiAgICAgIGNvbnN0IHJMZW4gPSBNYXRoLmh5cG90KHJ4LCByeSkgfHwgMTtcbiAgICAgIGNvbnN0IHJkeCA9IHJ4IC8gckxlbjtcbiAgICAgIGNvbnN0IHJkeSA9IHJ5IC8gckxlbjtcblxuICAgICAgc2VnbWVudHMucHVzaCh7XG4gICAgICAgIHgxOiByYXkub3gsXG4gICAgICAgIHkxOiByYXkub3ksXG4gICAgICAgIHgyOiBleCxcbiAgICAgICAgeTI6IGV5LFxuICAgICAgICBjb2xvcjogcmF5LmNvbG9yLFxuICAgICAgICBlbmRSZWFzb246IGhpdE1pcnJvci5jb25maWcuaXNQcmlzbSA/ICdwcmlzbScgOiAnbWlycm9yJyxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBQcmltYXJ5IHJlZmxlY3RlZCByYXlcbiAgICAgIHF1ZXVlLnB1c2goe1xuICAgICAgICBveDogZXgsXG4gICAgICAgIG95OiBleSxcbiAgICAgICAgZHg6IHJkeCxcbiAgICAgICAgZHk6IHJkeSxcbiAgICAgICAgY29sb3I6IHJheS5jb2xvcixcbiAgICAgICAgYm91bmNlczogcmF5LmJvdW5jZXMgKyAxLFxuICAgICAgICBpZ25vcmVNaXJyb3JJZDogaGl0TWlycm9yLmNvbmZpZy5pZCxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBTZWNvbmRhcnkgc3BsaXQgcmF5IGlmIHByaXNtIHNwbGl0dGVyXG4gICAgICBpZiAoaGl0TWlycm9yLmNvbmZpZy5pc1ByaXNtICYmIGhpdE1pcnJvci5jb25maWcuc3BsaXRPZmZzZXREZWcpIHtcbiAgICAgICAgY29uc3QgcHJpbWFyeURlZyA9IE1hdGguYXRhbjIocmR5LCByZHgpICogUkFEMkRFRztcbiAgICAgICAgY29uc3Qgc3BsaXREaXIgPSBkaXJGcm9tRGVnKG5vcm1EZWcocHJpbWFyeURlZyArIGhpdE1pcnJvci5jb25maWcuc3BsaXRPZmZzZXREZWcpKTtcbiAgICAgICAgcXVldWUucHVzaCh7XG4gICAgICAgICAgb3g6IGV4LFxuICAgICAgICAgIG95OiBleSxcbiAgICAgICAgICBkeDogc3BsaXREaXIueCxcbiAgICAgICAgICBkeTogc3BsaXREaXIueSxcbiAgICAgICAgICBjb2xvcjogcmF5LmNvbG9yLFxuICAgICAgICAgIGJvdW5jZXM6IHJheS5ib3VuY2VzICsgMSxcbiAgICAgICAgICBpZ25vcmVNaXJyb3JJZDogaGl0TWlycm9yLmNvbmZpZy5pZCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChoaXRUeXBlID09PSAnZ2xhc3MnICYmIGhpdEdsYXNzQ29sb3IpIHtcbiAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICB4MTogcmF5Lm94LFxuICAgICAgICB5MTogcmF5Lm95LFxuICAgICAgICB4MjogZXgsXG4gICAgICAgIHkyOiBleSxcbiAgICAgICAgY29sb3I6IHJheS5jb2xvcixcbiAgICAgICAgZW5kUmVhc29uOiAnbWlycm9yJyxcbiAgICAgIH0pO1xuICAgICAgLy8gQ29udGludWUgdGhyb3VnaCBzdGFpbmVkIGdsYXNzIHdpdGggZmlsdGVyZWQgY29sb3IgZnJlcXVlbmN5XG4gICAgICBxdWV1ZS5wdXNoKHtcbiAgICAgICAgb3g6IGV4ICsgcmF5LmR4ICogMixcbiAgICAgICAgb3k6IGV5ICsgcmF5LmR5ICogMixcbiAgICAgICAgZHg6IHJheS5keCxcbiAgICAgICAgZHk6IHJheS5keSxcbiAgICAgICAgY29sb3I6IGhpdEdsYXNzQ29sb3IsXG4gICAgICAgIGJvdW5jZXM6IHJheS5ib3VuY2VzICsgMSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoaGl0VHlwZSA9PT0gJ3JlY2VpdmVyJyAmJiBoaXRSZWNlaXZlcklkKSB7XG4gICAgICBjb25zdCByZWMgPSBjaGFtYmVyLnJlY2VpdmVycy5maW5kKChyKSA9PiByLmlkID09PSBoaXRSZWNlaXZlcklkKSE7XG4gICAgICBleCA9IHJlYy54O1xuICAgICAgZXkgPSByZWMueTtcbiAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICB4MTogcmF5Lm94LFxuICAgICAgICB5MTogcmF5Lm95LFxuICAgICAgICB4MjogZXgsXG4gICAgICAgIHkyOiBleSxcbiAgICAgICAgY29sb3I6IHJheS5jb2xvcixcbiAgICAgICAgZW5kUmVhc29uOiAncmVjZWl2ZXInLFxuICAgICAgfSk7XG4gICAgICBpZiAocmVjLnJlcXVpcmVkQ29sb3IgPT09IHJheS5jb2xvcikge1xuICAgICAgICBoaXRSZWNlaXZlclNldC5hZGQocmVjLmlkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHdyb25nQ29sb3JIaXRzLnB1c2goeyByZWNlaXZlcklkOiByZWMuaWQsIGdvdDogcmF5LmNvbG9yLCB3YW50OiByZWMucmVxdWlyZWRDb2xvciB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGhpdFR5cGUgPT09ICdjbG91ZCcpIHtcbiAgICAgIGJsb2NrZWRCeUNsb3VkID0gdHJ1ZTtcbiAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICB4MTogcmF5Lm94LFxuICAgICAgICB5MTogcmF5Lm95LFxuICAgICAgICB4MjogZXgsXG4gICAgICAgIHkyOiBleSxcbiAgICAgICAgY29sb3I6IHJheS5jb2xvcixcbiAgICAgICAgZW5kUmVhc29uOiAnY2xvdWQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICB4MTogcmF5Lm94LFxuICAgICAgICB5MTogcmF5Lm95LFxuICAgICAgICB4MjogZXgsXG4gICAgICAgIHkyOiBleSxcbiAgICAgICAgY29sb3I6IHJheS5jb2xvcixcbiAgICAgICAgZW5kUmVhc29uOiBoaXRUeXBlID09PSAnd2FsbCcgPyAnd2FsbCcgOiAnYm91bmRzJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc2VnbWVudHMsXG4gICAgaGl0UmVjZWl2ZXJJZHM6IEFycmF5LmZyb20oaGl0UmVjZWl2ZXJTZXQpLFxuICAgIHdyb25nQ29sb3JIaXRzLFxuICAgIGJsb2NrZWRCeUNsb3VkLFxuICAgIGhpdEJhY2tmYWNlLFxuICB9O1xufVxuIiwgImltcG9ydCB7IENIQU1CRVJTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgY2xhc3NpZnlBbmdsZSwgZm9ybWF0QW5nbGVDbGFzcyB9IGZyb20gJy4vZ2VvbWV0cnknO1xuaW1wb3J0IHsgQ2hhbWJlckNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25TdGVwQW5nbGU6IChkZWx0YTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkZpcmU6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXQ6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0Q2hhbWJlcjogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTmV4dENoYW1iZXI6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5Q2hhbWJlcjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlVSSB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgY2hhbWJlclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jaGFtYmVyLXRpdGxlJykhO1xuICBwcml2YXRlIGNoYW1iZXJHb2FsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jaGFtYmVyLWdvYWwnKSE7XG4gIHByaXZhdGUgYW5nbGVEZWdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbmdsZS1kZWcnKSE7XG4gIHByaXZhdGUgYW5nbGVDbGFzc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FuZ2xlLWNsYXNzJykhO1xuICBwcml2YXRlIGhpbnRUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXRvYXN0JykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB3aW5Nb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tbW9kYWwnKSE7XG4gIHByaXZhdGUgd2luRXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tZXllYnJvdycpITtcbiAgcHJpdmF0ZSB3aW5UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tdGl0bGUnKSE7XG4gIHByaXZhdGUgd2luU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tc3VtbWFyeScpITtcbiAgcHJpdmF0ZSBidG5OZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbGV2ZWxzTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWxzLW1vZGFsJykhO1xuICBwcml2YXRlIGxldmVsR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1ncmlkJykhO1xuXG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVSUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TdGFydCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1pbnVzLTUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0ZXBBbmdsZSgtNSkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWludXMtMScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RlcEFuZ2xlKC0xKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbHVzLTEnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0ZXBBbmdsZSgxKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbHVzLTUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0ZXBBbmdsZSg1KSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maXJlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25GaXJlKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc2V0KCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlV2luTW9kYWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVwbGF5Q2hhbWJlcigpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZVdpbk1vZGFsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbk5leHRDaGFtYmVyKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jaGFtYmVycycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubGV2ZWxzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1sZXZlbHMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmxldmVsc01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaGlkZVdpbk1vZGFsKCk7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ2hhbWJlckluZm8oY2hhbWJlcjogQ2hhbWJlckNvbmZpZywgY29tcGxldGVkOiBTZXQ8bnVtYmVyPik6IHZvaWQge1xuICAgIHRoaXMuY2hhbWJlclRpdGxlLnRleHRDb250ZW50ID0gYENoYW1iZXIgJHtjaGFtYmVyLnJvbWFufTogJHtjaGFtYmVyLm5hbWV9YDtcbiAgICB0aGlzLmNoYW1iZXJHb2FsLnRleHRDb250ZW50ID0gY2hhbWJlci5nb2FsVGV4dDtcbiAgICB0aGlzLnJlYnVpbGRMZXZlbEdyaWQoY2hhbWJlci5pbmRleCwgY29tcGxldGVkKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVBbmdsZVJlYWRvdXQoYW5nbGVEZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kZWQgPSBNYXRoLnJvdW5kKGFuZ2xlRGVnKTtcbiAgICBjb25zdCBjbHMgPSBjbGFzc2lmeUFuZ2xlKHJvdW5kZWQpO1xuICAgIHRoaXMuYW5nbGVEZWdFbC50ZXh0Q29udGVudCA9IGAke3JvdW5kZWR9XHUwMEIwYDtcbiAgICB0aGlzLmFuZ2xlQ2xhc3NFbC50ZXh0Q29udGVudCA9IGZvcm1hdEFuZ2xlQ2xhc3MoY2xzKTtcbiAgICB0aGlzLmFuZ2xlQ2xhc3NFbC5jbGFzc05hbWUgPSBgYW5nbGUtY2xhc3MtdGFnICR7Y2xzfWA7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBwdWJsaWMgc2hvd0hpbnQobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbk1zID0gMzYwMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5oaW50VG9hc3QudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuaGludFRvYXN0LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpbnRUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSBudWxsO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgcHVibGljIGNsZWFySGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmhpbnRUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1dpbk1vZGFsKGNoYW1iZXI6IENoYW1iZXJDb25maWcsIGlzRmluYWw6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLndpbkV5ZWJyb3cudGV4dENvbnRlbnQgPSBpc0ZpbmFsID8gJ09ic2VydmF0b3J5IE1hc3RlcmVkJyA6ICdDcnlzdGFsIEF3YWtlbmVkJztcbiAgICB0aGlzLndpblRpdGxlLnRleHRDb250ZW50ID0gaXNGaW5hbCA/ICdBbGwgQ2hhbWJlcnMgQ29tcGxldGUhJyA6IGBDaGFtYmVyICR7Y2hhbWJlci5yb21hbn0gQ2xlYXJlZCFgO1xuICAgIHRoaXMud2luU3VtbWFyeS50ZXh0Q29udGVudCA9IGNoYW1iZXIud2luVGV4dDtcbiAgICB0aGlzLmJ0bk5leHQudGV4dENvbnRlbnQgPSBpc0ZpbmFsID8gJ1BsYXkgRnJvbSBDaGFtYmVyIEknIDogJ05leHQgQ2hhbWJlcic7XG4gICAgdGhpcy53aW5Nb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlV2luTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy53aW5Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZExldmVsR3JpZChhY3RpdmVJbmRleDogbnVtYmVyLCBjb21wbGV0ZWQ6IFNldDxudW1iZXI+KTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIENIQU1CRVJTKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnbGV2ZWwtYnRuJztcbiAgICAgIGlmIChjLmluZGV4ID09PSBhY3RpdmVJbmRleCkgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgaWYgKGNvbXBsZXRlZC5oYXMoYy5pbmRleCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb21wbGV0ZWQnKTtcblxuICAgICAgY29uc3QgaGVhZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaGVhZC5jbGFzc05hbWUgPSAnbGV2ZWwtYnRuLWhlYWQnO1xuICAgICAgY29uc3QgdGl0bGVTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdGl0bGVTcGFuLnRleHRDb250ZW50ID0gYCR7Yy5yb21hbn0uICR7Yy5uYW1lfWA7XG4gICAgICBjb25zdCBzdGF0dXNTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3RhdHVzU3Bhbi50ZXh0Q29udGVudCA9IGNvbXBsZXRlZC5oYXMoYy5pbmRleCkgPyAnXHUyNjA1JyA6ICcnO1xuICAgICAgc3RhdHVzU3Bhbi5zdHlsZS5jb2xvciA9ICcjMzhkMzlmJztcbiAgICAgIGhlYWQuYXBwZW5kQ2hpbGQodGl0bGVTcGFuKTtcbiAgICAgIGhlYWQuYXBwZW5kQ2hpbGQoc3RhdHVzU3Bhbik7XG5cbiAgICAgIGNvbnN0IHNraWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBza2lsbC5jbGFzc05hbWUgPSAnbGV2ZWwtYnRuLXNraWxsJztcbiAgICAgIHNraWxsLnRleHRDb250ZW50ID0gYy5za2lsbEJhZGdlO1xuXG4gICAgICBidG4uYXBwZW5kQ2hpbGQoaGVhZCk7XG4gICAgICBidG4uYXBwZW5kQ2hpbGQoc2tpbGwpO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMubGV2ZWxzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuaGlkZVdpbk1vZGFsKCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0Q2hhbWJlcihjLmluZGV4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5sZXZlbEdyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDeEZBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ25iTyxNQUFNLFVBQVU7QUFDaEIsTUFBTSxVQUFVO0FBRWhCLE1BQU0sV0FBNEI7QUFBQTtBQUFBLElBRXZDO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxTQUFTLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxRQUFRLEdBQUcsT0FBTyxPQUFPO0FBQUEsTUFDcEQsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILFlBQVk7QUFBQSxVQUNaLFNBQVM7QUFBQTtBQUFBLFVBQ1QsaUJBQWlCO0FBQUEsVUFDakIsZ0JBQWdCO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUE7QUFBQSxNQUVBLFdBQVcsQ0FBQyxFQUFFLElBQUksTUFBTSxHQUFHLEtBQUssR0FBRyxLQUFLLGVBQWUsT0FBTyxDQUFDO0FBQUEsTUFDL0QsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxRQUNoQyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsU0FBUyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssUUFBUSxHQUFHLE9BQU8sT0FBTztBQUFBLE1BQ3BELFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxZQUFZO0FBQUEsVUFDWixTQUFTO0FBQUE7QUFBQSxVQUNULGlCQUFpQjtBQUFBLFVBQ2pCLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsWUFBWTtBQUFBO0FBQUEsVUFDWixTQUFTO0FBQUE7QUFBQSxVQUNULGlCQUFpQjtBQUFBLFVBQ2pCLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsV0FBVyxDQUFDLEVBQUUsSUFBSSxNQUFNLEdBQUcsS0FBSyxHQUFHLEtBQUssZUFBZSxPQUFPLENBQUM7QUFBQSxNQUMvRCxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsU0FBUyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssUUFBUSxHQUFHLE9BQU8sT0FBTztBQUFBLE1BQ3BELFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxZQUFZO0FBQUEsVUFDWixTQUFTO0FBQUE7QUFBQSxVQUNULGlCQUFpQjtBQUFBLFVBQ2pCLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBO0FBQUEsVUFFRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxZQUFZO0FBQUE7QUFBQSxVQUNaLFNBQVM7QUFBQTtBQUFBLFVBQ1QsaUJBQWlCO0FBQUEsVUFDakIsZ0JBQWdCO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUE7QUFBQSxNQUVBLFdBQVcsQ0FBQyxFQUFFLElBQUksTUFBTSxHQUFHLEtBQUssR0FBRyxLQUFLLGVBQWUsT0FBTyxDQUFDO0FBQUEsTUFDL0QsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxRQUNoQyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsU0FBUyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssUUFBUSxHQUFHLE9BQU8sT0FBTztBQUFBLE1BQ3BELFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxZQUFZO0FBQUEsVUFDWixTQUFTO0FBQUE7QUFBQSxVQUNULGlCQUFpQjtBQUFBLFVBQ2pCLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBO0FBQUEsTUFFQSxXQUFXLENBQUMsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEdBQUcsS0FBSyxlQUFlLE9BQU8sQ0FBQztBQUFBLE1BQy9ELE9BQU87QUFBQSxRQUNMLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDaEMsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxNQUNsQztBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLFVBQVU7QUFBQSxVQUNWLFVBQVU7QUFBQSxVQUNWLFVBQVU7QUFBQSxVQUNWLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFNBQVM7QUFBQSxVQUNULGVBQWU7QUFBQSxRQUNqQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxTQUFTLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxRQUFRLEdBQUcsT0FBTyxPQUFPO0FBQUEsTUFDcEQsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILFlBQVk7QUFBQSxVQUNaLFNBQVM7QUFBQTtBQUFBLFVBQ1QsaUJBQWlCO0FBQUEsVUFDakIsZ0JBQWdCO0FBQUEsUUFDbEI7QUFBQSxRQUNBO0FBQUE7QUFBQSxVQUVFLElBQUk7QUFBQSxVQUNKLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILFlBQVk7QUFBQTtBQUFBLFVBQ1osU0FBUztBQUFBO0FBQUEsVUFDVCxpQkFBaUI7QUFBQSxVQUNqQixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQTtBQUFBLE1BRUEsV0FBVyxDQUFDLEVBQUUsSUFBSSxNQUFNLEdBQUcsS0FBSyxHQUFHLEtBQUssZUFBZSxPQUFPLENBQUM7QUFBQSxNQUMvRCxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsR0FBRztBQUFBLE1BQ2xDO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsVUFBVTtBQUFBLFVBQ1YsVUFBVTtBQUFBLFVBQ1YsVUFBVTtBQUFBLFVBQ1YsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsU0FBUztBQUFBLFVBQ1QsZUFBZTtBQUFBLFFBQ2pCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULFNBQVMsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLFFBQVEsR0FBRyxPQUFPLE9BQU87QUFBQSxNQUNwRCxTQUFTO0FBQUEsUUFDUDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsWUFBWTtBQUFBLFVBQ1osU0FBUztBQUFBLFVBQ1QsaUJBQWlCO0FBQUEsVUFDakIsZ0JBQWdCO0FBQUEsVUFDaEIsU0FBUztBQUFBLFVBQ1QsZ0JBQWdCO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUE7QUFBQTtBQUFBLE1BR0EsV0FBVztBQUFBLFFBQ1QsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEdBQUcsS0FBSyxlQUFlLE9BQU87QUFBQSxRQUNsRCxFQUFFLElBQUksTUFBTSxHQUFHLEtBQUssR0FBRyxLQUFLLGVBQWUsT0FBTztBQUFBLE1BQ3BEO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsU0FBUyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssUUFBUSxHQUFHLE9BQU8sT0FBTztBQUFBLE1BQ3BELFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxZQUFZO0FBQUEsVUFDWixTQUFTO0FBQUE7QUFBQSxVQUNULGlCQUFpQjtBQUFBLFVBQ2pCLGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsWUFBWTtBQUFBLFVBQ1osU0FBUztBQUFBO0FBQUEsVUFDVCxpQkFBaUI7QUFBQSxVQUNqQixnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFdBQVcsQ0FBQyxFQUFFLElBQUksTUFBTSxHQUFHLEtBQUssR0FBRyxLQUFLLGVBQWUsT0FBTyxDQUFDO0FBQUEsTUFDL0QsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxNQUNsQztBQUFBLE1BQ0EsY0FBYztBQUFBO0FBQUEsUUFFWixFQUFFLElBQUksT0FBTyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUssT0FBTyxPQUFPO0FBQUEsTUFDakU7QUFBQSxNQUNBLFFBQVE7QUFBQTtBQUFBLFFBRU47QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLFNBQVM7QUFBQSxVQUNULFNBQVM7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULFNBQVMsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLFFBQVEsR0FBRyxPQUFPLE9BQU87QUFBQSxNQUNwRCxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsZ0JBQWdCO0FBQUE7QUFBQSxVQUNoQixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxZQUFZO0FBQUEsVUFDWixTQUFTO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFHVCxpQkFBaUI7QUFBQSxVQUNqQixnQkFBZ0I7QUFBQSxVQUNoQixRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxRQUNuQjtBQUFBLFFBQ0E7QUFBQTtBQUFBLFVBRUUsSUFBSTtBQUFBLFVBQ0osR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsWUFBWTtBQUFBO0FBQUEsVUFDWixTQUFTO0FBQUE7QUFBQSxVQUNULGlCQUFpQjtBQUFBLFVBQ2pCLGdCQUFnQjtBQUFBLFVBQ2hCLFNBQVM7QUFBQSxVQUNULGdCQUFnQjtBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsRUFBRSxJQUFJLE1BQU0sR0FBRyxLQUFLLEdBQUcsS0FBSyxlQUFlLFdBQVc7QUFBQSxRQUN0RCxFQUFFLElBQUksTUFBTSxHQUFHLEtBQUssR0FBRyxLQUFLLGVBQWUsT0FBTztBQUFBLE1BQ3BEO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQ2xDO0FBQUEsTUFDQSxjQUFjO0FBQUEsUUFDWixFQUFFLElBQUksT0FBTyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUssT0FBTyxXQUFXO0FBQUEsTUFDckU7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixTQUFTO0FBQUEsVUFDVCxTQUFTO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxVQUFVO0FBQUEsVUFDVixVQUFVO0FBQUEsVUFDVixVQUFVO0FBQUEsVUFDVixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsVUFDVCxlQUFlO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQzlXTyxNQUFNLFVBQVUsS0FBSyxLQUFLO0FBQzFCLE1BQU0sVUFBVSxNQUFNLEtBQUs7QUFFM0IsV0FBUyxRQUFRLEtBQXFCO0FBQzNDLFFBQUksSUFBSSxNQUFNO0FBQ2QsUUFBSSxJQUFJLEVBQUcsTUFBSztBQUNoQixXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsY0FBYyxLQUF5QjtBQUNyRCxVQUFNLFVBQVUsS0FBSyxNQUFNLEdBQUc7QUFDOUIsUUFBSSxZQUFZLEdBQUksUUFBTztBQUMzQixRQUFJLFlBQVksSUFBSyxRQUFPO0FBQzVCLFFBQUksVUFBVSxHQUFJLFFBQU87QUFDekIsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLGlCQUFpQixLQUF5QjtBQUN4RCxZQUFRLEtBQUs7QUFBQSxNQUNYLEtBQUs7QUFDSCxlQUFPO0FBQUEsTUFDVCxLQUFLO0FBQ0gsZUFBTztBQUFBLE1BQ1QsS0FBSztBQUNILGVBQU87QUFBQSxNQUNULEtBQUs7QUFDSCxlQUFPO0FBQUEsSUFDWDtBQUFBLEVBQ0Y7QUFLTyxXQUFTLHFCQUFxQixRQUErQjtBQUNsRSxXQUFPLFFBQVEsT0FBTyxPQUFPLGFBQWEsT0FBTyxPQUFPLFVBQVUsT0FBTyxRQUFRO0FBQUEsRUFDbkY7QUFNTyxXQUFTLG1CQUFtQixRQUErQjtBQUNoRSxXQUFPLFFBQVEsT0FBTyxPQUFPLGFBQWEsT0FBTyxPQUFPLFdBQVcsT0FBTyxXQUFXLElBQUk7QUFBQSxFQUMzRjtBQUVPLFdBQVMsV0FBVyxLQUFtQjtBQUM1QyxVQUFNLElBQUksTUFBTTtBQUNoQixXQUFPLEVBQUUsR0FBRyxLQUFLLElBQUksQ0FBQyxHQUFHLEdBQUcsS0FBSyxJQUFJLENBQUMsRUFBRTtBQUFBLEVBQzFDO0FBS0EsV0FBUyxtQkFDUCxJQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsSUFDQSxHQUNBLE9BQU8sR0FDUTtBQUNmLFVBQU0sS0FBSyxLQUFLO0FBQ2hCLFVBQU0sS0FBSyxLQUFLO0FBQ2hCLFVBQU0sSUFBSSxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQzlCLFVBQU0sSUFBSSxLQUFLLEtBQUssS0FBSyxLQUFLLElBQUk7QUFDbEMsVUFBTSxPQUFPLElBQUksSUFBSSxJQUFJO0FBQ3pCLFFBQUksT0FBTyxFQUFHLFFBQU87QUFDckIsVUFBTSxRQUFRLEtBQUssS0FBSyxJQUFJO0FBQzVCLFVBQU0sTUFBTSxDQUFDLElBQUksU0FBUztBQUMxQixRQUFJLEtBQUssS0FBTSxRQUFPO0FBQ3RCLFVBQU0sTUFBTSxDQUFDLElBQUksU0FBUztBQUMxQixRQUFJLEtBQUssS0FBTSxRQUFPO0FBQ3RCLFdBQU87QUFBQSxFQUNUO0FBS0EsV0FBUyxvQkFDUCxJQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsT0FBTyxHQUNRO0FBQ2YsVUFBTSxNQUFNLEtBQUssTUFBTTtBQUN2QixVQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ3ZCLFVBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQU0sSUFBSSxNQUFNLE1BQU0sTUFBTTtBQUM1QixVQUFNLElBQUksS0FBSyxLQUFLLE1BQU0sS0FBSztBQUMvQixVQUFNLElBQUksS0FBSyxLQUFLLEtBQUssS0FBSztBQUM5QixVQUFNLE9BQU8sSUFBSSxJQUFJLElBQUksSUFBSTtBQUM3QixRQUFJLE9BQU8sRUFBRyxRQUFPO0FBQ3JCLFVBQU0sUUFBUSxLQUFLLEtBQUssSUFBSTtBQUM1QixVQUFNLE1BQU0sQ0FBQyxJQUFJLFVBQVUsSUFBSTtBQUMvQixRQUFJLEtBQUssS0FBTSxRQUFPO0FBQ3RCLFVBQU0sTUFBTSxDQUFDLElBQUksVUFBVSxJQUFJO0FBQy9CLFFBQUksS0FBSyxLQUFNLFFBQU87QUFDdEIsV0FBTztBQUFBLEVBQ1Q7QUFLQSxXQUFTLGlCQUNQLElBQ0EsSUFDQSxJQUNBLElBQ0EsTUFDQSxPQUFPLEdBQ1E7QUFDZixRQUFJLE9BQU87QUFDWCxRQUFJLE9BQU87QUFFWCxRQUFJLEtBQUssSUFBSSxFQUFFLElBQUksTUFBTTtBQUN2QixZQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU07QUFDNUIsWUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLElBQUksTUFBTTtBQUNyQyxhQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLEdBQUcsQ0FBQztBQUN4QyxhQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLEdBQUcsQ0FBQztBQUFBLElBQzFDLFdBQVcsS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLElBQUksS0FBSyxHQUFHO0FBQzlDLGFBQU87QUFBQSxJQUNUO0FBRUEsUUFBSSxLQUFLLElBQUksRUFBRSxJQUFJLE1BQU07QUFDdkIsWUFBTSxPQUFPLEtBQUssSUFBSSxNQUFNO0FBQzVCLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLE1BQU07QUFDckMsYUFBTyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksS0FBSyxHQUFHLENBQUM7QUFDeEMsYUFBTyxLQUFLLElBQUksTUFBTSxLQUFLLElBQUksS0FBSyxHQUFHLENBQUM7QUFBQSxJQUMxQyxXQUFXLEtBQUssS0FBSyxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssR0FBRztBQUM5QyxhQUFPO0FBQUEsSUFDVDtBQUVBLFFBQUksT0FBTyxLQUFLLElBQUksTUFBTSxJQUFJLEVBQUcsUUFBTztBQUN4QyxXQUFPLE9BQU8sT0FBTyxPQUFPO0FBQUEsRUFDOUI7QUFLQSxXQUFTLG9CQUNQLElBQ0EsSUFDQSxJQUNBLElBQ0EsSUFDQSxJQUNBLElBQ0EsSUFDQSxPQUFPLEdBQ1E7QUFDZixVQUFNLEtBQUssS0FBSztBQUNoQixVQUFNLEtBQUssS0FBSztBQUNoQixVQUFNLFFBQVEsS0FBSyxLQUFLLEtBQUs7QUFDN0IsUUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEtBQU0sUUFBTztBQUNuQyxVQUFNLE1BQU0sS0FBSztBQUNqQixVQUFNLE1BQU0sS0FBSztBQUNqQixVQUFNLEtBQUssTUFBTSxLQUFLLE1BQU0sTUFBTTtBQUNsQyxVQUFNLEtBQUssTUFBTSxLQUFLLE1BQU0sTUFBTTtBQUNsQyxRQUFJLElBQUksUUFBUSxLQUFLLEtBQUssS0FBSyxHQUFHO0FBQ2hDLGFBQU87QUFBQSxJQUNUO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFLQSxXQUFTLHVCQUF1QixJQUFZLElBQVksSUFBWSxJQUFvQjtBQUN0RixVQUFNLE1BQU07QUFDWixRQUFJLE9BQU87QUFDWCxRQUFJLEtBQUssTUFBTyxRQUFPLEtBQUssSUFBSSxPQUFPLE1BQU0sTUFBTSxFQUFFO0FBQ3JELFFBQUksS0FBSyxLQUFNLFFBQU8sS0FBSyxJQUFJLE9BQU8sVUFBVSxNQUFNLE1BQU0sRUFBRTtBQUM5RCxRQUFJLEtBQUssTUFBTyxRQUFPLEtBQUssSUFBSSxPQUFPLE1BQU0sTUFBTSxFQUFFO0FBQ3JELFFBQUksS0FBSyxLQUFNLFFBQU8sS0FBSyxJQUFJLE9BQU8sVUFBVSxNQUFNLE1BQU0sRUFBRTtBQUM5RCxXQUFPLEtBQUssSUFBSSxJQUFJLElBQUk7QUFBQSxFQUMxQjtBQWVPLFdBQVMsY0FDZCxTQUNBLFNBQ0EsUUFDYTtBQUNiLFVBQU0sV0FBeUIsQ0FBQztBQUNoQyxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlGLENBQUM7QUFDeEYsUUFBSSxpQkFBaUI7QUFDckIsUUFBSSxjQUFjO0FBRWxCLFVBQU0sV0FBVyxXQUFXLFFBQVEsUUFBUSxNQUFNO0FBQ2xELFVBQU0sUUFBc0I7QUFBQSxNQUMxQjtBQUFBLFFBQ0UsSUFBSSxRQUFRLFFBQVEsSUFBSSxTQUFTLElBQUk7QUFBQSxRQUNyQyxJQUFJLFFBQVEsUUFBUSxJQUFJLFNBQVMsSUFBSTtBQUFBLFFBQ3JDLElBQUksU0FBUztBQUFBLFFBQ2IsSUFBSSxTQUFTO0FBQUEsUUFDYixPQUFPLFFBQVEsUUFBUTtBQUFBLFFBQ3ZCLFNBQVM7QUFBQSxNQUNYO0FBQUEsSUFDRjtBQUVBLFVBQU0sY0FBYztBQUNwQixVQUFNLGVBQWU7QUFDckIsVUFBTSxpQkFBaUI7QUFFdkIsV0FBTyxNQUFNLFNBQVMsR0FBRztBQUN2QixZQUFNLE1BQU0sTUFBTSxNQUFNO0FBQ3hCLFVBQUksSUFBSSxVQUFVLFlBQWE7QUFFL0IsVUFBSSxRQUFRLHVCQUF1QixJQUFJLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDakUsVUFBSSxVQUF5RTtBQUM3RSxVQUFJLFlBQWtDO0FBQ3RDLFVBQUksZ0JBQStCO0FBQ25DLFVBQUksZ0JBQWtDO0FBR3RDLGlCQUFXLFFBQVEsUUFBUSxPQUFPO0FBQ2hDLGNBQU0sSUFBSSxpQkFBaUIsSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLE1BQU0sQ0FBQztBQUNsRSxZQUFJLE1BQU0sUUFBUSxJQUFJLE9BQU87QUFDM0Isa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBR0EsaUJBQVcsU0FBUyxRQUFRO0FBQzFCLGNBQU0sSUFBSTtBQUFBLFVBQ1IsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sTUFBTSxPQUFPO0FBQUEsVUFDYixNQUFNLE9BQU87QUFBQSxVQUNiO0FBQUEsUUFDRjtBQUNBLFlBQUksTUFBTSxRQUFRLElBQUksT0FBTztBQUMzQixrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLFFBQVEsY0FBYztBQUN4QixtQkFBVyxTQUFTLFFBQVEsY0FBYztBQUN4QyxnQkFBTSxJQUFJO0FBQUEsWUFDUixJQUFJO0FBQUEsWUFDSixJQUFJO0FBQUEsWUFDSixJQUFJO0FBQUEsWUFDSixJQUFJO0FBQUEsWUFDSixNQUFNO0FBQUEsWUFDTixNQUFNO0FBQUEsWUFDTixNQUFNO0FBQUEsWUFDTixNQUFNO0FBQUEsWUFDTjtBQUFBLFVBQ0Y7QUFDQSxjQUFJLE1BQU0sUUFBUSxJQUFJLE9BQU87QUFDM0Isb0JBQVE7QUFDUixzQkFBVTtBQUNWLDRCQUFnQixNQUFNO0FBQUEsVUFDeEI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLGlCQUFXLFVBQVUsU0FBUztBQUM1QixZQUFJLE9BQU8sT0FBTyxPQUFPLElBQUksZUFBZ0I7QUFDN0MsY0FBTSxJQUFJLG1CQUFtQixJQUFJLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksT0FBTyxHQUFHLE9BQU8sR0FBRyxjQUFjLENBQUM7QUFDaEcsWUFBSSxNQUFNLFFBQVEsSUFBSSxPQUFPO0FBQzNCLGtCQUFRO0FBQ1Isb0JBQVU7QUFDVixzQkFBWTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBR0EsaUJBQVcsT0FBTyxRQUFRLFdBQVc7QUFDbkMsY0FBTSxJQUFJLG1CQUFtQixJQUFJLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLElBQUksR0FBRyxnQkFBZ0IsQ0FBQztBQUM1RixZQUFJLE1BQU0sUUFBUSxJQUFJLE9BQU87QUFDM0Isa0JBQVE7QUFDUixvQkFBVTtBQUNWLDBCQUFnQixJQUFJO0FBQUEsUUFDdEI7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUs7QUFDM0IsVUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUs7QUFFM0IsVUFBSSxZQUFZLFlBQVksV0FBVztBQUNyQyxhQUFLLFVBQVU7QUFDZixhQUFLLFVBQVU7QUFHZixjQUFNLFNBQVMsV0FBVyxtQkFBbUIsU0FBUyxDQUFDO0FBQ3ZELGNBQU0sTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxPQUFPO0FBRWhELFlBQUksT0FBTyxPQUFPO0FBRWhCLHdCQUFjO0FBQ2QsbUJBQVMsS0FBSztBQUFBLFlBQ1osSUFBSSxJQUFJO0FBQUEsWUFDUixJQUFJLElBQUk7QUFBQSxZQUNSLElBQUk7QUFBQSxZQUNKLElBQUk7QUFBQSxZQUNKLE9BQU8sSUFBSTtBQUFBLFlBQ1gsV0FBVztBQUFBLFVBQ2IsQ0FBQztBQUNEO0FBQUEsUUFDRjtBQUVBLGNBQU0sS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLE9BQU87QUFDckMsY0FBTSxLQUFLLElBQUksS0FBSyxJQUFJLE1BQU0sT0FBTztBQUNyQyxjQUFNLE9BQU8sS0FBSyxNQUFNLElBQUksRUFBRSxLQUFLO0FBQ25DLGNBQU0sTUFBTSxLQUFLO0FBQ2pCLGNBQU0sTUFBTSxLQUFLO0FBRWpCLGlCQUFTLEtBQUs7QUFBQSxVQUNaLElBQUksSUFBSTtBQUFBLFVBQ1IsSUFBSSxJQUFJO0FBQUEsVUFDUixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixPQUFPLElBQUk7QUFBQSxVQUNYLFdBQVcsVUFBVSxPQUFPLFVBQVUsVUFBVTtBQUFBLFFBQ2xELENBQUM7QUFHRCxjQUFNLEtBQUs7QUFBQSxVQUNULElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE9BQU8sSUFBSTtBQUFBLFVBQ1gsU0FBUyxJQUFJLFVBQVU7QUFBQSxVQUN2QixnQkFBZ0IsVUFBVSxPQUFPO0FBQUEsUUFDbkMsQ0FBQztBQUdELFlBQUksVUFBVSxPQUFPLFdBQVcsVUFBVSxPQUFPLGdCQUFnQjtBQUMvRCxnQkFBTSxhQUFhLEtBQUssTUFBTSxLQUFLLEdBQUcsSUFBSTtBQUMxQyxnQkFBTSxXQUFXLFdBQVcsUUFBUSxhQUFhLFVBQVUsT0FBTyxjQUFjLENBQUM7QUFDakYsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsSUFBSTtBQUFBLFlBQ0osSUFBSTtBQUFBLFlBQ0osSUFBSSxTQUFTO0FBQUEsWUFDYixJQUFJLFNBQVM7QUFBQSxZQUNiLE9BQU8sSUFBSTtBQUFBLFlBQ1gsU0FBUyxJQUFJLFVBQVU7QUFBQSxZQUN2QixnQkFBZ0IsVUFBVSxPQUFPO0FBQUEsVUFDbkMsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGLFdBQVcsWUFBWSxXQUFXLGVBQWU7QUFDL0MsaUJBQVMsS0FBSztBQUFBLFVBQ1osSUFBSSxJQUFJO0FBQUEsVUFDUixJQUFJLElBQUk7QUFBQSxVQUNSLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE9BQU8sSUFBSTtBQUFBLFVBQ1gsV0FBVztBQUFBLFFBQ2IsQ0FBQztBQUVELGNBQU0sS0FBSztBQUFBLFVBQ1QsSUFBSSxLQUFLLElBQUksS0FBSztBQUFBLFVBQ2xCLElBQUksS0FBSyxJQUFJLEtBQUs7QUFBQSxVQUNsQixJQUFJLElBQUk7QUFBQSxVQUNSLElBQUksSUFBSTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsU0FBUyxJQUFJLFVBQVU7QUFBQSxRQUN6QixDQUFDO0FBQUEsTUFDSCxXQUFXLFlBQVksY0FBYyxlQUFlO0FBQ2xELGNBQU0sTUFBTSxRQUFRLFVBQVUsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLGFBQWE7QUFDaEUsYUFBSyxJQUFJO0FBQ1QsYUFBSyxJQUFJO0FBQ1QsaUJBQVMsS0FBSztBQUFBLFVBQ1osSUFBSSxJQUFJO0FBQUEsVUFDUixJQUFJLElBQUk7QUFBQSxVQUNSLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE9BQU8sSUFBSTtBQUFBLFVBQ1gsV0FBVztBQUFBLFFBQ2IsQ0FBQztBQUNELFlBQUksSUFBSSxrQkFBa0IsSUFBSSxPQUFPO0FBQ25DLHlCQUFlLElBQUksSUFBSSxFQUFFO0FBQUEsUUFDM0IsT0FBTztBQUNMLHlCQUFlLEtBQUssRUFBRSxZQUFZLElBQUksSUFBSSxLQUFLLElBQUksT0FBTyxNQUFNLElBQUksY0FBYyxDQUFDO0FBQUEsUUFDckY7QUFBQSxNQUNGLFdBQVcsWUFBWSxTQUFTO0FBQzlCLHlCQUFpQjtBQUNqQixpQkFBUyxLQUFLO0FBQUEsVUFDWixJQUFJLElBQUk7QUFBQSxVQUNSLElBQUksSUFBSTtBQUFBLFVBQ1IsSUFBSTtBQUFBLFVBQ0osSUFBSTtBQUFBLFVBQ0osT0FBTyxJQUFJO0FBQUEsVUFDWCxXQUFXO0FBQUEsUUFDYixDQUFDO0FBQUEsTUFDSCxPQUFPO0FBQ0wsaUJBQVMsS0FBSztBQUFBLFVBQ1osSUFBSSxJQUFJO0FBQUEsVUFDUixJQUFJLElBQUk7QUFBQSxVQUNSLElBQUk7QUFBQSxVQUNKLElBQUk7QUFBQSxVQUNKLE9BQU8sSUFBSTtBQUFBLFVBQ1gsV0FBVyxZQUFZLFNBQVMsU0FBUztBQUFBLFFBQzNDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUVBLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQSxnQkFBZ0IsTUFBTSxLQUFLLGNBQWM7QUFBQSxNQUN6QztBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ2xiTyxNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDakIsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxTQUFTLFNBQVMsZUFBZSxTQUFTO0FBQUEsSUFDMUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELGVBQWUsU0FBUyxlQUFlLG1CQUFtQjtBQUFBLElBQzFELGNBQWMsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQ3hELGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUNoRCxlQUFlLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDcEQsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFFaEQsYUFBNEI7QUFBQSxJQUM1QjtBQUFBLElBRVIsWUFBWSxXQUF3QjtBQUNsQyxXQUFLLFlBQVk7QUFFakIsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLFFBQVEsQ0FBQztBQUN0RSxlQUFTLGVBQWUsYUFBYSxFQUFHLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLFlBQVksRUFBRSxDQUFDO0FBQ3RHLGVBQVMsZUFBZSxhQUFhLEVBQUcsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFVBQVUsWUFBWSxFQUFFLENBQUM7QUFDdEcsZUFBUyxlQUFlLFlBQVksRUFBRyxpQkFBaUIsU0FBUyxNQUFNLEtBQUssVUFBVSxZQUFZLENBQUMsQ0FBQztBQUNwRyxlQUFTLGVBQWUsWUFBWSxFQUFHLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLFlBQVksQ0FBQyxDQUFDO0FBQ3BHLGVBQVMsZUFBZSxVQUFVLEVBQUcsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFVBQVUsT0FBTyxDQUFDO0FBQzVGLGVBQVMsZUFBZSxXQUFXLEVBQUcsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFVBQVUsUUFBUSxDQUFDO0FBQzlGLGVBQVMsZUFBZSxZQUFZLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUNyRSxhQUFLLGFBQWE7QUFDbEIsYUFBSyxVQUFVLGdCQUFnQjtBQUFBLE1BQ2pDLENBQUM7QUFDRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxhQUFLLGFBQWE7QUFDbEIsYUFBSyxVQUFVLGNBQWM7QUFBQSxNQUMvQixDQUFDO0FBQ0QsZUFBUyxlQUFlLGNBQWMsRUFBRyxpQkFBaUIsU0FBUyxNQUFNO0FBQ3ZFLGFBQUssWUFBWSxVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQzVDLENBQUM7QUFDRCxlQUFTLGVBQWUsa0JBQWtCLEVBQUcsaUJBQWlCLFNBQVMsTUFBTTtBQUMzRSxhQUFLLFlBQVksVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUN6QyxDQUFDO0FBQ0QsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLGFBQWEsQ0FBQztBQUFBLElBQzVFO0FBQUEsSUFFTyxXQUFpQjtBQUN0QixXQUFLLFNBQVMsV0FBVztBQUFBLElBQzNCO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFDM0MsV0FBSyxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ2xDLFdBQUssVUFBVSxVQUFVLElBQUksUUFBUTtBQUNyQyxXQUFLLGFBQWE7QUFDbEIsV0FBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQUEsSUFDekM7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFdBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxXQUFLLE9BQU8sVUFBVSxPQUFPLFFBQVE7QUFDckMsV0FBSyxVQUFVLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDMUM7QUFBQSxJQUVPLGtCQUFrQixTQUF3QixXQUE4QjtBQUM3RSxXQUFLLGFBQWEsY0FBYyxXQUFXLFFBQVEsS0FBSyxLQUFLLFFBQVEsSUFBSTtBQUN6RSxXQUFLLFlBQVksY0FBYyxRQUFRO0FBQ3ZDLFdBQUssaUJBQWlCLFFBQVEsT0FBTyxTQUFTO0FBQUEsSUFDaEQ7QUFBQSxJQUVPLG1CQUFtQixVQUF3QjtBQUNoRCxZQUFNLFVBQVUsS0FBSyxNQUFNLFFBQVE7QUFDbkMsWUFBTSxNQUFNLGNBQWMsT0FBTztBQUNqQyxXQUFLLFdBQVcsY0FBYyxHQUFHLE9BQU87QUFDeEMsV0FBSyxhQUFhLGNBQWMsaUJBQWlCLEdBQUc7QUFDcEQsV0FBSyxhQUFhLFlBQVksbUJBQW1CLEdBQUc7QUFBQSxJQUN0RDtBQUFBLElBRU8saUJBQWlCLE9BQXNCO0FBQzVDLFdBQUssUUFBUSxjQUFjLFFBQVEsZUFBZTtBQUFBLElBQ3BEO0FBQUEsSUFFTyxTQUFTLFNBQWlCLGFBQWEsTUFBWTtBQUN4RCxVQUFJLEtBQUssZUFBZSxNQUFNO0FBQzVCLGVBQU8sYUFBYSxLQUFLLFVBQVU7QUFBQSxNQUNyQztBQUNBLFdBQUssVUFBVSxjQUFjO0FBQzdCLFdBQUssVUFBVSxVQUFVLElBQUksU0FBUztBQUN0QyxXQUFLLGFBQWEsT0FBTyxXQUFXLE1BQU07QUFDeEMsYUFBSyxVQUFVLFVBQVUsT0FBTyxTQUFTO0FBQ3pDLGFBQUssYUFBYTtBQUFBLE1BQ3BCLEdBQUcsVUFBVTtBQUFBLElBQ2Y7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLFVBQUksS0FBSyxlQUFlLE1BQU07QUFDNUIsZUFBTyxhQUFhLEtBQUssVUFBVTtBQUNuQyxhQUFLLGFBQWE7QUFBQSxNQUNwQjtBQUNBLFdBQUssVUFBVSxVQUFVLE9BQU8sU0FBUztBQUFBLElBQzNDO0FBQUEsSUFFTyxhQUFhLFNBQXdCLFNBQXdCO0FBQ2xFLFdBQUssV0FBVyxjQUFjLFVBQVUseUJBQXlCO0FBQ2pFLFdBQUssU0FBUyxjQUFjLFVBQVUsMkJBQTJCLFdBQVcsUUFBUSxLQUFLO0FBQ3pGLFdBQUssV0FBVyxjQUFjLFFBQVE7QUFDdEMsV0FBSyxRQUFRLGNBQWMsVUFBVSx3QkFBd0I7QUFDN0QsV0FBSyxTQUFTLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDekM7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFdBQUssU0FBUyxVQUFVLElBQUksUUFBUTtBQUFBLElBQ3RDO0FBQUEsSUFFUSxpQkFBaUIsYUFBcUIsV0FBOEI7QUFDMUUsV0FBSyxVQUFVLFlBQVk7QUFDM0IsaUJBQVcsS0FBSyxVQUFVO0FBQ3hCLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxFQUFFLFVBQVUsWUFBYSxLQUFJLFVBQVUsSUFBSSxRQUFRO0FBQ3ZELFlBQUksVUFBVSxJQUFJLEVBQUUsS0FBSyxFQUFHLEtBQUksVUFBVSxJQUFJLFdBQVc7QUFFekQsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixjQUFNLFlBQVksU0FBUyxjQUFjLE1BQU07QUFDL0Msa0JBQVUsY0FBYyxHQUFHLEVBQUUsS0FBSyxLQUFLLEVBQUUsSUFBSTtBQUM3QyxjQUFNLGFBQWEsU0FBUyxjQUFjLE1BQU07QUFDaEQsbUJBQVcsY0FBYyxVQUFVLElBQUksRUFBRSxLQUFLLElBQUksV0FBTTtBQUN4RCxtQkFBVyxNQUFNLFFBQVE7QUFDekIsYUFBSyxZQUFZLFNBQVM7QUFDMUIsYUFBSyxZQUFZLFVBQVU7QUFFM0IsY0FBTSxRQUFRLFNBQVMsY0FBYyxLQUFLO0FBQzFDLGNBQU0sWUFBWTtBQUNsQixjQUFNLGNBQWMsRUFBRTtBQUV0QixZQUFJLFlBQVksSUFBSTtBQUNwQixZQUFJLFlBQVksS0FBSztBQUVyQixZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsZUFBSyxZQUFZLFVBQVUsSUFBSSxRQUFRO0FBQ3ZDLGVBQUssYUFBYTtBQUNsQixlQUFLLFVBQVUsZ0JBQWdCLEVBQUUsS0FBSztBQUFBLFFBQ3hDLENBQUM7QUFDRCxhQUFLLFVBQVUsWUFBWSxHQUFHO0FBQUEsTUFDaEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FMNUlBLE1BQU0sV0FBOEU7QUFBQSxJQUNsRixNQUFNLEVBQUUsT0FBTyxVQUFVLE1BQU0sVUFBVSxPQUFPLFNBQVM7QUFBQSxJQUN6RCxNQUFNLEVBQUUsT0FBTyxVQUFVLE1BQU0sVUFBVSxPQUFPLFNBQVM7QUFBQSxJQUN6RCxVQUFVLEVBQUUsT0FBTyxTQUFVLE1BQU0sU0FBVSxPQUFPLFNBQVM7QUFBQSxJQUM3RCxTQUFTLEVBQUUsT0FBTyxTQUFVLE1BQU0sU0FBVSxPQUFPLFNBQVM7QUFBQSxFQUM5RDtBQUVBLE1BQU0sZ0JBQTJDO0FBQUEsSUFDL0MsTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sVUFBVTtBQUFBLElBQ1YsU0FBUztBQUFBLEVBQ1g7QUFPTyxNQUFNLG1CQUFOLGNBQStCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3pDO0FBQUEsSUFDQTtBQUFBLElBQ0EsY0FBYztBQUFBLElBQ2QsYUFBYTtBQUFBLElBRWIsYUFBK0M7QUFBQSxJQUMvQyxlQUFlO0FBQUEsSUFDZixvQkFBb0Isb0JBQUksSUFBWTtBQUFBLElBQ3BDLFFBQVE7QUFBQSxJQUVSO0FBQUEsSUFDQSxVQUEyQixDQUFDO0FBQUEsSUFDNUIsU0FBeUIsQ0FBQztBQUFBLElBQzFCLFFBQXVCLENBQUM7QUFBQSxJQUN4QixtQkFBa0M7QUFBQSxJQUNsQyxtQkFBa0M7QUFBQTtBQUFBLElBR2xDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLG1CQUE4QyxDQUFDO0FBQUEsSUFDL0MsYUFBd0MsQ0FBQztBQUFBLElBQ3pDO0FBQUEsSUFFQSxnQkFBZ0Isb0JBQUksSUFBc0M7QUFBQSxJQUMxRCxrQkFBa0Isb0JBQUksSUFBc0M7QUFBQSxJQUM1RCxnQkFBZ0Isb0JBQUksSUFBb0M7QUFBQSxJQUN4RCxlQUFlLG9CQUFJLElBQXNDO0FBQUEsSUFDekQsY0FBYyxvQkFBSSxJQUFzQztBQUFBLElBQ3hEO0FBQUE7QUFBQSxJQUdBLGNBQWtDO0FBQUEsSUFDbEMsZUFBZTtBQUFBO0FBQUEsSUFDZixnQkFBZ0I7QUFBQSxJQUNoQixpQkFBaUI7QUFBQSxJQUNqQixpQkFBaUI7QUFBQSxJQUNqQixVQUFVO0FBQUE7QUFBQSxJQUdWLFdBU0gsQ0FBQztBQUFBLElBRUU7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLGtCQUFrQjtBQUFBLElBQzFCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLEtBQUssTUFBTSxTQUFTLDBDQUEwQztBQUNuRSxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0sb0JBQW9CLHFDQUFxQztBQUN6RSxXQUFLLEtBQUssTUFBTSxlQUFlLGdDQUFnQztBQUMvRCxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssTUFBTSxtQkFBbUIsb0NBQW9DO0FBQUEsSUFDekU7QUFBQSxJQUVPLFNBQWU7QUFFcEIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssY0FBYztBQUNuQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLFdBQVcsQ0FBQztBQUVqQixXQUFLLFFBQVEsWUFBWTtBQUFBLFFBQ3ZCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLFFBQ2hCLG9CQUFvQjtBQUFBLE1BQ3RCLENBQUM7QUFFRCxXQUFLLEtBQUssSUFBSSxjQUFjO0FBQUEsUUFDMUIsU0FBUyxNQUFNLEtBQUssVUFBVTtBQUFBLFFBQzlCLGFBQWEsQ0FBQyxVQUFVLEtBQUssa0JBQWtCLEtBQUs7QUFBQSxRQUNwRCxRQUFRLE1BQU0sS0FBSyxTQUFTO0FBQUEsUUFDNUIsU0FBUyxNQUFNLEtBQUssWUFBWSxLQUFLLFlBQVk7QUFBQSxRQUNqRCxpQkFBaUIsQ0FBQyxRQUFRO0FBQ3hCLGVBQUssaUJBQWlCO0FBQ3RCLGVBQUssYUFBYTtBQUNsQixlQUFLLEdBQUcsYUFBYTtBQUNyQixlQUFLLFlBQVksR0FBRztBQUFBLFFBQ3RCO0FBQUEsUUFDQSxlQUFlLE1BQU07QUFDbkIsZ0JBQU0sV0FBVyxLQUFLLGVBQWUsS0FBSyxTQUFTO0FBQ25ELGVBQUssWUFBWSxPQUFPO0FBQUEsUUFDMUI7QUFBQSxRQUNBLGlCQUFpQixNQUFNLEtBQUssWUFBWSxLQUFLLFlBQVk7QUFBQSxRQUN6RCxjQUFjLE1BQU07QUFDbEIsZUFBSyxpQkFBaUI7QUFDdEIsZ0JBQU0sUUFBUSxLQUFLLE1BQU0sV0FBVztBQUNwQyxlQUFLLEdBQUcsaUJBQWlCLEtBQUs7QUFBQSxRQUNoQztBQUFBLE1BQ0YsQ0FBQztBQUNELFdBQUssR0FBRyxpQkFBaUIsS0FBSyxNQUFNLFFBQVEsQ0FBQztBQUc3QyxXQUFLLFlBQVksS0FBSyxJQUNuQixXQUFXLFVBQVUsR0FBRyxVQUFVLEdBQUcsVUFBVSxLQUFLLFVBQVUsS0FBSyxPQUFPLEVBQzFFLFFBQVEsUUFBUSxFQUNoQixTQUFTLENBQUM7QUFHYixZQUFNLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDL0MsZUFBUyxVQUFVLFNBQVUsSUFBSTtBQUNqQyxlQUFTLFNBQVMsTUFBTSxNQUFNLFVBQVUsS0FBSyxHQUFHO0FBQ2hELGVBQVMsU0FBUyxNQUFNLFVBQVUsSUFBSSxVQUFVLEtBQUssR0FBRztBQUN4RCxlQUFTLFNBQVMsTUFBTSxJQUFJLEtBQUssVUFBVSxFQUFFO0FBQzdDLGVBQVMsU0FBUyxVQUFVLElBQUksSUFBSSxLQUFLLFVBQVUsRUFBRTtBQUVyRCxlQUFTLFVBQVUsR0FBRyxVQUFVLEdBQUc7QUFDbkMsZUFBUyxXQUFXLElBQUksSUFBSSxVQUFVLElBQUksVUFBVSxFQUFFO0FBQ3RELGVBQVMsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUN0QyxlQUFTLFdBQVcsSUFBSSxJQUFJLFVBQVUsSUFBSSxVQUFVLEVBQUU7QUFFdEQsV0FBSyxhQUFhLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUNyRCxXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDbEQsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDcEQsV0FBSyxlQUFlLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ25ELFdBQUsscUJBQXFCLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ3pELFdBQUssbUJBQW1CLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBR3ZELFdBQUssbUJBQW1CLENBQUM7QUFDekIsZUFBUyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDM0IsY0FBTSxNQUFNLElBQUk7QUFDaEIsY0FBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsUUFBSztBQUFBLFVBQ3JCLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUUsRUFDWCxXQUFXLEtBQUs7QUFDbkIsYUFBSyxpQkFBaUIsS0FBSyxHQUFHO0FBQUEsTUFDaEM7QUFHQSxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxLQUFLLGVBQWUsYUFBYSxLQUFLLGVBQWdCO0FBQzFELGFBQUssaUJBQWlCO0FBQ3RCLGNBQU0sS0FBSyxRQUFRO0FBQ25CLGNBQU0sS0FBSyxRQUFRO0FBR25CLFlBQUksZ0JBQXNDO0FBQzFDLFlBQUksV0FBVztBQUNmLG1CQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLGdCQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxJQUFJLElBQUksRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUN2RCxjQUFJLElBQUksVUFBVTtBQUNoQix1QkFBVztBQUNYLDRCQUFnQjtBQUFBLFVBQ2xCO0FBQUEsUUFDRjtBQUVBLFlBQUksZUFBZTtBQUNqQixlQUFLLGFBQWEsY0FBYyxPQUFPLEVBQUU7QUFDekMsZUFBSyxtQkFBbUIsY0FBYyxPQUFPO0FBQzdDLGVBQUssWUFBWSxZQUFZLEdBQUc7QUFDaEM7QUFBQSxRQUNGO0FBR0EsY0FBTSxXQUFXLEtBQUssa0JBQWtCO0FBQ3hDLFlBQUksVUFBVTtBQUNaLGdCQUFNLElBQUksY0FBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxJQUFJLElBQUksU0FBUyxHQUFHLFNBQVMsQ0FBQztBQUNyRSxjQUFJLEtBQUssTUFBTSxLQUFLLEtBQUs7QUFDdkIsaUJBQUssbUJBQW1CLFNBQVMsT0FBTztBQUN4QyxpQkFBSyx3QkFBd0IsVUFBVSxJQUFJLEVBQUU7QUFBQSxVQUMvQztBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxDQUFDLEtBQUssb0JBQW9CLENBQUMsUUFBUSxVQUFVLEtBQUssZUFBZSxVQUFXO0FBQ2hGLGNBQU0sSUFBSSxLQUFLLFFBQVEsS0FBSyxDQUFDLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxnQkFBZ0I7QUFDOUUsWUFBSSxDQUFDLEVBQUc7QUFDUixhQUFLLHdCQUF3QixHQUFHLFFBQVEsUUFBUSxRQUFRLE1BQU07QUFBQSxNQUNoRSxDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxNQUFNO0FBQy9CLGFBQUssbUJBQW1CO0FBQUEsTUFDMUIsQ0FBQztBQUdELFdBQUssTUFBTSxVQUFVLEdBQUcsV0FBVyxDQUFDLE9BQXNCO0FBQ3hELFlBQUksS0FBSyxlQUFlLFNBQVM7QUFDL0IsY0FBSSxHQUFHLFNBQVMsV0FBVyxHQUFHLFNBQVMsU0FBUztBQUM5QyxpQkFBSyxVQUFVO0FBQUEsVUFDakI7QUFDQTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEtBQUssZUFBZSxVQUFXO0FBQ25DLFlBQUksR0FBRyxTQUFTLGVBQWUsR0FBRyxTQUFTLFFBQVE7QUFDakQsZUFBSyxrQkFBa0IsR0FBRyxXQUFXLEtBQUssRUFBRTtBQUFBLFFBQzlDLFdBQVcsR0FBRyxTQUFTLGdCQUFnQixHQUFHLFNBQVMsUUFBUTtBQUN6RCxlQUFLLGtCQUFrQixHQUFHLFdBQVcsSUFBSSxDQUFDO0FBQUEsUUFDNUMsV0FBVyxHQUFHLFNBQVMsT0FBTztBQUM1QixhQUFHLGVBQWU7QUFDbEIsZUFBSyxZQUFZO0FBQUEsUUFDbkIsV0FBVyxHQUFHLFNBQVMsV0FBVyxHQUFHLFNBQVMsU0FBUztBQUNyRCxhQUFHLGVBQWU7QUFDbEIsY0FBSSxDQUFDLEtBQUssZUFBZ0IsTUFBSyxTQUFTO0FBQUEsUUFDMUMsV0FBVyxHQUFHLFNBQVMsUUFBUTtBQUM3QixlQUFLLFlBQVksS0FBSyxZQUFZO0FBQUEsUUFDcEM7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLGdCQUFnQixNQUFNLEtBQUssa0JBQWtCO0FBQ2xELFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBQzFDLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxZQUFJLEtBQUssY0FBZSxNQUFLLE1BQU0sSUFBSSxVQUFVLEtBQUssYUFBYTtBQUFBLE1BQ3JFLENBQUM7QUFDRCxXQUFLLGtCQUFrQjtBQUd2QixXQUFLLFlBQVksQ0FBQztBQUVsQixXQUFLLGNBQWMsY0FBYyxLQUFLLFNBQVMsS0FBSyxTQUFTLEtBQUssTUFBTTtBQUN4RSxXQUFLLGVBQWU7QUFDcEIsV0FBSyxpQkFBaUI7QUFFdEIsV0FBSyxHQUFHLFNBQVM7QUFDakIsV0FBSyxtQkFBbUI7QUFHeEIsZ0JBQW9CLHdCQUF3QixFQUFFLG1CQUFtQixDQUFDLEdBQUcsYUFBYSxFQUFFLENBQUMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNyRyxZQUFJLFNBQVMsTUFBTSxRQUFRLE1BQU0saUJBQWlCLEdBQUc7QUFDbkQscUJBQVcsT0FBTyxNQUFNLG1CQUFtQjtBQUN6QyxnQkFBSSxPQUFPLFFBQVEsWUFBWSxPQUFPLEtBQUssTUFBTSxTQUFTLFFBQVE7QUFDaEUsbUJBQUssa0JBQWtCLElBQUksR0FBRztBQUFBLFlBQ2hDO0FBQUEsVUFDRjtBQUNBLGVBQUssUUFBUSxLQUFLLGtCQUFrQixPQUFPO0FBQzNDLGVBQUssR0FBRyxrQkFBa0IsS0FBSyxTQUFTLEtBQUssaUJBQWlCO0FBQUEsUUFDaEU7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sS0FBSyxLQUFLLE1BQU0sU0FBUztBQUMvQixZQUFNLEtBQUssS0FBSyxNQUFNLFVBQVU7QUFHaEMsWUFBTSxVQUFVLEtBQUssT0FBTyxLQUFLO0FBQ2pDLFlBQU0sVUFBVSxVQUFVLEtBQUs7QUFDL0IsWUFBTSxhQUFhLFVBQVUsS0FBSztBQUNsQyxZQUFNLFdBQVcsVUFBVSxLQUFLO0FBRWhDLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLFdBQVcsQ0FBQztBQUM5QyxZQUFNLFNBQVMsS0FBSyxJQUFJLEtBQUssS0FBSyxVQUFVLFVBQVU7QUFFdEQsWUFBTSxPQUFPLEtBQUssSUFBSSxTQUFTLFNBQVMsU0FBUyxPQUFPO0FBQ3hELFVBQUksUUFBUSxJQUFJO0FBR2hCLFlBQU0sb0JBQW9CLFVBQVUsY0FBYztBQUNsRCxVQUFJLFNBQVMsVUFBVSxHQUFHLFVBQVUsSUFBSSxtQkFBbUIsSUFBSTtBQUFBLElBQ2pFO0FBQUEsSUFFQSxNQUFjLG1CQUFrQztBQUM5QyxXQUFLLE1BQU0sT0FBTztBQUNsQixVQUFJLENBQUMsS0FBSyxhQUFhO0FBQ3JCLGFBQUssY0FBYztBQUNuQixjQUFNLEtBQUssTUFBTSxLQUFLO0FBQUEsVUFDcEIsS0FBSztBQUFBLFVBQ0wsWUFBWTtBQUFBLFVBQ1osV0FBVztBQUFBLFVBQ1gsYUFBYTtBQUFBLFVBQ2IsYUFBYTtBQUFBLFVBQ2IsYUFBYTtBQUFBLFVBQ2IsVUFBVTtBQUFBLFFBQ1osQ0FBQztBQUFBLE1BQ0g7QUFDQSxVQUFJLENBQUMsS0FBSyxZQUFZO0FBQ3BCLGFBQUssYUFBYTtBQUNsQixhQUFLLE1BQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxLQUFhLFNBQVMsS0FBSyxTQUFTLEdBQVM7QUFDL0QsVUFBSSxDQUFDLEtBQUssWUFBYTtBQUN2QixXQUFLLE1BQU0sUUFBUSxLQUFLLEVBQUUsUUFBUSxPQUFPLENBQUM7QUFBQSxJQUM1QztBQUFBLElBRU8sWUFBa0I7QUFDdkIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxZQUFZLFlBQVksR0FBRztBQUNoQyxXQUFLLGFBQWE7QUFDbEIsV0FBSyxHQUFHLGFBQWE7QUFDckIsV0FBSyxZQUFZLEtBQUssWUFBWTtBQUFBLElBQ3BDO0FBQUEsSUFFTyxZQUFZLE9BQXFCO0FBQ3RDLFlBQU0sVUFBVSxjQUFBQSxRQUFPLEtBQUssTUFBTSxPQUFPLEdBQUcsU0FBUyxTQUFTLENBQUM7QUFDL0QsV0FBSyxlQUFlO0FBQ3BCLFdBQUssVUFBVSxTQUFTLE9BQU87QUFDL0IsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssZUFBZTtBQUNwQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLEdBQUcsVUFBVTtBQUNsQixXQUFLLEdBQUcsYUFBYTtBQUdyQixXQUFLLFdBQVcsVUFBVSxJQUFJO0FBQzlCLFdBQUssY0FBYyxNQUFNO0FBQ3pCLFdBQUssZ0JBQWdCLE1BQU07QUFDM0IsV0FBSyxjQUFjLE1BQU07QUFDekIsV0FBSyxhQUFhLE1BQU07QUFDeEIsV0FBSyxZQUFZLE1BQU07QUFDdkIsaUJBQVcsT0FBTyxLQUFLLFdBQVksS0FBSSxRQUFRO0FBQy9DLFdBQUssYUFBYSxDQUFDO0FBR25CLFdBQUssU0FBUyxLQUFLLFFBQVEsU0FBUyxDQUFDLEdBQUcsSUFBSSxDQUFDLE9BQU87QUFBQSxRQUNsRCxRQUFRO0FBQUEsUUFDUixVQUFVLEVBQUUsaUJBQWlCLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSSxFQUFFO0FBQUEsTUFDckQsRUFBRTtBQUNGLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBRTFCLGNBQU0sV0FBVyxLQUFLLElBQUksU0FBUztBQUNuQyxpQkFBUyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3BDLGlCQUFTLGFBQWEsRUFBRSxPQUFPLElBQUksRUFBRSxPQUFPLElBQUksRUFBRSxPQUFPLFdBQVc7QUFFcEUsY0FBTSxLQUFLLEVBQUUsT0FBTyxLQUFLLEtBQUssSUFBSSxFQUFFLE9BQU8sY0FBYyxJQUFJLEVBQUUsT0FBTztBQUN0RSxjQUFNLEtBQUssRUFBRSxPQUFPLEtBQUssS0FBSyxJQUFJLEVBQUUsT0FBTyxjQUFjLElBQUksRUFBRSxPQUFPO0FBQ3RFLGlCQUFTLFVBQVUsVUFBVSxJQUFJO0FBQ2pDLGlCQUFTLFdBQVcsSUFBSSxJQUFJLENBQUM7QUFDN0IsYUFBSyxXQUFXLElBQUksUUFBUTtBQUU1QixjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sRUFBRSxPQUFPLElBQUksRUFBRSxPQUFPLElBQUksYUFBYSxFQUM3QyxlQUFlLEVBQUUsT0FBTyxTQUFTLEdBQUcsRUFBRSxPQUFPLFNBQVMsQ0FBQztBQUMxRCxhQUFLLFdBQVcsSUFBSSxHQUFHO0FBQ3ZCLGFBQUssWUFBWSxJQUFJLEVBQUUsT0FBTyxJQUFJLEdBQUc7QUFBQSxNQUN2QztBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRLE9BQU87QUFDbEMsY0FBTSxTQUFTLEtBQUssSUFDakIsVUFBVSxFQUFFLElBQUksRUFBRSxJQUFJLElBQUksR0FBRyxFQUFFLElBQUksRUFBRSxJQUFJLElBQUksR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLFFBQVUsSUFBSSxFQUN4RSxVQUFVLEdBQUc7QUFDaEIsYUFBSyxXQUFXLElBQUksTUFBTTtBQUcxQixjQUFNLFlBQVksS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEVBQUUsR0FBRyxFQUFFLENBQUMsQ0FBQztBQUNqRCxjQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEVBQUUsSUFBSSxTQUFTLENBQUM7QUFDcEQsY0FBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxFQUFFLElBQUksU0FBUyxDQUFDO0FBQ3BELGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsY0FBTSxLQUFLLEVBQUUsSUFBSTtBQUNqQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsbUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGtCQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sRUFBRSxLQUFLLElBQUksT0FBTyxJQUFJLEVBQUUsS0FBSyxJQUFJLE9BQU8sSUFBSSxpQkFBaUIsRUFDbkUsZUFBZSxLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQ2hDLGlCQUFLLFdBQVcsSUFBSSxHQUFHO0FBQUEsVUFDekI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFlBQU0sS0FBSyxLQUFLLFFBQVE7QUFDeEIsWUFBTSxXQUFXLEtBQUssSUFBSSxPQUFPLEdBQUcsSUFBSSxHQUFHLEdBQUcsSUFBSSxHQUFHLElBQUksUUFBVSxJQUFJO0FBQ3ZFLFlBQU0sV0FBVyxLQUFLLElBQ25CLE1BQU0sR0FBRyxHQUFHLEdBQUcsR0FBRyxhQUFhLEVBQy9CLGVBQWUsSUFBSSxFQUFFLEVBQ3JCLFlBQVksR0FBRyxTQUFTLE9BQU87QUFDbEMsWUFBTSxRQUFRLFdBQVcsR0FBRyxNQUFNO0FBQ2xDLFdBQUssY0FBYyxLQUFLLElBQUksT0FBTyxHQUFHLElBQUksTUFBTSxJQUFJLElBQUksR0FBRyxJQUFJLE1BQU0sSUFBSSxJQUFJLEdBQUcsVUFBVSxJQUFJO0FBQzlGLFdBQUssV0FBVyxJQUFJLENBQUMsVUFBVSxVQUFVLEtBQUssV0FBVyxDQUFDO0FBRzFELGlCQUFXLE9BQU8sS0FBSyxRQUFRLFdBQVc7QUFDeEMsY0FBTSxPQUFPLEtBQUssSUFBSSxPQUFPLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxjQUFjLElBQUksYUFBYSxHQUFHLElBQUk7QUFDckYsYUFBSyxlQUFlLEtBQUssY0FBYyxJQUFJLGFBQWEsR0FBRyxJQUFJO0FBQy9ELGNBQU0sTUFBTSxLQUFLLElBQ2QsTUFBTSxJQUFJLEdBQUcsSUFBSSxHQUFHLGtCQUFrQixFQUN0QyxlQUFlLElBQUksRUFBRSxFQUNyQixRQUFRLGNBQWMsSUFBSSxhQUFhLENBQUM7QUFDM0MsYUFBSyxXQUFXLElBQUksQ0FBQyxNQUFNLEdBQUcsQ0FBQztBQUMvQixhQUFLLGNBQWMsSUFBSSxJQUFJLElBQUksSUFBSTtBQUNuQyxhQUFLLGdCQUFnQixJQUFJLElBQUksSUFBSSxHQUFHO0FBQUEsTUFDdEM7QUFHQSxXQUFLLFVBQVUsS0FBSyxRQUFRLFFBQVEsSUFBSSxDQUFDLFFBQVE7QUFBQSxRQUMvQyxRQUFRO0FBQUEsUUFDUixHQUFHLEdBQUc7QUFBQSxRQUNOLEdBQUcsR0FBRztBQUFBLFFBQ04sVUFBVSxHQUFHO0FBQUEsTUFDZixFQUFFO0FBRUYsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsY0FBTSxNQUFNLEVBQUUsT0FBTyxVQUFVLG1CQUFtQjtBQUNsRCxjQUFNLE1BQU0sS0FBSyxJQUFJLE1BQU0sRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsZUFBZSxJQUFJLEVBQUU7QUFDL0QsYUFBSyxXQUFXLElBQUksR0FBRztBQUN2QixhQUFLLGNBQWMsSUFBSSxFQUFFLE9BQU8sSUFBSSxHQUFHO0FBQ3ZDLGFBQUssMEJBQTBCLENBQUM7QUFBQSxNQUNsQztBQUdBLFdBQUssVUFBVSxLQUFLLFFBQVEsVUFBVSxDQUFDLEdBQUcsSUFBSSxDQUFDLE9BQU87QUFBQSxRQUNwRCxRQUFRO0FBQUEsUUFDUixHQUFHLEVBQUU7QUFBQSxRQUNMLEdBQUcsRUFBRTtBQUFBLE1BQ1AsRUFBRTtBQUNGLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sTUFBTSxLQUFLLElBQ2QsTUFBTSxFQUFFLEdBQUcsRUFBRSxHQUFHLFlBQVksRUFDNUIsZUFBZSxFQUFFLE9BQU8sVUFBVSxLQUFLLEVBQUUsT0FBTyxVQUFVLEdBQUcsRUFDN0QsU0FBUyxJQUFJO0FBQ2hCLGFBQUssV0FBVyxJQUFJLEdBQUc7QUFDdkIsYUFBSyxhQUFhLElBQUksRUFBRSxPQUFPLElBQUksR0FBRztBQUFBLE1BQ3hDO0FBR0EsV0FBSyxpQkFBaUI7QUFHdEIsV0FBSyxtQkFBbUIsS0FBSyxRQUFRLFNBQVMsSUFBSSxLQUFLLFFBQVEsQ0FBQyxFQUFFLE9BQU8sS0FBSztBQUM5RSxXQUFLLEdBQUcsa0JBQWtCLEtBQUssU0FBUyxLQUFLLGlCQUFpQjtBQUM5RCxZQUFNLE1BQU0sS0FBSyxrQkFBa0I7QUFDbkMsVUFBSSxJQUFLLE1BQUssR0FBRyxtQkFBbUIsSUFBSSxRQUFRO0FBRWhELFdBQUsscUJBQXFCLENBQUM7QUFDM0IsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixVQUFJLENBQUMsS0FBSyxRQUFRLE1BQU87QUFDekIsaUJBQVcsUUFBUSxLQUFLLFFBQVEsT0FBTztBQUNyQyxjQUFNLElBQUksS0FBSyxRQUFRLEtBQUssQ0FBQyxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssUUFBUTtBQUN0RSxZQUFJLENBQUMsRUFBRztBQUdSLGNBQU0sY0FBYztBQUFBLFVBQ2xCLEtBQUssV0FBVyxLQUFLLFdBQVcsS0FBSyxhQUFhLEtBQUssV0FBVztBQUFBLFFBQ3BFO0FBQ0EsY0FBTSxPQUFPLFdBQVcsV0FBVztBQUNuQyxjQUFNLFdBQVcsS0FBSyxJQUNuQixLQUFLLEVBQUUsSUFBSSxLQUFLLElBQUksS0FBSyxFQUFFLElBQUksS0FBSyxJQUFJLEtBQUssR0FBRyxLQUFLLFFBQVEsUUFBSztBQUFBLFVBQ2pFLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFHZCxjQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLEVBQUUsR0FBRyxFQUFFLElBQUksS0FBSyxLQUFLLGVBQWU7QUFBQSxVQUN4QyxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsVUFDUCxpQkFBaUI7QUFBQSxVQUNqQixTQUFTLEVBQUUsR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUFBLFFBQ3pCLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFFZCxhQUFLLFdBQVcsS0FBSyxVQUFVLEtBQUs7QUFBQSxNQUN0QztBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUEwQztBQUNoRCxVQUFJLENBQUMsS0FBSyxpQkFBa0IsUUFBTztBQUNuQyxhQUFPLEtBQUssUUFBUSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sT0FBTyxLQUFLLGdCQUFnQixLQUFLO0FBQUEsSUFDNUU7QUFBQSxJQUVRLGFBQWEsSUFBa0I7QUFDckMsV0FBSyxtQkFBbUI7QUFDeEIsWUFBTSxJQUFJLEtBQUssa0JBQWtCO0FBQ2pDLFVBQUksR0FBRztBQUNMLGFBQUssR0FBRyxtQkFBbUIsRUFBRSxRQUFRO0FBQUEsTUFDdkM7QUFDQSxXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixVQUFJLEtBQUssUUFBUSxVQUFVLEVBQUc7QUFDOUIsWUFBTSxTQUFTLEtBQUssUUFBUSxVQUFVLENBQUMsTUFBTSxFQUFFLE9BQU8sT0FBTyxLQUFLLGdCQUFnQjtBQUNsRixZQUFNLE9BQU8sS0FBSyxTQUFTLFNBQVMsS0FBSyxLQUFLLFFBQVEsTUFBTTtBQUM1RCxXQUFLLGFBQWEsS0FBSyxPQUFPLEVBQUU7QUFDaEMsV0FBSyxZQUFZLFlBQVksSUFBSTtBQUFBLElBQ25DO0FBQUEsSUFFTyxlQUFlLFVBQWtCLFVBQXdCO0FBQzlELFlBQU0sSUFBSSxLQUFLLFFBQVEsS0FBSyxDQUFDLFNBQVMsS0FBSyxPQUFPLE9BQU8sUUFBUTtBQUNqRSxVQUFJLENBQUMsRUFBRztBQUNSLFlBQU0sVUFBVSxjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLE1BQU0sUUFBUSxHQUFHLElBQUksR0FBRztBQUMvRCxVQUFJLFlBQVksRUFBRSxVQUFVO0FBQzFCLFVBQUUsV0FBVztBQUNiLGFBQUssMEJBQTBCLENBQUM7QUFDaEMsYUFBSyxZQUFZLGNBQWMsTUFBTSxJQUFJO0FBQ3pDLFlBQUksS0FBSyxxQkFBcUIsRUFBRSxPQUFPLElBQUk7QUFDekMsZUFBSyxHQUFHLG1CQUFtQixFQUFFLFFBQVE7QUFBQSxRQUN2QztBQUVBLFlBQUksQ0FBQyxLQUFLLGdCQUFnQjtBQUN4QixlQUFLLGNBQWM7QUFDbkIsZUFBSyxpQkFBaUI7QUFBQSxRQUN4QjtBQUNBLGFBQUssaUJBQWlCO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsT0FBcUI7QUFDN0MsVUFBSSxLQUFLLGVBQWUsYUFBYSxLQUFLLGVBQWdCO0FBQzFELFdBQUssaUJBQWlCO0FBQ3RCLFlBQU0sSUFBSSxLQUFLLGtCQUFrQjtBQUNqQyxVQUFJLENBQUMsRUFBRztBQUNSLFdBQUssZUFBZSxFQUFFLE9BQU8sSUFBSSxFQUFFLFdBQVcsS0FBSztBQUFBLElBQ3JEO0FBQUEsSUFFUSx3QkFBd0IsUUFBdUIsSUFBWSxJQUFrQjtBQUNuRixZQUFNLEtBQUssS0FBSyxPQUFPO0FBQ3ZCLFlBQU0sS0FBSyxLQUFLLE9BQU87QUFDdkIsVUFBSSxLQUFLLE1BQU0sSUFBSSxFQUFFLElBQUksR0FBSTtBQUM3QixZQUFNLFNBQVMsUUFBUSxLQUFLLE1BQU0sSUFBSSxFQUFFLElBQUksT0FBTztBQUVuRCxVQUFJLE9BQU8sU0FBUyxTQUFTLE9BQU8sT0FBTyxjQUFjLE9BQU8sT0FBTyxPQUFPO0FBQzlFLFVBQUksT0FBTyxLQUFLO0FBRWQsZUFBTyxPQUFPLE1BQU0sS0FBSztBQUFBLE1BQzNCO0FBQ0EsV0FBSyxlQUFlLE9BQU8sT0FBTyxJQUFJLElBQUk7QUFBQSxJQUM1QztBQUFBLElBRVEsMEJBQTBCLFFBQTZCO0FBQzdELFlBQU0sTUFBTSxLQUFLLGNBQWMsSUFBSSxPQUFPLE9BQU8sRUFBRTtBQUNuRCxVQUFJLENBQUMsSUFBSztBQUNWLFVBQUksWUFBWSxPQUFPLEdBQUcsT0FBTyxDQUFDO0FBQ2xDLFlBQU0sWUFBWSxtQkFBbUIsTUFBTTtBQUUzQyxVQUFJLGFBQWEsWUFBWSxNQUFNLE9BQU87QUFBQSxJQUM1QztBQUFBLElBRU8sV0FBaUI7QUFDdEIsVUFBSSxLQUFLLGVBQWUsVUFBVztBQUNuQyxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFlBQVksYUFBYSxJQUFJO0FBRWxDLFlBQU0sUUFBUSxjQUFjLEtBQUssU0FBUyxLQUFLLFNBQVMsS0FBSyxNQUFNO0FBQ25FLFdBQUssY0FBYztBQUNuQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxnQkFBZ0I7QUFFckIsWUFBTSxTQUFTLEtBQUssUUFBUSxVQUFVLE1BQU0sQ0FBQyxNQUFNLE1BQU0sZUFBZSxTQUFTLEVBQUUsRUFBRSxDQUFDO0FBRXRGLFVBQUksUUFBUTtBQUNWLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssa0JBQWtCLElBQUksS0FBSyxZQUFZO0FBQzVDLGFBQUssUUFBUSxLQUFLLGtCQUFrQixPQUFPO0FBQzNDLGtCQUFvQix3QkFBd0I7QUFBQSxVQUMxQyxtQkFBbUIsTUFBTSxLQUFLLEtBQUssaUJBQWlCO0FBQUEsVUFDcEQsYUFBYSxLQUFLO0FBQUEsUUFDcEIsQ0FBQztBQUVELGFBQUssWUFBWSxlQUFlLEdBQUc7QUFDbkMsYUFBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGVBQUssWUFBWSxlQUFlLElBQUk7QUFBQSxRQUN0QyxDQUFDO0FBRUQsbUJBQVcsT0FBTyxLQUFLLFFBQVEsV0FBVztBQUN4QyxlQUFLLGNBQWMsSUFBSSxHQUFHLElBQUksR0FBRyxjQUFjLElBQUksYUFBYSxHQUFHLEVBQUU7QUFBQSxRQUN2RTtBQUVBLGFBQUssR0FBRyxrQkFBa0IsS0FBSyxTQUFTLEtBQUssaUJBQWlCO0FBQzlELGFBQUssS0FBSyxZQUFZLEtBQUssTUFBTTtBQUMvQixjQUFJLEtBQUssa0JBQWtCLEtBQUssZUFBZSxXQUFXO0FBQ3hELGlCQUFLLEdBQUcsYUFBYSxLQUFLLFNBQVMsS0FBSyxpQkFBaUIsU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RTtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0gsT0FBTztBQUNMLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssS0FBSyxZQUFZLEtBQUssTUFBTTtBQUMvQixjQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFDeEIsaUJBQUssWUFBWSxlQUFlLEdBQUc7QUFBQSxVQUNyQztBQUFBLFFBQ0YsQ0FBQztBQUdELG1CQUFXLE9BQU8sTUFBTSxVQUFVO0FBQ2hDLGNBQUksSUFBSSxjQUFjLFVBQVUsSUFBSSxjQUFjLFlBQVksSUFBSSxjQUFjLFdBQVcsSUFBSSxjQUFjLFlBQVk7QUFDdkgsaUJBQUssY0FBYyxJQUFJLElBQUksSUFBSSxJQUFJLFNBQVMsSUFBSSxLQUFLLEVBQUUsTUFBTSxFQUFFO0FBQUEsVUFDakUsV0FBVyxJQUFJLGNBQWMsWUFBWTtBQUN2QyxpQkFBSyxjQUFjLElBQUksSUFBSSxJQUFJLElBQUksVUFBVSxFQUFFO0FBQUEsVUFDakQ7QUFBQSxRQUNGO0FBR0EsWUFBSSxNQUFNLGdCQUFnQjtBQUN4QixlQUFLLEdBQUcsU0FBUyxtRkFBbUY7QUFBQSxRQUN0RyxXQUFXLE1BQU0sZUFBZSxTQUFTLEdBQUc7QUFDMUMsZ0JBQU0sSUFBSSxNQUFNLGVBQWUsQ0FBQztBQUNoQyxlQUFLLEdBQUcsU0FBUyxzQkFBc0IsRUFBRSxJQUFJLHNDQUFzQyxFQUFFLElBQUksdUJBQXVCO0FBQUEsUUFDbEgsV0FBVyxNQUFNLGVBQWUsU0FBUyxHQUFHO0FBQzFDLGVBQUssR0FBRyxTQUFTLG1GQUFtRjtBQUFBLFFBQ3RHLE9BQU87QUFDTCxlQUFLLEdBQUcsU0FBUyxLQUFLLFFBQVEsUUFBUTtBQUFBLFFBQ3hDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQWMsR0FBVyxHQUFXLE9BQWUsT0FBcUI7QUFDOUUsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUN0QyxjQUFNLE1BQU0sS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUNqQyxjQUFNLFVBQVUsT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUN2QyxhQUFLLFNBQVMsS0FBSztBQUFBLFVBQ2pCO0FBQUEsVUFDQTtBQUFBLFVBQ0EsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsTUFBTTtBQUFBLFVBQ047QUFBQSxVQUNBO0FBQUEsVUFDQSxNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxRQUM5QixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxJQUFJO0FBQ3RDLFdBQUssZUFBZSxFQUFFO0FBQUEsSUFDeEI7QUFBQSxJQUVPLGVBQWUsSUFBa0I7QUFDdEMsV0FBSyxXQUFXO0FBR2hCLFVBQUksS0FBSyxhQUFhO0FBQ3BCLGNBQU0sSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsQ0FBQyxJQUFJO0FBQzNDLGFBQUssWUFBWSxTQUFTLENBQUM7QUFBQSxNQUM3QjtBQUVBLFdBQUsscUJBQXFCLEVBQUU7QUFHNUIsVUFBSSxLQUFLLGFBQWE7QUFDcEIsWUFBSSxLQUFLLGVBQWUsR0FBRztBQUN6QixlQUFLLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxlQUFlLEtBQUssR0FBRztBQUFBLFFBQzlEO0FBQ0EsWUFBSSxDQUFDLEtBQUssZ0JBQWdCO0FBQ3hCLGVBQUssaUJBQWlCO0FBQ3RCLGNBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixpQkFBSyxjQUFjO0FBQUEsVUFDckI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLGVBQVMsSUFBSSxLQUFLLFNBQVMsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2xELGNBQU0sSUFBSSxLQUFLLFNBQVMsQ0FBQztBQUN6QixVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsTUFBTTtBQUNSLFVBQUUsTUFBTTtBQUNSLFVBQUUsUUFBUTtBQUNWLFlBQUksRUFBRSxRQUFRLEdBQUc7QUFDZixlQUFLLFNBQVMsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUMzQjtBQUFBLE1BQ0Y7QUFFQSxXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFlBQVk7QUFDakIsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVRLHFCQUFxQixJQUFrQjtBQUU3QyxpQkFBVyxLQUFLLEtBQUssUUFBUTtBQUMzQixjQUFNLElBQUksTUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsRUFBRSxPQUFPLFFBQVEsS0FBSyxLQUFLLElBQUksRUFBRSxPQUFPLFFBQVEsS0FBSyxLQUFLLENBQUM7QUFDekcsVUFBRSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEVBQUUsT0FBTyxJQUFJLEVBQUUsT0FBTyxJQUFJLENBQUM7QUFDcEQsVUFBRSxJQUFJLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEVBQUUsT0FBTyxJQUFJLEVBQUUsT0FBTyxJQUFJLENBQUM7QUFDcEQsY0FBTSxNQUFNLEtBQUssYUFBYSxJQUFJLEVBQUUsT0FBTyxFQUFFO0FBQzdDLFlBQUksSUFBSyxLQUFJLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLE1BQ25DO0FBR0EsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsY0FBTSxrQkFDSixLQUFLLHFCQUFxQixRQUMxQixLQUFLLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLE9BQU8sS0FBSyxvQkFBb0IsRUFBRSxPQUFPLFdBQVcsRUFBRSxPQUFPLEVBQUU7QUFFbkcsWUFBSSxDQUFDLG1CQUFtQixDQUFDLEtBQUssZ0JBQWdCO0FBQzVDLFlBQUUsV0FBVyxFQUFFLE9BQU8saUJBQWlCLEtBQUssSUFBSSxLQUFLLFVBQVUsRUFBRSxPQUFPLFFBQVEsRUFBRSxPQUFPLEtBQUssSUFBSSxFQUFFLE9BQU87QUFBQSxRQUM3RztBQUVBLGNBQU0sTUFBTSxLQUFLLFlBQVksSUFBSSxFQUFFLE9BQU8sRUFBRTtBQUM1QyxZQUFJLElBQUssS0FBSSxZQUFZLEVBQUUsUUFBUTtBQUduQyxtQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFJLEVBQUUsT0FBTyxXQUFXLEVBQUUsT0FBTyxJQUFJO0FBQ25DLGtCQUFNLE1BQU0sRUFBRSxZQUFZLEVBQUUsT0FBTyxtQkFBbUI7QUFDdEQsY0FBRSxJQUFJLEVBQUUsT0FBTyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxPQUFPO0FBQzdDLGNBQUUsSUFBSSxFQUFFLE9BQU8sS0FBSyxLQUFLLElBQUksR0FBRyxJQUFJLEVBQUUsT0FBTztBQUM3QyxpQkFBSywwQkFBMEIsQ0FBQztBQUFBLFVBQ2xDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxpQkFBVyxPQUFPLEtBQUssUUFBUSxXQUFXO0FBQ3hDLGNBQU0sT0FBTyxLQUFLLGNBQWMsSUFBSSxJQUFJLEVBQUU7QUFDMUMsY0FBTSxNQUFNLEtBQUssYUFBYSxlQUFlLFNBQVMsSUFBSSxFQUFFLEtBQUs7QUFDakUsWUFBSSxNQUFNO0FBQ1IsZ0JBQU0sUUFBUSxNQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxDQUFDLElBQUksT0FBTyxJQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ2xHLGVBQUssU0FBUyxLQUFLO0FBQ25CLGVBQUssYUFBYSxjQUFjLElBQUksYUFBYSxHQUFHLE1BQU0sT0FBTyxHQUFHO0FBQUEsUUFDdEU7QUFBQSxNQUNGO0FBQ0EsV0FBSztBQUFBLElBQ1A7QUFBQSxJQUVRLHVCQUE2QjtBQUVuQyxXQUFLLGFBQWEsTUFBTTtBQUN4QixVQUFJLEtBQUssUUFBUSxPQUFPO0FBQ3RCLG1CQUFXLFFBQVEsS0FBSyxRQUFRLE9BQU87QUFDckMsZ0JBQU0sSUFBSSxLQUFLLFFBQVEsS0FBSyxDQUFDLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxRQUFRO0FBQ3RFLGNBQUksQ0FBQyxFQUFHO0FBRVIsZ0JBQU0sSUFBSTtBQUNWLGdCQUFNLFdBQVcsS0FBSyxXQUFXO0FBQ2pDLGdCQUFNLFlBQVksS0FBSyxXQUFXLEtBQUssVUFBVSxLQUFLLGNBQWM7QUFDcEUsZ0JBQU0sVUFBVSxLQUFLLFdBQVcsS0FBSyxVQUFVLEtBQUssWUFBWTtBQUNoRSxnQkFBTSxnQkFBZ0IsS0FBSyxVQUFVO0FBR3JDLGVBQUssYUFBYSxVQUFVLFNBQVUsSUFBSTtBQUMxQyxlQUFLLGFBQWEsVUFBVTtBQUM1QixlQUFLLGFBQWEsT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ2pDLGVBQUssYUFBYSxJQUFJLEVBQUUsR0FBRyxFQUFFLEdBQUcsR0FBRyxVQUFVLFFBQVEsYUFBYTtBQUNsRSxlQUFLLGFBQWEsVUFBVTtBQUM1QixlQUFLLGFBQWEsU0FBUztBQUczQixlQUFLLGFBQWEsVUFBVSxLQUFLLFVBQVUsR0FBRztBQUM5QyxnQkFBTSxPQUFPLFdBQVcsS0FBSyxRQUFRO0FBQ3JDLGdCQUFNLE9BQU8sV0FBVyxLQUFLLFdBQVcsS0FBSyxVQUFVLEtBQUssUUFBUTtBQUNwRSxnQkFBTSxPQUFPLFdBQVcsS0FBSyxXQUFXLEtBQUssVUFBVSxLQUFLLFVBQVU7QUFDdEUsZUFBSyxhQUFhLFlBQVksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxFQUFFLElBQUksS0FBSyxLQUFLLElBQUksR0FBRztBQUN4RixlQUFLLGFBQWEsWUFBWSxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLEVBQUUsSUFBSSxLQUFLLEtBQUssSUFBSSxHQUFHO0FBR3hGLGVBQUssYUFBYSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdDLGVBQUssYUFBYSxZQUFZLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLEtBQUssS0FBSyxJQUFJLElBQUksRUFBRSxJQUFJLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFHdEYsY0FBSSxLQUFLLGFBQWEsSUFBSTtBQUN4QixrQkFBTSxLQUFLO0FBQ1gsa0JBQU0sTUFBTSxFQUFFLElBQUksS0FBSyxJQUFJO0FBQzNCLGtCQUFNLE1BQU0sRUFBRSxJQUFJLEtBQUssSUFBSTtBQUMzQixrQkFBTSxNQUFNLE1BQU0sS0FBSyxJQUFJO0FBQzNCLGtCQUFNLE1BQU0sTUFBTSxLQUFLLElBQUk7QUFDM0Isa0JBQU0sTUFBTSxFQUFFLElBQUksS0FBSyxJQUFJO0FBQzNCLGtCQUFNLE1BQU0sRUFBRSxJQUFJLEtBQUssSUFBSTtBQUMzQixpQkFBSyxhQUFhLFVBQVUsS0FBSyxTQUFVLEdBQUc7QUFDOUMsaUJBQUssYUFBYSxZQUFZLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFDaEQsaUJBQUssYUFBYSxZQUFZLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFBQSxVQUNsRCxPQUFPO0FBQ0wsaUJBQUssYUFBYSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzdDLGlCQUFLLGFBQWEsVUFBVTtBQUM1QixpQkFBSyxhQUFhLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxJQUFJLEdBQUcsVUFBVSxRQUFRLGFBQWE7QUFDdEUsaUJBQUssYUFBYSxXQUFXO0FBQUEsVUFDL0I7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFdBQUssY0FBYyxNQUFNO0FBQ3pCLFVBQUksS0FBSyxRQUFRLGNBQWM7QUFDN0IsbUJBQVcsTUFBTSxLQUFLLFFBQVEsY0FBYztBQUMxQyxnQkFBTSxNQUFNLFNBQVMsR0FBRyxLQUFLO0FBRTdCLGVBQUssY0FBYyxVQUFVLElBQUksSUFBSSxPQUFPLElBQUk7QUFDaEQsZUFBSyxjQUFjLFlBQVksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxFQUFFO0FBRXpELGVBQUssY0FBYyxVQUFVLEdBQUcsSUFBSSxNQUFNLElBQUk7QUFDOUMsZUFBSyxjQUFjLFlBQVksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxFQUFFO0FBRXpELGVBQUssY0FBYyxVQUFVLEdBQUcsSUFBSSxPQUFPLEdBQUc7QUFDOUMsZUFBSyxjQUFjLFlBQVksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxFQUFFO0FBRXpELGVBQUssY0FBYyxVQUFVLFVBQVUsQ0FBQztBQUN4QyxlQUFLLGNBQWMsV0FBVyxHQUFHLElBQUksR0FBRyxJQUFJLENBQUM7QUFDN0MsZUFBSyxjQUFjLFdBQVcsR0FBRyxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQzdDLGVBQUssY0FBYyxVQUFVLEdBQUcsVUFBVSxHQUFHO0FBQzdDLGVBQUssY0FBYyxhQUFhLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQztBQUMvQyxlQUFLLGNBQWMsYUFBYSxHQUFHLElBQUksR0FBRyxJQUFJLENBQUM7QUFBQSxRQUNqRDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxtQkFBbUIsTUFBTTtBQUU5QixZQUFNLElBQUksS0FBSyxlQUFlLFlBQVksS0FBSyxrQkFBa0IsSUFBSTtBQUNyRSxVQUFJLENBQUMsR0FBRztBQUNOLG1CQUFXLE9BQU8sS0FBSyxpQkFBa0IsS0FBSSxXQUFXLEtBQUs7QUFDN0Q7QUFBQSxNQUNGO0FBRUEsWUFBTSxLQUFLLEVBQUU7QUFDYixZQUFNLEtBQUssRUFBRTtBQUNiLFlBQU0sSUFBSTtBQUNWLFlBQU0sVUFBVSxFQUFFLE9BQU87QUFDekIsWUFBTSxPQUFPLEVBQUUsT0FBTztBQUN0QixZQUFNLFFBQVEsRUFBRTtBQUNoQixZQUFNLE1BQU0sY0FBYyxLQUFLO0FBRS9CLFlBQU0sV0FDSixRQUFRLFVBQVUsVUFBVyxRQUFRLFdBQVcsV0FBVztBQUc3RCxXQUFLLG1CQUFtQixVQUFVLFNBQVUsSUFBSTtBQUNoRCxXQUFLLG1CQUFtQixXQUFXLElBQUksSUFBSSxDQUFDO0FBRzVDLFlBQU0sV0FBVyxVQUFVO0FBQzNCLFlBQU0sVUFBVSxVQUFVLE9BQU8sU0FBUztBQUMxQyxXQUFLLG1CQUFtQixVQUFVLFVBQVUsSUFBSTtBQUNoRCxXQUFLLG1CQUFtQixVQUFVO0FBQ2xDLFdBQUssbUJBQW1CLE9BQU8sSUFBSSxFQUFFO0FBQ3JDLFdBQUssbUJBQW1CLElBQUksSUFBSSxJQUFJLElBQUksR0FBRyxVQUFVLFFBQVEsT0FBTyxDQUFDO0FBQ3JFLFdBQUssbUJBQW1CLFVBQVU7QUFDbEMsV0FBSyxtQkFBbUIsU0FBUztBQUdqQyxXQUFLLG1CQUFtQixVQUFVLEtBQUssVUFBVSxJQUFJO0FBQ3JELFdBQUssbUJBQW1CLGFBQWEsSUFBSSxJQUFJLENBQUM7QUFDOUMsV0FBSyxtQkFBbUIsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUNuRCxXQUFLLG1CQUFtQixhQUFhLElBQUksSUFBSSxJQUFJLEVBQUU7QUFHbkQsZUFBUyxNQUFNLEdBQUcsT0FBTyxLQUFLLE9BQU8sR0FBRztBQUN0QyxjQUFNLFdBQVcsVUFBVSxPQUFPO0FBQ2xDLGNBQU0sTUFBTSxXQUFXLFFBQVE7QUFDL0IsY0FBTSxVQUFVLE1BQU0sT0FBTztBQUM3QixjQUFNLFFBQVEsTUFBTSxPQUFPO0FBQzNCLGNBQU0sU0FBUyxVQUFVLElBQUksS0FBSyxRQUFRLElBQUksS0FBSyxJQUFJO0FBQ3ZELGFBQUssbUJBQW1CLFVBQVUsVUFBVSxJQUFJLEdBQUcsVUFBVSxXQUFXLFVBQVUsVUFBVSxPQUFPLElBQUk7QUFDdkcsYUFBSyxtQkFBbUIsWUFBWSxLQUFLLElBQUksSUFBSSxRQUFRLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxJQUFJLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxDQUFDO0FBQUEsTUFDOUc7QUFHQSxlQUFTLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSztBQUMzQixjQUFNLE1BQU0sSUFBSTtBQUNoQixjQUFNLFdBQVcsVUFBVSxPQUFPO0FBQ2xDLGNBQU0sTUFBTSxXQUFXLFFBQVE7QUFDL0IsY0FBTSxNQUFNLEtBQUssaUJBQWlCLENBQUM7QUFDbkMsWUFBSSxZQUFZLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUc7QUFDNUQsWUFBSSxXQUFXLElBQUk7QUFBQSxNQUNyQjtBQUdBLFlBQU0sVUFBVSxXQUFXLE9BQU87QUFDbEMsV0FBSyxtQkFBbUIsVUFBVSxHQUFHLFVBQVUsR0FBRztBQUNsRCxXQUFLLG1CQUFtQixZQUFZLElBQUksSUFBSSxLQUFLLFFBQVEsSUFBSSxHQUFHLEtBQUssUUFBUSxJQUFJLENBQUM7QUFHbEYsWUFBTSxTQUFTLHFCQUFxQixDQUFDO0FBQ3JDLFlBQU0sU0FBUyxXQUFXLE1BQU07QUFDaEMsV0FBSyxtQkFBbUIsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUNuRCxXQUFLLG1CQUFtQixZQUFZLElBQUksSUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLEtBQUssS0FBSyxPQUFPLEtBQUssSUFBSSxHQUFHO0FBRzlGLFdBQUssbUJBQW1CLFVBQVUsVUFBVSxJQUFJO0FBQ2hELGVBQVMsSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJO0FBQ3pDLGFBQUssbUJBQW1CLFdBQVcsS0FBSyxPQUFPLElBQUksR0FBRyxLQUFLLE9BQU8sSUFBSSxHQUFHLEdBQUc7QUFBQSxNQUM5RTtBQUdBLFVBQUksRUFBRSxPQUFPLFdBQVcsRUFBRSxPQUFPLGdCQUFnQjtBQUMvQyxjQUFNLFdBQVcsV0FBVyxRQUFRLFNBQVMsRUFBRSxPQUFPLGNBQWMsQ0FBQztBQUNyRSxhQUFLLG1CQUFtQixVQUFVLEtBQUssU0FBVSxJQUFJO0FBQ3JELGFBQUssbUJBQW1CLFlBQVksSUFBSSxJQUFJLEtBQUssU0FBUyxLQUFLLElBQUksS0FBSyxLQUFLLFNBQVMsS0FBSyxJQUFJLEdBQUc7QUFDbEcsYUFBSyxtQkFBbUIsVUFBVSxTQUFVLEdBQUc7QUFDL0MsaUJBQVMsSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJO0FBQ3pDLGVBQUssbUJBQW1CLFdBQVcsS0FBSyxTQUFTLElBQUksR0FBRyxLQUFLLFNBQVMsSUFBSSxHQUFHLENBQUM7QUFBQSxRQUNoRjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLFFBQVEsU0FBUztBQUNuQixjQUFNLEtBQUs7QUFDWCxjQUFNLE1BQU0sS0FBSyxRQUFRLElBQUk7QUFDN0IsY0FBTSxNQUFNLEtBQUssUUFBUSxJQUFJO0FBQzdCLGNBQU0sTUFBTSxNQUFNLE9BQU8sSUFBSTtBQUM3QixjQUFNLE1BQU0sTUFBTSxPQUFPLElBQUk7QUFDN0IsY0FBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQzVCLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUM1QixhQUFLLG1CQUFtQixVQUFVLEtBQUssU0FBVSxDQUFDO0FBQ2xELGFBQUssbUJBQW1CLFlBQVksS0FBSyxLQUFLLEtBQUssR0FBRztBQUN0RCxhQUFLLG1CQUFtQixZQUFZLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFBQSxNQUN4RDtBQUdBLFlBQU0sS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUMzQixZQUFNLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDM0IsV0FBSyxtQkFBbUIsVUFBVSxTQUFVLEdBQUc7QUFDL0MsV0FBSyxtQkFBbUIsV0FBVyxJQUFJLElBQUksRUFBRTtBQUM3QyxXQUFLLG1CQUFtQixVQUFVLFVBQVUsQ0FBQztBQUM3QyxXQUFLLG1CQUFtQixXQUFXLElBQUksSUFBSSxHQUFHO0FBQzlDLFdBQUssbUJBQW1CLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDbkQsV0FBSyxtQkFBbUIsYUFBYSxJQUFJLElBQUksRUFBRTtBQUFBLElBQ2pEO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixXQUFLLGFBQWEsTUFBTTtBQUN4QixVQUFJLENBQUMsS0FBSyxlQUFlLEtBQUssWUFBWSxTQUFTLFdBQVcsRUFBRztBQUVqRSxZQUFNLFlBQVksS0FBSyxpQkFBaUIsSUFBSSxjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLGdCQUFnQixLQUFLLEdBQUcsQ0FBQztBQUM1RixZQUFNLE9BQU8sS0FBSyxZQUFZO0FBQzlCLFlBQU0sV0FBVyxLQUFLLE9BQU8sQ0FBQyxLQUFLLE1BQU0sTUFBTSxLQUFLLE1BQU0sRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxFQUFFLEdBQUcsQ0FBQztBQUN0RixVQUFJLFlBQVksV0FBVyxLQUFLO0FBRWhDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxRQUFRLEtBQUs7QUFDcEMsY0FBTSxNQUFNLEtBQUssQ0FBQztBQUNsQixjQUFNLE1BQU0sS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksRUFBRTtBQUN2RCxZQUFJLGFBQWEsRUFBRztBQUVwQixjQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsWUFBWSxLQUFLLElBQUksR0FBRyxHQUFHLENBQUM7QUFDckQscUJBQWE7QUFDYixjQUFNLEtBQUssY0FBQUEsUUFBTyxLQUFLLE9BQU8sSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJO0FBQ2xELGNBQU0sS0FBSyxjQUFBQSxRQUFPLEtBQUssT0FBTyxJQUFJLElBQUksSUFBSSxJQUFJLElBQUk7QUFFbEQsY0FBTSxNQUFNLFNBQVMsSUFBSSxLQUFLO0FBQzlCLGNBQU0sVUFBVSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsS0FBSyxDQUFDLElBQUk7QUFHekQsYUFBSyxhQUFhLFVBQVUsSUFBSSxJQUFJLE9BQU8sT0FBTyxZQUFZLE9BQU87QUFDckUsYUFBSyxhQUFhLFlBQVksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFHcEQsWUFBSSxJQUFJLFVBQVUsUUFBUTtBQUN4QixlQUFLLGFBQWEsVUFBVSxJQUFJLFNBQVUsT0FBTyxTQUFTO0FBQzFELGVBQUssYUFBYSxZQUFZLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsUUFDdEQ7QUFHQSxhQUFLLGFBQWEsVUFBVSxHQUFHLElBQUksTUFBTSxNQUFNLFNBQVM7QUFDeEQsYUFBSyxhQUFhLFlBQVksSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFHcEQsYUFBSyxhQUFhLFVBQVUsS0FBSyxJQUFJLE9BQU8sT0FBTyxTQUFTO0FBQzVELGFBQUssYUFBYSxZQUFZLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFO0FBR3BELFlBQUksUUFBUSxNQUFNO0FBQ2hCLGVBQUssYUFBYSxVQUFVLElBQUksTUFBTSxPQUFPLFNBQVM7QUFDdEQsZUFBSyxhQUFhLFdBQVcsSUFBSSxJQUFJLElBQUksY0FBYyxhQUFhLEtBQUssQ0FBQztBQUMxRSxlQUFLLGFBQWEsVUFBVSxVQUFVLE1BQU0sU0FBUztBQUNyRCxlQUFLLGFBQWEsV0FBVyxJQUFJLElBQUksSUFBSSxjQUFjLGFBQWEsSUFBSSxHQUFHO0FBQUEsUUFDN0U7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssaUJBQWlCLE1BQU07QUFDNUIsaUJBQVcsS0FBSyxLQUFLLFVBQVU7QUFDN0IsY0FBTSxRQUFRLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEVBQUUsT0FBTyxFQUFFLFNBQVMsR0FBRyxDQUFDO0FBQ3hELGFBQUssaUJBQWlCLFVBQVUsRUFBRSxPQUFPLEtBQUs7QUFDOUMsYUFBSyxpQkFBaUIsV0FBVyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsT0FBTyxLQUFLO0FBQUEsTUFDM0Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFpQztBQUN2QyxZQUFNLE1BQU0sS0FBSyxrQkFBa0I7QUFDbkMsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU87QUFBQSxRQUNQLGNBQWMsS0FBSztBQUFBLFFBQ25CLGFBQWEsS0FBSyxTQUFTLFFBQVE7QUFBQSxRQUNuQyxrQkFBa0IsS0FBSztBQUFBLFFBQ3ZCLGtCQUFrQixNQUFNLElBQUksV0FBVztBQUFBLFFBQ3ZDLG9CQUFvQixNQUFNLGNBQWMsSUFBSSxRQUFRLElBQUk7QUFBQSxRQUN4RCxtQkFBbUIsTUFBTSxLQUFLLEtBQUssaUJBQWlCO0FBQUEsUUFDcEQsV0FBVyxLQUFLLGdCQUFnQjtBQUFBLFFBQ2hDLFFBQVEsTUFBTSxFQUFFLEdBQUcsSUFBSSxHQUFHLEdBQUcsSUFBSSxFQUFFLElBQUksRUFBRSxHQUFHLFVBQVUsR0FBRyxHQUFHLFVBQVUsRUFBRTtBQUFBLE1BQzFFO0FBQUEsSUFDRjtBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sUUFBUTtBQUNkLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUFRO0FBQ1YsaUJBQU8sTUFBTSxZQUFZO0FBQUEsUUFDM0I7QUFBQSxRQUNBLElBQUksU0FBaUI7QUFDbkIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixrQkFBTSxlQUFlLEVBQUU7QUFBQSxVQUN6QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixnQkFBTSxNQUFNLE1BQU07QUFBQSxRQUNwQjtBQUFBLFFBQ0EsU0FBUztBQUNQLGdCQUFNLE1BQU0sT0FBTztBQUFBLFFBQ3JCO0FBQUEsUUFDQSxZQUFZO0FBQ1YsZ0JBQU0sVUFBVTtBQUFBLFFBQ2xCO0FBQUEsUUFDQSxZQUFZLE9BQWU7QUFDekIsZ0JBQU0sWUFBWSxLQUFLO0FBQUEsUUFDekI7QUFBQSxRQUNBLGVBQWUsVUFBa0IsVUFBa0I7QUFDakQsZ0JBQU0sZUFBZSxVQUFVLFFBQVE7QUFBQSxRQUN6QztBQUFBLFFBQ0EsV0FBVztBQUNULGdCQUFNLFNBQVM7QUFBQSxRQUNqQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FEbmtDQSxXQUFTLCtCQUErQixNQUF5QjtBQUMvRCxVQUFNLFFBQVMsS0FBSyxVQUFrQjtBQUN0QyxVQUFNLFlBQVksT0FBTyxVQUFVLHFCQUFxQjtBQUN4RCxVQUFNLFdBQVcsT0FBTyxVQUFVLG9CQUFvQjtBQUN0RCxRQUFJLENBQUMsYUFBYSxDQUFDLFlBQVksU0FBUyxpQkFBa0I7QUFDMUQsYUFBUyxtQkFBbUI7QUFDNUIsVUFBTSxVQUFVLFNBQVM7QUFDekIsYUFBUyxNQUFNLFNBQXFCLEtBQVUsSUFBUyxJQUFTO0FBQzlELGNBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEdBQUcsUUFBUTtBQUN6QixZQUFNLFdBQ0osQ0FBQyxHQUFHLGFBQ0osT0FBTyxVQUFVLGVBQUFDLFFBQU8sU0FBUyxTQUFTLFVBQzFDLE9BQU8sVUFBVSxlQUFBQSxRQUFPLFNBQVMsU0FBUyxVQUMxQyxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU87QUFDWCxnQkFBVSxlQUFlLFlBQVksQ0FBQztBQUN0QyxVQUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUk7QUFDRixZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCLFFBQVE7QUFBQSxJQUVSO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPLGNBQWM7QUFBQSxNQUM1QixRQUFRLE9BQU8sZUFBZTtBQUFBLE1BQzlCLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVLENBQUMsU0FBUztBQUNsQix5Q0FBK0IsSUFBSTtBQUNuQyxnQkFBTSxTQUFTLEtBQUs7QUFDcEIsY0FBSSxRQUFRO0FBQ1YsbUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsZ0JBQUUsZUFBZTtBQUFBLFlBQ25CLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxnQkFBZ0I7QUFBQSxJQUMxQjtBQUVBLFFBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFBQSxFQUN4QjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
