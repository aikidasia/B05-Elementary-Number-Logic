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

  // ../tmp/pf-build-phaser-shim-SmFyjy/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-SmFyjy/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/MillScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  function makeGear(op, value) {
    return {
      id: `${op}${value}`,
      op,
      value,
      label: `${op} ${value}`
    };
  }
  function applyOperation(input, op, value) {
    switch (op) {
      case "+":
        return input + value;
      case "-":
        return input - value;
      case "\xD7":
        return input * value;
      case "\xF7":
        return Math.round(input / value * 100) / 100;
    }
  }
  function evaluateRule(input, steps) {
    let acc = input;
    let hasStep = false;
    for (const step of steps) {
      if (!step) return null;
      hasStep = true;
      acc = applyOperation(acc, step.op, step.value);
    }
    return hasStep ? acc : null;
  }
  function formatRuleSteps(steps) {
    return steps.map((s) => `${s.op} ${s.value}`).join(" , then ");
  }
  var STAGES = [
    {
      id: 1,
      name: "The Acorn Adder",
      subtitle: "One hidden brass gear turns each acorn.",
      slots: 1,
      hiddenRule: [{ op: "+", value: 5 }],
      acornInputs: [1, 2, 3, 4, 5, 8],
      minTestsRequired: 3,
      gearTray: [
        makeGear("+", 2),
        makeGear("+", 3),
        makeGear("+", 4),
        makeGear("+", 5),
        makeGear("\xD7", 2),
        makeGear("-", 1)
      ],
      grainReward: 20
    },
    {
      id: 2,
      name: "Triple Grain Mill",
      subtitle: "Watch how fast the output tokens grow!",
      slots: 1,
      hiddenRule: [{ op: "\xD7", value: 3 }],
      acornInputs: [1, 2, 3, 4, 5, 7],
      minTestsRequired: 3,
      gearTray: [
        makeGear("+", 3),
        makeGear("+", 6),
        makeGear("\xD7", 2),
        makeGear("\xD7", 3),
        makeGear("\xD7", 4),
        makeGear("-", 2)
      ],
      grainReward: 25
    },
    {
      id: 3,
      name: "Double & Dash",
      subtitle: "Two gears work in order: Step 1, then Step 2.",
      slots: 2,
      hiddenRule: [
        { op: "\xD7", value: 2 },
        { op: "+", value: 1 }
      ],
      acornInputs: [1, 2, 3, 4, 5, 10],
      minTestsRequired: 3,
      gearTray: [
        makeGear("\xD7", 2),
        makeGear("\xD7", 3),
        makeGear("+", 1),
        makeGear("+", 2),
        makeGear("+", 3),
        makeGear("-", 1)
      ],
      grainReward: 30
    },
    {
      id: 4,
      name: "Threefold Trim",
      subtitle: "Multiply first, then trim a little off.",
      slots: 2,
      hiddenRule: [
        { op: "\xD7", value: 3 },
        { op: "-", value: 2 }
      ],
      acornInputs: [1, 2, 3, 4, 5, 8],
      minTestsRequired: 3,
      gearTray: [
        makeGear("\xD7", 2),
        makeGear("\xD7", 3),
        makeGear("\xD7", 4),
        makeGear("+", 2),
        makeGear("-", 1),
        makeGear("-", 2)
      ],
      grainReward: 35
    },
    {
      id: 5,
      name: "Quadruple Harvest",
      subtitle: "Big jumps between outputs mean a strong multiplier.",
      slots: 2,
      hiddenRule: [
        { op: "\xD7", value: 4 },
        { op: "+", value: 3 }
      ],
      acornInputs: [1, 2, 3, 4, 5, 10],
      minTestsRequired: 3,
      gearTray: [
        makeGear("\xD7", 2),
        makeGear("\xD7", 3),
        makeGear("\xD7", 4),
        makeGear("+", 2),
        makeGear("+", 3),
        makeGear("+", 5)
      ],
      grainReward: 40
    },
    {
      id: 6,
      name: "Half-Stream Hopper",
      subtitle: "Even acorns split cleanly before the second gear!",
      slots: 2,
      hiddenRule: [
        { op: "\xF7", value: 2 },
        { op: "+", value: 4 }
      ],
      acornInputs: [2, 4, 6, 8, 10, 12],
      minTestsRequired: 3,
      gearTray: [
        makeGear("\xF7", 2),
        makeGear("\xD7", 2),
        makeGear("+", 2),
        makeGear("+", 3),
        makeGear("+", 4),
        makeGear("-", 2)
      ],
      grainReward: 50
    }
  ];
  var UPGRADES = [
    {
      id: "polished_cogs",
      name: "Polished Brass Cogs",
      description: "Gears spin faster with a golden shimmer during mill tests.",
      cost: 25
    },
    {
      id: "hint_glass",
      name: "Millwright's Hint Glass",
      description: "Adds a Hint button that reveals one gear of the hidden rule.",
      cost: 30
    },
    {
      id: "auto_feeder",
      name: "Auto-Acorn Feeder",
      description: 'Adds a "Drop 3" button to test three acorns at once.',
      cost: 40
    }
  ];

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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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
  var audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: "arithmetic_mill_muted",
    defaultSfxMinGapMs: 40
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/bgm_woodland_mill.mp3",
      drop: "assets/audio/sfx_drop.wav",
      gearSnap: "assets/audio/sfx_gear_snap.wav",
      gearTick: "assets/audio/sfx_gear_tick.wav",
      stamp: "assets/audio/sfx_stamp.wav",
      smoke: "assets/audio/sfx_smoke.wav",
      gateOpen: "assets/audio/sfx_gate_open.wav",
      click: "assets/audio/sfx_click.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, fadeMs: 600 });
    }
  }
  function playDrop() {
    audio.playSfx("drop", { volume: 0.8, jitter: 0.08 });
  }
  function playGearSnap() {
    audio.playSfx("gearSnap", { volume: 0.85, jitter: 0.06 });
  }
  function playGearTick() {
    audio.playSfx("gearTick", { volume: 0.55, jitter: 0.1, minGapMs: 70 });
  }
  function playStamp() {
    audio.playSfx("stamp", { volume: 0.85, jitter: 0.05 });
  }
  function playSmoke() {
    audio.playSfx("smoke", { volume: 0.85 });
  }
  function playGateOpen() {
    audio.playSfx("gateOpen", { volume: 0.92 });
  }
  function playClick() {
    audio.playSfx("click", { volume: 0.65, jitter: 0.06 });
  }
  function toggleMute() {
    audio.unlock();
    return audio.toggleMute();
  }
  function setMuted(muted) {
    audio.setMuted(muted);
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/scenes/MillScene.ts
  var MillScene = class extends import_phaser.default.Scene {
    callbacks;
    saveData;
    stageIndex = 0;
    gateOpen = false;
    ledger = [];
    slottedGears = [null];
    isTesting = false;
    isDropping = false;
    hintUsedThisStage = false;
    attemptsThisStage = 0;
    // World & animated display objects
    bgImage;
    waterwheel;
    apprentice;
    mysteryMill;
    duplicateMill;
    millGate;
    dustMotes = [];
    // Layout containers & labels
    topBarContainer;
    topBarBg;
    stageTitleText;
    prevStageBtn;
    nextStageBtn;
    grainBadgeText;
    grainBadgeIcon;
    workshopBtn;
    hintBtn;
    muteBtn;
    muteBtnText;
    // Machine plaques & banners
    mysteryPlaque;
    duplicatePlaque;
    statusBanner;
    statusBannerBg;
    statusBannerText;
    // Ledger board
    ledgerContainer;
    ledgerBg;
    ledgerHeaderText;
    ledgerCountText;
    ledgerRowsContainer;
    // Interactive trays & slots
    acornTrayBg;
    gearTrayBg;
    acornButtons = [];
    gearTrayButtons = [];
    gearSlots = [];
    slotArrowText;
    // Action buttons
    testBtn;
    testBtnBg;
    testBtnText;
    dropThreeBtn;
    // Layout metrics
    wheelSpinBoost = 0;
    elapsedTime = 0;
    mysteryHopperPos = { x: 0, y: 0 };
    mysteryChutePos = { x: 0, y: 0 };
    dupHopperPos = { x: 0, y: 0 };
    dupChimneyPos = { x: 0, y: 0 };
    ledgerCenterPos = { x: 0, y: 0 };
    apprenticeBaseY = 0;
    constructor() {
      super({ key: "MillScene" });
    }
    configure(saveData, callbacks) {
      this.saveData = saveData;
      this.callbacks = callbacks;
      this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, saveData.currentStageIndex));
    }
    get currentStage() {
      return STAGES[this.stageIndex];
    }
    getApprenticePosition() {
      return {
        x: Math.round(this.apprentice?.x ?? 0),
        y: Math.round(this.apprentice?.y ?? 0)
      };
    }
    preload() {
      this.load.image("mill_bg", "assets/backgrounds/mill_bg.png");
      this.load.image("apprentice", "assets/sprites/apprentice.png");
      this.load.image("waterwheel", "assets/sprites/waterwheel.png");
      this.load.image("mystery_mill", "assets/sprites/mystery_mill.png");
      this.load.image("duplicate_mill", "assets/sprites/duplicate_mill.png");
      this.load.image("acorn_token", "assets/sprites/acorn_token.png");
      this.load.image("finished_token", "assets/sprites/finished_token.png");
      this.load.image("brass_gear", "assets/sprites/brass_gear.png");
      this.load.image("grain_icon", "assets/sprites/grain_icon.png");
      this.load.spritesheet("mill_gate", "assets/sprites/mill_gate_states_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.isTesting = false;
      this.isDropping = false;
      this.gateOpen = false;
      this.dustMotes = [];
      this.acornButtons = [];
      this.gearTrayButtons = [];
      this.gearSlots = [];
      this.bgImage = this.add.image(0, 0, "mill_bg").setOrigin(0.5, 0.5).setDepth(0);
      for (let i = 0; i < 20; i++) {
        const arc = this.add.circle(
          import_phaser.default.Math.Between(0, this.scale.width),
          import_phaser.default.Math.Between(0, this.scale.height),
          import_phaser.default.Math.FloatBetween(1.8, 3.8),
          16773569,
          import_phaser.default.Math.FloatBetween(0.25, 0.55)
        ).setDepth(2);
        this.dustMotes.push({
          gfx: arc,
          vx: import_phaser.default.Math.FloatBetween(6, 16),
          vy: import_phaser.default.Math.FloatBetween(-8, 6),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.millGate = this.add.sprite(0, 0, "mill_gate", 0).setOrigin(0.5, 1).setDepth(4);
      this.waterwheel = this.add.image(0, 0, "waterwheel").setOrigin(0.5, 0.5).setDepth(5);
      this.mysteryMill = this.add.image(0, 0, "mystery_mill").setOrigin(0.5, 1).setDepth(7);
      this.apprentice = this.add.image(0, 0, "apprentice").setOrigin(0.5, 1).setDepth(8);
      this.duplicateMill = this.add.image(0, 0, "duplicate_mill").setOrigin(0.5, 1).setDepth(7);
      this.mysteryPlaque = this.createPlaque("MYSTERY MILL", 4926226, 16309389).setDepth(12);
      this.duplicatePlaque = this.createPlaque("DUPLICATE MILL", 3877396, 16309389).setDepth(12);
      this.createLedgerBoard();
      this.createStatusBanner();
      this.acornTrayBg = this.add.graphics().setDepth(16);
      this.gearTrayBg = this.add.graphics().setDepth(16);
      this.createActionButtons();
      this.createTopBar();
      this.slotArrowText = this.add.text(0, 0, "\u2192", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#ffe082",
        stroke: "#2c1708",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(14).setVisible(false);
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.isOverlayBlocking()) return;
        const idx = parseInt(ev.key, 10) - 1;
        if (idx >= 0 && idx < this.currentStage.acornInputs.length) {
          this.dropAcorn(this.currentStage.acornInputs[idx]);
        } else if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          this.testMill();
        }
      });
      this.loadStage(this.stageIndex, false);
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.callbacks?.onReady();
    }
    isOverlayBlocking() {
      const title = document.getElementById("title-overlay");
      const workshop = document.getElementById("workshop-modal");
      const stageModal = document.getElementById("stage-modal");
      const visible = (el) => el !== null && !el.classList.contains("hidden");
      return visible(title) || visible(workshop) || visible(stageModal);
    }
    createPlaque(text, bgColor, textColor) {
      const c = this.add.container(0, 0);
      const bg = this.add.graphics();
      bg.fillStyle(bgColor, 0.92);
      bg.fillRoundedRect(-86, -15, 172, 30, 8);
      bg.lineStyle(2, 13146955, 1);
      bg.strokeRoundedRect(-86, -15, 172, 30, 8);
      const label = this.add.text(0, 0, text, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: `#${textColor.toString(16).padStart(6, "0")}`
      }).setOrigin(0.5);
      c.add([bg, label]);
      return c;
    }
    createTopBar() {
      this.topBarContainer = this.add.container(0, 0).setDepth(30);
      this.topBarBg = this.add.graphics();
      this.prevStageBtn = this.createSmallWoodButton("\u25C0", 36, 34, () => {
        unlockAndStartBgm();
        if (this.stageIndex > 0) {
          playClick();
          this.loadStage(this.stageIndex - 1, true);
        }
      });
      this.nextStageBtn = this.createSmallWoodButton("\u25B6", 36, 34, () => {
        unlockAndStartBgm();
        if (this.stageIndex < this.saveData.unlockedStageIndex && this.stageIndex < STAGES.length - 1) {
          playClick();
          this.loadStage(this.stageIndex + 1, true);
        }
      });
      this.stageTitleText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fce5a8",
        stroke: "#2a1608",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.grainBadgeIcon = this.add.image(0, 0, "grain_icon").setOrigin(0.5);
      this.grainBadgeText = this.add.text(0, 0, "0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffe27a",
        stroke: "#2b1608",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.workshopBtn = this.createSmallWoodButton("Workshop", 102, 34, () => {
        unlockAndStartBgm();
        playClick();
        this.callbacks?.onOpenWorkshop();
      });
      this.hintBtn = this.createSmallWoodButton("Hint", 72, 34, () => {
        unlockAndStartBgm();
        this.useHint();
      });
      this.muteBtn = this.createSmallWoodButton("Sound", 74, 34, () => {
        const muted = toggleMute();
        this.saveData.muted = muted;
        this.updateMuteLabel();
        this.callbacks?.onStateChanged();
      });
      this.muteBtnText = this.muteBtn.getData("label");
      this.updateMuteLabel();
      this.topBarContainer.add([
        this.topBarBg,
        this.prevStageBtn,
        this.nextStageBtn,
        this.stageTitleText,
        this.grainBadgeIcon,
        this.grainBadgeText,
        this.workshopBtn,
        this.hintBtn,
        this.muteBtn
      ]);
    }
    createSmallWoodButton(labelText, w, h, onClick) {
      const c = this.add.container(0, 0);
      const bg = this.add.graphics();
      const drawBg = (hover) => {
        bg.clear();
        bg.fillStyle(hover ? 8146728 : 5649432, 0.96);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        bg.lineStyle(2, 13212228, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      };
      drawBg(false);
      const label = this.add.text(0, 0, labelText, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fdf3dc"
      }).setOrigin(0.5);
      c.add([bg, label]);
      c.setData("label", label);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => drawBg(true));
      c.on("pointerout", () => drawBg(false));
      c.on("pointerdown", () => {
        c.setScale(0.95);
        onClick();
      });
      c.on("pointerup", () => c.setScale(1));
      return c;
    }
    createLedgerBoard() {
      this.ledgerContainer = this.add.container(0, 0).setDepth(15);
      this.ledgerBg = this.add.graphics();
      this.ledgerHeaderText = this.add.text(0, 0, "RULE LEDGER", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#3f220d"
      }).setOrigin(0.5, 0.5);
      this.ledgerCountText = this.add.text(0, 0, "Tests: 0/3", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#6b4322"
      }).setOrigin(0.5, 0.5);
      this.ledgerRowsContainer = this.add.container(0, 0);
      this.ledgerContainer.add([
        this.ledgerBg,
        this.ledgerHeaderText,
        this.ledgerCountText,
        this.ledgerRowsContainer
      ]);
    }
    createStatusBanner() {
      this.statusBanner = this.add.container(0, 0).setDepth(22);
      this.statusBannerBg = this.add.graphics();
      this.statusBannerText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fdf3db",
        align: "center"
      }).setOrigin(0.5);
      this.statusBanner.add([this.statusBannerBg, this.statusBannerText]);
    }
    setStatusMessage(msg, tone = "neutral") {
      this.statusBannerText.setText(msg);
      const padX = 20;
      const w = Math.max(240, Math.min(this.scale.width - 32, this.statusBannerText.width + padX * 2));
      const h = 32;
      const fill = tone === "success" ? 2907700 : tone === "warn" ? 8206876 : 4138001;
      const border = tone === "success" ? 9167499 : tone === "warn" ? 16103779 : 13146955;
      this.statusBannerBg.clear();
      this.statusBannerBg.fillStyle(fill, 0.92);
      this.statusBannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.statusBannerBg.lineStyle(2, border, 1);
      this.statusBannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    createActionButtons() {
      this.testBtn = this.add.container(0, 0).setDepth(20);
      this.testBtnBg = this.add.graphics();
      this.testBtnText = this.add.text(0, 0, "TEST MILL", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#2b1606"
      }).setOrigin(0.5);
      this.testBtn.add([this.testBtnBg, this.testBtnText]);
      this.drawTestButton(false);
      this.testBtn.setSize(164, 46);
      this.testBtn.setInteractive({ useHandCursor: true });
      this.testBtn.on("pointerover", () => this.drawTestButton(true));
      this.testBtn.on("pointerout", () => this.drawTestButton(false));
      this.testBtn.on("pointerdown", () => {
        unlockAndStartBgm();
        this.testBtn.setScale(0.95);
        this.testMill();
      });
      this.testBtn.on("pointerup", () => this.testBtn.setScale(1));
      this.dropThreeBtn = this.createSmallWoodButton("Drop 3", 84, 38, () => {
        unlockAndStartBgm();
        this.dropThreeAcorns();
      }).setDepth(20);
    }
    drawTestButton(hover) {
      this.testBtnBg.clear();
      this.testBtnBg.fillStyle(hover ? 16507018 : 15118921, 1);
      this.testBtnBg.fillRoundedRect(-82, -23, 164, 46, 12);
      this.testBtnBg.lineStyle(3, 5517326, 1);
      this.testBtnBg.strokeRoundedRect(-82, -23, 164, 46, 12);
    }
    hasUpgrade(id) {
      return this.saveData.upgrades.includes(id);
    }
    refreshUpgradesUI() {
      this.grainBadgeText.setText(`${this.saveData.goldenGrain}`);
      this.dropThreeBtn.setVisible(this.hasUpgrade("auto_feeder"));
      this.hintBtn.setVisible(this.hasUpgrade("hint_glass"));
      this.layoutScene(this.scale.width, this.scale.height);
    }
    updateMuteLabel() {
      if (this.muteBtnText) {
        this.muteBtnText.setText(isMuted() ? "Muted" : "Sound");
      }
    }
    loadStage(index, persist) {
      this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, index));
      this.saveData.currentStageIndex = this.stageIndex;
      this.gateOpen = false;
      this.isTesting = false;
      this.isDropping = false;
      this.hintUsedThisStage = false;
      this.attemptsThisStage = 0;
      this.ledger = [];
      this.slottedGears = new Array(this.currentStage.slots).fill(null);
      this.millGate.setFrame(0);
      this.stageTitleText.setText(
        `Stage ${this.stageIndex + 1}/${STAGES.length}: ${this.currentStage.name}`
      );
      this.grainBadgeText.setText(`${this.saveData.goldenGrain}`);
      this.prevStageBtn.setAlpha(this.stageIndex > 0 ? 1 : 0.4);
      this.nextStageBtn.setAlpha(
        this.stageIndex < this.saveData.unlockedStageIndex && this.stageIndex < STAGES.length - 1 ? 1 : 0.4
      );
      this.rebuildAcornTray();
      this.rebuildGearSlots();
      this.rebuildGearTray();
      this.renderLedgerRows();
      this.refreshUpgradesUI();
      this.setStatusMessage(
        `Drop acorns into the Mystery Mill, then snap ${this.currentStage.slots === 1 ? "1 gear" : "2 gears"} into your Duplicate Mill!`,
        "neutral"
      );
      this.layoutScene(this.scale.width, this.scale.height);
      if (persist) {
        this.callbacks?.onStateChanged();
      }
    }
    rebuildAcornTray() {
      for (const btn of this.acornButtons) {
        btn.container.destroy();
      }
      this.acornButtons = [];
      for (const val of this.currentStage.acornInputs) {
        const c = this.add.container(0, 0).setDepth(18);
        const sprite = this.add.image(0, 0, "acorn_token").setOrigin(0.5);
        const label = this.add.text(0, 8, `${val}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "24px",
          fontStyle: "bold",
          color: "#341c09"
        }).setOrigin(0.5);
        const testedBadge = this.add.circle(18, -18, 7, 3902535, 1).setStrokeStyle(2, 16314584).setVisible(false);
        c.add([sprite, label, testedBadge]);
        c.setSize(62, 62);
        c.setInteractive({ useHandCursor: true });
        c.on("pointerover", () => {
          if (!this.isTesting) c.setScale(1.08);
        });
        c.on("pointerout", () => c.setScale(1));
        c.on("pointerdown", () => {
          unlockAndStartBgm();
          this.dropAcorn(val);
        });
        this.acornButtons.push({ value: val, container: c, sprite, label, testedBadge });
      }
    }
    rebuildGearSlots() {
      for (const s of this.gearSlots) {
        s.container.destroy();
      }
      this.gearSlots = [];
      const count = this.currentStage.slots;
      for (let i = 0; i < count; i++) {
        const c = this.add.container(0, 0).setDepth(14);
        const ring = this.add.graphics();
        const gearSprite = this.add.image(0, 0, "brass_gear").setOrigin(0.5).setVisible(false);
        const gearLabel = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "20px",
          fontStyle: "bold",
          color: "#fff2c2",
          stroke: "#241205",
          strokeThickness: 4
        }).setOrigin(0.5).setVisible(false);
        const emptyLabel = this.add.text(0, 0, count === 1 ? "GEAR\nSLOT" : `STEP ${i + 1}`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#f7df9d",
          align: "center"
        }).setOrigin(0.5);
        c.add([ring, gearSprite, gearLabel, emptyLabel]);
        c.setSize(74, 74);
        c.setInteractive({ useHandCursor: true });
        c.on("pointerdown", () => {
          unlockAndStartBgm();
          if (this.isTesting || this.gateOpen) return;
          if (this.slottedGears[i]) {
            playClick();
            this.slottedGears[i] = null;
            this.syncGearSlotVisuals();
            this.resetLedgerStatuses();
            this.callbacks?.onStateChanged();
          }
        });
        this.gearSlots.push({
          index: i,
          container: c,
          ring,
          gearSprite,
          gearLabel,
          emptyLabel,
          worldX: 0,
          worldY: 0,
          radius: 36
        });
      }
      this.syncGearSlotVisuals();
    }
    rebuildGearTray() {
      for (const btn of this.gearTrayButtons) {
        btn.container.destroy();
      }
      this.gearTrayButtons = [];
      for (const gear of this.currentStage.gearTray) {
        const c = this.add.container(0, 0).setDepth(19);
        const sprite = this.add.image(0, 0, "brass_gear").setOrigin(0.5);
        const label = this.add.text(0, 0, gear.label, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "20px",
          fontStyle: "bold",
          color: "#fff2c6",
          stroke: "#241205",
          strokeThickness: 4
        }).setOrigin(0.5);
        c.add([sprite, label]);
        c.setSize(64, 64);
        c.setInteractive({ useHandCursor: true, draggable: true });
        const entry = {
          gear,
          container: c,
          sprite,
          label,
          homeX: 0,
          homeY: 0
        };
        let wasDragged = false;
        c.on("pointerover", () => {
          if (!this.isTesting) c.setScale(1.08);
        });
        c.on("pointerout", () => c.setScale(1));
        c.on("pointerdown", () => {
          unlockAndStartBgm();
          wasDragged = false;
        });
        c.on("dragstart", () => {
          if (this.isTesting || this.gateOpen) return;
          c.setDepth(28);
          c.setScale(1.12);
        });
        c.on("drag", (_ptr, dragX, dragY) => {
          if (this.isTesting || this.gateOpen) return;
          if (import_phaser.default.Math.Distance.Between(entry.homeX, entry.homeY, dragX, dragY) > 10) {
            wasDragged = true;
          }
          c.setPosition(dragX, dragY);
        });
        c.on("dragend", () => {
          c.setDepth(19);
          c.setScale(1);
          if (wasDragged) {
            let droppedSlot = -1;
            let bestDist = 72;
            for (const slot of this.gearSlots) {
              const d = import_phaser.default.Math.Distance.Between(c.x, c.y, slot.worldX, slot.worldY);
              if (d < bestDist) {
                bestDist = d;
                droppedSlot = slot.index;
              }
            }
            if (droppedSlot >= 0) {
              this.assignGearToSlot(gear, droppedSlot);
            }
          } else {
            this.selectGear(gear.id);
          }
          this.tweens.add({
            targets: c,
            x: entry.homeX,
            y: entry.homeY,
            duration: 140,
            ease: "Back.easeOut"
          });
        });
        this.gearTrayButtons.push(entry);
      }
    }
    selectGear(gearId, slotIndex) {
      if (this.isTesting || this.gateOpen) return;
      const gear = this.currentStage.gearTray.find((g) => g.id === gearId);
      if (!gear) return;
      let targetSlot = slotIndex;
      if (targetSlot === void 0) {
        const emptyIdx = this.slottedGears.findIndex((g) => g === null);
        targetSlot = emptyIdx >= 0 ? emptyIdx : this.slottedGears.length - 1;
      }
      if (targetSlot < 0 || targetSlot >= this.slottedGears.length) return;
      this.assignGearToSlot(gear, targetSlot);
    }
    assignGearToSlot(gear, slotIndex) {
      this.slottedGears[slotIndex] = gear;
      playGearSnap();
      this.syncGearSlotVisuals();
      this.resetLedgerStatuses();
      const slot = this.gearSlots[slotIndex];
      if (slot) {
        this.tweens.add({
          targets: slot.gearSprite,
          angle: slot.gearSprite.angle + 36,
          scaleX: { from: slot.gearSprite.scaleX * 1.22, to: slot.gearSprite.scaleX },
          scaleY: { from: slot.gearSprite.scaleY * 1.22, to: slot.gearSprite.scaleY },
          duration: 220,
          ease: "Back.easeOut"
        });
      }
      this.callbacks?.onStateChanged();
    }
    syncGearSlotVisuals() {
      for (const slot of this.gearSlots) {
        const assigned = this.slottedGears[slot.index];
        const r = slot.radius;
        slot.ring.clear();
        if (assigned) {
          slot.ring.fillStyle(2955787, 0.72);
          slot.ring.fillCircle(0, 0, r);
          slot.ring.lineStyle(3, 15909978, 0.95);
          slot.ring.strokeCircle(0, 0, r);
          slot.gearSprite.setVisible(true);
          if (this.hasUpgrade("polished_cogs")) {
            slot.gearSprite.setTint(16773296);
          } else {
            slot.gearSprite.clearTint();
          }
          slot.gearLabel.setText(assigned.label).setVisible(true);
          slot.emptyLabel.setVisible(false);
        } else {
          slot.ring.fillStyle(2167560, 0.78);
          slot.ring.fillCircle(0, 0, r);
          slot.ring.lineStyle(2.5, 13212228, 0.85);
          slot.ring.strokeCircle(0, 0, r);
          slot.gearSprite.setVisible(false);
          slot.gearLabel.setVisible(false);
          slot.emptyLabel.setVisible(true);
        }
      }
    }
    resetLedgerStatuses() {
      for (const row of this.ledger) {
        row.duplicateOutput = null;
        row.status = "pending";
      }
      this.renderLedgerRows();
    }
    dropAcorn(value) {
      if (this.isTesting || this.gateOpen) return;
      if (!this.currentStage.acornInputs.includes(value)) return;
      const btn = this.acornButtons.find((b) => b.value === value);
      const startX = btn ? btn.container.x : this.mysteryHopperPos.x - 60;
      const startY = btn ? btn.container.y : this.mysteryHopperPos.y + 80;
      playDrop();
      this.wheelSpinBoost = 2.6;
      this.isDropping = true;
      const flyAcorn = this.add.container(startX, startY).setDepth(24);
      const sp = this.add.image(0, 0, "acorn_token").setScale(0.22);
      const txt = this.add.text(0, 5, `${value}`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#341c09"
      }).setOrigin(0.5);
      flyAcorn.add([sp, txt]);
      const midX = (startX + this.mysteryHopperPos.x) * 0.5;
      const midY = Math.min(startY, this.mysteryHopperPos.y) - 54;
      this.tweens.add({
        targets: flyAcorn,
        x: midX,
        y: midY,
        duration: 170,
        ease: "Sine.easeOut",
        onComplete: () => {
          this.tweens.add({
            targets: flyAcorn,
            x: this.mysteryHopperPos.x,
            y: this.mysteryHopperPos.y,
            scaleX: 0.55,
            scaleY: 0.55,
            alpha: 0.3,
            duration: 150,
            ease: "Sine.easeIn",
            onComplete: () => {
              flyAcorn.destroy();
              this.processMysteryMillOutput(value);
            }
          });
        }
      });
    }
    dropThreeAcorns() {
      if (this.isTesting || this.gateOpen) return;
      const untested = this.currentStage.acornInputs.filter(
        (v) => !this.ledger.some((r) => r.input === v)
      );
      const batch = (untested.length >= 3 ? untested : this.currentStage.acornInputs).slice(0, 3);
      batch.forEach((v, idx) => {
        this.time.delayedCall(idx * 240, () => {
          if (!this.gateOpen && !this.isTesting) {
            this.dropAcorn(v);
          }
        });
      });
    }
    processMysteryMillOutput(inputVal) {
      const outVal = evaluateRule(inputVal, this.currentStage.hiddenRule) ?? inputVal;
      playGearTick();
      this.tweens.add({
        targets: this.mysteryMill,
        scaleX: this.mysteryMill.scaleX * 1.03,
        scaleY: this.mysteryMill.scaleY * 0.97,
        yoyo: true,
        duration: 95,
        repeat: 1
      });
      const token = this.add.container(this.mysteryChutePos.x, this.mysteryChutePos.y).setDepth(24);
      const sp = this.add.image(0, 0, "finished_token").setScale(0.22);
      const txt = this.add.text(0, 0, `${outVal}`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#3c210b"
      }).setOrigin(0.5);
      token.add([sp, txt]);
      this.tweens.add({
        targets: token,
        x: this.ledgerCenterPos.x,
        y: this.ledgerCenterPos.y,
        scaleX: { from: 0.7, to: 1.05 },
        scaleY: { from: 0.7, to: 1.05 },
        duration: 260,
        ease: "Cubic.easeOut",
        onComplete: () => {
          token.destroy();
          this.isDropping = false;
          this.stampLedgerEntry(inputVal, outVal);
        }
      });
    }
    stampLedgerEntry(inputVal, expectedOutput) {
      playStamp();
      const existing = this.ledger.find((e) => e.input === inputVal);
      if (!existing) {
        this.ledger.push({
          input: inputVal,
          expectedOutput,
          duplicateOutput: null,
          status: "pending"
        });
        this.ledger.sort((a, b) => a.input - b.input);
      } else {
        existing.duplicateOutput = null;
        existing.status = "pending";
      }
      const btn = this.acornButtons.find((b) => b.value === inputVal);
      if (btn) btn.testedBadge.setVisible(true);
      this.renderLedgerRows(inputVal);
      if (this.ledger.length >= this.currentStage.minTestsRequired) {
        this.setStatusMessage(
          "Great data! Snap gears into the Duplicate Mill and click TEST MILL.",
          "neutral"
        );
      } else {
        const rem = this.currentStage.minTestsRequired - this.ledger.length;
        this.setStatusMessage(
          `Stamped ${inputVal} \u2192 ${expectedOutput}. Drop ${rem} more acorn${rem > 1 ? "s" : ""} to unlock testing!`,
          "neutral"
        );
      }
      this.callbacks?.onStateChanged();
    }
    renderLedgerRows(highlightInput) {
      this.ledgerRowsContainer.removeAll(true);
      const w = this.ledgerContainer.getData("boardW") || 220;
      const h = this.ledgerContainer.getData("boardH") || 240;
      const topOffset = -h / 2 + 54;
      const rowH = Math.min(28, (h - 68) / 6);
      const req = this.currentStage.minTestsRequired;
      this.ledgerCountText.setText(`Tests: ${this.ledger.length}/${req}`);
      this.ledgerCountText.setColor(this.ledger.length >= req ? "#2a6f37" : "#7a4a22");
      if (this.ledger.length === 0) {
        const empty = this.add.text(0, 12, "Click an acorn\nto test the mill!", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          color: "#7c5a38",
          align: "center"
        }).setOrigin(0.5);
        this.ledgerRowsContainer.add(empty);
        return;
      }
      this.ledger.forEach((entry, idx) => {
        const ry = topOffset + idx * rowH + rowH * 0.5;
        const rowBg = this.add.graphics();
        let fillColor = idx % 2 === 0 ? 15192742 : 15918018;
        if (entry.status === "match") fillColor = 13233094;
        if (entry.status === "mismatch") fillColor = 16238004;
        if (highlightInput === entry.input && entry.status === "pending") fillColor = 16574374;
        rowBg.fillStyle(fillColor, 0.95);
        rowBg.fillRoundedRect(-w / 2 + 12, ry - rowH * 0.44, w - 24, rowH * 0.88, 6);
        const inTxt = this.add.text(-w * 0.31, ry, `${entry.input}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#3a200c"
        }).setOrigin(0.5);
        const arrowTxt = this.add.text(-w * 0.14, ry, "\u2192", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#7c4c24"
        }).setOrigin(0.5);
        const outTxt = this.add.text(w * 0.04, ry, `${entry.expectedOutput}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#2c1708"
        }).setOrigin(0.5);
        let resultStr = "\u2022";
        let resultColor = "#8a6c4b";
        if (entry.status === "match") {
          resultStr = "\u2713";
          resultColor = "#1f7a34";
        } else if (entry.status === "mismatch") {
          resultStr = `\u2717 ${entry.duplicateOutput}`;
          resultColor = "#b32d18";
        }
        const resTxt = this.add.text(w * 0.31, ry, resultStr, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: resultColor
        }).setOrigin(0.5);
        this.ledgerRowsContainer.add([rowBg, inTxt, arrowTxt, outTxt, resTxt]);
      });
    }
    testMill() {
      if (this.isTesting || this.gateOpen) return;
      if (this.ledger.length < this.currentStage.minTestsRequired) {
        playClick();
        const rem = this.currentStage.minTestsRequired - this.ledger.length;
        this.setStatusMessage(
          `Drop ${rem} more acorn${rem > 1 ? "s" : ""} into the Mystery Mill before testing!`,
          "warn"
        );
        this.pulseAcornTray();
        return;
      }
      if (this.slottedGears.some((g) => g === null)) {
        playClick();
        this.setStatusMessage(
          `Snap a brass gear into ${this.currentStage.slots === 1 ? "the gear slot" : "both gear slots"} first!`,
          "warn"
        );
        this.pulseEmptySlots();
        return;
      }
      this.isTesting = true;
      this.attemptsThisStage++;
      this.setStatusMessage("Testing your Duplicate Mill gears...", "neutral");
      const spinSpeed = this.hasUpgrade("polished_cogs") ? 540 : 360;
      for (const slot of this.gearSlots) {
        this.tweens.add({
          targets: slot.gearSprite,
          angle: slot.gearSprite.angle + (slot.index % 2 === 0 ? spinSpeed : -spinSpeed),
          duration: Math.max(450, this.ledger.length * 160 + 220),
          ease: "Cubic.easeInOut"
        });
      }
      let allMatched = true;
      this.ledger.forEach((entry, idx) => {
        this.time.delayedCall(idx * 150 + 120, () => {
          playGearTick();
          const dupOut = evaluateRule(entry.input, this.slottedGears);
          entry.duplicateOutput = dupOut;
          const matched = dupOut !== null && Math.abs(dupOut - entry.expectedOutput) < 1e-3;
          entry.status = matched ? "match" : "mismatch";
          if (!matched) allMatched = false;
          this.renderLedgerRows();
        });
      });
      const totalDelay = this.ledger.length * 150 + 300;
      this.time.delayedCall(totalDelay, () => {
        if (allMatched) {
          const equivalent = this.currentStage.acornInputs.every((x) => {
            const exp = evaluateRule(x, this.currentStage.hiddenRule);
            const got = evaluateRule(x, this.slottedGears);
            return exp !== null && got !== null && Math.abs(exp - got) < 1e-3;
          });
          if (!equivalent) {
            allMatched = false;
          }
        }
        this.isTesting = false;
        if (allMatched) {
          this.handleStageSuccess();
        } else {
          this.handleStageMismatch();
        }
        this.callbacks?.onStateChanged();
      });
    }
    handleStageMismatch() {
      playSmoke();
      this.setStatusMessage(
        "Puff! Not quite \u2014 check the red outputs in the ledger and try adjusting your gears.",
        "warn"
      );
      const baseX = this.duplicateMill.x;
      this.tweens.add({
        targets: this.duplicateMill,
        x: { from: baseX - 5, to: baseX + 5 },
        duration: 65,
        yoyo: true,
        repeat: 2,
        onComplete: () => this.duplicateMill.setX(baseX)
      });
      for (let i = 0; i < 8; i++) {
        this.time.delayedCall(i * 55, () => {
          const puff = this.add.circle(
            this.dupChimneyPos.x + import_phaser.default.Math.Between(-10, 10),
            this.dupChimneyPos.y,
            import_phaser.default.Math.Between(10, 18),
            16183524,
            0.85
          ).setDepth(25);
          this.tweens.add({
            targets: puff,
            x: puff.x + import_phaser.default.Math.Between(-26, 26),
            y: puff.y - import_phaser.default.Math.Between(55, 100),
            scaleX: 2.1,
            scaleY: 2.1,
            alpha: 0,
            duration: 680,
            ease: "Sine.easeOut",
            onComplete: () => puff.destroy()
          });
        });
      }
    }
    handleStageSuccess() {
      this.gateOpen = true;
      playGateOpen();
      this.millGate.setFrame(1);
      this.wheelSpinBoost = 3.5;
      const alreadyCleared = this.saveData.completedStages.includes(this.stageIndex);
      const bonus = !alreadyCleared && this.attemptsThisStage === 1 && !this.hintUsedThisStage ? 5 : 0;
      const grainEarned = alreadyCleared ? 5 : this.currentStage.grainReward + bonus;
      this.saveData.goldenGrain += grainEarned;
      if (!alreadyCleared) {
        this.saveData.completedStages.push(this.stageIndex);
      }
      if (this.stageIndex + 1 > this.saveData.unlockedStageIndex && this.stageIndex + 1 < STAGES.length) {
        this.saveData.unlockedStageIndex = this.stageIndex + 1;
      }
      this.grainBadgeText.setText(`${this.saveData.goldenGrain}`);
      this.setStatusMessage(
        `Mill Gate Unlocked! Rule: ${formatRuleSteps(this.currentStage.hiddenRule)} (+${grainEarned} Grain)`,
        "success"
      );
      this.tweens.add({
        targets: this.apprentice,
        y: this.apprenticeBaseY - 22,
        duration: 200,
        yoyo: true,
        repeat: 2,
        ease: "Sine.easeOut"
      });
      for (let i = 0; i < 18; i++) {
        const spark = this.add.circle(
          this.millGate.x + import_phaser.default.Math.Between(-50, 50),
          this.millGate.y - import_phaser.default.Math.Between(20, 100),
          import_phaser.default.Math.Between(3, 7),
          i % 2 === 0 ? 16770168 : 16775382,
          1
        ).setDepth(26);
        this.tweens.add({
          targets: spark,
          x: spark.x + import_phaser.default.Math.Between(-70, 70),
          y: spark.y - import_phaser.default.Math.Between(40, 110),
          alpha: 0,
          scale: 0.2,
          duration: 850,
          ease: "Cubic.easeOut",
          onComplete: () => spark.destroy()
        });
      }
      const isFinal = this.stageIndex >= STAGES.length - 1;
      this.time.delayedCall(900, () => {
        this.callbacks?.onStageCleared(this.currentStage, grainEarned, isFinal);
      });
    }
    useHint() {
      if (this.isTesting || this.gateOpen) return;
      playClick();
      this.hintUsedThisStage = true;
      const rule = this.currentStage.hiddenRule;
      let revealIdx = 0;
      for (let i = 0; i < rule.length; i++) {
        const g = this.slottedGears[i];
        if (!g || g.op !== rule[i].op || g.value !== rule[i].value) {
          revealIdx = i;
          break;
        }
      }
      const targetStep = rule[revealIdx];
      const gear = this.currentStage.gearTray.find(
        (g) => g.op === targetStep.op && g.value === targetStep.value
      );
      if (gear) {
        this.assignGearToSlot(gear, revealIdx);
        this.setStatusMessage(
          `Hint Glass: Step ${revealIdx + 1} uses the (${gear.label}) gear!`,
          "neutral"
        );
      }
    }
    pulseAcornTray() {
      for (const b of this.acornButtons) {
        this.tweens.add({
          targets: b.container,
          scaleX: 1.12,
          scaleY: 1.12,
          yoyo: true,
          duration: 130
        });
      }
    }
    pulseEmptySlots() {
      for (const s of this.gearSlots) {
        if (!this.slottedGears[s.index]) {
          this.tweens.add({
            targets: s.container,
            scaleX: 1.14,
            scaleY: 1.14,
            yoyo: true,
            duration: 140
          });
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsedTime += dt;
      this.wheelSpinBoost = Math.max(0, this.wheelSpinBoost - dt * 1.4);
      const wheelSpeed = 24 + this.wheelSpinBoost * 55;
      if (this.waterwheel) {
        this.waterwheel.angle += wheelSpeed * dt;
      }
      if (this.apprentice && !this.gateOpen) {
        const baseScale = this.apprentice.getData("baseScale") || 0.5;
        this.apprentice.setScale(baseScale, baseScale * (1 + Math.sin(this.elapsedTime * 2.4) * 0.014));
      }
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.gfx.x += m.vx * dt;
        m.gfx.y += (m.vy + Math.sin(this.elapsedTime * 1.5 + m.phase) * 5) * dt;
        if (m.gfx.x > w + 10) m.gfx.x = -10;
        if (m.gfx.y < -10) m.gfx.y = h + 10;
        if (m.gfx.y > h + 10) m.gfx.y = -10;
      }
    }
    layoutScene(w, h) {
      if (!this.bgImage || w <= 0 || h <= 0) return;
      const compact = h < 480 || w < 880;
      const topBarH = compact ? 44 : 54;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.topBarBg.clear();
      this.topBarBg.fillStyle(3087117, 0.88);
      this.topBarBg.fillRect(0, 0, w, topBarH);
      this.topBarBg.lineStyle(2, 13146955, 0.9);
      this.topBarBg.lineBetween(0, topBarH, w, topBarH);
      const barY = topBarH * 0.5;
      const leftSafe = w < 600 ? 12 : 18;
      const btnScale = compact ? 0.85 : 1;
      this.prevStageBtn.setPosition(leftSafe + 18 * btnScale, barY).setScale(btnScale);
      this.nextStageBtn.setPosition(leftSafe + 58 * btnScale, barY).setScale(btnScale);
      this.stageTitleText.setPosition(leftSafe + 86 * btnScale, barY).setFontSize(compact ? "15px" : "20px");
      let cursorX = w - 14;
      this.muteBtn.setScale(btnScale);
      cursorX -= 37 * btnScale;
      this.muteBtn.setPosition(cursorX, barY);
      cursorX -= 44 * btnScale;
      if (this.hintBtn.visible) {
        this.hintBtn.setScale(btnScale);
        cursorX -= 36 * btnScale;
        this.hintBtn.setPosition(cursorX, barY);
        cursorX -= 44 * btnScale;
      }
      this.workshopBtn.setScale(btnScale);
      cursorX -= 51 * btnScale;
      this.workshopBtn.setPosition(cursorX, barY);
      cursorX -= 62 * btnScale;
      this.grainBadgeText.setFontSize(compact ? "16px" : "20px");
      const grainTextW = Math.max(26, this.grainBadgeText.width);
      cursorX -= grainTextW;
      this.grainBadgeText.setPosition(cursorX, barY);
      this.grainBadgeIcon.setPosition(cursorX - 18 * btnScale, barY).setScale(compact ? 0.11 : 0.14);
      const bannerY = topBarH + (compact ? 20 : 26);
      this.statusBanner.setPosition(w * 0.5, bannerY);
      this.statusBanner.setScale(compact ? 0.86 : 1);
      const trayH = compact ? 68 : 88;
      const groundY = h - trayH - (compact ? 14 : 22);
      const usableH = Math.max(160, groundY - (bannerY + 22));
      const leftX = w * 0.22;
      const centerX = w * 0.5;
      const rightX = w * 0.78;
      const millTargetH = Math.min(usableH * 0.86, w * 0.24, 340);
      const millScale = millTargetH / 415;
      this.mysteryMill.setPosition(leftX, groundY).setScale(millScale);
      this.mysteryPlaque.setPosition(leftX, groundY - millTargetH - (compact ? 8 : 14)).setScale(compact ? 0.78 : 0.92);
      const wheelScale = millTargetH * 0.68 / 265;
      this.waterwheel.setPosition(leftX - millTargetH * 0.34, groundY - millTargetH * 0.34).setScale(wheelScale);
      const appScale = millTargetH * 0.68 / 360;
      this.apprenticeBaseY = groundY + 4;
      this.apprentice.setPosition(Math.max(44, leftX - millTargetH * 0.56), this.apprenticeBaseY).setScale(appScale).setData("baseScale", appScale);
      this.mysteryHopperPos = {
        x: leftX,
        y: groundY - millTargetH * 0.86
      };
      this.mysteryChutePos = {
        x: leftX + millTargetH * 0.32,
        y: groundY - millTargetH * 0.35
      };
      const dupScale = millTargetH / 385;
      this.duplicateMill.setPosition(rightX, groundY).setScale(dupScale);
      this.duplicatePlaque.setPosition(rightX, groundY - millTargetH - (compact ? 8 : 14)).setScale(compact ? 0.78 : 0.92);
      this.dupHopperPos = {
        x: rightX,
        y: groundY - millTargetH * 0.86
      };
      this.dupChimneyPos = {
        x: rightX + millTargetH * 0.22,
        y: groundY - millTargetH * 0.96
      };
      const cavityCenterX = rightX - 26.5 * dupScale;
      const cavityCenterY = groundY - millTargetH * 0.49;
      const slotRadius = Math.max(23, Math.min(35, millTargetH * 0.135));
      const gearSpriteScale = slotRadius * 2.12 / 247;
      if (this.gearSlots.length === 1) {
        const s = this.gearSlots[0];
        s.worldX = cavityCenterX;
        s.worldY = cavityCenterY;
        s.radius = slotRadius;
        s.container.setPosition(s.worldX, s.worldY);
        s.gearSprite.setScale(gearSpriteScale);
        s.gearLabel.setFontSize(compact ? "15px" : "20px");
        this.slotArrowText.setVisible(false);
      } else if (this.gearSlots.length === 2) {
        const offset = slotRadius * 1.12;
        this.gearSlots.forEach((s, idx) => {
          s.worldX = cavityCenterX + (idx === 0 ? -offset : offset);
          s.worldY = cavityCenterY;
          s.radius = slotRadius * 0.88;
          s.container.setPosition(s.worldX, s.worldY);
          s.gearSprite.setScale(gearSpriteScale * 0.88);
          s.gearLabel.setFontSize(compact ? "14px" : "18px");
        });
        this.slotArrowText.setPosition(cavityCenterX, cavityCenterY - slotRadius * 1.15).setVisible(true);
      }
      this.syncGearSlotVisuals();
      const gateScale = Math.min(usableH * 0.42 / 241, w * 0.22 / 280);
      const gateBottomY = bannerY + 26 + gateScale * 241;
      this.millGate.setPosition(centerX, gateBottomY).setScale(gateScale);
      const ledgerW = Math.max(185, Math.min(256, w * 0.24));
      const ledgerTop = gateBottomY + 6;
      const ledgerH = Math.max(145, Math.min(238, groundY - ledgerTop + 12));
      const ledgerY = ledgerTop + ledgerH * 0.5;
      this.ledgerCenterPos = { x: centerX, y: ledgerY };
      this.ledgerContainer.setPosition(centerX, ledgerY);
      this.ledgerContainer.setData("boardW", ledgerW);
      this.ledgerContainer.setData("boardH", ledgerH);
      this.ledgerBg.clear();
      this.ledgerBg.fillStyle(16181448, 0.96);
      this.ledgerBg.fillRoundedRect(-ledgerW / 2, -ledgerH / 2, ledgerW, ledgerH, 12);
      this.ledgerBg.lineStyle(4, 7029538, 1);
      this.ledgerBg.strokeRoundedRect(-ledgerW / 2, -ledgerH / 2, ledgerW, ledgerH, 12);
      this.ledgerBg.lineStyle(2, 13146955, 0.9);
      this.ledgerBg.strokeRoundedRect(-ledgerW / 2 + 5, -ledgerH / 2 + 5, ledgerW - 10, ledgerH - 10, 8);
      this.ledgerHeaderText.setPosition(0, -ledgerH / 2 + 20).setFontSize(compact ? "15px" : "18px");
      this.ledgerCountText.setPosition(0, -ledgerH / 2 + 39).setFontSize(compact ? "11px" : "13px");
      this.renderLedgerRows();
      const trayY = h - trayH * 0.5 - 4;
      const trayBoxH = compact ? 54 : 70;
      const acornCount = this.acornButtons.length;
      const acornSpan = Math.min(w * 0.36, acornCount * (compact ? 48 : 64));
      const acornStartX = leftX - acornSpan * 0.5 + acornSpan / (acornCount * 2);
      const acornScale = compact ? 0.19 : 0.25;
      this.acornTrayBg.clear();
      this.acornTrayBg.fillStyle(3021324, 0.82);
      this.acornTrayBg.fillRoundedRect(leftX - acornSpan * 0.5 - 12, trayY - trayBoxH / 2, acornSpan + 24, trayBoxH, 14);
      this.acornTrayBg.lineStyle(2, 13146955, 0.85);
      this.acornTrayBg.strokeRoundedRect(leftX - acornSpan * 0.5 - 12, trayY - trayBoxH / 2, acornSpan + 24, trayBoxH, 14);
      this.acornButtons.forEach((b, i) => {
        const bx = acornStartX + i * (acornSpan / acornCount);
        b.container.setPosition(bx, trayY);
        b.sprite.setScale(acornScale);
        b.label.setFontSize(compact ? "18px" : "23px");
        b.label.setY(compact ? 5 : 7);
      });
      const gearCount = this.gearTrayButtons.length;
      const gearSpan = Math.min(w * 0.36, gearCount * (compact ? 50 : 66));
      const gearStartX = rightX - gearSpan * 0.5 + gearSpan / (gearCount * 2);
      const gearTrayScale = compact ? 0.2 : 0.26;
      this.gearTrayBg.clear();
      this.gearTrayBg.fillStyle(3021324, 0.82);
      this.gearTrayBg.fillRoundedRect(rightX - gearSpan * 0.5 - 12, trayY - trayBoxH / 2, gearSpan + 24, trayBoxH, 14);
      this.gearTrayBg.lineStyle(2, 13146955, 0.85);
      this.gearTrayBg.strokeRoundedRect(rightX - gearSpan * 0.5 - 12, trayY - trayBoxH / 2, gearSpan + 24, trayBoxH, 14);
      this.gearTrayButtons.forEach((b, i) => {
        const gx = gearStartX + i * (gearSpan / gearCount);
        b.homeX = gx;
        b.homeY = trayY;
        b.container.setPosition(gx, trayY);
        b.sprite.setScale(gearTrayScale);
        b.label.setFontSize(compact ? "14px" : "18px");
      });
      this.testBtn.setPosition(centerX, trayY).setScale(compact ? 0.84 : 1);
      this.dropThreeBtn.setPosition(leftX, groundY + (compact ? 6 : 10)).setScale(compact ? 0.78 : 0.9);
    }
  };

  // src/storage.ts
  var SAVE_KEY = "arithmetic_mill_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentStageIndex: 0,
    unlockedStageIndex: 0,
    goldenGrain: 0,
    completedStages: [],
    upgrades: [],
    muted: false
  };
  var VALID_UPGRADES = /* @__PURE__ */ new Set(["polished_cogs", "auto_feeder", "hint_glass"]);
  async function loadMillSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedStages: [], upgrades: [] };
    }
    const maxStage = STAGES.length - 1;
    const currentStageIndex = Number.isFinite(raw.currentStageIndex) ? Math.max(0, Math.min(maxStage, Math.floor(raw.currentStageIndex))) : 0;
    const unlockedStageIndex = Number.isFinite(raw.unlockedStageIndex) ? Math.max(currentStageIndex, Math.min(maxStage, Math.floor(raw.unlockedStageIndex))) : currentStageIndex;
    const goldenGrain = Number.isFinite(raw.goldenGrain) ? Math.max(0, Math.floor(raw.goldenGrain)) : 0;
    const completedStages = Array.isArray(raw.completedStages) ? raw.completedStages.filter((n) => Number.isFinite(n) && n >= 0 && n <= maxStage) : [];
    const upgrades = Array.isArray(raw.upgrades) ? raw.upgrades.filter((u) => typeof u === "string" && VALID_UPGRADES.has(u)) : [];
    return {
      schemaVersion: 1,
      currentStageIndex,
      unlockedStageIndex,
      goldenGrain,
      completedStages: Array.from(new Set(completedStages)),
      upgrades: Array.from(new Set(upgrades)),
      muted: Boolean(raw.muted)
    };
  }
  async function saveMillSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function startAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const saveData = await loadMillSave();
    await initAudio();
    setMuted(saveData.muted);
    let currentScreen = "title";
    const scene = new MillScene();
    const titleOverlay = document.getElementById("title-overlay");
    const btnStart = document.getElementById("btn-start");
    const workshopModal = document.getElementById("workshop-modal");
    const workshopGrainBadge = document.getElementById("workshop-grain-badge");
    const workshopList = document.getElementById("workshop-list");
    const btnCloseWorkshop = document.getElementById("btn-close-workshop");
    const stageModal = document.getElementById("stage-modal");
    const stageModalBadge = document.getElementById("stage-modal-badge");
    const stageModalTitle = document.getElementById("stage-modal-title");
    const stageModalDesc = document.getElementById("stage-modal-desc");
    const stageModalRule = document.getElementById("stage-modal-rule");
    const btnStageNext = document.getElementById("btn-stage-next");
    const btnStageWorkshop = document.getElementById("btn-stage-workshop");
    const persist = () => {
      saveMillSave(saveData).catch(() => {
      });
    };
    const renderWorkshop = () => {
      workshopGrainBadge.textContent = `Golden Grain: ${saveData.goldenGrain}`;
      workshopList.innerHTML = "";
      for (const upg of UPGRADES) {
        const owned = saveData.upgrades.includes(upg.id);
        const canAfford = saveData.goldenGrain >= upg.cost;
        const row = document.createElement("div");
        row.className = "upgrade-row";
        const info = document.createElement("div");
        info.className = "upgrade-info";
        info.innerHTML = `<div class="upgrade-name">${upg.name}</div><div class="upgrade-desc">${upg.description}</div>`;
        const actionBtn = document.createElement("button");
        actionBtn.type = "button";
        actionBtn.className = owned ? "btn-wood" : "btn-brass";
        actionBtn.style.minWidth = "112px";
        actionBtn.style.padding = "7px 12px";
        actionBtn.style.fontSize = "14px";
        actionBtn.style.minHeight = "40px";
        actionBtn.textContent = owned ? "Owned \u2713" : `${upg.cost} Grain`;
        actionBtn.disabled = owned || !canAfford;
        actionBtn.addEventListener("click", () => {
          if (owned || saveData.goldenGrain < upg.cost) return;
          playClick();
          saveData.goldenGrain -= upg.cost;
          saveData.upgrades.push(upg.id);
          persist();
          scene.refreshUpgradesUI();
          renderWorkshop();
        });
        row.appendChild(info);
        row.appendChild(actionBtn);
        workshopList.appendChild(row);
      }
    };
    const openWorkshop = () => {
      renderWorkshop();
      workshopModal.classList.remove("hidden");
    };
    const closeWorkshop = () => {
      playClick();
      workshopModal.classList.add("hidden");
    };
    const showStageCleared = (stage, grainEarned, isFinal) => {
      currentScreen = isFinal ? "victory" : "stage_clear";
      stageModalBadge.textContent = isFinal ? "Grand Millwright!" : `Stage ${stage.id} Cleared!`;
      stageModalTitle.textContent = isFinal ? "All Mill Gates Unlocked!" : `${stage.name} Complete`;
      stageModalDesc.textContent = isFinal ? `You reverse-engineered every woodland mill rule and earned +${grainEarned} Golden Grain!` : `Your Duplicate Mill matched every acorn identically! Earned +${grainEarned} Golden Grain.`;
      stageModalRule.textContent = `Hidden Rule: ${formatRuleSteps(stage.hiddenRule)}`;
      btnStageNext.textContent = isFinal ? "Replay from Stage 1" : "Next Mill Stage";
      stageModal.classList.remove("hidden");
      persist();
    };
    scene.configure(saveData, {
      onReady: () => {
        btnStart.disabled = false;
        btnStart.textContent = "Enter the Mill";
      },
      onStateChanged: () => {
        persist();
      },
      onOpenWorkshop: openWorkshop,
      onStageCleared: showStageCleared
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#23180f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      game.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    });
    const startGame = () => {
      if (btnStart.disabled) return;
      unlockAndStartBgm();
      playClick();
      titleOverlay.classList.add("hidden");
      currentScreen = "playing";
    };
    btnStart.addEventListener("click", (e) => {
      e.stopPropagation();
      startGame();
    });
    titleOverlay.addEventListener("pointerdown", () => {
      if (!btnStart.disabled) {
        startGame();
      }
    });
    btnCloseWorkshop.addEventListener("click", closeWorkshop);
    btnStageWorkshop.addEventListener("click", () => {
      playClick();
      openWorkshop();
    });
    btnStageNext.addEventListener("click", () => {
      playClick();
      stageModal.classList.add("hidden");
      currentScreen = "playing";
      if (scene.stageIndex >= STAGES.length - 1) {
        scene.loadStage(0, true);
      } else {
        scene.loadStage(scene.stageIndex + 1, true);
      }
    });
    startAutoSave(() => ({ ...saveData }));
    window.game = {
      get state() {
        return {
          screen: currentScreen,
          score: saveData.goldenGrain,
          goldenGrain: saveData.goldenGrain,
          stageIndex: scene.stageIndex,
          stageName: scene.currentStage.name,
          ledgerCount: scene.ledger.length,
          slottedGears: scene.slottedGears.map((g) => g?.id ?? null),
          gateOpen: scene.gateOpen,
          lives: 3,
          player: scene.getApprenticePosition()
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          game.loop.step(performance.now() + (i + 1) * (1e3 / 60));
        }
      },
      pause() {
        game.scene.pause("MillScene");
      },
      resume() {
        game.scene.resume("MillScene");
      },
      dropAcorn(value) {
        scene.dropAcorn(value);
      },
      selectGear(gearId, slotIndex) {
        scene.selectGear(gearId, slotIndex);
      },
      testMill() {
        scene.testMill();
      },
      nextStage() {
        if (scene.stageIndex < STAGES.length - 1) {
          scene.loadStage(scene.stageIndex + 1, true);
        }
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVNtRnlqeS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWlsbFNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc3RvcmFnZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNaWxsU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NaWxsU2NlbmUnO1xuaW1wb3J0IHsgU1RBR0VTLCBVUEdSQURFUywgZm9ybWF0UnVsZVN0ZXBzIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgaW5pdEF1ZGlvLCBwbGF5Q2xpY2ssIHNldE11dGVkLCB1bmxvY2tBbmRTdGFydEJnbSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZE1pbGxTYXZlLCBzYXZlTWlsbFNhdmUsIHN0YXJ0QXV0b1NhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBTYXZlRGF0YSwgU3RhZ2VDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBzYXZlRGF0YTogU2F2ZURhdGEgPSBhd2FpdCBsb2FkTWlsbFNhdmUoKTtcbiAgYXdhaXQgaW5pdEF1ZGlvKCk7XG4gIHNldE11dGVkKHNhdmVEYXRhLm11dGVkKTtcblxuICBsZXQgY3VycmVudFNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIGNvbnN0IHNjZW5lID0gbmV3IE1pbGxTY2VuZSgpO1xuXG4gIC8vIERPTSBvdmVybGF5IHJlZmVyZW5jZXNcbiAgY29uc3QgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIGNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCB3b3Jrc2hvcE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmtzaG9wLW1vZGFsJykhO1xuICBjb25zdCB3b3Jrc2hvcEdyYWluQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3Nob3AtZ3JhaW4tYmFkZ2UnKSE7XG4gIGNvbnN0IHdvcmtzaG9wTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3Jrc2hvcC1saXN0JykhO1xuICBjb25zdCBidG5DbG9zZVdvcmtzaG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS13b3Jrc2hvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBzdGFnZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLW1vZGFsJykhO1xuICBjb25zdCBzdGFnZU1vZGFsQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtbW9kYWwtYmFkZ2UnKSE7XG4gIGNvbnN0IHN0YWdlTW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS1tb2RhbC10aXRsZScpITtcbiAgY29uc3Qgc3RhZ2VNb2RhbERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtbW9kYWwtZGVzYycpITtcbiAgY29uc3Qgc3RhZ2VNb2RhbFJ1bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtbW9kYWwtcnVsZScpITtcbiAgY29uc3QgYnRuU3RhZ2VOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFnZS1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0blN0YWdlV29ya3Nob3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YWdlLXdvcmtzaG9wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3QgcGVyc2lzdCA9ICgpID0+IHtcbiAgICBzYXZlTWlsbFNhdmUoc2F2ZURhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgfTtcblxuICBjb25zdCByZW5kZXJXb3Jrc2hvcCA9ICgpID0+IHtcbiAgICB3b3Jrc2hvcEdyYWluQmFkZ2UudGV4dENvbnRlbnQgPSBgR29sZGVuIEdyYWluOiAke3NhdmVEYXRhLmdvbGRlbkdyYWlufWA7XG4gICAgd29ya3Nob3BMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgdXBnIG9mIFVQR1JBREVTKSB7XG4gICAgICBjb25zdCBvd25lZCA9IHNhdmVEYXRhLnVwZ3JhZGVzLmluY2x1ZGVzKHVwZy5pZCk7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBzYXZlRGF0YS5nb2xkZW5HcmFpbiA+PSB1cGcuY29zdDtcblxuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtcm93JztcblxuICAgICAgY29uc3QgaW5mbyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaW5mby5jbGFzc05hbWUgPSAndXBncmFkZS1pbmZvJztcbiAgICAgIGluZm8uaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJ1cGdyYWRlLW5hbWVcIj4ke3VwZy5uYW1lfTwvZGl2PjxkaXYgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj4ke3VwZy5kZXNjcmlwdGlvbn08L2Rpdj5gO1xuXG4gICAgICBjb25zdCBhY3Rpb25CdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGFjdGlvbkJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBhY3Rpb25CdG4uY2xhc3NOYW1lID0gb3duZWQgPyAnYnRuLXdvb2QnIDogJ2J0bi1icmFzcyc7XG4gICAgICBhY3Rpb25CdG4uc3R5bGUubWluV2lkdGggPSAnMTEycHgnO1xuICAgICAgYWN0aW9uQnRuLnN0eWxlLnBhZGRpbmcgPSAnN3B4IDEycHgnO1xuICAgICAgYWN0aW9uQnRuLnN0eWxlLmZvbnRTaXplID0gJzE0cHgnO1xuICAgICAgYWN0aW9uQnRuLnN0eWxlLm1pbkhlaWdodCA9ICc0MHB4JztcbiAgICAgIGFjdGlvbkJ0bi50ZXh0Q29udGVudCA9IG93bmVkID8gJ093bmVkIFx1MjcxMycgOiBgJHt1cGcuY29zdH0gR3JhaW5gO1xuICAgICAgYWN0aW9uQnRuLmRpc2FibGVkID0gb3duZWQgfHwgIWNhbkFmZm9yZDtcblxuICAgICAgYWN0aW9uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAob3duZWQgfHwgc2F2ZURhdGEuZ29sZGVuR3JhaW4gPCB1cGcuY29zdCkgcmV0dXJuO1xuICAgICAgICBwbGF5Q2xpY2soKTtcbiAgICAgICAgc2F2ZURhdGEuZ29sZGVuR3JhaW4gLT0gdXBnLmNvc3Q7XG4gICAgICAgIHNhdmVEYXRhLnVwZ3JhZGVzLnB1c2godXBnLmlkKTtcbiAgICAgICAgcGVyc2lzdCgpO1xuICAgICAgICBzY2VuZS5yZWZyZXNoVXBncmFkZXNVSSgpO1xuICAgICAgICByZW5kZXJXb3Jrc2hvcCgpO1xuICAgICAgfSk7XG5cbiAgICAgIHJvdy5hcHBlbmRDaGlsZChpbmZvKTtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZChhY3Rpb25CdG4pO1xuICAgICAgd29ya3Nob3BMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IG9wZW5Xb3Jrc2hvcCA9ICgpID0+IHtcbiAgICByZW5kZXJXb3Jrc2hvcCgpO1xuICAgIHdvcmtzaG9wTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH07XG5cbiAgY29uc3QgY2xvc2VXb3Jrc2hvcCA9ICgpID0+IHtcbiAgICBwbGF5Q2xpY2soKTtcbiAgICB3b3Jrc2hvcE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9O1xuXG4gIGNvbnN0IHNob3dTdGFnZUNsZWFyZWQgPSAoc3RhZ2U6IFN0YWdlQ29uZmlnLCBncmFpbkVhcm5lZDogbnVtYmVyLCBpc0ZpbmFsOiBib29sZWFuKSA9PiB7XG4gICAgY3VycmVudFNjcmVlbiA9IGlzRmluYWwgPyAndmljdG9yeScgOiAnc3RhZ2VfY2xlYXInO1xuICAgIHN0YWdlTW9kYWxCYWRnZS50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnR3JhbmQgTWlsbHdyaWdodCEnIDogYFN0YWdlICR7c3RhZ2UuaWR9IENsZWFyZWQhYDtcbiAgICBzdGFnZU1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBpc0ZpbmFsID8gJ0FsbCBNaWxsIEdhdGVzIFVubG9ja2VkIScgOiBgJHtzdGFnZS5uYW1lfSBDb21wbGV0ZWA7XG4gICAgc3RhZ2VNb2RhbERlc2MudGV4dENvbnRlbnQgPSBpc0ZpbmFsXG4gICAgICA/IGBZb3UgcmV2ZXJzZS1lbmdpbmVlcmVkIGV2ZXJ5IHdvb2RsYW5kIG1pbGwgcnVsZSBhbmQgZWFybmVkICske2dyYWluRWFybmVkfSBHb2xkZW4gR3JhaW4hYFxuICAgICAgOiBgWW91ciBEdXBsaWNhdGUgTWlsbCBtYXRjaGVkIGV2ZXJ5IGFjb3JuIGlkZW50aWNhbGx5ISBFYXJuZWQgKyR7Z3JhaW5FYXJuZWR9IEdvbGRlbiBHcmFpbi5gO1xuICAgIHN0YWdlTW9kYWxSdWxlLnRleHRDb250ZW50ID0gYEhpZGRlbiBSdWxlOiAke2Zvcm1hdFJ1bGVTdGVwcyhzdGFnZS5oaWRkZW5SdWxlKX1gO1xuICAgIGJ0blN0YWdlTmV4dC50ZXh0Q29udGVudCA9IGlzRmluYWwgPyAnUmVwbGF5IGZyb20gU3RhZ2UgMScgOiAnTmV4dCBNaWxsIFN0YWdlJztcbiAgICBzdGFnZU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHBlcnNpc3QoKTtcbiAgfTtcblxuICBzY2VuZS5jb25maWd1cmUoc2F2ZURhdGEsIHtcbiAgICBvblJlYWR5OiAoKSA9PiB7XG4gICAgICBidG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnRW50ZXIgdGhlIE1pbGwnO1xuICAgIH0sXG4gICAgb25TdGF0ZUNoYW5nZWQ6ICgpID0+IHtcbiAgICAgIHBlcnNpc3QoKTtcbiAgICB9LFxuICAgIG9uT3BlbldvcmtzaG9wOiBvcGVuV29ya3Nob3AsXG4gICAgb25TdGFnZUNsZWFyZWQ6IHNob3dTdGFnZUNsZWFyZWQsXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzIzMTgwZicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gV2ViR0wgY29udGV4dCBsb3N0IGdyYWNlZnVsIGd1YXJkXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfSk7XG5cbiAgLy8gU3RhcnQgYnV0dG9uIGRpc21pc3NlcyB0aXRsZSBzY3JlZW4gaW1tZWRpYXRlbHkgb24gZmlyc3QgaW5wdXRcbiAgY29uc3Qgc3RhcnRHYW1lID0gKCkgPT4ge1xuICAgIGlmIChidG5TdGFydC5kaXNhYmxlZCkgcmV0dXJuO1xuICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgcGxheUNsaWNrKCk7XG4gICAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGN1cnJlbnRTY3JlZW4gPSAncGxheWluZyc7XG4gIH07XG5cbiAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgc3RhcnRHYW1lKCk7XG4gIH0pO1xuICB0aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgaWYgKCFidG5TdGFydC5kaXNhYmxlZCkge1xuICAgICAgc3RhcnRHYW1lKCk7XG4gICAgfVxuICB9KTtcblxuICBidG5DbG9zZVdvcmtzaG9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VXb3Jrc2hvcCk7XG5cbiAgYnRuU3RhZ2VXb3Jrc2hvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBwbGF5Q2xpY2soKTtcbiAgICBvcGVuV29ya3Nob3AoKTtcbiAgfSk7XG5cbiAgYnRuU3RhZ2VOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHBsYXlDbGljaygpO1xuICAgIHN0YWdlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgY3VycmVudFNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBpZiAoc2NlbmUuc3RhZ2VJbmRleCA+PSBTVEFHRVMubGVuZ3RoIC0gMSkge1xuICAgICAgc2NlbmUubG9hZFN0YWdlKDAsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzY2VuZS5sb2FkU3RhZ2Uoc2NlbmUuc3RhZ2VJbmRleCArIDEsIHRydWUpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUGVyaW9kaWMgKyB0YWItY2xvc2UgYXV0b3NhdmVcbiAgc3RhcnRBdXRvU2F2ZSgoKSA9PiAoeyAuLi5zYXZlRGF0YSB9KSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyB0ZXN0aW5nICYgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IGN1cnJlbnRTY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzYXZlRGF0YS5nb2xkZW5HcmFpbixcbiAgICAgICAgZ29sZGVuR3JhaW46IHNhdmVEYXRhLmdvbGRlbkdyYWluLFxuICAgICAgICBzdGFnZUluZGV4OiBzY2VuZS5zdGFnZUluZGV4LFxuICAgICAgICBzdGFnZU5hbWU6IHNjZW5lLmN1cnJlbnRTdGFnZS5uYW1lLFxuICAgICAgICBsZWRnZXJDb3VudDogc2NlbmUubGVkZ2VyLmxlbmd0aCxcbiAgICAgICAgc2xvdHRlZEdlYXJzOiBzY2VuZS5zbG90dGVkR2VhcnMubWFwKChnKSA9PiBnPy5pZCA/PyBudWxsKSxcbiAgICAgICAgZ2F0ZU9wZW46IHNjZW5lLmdhdGVPcGVuLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgcGxheWVyOiBzY2VuZS5nZXRBcHByZW50aWNlUG9zaXRpb24oKSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZ2FtZS5sb29wLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyAoaSArIDEpICogKDEwMDAgLyA2MCkpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdNaWxsU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdNaWxsU2NlbmUnKTtcbiAgICB9LFxuICAgIGRyb3BBY29ybih2YWx1ZTogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5kcm9wQWNvcm4odmFsdWUpO1xuICAgIH0sXG4gICAgc2VsZWN0R2VhcihnZWFySWQ6IHN0cmluZywgc2xvdEluZGV4PzogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zZWxlY3RHZWFyKGdlYXJJZCwgc2xvdEluZGV4KTtcbiAgICB9LFxuICAgIHRlc3RNaWxsKCkge1xuICAgICAgc2NlbmUudGVzdE1pbGwoKTtcbiAgICB9LFxuICAgIG5leHRTdGFnZSgpIHtcbiAgICAgIGlmIChzY2VuZS5zdGFnZUluZGV4IDwgU1RBR0VTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgc2NlbmUubG9hZFN0YWdlKHNjZW5lLnN0YWdlSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9LFxuICB9O1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU1RBR0VTLCBldmFsdWF0ZVJ1bGUsIGZvcm1hdFJ1bGVTdGVwcyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7IEdlYXJPcCwgTGVkZ2VyRW50cnksIFNhdmVEYXRhLCBTdGFnZUNvbmZpZywgVXBncmFkZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgcGxheUNsaWNrLFxuICBwbGF5RHJvcCxcbiAgcGxheUdhdGVPcGVuLFxuICBwbGF5R2VhclNuYXAsXG4gIHBsYXlHZWFyVGljayxcbiAgcGxheVNtb2tlLFxuICBwbGF5U3RhbXAsXG4gIHRvZ2dsZU11dGUsXG4gIGlzTXV0ZWQsXG4gIHVubG9ja0FuZFN0YXJ0QmdtLFxufSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWlsbFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25TdGF0ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG4gIG9uT3BlbldvcmtzaG9wOiAoKSA9PiB2b2lkO1xuICBvblN0YWdlQ2xlYXJlZDogKHN0YWdlOiBTdGFnZUNvbmZpZywgZ3JhaW5FYXJuZWQ6IG51bWJlciwgaXNGaW5hbDogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEFjb3JuQnV0dG9uIHtcbiAgdmFsdWU6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0ZXN0ZWRCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuaW50ZXJmYWNlIEdlYXJUcmF5QnV0dG9uIHtcbiAgZ2VhcjogR2Vhck9wO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBHZWFyU2xvdFZpZXcge1xuICBpbmRleDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgZ2VhclNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnZWFyTGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBlbXB0eUxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgd29ybGRYOiBudW1iZXI7XG4gIHdvcmxkWTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTWlsbFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBNaWxsU2NlbmVDYWxsYmFja3M7XG4gIHByaXZhdGUgc2F2ZURhdGEhOiBTYXZlRGF0YTtcblxuICBwdWJsaWMgc3RhZ2VJbmRleCA9IDA7XG4gIHB1YmxpYyBnYXRlT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgbGVkZ2VyOiBMZWRnZXJFbnRyeVtdID0gW107XG4gIHB1YmxpYyBzbG90dGVkR2VhcnM6IEFycmF5PEdlYXJPcCB8IG51bGw+ID0gW251bGxdO1xuICBwcml2YXRlIGlzVGVzdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGlzRHJvcHBpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoaW50VXNlZFRoaXNTdGFnZSA9IGZhbHNlO1xuICBwcml2YXRlIGF0dGVtcHRzVGhpc1N0YWdlID0gMDtcblxuICAvLyBXb3JsZCAmIGFuaW1hdGVkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd2F0ZXJ3aGVlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhcHByZW50aWNlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG15c3RlcnlNaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGR1cGxpY2F0ZU1pbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbWlsbEdhdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuXG4gIC8vIExheW91dCBjb250YWluZXJzICYgbGFiZWxzXG4gIHByaXZhdGUgdG9wQmFyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b3BCYXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFnZVRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByZXZTdGFnZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbmV4dFN0YWdlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBncmFpbkJhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdyYWluQmFkZ2VJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdvcmtzaG9wQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoaW50QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE1hY2hpbmUgcGxhcXVlcyAmIGJhbm5lcnNcbiAgcHJpdmF0ZSBteXN0ZXJ5UGxhcXVlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkdXBsaWNhdGVQbGFxdWUhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhdHVzQmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhdHVzQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIExlZGdlciBib2FyZFxuICBwcml2YXRlIGxlZGdlckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVkZ2VyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVkZ2VySGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlZGdlckNvdW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlZGdlclJvd3NDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEludGVyYWN0aXZlIHRyYXlzICYgc2xvdHNcbiAgcHJpdmF0ZSBhY29yblRyYXlCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZWFyVHJheUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFjb3JuQnV0dG9uczogQWNvcm5CdXR0b25bXSA9IFtdO1xuICBwcml2YXRlIGdlYXJUcmF5QnV0dG9uczogR2VhclRyYXlCdXR0b25bXSA9IFtdO1xuICBwcml2YXRlIGdlYXJTbG90czogR2VhclNsb3RWaWV3W10gPSBbXTtcbiAgcHJpdmF0ZSBzbG90QXJyb3dUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQWN0aW9uIGJ1dHRvbnNcbiAgcHJpdmF0ZSB0ZXN0QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0ZXN0QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGVzdEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkcm9wVGhyZWVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgd2hlZWxTcGluQm9vc3QgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSBteXN0ZXJ5SG9wcGVyUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgbXlzdGVyeUNodXRlUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgZHVwSG9wcGVyUG9zID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgZHVwQ2hpbW5leVBvcyA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGxlZGdlckNlbnRlclBvcyA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGFwcHJlbnRpY2VCYXNlWSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNaWxsU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZShzYXZlRGF0YTogU2F2ZURhdGEsIGNhbGxiYWNrczogTWlsbFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHNhdmVEYXRhO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBzYXZlRGF0YS5jdXJyZW50U3RhZ2VJbmRleCkpO1xuICB9XG5cbiAgcHVibGljIGdldCBjdXJyZW50U3RhZ2UoKTogU3RhZ2VDb25maWcge1xuICAgIHJldHVybiBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBcHByZW50aWNlUG9zaXRpb24oKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmFwcHJlbnRpY2U/LnggPz8gMCksXG4gICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuYXBwcmVudGljZT8ueSA/PyAwKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWxsX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9taWxsX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXBwcmVudGljZScsICdhc3NldHMvc3ByaXRlcy9hcHByZW50aWNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXJ3aGVlbCcsICdhc3NldHMvc3ByaXRlcy93YXRlcndoZWVsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbXlzdGVyeV9taWxsJywgJ2Fzc2V0cy9zcHJpdGVzL215c3RlcnlfbWlsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2R1cGxpY2F0ZV9taWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2R1cGxpY2F0ZV9taWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWNvcm5fdG9rZW4nLCAnYXNzZXRzL3Nwcml0ZXMvYWNvcm5fdG9rZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmaW5pc2hlZF90b2tlbicsICdhc3NldHMvc3ByaXRlcy9maW5pc2hlZF90b2tlbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyYXNzX2dlYXInLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfZ2Vhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dyYWluX2ljb24nLCAnYXNzZXRzL3Nwcml0ZXMvZ3JhaW5faWNvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ21pbGxfZ2F0ZScsICdhc3NldHMvc3ByaXRlcy9taWxsX2dhdGVfc3RhdGVzXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzXG4gICAgdGhpcy5pc1Rlc3RpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmlzRHJvcHBpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmdhdGVPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLmFjb3JuQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMuZ2VhclRyYXlCdXR0b25zID0gW107XG4gICAgdGhpcy5nZWFyU2xvdHMgPSBbXTtcblxuICAgIC8vIDEuIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWlsbF9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTdWJ0bGUgc3VubGl0IGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIwOyBpKyspIHtcbiAgICAgIGNvbnN0IGFyYyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCB0aGlzLnNjYWxlLndpZHRoKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHRoaXMuc2NhbGUuaGVpZ2h0KSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS44LCAzLjgpLFxuICAgICAgICAgIDB4ZmZmMWMxLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjI1LCAwLjU1KSxcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiBhcmMsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNiwgMTYpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC04LCA2KSxcbiAgICAgICAgcGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAyLiBNaWxsIEdhdGUgaW4gdGhlIHN1bmxpdCBjbGVhcmluZyBhcmNoICh1cHBlciBjZW50ZXIpXG4gICAgdGhpcy5taWxsR2F0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnbWlsbF9nYXRlJywgMCkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyAzLiBXYXRlcndoZWVsLCBBcHByZW50aWNlLCBNeXN0ZXJ5IE1pbGwsIER1cGxpY2F0ZSBNaWxsXG4gICAgdGhpcy53YXRlcndoZWVsID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dhdGVyd2hlZWwnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDUpO1xuICAgIHRoaXMubXlzdGVyeU1pbGwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbXlzdGVyeV9taWxsJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5hcHByZW50aWNlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FwcHJlbnRpY2UnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLmR1cGxpY2F0ZU1pbGwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZHVwbGljYXRlX21pbGwnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg3KTtcblxuICAgIC8vIE1hY2hpbmUgYnJhc3MgcGxhcXVlc1xuICAgIHRoaXMubXlzdGVyeVBsYXF1ZSA9IHRoaXMuY3JlYXRlUGxhcXVlKCdNWVNURVJZIE1JTEwnLCAweDRiMmIxMiwgMHhmOGRjOGQpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmR1cGxpY2F0ZVBsYXF1ZSA9IHRoaXMuY3JlYXRlUGxhcXVlKCdEVVBMSUNBVEUgTUlMTCcsIDB4M2IyYTE0LCAweGY4ZGM4ZCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gNC4gTGVkZ2VyIEJvYXJkXG4gICAgdGhpcy5jcmVhdGVMZWRnZXJCb2FyZCgpO1xuXG4gICAgLy8gNS4gU3RhdHVzIEJhbm5lclxuICAgIHRoaXMuY3JlYXRlU3RhdHVzQmFubmVyKCk7XG5cbiAgICAvLyA2LiBBY3Rpb24gQnV0dG9ucyAoVGVzdCBNaWxsICYgRHJvcCAzKSBhbmQgYm90dG9tIHRyYXkgc2hlbHZlc1xuICAgIHRoaXMuYWNvcm5UcmF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLmdlYXJUcmF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLmNyZWF0ZUFjdGlvbkJ1dHRvbnMoKTtcblxuICAgIC8vIDcuIFRvcCBIVUQgQmFyXG4gICAgdGhpcy5jcmVhdGVUb3BCYXIoKTtcblxuICAgIC8vIDguIEFycm93IGJldHdlZW4gMi1zdGVwIHNsb3RzXG4gICAgdGhpcy5zbG90QXJyb3dUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTIxOTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDgyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJjMTcwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoMS02IGRyb3AgYWNvcm5zLCBTcGFjZS9FbnRlciB0ZXN0cyBtaWxsKVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5pc092ZXJsYXlCbG9ja2luZygpKSByZXR1cm47XG4gICAgICBjb25zdCBpZHggPSBwYXJzZUludChldi5rZXksIDEwKSAtIDE7XG4gICAgICBpZiAoaWR4ID49IDAgJiYgaWR4IDwgdGhpcy5jdXJyZW50U3RhZ2UuYWNvcm5JbnB1dHMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuZHJvcEFjb3JuKHRoaXMuY3VycmVudFN0YWdlLmFjb3JuSW5wdXRzW2lkeF0pO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50ZXN0TWlsbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTG9hZCBjdXJyZW50IHN0YWdlICYgbGF5IG91dCBldmVyeXRoaW5nXG4gICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZUluZGV4LCBmYWxzZSk7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFudXBcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25SZWFkeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpc092ZXJsYXlCbG9ja2luZygpOiBib29sZWFuIHtcbiAgICBjb25zdCB0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgY29uc3Qgd29ya3Nob3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3Nob3AtbW9kYWwnKTtcbiAgICBjb25zdCBzdGFnZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLW1vZGFsJyk7XG4gICAgY29uc3QgdmlzaWJsZSA9IChlbDogSFRNTEVsZW1lbnQgfCBudWxsKSA9PiBlbCAhPT0gbnVsbCAmJiAhZWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICByZXR1cm4gdmlzaWJsZSh0aXRsZSkgfHwgdmlzaWJsZSh3b3Jrc2hvcCkgfHwgdmlzaWJsZShzdGFnZU1vZGFsKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGxhcXVlKHRleHQ6IHN0cmluZywgYmdDb2xvcjogbnVtYmVyLCB0ZXh0Q29sb3I6IG51bWJlcik6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZShiZ0NvbG9yLCAwLjkyKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLTg2LCAtMTUsIDE3MiwgMzAsIDgpO1xuICAgIGJnLmxpbmVTdHlsZSgyLCAweGM4OWI0YiwgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLTg2LCAtMTUsIDE3MiwgMzAsIDgpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogYCMke3RleHRDb2xvci50b1N0cmluZygxNikucGFkU3RhcnQoNiwgJzAnKX1gLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRvcEJhcigpOiB2b2lkIHtcbiAgICB0aGlzLnRvcEJhckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy50b3BCYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnByZXZTdGFnZUJ0biA9IHRoaXMuY3JlYXRlU21hbGxXb29kQnV0dG9uKCdcdTI1QzAnLCAzNiwgMzQsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zdGFnZUluZGV4ID4gMCkge1xuICAgICAgICBwbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZUluZGV4IC0gMSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm5leHRTdGFnZUJ0biA9IHRoaXMuY3JlYXRlU21hbGxXb29kQnV0dG9uKCdcdTI1QjYnLCAzNiwgMzQsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zdGFnZUluZGV4IDwgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFN0YWdlSW5kZXggJiYgdGhpcy5zdGFnZUluZGV4IDwgU1RBR0VTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgcGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMubG9hZFN0YWdlKHRoaXMuc3RhZ2VJbmRleCArIDEsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zdGFnZVRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZTVhOCcsXG4gICAgICAgIHN0cm9rZTogJyMyYTE2MDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5ncmFpbkJhZGdlSWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdncmFpbl9pY29uJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5ncmFpbkJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmUyN2EnLFxuICAgICAgICBzdHJva2U6ICcjMmIxNjA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMud29ya3Nob3BCdG4gPSB0aGlzLmNyZWF0ZVNtYWxsV29vZEJ1dHRvbignV29ya3Nob3AnLCAxMDIsIDM0LCAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25PcGVuV29ya3Nob3AoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaGludEJ0biA9IHRoaXMuY3JlYXRlU21hbGxXb29kQnV0dG9uKCdIaW50JywgNzIsIDM0LCAoKSA9PiB7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy51c2VIaW50KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmNyZWF0ZVNtYWxsV29vZEJ1dHRvbignU291bmQnLCA3NCwgMzQsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICAgIH0pO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLm11dGVCdG4uZ2V0RGF0YSgnbGFiZWwnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuXG4gICAgdGhpcy50b3BCYXJDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMudG9wQmFyQmcsXG4gICAgICB0aGlzLnByZXZTdGFnZUJ0bixcbiAgICAgIHRoaXMubmV4dFN0YWdlQnRuLFxuICAgICAgdGhpcy5zdGFnZVRpdGxlVGV4dCxcbiAgICAgIHRoaXMuZ3JhaW5CYWRnZUljb24sXG4gICAgICB0aGlzLmdyYWluQmFkZ2VUZXh0LFxuICAgICAgdGhpcy53b3Jrc2hvcEJ0bixcbiAgICAgIHRoaXMuaGludEJ0bixcbiAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU21hbGxXb29kQnV0dG9uKFxuICAgIGxhYmVsVGV4dDogc3RyaW5nLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd0JnID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgYmcuZmlsbFN0eWxlKGhvdmVyID8gMHg3YzRmMjggOiAweDU2MzQxOCwgMC45Nik7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgICAgYmcubGluZVN0eWxlKDIsIDB4Yzk5YTQ0LCAxKTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICB9O1xuICAgIGRyYXdCZyhmYWxzZSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWxUZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGYzZGMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgYy5zZXREYXRhKCdsYWJlbCcsIGxhYmVsKTtcbiAgICBjLnNldFNpemUodywgaCk7XG4gICAgYy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3QmcodHJ1ZSkpO1xuICAgIGMub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3QmcoZmFsc2UpKTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGMuc2V0U2NhbGUoMC45NSk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgYy5vbigncG9pbnRlcnVwJywgKCkgPT4gYy5zZXRTY2FsZSgxKSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUxlZGdlckJvYXJkKCk6IHZvaWQge1xuICAgIHRoaXMubGVkZ2VyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmxlZGdlckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxlZGdlckhlYWRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JVTEUgTEVER0VSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzNmMjIwZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5sZWRnZXJDb3VudFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1Rlc3RzOiAwLzMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2YjQzMjInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMubGVkZ2VyUm93c0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmxlZGdlckNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5sZWRnZXJCZyxcbiAgICAgIHRoaXMubGVkZ2VySGVhZGVyVGV4dCxcbiAgICAgIHRoaXMubGVkZ2VyQ291bnRUZXh0LFxuICAgICAgdGhpcy5sZWRnZXJSb3dzQ29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTdGF0dXNCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjIpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRmM2RiJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5hZGQoW3RoaXMuc3RhdHVzQmFubmVyQmcsIHRoaXMuc3RhdHVzQmFubmVyVGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTdGF0dXNNZXNzYWdlKG1zZzogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnd2FybicgfCAnc3VjY2VzcycgPSAnbmV1dHJhbCcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lclRleHQuc2V0VGV4dChtc2cpO1xuICAgIGNvbnN0IHBhZFggPSAyMDtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMjQwLCBNYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoIC0gMzIsIHRoaXMuc3RhdHVzQmFubmVyVGV4dC53aWR0aCArIHBhZFggKiAyKSk7XG4gICAgY29uc3QgaCA9IDMyO1xuICAgIGNvbnN0IGZpbGwgPSB0b25lID09PSAnc3VjY2VzcycgPyAweDJjNWUzNCA6IHRvbmUgPT09ICd3YXJuJyA/IDB4N2QzYTFjIDogMHgzZjI0MTE7XG4gICAgY29uc3QgYm9yZGVyID0gdG9uZSA9PT0gJ3N1Y2Nlc3MnID8gMHg4YmUyOGIgOiB0b25lID09PSAnd2FybicgPyAweGY1Yjk2MyA6IDB4Yzg5YjRiO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyQmcuY2xlYXIoKTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lckJnLmZpbGxTdHlsZShmaWxsLCAwLjkyKTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lckJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyQmcubGluZVN0eWxlKDIsIGJvcmRlciwgMSk7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBY3Rpb25CdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMudGVzdEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy50ZXN0QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGVzdEJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RFU1QgTUlMTCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyYjE2MDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRlc3RCdG4uYWRkKFt0aGlzLnRlc3RCdG5CZywgdGhpcy50ZXN0QnRuVGV4dF0pO1xuICAgIHRoaXMuZHJhd1Rlc3RCdXR0b24oZmFsc2UpO1xuICAgIHRoaXMudGVzdEJ0bi5zZXRTaXplKDE2NCwgNDYpO1xuICAgIHRoaXMudGVzdEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy50ZXN0QnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMuZHJhd1Rlc3RCdXR0b24odHJ1ZSkpO1xuICAgIHRoaXMudGVzdEJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1Rlc3RCdXR0b24oZmFsc2UpKTtcbiAgICB0aGlzLnRlc3RCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudGVzdEJ0bi5zZXRTY2FsZSgwLjk1KTtcbiAgICAgIHRoaXMudGVzdE1pbGwoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRlc3RCdG4ub24oJ3BvaW50ZXJ1cCcsICgpID0+IHRoaXMudGVzdEJ0bi5zZXRTY2FsZSgxKSk7XG5cbiAgICB0aGlzLmRyb3BUaHJlZUJ0biA9IHRoaXMuY3JlYXRlU21hbGxXb29kQnV0dG9uKCdEcm9wIDMnLCA4NCwgMzgsICgpID0+IHtcbiAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmRyb3BUaHJlZUFjb3JucygpO1xuICAgIH0pLnNldERlcHRoKDIwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Rlc3RCdXR0b24oaG92ZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRlc3RCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMudGVzdEJ0bkJnLmZpbGxTdHlsZShob3ZlciA/IDB4ZmJlMDhhIDogMHhlNmIyNDksIDEpO1xuICAgIHRoaXMudGVzdEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtODIsIC0yMywgMTY0LCA0NiwgMTIpO1xuICAgIHRoaXMudGVzdEJ0bkJnLmxpbmVTdHlsZSgzLCAweDU0MzAwZSwgMSk7XG4gICAgdGhpcy50ZXN0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTgyLCAtMjMsIDE2NCwgNDYsIDEyKTtcbiAgfVxuXG4gIHB1YmxpYyBoYXNVcGdyYWRlKGlkOiBVcGdyYWRlSWQpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zYXZlRGF0YS51cGdyYWRlcy5pbmNsdWRlcyhpZCk7XG4gIH1cblxuICBwdWJsaWMgcmVmcmVzaFVwZ3JhZGVzVUkoKTogdm9pZCB7XG4gICAgdGhpcy5ncmFpbkJhZGdlVGV4dC5zZXRUZXh0KGAke3RoaXMuc2F2ZURhdGEuZ29sZGVuR3JhaW59YCk7XG4gICAgdGhpcy5kcm9wVGhyZWVCdG4uc2V0VmlzaWJsZSh0aGlzLmhhc1VwZ3JhZGUoJ2F1dG9fZmVlZGVyJykpO1xuICAgIHRoaXMuaGludEJ0bi5zZXRWaXNpYmxlKHRoaXMuaGFzVXBncmFkZSgnaGludF9nbGFzcycpKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZUJ0blRleHQpIHtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChpc011dGVkKCkgPyAnTXV0ZWQnIDogJ1NvdW5kJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxvYWRTdGFnZShpbmRleDogbnVtYmVyLCBwZXJzaXN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oU1RBR0VTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5zYXZlRGF0YS5jdXJyZW50U3RhZ2VJbmRleCA9IHRoaXMuc3RhZ2VJbmRleDtcbiAgICB0aGlzLmdhdGVPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5pc1Rlc3RpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmlzRHJvcHBpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmhpbnRVc2VkVGhpc1N0YWdlID0gZmFsc2U7XG4gICAgdGhpcy5hdHRlbXB0c1RoaXNTdGFnZSA9IDA7XG4gICAgdGhpcy5sZWRnZXIgPSBbXTtcbiAgICB0aGlzLnNsb3R0ZWRHZWFycyA9IG5ldyBBcnJheSh0aGlzLmN1cnJlbnRTdGFnZS5zbG90cykuZmlsbChudWxsKTtcblxuICAgIHRoaXMubWlsbEdhdGUuc2V0RnJhbWUoMCk7XG4gICAgdGhpcy5zdGFnZVRpdGxlVGV4dC5zZXRUZXh0KFxuICAgICAgYFN0YWdlICR7dGhpcy5zdGFnZUluZGV4ICsgMX0vJHtTVEFHRVMubGVuZ3RofTogJHt0aGlzLmN1cnJlbnRTdGFnZS5uYW1lfWAsXG4gICAgKTtcbiAgICB0aGlzLmdyYWluQmFkZ2VUZXh0LnNldFRleHQoYCR7dGhpcy5zYXZlRGF0YS5nb2xkZW5HcmFpbn1gKTtcblxuICAgIHRoaXMucHJldlN0YWdlQnRuLnNldEFscGhhKHRoaXMuc3RhZ2VJbmRleCA+IDAgPyAxIDogMC40KTtcbiAgICB0aGlzLm5leHRTdGFnZUJ0bi5zZXRBbHBoYShcbiAgICAgIHRoaXMuc3RhZ2VJbmRleCA8IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTdGFnZUluZGV4ICYmIHRoaXMuc3RhZ2VJbmRleCA8IFNUQUdFUy5sZW5ndGggLSAxXG4gICAgICAgID8gMVxuICAgICAgICA6IDAuNCxcbiAgICApO1xuXG4gICAgdGhpcy5yZWJ1aWxkQWNvcm5UcmF5KCk7XG4gICAgdGhpcy5yZWJ1aWxkR2VhclNsb3RzKCk7XG4gICAgdGhpcy5yZWJ1aWxkR2VhclRyYXkoKTtcbiAgICB0aGlzLnJlbmRlckxlZGdlclJvd3MoKTtcbiAgICB0aGlzLnJlZnJlc2hVcGdyYWRlc1VJKCk7XG5cbiAgICB0aGlzLnNldFN0YXR1c01lc3NhZ2UoXG4gICAgICBgRHJvcCBhY29ybnMgaW50byB0aGUgTXlzdGVyeSBNaWxsLCB0aGVuIHNuYXAgJHt0aGlzLmN1cnJlbnRTdGFnZS5zbG90cyA9PT0gMSA/ICcxIGdlYXInIDogJzIgZ2VhcnMnfSBpbnRvIHlvdXIgRHVwbGljYXRlIE1pbGwhYCxcbiAgICAgICduZXV0cmFsJyxcbiAgICApO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICBpZiAocGVyc2lzdCkge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQWNvcm5UcmF5KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuYWNvcm5CdXR0b25zKSB7XG4gICAgICBidG4uY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5hY29ybkJ1dHRvbnMgPSBbXTtcblxuICAgIGZvciAoY29uc3QgdmFsIG9mIHRoaXMuY3VycmVudFN0YWdlLmFjb3JuSW5wdXRzKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE4KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhY29ybl90b2tlbicpLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA4LCBgJHt2YWx9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMzQxYzA5JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgdGVzdGVkQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKDE4LCAtMTgsIDcsIDB4M2I4YzQ3LCAxKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmOGYwZDgpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgYy5hZGQoW3Nwcml0ZSwgbGFiZWwsIHRlc3RlZEJhZGdlXSk7XG4gICAgICBjLnNldFNpemUoNjIsIDYyKTtcbiAgICAgIGMuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmlzVGVzdGluZykgYy5zZXRTY2FsZSgxLjA4KTtcbiAgICAgIH0pO1xuICAgICAgYy5vbigncG9pbnRlcm91dCcsICgpID0+IGMuc2V0U2NhbGUoMSkpO1xuICAgICAgYy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuZHJvcEFjb3JuKHZhbCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5hY29ybkJ1dHRvbnMucHVzaCh7IHZhbHVlOiB2YWwsIGNvbnRhaW5lcjogYywgc3ByaXRlLCBsYWJlbCwgdGVzdGVkQmFkZ2UgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkR2VhclNsb3RzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmdlYXJTbG90cykge1xuICAgICAgcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmdlYXJTbG90cyA9IFtdO1xuXG4gICAgY29uc3QgY291bnQgPSB0aGlzLmN1cnJlbnRTdGFnZS5zbG90cztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTQpO1xuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBnZWFyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JyYXNzX2dlYXInKS5zZXRPcmlnaW4oMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGdlYXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmYyYzInLFxuICAgICAgICAgIHN0cm9rZTogJyMyNDEyMDUnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGVtcHR5TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBjb3VudCA9PT0gMSA/ICdHRUFSXFxuU0xPVCcgOiBgU1RFUCAke2kgKyAxfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZjdkZjlkJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgYy5hZGQoW3JpbmcsIGdlYXJTcHJpdGUsIGdlYXJMYWJlbCwgZW1wdHlMYWJlbF0pO1xuICAgICAgYy5zZXRTaXplKDc0LCA3NCk7XG4gICAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGMub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5pc1Rlc3RpbmcgfHwgdGhpcy5nYXRlT3BlbikgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy5zbG90dGVkR2VhcnNbaV0pIHtcbiAgICAgICAgICBwbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnNsb3R0ZWRHZWFyc1tpXSA9IG51bGw7XG4gICAgICAgICAgdGhpcy5zeW5jR2VhclNsb3RWaXN1YWxzKCk7XG4gICAgICAgICAgdGhpcy5yZXNldExlZGdlclN0YXR1c2VzKCk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmdlYXJTbG90cy5wdXNoKHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIGNvbnRhaW5lcjogYyxcbiAgICAgICAgcmluZyxcbiAgICAgICAgZ2VhclNwcml0ZSxcbiAgICAgICAgZ2VhckxhYmVsLFxuICAgICAgICBlbXB0eUxhYmVsLFxuICAgICAgICB3b3JsZFg6IDAsXG4gICAgICAgIHdvcmxkWTogMCxcbiAgICAgICAgcmFkaXVzOiAzNixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnN5bmNHZWFyU2xvdFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEdlYXJUcmF5KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuZ2VhclRyYXlCdXR0b25zKSB7XG4gICAgICBidG4uY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5nZWFyVHJheUJ1dHRvbnMgPSBbXTtcblxuICAgIGZvciAoY29uc3QgZ2VhciBvZiB0aGlzLmN1cnJlbnRTdGFnZS5nZWFyVHJheSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxOSk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJhc3NfZ2VhcicpLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBnZWFyLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmYyYzYnLFxuICAgICAgICAgIHN0cm9rZTogJyMyNDEyMDUnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYy5hZGQoW3Nwcml0ZSwgbGFiZWxdKTtcbiAgICAgIGMuc2V0U2l6ZSg2NCwgNjQpO1xuICAgICAgYy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcblxuICAgICAgY29uc3QgZW50cnk6IEdlYXJUcmF5QnV0dG9uID0ge1xuICAgICAgICBnZWFyLFxuICAgICAgICBjb250YWluZXI6IGMsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgbGFiZWwsXG4gICAgICAgIGhvbWVYOiAwLFxuICAgICAgICBob21lWTogMCxcbiAgICAgIH07XG5cbiAgICAgIGxldCB3YXNEcmFnZ2VkID0gZmFsc2U7XG4gICAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmlzVGVzdGluZykgYy5zZXRTY2FsZSgxLjA4KTtcbiAgICAgIH0pO1xuICAgICAgYy5vbigncG9pbnRlcm91dCcsICgpID0+IGMuc2V0U2NhbGUoMSkpO1xuICAgICAgYy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHdhc0RyYWdnZWQgPSBmYWxzZTtcbiAgICAgIH0pO1xuICAgICAgYy5vbignZHJhZ3N0YXJ0JywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5pc1Rlc3RpbmcgfHwgdGhpcy5nYXRlT3BlbikgcmV0dXJuO1xuICAgICAgICBjLnNldERlcHRoKDI4KTtcbiAgICAgICAgYy5zZXRTY2FsZSgxLjEyKTtcbiAgICAgIH0pO1xuICAgICAgYy5vbignZHJhZycsIChfcHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5pc1Rlc3RpbmcgfHwgdGhpcy5nYXRlT3BlbikgcmV0dXJuO1xuICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihlbnRyeS5ob21lWCwgZW50cnkuaG9tZVksIGRyYWdYLCBkcmFnWSkgPiAxMCkge1xuICAgICAgICAgIHdhc0RyYWdnZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGMuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgIH0pO1xuICAgICAgYy5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgICAgYy5zZXREZXB0aCgxOSk7XG4gICAgICAgIGMuc2V0U2NhbGUoMSk7XG4gICAgICAgIGlmICh3YXNEcmFnZ2VkKSB7XG4gICAgICAgICAgLy8gQ2hlY2sgcHJveGltaXR5IHRvIGFueSBnZWFyIHNsb3RcbiAgICAgICAgICBsZXQgZHJvcHBlZFNsb3QgPSAtMTtcbiAgICAgICAgICBsZXQgYmVzdERpc3QgPSA3MjtcbiAgICAgICAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5nZWFyU2xvdHMpIHtcbiAgICAgICAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGMueCwgYy55LCBzbG90LndvcmxkWCwgc2xvdC53b3JsZFkpO1xuICAgICAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgICAgIGRyb3BwZWRTbG90ID0gc2xvdC5pbmRleDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKGRyb3BwZWRTbG90ID49IDApIHtcbiAgICAgICAgICAgIHRoaXMuYXNzaWduR2VhclRvU2xvdChnZWFyLCBkcm9wcGVkU2xvdCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFNpbXBsZSBjbGljay90YXAgc25hcHMgaW50byBuZXh0IGVtcHR5IHNsb3QgKG9yIGxhc3Qgc2xvdCBpZiBmdWxsKVxuICAgICAgICAgIHRoaXMuc2VsZWN0R2VhcihnZWFyLmlkKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGMsXG4gICAgICAgICAgeDogZW50cnkuaG9tZVgsXG4gICAgICAgICAgeTogZW50cnkuaG9tZVksXG4gICAgICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5nZWFyVHJheUJ1dHRvbnMucHVzaChlbnRyeSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdEdlYXIoZ2VhcklkOiBzdHJpbmcsIHNsb3RJbmRleD86IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzVGVzdGluZyB8fCB0aGlzLmdhdGVPcGVuKSByZXR1cm47XG4gICAgY29uc3QgZ2VhciA9IHRoaXMuY3VycmVudFN0YWdlLmdlYXJUcmF5LmZpbmQoKGcpID0+IGcuaWQgPT09IGdlYXJJZCk7XG4gICAgaWYgKCFnZWFyKSByZXR1cm47XG5cbiAgICBsZXQgdGFyZ2V0U2xvdCA9IHNsb3RJbmRleDtcbiAgICBpZiAodGFyZ2V0U2xvdCA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBjb25zdCBlbXB0eUlkeCA9IHRoaXMuc2xvdHRlZEdlYXJzLmZpbmRJbmRleCgoZykgPT4gZyA9PT0gbnVsbCk7XG4gICAgICB0YXJnZXRTbG90ID0gZW1wdHlJZHggPj0gMCA/IGVtcHR5SWR4IDogdGhpcy5zbG90dGVkR2VhcnMubGVuZ3RoIC0gMTtcbiAgICB9XG4gICAgaWYgKHRhcmdldFNsb3QgPCAwIHx8IHRhcmdldFNsb3QgPj0gdGhpcy5zbG90dGVkR2VhcnMubGVuZ3RoKSByZXR1cm47XG4gICAgdGhpcy5hc3NpZ25HZWFyVG9TbG90KGdlYXIsIHRhcmdldFNsb3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3NpZ25HZWFyVG9TbG90KGdlYXI6IEdlYXJPcCwgc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNsb3R0ZWRHZWFyc1tzbG90SW5kZXhdID0gZ2VhcjtcbiAgICBwbGF5R2VhclNuYXAoKTtcbiAgICB0aGlzLnN5bmNHZWFyU2xvdFZpc3VhbHMoKTtcbiAgICB0aGlzLnJlc2V0TGVkZ2VyU3RhdHVzZXMoKTtcblxuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmdlYXJTbG90c1tzbG90SW5kZXhdO1xuICAgIGlmIChzbG90KSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzbG90LmdlYXJTcHJpdGUsXG4gICAgICAgIGFuZ2xlOiBzbG90LmdlYXJTcHJpdGUuYW5nbGUgKyAzNixcbiAgICAgICAgc2NhbGVYOiB7IGZyb206IHNsb3QuZ2VhclNwcml0ZS5zY2FsZVggKiAxLjIyLCB0bzogc2xvdC5nZWFyU3ByaXRlLnNjYWxlWCB9LFxuICAgICAgICBzY2FsZVk6IHsgZnJvbTogc2xvdC5nZWFyU3ByaXRlLnNjYWxlWSAqIDEuMjIsIHRvOiBzbG90LmdlYXJTcHJpdGUuc2NhbGVZIH0sXG4gICAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jR2VhclNsb3RWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLmdlYXJTbG90cykge1xuICAgICAgY29uc3QgYXNzaWduZWQgPSB0aGlzLnNsb3R0ZWRHZWFyc1tzbG90LmluZGV4XTtcbiAgICAgIGNvbnN0IHIgPSBzbG90LnJhZGl1cztcbiAgICAgIHNsb3QucmluZy5jbGVhcigpO1xuICAgICAgaWYgKGFzc2lnbmVkKSB7XG4gICAgICAgIHNsb3QucmluZy5maWxsU3R5bGUoMHgyZDFhMGIsIDAuNzIpO1xuICAgICAgICBzbG90LnJpbmcuZmlsbENpcmNsZSgwLCAwLCByKTtcbiAgICAgICAgc2xvdC5yaW5nLmxpbmVTdHlsZSgzLCAweGYyYzQ1YSwgMC45NSk7XG4gICAgICAgIHNsb3QucmluZy5zdHJva2VDaXJjbGUoMCwgMCwgcik7XG4gICAgICAgIHNsb3QuZ2VhclNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBpZiAodGhpcy5oYXNVcGdyYWRlKCdwb2xpc2hlZF9jb2dzJykpIHtcbiAgICAgICAgICBzbG90LmdlYXJTcHJpdGUuc2V0VGludCgweGZmZjBiMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2xvdC5nZWFyU3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICAgIHNsb3QuZ2VhckxhYmVsLnNldFRleHQoYXNzaWduZWQubGFiZWwpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHNsb3QuZW1wdHlMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNsb3QucmluZy5maWxsU3R5bGUoMHgyMTEzMDgsIDAuNzgpO1xuICAgICAgICBzbG90LnJpbmcuZmlsbENpcmNsZSgwLCAwLCByKTtcbiAgICAgICAgc2xvdC5yaW5nLmxpbmVTdHlsZSgyLjUsIDB4Yzk5YTQ0LCAwLjg1KTtcbiAgICAgICAgc2xvdC5yaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByKTtcbiAgICAgICAgc2xvdC5nZWFyU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBzbG90LmdlYXJMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgc2xvdC5lbXB0eUxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldExlZGdlclN0YXR1c2VzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgcm93IG9mIHRoaXMubGVkZ2VyKSB7XG4gICAgICByb3cuZHVwbGljYXRlT3V0cHV0ID0gbnVsbDtcbiAgICAgIHJvdy5zdGF0dXMgPSAncGVuZGluZyc7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyTGVkZ2VyUm93cygpO1xuICB9XG5cbiAgcHVibGljIGRyb3BBY29ybih2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNUZXN0aW5nIHx8IHRoaXMuZ2F0ZU9wZW4pIHJldHVybjtcbiAgICBpZiAoIXRoaXMuY3VycmVudFN0YWdlLmFjb3JuSW5wdXRzLmluY2x1ZGVzKHZhbHVlKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgYnRuID0gdGhpcy5hY29ybkJ1dHRvbnMuZmluZCgoYikgPT4gYi52YWx1ZSA9PT0gdmFsdWUpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IGJ0biA/IGJ0bi5jb250YWluZXIueCA6IHRoaXMubXlzdGVyeUhvcHBlclBvcy54IC0gNjA7XG4gICAgY29uc3Qgc3RhcnRZID0gYnRuID8gYnRuLmNvbnRhaW5lci55IDogdGhpcy5teXN0ZXJ5SG9wcGVyUG9zLnkgKyA4MDtcblxuICAgIHBsYXlEcm9wKCk7XG4gICAgdGhpcy53aGVlbFNwaW5Cb29zdCA9IDIuNjtcbiAgICB0aGlzLmlzRHJvcHBpbmcgPSB0cnVlO1xuXG4gICAgLy8gQ3JlYXRlIGZseWluZyBhY29ybiB0b2tlblxuICAgIGNvbnN0IGZseUFjb3JuID0gdGhpcy5hZGQuY29udGFpbmVyKHN0YXJ0WCwgc3RhcnRZKS5zZXREZXB0aCgyNCk7XG4gICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYWNvcm5fdG9rZW4nKS5zZXRTY2FsZSgwLjIyKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNSwgYCR7dmFsdWV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM0MWMwOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGZseUFjb3JuLmFkZChbc3AsIHR4dF0pO1xuXG4gICAgLy8gQXJjIGludG8gdGhlIE15c3RlcnkgTWlsbCBob3BwZXJcbiAgICBjb25zdCBtaWRYID0gKHN0YXJ0WCArIHRoaXMubXlzdGVyeUhvcHBlclBvcy54KSAqIDAuNTtcbiAgICBjb25zdCBtaWRZID0gTWF0aC5taW4oc3RhcnRZLCB0aGlzLm15c3RlcnlIb3BwZXJQb3MueSkgLSA1NDtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmbHlBY29ybixcbiAgICAgIHg6IG1pZFgsXG4gICAgICB5OiBtaWRZLFxuICAgICAgZHVyYXRpb246IDE3MCxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGZseUFjb3JuLFxuICAgICAgICAgIHg6IHRoaXMubXlzdGVyeUhvcHBlclBvcy54LFxuICAgICAgICAgIHk6IHRoaXMubXlzdGVyeUhvcHBlclBvcy55LFxuICAgICAgICAgIHNjYWxlWDogMC41NSxcbiAgICAgICAgICBzY2FsZVk6IDAuNTUsXG4gICAgICAgICAgYWxwaGE6IDAuMyxcbiAgICAgICAgICBkdXJhdGlvbjogMTUwLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbicsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgZmx5QWNvcm4uZGVzdHJveSgpO1xuICAgICAgICAgICAgdGhpcy5wcm9jZXNzTXlzdGVyeU1pbGxPdXRwdXQodmFsdWUpO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJvcFRocmVlQWNvcm5zKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzVGVzdGluZyB8fCB0aGlzLmdhdGVPcGVuKSByZXR1cm47XG4gICAgY29uc3QgdW50ZXN0ZWQgPSB0aGlzLmN1cnJlbnRTdGFnZS5hY29ybklucHV0cy5maWx0ZXIoXG4gICAgICAodikgPT4gIXRoaXMubGVkZ2VyLnNvbWUoKHIpID0+IHIuaW5wdXQgPT09IHYpLFxuICAgICk7XG4gICAgY29uc3QgYmF0Y2ggPSAodW50ZXN0ZWQubGVuZ3RoID49IDMgPyB1bnRlc3RlZCA6IHRoaXMuY3VycmVudFN0YWdlLmFjb3JuSW5wdXRzKS5zbGljZSgwLCAzKTtcbiAgICBiYXRjaC5mb3JFYWNoKCh2LCBpZHgpID0+IHtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChpZHggKiAyNDAsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmdhdGVPcGVuICYmICF0aGlzLmlzVGVzdGluZykge1xuICAgICAgICAgIHRoaXMuZHJvcEFjb3JuKHYpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvY2Vzc015c3RlcnlNaWxsT3V0cHV0KGlucHV0VmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBvdXRWYWwgPSBldmFsdWF0ZVJ1bGUoaW5wdXRWYWwsIHRoaXMuY3VycmVudFN0YWdlLmhpZGRlblJ1bGUpID8/IGlucHV0VmFsO1xuXG4gICAgLy8gR2VudGxlIG1pbGwgcnVtYmxlICsgZ2VhciB0aWNrXG4gICAgcGxheUdlYXJUaWNrKCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMubXlzdGVyeU1pbGwsXG4gICAgICBzY2FsZVg6IHRoaXMubXlzdGVyeU1pbGwuc2NhbGVYICogMS4wMyxcbiAgICAgIHNjYWxlWTogdGhpcy5teXN0ZXJ5TWlsbC5zY2FsZVkgKiAwLjk3LFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGR1cmF0aW9uOiA5NSxcbiAgICAgIHJlcGVhdDogMSxcbiAgICB9KTtcblxuICAgIC8vIFBvcCBvdXQgZmluaXNoZWQgdG9rZW4gZnJvbSBjaHV0ZSAtPiBmbHkgdG8gbGVkZ2VyXG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLmFkZC5jb250YWluZXIodGhpcy5teXN0ZXJ5Q2h1dGVQb3MueCwgdGhpcy5teXN0ZXJ5Q2h1dGVQb3MueSkuc2V0RGVwdGgoMjQpO1xuICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZpbmlzaGVkX3Rva2VuJykuc2V0U2NhbGUoMC4yMik7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGAke291dFZhbH1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjM2MyMTBiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdG9rZW4uYWRkKFtzcCwgdHh0XSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdG9rZW4sXG4gICAgICB4OiB0aGlzLmxlZGdlckNlbnRlclBvcy54LFxuICAgICAgeTogdGhpcy5sZWRnZXJDZW50ZXJQb3MueSxcbiAgICAgIHNjYWxlWDogeyBmcm9tOiAwLjcsIHRvOiAxLjA1IH0sXG4gICAgICBzY2FsZVk6IHsgZnJvbTogMC43LCB0bzogMS4wNSB9LFxuICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdG9rZW4uZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmlzRHJvcHBpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zdGFtcExlZGdlckVudHJ5KGlucHV0VmFsLCBvdXRWYWwpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhbXBMZWRnZXJFbnRyeShpbnB1dFZhbDogbnVtYmVyLCBleHBlY3RlZE91dHB1dDogbnVtYmVyKTogdm9pZCB7XG4gICAgcGxheVN0YW1wKCk7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmxlZGdlci5maW5kKChlKSA9PiBlLmlucHV0ID09PSBpbnB1dFZhbCk7XG4gICAgaWYgKCFleGlzdGluZykge1xuICAgICAgdGhpcy5sZWRnZXIucHVzaCh7XG4gICAgICAgIGlucHV0OiBpbnB1dFZhbCxcbiAgICAgICAgZXhwZWN0ZWRPdXRwdXQsXG4gICAgICAgIGR1cGxpY2F0ZU91dHB1dDogbnVsbCxcbiAgICAgICAgc3RhdHVzOiAncGVuZGluZycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMubGVkZ2VyLnNvcnQoKGEsIGIpID0+IGEuaW5wdXQgLSBiLmlucHV0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZXhpc3RpbmcuZHVwbGljYXRlT3V0cHV0ID0gbnVsbDtcbiAgICAgIGV4aXN0aW5nLnN0YXR1cyA9ICdwZW5kaW5nJztcbiAgICB9XG5cbiAgICBjb25zdCBidG4gPSB0aGlzLmFjb3JuQnV0dG9ucy5maW5kKChiKSA9PiBiLnZhbHVlID09PSBpbnB1dFZhbCk7XG4gICAgaWYgKGJ0bikgYnRuLnRlc3RlZEJhZGdlLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLnJlbmRlckxlZGdlclJvd3MoaW5wdXRWYWwpO1xuXG4gICAgaWYgKHRoaXMubGVkZ2VyLmxlbmd0aCA+PSB0aGlzLmN1cnJlbnRTdGFnZS5taW5UZXN0c1JlcXVpcmVkKSB7XG4gICAgICB0aGlzLnNldFN0YXR1c01lc3NhZ2UoXG4gICAgICAgICdHcmVhdCBkYXRhISBTbmFwIGdlYXJzIGludG8gdGhlIER1cGxpY2F0ZSBNaWxsIGFuZCBjbGljayBURVNUIE1JTEwuJyxcbiAgICAgICAgJ25ldXRyYWwnLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcmVtID0gdGhpcy5jdXJyZW50U3RhZ2UubWluVGVzdHNSZXF1aXJlZCAtIHRoaXMubGVkZ2VyLmxlbmd0aDtcbiAgICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZShcbiAgICAgICAgYFN0YW1wZWQgJHtpbnB1dFZhbH0gXHUyMTkyICR7ZXhwZWN0ZWRPdXRwdXR9LiBEcm9wICR7cmVtfSBtb3JlIGFjb3JuJHtyZW0gPiAxID8gJ3MnIDogJyd9IHRvIHVubG9jayB0ZXN0aW5nIWAsXG4gICAgICAgICduZXV0cmFsJyxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2VkKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxlZGdlclJvd3MoaGlnaGxpZ2h0SW5wdXQ/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxlZGdlclJvd3NDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMubGVkZ2VyQ29udGFpbmVyLmdldERhdGEoJ2JvYXJkVycpIHx8IDIyMDtcbiAgICBjb25zdCBoID0gdGhpcy5sZWRnZXJDb250YWluZXIuZ2V0RGF0YSgnYm9hcmRIJykgfHwgMjQwO1xuICAgIGNvbnN0IHRvcE9mZnNldCA9IC1oIC8gMiArIDU0O1xuICAgIGNvbnN0IHJvd0ggPSBNYXRoLm1pbigyOCwgKGggLSA2OCkgLyA2KTtcblxuICAgIGNvbnN0IHJlcSA9IHRoaXMuY3VycmVudFN0YWdlLm1pblRlc3RzUmVxdWlyZWQ7XG4gICAgdGhpcy5sZWRnZXJDb3VudFRleHQuc2V0VGV4dChgVGVzdHM6ICR7dGhpcy5sZWRnZXIubGVuZ3RofS8ke3JlcX1gKTtcbiAgICB0aGlzLmxlZGdlckNvdW50VGV4dC5zZXRDb2xvcih0aGlzLmxlZGdlci5sZW5ndGggPj0gcmVxID8gJyMyYTZmMzcnIDogJyM3YTRhMjInKTtcblxuICAgIGlmICh0aGlzLmxlZGdlci5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IGVtcHR5ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMTIsICdDbGljayBhbiBhY29yblxcbnRvIHRlc3QgdGhlIG1pbGwhJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM3YzVhMzgnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5sZWRnZXJSb3dzQ29udGFpbmVyLmFkZChlbXB0eSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5sZWRnZXIuZm9yRWFjaCgoZW50cnksIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcnkgPSB0b3BPZmZzZXQgKyBpZHggKiByb3dIICsgcm93SCAqIDAuNTtcbiAgICAgIGNvbnN0IHJvd0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGxldCBmaWxsQ29sb3IgPSBpZHggJSAyID09PSAwID8gMHhlN2QyYTYgOiAweGYyZTNjMjtcbiAgICAgIGlmIChlbnRyeS5zdGF0dXMgPT09ICdtYXRjaCcpIGZpbGxDb2xvciA9IDB4YzllYmM2O1xuICAgICAgaWYgKGVudHJ5LnN0YXR1cyA9PT0gJ21pc21hdGNoJykgZmlsbENvbG9yID0gMHhmN2M1YjQ7XG4gICAgICBpZiAoaGlnaGxpZ2h0SW5wdXQgPT09IGVudHJ5LmlucHV0ICYmIGVudHJ5LnN0YXR1cyA9PT0gJ3BlbmRpbmcnKSBmaWxsQ29sb3IgPSAweGZjZTdhNjtcblxuICAgICAgcm93QmcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMC45NSk7XG4gICAgICByb3dCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyICsgMTIsIHJ5IC0gcm93SCAqIDAuNDQsIHcgLSAyNCwgcm93SCAqIDAuODgsIDYpO1xuXG4gICAgICBjb25zdCBpblR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC13ICogMC4zMSwgcnksIGAke2VudHJ5LmlucHV0fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzNhMjAwYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgYXJyb3dUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtdyAqIDAuMTQsIHJ5LCAnXHUyMTkyJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM3YzRjMjQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IG91dFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHcgKiAwLjA0LCByeSwgYCR7ZW50cnkuZXhwZWN0ZWRPdXRwdXR9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMmMxNzA4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBsZXQgcmVzdWx0U3RyID0gJ1x1MjAyMic7XG4gICAgICBsZXQgcmVzdWx0Q29sb3IgPSAnIzhhNmM0Yic7XG4gICAgICBpZiAoZW50cnkuc3RhdHVzID09PSAnbWF0Y2gnKSB7XG4gICAgICAgIHJlc3VsdFN0ciA9ICdcdTI3MTMnO1xuICAgICAgICByZXN1bHRDb2xvciA9ICcjMWY3YTM0JztcbiAgICAgIH0gZWxzZSBpZiAoZW50cnkuc3RhdHVzID09PSAnbWlzbWF0Y2gnKSB7XG4gICAgICAgIHJlc3VsdFN0ciA9IGBcdTI3MTcgJHtlbnRyeS5kdXBsaWNhdGVPdXRwdXR9YDtcbiAgICAgICAgcmVzdWx0Q29sb3IgPSAnI2IzMmQxOCc7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJlc1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHcgKiAwLjMxLCByeSwgcmVzdWx0U3RyLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiByZXN1bHRDb2xvcixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICB0aGlzLmxlZGdlclJvd3NDb250YWluZXIuYWRkKFtyb3dCZywgaW5UeHQsIGFycm93VHh0LCBvdXRUeHQsIHJlc1R4dF0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRlc3RNaWxsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzVGVzdGluZyB8fCB0aGlzLmdhdGVPcGVuKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5sZWRnZXIubGVuZ3RoIDwgdGhpcy5jdXJyZW50U3RhZ2UubWluVGVzdHNSZXF1aXJlZCkge1xuICAgICAgcGxheUNsaWNrKCk7XG4gICAgICBjb25zdCByZW0gPSB0aGlzLmN1cnJlbnRTdGFnZS5taW5UZXN0c1JlcXVpcmVkIC0gdGhpcy5sZWRnZXIubGVuZ3RoO1xuICAgICAgdGhpcy5zZXRTdGF0dXNNZXNzYWdlKFxuICAgICAgICBgRHJvcCAke3JlbX0gbW9yZSBhY29ybiR7cmVtID4gMSA/ICdzJyA6ICcnfSBpbnRvIHRoZSBNeXN0ZXJ5IE1pbGwgYmVmb3JlIHRlc3RpbmchYCxcbiAgICAgICAgJ3dhcm4nLFxuICAgICAgKTtcbiAgICAgIHRoaXMucHVsc2VBY29yblRyYXkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zbG90dGVkR2VhcnMuc29tZSgoZykgPT4gZyA9PT0gbnVsbCkpIHtcbiAgICAgIHBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zZXRTdGF0dXNNZXNzYWdlKFxuICAgICAgICBgU25hcCBhIGJyYXNzIGdlYXIgaW50byAke3RoaXMuY3VycmVudFN0YWdlLnNsb3RzID09PSAxID8gJ3RoZSBnZWFyIHNsb3QnIDogJ2JvdGggZ2VhciBzbG90cyd9IGZpcnN0IWAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICk7XG4gICAgICB0aGlzLnB1bHNlRW1wdHlTbG90cygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuaXNUZXN0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLmF0dGVtcHRzVGhpc1N0YWdlKys7XG4gICAgdGhpcy5zZXRTdGF0dXNNZXNzYWdlKCdUZXN0aW5nIHlvdXIgRHVwbGljYXRlIE1pbGwgZ2VhcnMuLi4nLCAnbmV1dHJhbCcpO1xuXG4gICAgLy8gU3BpbiB0aGUgc2xvdHRlZCBnZWFycyBzbW9vdGhseVxuICAgIGNvbnN0IHNwaW5TcGVlZCA9IHRoaXMuaGFzVXBncmFkZSgncG9saXNoZWRfY29ncycpID8gNTQwIDogMzYwO1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLmdlYXJTbG90cykge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc2xvdC5nZWFyU3ByaXRlLFxuICAgICAgICBhbmdsZTogc2xvdC5nZWFyU3ByaXRlLmFuZ2xlICsgKHNsb3QuaW5kZXggJSAyID09PSAwID8gc3BpblNwZWVkIDogLXNwaW5TcGVlZCksXG4gICAgICAgIGR1cmF0aW9uOiBNYXRoLm1heCg0NTAsIHRoaXMubGVkZ2VyLmxlbmd0aCAqIDE2MCArIDIyMCksXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW5PdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRXZhbHVhdGUgZWFjaCBsZWRnZXIgZW50cnkgc2VxdWVudGlhbGx5XG4gICAgbGV0IGFsbE1hdGNoZWQgPSB0cnVlO1xuICAgIHRoaXMubGVkZ2VyLmZvckVhY2goKGVudHJ5LCBpZHgpID0+IHtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChpZHggKiAxNTAgKyAxMjAsICgpID0+IHtcbiAgICAgICAgcGxheUdlYXJUaWNrKCk7XG4gICAgICAgIGNvbnN0IGR1cE91dCA9IGV2YWx1YXRlUnVsZShlbnRyeS5pbnB1dCwgdGhpcy5zbG90dGVkR2VhcnMpO1xuICAgICAgICBlbnRyeS5kdXBsaWNhdGVPdXRwdXQgPSBkdXBPdXQ7XG4gICAgICAgIGNvbnN0IG1hdGNoZWQgPSBkdXBPdXQgIT09IG51bGwgJiYgTWF0aC5hYnMoZHVwT3V0IC0gZW50cnkuZXhwZWN0ZWRPdXRwdXQpIDwgMC4wMDE7XG4gICAgICAgIGVudHJ5LnN0YXR1cyA9IG1hdGNoZWQgPyAnbWF0Y2gnIDogJ21pc21hdGNoJztcbiAgICAgICAgaWYgKCFtYXRjaGVkKSBhbGxNYXRjaGVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMucmVuZGVyTGVkZ2VyUm93cygpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB0b3RhbERlbGF5ID0gdGhpcy5sZWRnZXIubGVuZ3RoICogMTUwICsgMzAwO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCh0b3RhbERlbGF5LCAoKSA9PiB7XG4gICAgICAvLyBBbHNvIHZlcmlmeSBtYXRoZW1hdGljYWwgZXF1aXZhbGVuY2UgYWdhaW5zdCBhbGwgc3RhZ2UgaW5wdXRzIHNvIGEgbHVja3kgc3Vic2V0IGNhbid0IHNsaXAgdGhyb3VnaFxuICAgICAgaWYgKGFsbE1hdGNoZWQpIHtcbiAgICAgICAgY29uc3QgZXF1aXZhbGVudCA9IHRoaXMuY3VycmVudFN0YWdlLmFjb3JuSW5wdXRzLmV2ZXJ5KCh4KSA9PiB7XG4gICAgICAgICAgY29uc3QgZXhwID0gZXZhbHVhdGVSdWxlKHgsIHRoaXMuY3VycmVudFN0YWdlLmhpZGRlblJ1bGUpO1xuICAgICAgICAgIGNvbnN0IGdvdCA9IGV2YWx1YXRlUnVsZSh4LCB0aGlzLnNsb3R0ZWRHZWFycyk7XG4gICAgICAgICAgcmV0dXJuIGV4cCAhPT0gbnVsbCAmJiBnb3QgIT09IG51bGwgJiYgTWF0aC5hYnMoZXhwIC0gZ290KSA8IDAuMDAxO1xuICAgICAgICB9KTtcbiAgICAgICAgaWYgKCFlcXVpdmFsZW50KSB7XG4gICAgICAgICAgYWxsTWF0Y2hlZCA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuaXNUZXN0aW5nID0gZmFsc2U7XG4gICAgICBpZiAoYWxsTWF0Y2hlZCkge1xuICAgICAgICB0aGlzLmhhbmRsZVN0YWdlU3VjY2VzcygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTdGFnZU1pc21hdGNoKCk7XG4gICAgICB9XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZWQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhZ2VNaXNtYXRjaCgpOiB2b2lkIHtcbiAgICBwbGF5U21va2UoKTtcbiAgICB0aGlzLnNldFN0YXR1c01lc3NhZ2UoXG4gICAgICAnUHVmZiEgTm90IHF1aXRlIFx1MjAxNCBjaGVjayB0aGUgcmVkIG91dHB1dHMgaW4gdGhlIGxlZGdlciBhbmQgdHJ5IGFkanVzdGluZyB5b3VyIGdlYXJzLicsXG4gICAgICAnd2FybicsXG4gICAgKTtcblxuICAgIC8vIEdlbnRsZSBjb21pY2FsIHdvYmJsZSBvbiBEdXBsaWNhdGUgTWlsbFxuICAgIGNvbnN0IGJhc2VYID0gdGhpcy5kdXBsaWNhdGVNaWxsLng7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZHVwbGljYXRlTWlsbCxcbiAgICAgIHg6IHsgZnJvbTogYmFzZVggLSA1LCB0bzogYmFzZVggKyA1IH0sXG4gICAgICBkdXJhdGlvbjogNjUsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAyLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy5kdXBsaWNhdGVNaWxsLnNldFgoYmFzZVgpLFxuICAgIH0pO1xuXG4gICAgLy8gSGFybWxlc3MgY2FydG9vbiBzbW9rZSBwdWZmcyBmcm9tIGNvcHBlciBjaGltbmV5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChpICogNTUsICgpID0+IHtcbiAgICAgICAgY29uc3QgcHVmZiA9IHRoaXMuYWRkXG4gICAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICAgIHRoaXMuZHVwQ2hpbW5leVBvcy54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTAsIDEwKSxcbiAgICAgICAgICAgIHRoaXMuZHVwQ2hpbW5leVBvcy55LFxuICAgICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigxMCwgMTgpLFxuICAgICAgICAgICAgMHhmNmYwZTQsXG4gICAgICAgICAgICAwLjg1LFxuICAgICAgICAgIClcbiAgICAgICAgICAuc2V0RGVwdGgoMjUpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHB1ZmYsXG4gICAgICAgICAgeDogcHVmZi54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjYsIDI2KSxcbiAgICAgICAgICB5OiBwdWZmLnkgLSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDU1LCAxMDApLFxuICAgICAgICAgIHNjYWxlWDogMi4xLFxuICAgICAgICAgIHNjYWxlWTogMi4xLFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiA2ODAsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgICAgIH0pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTdGFnZVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5nYXRlT3BlbiA9IHRydWU7XG4gICAgcGxheUdhdGVPcGVuKCk7XG4gICAgdGhpcy5taWxsR2F0ZS5zZXRGcmFtZSgxKTtcbiAgICB0aGlzLndoZWVsU3BpbkJvb3N0ID0gMy41O1xuXG4gICAgY29uc3QgYWxyZWFkeUNsZWFyZWQgPSB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFN0YWdlcy5pbmNsdWRlcyh0aGlzLnN0YWdlSW5kZXgpO1xuICAgIGNvbnN0IGJvbnVzID0gIWFscmVhZHlDbGVhcmVkICYmIHRoaXMuYXR0ZW1wdHNUaGlzU3RhZ2UgPT09IDEgJiYgIXRoaXMuaGludFVzZWRUaGlzU3RhZ2UgPyA1IDogMDtcbiAgICBjb25zdCBncmFpbkVhcm5lZCA9IGFscmVhZHlDbGVhcmVkID8gNSA6IHRoaXMuY3VycmVudFN0YWdlLmdyYWluUmV3YXJkICsgYm9udXM7XG5cbiAgICB0aGlzLnNhdmVEYXRhLmdvbGRlbkdyYWluICs9IGdyYWluRWFybmVkO1xuICAgIGlmICghYWxyZWFkeUNsZWFyZWQpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkU3RhZ2VzLnB1c2godGhpcy5zdGFnZUluZGV4KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhZ2VJbmRleCArIDEgPiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkU3RhZ2VJbmRleCAmJiB0aGlzLnN0YWdlSW5kZXggKyAxIDwgU1RBR0VTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFN0YWdlSW5kZXggPSB0aGlzLnN0YWdlSW5kZXggKyAxO1xuICAgIH1cbiAgICB0aGlzLmdyYWluQmFkZ2VUZXh0LnNldFRleHQoYCR7dGhpcy5zYXZlRGF0YS5nb2xkZW5HcmFpbn1gKTtcblxuICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZShcbiAgICAgIGBNaWxsIEdhdGUgVW5sb2NrZWQhIFJ1bGU6ICR7Zm9ybWF0UnVsZVN0ZXBzKHRoaXMuY3VycmVudFN0YWdlLmhpZGRlblJ1bGUpfSAoKyR7Z3JhaW5FYXJuZWR9IEdyYWluKWAsXG4gICAgICAnc3VjY2VzcycsXG4gICAgKTtcblxuICAgIC8vIEFwcHJlbnRpY2UgY2hlZXJmdWwgaG9wXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXBwcmVudGljZSxcbiAgICAgIHk6IHRoaXMuYXBwcmVudGljZUJhc2VZIC0gMjIsXG4gICAgICBkdXJhdGlvbjogMjAwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMixcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gR29sZGVuIHNwYXJrbGVzIGFyb3VuZCBNaWxsIEdhdGVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwYXJrID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICB0aGlzLm1pbGxHYXRlLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01MCwgNTApLFxuICAgICAgICAgIHRoaXMubWlsbEdhdGUueSAtIFBoYXNlci5NYXRoLkJldHdlZW4oMjAsIDEwMCksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigzLCA3KSxcbiAgICAgICAgICBpICUgMiA9PT0gMCA/IDB4ZmZlNDc4IDogMHhmZmY4ZDYsXG4gICAgICAgICAgMSxcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMjYpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3BhcmssXG4gICAgICAgIHg6IHNwYXJrLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC03MCwgNzApLFxuICAgICAgICB5OiBzcGFyay55IC0gUGhhc2VyLk1hdGguQmV0d2Vlbig0MCwgMTEwKSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiA4NTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3BhcmsuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNGaW5hbCA9IHRoaXMuc3RhZ2VJbmRleCA+PSBTVEFHRVMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTAwLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGFnZUNsZWFyZWQodGhpcy5jdXJyZW50U3RhZ2UsIGdyYWluRWFybmVkLCBpc0ZpbmFsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXNlSGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1Rlc3RpbmcgfHwgdGhpcy5nYXRlT3BlbikgcmV0dXJuO1xuICAgIHBsYXlDbGljaygpO1xuICAgIHRoaXMuaGludFVzZWRUaGlzU3RhZ2UgPSB0cnVlO1xuICAgIGNvbnN0IHJ1bGUgPSB0aGlzLmN1cnJlbnRTdGFnZS5oaWRkZW5SdWxlO1xuICAgIC8vIFJldmVhbCB0aGUgZmlyc3Qgc2xvdCB0aGF0IGRvZXNuJ3QgbWF0Y2ggdGhlIGhpZGRlbiBydWxlXG4gICAgbGV0IHJldmVhbElkeCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBydWxlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5zbG90dGVkR2VhcnNbaV07XG4gICAgICBpZiAoIWcgfHwgZy5vcCAhPT0gcnVsZVtpXS5vcCB8fCBnLnZhbHVlICE9PSBydWxlW2ldLnZhbHVlKSB7XG4gICAgICAgIHJldmVhbElkeCA9IGk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCB0YXJnZXRTdGVwID0gcnVsZVtyZXZlYWxJZHhdO1xuICAgIGNvbnN0IGdlYXIgPSB0aGlzLmN1cnJlbnRTdGFnZS5nZWFyVHJheS5maW5kKFxuICAgICAgKGcpID0+IGcub3AgPT09IHRhcmdldFN0ZXAub3AgJiYgZy52YWx1ZSA9PT0gdGFyZ2V0U3RlcC52YWx1ZSxcbiAgICApO1xuICAgIGlmIChnZWFyKSB7XG4gICAgICB0aGlzLmFzc2lnbkdlYXJUb1Nsb3QoZ2VhciwgcmV2ZWFsSWR4KTtcbiAgICAgIHRoaXMuc2V0U3RhdHVzTWVzc2FnZShcbiAgICAgICAgYEhpbnQgR2xhc3M6IFN0ZXAgJHtyZXZlYWxJZHggKyAxfSB1c2VzIHRoZSAoJHtnZWFyLmxhYmVsfSkgZ2VhciFgLFxuICAgICAgICAnbmV1dHJhbCcsXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHVsc2VBY29yblRyYXkoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYWNvcm5CdXR0b25zKSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBiLmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGVYOiAxLjEyLFxuICAgICAgICBzY2FsZVk6IDEuMTIsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHB1bHNlRW1wdHlTbG90cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5nZWFyU2xvdHMpIHtcbiAgICAgIGlmICghdGhpcy5zbG90dGVkR2VhcnNbcy5pbmRleF0pIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzLmNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVg6IDEuMTQsXG4gICAgICAgICAgc2NhbGVZOiAxLjE0LFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgLy8gU3BpbiB3YXRlcndoZWVsIGNvbnRpbnVvdXNseSwgZmFzdGVyIHdoZW4gYWNvcm5zIGRyb3BcbiAgICB0aGlzLndoZWVsU3BpbkJvb3N0ID0gTWF0aC5tYXgoMCwgdGhpcy53aGVlbFNwaW5Cb29zdCAtIGR0ICogMS40KTtcbiAgICBjb25zdCB3aGVlbFNwZWVkID0gMjQgKyB0aGlzLndoZWVsU3BpbkJvb3N0ICogNTU7XG4gICAgaWYgKHRoaXMud2F0ZXJ3aGVlbCkge1xuICAgICAgdGhpcy53YXRlcndoZWVsLmFuZ2xlICs9IHdoZWVsU3BlZWQgKiBkdDtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgYXBwcmVudGljZSBpZGxlIGJyZWF0aGluZyB3aGVuIG5vdCBob3BwaW5nXG4gICAgaWYgKHRoaXMuYXBwcmVudGljZSAmJiAhdGhpcy5nYXRlT3Blbikge1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gdGhpcy5hcHByZW50aWNlLmdldERhdGEoJ2Jhc2VTY2FsZScpIHx8IDAuNTtcbiAgICAgIHRoaXMuYXBwcmVudGljZS5zZXRTY2FsZShiYXNlU2NhbGUsIGJhc2VTY2FsZSAqICgxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDIuNCkgKiAwLjAxNCkpO1xuICAgIH1cblxuICAgIC8vIERyaWZ0IGR1c3QgbW90ZXNcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtLmdmeC54ICs9IG0udnggKiBkdDtcbiAgICAgIG0uZ2Z4LnkgKz0gKG0udnkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMS41ICsgbS5waGFzZSkgKiA1KSAqIGR0O1xuICAgICAgaWYgKG0uZ2Z4LnggPiB3ICsgMTApIG0uZ2Z4LnggPSAtMTA7XG4gICAgICBpZiAobS5nZngueSA8IC0xMCkgbS5nZngueSA9IGggKyAxMDtcbiAgICAgIGlmIChtLmdmeC55ID4gaCArIDEwKSBtLmdmeC55ID0gLTEwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSB8fCB3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgODgwO1xuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNDQgOiA1NDtcblxuICAgIC8vIDEuIENvdmVyIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIDIuIFRvcCBIVUQgQmFyXG4gICAgdGhpcy50b3BCYXJCZy5jbGVhcigpO1xuICAgIHRoaXMudG9wQmFyQmcuZmlsbFN0eWxlKDB4MmYxYjBkLCAwLjg4KTtcbiAgICB0aGlzLnRvcEJhckJnLmZpbGxSZWN0KDAsIDAsIHcsIHRvcEJhckgpO1xuICAgIHRoaXMudG9wQmFyQmcubGluZVN0eWxlKDIsIDB4Yzg5YjRiLCAwLjkpO1xuICAgIHRoaXMudG9wQmFyQmcubGluZUJldHdlZW4oMCwgdG9wQmFySCwgdywgdG9wQmFySCk7XG5cbiAgICBjb25zdCBiYXJZID0gdG9wQmFySCAqIDAuNTtcbiAgICBjb25zdCBsZWZ0U2FmZSA9IHcgPCA2MDAgPyAxMiA6IDE4O1xuICAgIGNvbnN0IGJ0blNjYWxlID0gY29tcGFjdCA/IDAuODUgOiAxO1xuXG4gICAgdGhpcy5wcmV2U3RhZ2VCdG4uc2V0UG9zaXRpb24obGVmdFNhZmUgKyAxOCAqIGJ0blNjYWxlLCBiYXJZKS5zZXRTY2FsZShidG5TY2FsZSk7XG4gICAgdGhpcy5uZXh0U3RhZ2VCdG4uc2V0UG9zaXRpb24obGVmdFNhZmUgKyA1OCAqIGJ0blNjYWxlLCBiYXJZKS5zZXRTY2FsZShidG5TY2FsZSk7XG4gICAgdGhpcy5zdGFnZVRpdGxlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRTYWZlICsgODYgKiBidG5TY2FsZSwgYmFyWSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzIwcHgnKTtcblxuICAgIC8vIFJpZ2h0IHNpZGUgSFVEIGl0ZW1zIHBhY2tlZCBjbGVhbmx5IHJpZ2h0LXRvLWxlZnRcbiAgICBsZXQgY3Vyc29yWCA9IHcgLSAxNDtcbiAgICB0aGlzLm11dGVCdG4uc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgIGN1cnNvclggLT0gMzcgKiBidG5TY2FsZTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24oY3Vyc29yWCwgYmFyWSk7XG4gICAgY3Vyc29yWCAtPSA0NCAqIGJ0blNjYWxlO1xuXG4gICAgaWYgKHRoaXMuaGludEJ0bi52aXNpYmxlKSB7XG4gICAgICB0aGlzLmhpbnRCdG4uc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgICAgY3Vyc29yWCAtPSAzNiAqIGJ0blNjYWxlO1xuICAgICAgdGhpcy5oaW50QnRuLnNldFBvc2l0aW9uKGN1cnNvclgsIGJhclkpO1xuICAgICAgY3Vyc29yWCAtPSA0NCAqIGJ0blNjYWxlO1xuICAgIH1cblxuICAgIHRoaXMud29ya3Nob3BCdG4uc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgIGN1cnNvclggLT0gNTEgKiBidG5TY2FsZTtcbiAgICB0aGlzLndvcmtzaG9wQnRuLnNldFBvc2l0aW9uKGN1cnNvclgsIGJhclkpO1xuICAgIGN1cnNvclggLT0gNjIgKiBidG5TY2FsZTtcblxuICAgIHRoaXMuZ3JhaW5CYWRnZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4Jyk7XG4gICAgY29uc3QgZ3JhaW5UZXh0VyA9IE1hdGgubWF4KDI2LCB0aGlzLmdyYWluQmFkZ2VUZXh0LndpZHRoKTtcbiAgICBjdXJzb3JYIC09IGdyYWluVGV4dFc7XG4gICAgdGhpcy5ncmFpbkJhZGdlVGV4dC5zZXRQb3NpdGlvbihjdXJzb3JYLCBiYXJZKTtcbiAgICB0aGlzLmdyYWluQmFkZ2VJY29uXG4gICAgICAuc2V0UG9zaXRpb24oY3Vyc29yWCAtIDE4ICogYnRuU2NhbGUsIGJhclkpXG4gICAgICAuc2V0U2NhbGUoY29tcGFjdCA/IDAuMTEgOiAwLjE0KTtcblxuICAgIC8vIDMuIFN0YXR1cyBCYW5uZXIgZGlyZWN0bHkgYmVsb3cgVG9wIEJhclxuICAgIGNvbnN0IGJhbm5lclkgPSB0b3BCYXJIICsgKGNvbXBhY3QgPyAyMCA6IDI2KTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5zZXRQb3NpdGlvbih3ICogMC41LCBiYW5uZXJZKTtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5zZXRTY2FsZShjb21wYWN0ID8gMC44NiA6IDEpO1xuXG4gICAgLy8gNC4gVGhyZWUtQ29sdW1uIFdvcmtzaG9wIFBsYXlmaWVsZFxuICAgIGNvbnN0IHRyYXlIID0gY29tcGFjdCA/IDY4IDogODg7XG4gICAgY29uc3QgZ3JvdW5kWSA9IGggLSB0cmF5SCAtIChjb21wYWN0ID8gMTQgOiAyMik7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDE2MCwgZ3JvdW5kWSAtIChiYW5uZXJZICsgMjIpKTtcblxuICAgIGNvbnN0IGxlZnRYID0gdyAqIDAuMjI7XG4gICAgY29uc3QgY2VudGVyWCA9IHcgKiAwLjUwO1xuICAgIGNvbnN0IHJpZ2h0WCA9IHcgKiAwLjc4O1xuXG4gICAgLy8gTWlsbCBzY2FsZSBzaXplZCBjbGVhbmx5IHRvIGZpdCB1c2FibGUgaGVpZ2h0ICYgY29sdW1uIHdpZHRoXG4gICAgY29uc3QgbWlsbFRhcmdldEggPSBNYXRoLm1pbih1c2FibGVIICogMC44NiwgdyAqIDAuMjQsIDM0MCk7XG4gICAgY29uc3QgbWlsbFNjYWxlID0gbWlsbFRhcmdldEggLyA0MTU7IC8vIG15c3RlcnlfbWlsbCBib2R5IGlzIH40MTVweCB0YWxsIGluIDUxMiBjYW52YXNcblxuICAgIC8vIE15c3RlcnkgTWlsbCAobGVmdClcbiAgICB0aGlzLm15c3RlcnlNaWxsLnNldFBvc2l0aW9uKGxlZnRYLCBncm91bmRZKS5zZXRTY2FsZShtaWxsU2NhbGUpO1xuICAgIHRoaXMubXlzdGVyeVBsYXF1ZVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRYLCBncm91bmRZIC0gbWlsbFRhcmdldEggLSAoY29tcGFjdCA/IDggOiAxNCkpXG4gICAgICAuc2V0U2NhbGUoY29tcGFjdCA/IDAuNzggOiAwLjkyKTtcblxuICAgIC8vIFdhdGVyd2hlZWwgdHVja2VkIGJlaGluZCBsZWZ0IGVkZ2Ugb2YgTXlzdGVyeSBNaWxsXG4gICAgY29uc3Qgd2hlZWxTY2FsZSA9IChtaWxsVGFyZ2V0SCAqIDAuNjgpIC8gMjY1O1xuICAgIHRoaXMud2F0ZXJ3aGVlbFxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRYIC0gbWlsbFRhcmdldEggKiAwLjM0LCBncm91bmRZIC0gbWlsbFRhcmdldEggKiAwLjM0KVxuICAgICAgLnNldFNjYWxlKHdoZWVsU2NhbGUpO1xuXG4gICAgLy8gQXBwcmVudGljZSBzdGFuZGluZyB0byB0aGUgZmFyIGxlZnQgb2YgdGhlIE15c3RlcnkgTWlsbFxuICAgIGNvbnN0IGFwcFNjYWxlID0gKG1pbGxUYXJnZXRIICogMC42OCkgLyAzNjA7XG4gICAgdGhpcy5hcHByZW50aWNlQmFzZVkgPSBncm91bmRZICsgNDtcbiAgICB0aGlzLmFwcHJlbnRpY2VcbiAgICAgIC5zZXRQb3NpdGlvbihNYXRoLm1heCg0NCwgbGVmdFggLSBtaWxsVGFyZ2V0SCAqIDAuNTYpLCB0aGlzLmFwcHJlbnRpY2VCYXNlWSlcbiAgICAgIC5zZXRTY2FsZShhcHBTY2FsZSlcbiAgICAgIC5zZXREYXRhKCdiYXNlU2NhbGUnLCBhcHBTY2FsZSk7XG5cbiAgICAvLyBNeXN0ZXJ5IE1pbGwgaG9wcGVyICYgY2h1dGUgd29ybGQgY29vcmRpbmF0ZXNcbiAgICB0aGlzLm15c3RlcnlIb3BwZXJQb3MgPSB7XG4gICAgICB4OiBsZWZ0WCxcbiAgICAgIHk6IGdyb3VuZFkgLSBtaWxsVGFyZ2V0SCAqIDAuODYsXG4gICAgfTtcbiAgICB0aGlzLm15c3RlcnlDaHV0ZVBvcyA9IHtcbiAgICAgIHg6IGxlZnRYICsgbWlsbFRhcmdldEggKiAwLjMyLFxuICAgICAgeTogZ3JvdW5kWSAtIG1pbGxUYXJnZXRIICogMC4zNSxcbiAgICB9O1xuXG4gICAgLy8gRHVwbGljYXRlIE1pbGwgKHJpZ2h0KVxuICAgIGNvbnN0IGR1cFNjYWxlID0gbWlsbFRhcmdldEggLyAzODU7IC8vIGR1cGxpY2F0ZV9taWxsIGJvZHkgaXMgfjM4NXB4IHRhbGwgaW4gNTEyIGNhbnZhc1xuICAgIHRoaXMuZHVwbGljYXRlTWlsbC5zZXRQb3NpdGlvbihyaWdodFgsIGdyb3VuZFkpLnNldFNjYWxlKGR1cFNjYWxlKTtcbiAgICB0aGlzLmR1cGxpY2F0ZVBsYXF1ZVxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCwgZ3JvdW5kWSAtIG1pbGxUYXJnZXRIIC0gKGNvbXBhY3QgPyA4IDogMTQpKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjc4IDogMC45Mik7XG5cbiAgICB0aGlzLmR1cEhvcHBlclBvcyA9IHtcbiAgICAgIHg6IHJpZ2h0WCxcbiAgICAgIHk6IGdyb3VuZFkgLSBtaWxsVGFyZ2V0SCAqIDAuODYsXG4gICAgfTtcbiAgICB0aGlzLmR1cENoaW1uZXlQb3MgPSB7XG4gICAgICB4OiByaWdodFggKyBtaWxsVGFyZ2V0SCAqIDAuMjIsXG4gICAgICB5OiBncm91bmRZIC0gbWlsbFRhcmdldEggKiAwLjk2LFxuICAgIH07XG5cbiAgICAvLyBQb3NpdGlvbiBHZWFyIFNsb3RzIGNlbnRlcmVkIGluc2lkZSBEdXBsaWNhdGUgTWlsbCdzIHJlY2Vzc2VkIGdlYXJib3ggY2F2aXR5XG4gICAgLy8gKEluIGR1cGxpY2F0ZV9taWxsLnBuZyA1MTJ4NTEyLCBnZWFyYm94IGlzIHgwOjE0OS4uMzEwIC0+IGNlbnRlciBYID0gMjI5LjUgdnMgMjU2ID0gLTI2LjVweClcbiAgICBjb25zdCBjYXZpdHlDZW50ZXJYID0gcmlnaHRYIC0gMjYuNSAqIGR1cFNjYWxlO1xuICAgIGNvbnN0IGNhdml0eUNlbnRlclkgPSBncm91bmRZIC0gbWlsbFRhcmdldEggKiAwLjQ5O1xuICAgIGNvbnN0IHNsb3RSYWRpdXMgPSBNYXRoLm1heCgyMywgTWF0aC5taW4oMzUsIG1pbGxUYXJnZXRIICogMC4xMzUpKTtcbiAgICBjb25zdCBnZWFyU3ByaXRlU2NhbGUgPSAoc2xvdFJhZGl1cyAqIDIuMTIpIC8gMjQ3O1xuXG4gICAgaWYgKHRoaXMuZ2VhclNsb3RzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuZ2VhclNsb3RzWzBdO1xuICAgICAgcy53b3JsZFggPSBjYXZpdHlDZW50ZXJYO1xuICAgICAgcy53b3JsZFkgPSBjYXZpdHlDZW50ZXJZO1xuICAgICAgcy5yYWRpdXMgPSBzbG90UmFkaXVzO1xuICAgICAgcy5jb250YWluZXIuc2V0UG9zaXRpb24ocy53b3JsZFgsIHMud29ybGRZKTtcbiAgICAgIHMuZ2VhclNwcml0ZS5zZXRTY2FsZShnZWFyU3ByaXRlU2NhbGUpO1xuICAgICAgcy5nZWFyTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNXB4JyA6ICcyMHB4Jyk7XG4gICAgICB0aGlzLnNsb3RBcnJvd1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmdlYXJTbG90cy5sZW5ndGggPT09IDIpIHtcbiAgICAgIGNvbnN0IG9mZnNldCA9IHNsb3RSYWRpdXMgKiAxLjEyO1xuICAgICAgdGhpcy5nZWFyU2xvdHMuZm9yRWFjaCgocywgaWR4KSA9PiB7XG4gICAgICAgIHMud29ybGRYID0gY2F2aXR5Q2VudGVyWCArIChpZHggPT09IDAgPyAtb2Zmc2V0IDogb2Zmc2V0KTtcbiAgICAgICAgcy53b3JsZFkgPSBjYXZpdHlDZW50ZXJZO1xuICAgICAgICBzLnJhZGl1cyA9IHNsb3RSYWRpdXMgKiAwLjg4O1xuICAgICAgICBzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzLndvcmxkWCwgcy53b3JsZFkpO1xuICAgICAgICBzLmdlYXJTcHJpdGUuc2V0U2NhbGUoZ2VhclNwcml0ZVNjYWxlICogMC44OCk7XG4gICAgICAgIHMuZ2VhckxhYmVsLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnNsb3RBcnJvd1RleHQuc2V0UG9zaXRpb24oY2F2aXR5Q2VudGVyWCwgY2F2aXR5Q2VudGVyWSAtIHNsb3RSYWRpdXMgKiAxLjE1KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNHZWFyU2xvdFZpc3VhbHMoKTtcblxuICAgIC8vIE1pbGwgR2F0ZSAodXBwZXIgY2VudGVyKSArIExlZGdlciBCb2FyZCAoY2VudGVyKVxuICAgIGNvbnN0IGdhdGVTY2FsZSA9IE1hdGgubWluKCh1c2FibGVIICogMC40MikgLyAyNDEsICh3ICogMC4yMikgLyAyODApO1xuICAgIGNvbnN0IGdhdGVCb3R0b21ZID0gYmFubmVyWSArIDI2ICsgZ2F0ZVNjYWxlICogMjQxO1xuICAgIHRoaXMubWlsbEdhdGUuc2V0UG9zaXRpb24oY2VudGVyWCwgZ2F0ZUJvdHRvbVkpLnNldFNjYWxlKGdhdGVTY2FsZSk7XG5cbiAgICBjb25zdCBsZWRnZXJXID0gTWF0aC5tYXgoMTg1LCBNYXRoLm1pbigyNTYsIHcgKiAwLjI0KSk7XG4gICAgY29uc3QgbGVkZ2VyVG9wID0gZ2F0ZUJvdHRvbVkgKyA2O1xuICAgIGNvbnN0IGxlZGdlckggPSBNYXRoLm1heCgxNDUsIE1hdGgubWluKDIzOCwgZ3JvdW5kWSAtIGxlZGdlclRvcCArIDEyKSk7XG4gICAgY29uc3QgbGVkZ2VyWSA9IGxlZGdlclRvcCArIGxlZGdlckggKiAwLjU7XG4gICAgdGhpcy5sZWRnZXJDZW50ZXJQb3MgPSB7IHg6IGNlbnRlclgsIHk6IGxlZGdlclkgfTtcblxuICAgIHRoaXMubGVkZ2VyQ29udGFpbmVyLnNldFBvc2l0aW9uKGNlbnRlclgsIGxlZGdlclkpO1xuICAgIHRoaXMubGVkZ2VyQ29udGFpbmVyLnNldERhdGEoJ2JvYXJkVycsIGxlZGdlclcpO1xuICAgIHRoaXMubGVkZ2VyQ29udGFpbmVyLnNldERhdGEoJ2JvYXJkSCcsIGxlZGdlckgpO1xuXG4gICAgdGhpcy5sZWRnZXJCZy5jbGVhcigpO1xuICAgIHRoaXMubGVkZ2VyQmcuZmlsbFN0eWxlKDB4ZjZlOGM4LCAwLjk2KTtcbiAgICB0aGlzLmxlZGdlckJnLmZpbGxSb3VuZGVkUmVjdCgtbGVkZ2VyVyAvIDIsIC1sZWRnZXJIIC8gMiwgbGVkZ2VyVywgbGVkZ2VySCwgMTIpO1xuICAgIHRoaXMubGVkZ2VyQmcubGluZVN0eWxlKDQsIDB4NmI0MzIyLCAxKTtcbiAgICB0aGlzLmxlZGdlckJnLnN0cm9rZVJvdW5kZWRSZWN0KC1sZWRnZXJXIC8gMiwgLWxlZGdlckggLyAyLCBsZWRnZXJXLCBsZWRnZXJILCAxMik7XG4gICAgdGhpcy5sZWRnZXJCZy5saW5lU3R5bGUoMiwgMHhjODliNGIsIDAuOSk7XG4gICAgdGhpcy5sZWRnZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtbGVkZ2VyVyAvIDIgKyA1LCAtbGVkZ2VySCAvIDIgKyA1LCBsZWRnZXJXIC0gMTAsIGxlZGdlckggLSAxMCwgOCk7XG5cbiAgICB0aGlzLmxlZGdlckhlYWRlclRleHQuc2V0UG9zaXRpb24oMCwgLWxlZGdlckggLyAyICsgMjApLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcpO1xuICAgIHRoaXMubGVkZ2VyQ291bnRUZXh0LnNldFBvc2l0aW9uKDAsIC1sZWRnZXJIIC8gMiArIDM5KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLnJlbmRlckxlZGdlclJvd3MoKTtcblxuICAgIC8vIDUuIEJvdHRvbSBUcmF5cyAmIEFjdGlvbiBCdXR0b25zXG4gICAgY29uc3QgdHJheVkgPSBoIC0gdHJheUggKiAwLjUgLSA0O1xuICAgIGNvbnN0IHRyYXlCb3hIID0gY29tcGFjdCA/IDU0IDogNzA7XG4gICAgY29uc3QgYWNvcm5Db3VudCA9IHRoaXMuYWNvcm5CdXR0b25zLmxlbmd0aDtcbiAgICBjb25zdCBhY29yblNwYW4gPSBNYXRoLm1pbih3ICogMC4zNiwgYWNvcm5Db3VudCAqIChjb21wYWN0ID8gNDggOiA2NCkpO1xuICAgIGNvbnN0IGFjb3JuU3RhcnRYID0gbGVmdFggLSBhY29yblNwYW4gKiAwLjUgKyBhY29yblNwYW4gLyAoYWNvcm5Db3VudCAqIDIpO1xuICAgIGNvbnN0IGFjb3JuU2NhbGUgPSBjb21wYWN0ID8gMC4xOSA6IDAuMjU7XG5cbiAgICB0aGlzLmFjb3JuVHJheUJnLmNsZWFyKCk7XG4gICAgdGhpcy5hY29yblRyYXlCZy5maWxsU3R5bGUoMHgyZTFhMGMsIDAuODIpO1xuICAgIHRoaXMuYWNvcm5UcmF5QmcuZmlsbFJvdW5kZWRSZWN0KGxlZnRYIC0gYWNvcm5TcGFuICogMC41IC0gMTIsIHRyYXlZIC0gdHJheUJveEggLyAyLCBhY29yblNwYW4gKyAyNCwgdHJheUJveEgsIDE0KTtcbiAgICB0aGlzLmFjb3JuVHJheUJnLmxpbmVTdHlsZSgyLCAweGM4OWI0YiwgMC44NSk7XG4gICAgdGhpcy5hY29yblRyYXlCZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0WCAtIGFjb3JuU3BhbiAqIDAuNSAtIDEyLCB0cmF5WSAtIHRyYXlCb3hIIC8gMiwgYWNvcm5TcGFuICsgMjQsIHRyYXlCb3hILCAxNCk7XG5cbiAgICB0aGlzLmFjb3JuQnV0dG9ucy5mb3JFYWNoKChiLCBpKSA9PiB7XG4gICAgICBjb25zdCBieCA9IGFjb3JuU3RhcnRYICsgaSAqIChhY29yblNwYW4gLyBhY29ybkNvdW50KTtcbiAgICAgIGIuY29udGFpbmVyLnNldFBvc2l0aW9uKGJ4LCB0cmF5WSk7XG4gICAgICBiLnNwcml0ZS5zZXRTY2FsZShhY29yblNjYWxlKTtcbiAgICAgIGIubGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyM3B4Jyk7XG4gICAgICBiLmxhYmVsLnNldFkoY29tcGFjdCA/IDUgOiA3KTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGdlYXJDb3VudCA9IHRoaXMuZ2VhclRyYXlCdXR0b25zLmxlbmd0aDtcbiAgICBjb25zdCBnZWFyU3BhbiA9IE1hdGgubWluKHcgKiAwLjM2LCBnZWFyQ291bnQgKiAoY29tcGFjdCA/IDUwIDogNjYpKTtcbiAgICBjb25zdCBnZWFyU3RhcnRYID0gcmlnaHRYIC0gZ2VhclNwYW4gKiAwLjUgKyBnZWFyU3BhbiAvIChnZWFyQ291bnQgKiAyKTtcbiAgICBjb25zdCBnZWFyVHJheVNjYWxlID0gY29tcGFjdCA/IDAuMjAgOiAwLjI2O1xuXG4gICAgdGhpcy5nZWFyVHJheUJnLmNsZWFyKCk7XG4gICAgdGhpcy5nZWFyVHJheUJnLmZpbGxTdHlsZSgweDJlMWEwYywgMC44Mik7XG4gICAgdGhpcy5nZWFyVHJheUJnLmZpbGxSb3VuZGVkUmVjdChyaWdodFggLSBnZWFyU3BhbiAqIDAuNSAtIDEyLCB0cmF5WSAtIHRyYXlCb3hIIC8gMiwgZ2VhclNwYW4gKyAyNCwgdHJheUJveEgsIDE0KTtcbiAgICB0aGlzLmdlYXJUcmF5QmcubGluZVN0eWxlKDIsIDB4Yzg5YjRiLCAwLjg1KTtcbiAgICB0aGlzLmdlYXJUcmF5Qmcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYIC0gZ2VhclNwYW4gKiAwLjUgLSAxMiwgdHJheVkgLSB0cmF5Qm94SCAvIDIsIGdlYXJTcGFuICsgMjQsIHRyYXlCb3hILCAxNCk7XG5cbiAgICB0aGlzLmdlYXJUcmF5QnV0dG9ucy5mb3JFYWNoKChiLCBpKSA9PiB7XG4gICAgICBjb25zdCBneCA9IGdlYXJTdGFydFggKyBpICogKGdlYXJTcGFuIC8gZ2VhckNvdW50KTtcbiAgICAgIGIuaG9tZVggPSBneDtcbiAgICAgIGIuaG9tZVkgPSB0cmF5WTtcbiAgICAgIGIuY29udGFpbmVyLnNldFBvc2l0aW9uKGd4LCB0cmF5WSk7XG4gICAgICBiLnNwcml0ZS5zZXRTY2FsZShnZWFyVHJheVNjYWxlKTtcbiAgICAgIGIubGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBUZXN0IE1pbGwgYnV0dG9uIGNlbnRlcmVkIGluIGJvdHRvbSBzdHJpcFxuICAgIHRoaXMudGVzdEJ0bi5zZXRQb3NpdGlvbihjZW50ZXJYLCB0cmF5WSkuc2V0U2NhbGUoY29tcGFjdCA/IDAuODQgOiAxKTtcbiAgICB0aGlzLmRyb3BUaHJlZUJ0blxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRYLCBncm91bmRZICsgKGNvbXBhY3QgPyA2IDogMTApKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjc4IDogMC45KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgR2Vhck9wLCBPcFR5cGUsIFN0YWdlQ29uZmlnLCBVcGdyYWRlRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIG1ha2VHZWFyKG9wOiBPcFR5cGUsIHZhbHVlOiBudW1iZXIpOiBHZWFyT3Age1xuICByZXR1cm4ge1xuICAgIGlkOiBgJHtvcH0ke3ZhbHVlfWAsXG4gICAgb3AsXG4gICAgdmFsdWUsXG4gICAgbGFiZWw6IGAke29wfSAke3ZhbHVlfWAsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseU9wZXJhdGlvbihpbnB1dDogbnVtYmVyLCBvcDogT3BUeXBlLCB2YWx1ZTogbnVtYmVyKTogbnVtYmVyIHtcbiAgc3dpdGNoIChvcCkge1xuICAgIGNhc2UgJysnOlxuICAgICAgcmV0dXJuIGlucHV0ICsgdmFsdWU7XG4gICAgY2FzZSAnLSc6XG4gICAgICByZXR1cm4gaW5wdXQgLSB2YWx1ZTtcbiAgICBjYXNlICdcdTAwRDcnOlxuICAgICAgcmV0dXJuIGlucHV0ICogdmFsdWU7XG4gICAgY2FzZSAnXHUwMEY3JzpcbiAgICAgIHJldHVybiBNYXRoLnJvdW5kKChpbnB1dCAvIHZhbHVlKSAqIDEwMCkgLyAxMDA7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlUnVsZShcbiAgaW5wdXQ6IG51bWJlcixcbiAgc3RlcHM6IEFycmF5PHsgb3A6IE9wVHlwZTsgdmFsdWU6IG51bWJlciB9IHwgbnVsbD4sXG4pOiBudW1iZXIgfCBudWxsIHtcbiAgbGV0IGFjYyA9IGlucHV0O1xuICBsZXQgaGFzU3RlcCA9IGZhbHNlO1xuICBmb3IgKGNvbnN0IHN0ZXAgb2Ygc3RlcHMpIHtcbiAgICBpZiAoIXN0ZXApIHJldHVybiBudWxsO1xuICAgIGhhc1N0ZXAgPSB0cnVlO1xuICAgIGFjYyA9IGFwcGx5T3BlcmF0aW9uKGFjYywgc3RlcC5vcCwgc3RlcC52YWx1ZSk7XG4gIH1cbiAgcmV0dXJuIGhhc1N0ZXAgPyBhY2MgOiBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0UnVsZVN0ZXBzKHN0ZXBzOiBBcnJheTx7IG9wOiBPcFR5cGU7IHZhbHVlOiBudW1iZXIgfT4pOiBzdHJpbmcge1xuICByZXR1cm4gc3RlcHMubWFwKChzKSA9PiBgJHtzLm9wfSAke3MudmFsdWV9YCkuam9pbignICwgdGhlbiAnKTtcbn1cblxuZXhwb3J0IGNvbnN0IFNUQUdFUzogU3RhZ2VDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdUaGUgQWNvcm4gQWRkZXInLFxuICAgIHN1YnRpdGxlOiAnT25lIGhpZGRlbiBicmFzcyBnZWFyIHR1cm5zIGVhY2ggYWNvcm4uJyxcbiAgICBzbG90czogMSxcbiAgICBoaWRkZW5SdWxlOiBbeyBvcDogJysnLCB2YWx1ZTogNSB9XSxcbiAgICBhY29ybklucHV0czogWzEsIDIsIDMsIDQsIDUsIDhdLFxuICAgIG1pblRlc3RzUmVxdWlyZWQ6IDMsXG4gICAgZ2VhclRyYXk6IFtcbiAgICAgIG1ha2VHZWFyKCcrJywgMiksXG4gICAgICBtYWtlR2VhcignKycsIDMpLFxuICAgICAgbWFrZUdlYXIoJysnLCA0KSxcbiAgICAgIG1ha2VHZWFyKCcrJywgNSksXG4gICAgICBtYWtlR2VhcignXHUwMEQ3JywgMiksXG4gICAgICBtYWtlR2VhcignLScsIDEpLFxuICAgIF0sXG4gICAgZ3JhaW5SZXdhcmQ6IDIwLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1RyaXBsZSBHcmFpbiBNaWxsJyxcbiAgICBzdWJ0aXRsZTogJ1dhdGNoIGhvdyBmYXN0IHRoZSBvdXRwdXQgdG9rZW5zIGdyb3chJyxcbiAgICBzbG90czogMSxcbiAgICBoaWRkZW5SdWxlOiBbeyBvcDogJ1x1MDBENycsIHZhbHVlOiAzIH1dLFxuICAgIGFjb3JuSW5wdXRzOiBbMSwgMiwgMywgNCwgNSwgN10sXG4gICAgbWluVGVzdHNSZXF1aXJlZDogMyxcbiAgICBnZWFyVHJheTogW1xuICAgICAgbWFrZUdlYXIoJysnLCAzKSxcbiAgICAgIG1ha2VHZWFyKCcrJywgNiksXG4gICAgICBtYWtlR2VhcignXHUwMEQ3JywgMiksXG4gICAgICBtYWtlR2VhcignXHUwMEQ3JywgMyksXG4gICAgICBtYWtlR2VhcignXHUwMEQ3JywgNCksXG4gICAgICBtYWtlR2VhcignLScsIDIpLFxuICAgIF0sXG4gICAgZ3JhaW5SZXdhcmQ6IDI1LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0RvdWJsZSAmIERhc2gnLFxuICAgIHN1YnRpdGxlOiAnVHdvIGdlYXJzIHdvcmsgaW4gb3JkZXI6IFN0ZXAgMSwgdGhlbiBTdGVwIDIuJyxcbiAgICBzbG90czogMixcbiAgICBoaWRkZW5SdWxlOiBbXG4gICAgICB7IG9wOiAnXHUwMEQ3JywgdmFsdWU6IDIgfSxcbiAgICAgIHsgb3A6ICcrJywgdmFsdWU6IDEgfSxcbiAgICBdLFxuICAgIGFjb3JuSW5wdXRzOiBbMSwgMiwgMywgNCwgNSwgMTBdLFxuICAgIG1pblRlc3RzUmVxdWlyZWQ6IDMsXG4gICAgZ2VhclRyYXk6IFtcbiAgICAgIG1ha2VHZWFyKCdcdTAwRDcnLCAyKSxcbiAgICAgIG1ha2VHZWFyKCdcdTAwRDcnLCAzKSxcbiAgICAgIG1ha2VHZWFyKCcrJywgMSksXG4gICAgICBtYWtlR2VhcignKycsIDIpLFxuICAgICAgbWFrZUdlYXIoJysnLCAzKSxcbiAgICAgIG1ha2VHZWFyKCctJywgMSksXG4gICAgXSxcbiAgICBncmFpblJld2FyZDogMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnVGhyZWVmb2xkIFRyaW0nLFxuICAgIHN1YnRpdGxlOiAnTXVsdGlwbHkgZmlyc3QsIHRoZW4gdHJpbSBhIGxpdHRsZSBvZmYuJyxcbiAgICBzbG90czogMixcbiAgICBoaWRkZW5SdWxlOiBbXG4gICAgICB7IG9wOiAnXHUwMEQ3JywgdmFsdWU6IDMgfSxcbiAgICAgIHsgb3A6ICctJywgdmFsdWU6IDIgfSxcbiAgICBdLFxuICAgIGFjb3JuSW5wdXRzOiBbMSwgMiwgMywgNCwgNSwgOF0sXG4gICAgbWluVGVzdHNSZXF1aXJlZDogMyxcbiAgICBnZWFyVHJheTogW1xuICAgICAgbWFrZUdlYXIoJ1x1MDBENycsIDIpLFxuICAgICAgbWFrZUdlYXIoJ1x1MDBENycsIDMpLFxuICAgICAgbWFrZUdlYXIoJ1x1MDBENycsIDQpLFxuICAgICAgbWFrZUdlYXIoJysnLCAyKSxcbiAgICAgIG1ha2VHZWFyKCctJywgMSksXG4gICAgICBtYWtlR2VhcignLScsIDIpLFxuICAgIF0sXG4gICAgZ3JhaW5SZXdhcmQ6IDM1LFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ1F1YWRydXBsZSBIYXJ2ZXN0JyxcbiAgICBzdWJ0aXRsZTogJ0JpZyBqdW1wcyBiZXR3ZWVuIG91dHB1dHMgbWVhbiBhIHN0cm9uZyBtdWx0aXBsaWVyLicsXG4gICAgc2xvdHM6IDIsXG4gICAgaGlkZGVuUnVsZTogW1xuICAgICAgeyBvcDogJ1x1MDBENycsIHZhbHVlOiA0IH0sXG4gICAgICB7IG9wOiAnKycsIHZhbHVlOiAzIH0sXG4gICAgXSxcbiAgICBhY29ybklucHV0czogWzEsIDIsIDMsIDQsIDUsIDEwXSxcbiAgICBtaW5UZXN0c1JlcXVpcmVkOiAzLFxuICAgIGdlYXJUcmF5OiBbXG4gICAgICBtYWtlR2VhcignXHUwMEQ3JywgMiksXG4gICAgICBtYWtlR2VhcignXHUwMEQ3JywgMyksXG4gICAgICBtYWtlR2VhcignXHUwMEQ3JywgNCksXG4gICAgICBtYWtlR2VhcignKycsIDIpLFxuICAgICAgbWFrZUdlYXIoJysnLCAzKSxcbiAgICAgIG1ha2VHZWFyKCcrJywgNSksXG4gICAgXSxcbiAgICBncmFpblJld2FyZDogNDAsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnSGFsZi1TdHJlYW0gSG9wcGVyJyxcbiAgICBzdWJ0aXRsZTogJ0V2ZW4gYWNvcm5zIHNwbGl0IGNsZWFubHkgYmVmb3JlIHRoZSBzZWNvbmQgZ2VhciEnLFxuICAgIHNsb3RzOiAyLFxuICAgIGhpZGRlblJ1bGU6IFtcbiAgICAgIHsgb3A6ICdcdTAwRjcnLCB2YWx1ZTogMiB9LFxuICAgICAgeyBvcDogJysnLCB2YWx1ZTogNCB9LFxuICAgIF0sXG4gICAgYWNvcm5JbnB1dHM6IFsyLCA0LCA2LCA4LCAxMCwgMTJdLFxuICAgIG1pblRlc3RzUmVxdWlyZWQ6IDMsXG4gICAgZ2VhclRyYXk6IFtcbiAgICAgIG1ha2VHZWFyKCdcdTAwRjcnLCAyKSxcbiAgICAgIG1ha2VHZWFyKCdcdTAwRDcnLCAyKSxcbiAgICAgIG1ha2VHZWFyKCcrJywgMiksXG4gICAgICBtYWtlR2VhcignKycsIDMpLFxuICAgICAgbWFrZUdlYXIoJysnLCA0KSxcbiAgICAgIG1ha2VHZWFyKCctJywgMiksXG4gICAgXSxcbiAgICBncmFpblJld2FyZDogNTAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERVM6IFVwZ3JhZGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAncG9saXNoZWRfY29ncycsXG4gICAgbmFtZTogJ1BvbGlzaGVkIEJyYXNzIENvZ3MnLFxuICAgIGRlc2NyaXB0aW9uOiAnR2VhcnMgc3BpbiBmYXN0ZXIgd2l0aCBhIGdvbGRlbiBzaGltbWVyIGR1cmluZyBtaWxsIHRlc3RzLicsXG4gICAgY29zdDogMjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hpbnRfZ2xhc3MnLFxuICAgIG5hbWU6IFwiTWlsbHdyaWdodCdzIEhpbnQgR2xhc3NcIixcbiAgICBkZXNjcmlwdGlvbjogJ0FkZHMgYSBIaW50IGJ1dHRvbiB0aGF0IHJldmVhbHMgb25lIGdlYXIgb2YgdGhlIGhpZGRlbiBydWxlLicsXG4gICAgY29zdDogMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2F1dG9fZmVlZGVyJyxcbiAgICBuYW1lOiAnQXV0by1BY29ybiBGZWVkZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnQWRkcyBhIFwiRHJvcCAzXCIgYnV0dG9uIHRvIHRlc3QgdGhyZWUgYWNvcm5zIGF0IG9uY2UuJyxcbiAgICBjb3N0OiA0MCxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzQsXG4gIHNmeFZvbHVtZTogMC43MixcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdhcml0aG1ldGljX21pbGxfbXV0ZWQnLFxuICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxufSk7XG5cbmxldCBsb2FkZWQgPSBmYWxzZTtcbmxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBpbml0QXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChsb2FkZWQpIHJldHVybjtcbiAgbG9hZGVkID0gdHJ1ZTtcbiAgYXdhaXQgYXVkaW8ubG9hZCh7XG4gICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV93b29kbGFuZF9taWxsLm1wMycsXG4gICAgZHJvcDogJ2Fzc2V0cy9hdWRpby9zZnhfZHJvcC53YXYnLFxuICAgIGdlYXJTbmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9nZWFyX3NuYXAud2F2JyxcbiAgICBnZWFyVGljazogJ2Fzc2V0cy9hdWRpby9zZnhfZ2Vhcl90aWNrLndhdicsXG4gICAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gICAgc21va2U6ICdhc3NldHMvYXVkaW8vc2Z4X3Ntb2tlLndhdicsXG4gICAgZ2F0ZU9wZW46ICdhc3NldHMvYXVkaW8vc2Z4X2dhdGVfb3Blbi53YXYnLFxuICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFiZ21TdGFydGVkKSB7XG4gICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheURyb3AoKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXlTZngoJ2Ryb3AnLCB7IHZvbHVtZTogMC44LCBqaXR0ZXI6IDAuMDggfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5R2VhclNuYXAoKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXlTZngoJ2dlYXJTbmFwJywgeyB2b2x1bWU6IDAuODUsIGppdHRlcjogMC4wNiB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlHZWFyVGljaygpOiB2b2lkIHtcbiAgYXVkaW8ucGxheVNmeCgnZ2VhclRpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjEsIG1pbkdhcE1zOiA3MCB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlTdGFtcCgpOiB2b2lkIHtcbiAgYXVkaW8ucGxheVNmeCgnc3RhbXAnLCB7IHZvbHVtZTogMC44NSwgaml0dGVyOiAwLjA1IH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheVNtb2tlKCk6IHZvaWQge1xuICBhdWRpby5wbGF5U2Z4KCdzbW9rZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheUdhdGVPcGVuKCk6IHZvaWQge1xuICBhdWRpby5wbGF5U2Z4KCdnYXRlT3BlbicsIHsgdm9sdW1lOiAwLjkyIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheUNsaWNrKCk6IHZvaWQge1xuICBhdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDYgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgcmV0dXJuIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIGF1ZGlvLnNldE11dGVkKG11dGVkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gIHJldHVybiBhdWRpby5pc011dGVkKCk7XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEsIFVwZ3JhZGVJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgU1RBR0VTIH0gZnJvbSAnLi9sZXZlbHMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdhcml0aG1ldGljX21pbGxfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjdXJyZW50U3RhZ2VJbmRleDogMCxcbiAgdW5sb2NrZWRTdGFnZUluZGV4OiAwLFxuICBnb2xkZW5HcmFpbjogMCxcbiAgY29tcGxldGVkU3RhZ2VzOiBbXSxcbiAgdXBncmFkZXM6IFtdLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBWQUxJRF9VUEdSQURFUyA9IG5ldyBTZXQ8VXBncmFkZUlkPihbJ3BvbGlzaGVkX2NvZ3MnLCAnYXV0b19mZWVkZXInLCAnaGludF9nbGFzcyddKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRNaWxsU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZFN0YWdlczogW10sIHVwZ3JhZGVzOiBbXSB9O1xuICB9XG4gIGNvbnN0IG1heFN0YWdlID0gU1RBR0VTLmxlbmd0aCAtIDE7XG4gIGNvbnN0IGN1cnJlbnRTdGFnZUluZGV4ID0gTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50U3RhZ2VJbmRleClcbiAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKG1heFN0YWdlLCBNYXRoLmZsb29yKHJhdy5jdXJyZW50U3RhZ2VJbmRleCBhcyBudW1iZXIpKSlcbiAgICA6IDA7XG4gIGNvbnN0IHVubG9ja2VkU3RhZ2VJbmRleCA9IE51bWJlci5pc0Zpbml0ZShyYXcudW5sb2NrZWRTdGFnZUluZGV4KVxuICAgID8gTWF0aC5tYXgoY3VycmVudFN0YWdlSW5kZXgsIE1hdGgubWluKG1heFN0YWdlLCBNYXRoLmZsb29yKHJhdy51bmxvY2tlZFN0YWdlSW5kZXggYXMgbnVtYmVyKSkpXG4gICAgOiBjdXJyZW50U3RhZ2VJbmRleDtcbiAgY29uc3QgZ29sZGVuR3JhaW4gPSBOdW1iZXIuaXNGaW5pdGUocmF3LmdvbGRlbkdyYWluKVxuICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyYXcuZ29sZGVuR3JhaW4gYXMgbnVtYmVyKSlcbiAgICA6IDA7XG4gIGNvbnN0IGNvbXBsZXRlZFN0YWdlcyA9IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZFN0YWdlcylcbiAgICA/IHJhdy5jb21wbGV0ZWRTdGFnZXMuZmlsdGVyKChuKTogbiBpcyBudW1iZXIgPT4gTnVtYmVyLmlzRmluaXRlKG4pICYmIG4gPj0gMCAmJiBuIDw9IG1heFN0YWdlKVxuICAgIDogW107XG4gIGNvbnN0IHVwZ3JhZGVzID0gQXJyYXkuaXNBcnJheShyYXcudXBncmFkZXMpXG4gICAgPyByYXcudXBncmFkZXMuZmlsdGVyKCh1KTogdSBpcyBVcGdyYWRlSWQgPT4gdHlwZW9mIHUgPT09ICdzdHJpbmcnICYmIFZBTElEX1VQR1JBREVTLmhhcyh1IGFzIFVwZ3JhZGVJZCkpXG4gICAgOiBbXTtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY3VycmVudFN0YWdlSW5kZXgsXG4gICAgdW5sb2NrZWRTdGFnZUluZGV4LFxuICAgIGdvbGRlbkdyYWluLFxuICAgIGNvbXBsZXRlZFN0YWdlczogQXJyYXkuZnJvbShuZXcgU2V0KGNvbXBsZXRlZFN0YWdlcykpLFxuICAgIHVwZ3JhZGVzOiBBcnJheS5mcm9tKG5ldyBTZXQodXBncmFkZXMpKSxcbiAgICBtdXRlZDogQm9vbGVhbihyYXcubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZU1pbGxTYXZlKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGFydEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBnZXRTbmFwc2hvdCgpLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAga2V5OiBTQVZFX0tFWSxcbiAgfSk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VuQixXQUFTLFNBQVMsSUFBWSxPQUF1QjtBQUNuRCxXQUFPO0FBQUEsTUFDTCxJQUFJLEdBQUcsRUFBRSxHQUFHLEtBQUs7QUFBQSxNQUNqQjtBQUFBLE1BQ0E7QUFBQSxNQUNBLE9BQU8sR0FBRyxFQUFFLElBQUksS0FBSztBQUFBLElBQ3ZCO0FBQUEsRUFDRjtBQUVPLFdBQVMsZUFBZSxPQUFlLElBQVksT0FBdUI7QUFDL0UsWUFBUSxJQUFJO0FBQUEsTUFDVixLQUFLO0FBQ0gsZUFBTyxRQUFRO0FBQUEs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LElBQUk7QUFBQSxNQUN6QixPQUFPO0FBQ0wsY0FBTSxVQUFVLE1BQU0sYUFBYSxHQUFHLElBQUk7QUFBQSxNQUM1QztBQUFBLElBQ0YsQ0FBQztBQUdELGtCQUFjLE9BQU8sRUFBRSxHQUFHLFNBQVMsRUFBRTtBQUdyQyxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU87QUFBQSxVQUNMLFFBQVE7QUFBQSxVQUNSLE9BQU8sU0FBUztBQUFBLFVBQ2hCLGFBQWEsU0FBUztBQUFBLFVBQ3RCLFlBQVksTUFBTTtBQUFBLFVBQ2xCLFdBQVcsTUFBTSxhQUFhO0FBQUEsVUFDOUIsYUFBYSxNQUFNLE9BQU87QUFBQSxVQUMxQixjQUFjLE1BQU0sYUFBYSxJQUFJLENBQUMsTUFBTSxHQUFHLE1BQU0sSUFBSTtBQUFBLFVBQ3pELFVBQVUsTUFBTTtBQUFBLFVBQ2hCLE9BQU87QUFBQSxVQUNQLFFBQVEsTUFBTSxzQkFBc0I7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZUFBSyxLQUFLLEtBQUssWUFBWSxJQUFJLEtBQUssSUFBSSxNQUFNLE1BQU8sR0FBRztBQUFBLFFBQzFEO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTSxNQUFNLFdBQVc7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGFBQUssTUFBTSxPQUFPLFdBQVc7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsVUFBVSxPQUFlO0FBQ3ZCLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFdBQVcsUUFBZ0IsV0FBb0I7QUFDN0MsY0FBTSxXQUFXLFFBQVEsU0FBUztBQUFBLE1BQ3BDO0FBQUEsTUFDQSxXQUFXO0FBQ1QsY0FBTSxTQUFTO0FBQUEsTUFDakI7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLE1BQU0sYUFBYSxPQUFPLFNBQVMsR0FBRztBQUN4QyxnQkFBTSxVQUFVLE1BQU0sYUFBYSxHQUFHLElBQUk7QUFBQSxRQUM1QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAibG9hZGVkIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
