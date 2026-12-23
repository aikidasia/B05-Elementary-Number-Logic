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

  // ../tmp/pf-build-phaser-shim-mpwW2G/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-mpwW2G/phaser-global-shim.cjs"(exports, module) {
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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/bgm_launchpad.mp3",
    click: "assets/audio/sfx_click.wav",
    slide_tick: "assets/audio/sfx_slide_tick.wav",
    crest_ping: "assets/audio/sfx_crest_ping.wav",
    roll_snap: "assets/audio/sfx_roll_snap.wav",
    launch: "assets/audio/sfx_launch.wav",
    orbit_success: "assets/audio/sfx_orbit_success.wav",
    sputter_fail: "assets/audio/sfx_sputter_fail.wav",
    overshoot_fail: "assets/audio/sfx_overshoot_fail.wav",
    comms_beep: "assets/audio/sfx_comms_beep.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "rounding_rocket_fuel_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(AUDIO_TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      void this.mgr.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 450 });
        }
      });
    }
    play(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/scenes/LaunchpadScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/missions.ts
  function formatNum(n) {
    return n.toLocaleString("en-US");
  }
  function roundWholeNumber(value, place) {
    return Math.floor((value + place / 2) / place) * place;
  }
  function makeMission(index, rawValue, place) {
    const lower = Math.floor(rawValue / place) * place;
    const upper = lower + place;
    const midpoint = lower + place / 2;
    const correct = roundWholeNumber(rawValue, place);
    return {
      index,
      place,
      rawValue,
      lower,
      midpoint,
      upper,
      correct,
      isExactMidpoint: rawValue === midpoint,
      label: `ROUND TO NEAREST ${formatNum(place)}`
    };
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function buildMissionTour() {
    const specs = [
      // M1: Nearest 10 (rolls left)
      { raw: pick([23, 42, 63, 74, 82]), place: 10 },
      // M2: Nearest 10 (rolls right)
      { raw: pick([37, 48, 59, 67, 88]), place: 10 },
      // M3: Nearest 10 (EXACT MIDPOINT -> snaps UP!)
      { raw: pick([25, 35, 55, 65, 85]), place: 10 },
      // M4: Nearest 100 (rolls left)
      { raw: pick([220, 330, 440, 625, 738]), place: 100 },
      // M5: Nearest 100 (rolls right)
      { raw: pick([270, 380, 465, 582, 790]), place: 100 },
      // M6: Nearest 100 (EXACT MIDPOINT -> snaps UP!)
      { raw: pick([250, 350, 450, 650, 850]), place: 100 },
      // M7: Nearest 1,000 (clear up or down)
      { raw: pick([2300, 3250, 4780, 5820, 6340]), place: 1e3 },
      // M8: Nearest 1,000 (EXACT MIDPOINT -> snaps UP!)
      { raw: pick([1500, 2500, 3500, 4500, 6500]), place: 1e3 },
      // M9: Mixed mastery (boundary roll-up or tricky 100s)
      { raw: pick([960, 1240, 1870, 2950]), place: 100 },
      // M10: Grand Finale (close to midpoint or 1,000s midpoint)
      { raw: pick([3490, 5500, 7480, 8500]), place: 1e3 }
    ];
    return specs.map((s, idx) => makeMission(idx + 1, s.raw, s.place));
  }
  function buildDispatcherFeedback(mission, chosenBenchmark) {
    const outcome = chosenBenchmark < mission.correct ? "sputter" : "overshoot";
    const badge = outcome === "sputter" ? "SPUTTERED SHORT" : "OVERSHOT ORBIT";
    const rawStr = formatNum(mission.rawValue);
    const midStr = formatNum(mission.midpoint);
    const lowerStr = formatNum(mission.lower);
    const upperStr = formatNum(mission.upper);
    const placeStr = formatNum(mission.place);
    let quote;
    if (mission.isExactMidpoint) {
      quote = `Hold it, Officer! ${rawStr} sits right on the midpoint crest! Exact midpoints ALWAYS snap UP and roll right into ${upperStr} L!`;
    } else if (outcome === "sputter") {
      quote = `Not enough fuel! ${rawStr} is past the midpoint ${midStr}, so it crests the hill and rolls RIGHT to ${upperStr} L \u2014 not ${lowerStr} L!`;
    } else {
      quote = `Whoa, too much thrust! ${rawStr} is below the midpoint ${midStr}, so it rolls LEFT down the hill to ${lowerStr} L \u2014 not ${upperStr} L!`;
    }
    const ruleText = mission.isExactMidpoint ? `${rawStr} = midpoint ${midStr} \u2192 rounds UP to ${upperStr} (nearest ${placeStr})` : mission.rawValue > mission.midpoint ? `${rawStr} > midpoint ${midStr} \u2192 rounds UP to ${upperStr} (nearest ${placeStr})` : `${rawStr} < midpoint ${midStr} \u2192 rounds DOWN to ${lowerStr} (nearest ${placeStr})`;
    return {
      outcome,
      badge,
      quote,
      formula: ruleText
    };
  }

  // src/scenes/LaunchpadScene.ts
  var LaunchpadScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    highScore = 0;
    // Game state
    screen = "title";
    phase = "ready";
    missions = [];
    missionIdx = 0;
    score = 0;
    streak = 0;
    orbitsHit = 0;
    perfectSnaps = 0;
    lastOutcome = "none";
    retryCountForMission = 0;
    // Hill & canister interaction state
    zoom = 1;
    targetZoom = 1;
    zoomCenter = 0.5;
    canisterOnHill = false;
    isDraggingCanister = false;
    dragMoved = false;
    placedU = 0.5;
    // normalized [0, 1] along lower..upper
    rollU = 0.5;
    rollVel = 0;
    chosenTank = "left";
    chosenBenchmark = 0;
    leftTankFill = 0;
    rightTankFill = 0;
    rocketFuelFill = 0;
    pumpProgress = 0;
    launchElapsed = 0;
    successTimer = 0;
    lastTickStep = -1;
    crestPinged = false;
    idleTime = 0;
    padShake = 0;
    // Layout
    m;
    // Visual objects
    bgImage;
    worldGfx;
    gantrySprite;
    rocketSprite;
    officerSprite;
    canisterSprite;
    fxGfx;
    consoleGfx;
    hudGfx;
    // Text objects
    hudMissionText;
    hudTargetText;
    hudScoreText;
    hudStreakText;
    muteBtnBg;
    muteBtnText;
    rawTitleText;
    rawValueText;
    gaugeLabelText;
    zoomValText;
    zoomOutHit;
    zoomInHit;
    zoomOutLabel;
    zoomInLabel;
    leftTankLabel;
    rightTankLabel;
    midCrestLabel;
    leftSlopeHint;
    rightSlopeHint;
    canisterValueBadge;
    promptHintText;
    orbitTagText;
    dropBtnHit;
    dropBtnLabel;
    floatText;
    tickLabels = [];
    // Particles
    particles = [];
    // Keyboard & gamepad
    cursors;
    keyA;
    keyD;
    keySpace;
    keyEnter;
    gamepadPrevA = false;
    gamepadPrevLB = false;
    gamepadPrevRB = false;
    // Resize listener bound reference for clean shutdown
    boundOnResize;
    constructor() {
      super({ key: "LaunchpadScene" });
    }
    configure(audio, callbacks, initialHighScore) {
      this.audio = audio;
      this.callbacks = callbacks;
      this.highScore = initialHighScore;
    }
    setHighScore(hs) {
      this.highScore = Math.max(this.highScore, hs);
    }
    preload() {
      this.load.image("launchpad_bg", "assets/backgrounds/launchpad_bg.png");
      this.load.image("rocket", "assets/sprites/rocket.png");
      this.load.image("fuel_officer", "assets/sprites/fuel_officer.png");
      this.load.image("gantry_tower", "assets/sprites/gantry_tower.png");
      this.load.image("fuel_canister", "assets/sprites/fuel_canister.png");
    }
    create() {
      this.screen = "title";
      this.phase = "ready";
      this.missions = buildMissionTour();
      this.missionIdx = 0;
      this.score = 0;
      this.streak = 0;
      this.orbitsHit = 0;
      this.perfectSnaps = 0;
      this.lastOutcome = "none";
      this.chosenTank = "left";
      this.chosenBenchmark = 0;
      this.particles = [];
      this.tickLabels = [];
      this.bgImage = this.add.image(0, 0, "launchpad_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.worldGfx = this.add.graphics().setDepth(2);
      this.gantrySprite = this.add.image(0, 0, "gantry_tower").setOrigin(0.5, 1).setDepth(4);
      this.rocketSprite = this.add.image(0, 0, "rocket").setOrigin(0.5, 1).setDepth(6);
      this.officerSprite = this.add.image(0, 0, "fuel_officer").setOrigin(0.5, 1).setDepth(8);
      this.fxGfx = this.add.graphics().setDepth(7);
      this.consoleGfx = this.add.graphics().setDepth(10);
      this.hudGfx = this.add.graphics().setDepth(20);
      this.canisterSprite = this.add.image(0, 0, "fuel_canister").setOrigin(0.5, 0.5).setDepth(15);
      const monoBold = (size, color = "#f5ebd6") => ({
        fontFamily: "SpaceMono, monospace",
        fontStyle: "bold",
        fontSize: `${size}px`,
        color
      });
      const displayBold = (size, color = "#f5ebd6") => ({
        fontFamily: "ChakraPetch, sans-serif",
        fontStyle: "bold",
        fontSize: `${size}px`,
        color
      });
      this.hudMissionText = this.add.text(0, 0, "MISSION 1/10", monoBold(15, "#4ce0d2")).setDepth(22);
      this.hudTargetText = this.add.text(0, 0, "ROUND TO NEAREST 10", displayBold(18, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(22);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", monoBold(15, "#f5b82e")).setOrigin(1, 0.5).setDepth(22);
      this.hudStreakText = this.add.text(0, 0, "STREAK 0", monoBold(14, "#3ddc84")).setOrigin(1, 0.5).setDepth(22);
      this.muteBtnBg = this.add.rectangle(0, 0, 76, 44, 2047052, 0.95).setStrokeStyle(2, 2402462).setDepth(21).setInteractive({ useHandCursor: true });
      this.muteBtnText = this.add.text(0, 0, "AUDIO", monoBold(13, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(22);
      this.muteBtnBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "AUDIO");
        this.muteBtnBg.setStrokeStyle(2, muted ? 15751720 : 2402462);
        if (!muted) this.audio.play("click");
      });
      this.rawTitleText = this.add.text(0, 0, "RAW TELEMETRY", monoBold(12, "#4ce0d2")).setDepth(14);
      this.rawValueText = this.add.text(0, 0, "47 L", monoBold(26, "#f5b82e")).setDepth(14);
      this.gaugeLabelText = this.add.text(0, 0, "MIDPOINT PROXIMITY", monoBold(11, "#d6c8ad")).setOrigin(0.5, 0.5).setDepth(14);
      this.zoomOutHit = this.add.rectangle(0, 0, 44, 44, 1717830, 1).setStrokeStyle(2, 5038290).setDepth(14).setInteractive({ useHandCursor: true });
      this.zoomOutLabel = this.add.text(0, 0, "\u2212", displayBold(22, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(15);
      this.zoomInHit = this.add.rectangle(0, 0, 44, 44, 1717830, 1).setStrokeStyle(2, 5038290).setDepth(14).setInteractive({ useHandCursor: true });
      this.zoomInLabel = this.add.text(0, 0, "+", displayBold(22, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(15);
      this.zoomValText = this.add.text(0, 0, "1.0\xD7", monoBold(13, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(15);
      this.zoomOutHit.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        this.adjustZoom(-0.25);
      });
      this.zoomInHit.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        this.adjustZoom(0.25);
      });
      this.leftTankLabel = this.add.text(0, 0, "40 L", monoBold(16, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(14);
      this.rightTankLabel = this.add.text(0, 0, "50 L", monoBold(16, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(14);
      this.midCrestLabel = this.add.text(0, 0, "MIDPOINT 45", monoBold(12, "#3ddc84")).setOrigin(0.5, 1).setDepth(14);
      this.leftSlopeHint = this.add.text(0, 0, "\u2190 ROLLS LEFT", monoBold(11, "#f5b82e")).setOrigin(0.5, 0.5).setDepth(13);
      this.rightSlopeHint = this.add.text(0, 0, "ROLLS RIGHT \u2192", monoBold(11, "#3ddc84")).setOrigin(0.5, 0.5).setDepth(13);
      this.canisterValueBadge = this.add.text(0, 0, "47 L", monoBold(15, "#0f1b24")).setOrigin(0.5, 0.5).setBackgroundColor("#f5b82e").setPadding(6, 3, 6, 3).setDepth(16);
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const hintCopy = isCoarse ? "Drag fuel onto the hill or tap a tick, then tap DROP & FUEL" : "Drag fuel onto the hill (or click a tick & press DROP & FUEL)";
      this.promptHintText = this.add.text(0, 0, hintCopy, displayBold(13, "#d6c8ad")).setOrigin(0.5, 0.5).setDepth(14);
      this.orbitTagText = this.add.text(0, 0, "ORBITAL RING TARGET", monoBold(11, "#f5b82e")).setOrigin(0.5, 1).setDepth(5);
      this.dropBtnHit = this.add.rectangle(0, 0, 176, 46, 15751720, 1).setStrokeStyle(2.5, 16116694).setDepth(14).setInteractive({ useHandCursor: true });
      this.dropBtnLabel = this.add.text(0, 0, "DROP & FUEL", displayBold(16, "#f5ebd6")).setOrigin(0.5, 0.5).setDepth(15);
      this.dropBtnHit.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        if (this.screen === "playing" && (this.phase === "ready" || this.phase === "dragging") && this.canisterOnHill) {
          this.audio.play("click");
          this.triggerRollFromPlaced();
        }
      });
      this.floatText = this.add.text(0, 0, "", displayBold(22, "#3ddc84")).setOrigin(0.5, 0.5).setStroke("#0f1b24", 5).setDepth(30).setVisible(false);
      for (let i = 0; i < 11; i++) {
        const t = this.add.text(0, 0, "", monoBold(11, "#d6c8ad")).setOrigin(0.5, 0).setDepth(13).setVisible(false);
        this.tickLabels.push(t);
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        if (this.phase !== "ready" && this.phase !== "dragging") return;
        this.audio.unlockAndStartBgm();
        if (this.isPointInRect(pointer.x, pointer.y, this.zoomOutHit)) return;
        if (this.isPointInRect(pointer.x, pointer.y, this.zoomInHit)) return;
        if (this.isPointInRect(pointer.x, pointer.y, this.muteBtnBg)) return;
        if (this.canisterOnHill && this.isPointInRect(pointer.x, pointer.y, this.dropBtnHit)) return;
        const distCanister = import_phaser.default.Math.Distance.Between(
          pointer.x,
          pointer.y,
          this.canisterSprite.x,
          this.canisterSprite.y
        );
        const inHillZone = pointer.x >= this.m.consoleX + 12 && pointer.x <= this.m.consoleX + this.m.consoleW - 12 && pointer.y >= this.m.hillBaseY - this.m.hillHeight - 60 && pointer.y <= this.m.hillBaseY + 42;
        if (distCanister < 68 || inHillZone) {
          this.isDraggingCanister = true;
          this.dragMoved = false;
          this.phase = "dragging";
          this.canisterOnHill = true;
          this.updateCanisterFromPointerX(pointer.x);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingCanister || this.screen !== "playing") return;
        if (pointer.isDown) {
          this.dragMoved = true;
          this.updateCanisterFromPointerX(pointer.x);
        }
      });
      this.input.on("pointerup", () => {
        if (!this.isDraggingCanister) return;
        this.isDraggingCanister = false;
        if (this.screen !== "playing" || this.phase !== "dragging") return;
        if (this.dragMoved) {
          this.triggerRollFromPlaced();
        } else {
          this.phase = "ready";
          this.audio.play("slide_tick");
        }
      });
      this.input.on("wheel", (pointer, _go, _dx, dy) => {
        if (this.screen !== "playing") return;
        if (pointer.x >= this.m.consoleX && pointer.x <= this.m.consoleX + this.m.consoleW && pointer.y >= this.m.consoleY && pointer.y <= this.m.consoleY + this.m.consoleH) {
          this.adjustZoom(dy < 0 ? 0.25 : -0.25);
        }
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyEnter = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
      }
      this.layout(this.scale.width, this.scale.height);
      this.boundOnResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundOnResize);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) {
          this.scale.off("resize", this.boundOnResize);
          this.boundOnResize = void 0;
        }
      });
      this.setGameplayVisible(false);
      this.callbacks?.onSceneReady();
    }
    isPointInRect(px, py, rect) {
      if (!rect.visible) return false;
      const hw = rect.width * 0.5;
      const hh = rect.height * 0.5;
      return px >= rect.x - hw && px <= rect.x + hw && py >= rect.y - hh && py <= rect.y + hh;
    }
    setGameplayVisible(visible) {
      const els = [
        this.consoleGfx,
        this.hudGfx,
        this.hudMissionText,
        this.hudTargetText,
        this.hudScoreText,
        this.hudStreakText,
        this.muteBtnBg,
        this.muteBtnText,
        this.rawTitleText,
        this.rawValueText,
        this.gaugeLabelText,
        this.zoomOutHit,
        this.zoomOutLabel,
        this.zoomInHit,
        this.zoomInLabel,
        this.zoomValText,
        this.leftTankLabel,
        this.rightTankLabel,
        this.midCrestLabel,
        this.leftSlopeHint,
        this.rightSlopeHint,
        this.canisterSprite,
        this.canisterValueBadge,
        this.promptHintText,
        this.dropBtnHit,
        this.dropBtnLabel
      ];
      for (const el of els) el.setVisible(visible);
      for (const tl of this.tickLabels) tl.setVisible(visible);
    }
    // Public API called from main.ts / UI / window.game
    startTour() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.missions = buildMissionTour();
      this.missionIdx = 0;
      this.score = 0;
      this.streak = 0;
      this.orbitsHit = 0;
      this.perfectSnaps = 0;
      this.lastOutcome = "none";
      this.screen = "playing";
      this.setGameplayVisible(true);
      this.loadMission(0, false);
    }
    retryCurrentMission() {
      this.audio.play("click");
      this.retryCountForMission += 1;
      this.loadMission(this.missionIdx, true);
    }
    advanceAfterMiss() {
      this.audio.play("click");
      if (this.missionIdx + 1 >= this.missions.length) {
        this.finishTour();
      } else {
        this.loadMission(this.missionIdx + 1, false);
      }
    }
    placeAndDrop(rawOrTargetValue) {
      if (this.screen !== "playing") return;
      if (this.phase !== "ready" && this.phase !== "dragging") return;
      const mission = this.getCurrentMission();
      if (!mission) return;
      const u = import_phaser.default.Math.Clamp(
        (rawOrTargetValue - mission.lower) / (mission.upper - mission.lower),
        0.01,
        0.99
      );
      this.canisterOnHill = true;
      this.placedU = u;
      this.triggerRollFromPlaced();
    }
    getCurrentMission() {
      return this.missions[this.missionIdx] ?? null;
    }
    loadMission(idx, isRetry) {
      this.missionIdx = idx;
      if (!isRetry) this.retryCountForMission = 0;
      this.phase = "ready";
      this.lastOutcome = "none";
      this.canisterOnHill = false;
      this.isDraggingCanister = false;
      this.placedU = 0.5;
      this.rollU = 0.5;
      this.rollVel = 0;
      this.leftTankFill = 0;
      this.rightTankFill = 0;
      this.rocketFuelFill = 0;
      this.pumpProgress = 0;
      this.launchElapsed = 0;
      this.successTimer = 0;
      this.zoom = 1;
      this.targetZoom = 1;
      this.zoomCenter = 0.5;
      this.lastTickStep = -1;
      this.crestPinged = false;
      this.floatText.setVisible(false);
      const mission = this.getCurrentMission();
      if (mission) {
        this.hudMissionText.setText(`MISSION ${mission.index}/${this.missions.length}`);
        this.hudTargetText.setText(mission.label);
        this.rawValueText.setText(`${formatNum(mission.rawValue)} L`);
        this.leftTankLabel.setText(`${formatNum(mission.lower)} L`);
        this.rightTankLabel.setText(`${formatNum(mission.upper)} L`);
        this.midCrestLabel.setText(`CREST ${formatNum(mission.midpoint)}`);
        this.canisterValueBadge.setText(`${formatNum(mission.rawValue)} L`);
      }
      this.updateHudStats();
      this.resetRocketToPad();
    }
    updateHudStats() {
      this.hudScoreText.setText(`SCORE ${formatNum(this.score)}`);
      this.hudStreakText.setText(`STREAK \xD7${this.streak}`);
    }
    resetRocketToPad() {
      if (!this.m) return;
      this.rocketSprite.setPosition(this.m.padCenterX, this.m.padGroundY);
      this.rocketSprite.setRotation(0);
      this.rocketSprite.setAlpha(1);
      const rocketTargetH = Math.min(this.m.h * 0.42, 260);
      this.rocketSprite.setScale(rocketTargetH / 512);
    }
    adjustZoom(delta) {
      const next = import_phaser.default.Math.Clamp(Math.round((this.targetZoom + delta) * 4) / 4, 1, 2);
      if (next !== this.targetZoom) {
        this.targetZoom = next;
        this.audio.play("click", { rate: delta > 0 ? 1.15 : 0.9 });
      }
    }
    getVisibleUWindow() {
      const span = 1 / this.zoom;
      const half = span * 0.5;
      const center = import_phaser.default.Math.Clamp(this.zoomCenter, half, 1 - half);
      return { uMin: center - half, uMax: center + half };
    }
    uToHillPos(u) {
      const { uMin, uMax } = this.getVisibleUWindow();
      const frac = (u - uMin) / (uMax - uMin);
      const x = this.m.hillLeftX + frac * (this.m.hillRightX - this.m.hillLeftX);
      const clampedU = import_phaser.default.Math.Clamp(u, 0, 1);
      const elevation = Math.pow(Math.sin(Math.PI * clampedU), 1.35);
      const y = this.m.hillBaseY - elevation * this.m.hillHeight;
      return { x, y };
    }
    pointerXToU(px) {
      const { uMin, uMax } = this.getVisibleUWindow();
      const frac = import_phaser.default.Math.Clamp(
        (px - this.m.hillLeftX) / (this.m.hillRightX - this.m.hillLeftX),
        0,
        1
      );
      return import_phaser.default.Math.Clamp(uMin + frac * (uMax - uMin), 0.01, 0.99);
    }
    updateCanisterFromPointerX(px) {
      const u = this.pointerXToU(px);
      this.setPlacedU(u);
    }
    setPlacedU(u) {
      this.placedU = import_phaser.default.Math.Clamp(u, 0.01, 0.99);
      const step = Math.round(this.placedU * 20);
      if (step !== this.lastTickStep) {
        this.lastTickStep = step;
        this.audio.play("slide_tick", { rate: 0.85 + this.placedU * 0.35, volume: 0.45 });
      }
      const nearCrest = Math.abs(this.placedU - 0.5) < 0.03;
      if (nearCrest && !this.crestPinged) {
        this.crestPinged = true;
        this.audio.play("crest_ping", { volume: 0.55 });
      } else if (!nearCrest) {
        this.crestPinged = false;
      }
    }
    triggerRollFromPlaced() {
      const mission = this.getCurrentMission();
      if (!mission) return;
      this.phase = "rolling";
      this.rollU = this.placedU;
      const snapsRight = this.placedU >= 0.495;
      this.chosenTank = snapsRight ? "right" : "left";
      this.chosenBenchmark = snapsRight ? mission.upper : mission.lower;
      this.rollVel = snapsRight ? 0.32 : -0.32;
      if (Math.abs(this.placedU - 0.5) < 0.045) {
        this.audio.play("crest_ping", { volume: 0.75 });
        const crestPos = this.uToHillPos(0.5);
        this.spawnBurst(crestPos.x, crestPos.y - 16, 4054148, 14);
      }
    }
    startLaunchSequence() {
      const mission = this.getCurrentMission();
      if (!mission) return;
      this.phase = "launching";
      this.launchElapsed = 0;
      if (this.chosenBenchmark === mission.correct) {
        this.lastOutcome = "success";
      } else if (this.chosenBenchmark < mission.correct) {
        this.lastOutcome = "sputter";
      } else {
        this.lastOutcome = "overshoot";
      }
      this.audio.play("launch", { volume: 0.78 });
      this.padShake = 0.45;
    }
    completeLaunchOutcome() {
      const mission = this.getCurrentMission();
      if (!mission) return;
      if (this.lastOutcome === "success") {
        this.phase = "success";
        this.successTimer = 1.65;
        this.audio.play("orbit_success", { volume: 0.85 });
        const trueU = (mission.rawValue - mission.lower) / (mission.upper - mission.lower);
        const isPerfectSnap = Math.abs(this.placedU - trueU) <= 0.065;
        const basePts = this.retryCountForMission === 0 ? 100 : 60;
        const snapBonus = isPerfectSnap ? 50 : 0;
        this.streak += 1;
        const streakBonus = Math.min(this.streak - 1, 4) * 25;
        const gained = basePts + snapBonus + streakBonus;
        this.score += gained;
        this.orbitsHit += 1;
        if (isPerfectSnap) this.perfectSnaps += 1;
        if (this.score > this.highScore) {
          this.highScore = this.score;
        }
        this.callbacks?.onScoreSaved(this.score, this.perfectSnaps, false);
        this.updateHudStats();
        this.spawnBurst(this.m.padCenterX, this.m.orbitY, 5038290, 26);
        this.spawnBurst(this.m.padCenterX, this.m.orbitY, 16103470, 18);
        const banner = isPerfectSnap ? `PERFECT SNAP! +${gained} PTS` : `ORBIT LOCKED! +${gained} PTS`;
        this.floatText.setText(banner).setColor(isPerfectSnap ? "#f5b82e" : "#3ddc84").setPosition(this.m.padCenterX, this.m.orbitY + 52).setVisible(true);
      } else {
        this.phase = "dispatcher";
        this.streak = 0;
        this.updateHudStats();
        this.audio.play("comms_beep", { volume: 0.8 });
        const feedback = buildDispatcherFeedback(mission, this.chosenBenchmark);
        this.callbacks?.onShowDispatcher(feedback);
      }
    }
    finishTour() {
      this.screen = "gameover";
      this.phase = "gameover";
      const isNewRecord = this.score >= this.highScore && this.score > 0;
      this.highScore = Math.max(this.highScore, this.score);
      this.callbacks?.onScoreSaved(this.score, this.perfectSnaps, true);
      this.callbacks?.onShowSummary({
        score: this.score,
        highScore: this.highScore,
        orbitsHit: this.orbitsHit,
        totalMissions: this.missions.length,
        perfectSnaps: this.perfectSnaps,
        isNewRecord
      });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.4;
        const speed = 55 + Math.random() * 145;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 3 + Math.random() * 4.5,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          color,
          alpha: 1
        });
      }
    }
    spawnExhaust(x, y, intense, sputter) {
      const count = intense ? 4 : 2;
      for (let i = 0; i < count; i++) {
        const color = sputter ? import_phaser.default.Utils.Array.GetRandom([9149091, 6057336, 16103470]) : import_phaser.default.Utils.Array.GetRandom([16742722, 16103470, 16116694, 5038290]);
        this.particles.push({
          x: x + (Math.random() - 0.5) * 20,
          y: y + Math.random() * 6,
          vx: (Math.random() - 0.5) * (intense ? 95 : 55),
          vy: 85 + Math.random() * (intense ? 190 : 90),
          r: sputter ? 6 + Math.random() * 6 : 4 + Math.random() * 6,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.35,
          color,
          alpha: 0.95
        });
      }
    }
    // Deterministic step helper (also used by window.game.sim)
    stepSimulation(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.idleTime += clampedDt;
      this.zoom = import_phaser.default.Math.Linear(this.zoom, this.targetZoom, Math.min(1, clampedDt * 10));
      const targetCenter = this.canisterOnHill && this.zoom > 1.05 ? this.placedU : 0.5;
      this.zoomCenter = import_phaser.default.Math.Linear(this.zoomCenter, targetCenter, Math.min(1, clampedDt * 6));
      if (this.zoomValText) {
        this.zoomValText.setText(`${this.zoom.toFixed(1)}\xD7`);
      }
      if (this.screen === "playing" && (this.phase === "ready" || this.phase === "dragging")) {
        let moveDir = 0;
        if (this.cursors?.left.isDown || this.keyA?.isDown) moveDir -= 1;
        if (this.cursors?.right.isDown || this.keyD?.isDown) moveDir += 1;
        const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = pads?.[0];
        if (gp) {
          const ax = gp.axes[0] ?? 0;
          if (Math.abs(ax) > 0.25) moveDir += Math.sign(ax);
          if (gp.buttons[14]?.pressed) moveDir -= 1;
          if (gp.buttons[15]?.pressed) moveDir += 1;
          const aNow = Boolean(gp.buttons[0]?.pressed);
          if (aNow && !this.gamepadPrevA && this.canisterOnHill) {
            this.triggerRollFromPlaced();
          }
          this.gamepadPrevA = aNow;
          const lbNow = Boolean(gp.buttons[4]?.pressed);
          if (lbNow && !this.gamepadPrevLB) this.adjustZoom(-0.25);
          this.gamepadPrevLB = lbNow;
          const rbNow = Boolean(gp.buttons[5]?.pressed);
          if (rbNow && !this.gamepadPrevRB) this.adjustZoom(0.25);
          this.gamepadPrevRB = rbNow;
        }
        if (moveDir !== 0) {
          this.canisterOnHill = true;
          this.setPlacedU(this.placedU + moveDir * clampedDt * 0.52);
        }
        if (this.canisterOnHill && (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace) || this.keyEnter && import_phaser.default.Input.Keyboard.JustDown(this.keyEnter))) {
          this.triggerRollFromPlaced();
        }
      }
      if (this.phase === "rolling") {
        const accel = this.chosenTank === "right" ? 1.85 : -1.85;
        this.rollVel += accel * clampedDt;
        this.rollU += this.rollVel * clampedDt;
        if (this.chosenTank === "left" && this.rollU <= 0) {
          this.rollU = 0;
          this.leftTankFill = 1;
          this.audio.play("roll_snap", { volume: 0.8 });
          this.spawnBurst(this.m.hillLeftX, this.m.hillBaseY, 16103470, 14);
          this.phase = "pumping";
          this.pumpProgress = 0;
        } else if (this.chosenTank === "right" && this.rollU >= 1) {
          this.rollU = 1;
          this.rightTankFill = 1;
          this.audio.play("roll_snap", { volume: 0.8 });
          this.spawnBurst(this.m.hillRightX, this.m.hillBaseY, 4054148, 14);
          this.phase = "pumping";
          this.pumpProgress = 0;
        }
      } else if (this.phase === "pumping") {
        this.pumpProgress += clampedDt * 1.45;
        this.rocketFuelFill = Math.min(1, this.pumpProgress);
        if (this.pumpProgress >= 1) {
          this.startLaunchSequence();
        }
      } else if (this.phase === "launching") {
        this.launchElapsed += clampedDt;
        if (this.padShake > 0) this.padShake = Math.max(0, this.padShake - clampedDt);
        const startY = this.m.padGroundY;
        const targetOrbitY = this.m.orbitY + 24;
        if (this.lastOutcome === "success") {
          const dur = 1.35;
          const t = Math.min(1, this.launchElapsed / dur);
          const eased = 1 - Math.pow(1 - t, 2.4);
          const y = import_phaser.default.Math.Linear(startY, targetOrbitY, eased);
          const shakeX = this.padShake > 0 ? (Math.random() - 0.5) * 6 : 0;
          this.rocketSprite.setPosition(this.m.padCenterX + shakeX, y);
          const baseScale = Math.min(this.m.h * 0.42, 260) / 512;
          this.rocketSprite.setScale(baseScale * import_phaser.default.Math.Linear(1, 0.58, eased));
          this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 4, true, false);
          if (t >= 1) {
            this.completeLaunchOutcome();
          }
        } else if (this.lastOutcome === "sputter") {
          const dur = 1.45;
          const t = Math.min(1, this.launchElapsed / dur);
          const peakY = import_phaser.default.Math.Linear(startY, targetOrbitY, 0.45);
          if (t < 0.55) {
            const upT = t / 0.55;
            const y = import_phaser.default.Math.Linear(startY, peakY, 1 - Math.pow(1 - upT, 2));
            const wobble = Math.sin(t * 42) * 5;
            this.rocketSprite.setPosition(this.m.padCenterX + wobble, y);
            this.rocketSprite.setRotation(Math.sin(t * 28) * 0.08);
            this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 4, false, true);
          } else {
            if (Math.abs(t - 0.56) < 0.03) {
              this.audio.play("sputter_fail", { volume: 0.85 });
            }
            const downT = (t - 0.55) / 0.45;
            const y = import_phaser.default.Math.Linear(peakY, startY, downT * downT);
            this.rocketSprite.setPosition(this.m.padCenterX, y);
            this.rocketSprite.setRotation(Math.sin(downT * 8) * 0.12);
            if (Math.random() < 0.45) {
              this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 8, false, true);
            }
          }
          if (t >= 1) {
            this.resetRocketToPad();
            this.completeLaunchOutcome();
          }
        } else if (this.lastOutcome === "overshoot") {
          const dur = 1.15;
          const t = Math.min(1, this.launchElapsed / dur);
          if (Math.abs(t - 0.25) < 0.03) {
            this.audio.play("overshoot_fail", { volume: 0.85 });
          }
          const eased = Math.pow(t, 1.55);
          const y = import_phaser.default.Math.Linear(startY, -160, eased);
          this.rocketSprite.setPosition(this.m.padCenterX + Math.sin(t * 36) * 4, y);
          const baseScale = Math.min(this.m.h * 0.42, 260) / 512;
          this.rocketSprite.setScale(baseScale * import_phaser.default.Math.Linear(1, 0.35, eased));
          this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 4, true, false);
          if (t >= 1) {
            this.completeLaunchOutcome();
          }
        }
      } else if (this.phase === "success") {
        this.successTimer -= clampedDt;
        this.rocketSprite.y = this.m.orbitY + 24 + Math.sin(this.idleTime * 6) * 5;
        if (this.successTimer <= 0) {
          if (this.missionIdx + 1 >= this.missions.length) {
            this.finishTour();
          } else {
            this.loadMission(this.missionIdx + 1, false);
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        } else {
          p.x += p.vx * clampedDt;
          p.y += p.vy * clampedDt;
          p.alpha = 1 - p.life / p.maxLife;
        }
      }
      if (this.officerSprite && this.m) {
        const hop = this.phase === "success" ? Math.abs(Math.sin(this.idleTime * 11)) * 14 : Math.sin(this.idleTime * 2.5) * 2;
        this.officerSprite.y = this.m.h + 4 - hop;
      }
      this.renderFrame();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    renderFrame() {
      if (!this.m) return;
      this.drawWorldLayer();
      this.drawParticles();
      if (this.screen === "playing") {
        this.drawHudLayer();
        this.drawConsoleAndHill();
      }
    }
    drawWorldLayer() {
      const g = this.worldGfx;
      g.clear();
      const rx = this.m.padCenterX;
      const ry = this.m.orbitY;
      const ringW = Math.min(this.m.w * 0.24, 210);
      const pulse = 0.55 + 0.25 * Math.sin(this.idleTime * 3.2);
      g.lineStyle(5, 16103470, pulse * 0.35);
      g.strokeEllipse(rx, ry, ringW, 28);
      g.lineStyle(2.5, 16103470, 0.9);
      g.strokeEllipse(rx, ry, ringW * 0.92, 22);
      g.fillStyle(5038290, 0.9);
      g.fillCircle(rx, ry, 4.5);
      this.orbitTagText.setPosition(rx, ry - 18);
      if (this.screen === "playing" && this.phase === "pumping") {
        const startX = this.m.consoleX + this.m.consoleW - 6;
        const startY = this.m.hillBaseY + 12;
        const midX = this.gantrySprite.x;
        const midY = this.m.padGroundY - 26;
        const endX = this.rocketSprite.x;
        const endY = this.m.padGroundY - this.rocketSprite.displayHeight * 0.55;
        g.lineStyle(6, 1387320, 0.95);
        g.beginPath();
        g.moveTo(startX, startY);
        g.lineTo(midX, midY);
        g.lineTo(endX, endY);
        g.strokePath();
        const fuelColor = this.chosenTank === "right" ? 4054148 : 16103470;
        g.lineStyle(3, fuelColor, 0.95);
        g.beginPath();
        g.moveTo(startX, startY);
        g.lineTo(midX, midY);
        g.lineTo(endX, endY);
        g.strokePath();
        if (this.phase === "pumping") {
          const px = import_phaser.default.Math.Linear(startX, endX, this.pumpProgress);
          const py = import_phaser.default.Math.Linear(startY, endY, this.pumpProgress);
          g.fillStyle(16116694, 1);
          g.fillCircle(px, py, 6);
        }
      }
      if (this.screen === "playing") {
        const barW = 92;
        const barH = 10;
        const bx = this.m.padCenterX - barW * 0.5;
        const by = this.m.padGroundY + 8;
        g.fillStyle(989988, 0.85);
        g.fillRoundedRect(bx, by, barW, barH, 4);
        g.lineStyle(1.5, 16116694, 0.6);
        g.strokeRoundedRect(bx, by, barW, barH, 4);
        if (this.rocketFuelFill > 0) {
          g.fillStyle(this.chosenTank === "right" ? 4054148 : 16103470, 1);
          g.fillRoundedRect(bx + 2, by + 2, (barW - 4) * this.rocketFuelFill, barH - 4, 3);
        }
      }
    }
    drawParticles() {
      const g = this.fxGfx;
      g.clear();
      for (const p of this.particles) {
        g.fillStyle(p.color, p.alpha);
        g.fillCircle(p.x, p.y, p.r);
      }
    }
    drawHudLayer() {
      const g = this.hudGfx;
      g.clear();
      g.fillStyle(926512, 0.92);
      g.fillRect(0, 0, this.m.w, this.m.hudH);
      g.lineStyle(2, 2402462, 0.85);
      g.beginPath();
      g.moveTo(0, this.m.hudH);
      g.lineTo(this.m.w, this.m.hudH);
      g.strokePath();
      const pillW = Math.min(this.m.w * 0.34, 290);
      const pillH = Math.min(this.m.hudH - 14, 36);
      const pillX = this.m.w * 0.46 - pillW * 0.5;
      const pillY = (this.m.hudH - pillH) * 0.5;
      g.fillStyle(15751720, 0.95);
      g.fillRoundedRect(pillX, pillY, pillW, pillH, 8);
      g.lineStyle(2, 16116694, 0.9);
      g.strokeRoundedRect(pillX, pillY, pillW, pillH, 8);
    }
    drawConsoleAndHill() {
      const g = this.consoleGfx;
      g.clear();
      const { consoleX: cx, consoleY: cy, consoleW: cw, consoleH: ch } = this.m;
      g.fillStyle(1123633, 0.93);
      g.fillRoundedRect(cx, cy, cw, ch, 14);
      g.lineStyle(3, 16116694, 0.92);
      g.strokeRoundedRect(cx, cy, cw, ch, 14);
      g.lineStyle(1.5, 2402462, 0.45);
      g.strokeRoundedRect(cx + 6, cy + 6, cw - 12, ch - 12, 10);
      g.lineStyle(1, 2402462, 0.14);
      const gridStep = 28;
      for (let gx = cx + 20; gx < cx + cw - 16; gx += gridStep) {
        g.beginPath();
        g.moveTo(gx, cy + 14);
        g.lineTo(gx, cy + ch - 14);
        g.strokePath();
      }
      for (let gy = cy + 20; gy < cy + ch - 14; gy += gridStep) {
        g.beginPath();
        g.moveTo(cx + 14, gy);
        g.lineTo(cx + cw - 14, gy);
        g.strokePath();
      }
      const rawBoxW = Math.min(cw * 0.28, 168);
      const rawBoxH = this.m.isCompact ? 48 : 58;
      g.fillStyle(661794, 0.92);
      g.fillRoundedRect(cx + 14, cy + 12, rawBoxW, rawBoxH, 8);
      g.lineStyle(2, 16103470, 0.85);
      g.strokeRoundedRect(cx + 14, cy + 12, rawBoxW, rawBoxH, 8);
      const isSettled = this.phase === "rolling" || this.phase === "pumping" || this.phase === "launching" || this.phase === "success" || this.phase === "dispatcher";
      const activeU = isSettled ? this.rollU : this.placedU;
      const proximity = this.canisterOnHill ? Math.max(0, 1 - Math.abs(activeU - 0.5) * 2) : 0;
      this.drawMidpointGauge(g, this.m.gaugeCx, this.m.gaugeCy, this.m.gaugeR, activeU, proximity);
      const mission = this.getCurrentMission();
      if (!mission) return;
      const { uMin, uMax } = this.getVisibleUWindow();
      const steps = 64;
      g.fillStyle(1784394, 0.72);
      g.beginPath();
      const firstPt = this.uToHillPos(uMin);
      g.moveTo(firstPt.x, this.m.hillBaseY);
      for (let i = 0; i <= steps; i++) {
        const u = uMin + i / steps * (uMax - uMin);
        const pt = this.uToHillPos(u);
        g.lineTo(pt.x, pt.y);
      }
      const lastPt = this.uToHillPos(uMax);
      g.lineTo(lastPt.x, this.m.hillBaseY);
      g.closePath();
      g.fillPath();
      for (let i = 0; i < steps; i++) {
        const u0 = uMin + i / steps * (uMax - uMin);
        const u1 = uMin + (i + 1) / steps * (uMax - uMin);
        const p0 = this.uToHillPos(u0);
        const p1 = this.uToHillPos(u1);
        const midSeg = (u0 + u1) * 0.5;
        const distMid = Math.abs(midSeg - 0.5);
        const color = distMid < 0.04 ? 4054148 : midSeg < 0.5 ? 16103470 : 2410394;
        g.lineStyle(5, color, 0.95);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1.x, p1.y);
        g.strokePath();
      }
      if (0.5 >= uMin && 0.5 <= uMax) {
        const crest = this.uToHillPos(0.5);
        g.lineStyle(2, 4054148, 0.75);
        g.beginPath();
        g.moveTo(crest.x, crest.y);
        g.lineTo(crest.x, this.m.hillBaseY);
        g.strokePath();
        g.fillStyle(4054148, 1);
        g.fillCircle(crest.x, crest.y, 7);
        g.lineStyle(2, 16116694, 1);
        g.strokeCircle(crest.x, crest.y, 7);
        this.midCrestLabel.setPosition(crest.x, crest.y - 12).setVisible(true);
      } else {
        this.midCrestLabel.setVisible(false);
      }
      const tickCount = 10;
      let labelIdx = 0;
      for (let i = 0; i <= tickCount; i++) {
        const u = i / tickCount;
        if (u < uMin - 1e-3 || u > uMax + 1e-3) continue;
        const pt = this.uToHillPos(u);
        const isMajor = i === 0 || i === 5 || i === 10;
        const tickLen = isMajor ? 14 : 9;
        g.lineStyle(isMajor ? 2.5 : 1.5, i === 5 ? 4054148 : 16116694, isMajor ? 0.95 : 0.65);
        g.beginPath();
        g.moveTo(pt.x, pt.y - 3);
        g.lineTo(pt.x, pt.y + tickLen);
        g.strokePath();
        if (this.zoom >= 1.35 && i < tickCount) {
          const subU = (i + 0.5) / tickCount;
          if (subU >= uMin && subU <= uMax) {
            const spt = this.uToHillPos(subU);
            g.lineStyle(1, 5038290, 0.55);
            g.beginPath();
            g.moveTo(spt.x, spt.y - 2);
            g.lineTo(spt.x, spt.y + 6);
            g.strokePath();
          }
        }
        const showLabel = this.zoom >= 1.45 ? i > 0 && i < 10 : i === 2 || i === 4 || i === 6 || i === 8;
        if (showLabel && labelIdx < this.tickLabels.length) {
          const val = Math.round(mission.lower + u * mission.place);
          const tl = this.tickLabels[labelIdx++];
          tl.setText(formatNum(val)).setPosition(pt.x, pt.y + tickLen + 2).setVisible(true);
        }
      }
      for (let k = labelIdx; k < this.tickLabels.length; k++) {
        this.tickLabels[k].setVisible(false);
      }
      const leftCuePt = this.uToHillPos(import_phaser.default.Math.Clamp(0.24, uMin + 0.08, 0.44));
      const rightCuePt = this.uToHillPos(import_phaser.default.Math.Clamp(0.76, 0.56, uMax - 0.08));
      this.leftSlopeHint.setPosition(leftCuePt.x, this.m.hillBaseY - 12);
      this.rightSlopeHint.setPosition(rightCuePt.x, this.m.hillBaseY - 12);
      const tankW = this.m.isCompact ? 68 : 82;
      const tankH = this.m.isCompact ? 42 : 48;
      const leftTx = this.m.hillLeftX - tankW * 0.5;
      const rightTx = this.m.hillRightX - tankW * 0.5;
      const tankY = this.m.hillBaseY + 6;
      const highlightLeft = this.canisterOnHill && activeU < 0.495;
      const highlightRight = this.canisterOnHill && activeU >= 0.495;
      g.fillStyle(793896, 0.95);
      g.fillRoundedRect(leftTx, tankY, tankW, tankH, 8);
      if (this.leftTankFill > 0) {
        g.fillStyle(16103470, 0.8);
        g.fillRoundedRect(leftTx + 3, tankY + 3, tankW - 6, tankH - 6, 6);
      }
      g.lineStyle(highlightLeft ? 3 : 2, highlightLeft ? 16103470 : 14076077, 0.95);
      g.strokeRoundedRect(leftTx, tankY, tankW, tankH, 8);
      this.leftTankLabel.setPosition(this.m.hillLeftX, tankY + tankH * 0.5);
      g.fillStyle(793896, 0.95);
      g.fillRoundedRect(rightTx, tankY, tankW, tankH, 8);
      if (this.rightTankFill > 0) {
        g.fillStyle(4054148, 0.8);
        g.fillRoundedRect(rightTx + 3, tankY + 3, tankW - 6, tankH - 6, 6);
      }
      g.lineStyle(highlightRight ? 3 : 2, highlightRight ? 4054148 : 14076077, 0.95);
      g.strokeRoundedRect(rightTx, tankY, tankW, tankH, 8);
      this.rightTankLabel.setPosition(this.m.hillRightX, tankY + tankH * 0.5);
      if (this.phase === "pumping" || this.phase === "launching" || this.phase === "success" || this.phase === "dispatcher") {
        this.canisterSprite.setVisible(false);
        this.canisterValueBadge.setVisible(false);
      } else if (this.canisterOnHill || this.phase === "rolling") {
        this.canisterSprite.setVisible(true);
        this.canisterValueBadge.setVisible(true);
        const u = this.phase === "rolling" ? this.rollU : this.placedU;
        const pt = this.uToHillPos(u);
        const canY = pt.y - this.canisterSprite.displayHeight * 0.46;
        this.canisterSprite.setPosition(pt.x, canY);
        const tilt = this.phase === "rolling" ? this.chosenTank === "right" ? 0.28 : -0.28 : 0;
        this.canisterSprite.setRotation(tilt);
        g.lineStyle(2, proximity > 0.82 ? 4054148 : 16103470, 0.85);
        g.beginPath();
        g.moveTo(pt.x, pt.y);
        g.lineTo(pt.x, canY + this.canisterSprite.displayHeight * 0.35);
        g.strokePath();
        const liveVal = Math.round(mission.lower + u * mission.place);
        this.canisterValueBadge.setText(`${formatNum(liveVal)} L`).setBackgroundColor(proximity > 0.85 ? "#3ddc84" : "#f5b82e").setPosition(pt.x, canY - this.canisterSprite.displayHeight * 0.54);
      } else {
        this.canisterSprite.setVisible(true);
        this.canisterValueBadge.setVisible(true);
        const bob = Math.sin(this.idleTime * 4) * 3;
        this.canisterSprite.setPosition(this.m.dockX, this.m.dockY + bob);
        this.canisterSprite.setRotation(0);
        this.canisterValueBadge.setText(`${formatNum(mission.rawValue)} L`).setBackgroundColor("#f5b82e").setPosition(this.m.dockX, this.m.dockY - this.canisterSprite.displayHeight * 0.58 + bob);
      }
      const canDrop = this.canisterOnHill && (this.phase === "ready" || this.phase === "dragging");
      this.dropBtnHit.setVisible(canDrop);
      this.dropBtnLabel.setVisible(canDrop);
      this.promptHintText.setVisible(!canDrop && this.phase === "ready");
    }
    drawMidpointGauge(g, cx, cy, r, activeU, proximity) {
      g.fillStyle(661794, 0.92);
      g.beginPath();
      g.arc(cx, cy, r + 8, Math.PI, 0, false);
      g.closePath();
      g.fillPath();
      const segs = 24;
      for (let i = 0; i < segs; i++) {
        const a0 = Math.PI + i / segs * Math.PI;
        const a1 = Math.PI + (i + 1) / segs * Math.PI;
        const t = Math.abs((i + 0.5) / segs - 0.5) * 2;
        const rr = Math.round(import_phaser.default.Math.Linear(61, 245, t));
        const gg = Math.round(import_phaser.default.Math.Linear(220, 184, t));
        const bb = Math.round(import_phaser.default.Math.Linear(132, 46, t));
        const col = rr << 16 | gg << 8 | bb;
        g.lineStyle(7, col, 0.95);
        g.beginPath();
        g.arc(cx, cy, r, a0, a1, false);
        g.strokePath();
      }
      g.lineStyle(2.5, 16116694, 0.95);
      g.beginPath();
      g.moveTo(cx, cy - r - 5);
      g.lineTo(cx, cy - r + 7);
      g.strokePath();
      const needleAngle = this.canisterOnHill ? Math.PI + activeU * Math.PI : Math.PI * 1.5;
      const nx = cx + Math.cos(needleAngle) * (r - 4);
      const ny = cy + Math.sin(needleAngle) * (r - 4);
      g.lineStyle(3, proximity > 0.85 ? 4054148 : 16116694, 1);
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(nx, ny);
      g.strokePath();
      g.fillStyle(15751720, 1);
      g.fillCircle(cx, cy, 4.5);
      const status = !this.canisterOnHill ? "MIDPOINT METER" : proximity > 0.86 ? "AT CREST! SNAPS UP" : activeU < 0.5 ? "BELOW MIDPOINT (LEFT)" : "PAST MIDPOINT (RIGHT)";
      this.gaugeLabelText.setText(status).setColor(proximity > 0.86 ? "#3ddc84" : "#d6c8ad").setPosition(cx, cy + 12);
    }
    layout(w, h) {
      const isCompact = h < 500 || w < 760;
      const hudH = import_phaser.default.Math.Clamp(Math.round(h * 0.1), 48, 64);
      const pad = isCompact ? 10 : 18;
      const consoleX = pad;
      const consoleY = hudH + pad;
      const consoleW = Math.round(w * (isCompact ? 0.6 : 0.58)) - pad;
      const consoleH = h - consoleY - pad;
      const hillPadX = isCompact ? 46 : 64;
      const hillLeftX = consoleX + hillPadX;
      const hillRightX = consoleX + consoleW - hillPadX;
      const hillBaseY = consoleY + consoleH - (isCompact ? 64 : 88);
      const hillHeight = Math.max(76, Math.min(consoleH * 0.48, 250));
      const gaugeR = isCompact ? 28 : 40;
      const gaugeCx = consoleX + consoleW * 0.52;
      const gaugeCy = consoleY + (isCompact ? 48 : 64);
      const dockX = consoleX + consoleW * 0.5;
      const dockY = hillBaseY + (isCompact ? 24 : 30);
      const dropBtnW = isCompact ? 148 : 176;
      const dropBtnH = 44;
      const dropBtnX = dockX;
      const dropBtnY = consoleY + consoleH - (isCompact ? 26 : 32);
      const zoomBtnSize = 44;
      const zoomY = consoleY + (isCompact ? 34 : 40);
      const zoomInX = consoleX + consoleW - 32;
      const zoomOutX = zoomInX - 96;
      const padZoneLeft = consoleX + consoleW + pad;
      const padZoneW = w - padZoneLeft - pad;
      const padCenterX = padZoneLeft + padZoneW * 0.56;
      const padGroundY = h - (isCompact ? 26 : 44);
      const orbitY = hudH + Math.max(42, h * 0.11);
      this.m = {
        w,
        h,
        hudH,
        pad,
        isCompact,
        consoleX,
        consoleY,
        consoleW,
        consoleH,
        hillLeftX,
        hillRightX,
        hillBaseY,
        hillHeight,
        gaugeCx,
        gaugeCy,
        gaugeR,
        dockX,
        dockY,
        dropBtnX,
        dropBtnY,
        dropBtnW,
        dropBtnH,
        zoomOutX,
        zoomInX,
        zoomY,
        zoomBtnSize,
        padCenterX,
        padGroundY,
        orbitY
      };
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const gantryH = Math.min(h * 0.52, 330);
      this.gantrySprite.setScale(gantryH / 512).setPosition(padCenterX - Math.min(padZoneW * 0.28, 96), padGroundY + 4);
      if (this.phase !== "launching" && this.phase !== "success") {
        this.resetRocketToPad();
      }
      const officerH = Math.min(h * 0.3, 175);
      this.officerSprite.setScale(officerH / 512).setPosition(padCenterX + Math.min(padZoneW * 0.3, 108), padGroundY + 18);
      const canH = isCompact ? 50 : 66;
      this.canisterSprite.setScale(canH / 256);
      const hudMidY = hudH * 0.5;
      this.hudMissionText.setFontSize(isCompact ? 13 : 15).setPosition(pad, hudMidY).setOrigin(0, 0.5);
      this.hudTargetText.setFontSize(isCompact ? 14 : 18).setPosition(w * 0.46, hudMidY);
      this.muteBtnBg.setPosition(w - pad - 38, hudMidY);
      this.muteBtnText.setPosition(w - pad - 38, hudMidY);
      this.hudScoreText.setFontSize(isCompact ? 13 : 15).setPosition(w - pad - 88, hudMidY);
      this.hudStreakText.setFontSize(isCompact ? 12 : 14).setPosition(w - pad - (isCompact ? 182 : 210), hudMidY);
      this.rawTitleText.setPosition(consoleX + 24, consoleY + 18);
      this.rawValueText.setFontSize(isCompact ? 20 : 26).setPosition(consoleX + 24, consoleY + (isCompact ? 34 : 36));
      this.zoomOutHit.setPosition(zoomOutX, zoomY).setSize(zoomBtnSize, zoomBtnSize);
      this.zoomOutLabel.setPosition(zoomOutX, zoomY);
      this.zoomInHit.setPosition(zoomInX, zoomY).setSize(zoomBtnSize, zoomBtnSize);
      this.zoomInLabel.setPosition(zoomInX, zoomY);
      this.zoomValText.setPosition((zoomOutX + zoomInX) * 0.5, zoomY);
      this.dropBtnHit.setPosition(dropBtnX, dropBtnY).setSize(dropBtnW, dropBtnH);
      this.dropBtnLabel.setPosition(dropBtnX, dropBtnY);
      this.promptHintText.setFontSize(isCompact ? 11 : 13).setPosition(dockX, consoleY + consoleH - 14);
    }
    getStateSnapshot() {
      const mission = this.getCurrentMission();
      const placedValue = this.canisterOnHill && mission ? Math.round(mission.lower + this.placedU * mission.place) : null;
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        highScore: this.highScore,
        lives: 3,
        streak: this.streak,
        missionIndex: this.missionIdx + 1,
        totalMissions: this.missions.length,
        orbitsHit: this.orbitsHit,
        perfectSnaps: this.perfectSnaps,
        zoom: Number(this.zoom.toFixed(2)),
        placedValue,
        lastOutcome: this.lastOutcome,
        mission,
        player: {
          x: Math.round(this.officerSprite?.x ?? 0),
          y: Math.round(this.officerSprite?.y ?? 0)
        }
      };
    }
  };

  // src/main.ts
  var SAVE_KEY = "rounding_rocket_fuel_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestPerfectSnaps: 0,
    toursCompleted: 0
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
      bestPerfectSnaps: Number.isFinite(raw?.bestPerfectSnaps) ? Number(raw.bestPerfectSnaps) : 0,
      toursCompleted: Number.isFinite(raw?.toursCompleted) ? Number(raw.toursCompleted) : 0
    };
  }
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new GameAudio();
    void audio.preload();
    const saveData = await hydrateSave();
    const titleScreen = document.getElementById("title-screen");
    const btnStart = document.getElementById("btn-start");
    const titleHighScore = document.getElementById("title-highscore");
    const dispatcherModal = document.getElementById("dispatcher-modal");
    const dispatcherBadge = document.getElementById("dispatcher-badge");
    const dispatcherQuote = document.getElementById("dispatcher-quote");
    const dispatcherFormula = document.getElementById("dispatcher-formula");
    const btnRetry = document.getElementById("btn-retry-mission");
    const btnNextAfterMiss = document.getElementById("btn-next-after-miss");
    const summaryModal = document.getElementById("summary-modal");
    const summaryHeading = document.getElementById("summary-heading");
    const summarySub = document.getElementById("summary-sub");
    const statScore = document.getElementById("stat-score");
    const statOrbits = document.getElementById("stat-orbits");
    const statSnaps = document.getElementById("stat-snaps");
    const summaryHighScore = document.getElementById("summary-highscore");
    const btnPlayAgain = document.getElementById("btn-play-again");
    titleHighScore.textContent = `BEST: ${formatNum(saveData.highScore)} PTS`;
    const scene = new LaunchpadScene();
    scene.configure(
      audio,
      {
        onSceneReady: () => {
          btnStart.disabled = false;
          btnStart.textContent = "START MISSION";
        },
        onShowDispatcher: (fb) => {
          dispatcherBadge.textContent = fb.badge;
          dispatcherBadge.style.background = fb.outcome === "sputter" ? "#b83227" : "#d45a16";
          dispatcherQuote.textContent = fb.quote;
          dispatcherFormula.textContent = fb.formula;
          dispatcherModal.classList.remove("hidden");
        },
        onShowSummary: (summary) => {
          summaryHeading.textContent = summary.isNewRecord ? "NEW AGENCY RECORD!" : "ORBITAL TOUR COMPLETE!";
          summarySub.textContent = summary.orbitsHit === summary.totalMissions ? "Flawless rounding across all 10 launches, Fuel Officer!" : `You locked ${summary.orbitsHit} of ${summary.totalMissions} orbits. Ready for another launch tour?`;
          statScore.textContent = formatNum(summary.score);
          statOrbits.textContent = `${summary.orbitsHit}/${summary.totalMissions}`;
          statSnaps.textContent = String(summary.perfectSnaps);
          summaryHighScore.textContent = `BEST: ${formatNum(summary.highScore)} PTS`;
          titleHighScore.textContent = `BEST: ${formatNum(summary.highScore)} PTS`;
          summaryModal.classList.remove("hidden");
        },
        onScoreSaved: (score, perfectSnaps, completed) => {
          saveData.highScore = Math.max(saveData.highScore, score);
          saveData.bestPerfectSnaps = Math.max(saveData.bestPerfectSnaps, perfectSnaps);
          if (completed) saveData.toursCompleted += 1;
          void saveState(SAVE_KEY, saveData);
        }
      },
      saveData.highScore
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b2230",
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
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const startTour = () => {
      titleScreen.classList.add("hidden");
      dispatcherModal.classList.add("hidden");
      summaryModal.classList.add("hidden");
      scene.startTour();
    };
    btnStart.addEventListener("click", startTour);
    btnPlayAgain.addEventListener("click", startTour);
    btnRetry.addEventListener("click", () => {
      dispatcherModal.classList.add("hidden");
      scene.retryCurrentMission();
    });
    btnNextAfterMiss.addEventListener("click", () => {
      dispatcherModal.classList.add("hidden");
      scene.advanceAfterMiss();
    });
    window.game = {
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
        game.scene.pause("LaunchpadScene");
      },
      resume() {
        game.scene.resume("LaunchpadScene");
      },
      startTour,
      placeAndDrop(val) {
        scene.placeAndDrop(val);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW1wd1cyRy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9MYXVuY2hwYWRTY2VuZS50cyIsICIuLi9zcmMvbWlzc2lvbnMudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTGF1bmNocGFkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYXVuY2hwYWRTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IERpc3BhdGNoZXJGZWVkYmFjaywgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IGZvcm1hdE51bSB9IGZyb20gJy4vbWlzc2lvbnMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdyb3VuZGluZ19yb2NrZXRfZnVlbF9zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0UGVyZmVjdFNuYXBzOiAwLFxuICB0b3Vyc0NvbXBsZXRlZDogMCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdz8uaGlnaFNjb3JlKSA/IE51bWJlcihyYXcuaGlnaFNjb3JlKSA6IDAsXG4gICAgYmVzdFBlcmZlY3RTbmFwczogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdFBlcmZlY3RTbmFwcykgPyBOdW1iZXIocmF3LmJlc3RQZXJmZWN0U25hcHMpIDogMCxcbiAgICB0b3Vyc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHJhdz8udG91cnNDb21wbGV0ZWQpID8gTnVtYmVyKHJhdy50b3Vyc0NvbXBsZXRlZCkgOiAwLFxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBPRkwgZm9udHMgc28gQ2FudmFzIHRleHQgcmVuZGVycyB3aXRoIENoYWtyYVBldGNoICYgU3BhY2VNb25vXG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBmb250IHJlYWRpbmVzcyBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG4gIGNvbnN0IHNhdmVEYXRhID0gYXdhaXQgaHlkcmF0ZVNhdmUoKTtcblxuICBjb25zdCB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IHRpdGxlSGlnaFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpZ2hzY29yZScpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIGNvbnN0IGRpc3BhdGNoZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNwYXRjaGVyLW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IGRpc3BhdGNoZXJCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNwYXRjaGVyLWJhZGdlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBjb25zdCBkaXNwYXRjaGVyUXVvdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzcGF0Y2hlci1xdW90ZScpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50O1xuICBjb25zdCBkaXNwYXRjaGVyRm9ybXVsYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNwYXRjaGVyLWZvcm11bGEnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3QgYnRuUmV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LW1pc3Npb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgYnRuTmV4dEFmdGVyTWlzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1hZnRlci1taXNzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3Qgc3VtbWFyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktbW9kYWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3Qgc3VtbWFyeUhlYWRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1oZWFkaW5nJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuICBjb25zdCBzdW1tYXJ5U3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3ViJykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIGNvbnN0IHN0YXRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNjb3JlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBjb25zdCBzdGF0T3JiaXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtb3JiaXRzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBjb25zdCBzdGF0U25hcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zbmFwcycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgY29uc3Qgc3VtbWFyeUhpZ2hTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWhpZ2hzY29yZScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBjb25zdCBidG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICB0aXRsZUhpZ2hTY29yZS50ZXh0Q29udGVudCA9IGBCRVNUOiAke2Zvcm1hdE51bShzYXZlRGF0YS5oaWdoU2NvcmUpfSBQVFNgO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IExhdW5jaHBhZFNjZW5lKCk7XG4gIHNjZW5lLmNvbmZpZ3VyZShcbiAgICBhdWRpbyxcbiAgICB7XG4gICAgICBvblNjZW5lUmVhZHk6ICgpID0+IHtcbiAgICAgICAgYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgICAgYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU1RBUlQgTUlTU0lPTic7XG4gICAgICB9LFxuICAgICAgb25TaG93RGlzcGF0Y2hlcjogKGZiOiBEaXNwYXRjaGVyRmVlZGJhY2spID0+IHtcbiAgICAgICAgZGlzcGF0Y2hlckJhZGdlLnRleHRDb250ZW50ID0gZmIuYmFkZ2U7XG4gICAgICAgIGRpc3BhdGNoZXJCYWRnZS5zdHlsZS5iYWNrZ3JvdW5kID0gZmIub3V0Y29tZSA9PT0gJ3NwdXR0ZXInID8gJyNiODMyMjcnIDogJyNkNDVhMTYnO1xuICAgICAgICBkaXNwYXRjaGVyUXVvdGUudGV4dENvbnRlbnQgPSBmYi5xdW90ZTtcbiAgICAgICAgZGlzcGF0Y2hlckZvcm11bGEudGV4dENvbnRlbnQgPSBmYi5mb3JtdWxhO1xuICAgICAgICBkaXNwYXRjaGVyTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9LFxuICAgICAgb25TaG93U3VtbWFyeTogKHN1bW1hcnkpID0+IHtcbiAgICAgICAgc3VtbWFyeUhlYWRpbmcudGV4dENvbnRlbnQgPSBzdW1tYXJ5LmlzTmV3UmVjb3JkXG4gICAgICAgICAgPyAnTkVXIEFHRU5DWSBSRUNPUkQhJ1xuICAgICAgICAgIDogJ09SQklUQUwgVE9VUiBDT01QTEVURSEnO1xuICAgICAgICBzdW1tYXJ5U3ViLnRleHRDb250ZW50ID1cbiAgICAgICAgICBzdW1tYXJ5Lm9yYml0c0hpdCA9PT0gc3VtbWFyeS50b3RhbE1pc3Npb25zXG4gICAgICAgICAgICA/ICdGbGF3bGVzcyByb3VuZGluZyBhY3Jvc3MgYWxsIDEwIGxhdW5jaGVzLCBGdWVsIE9mZmljZXIhJ1xuICAgICAgICAgICAgOiBgWW91IGxvY2tlZCAke3N1bW1hcnkub3JiaXRzSGl0fSBvZiAke3N1bW1hcnkudG90YWxNaXNzaW9uc30gb3JiaXRzLiBSZWFkeSBmb3IgYW5vdGhlciBsYXVuY2ggdG91cj9gO1xuICAgICAgICBzdGF0U2NvcmUudGV4dENvbnRlbnQgPSBmb3JtYXROdW0oc3VtbWFyeS5zY29yZSk7XG4gICAgICAgIHN0YXRPcmJpdHMudGV4dENvbnRlbnQgPSBgJHtzdW1tYXJ5Lm9yYml0c0hpdH0vJHtzdW1tYXJ5LnRvdGFsTWlzc2lvbnN9YDtcbiAgICAgICAgc3RhdFNuYXBzLnRleHRDb250ZW50ID0gU3RyaW5nKHN1bW1hcnkucGVyZmVjdFNuYXBzKTtcbiAgICAgICAgc3VtbWFyeUhpZ2hTY29yZS50ZXh0Q29udGVudCA9IGBCRVNUOiAke2Zvcm1hdE51bShzdW1tYXJ5LmhpZ2hTY29yZSl9IFBUU2A7XG4gICAgICAgIHRpdGxlSGlnaFNjb3JlLnRleHRDb250ZW50ID0gYEJFU1Q6ICR7Zm9ybWF0TnVtKHN1bW1hcnkuaGlnaFNjb3JlKX0gUFRTYDtcbiAgICAgICAgc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSxcbiAgICAgIG9uU2NvcmVTYXZlZDogKHNjb3JlLCBwZXJmZWN0U25hcHMsIGNvbXBsZXRlZCkgPT4ge1xuICAgICAgICBzYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heChzYXZlRGF0YS5oaWdoU2NvcmUsIHNjb3JlKTtcbiAgICAgICAgc2F2ZURhdGEuYmVzdFBlcmZlY3RTbmFwcyA9IE1hdGgubWF4KHNhdmVEYXRhLmJlc3RQZXJmZWN0U25hcHMsIHBlcmZlY3RTbmFwcyk7XG4gICAgICAgIGlmIChjb21wbGV0ZWQpIHNhdmVEYXRhLnRvdXJzQ29tcGxldGVkICs9IDE7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBzYXZlRGF0YSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2F2ZURhdGEuaGlnaFNjb3JlLFxuICApO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjIyMzAnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBjb25zdCBzdGFydFRvdXIgPSAoKSA9PiB7XG4gICAgdGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgZGlzcGF0Y2hlck1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHN1bW1hcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBzY2VuZS5zdGFydFRvdXIoKTtcbiAgfTtcblxuICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0VG91cik7XG4gIGJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0VG91cik7XG5cbiAgYnRuUmV0cnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZGlzcGF0Y2hlck1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHNjZW5lLnJldHJ5Q3VycmVudE1pc3Npb24oKTtcbiAgfSk7XG5cbiAgYnRuTmV4dEFmdGVyTWlzcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBkaXNwYXRjaGVyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgc2NlbmUuYWR2YW5jZUFmdGVyTWlzcygpO1xuICB9KTtcblxuICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdMYXVuY2hwYWRTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ0xhdW5jaHBhZFNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydFRvdXIsXG4gICAgcGxhY2VBbmREcm9wKHZhbDogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5wbGFjZUFuZERyb3AodmFsKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdzbGlkZV90aWNrJ1xuICB8ICdjcmVzdF9waW5nJ1xuICB8ICdyb2xsX3NuYXAnXG4gIHwgJ2xhdW5jaCdcbiAgfCAnb3JiaXRfc3VjY2VzcydcbiAgfCAnc3B1dHRlcl9mYWlsJ1xuICB8ICdvdmVyc2hvb3RfZmFpbCdcbiAgfCAnY29tbXNfYmVlcCc7XG5cbmNvbnN0IEFVRElPX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9sYXVuY2hwYWQubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHNsaWRlX3RpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaWRlX3RpY2sud2F2JyxcbiAgY3Jlc3RfcGluZzogJ2Fzc2V0cy9hdWRpby9zZnhfY3Jlc3RfcGluZy53YXYnLFxuICByb2xsX3NuYXA6ICdhc3NldHMvYXVkaW8vc2Z4X3JvbGxfc25hcC53YXYnLFxuICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICBvcmJpdF9zdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9vcmJpdF9zdWNjZXNzLndhdicsXG4gIHNwdXR0ZXJfZmFpbDogJ2Fzc2V0cy9hdWRpby9zZnhfc3B1dHRlcl9mYWlsLndhdicsXG4gIG92ZXJzaG9vdF9mYWlsOiAnYXNzZXRzL2F1ZGlvL3NmeF9vdmVyc2hvb3RfZmFpbC53YXYnLFxuICBjb21tc19iZWVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21tc19iZWVwLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3JvdW5kaW5nX3JvY2tldF9mdWVsX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZChBVURJT19UUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGlmIGJyb3dzZXIgZGVmZXJzIGF1ZGlvIGRlY29kZSB1bnRpbCBmaXJzdCBnZXN0dXJlXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLm1nci51bmxvY2soKS50aGVuKCgpID0+IHtcbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQ1MCB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7XG4gIERpc3BhdGNoZXJGZWVkYmFjayxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExhdW5jaE91dGNvbWUsXG4gIE1pc3Npb24sXG4gIFJvdW5kUGhhc2UsXG4gIFNjcmVlbk1vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGJ1aWxkRGlzcGF0Y2hlckZlZWRiYWNrLCBidWlsZE1pc3Npb25Ub3VyLCBmb3JtYXROdW0gfSBmcm9tICcuLi9taXNzaW9ucyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGludGVyZmFjZSBTY2VuZUNhbGxiYWNrcyB7XG4gIG9uU2NlbmVSZWFkeTogKCkgPT4gdm9pZDtcbiAgb25TaG93RGlzcGF0Y2hlcjogKGZlZWRiYWNrOiBEaXNwYXRjaGVyRmVlZGJhY2spID0+IHZvaWQ7XG4gIG9uU2hvd1N1bW1hcnk6IChzdW1tYXJ5OiB7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgICBvcmJpdHNIaXQ6IG51bWJlcjtcbiAgICB0b3RhbE1pc3Npb25zOiBudW1iZXI7XG4gICAgcGVyZmVjdFNuYXBzOiBudW1iZXI7XG4gICAgaXNOZXdSZWNvcmQ6IGJvb2xlYW47XG4gIH0pID0+IHZvaWQ7XG4gIG9uU2NvcmVTYXZlZDogKHNjb3JlOiBudW1iZXIsIHBlcmZlY3RTbmFwczogbnVtYmVyLCBjb21wbGV0ZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGh1ZEg6IG51bWJlcjtcbiAgcGFkOiBudW1iZXI7XG4gIGlzQ29tcGFjdDogYm9vbGVhbjtcbiAgY29uc29sZVg6IG51bWJlcjtcbiAgY29uc29sZVk6IG51bWJlcjtcbiAgY29uc29sZVc6IG51bWJlcjtcbiAgY29uc29sZUg6IG51bWJlcjtcbiAgaGlsbExlZnRYOiBudW1iZXI7XG4gIGhpbGxSaWdodFg6IG51bWJlcjtcbiAgaGlsbEJhc2VZOiBudW1iZXI7XG4gIGhpbGxIZWlnaHQ6IG51bWJlcjtcbiAgZ2F1Z2VDeDogbnVtYmVyO1xuICBnYXVnZUN5OiBudW1iZXI7XG4gIGdhdWdlUjogbnVtYmVyO1xuICBkb2NrWDogbnVtYmVyO1xuICBkb2NrWTogbnVtYmVyO1xuICBkcm9wQnRuWDogbnVtYmVyO1xuICBkcm9wQnRuWTogbnVtYmVyO1xuICBkcm9wQnRuVzogbnVtYmVyO1xuICBkcm9wQnRuSDogbnVtYmVyO1xuICB6b29tT3V0WDogbnVtYmVyO1xuICB6b29tSW5YOiBudW1iZXI7XG4gIHpvb21ZOiBudW1iZXI7XG4gIHpvb21CdG5TaXplOiBudW1iZXI7XG4gIHBhZENlbnRlclg6IG51bWJlcjtcbiAgcGFkR3JvdW5kWTogbnVtYmVyO1xuICBvcmJpdFk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYXVuY2hwYWRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgY2FsbGJhY2tzITogU2NlbmVDYWxsYmFja3M7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwaGFzZTogUm91bmRQaGFzZSA9ICdyZWFkeSc7XG4gIHByaXZhdGUgbWlzc2lvbnM6IE1pc3Npb25bXSA9IFtdO1xuICBwcml2YXRlIG1pc3Npb25JZHggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIG9yYml0c0hpdCA9IDA7XG4gIHByaXZhdGUgcGVyZmVjdFNuYXBzID0gMDtcbiAgcHJpdmF0ZSBsYXN0T3V0Y29tZTogTGF1bmNoT3V0Y29tZSA9ICdub25lJztcbiAgcHJpdmF0ZSByZXRyeUNvdW50Rm9yTWlzc2lvbiA9IDA7XG5cbiAgLy8gSGlsbCAmIGNhbmlzdGVyIGludGVyYWN0aW9uIHN0YXRlXG4gIHByaXZhdGUgem9vbSA9IDEuMDtcbiAgcHJpdmF0ZSB0YXJnZXRab29tID0gMS4wO1xuICBwcml2YXRlIHpvb21DZW50ZXIgPSAwLjU7XG4gIHByaXZhdGUgY2FuaXN0ZXJPbkhpbGwgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nQ2FuaXN0ZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwbGFjZWRVID0gMC41OyAvLyBub3JtYWxpemVkIFswLCAxXSBhbG9uZyBsb3dlci4udXBwZXJcbiAgcHJpdmF0ZSByb2xsVSA9IDAuNTtcbiAgcHJpdmF0ZSByb2xsVmVsID0gMDtcbiAgcHJpdmF0ZSBjaG9zZW5UYW5rOiAnbGVmdCcgfCAncmlnaHQnID0gJ2xlZnQnO1xuICBwcml2YXRlIGNob3NlbkJlbmNobWFyayA9IDA7XG4gIHByaXZhdGUgbGVmdFRhbmtGaWxsID0gMDtcbiAgcHJpdmF0ZSByaWdodFRhbmtGaWxsID0gMDtcbiAgcHJpdmF0ZSByb2NrZXRGdWVsRmlsbCA9IDA7XG4gIHByaXZhdGUgcHVtcFByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBsYXVuY2hFbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzdWNjZXNzVGltZXIgPSAwO1xuICBwcml2YXRlIGxhc3RUaWNrU3RlcCA9IC0xO1xuICBwcml2YXRlIGNyZXN0UGluZ2VkID0gZmFsc2U7XG4gIHByaXZhdGUgaWRsZVRpbWUgPSAwO1xuICBwcml2YXRlIHBhZFNoYWtlID0gMDtcblxuICAvLyBMYXlvdXRcbiAgcHJpdmF0ZSBtITogTGF5b3V0TWV0cmljcztcblxuICAvLyBWaXN1YWwgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd29ybGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2FudHJ5U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJvY2tldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvZmZpY2VyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhbmlzdGVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbnNvbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIFRleHQgb2JqZWN0c1xuICBwcml2YXRlIGh1ZE1pc3Npb25UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkVGFyZ2V0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSByYXdUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByYXdWYWx1ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYXVnZUxhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHpvb21WYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgem9vbU91dEhpdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgem9vbUluSGl0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB6b29tT3V0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6b29tSW5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgbGVmdFRhbmtMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpZ2h0VGFua0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbWlkQ3Jlc3RMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlZnRTbG9wZUhpbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByaWdodFNsb3BlSGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNhbmlzdGVyVmFsdWVCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb21wdEhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3JiaXRUYWdUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBkcm9wQnRuSGl0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBkcm9wQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmbG9hdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aWNrTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgLy8gUGFydGljbGVzXG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gS2V5Ym9hcmQgJiBnYW1lcGFkXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleUE/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVNwYWNlPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlFbnRlcj86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUgZ2FtZXBhZFByZXZBID0gZmFsc2U7XG4gIHByaXZhdGUgZ2FtZXBhZFByZXZMQiA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRQcmV2UkIgPSBmYWxzZTtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgYm91bmQgcmVmZXJlbmNlIGZvciBjbGVhbiBzaHV0ZG93blxuICBwcml2YXRlIGJvdW5kT25SZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdMYXVuY2hwYWRTY2VuZScgfSk7XG4gIH1cblxuICBjb25maWd1cmUoYXVkaW86IEdhbWVBdWRpbywgY2FsbGJhY2tzOiBTY2VuZUNhbGxiYWNrcywgaW5pdGlhbEhpZ2hTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gaW5pdGlhbEhpZ2hTY29yZTtcbiAgfVxuXG4gIHNldEhpZ2hTY29yZShoczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgaHMpO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhdW5jaHBhZF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbGF1bmNocGFkX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ja2V0JywgJ2Fzc2V0cy9zcHJpdGVzL3JvY2tldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Z1ZWxfb2ZmaWNlcicsICdhc3NldHMvc3ByaXRlcy9mdWVsX29mZmljZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnYW50cnlfdG93ZXInLCAnYXNzZXRzL3Nwcml0ZXMvZ2FudHJ5X3Rvd2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnVlbF9jYW5pc3RlcicsICdhc3NldHMvc3ByaXRlcy9mdWVsX2NhbmlzdGVyLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgc2FmZWx5XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGhhc2UgPSAncmVhZHknO1xuICAgIHRoaXMubWlzc2lvbnMgPSBidWlsZE1pc3Npb25Ub3VyKCk7XG4gICAgdGhpcy5taXNzaW9uSWR4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5vcmJpdHNIaXQgPSAwO1xuICAgIHRoaXMucGVyZmVjdFNuYXBzID0gMDtcbiAgICB0aGlzLmxhc3RPdXRjb21lID0gJ25vbmUnO1xuICAgIHRoaXMuY2hvc2VuVGFuayA9ICdsZWZ0JztcbiAgICB0aGlzLmNob3NlbkJlbmNobWFyayA9IDA7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnRpY2tMYWJlbHMgPSBbXTtcblxuICAgIC8vIDEuIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGF1bmNocGFkX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIFdvcmxkIGdyYXBoaWNzIChvcmJpdGFsIHJpbmcgdGFyZ2V0LCBsYXVuY2hwYWQgZnVlbCBob3NlLCBwYWQgZ2xvdylcbiAgICB0aGlzLndvcmxkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIDMuIExhdW5jaHBhZCBzcHJpdGVzXG4gICAgdGhpcy5nYW50cnlTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2FudHJ5X3Rvd2VyJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5yb2NrZXRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncm9ja2V0Jykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5vZmZpY2VyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Z1ZWxfb2ZmaWNlcicpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gNC4gUGFydGljbGVzIC8gZXhoYXVzdCBncmFwaGljc1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gNS4gQ29uc29sZSBncmFwaGljcyAmIEhVRCBncmFwaGljc1xuICAgIHRoaXMuY29uc29sZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG5cbiAgICAvLyA2LiBDYW5pc3RlciBzcHJpdGUgKGRyYWdnYWJsZSlcbiAgICB0aGlzLmNhbmlzdGVyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Z1ZWxfY2FuaXN0ZXInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDE1KTtcblxuICAgIC8vIDcuIENyZWF0ZSBjcmlzcCB0eXBvZ3JhcGh5IGVsZW1lbnRzXG4gICAgY29uc3QgbW9ub0JvbGQgPSAoc2l6ZTogbnVtYmVyLCBjb2xvciA9ICcjZjVlYmQ2JykgPT4gKHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGZvbnRTaXplOiBgJHtzaXplfXB4YCxcbiAgICAgIGNvbG9yLFxuICAgIH0pO1xuICAgIGNvbnN0IGRpc3BsYXlCb2xkID0gKHNpemU6IG51bWJlciwgY29sb3IgPSAnI2Y1ZWJkNicpID0+ICh7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBmb250U2l6ZTogYCR7c2l6ZX1weGAsXG4gICAgICBjb2xvcixcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkTWlzc2lvblRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdNSVNTSU9OIDEvMTAnLCBtb25vQm9sZCgxNSwgJyM0Y2UwZDInKSkuc2V0RGVwdGgoMjIpO1xuICAgIHRoaXMuaHVkVGFyZ2V0VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1JPVU5EIFRPIE5FQVJFU1QgMTAnLCBkaXNwbGF5Qm9sZCgxOCwgJyNmNWViZDYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMik7XG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRSAwJywgbW9ub0JvbGQoMTUsICcjZjViODJlJykpLnNldE9yaWdpbigxLCAwLjUpLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTVFJFQUsgMCcsIG1vbm9Cb2xkKDE0LCAnIzNkZGM4NCcpKS5zZXRPcmlnaW4oMSwgMC41KS5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDc2LCA0NCwgMHgxZjNjNGMsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgyNGE4OWUpXG4gICAgICAuc2V0RGVwdGgoMjEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FVRElPJywgbW9ub0JvbGQoMTMsICcjZjVlYmQ2JykpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdBVURJTycpO1xuICAgICAgdGhpcy5tdXRlQnRuQmcuc2V0U3Ryb2tlU3R5bGUoMiwgbXV0ZWQgPyAweGYwNWEyOCA6IDB4MjRhODllKTtcbiAgICAgIGlmICghbXV0ZWQpIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmF3VGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUkFXIFRFTEVNRVRSWScsIG1vbm9Cb2xkKDEyLCAnIzRjZTBkMicpKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5yYXdWYWx1ZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc0NyBMJywgbW9ub0JvbGQoMjYsICcjZjViODJlJykpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmdhdWdlTGFiZWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTUlEUE9JTlQgUFJPWElNSVRZJywgbW9ub0JvbGQoMTEsICcjZDZjOGFkJykpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gWm9vbSBjb250cm9sc1xuICAgIHRoaXMuem9vbU91dEhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ0LCA0NCwgMHgxYTM2NDYsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHg0Y2UwZDIpXG4gICAgICAuc2V0RGVwdGgoMTQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuem9vbU91dExhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyMjEyJywgZGlzcGxheUJvbGQoMjIsICcjZjVlYmQ2JykpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy56b29tSW5IaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0NCwgNDQsIDB4MWEzNjQ2LCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4NGNlMGQyKVxuICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnpvb21JbkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnKycsIGRpc3BsYXlCb2xkKDIyLCAnI2Y1ZWJkNicpKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMuem9vbVZhbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcxLjBcdTAwRDcnLCBtb25vQm9sZCgxMywgJyNmNWViZDYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNSk7XG5cbiAgICB0aGlzLnpvb21PdXRIaXQub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuYWRqdXN0Wm9vbSgtMC4yNSk7XG4gICAgfSk7XG4gICAgdGhpcy56b29tSW5IaXQub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuYWRqdXN0Wm9vbSgwLjI1KTtcbiAgICB9KTtcblxuICAgIC8vIEhpbGwgJiBUYW5rIGxhYmVsc1xuICAgIHRoaXMubGVmdFRhbmtMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzQwIEwnLCBtb25vQm9sZCgxNiwgJyNmNWViZDYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5yaWdodFRhbmtMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzUwIEwnLCBtb25vQm9sZCgxNiwgJyNmNWViZDYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5taWRDcmVzdExhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTUlEUE9JTlQgNDUnLCBtb25vQm9sZCgxMiwgJyMzZGRjODQnKSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMubGVmdFNsb3BlSGludCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjE5MCBST0xMUyBMRUZUJywgbW9ub0JvbGQoMTEsICcjZjViODJlJykpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMucmlnaHRTbG9wZUhpbnQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdST0xMUyBSSUdIVCBcdTIxOTInLCBtb25vQm9sZCgxMSwgJyMzZGRjODQnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMyk7XG5cbiAgICB0aGlzLmNhbmlzdGVyVmFsdWVCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnNDcgTCcsIG1vbm9Cb2xkKDE1LCAnIzBmMWIyNCcpKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNmNWI4MmUnKVxuICAgICAgLnNldFBhZGRpbmcoNiwgMywgNiwgMylcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICBjb25zdCBpc0NvYXJzZSA9IHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBoaW50Q29weSA9IGlzQ29hcnNlXG4gICAgICA/ICdEcmFnIGZ1ZWwgb250byB0aGUgaGlsbCBvciB0YXAgYSB0aWNrLCB0aGVuIHRhcCBEUk9QICYgRlVFTCdcbiAgICAgIDogJ0RyYWcgZnVlbCBvbnRvIHRoZSBoaWxsIChvciBjbGljayBhIHRpY2sgJiBwcmVzcyBEUk9QICYgRlVFTCknO1xuICAgIHRoaXMucHJvbXB0SGludFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGhpbnRDb3B5LCBkaXNwbGF5Qm9sZCgxMywgJyNkNmM4YWQnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNCk7XG5cbiAgICB0aGlzLm9yYml0VGFnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnT1JCSVRBTCBSSU5HIFRBUkdFVCcsIG1vbm9Cb2xkKDExLCAnI2Y1YjgyZScpKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBEcm9wICYgRnVlbCBjb25maXJtIGJ1dHRvblxuICAgIHRoaXMuZHJvcEJ0bkhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDE3NiwgNDYsIDB4ZjA1YTI4LCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhmNWViZDYpXG4gICAgICAuc2V0RGVwdGgoMTQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuZHJvcEJ0bkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRFJPUCAmIEZVRUwnLCBkaXNwbGF5Qm9sZCgxNiwgJyNmNWViZDYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNSk7XG5cbiAgICB0aGlzLmRyb3BCdG5IaXQub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICh0aGlzLnBoYXNlID09PSAncmVhZHknIHx8IHRoaXMucGhhc2UgPT09ICdkcmFnZ2luZycpICYmIHRoaXMuY2FuaXN0ZXJPbkhpbGwpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLnRyaWdnZXJSb2xsRnJvbVBsYWNlZCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRmxvYXRpbmcgZmVlZGJhY2sgdGV4dFxuICAgIHRoaXMuZmxvYXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCBkaXNwbGF5Qm9sZCgyMiwgJyMzZGRjODQnKSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0U3Ryb2tlKCcjMGYxYjI0JywgNSlcbiAgICAgIC5zZXREZXB0aCgzMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFBvb2wgb2YgdGljayBsYWJlbHMgKHVwIHRvIDExKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTE7IGkrKykge1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIG1vbm9Cb2xkKDExLCAnI2Q2YzhhZCcpKS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCgxMykuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnRpY2tMYWJlbHMucHVzaCh0KTtcbiAgICB9XG5cbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9uIGZvciBoaWxsICYgY2FuaXN0ZXJcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAncmVhZHknICYmIHRoaXMucGhhc2UgIT09ICdkcmFnZ2luZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgICAgLy8gSWdub3JlIGNsaWNrcyBvbiBidXR0b25zIGhhbmRsZWQgc2VwYXJhdGVseVxuICAgICAgaWYgKHRoaXMuaXNQb2ludEluUmVjdChwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy56b29tT3V0SGl0KSkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuaXNQb2ludEluUmVjdChwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy56b29tSW5IaXQpKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5pc1BvaW50SW5SZWN0KHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLm11dGVCdG5CZykpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmNhbmlzdGVyT25IaWxsICYmIHRoaXMuaXNQb2ludEluUmVjdChwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy5kcm9wQnRuSGl0KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBkaXN0Q2FuaXN0ZXIgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgICBwb2ludGVyLngsXG4gICAgICAgIHBvaW50ZXIueSxcbiAgICAgICAgdGhpcy5jYW5pc3RlclNwcml0ZS54LFxuICAgICAgICB0aGlzLmNhbmlzdGVyU3ByaXRlLnksXG4gICAgICApO1xuICAgICAgY29uc3QgaW5IaWxsWm9uZSA9XG4gICAgICAgIHBvaW50ZXIueCA+PSB0aGlzLm0uY29uc29sZVggKyAxMiAmJlxuICAgICAgICBwb2ludGVyLnggPD0gdGhpcy5tLmNvbnNvbGVYICsgdGhpcy5tLmNvbnNvbGVXIC0gMTIgJiZcbiAgICAgICAgcG9pbnRlci55ID49IHRoaXMubS5oaWxsQmFzZVkgLSB0aGlzLm0uaGlsbEhlaWdodCAtIDYwICYmXG4gICAgICAgIHBvaW50ZXIueSA8PSB0aGlzLm0uaGlsbEJhc2VZICsgNDI7XG5cbiAgICAgIGlmIChkaXN0Q2FuaXN0ZXIgPCA2OCB8fCBpbkhpbGxab25lKSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ0NhbmlzdGVyID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdkcmFnZ2luZyc7XG4gICAgICAgIHRoaXMuY2FuaXN0ZXJPbkhpbGwgPSB0cnVlO1xuICAgICAgICB0aGlzLnVwZGF0ZUNhbmlzdGVyRnJvbVBvaW50ZXJYKHBvaW50ZXIueCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmdDYW5pc3RlciB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAocG9pbnRlci5pc0Rvd24pIHtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnVwZGF0ZUNhbmlzdGVyRnJvbVBvaW50ZXJYKHBvaW50ZXIueCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ0NhbmlzdGVyKSByZXR1cm47XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdDYW5pc3RlciA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2RyYWdnaW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICAgIC8vIERpcmVjdCBkcmFnLWFuZC1yZWxlYXNlIHJvbGxzIGltbWVkaWF0ZWx5IVxuICAgICAgICB0aGlzLnRyaWdnZXJSb2xsRnJvbVBsYWNlZCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU2luZ2xlIGNsaWNrL3RhcCBwbGFjZXMgY2FuaXN0ZXIgb24gdGhlIGhpbGwgc28gcGxheWVyIGNhbiBmaW5lLXR1bmUgb3IgY2xpY2sgRFJPUCAmIEZVRUxcbiAgICAgICAgdGhpcy5waGFzZSA9ICdyZWFkeSc7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2xpZGVfdGljaycpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTW91c2Ugd2hlZWwgem9vbSBvdmVyIGNvbnNvbGVcbiAgICB0aGlzLmlucHV0Lm9uKCd3aGVlbCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2dvOiB1bmtub3duLCBfZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChcbiAgICAgICAgcG9pbnRlci54ID49IHRoaXMubS5jb25zb2xlWCAmJlxuICAgICAgICBwb2ludGVyLnggPD0gdGhpcy5tLmNvbnNvbGVYICsgdGhpcy5tLmNvbnNvbGVXICYmXG4gICAgICAgIHBvaW50ZXIueSA+PSB0aGlzLm0uY29uc29sZVkgJiZcbiAgICAgICAgcG9pbnRlci55IDw9IHRoaXMubS5jb25zb2xlWSArIHRoaXMubS5jb25zb2xlSFxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuYWRqdXN0Wm9vbShkeSA8IDAgPyAwLjI1IDogLTAuMjUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleUEgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgICB0aGlzLmtleUQgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgICB0aGlzLmtleVNwYWNlID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICAgIHRoaXMua2V5RW50ZXIgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpO1xuICAgIH1cblxuICAgIC8vIEluaXRpYWwgbGF5b3V0ICYgcmVzaXplIHN1YnNjcmlwdGlvblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmJvdW5kT25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25SZXNpemUpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG4gICAgICAgIHRoaXMuYm91bmRPblJlc2l6ZSA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2V0R2FtZXBsYXlWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TY2VuZVJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGlzUG9pbnRJblJlY3QocHg6IG51bWJlciwgcHk6IG51bWJlciwgcmVjdDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZSk6IGJvb2xlYW4ge1xuICAgIGlmICghcmVjdC52aXNpYmxlKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgaHcgPSByZWN0LndpZHRoICogMC41O1xuICAgIGNvbnN0IGhoID0gcmVjdC5oZWlnaHQgKiAwLjU7XG4gICAgcmV0dXJuIHB4ID49IHJlY3QueCAtIGh3ICYmIHB4IDw9IHJlY3QueCArIGh3ICYmIHB5ID49IHJlY3QueSAtIGhoICYmIHB5IDw9IHJlY3QueSArIGhoO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRHYW1lcGxheVZpc2libGUodmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGVsczogQXJyYXk8UGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QgJiB7IHNldFZpc2libGUodjogYm9vbGVhbik6IHVua25vd24gfT4gPSBbXG4gICAgICB0aGlzLmNvbnNvbGVHZngsXG4gICAgICB0aGlzLmh1ZEdmeCxcbiAgICAgIHRoaXMuaHVkTWlzc2lvblRleHQsXG4gICAgICB0aGlzLmh1ZFRhcmdldFRleHQsXG4gICAgICB0aGlzLmh1ZFNjb3JlVGV4dCxcbiAgICAgIHRoaXMuaHVkU3RyZWFrVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bkJnLFxuICAgICAgdGhpcy5tdXRlQnRuVGV4dCxcbiAgICAgIHRoaXMucmF3VGl0bGVUZXh0LFxuICAgICAgdGhpcy5yYXdWYWx1ZVRleHQsXG4gICAgICB0aGlzLmdhdWdlTGFiZWxUZXh0LFxuICAgICAgdGhpcy56b29tT3V0SGl0LFxuICAgICAgdGhpcy56b29tT3V0TGFiZWwsXG4gICAgICB0aGlzLnpvb21JbkhpdCxcbiAgICAgIHRoaXMuem9vbUluTGFiZWwsXG4gICAgICB0aGlzLnpvb21WYWxUZXh0LFxuICAgICAgdGhpcy5sZWZ0VGFua0xhYmVsLFxuICAgICAgdGhpcy5yaWdodFRhbmtMYWJlbCxcbiAgICAgIHRoaXMubWlkQ3Jlc3RMYWJlbCxcbiAgICAgIHRoaXMubGVmdFNsb3BlSGludCxcbiAgICAgIHRoaXMucmlnaHRTbG9wZUhpbnQsXG4gICAgICB0aGlzLmNhbmlzdGVyU3ByaXRlLFxuICAgICAgdGhpcy5jYW5pc3RlclZhbHVlQmFkZ2UsXG4gICAgICB0aGlzLnByb21wdEhpbnRUZXh0LFxuICAgICAgdGhpcy5kcm9wQnRuSGl0LFxuICAgICAgdGhpcy5kcm9wQnRuTGFiZWwsXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGVsIG9mIGVscykgZWwuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICBmb3IgKGNvbnN0IHRsIG9mIHRoaXMudGlja0xhYmVscykgdGwuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgfVxuXG4gIC8vIFB1YmxpYyBBUEkgY2FsbGVkIGZyb20gbWFpbi50cyAvIFVJIC8gd2luZG93LmdhbWVcbiAgc3RhcnRUb3VyKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5taXNzaW9ucyA9IGJ1aWxkTWlzc2lvblRvdXIoKTtcbiAgICB0aGlzLm1pc3Npb25JZHggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm9yYml0c0hpdCA9IDA7XG4gICAgdGhpcy5wZXJmZWN0U25hcHMgPSAwO1xuICAgIHRoaXMubGFzdE91dGNvbWUgPSAnbm9uZSc7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zZXRHYW1lcGxheVZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbigwLCBmYWxzZSk7XG4gIH1cblxuICByZXRyeUN1cnJlbnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnJldHJ5Q291bnRGb3JNaXNzaW9uICs9IDE7XG4gICAgdGhpcy5sb2FkTWlzc2lvbih0aGlzLm1pc3Npb25JZHgsIHRydWUpO1xuICB9XG5cbiAgYWR2YW5jZUFmdGVyTWlzcygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMubWlzc2lvbklkeCArIDEgPj0gdGhpcy5taXNzaW9ucy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoVG91cigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbklkeCArIDEsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwbGFjZUFuZERyb3AocmF3T3JUYXJnZXRWYWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3JlYWR5JyAmJiB0aGlzLnBoYXNlICE9PSAnZHJhZ2dpbmcnKSByZXR1cm47XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICBpZiAoIW1pc3Npb24pIHJldHVybjtcbiAgICBjb25zdCB1ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAocmF3T3JUYXJnZXRWYWx1ZSAtIG1pc3Npb24ubG93ZXIpIC8gKG1pc3Npb24udXBwZXIgLSBtaXNzaW9uLmxvd2VyKSxcbiAgICAgIDAuMDEsXG4gICAgICAwLjk5LFxuICAgICk7XG4gICAgdGhpcy5jYW5pc3Rlck9uSGlsbCA9IHRydWU7XG4gICAgdGhpcy5wbGFjZWRVID0gdTtcbiAgICB0aGlzLnRyaWdnZXJSb2xsRnJvbVBsYWNlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50TWlzc2lvbigpOiBNaXNzaW9uIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMubWlzc2lvbnNbdGhpcy5taXNzaW9uSWR4XSA/PyBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTWlzc2lvbihpZHg6IG51bWJlciwgaXNSZXRyeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbklkeCA9IGlkeDtcbiAgICBpZiAoIWlzUmV0cnkpIHRoaXMucmV0cnlDb3VudEZvck1pc3Npb24gPSAwO1xuICAgIHRoaXMucGhhc2UgPSAncmVhZHknO1xuICAgIHRoaXMubGFzdE91dGNvbWUgPSAnbm9uZSc7XG4gICAgdGhpcy5jYW5pc3Rlck9uSGlsbCA9IGZhbHNlO1xuICAgIHRoaXMuaXNEcmFnZ2luZ0NhbmlzdGVyID0gZmFsc2U7XG4gICAgdGhpcy5wbGFjZWRVID0gMC41O1xuICAgIHRoaXMucm9sbFUgPSAwLjU7XG4gICAgdGhpcy5yb2xsVmVsID0gMDtcbiAgICB0aGlzLmxlZnRUYW5rRmlsbCA9IDA7XG4gICAgdGhpcy5yaWdodFRhbmtGaWxsID0gMDtcbiAgICB0aGlzLnJvY2tldEZ1ZWxGaWxsID0gMDtcbiAgICB0aGlzLnB1bXBQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5sYXVuY2hFbGFwc2VkID0gMDtcbiAgICB0aGlzLnN1Y2Nlc3NUaW1lciA9IDA7XG4gICAgdGhpcy56b29tID0gMS4wO1xuICAgIHRoaXMudGFyZ2V0Wm9vbSA9IDEuMDtcbiAgICB0aGlzLnpvb21DZW50ZXIgPSAwLjU7XG4gICAgdGhpcy5sYXN0VGlja1N0ZXAgPSAtMTtcbiAgICB0aGlzLmNyZXN0UGluZ2VkID0gZmFsc2U7XG4gICAgdGhpcy5mbG9hdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgIGlmIChtaXNzaW9uKSB7XG4gICAgICB0aGlzLmh1ZE1pc3Npb25UZXh0LnNldFRleHQoYE1JU1NJT04gJHttaXNzaW9uLmluZGV4fS8ke3RoaXMubWlzc2lvbnMubGVuZ3RofWApO1xuICAgICAgdGhpcy5odWRUYXJnZXRUZXh0LnNldFRleHQobWlzc2lvbi5sYWJlbCk7XG4gICAgICB0aGlzLnJhd1ZhbHVlVGV4dC5zZXRUZXh0KGAke2Zvcm1hdE51bShtaXNzaW9uLnJhd1ZhbHVlKX0gTGApO1xuICAgICAgdGhpcy5sZWZ0VGFua0xhYmVsLnNldFRleHQoYCR7Zm9ybWF0TnVtKG1pc3Npb24ubG93ZXIpfSBMYCk7XG4gICAgICB0aGlzLnJpZ2h0VGFua0xhYmVsLnNldFRleHQoYCR7Zm9ybWF0TnVtKG1pc3Npb24udXBwZXIpfSBMYCk7XG4gICAgICB0aGlzLm1pZENyZXN0TGFiZWwuc2V0VGV4dChgQ1JFU1QgJHtmb3JtYXROdW0obWlzc2lvbi5taWRwb2ludCl9YCk7XG4gICAgICB0aGlzLmNhbmlzdGVyVmFsdWVCYWRnZS5zZXRUZXh0KGAke2Zvcm1hdE51bShtaXNzaW9uLnJhd1ZhbHVlKX0gTGApO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUh1ZFN0YXRzKCk7XG4gICAgdGhpcy5yZXNldFJvY2tldFRvUGFkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFN0YXRzKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7Zm9ybWF0TnVtKHRoaXMuc2NvcmUpfWApO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dC5zZXRUZXh0KGBTVFJFQUsgXHUwMEQ3JHt0aGlzLnN0cmVha31gKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRSb2NrZXRUb1BhZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubSkgcmV0dXJuO1xuICAgIHRoaXMucm9ja2V0U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMubS5wYWRDZW50ZXJYLCB0aGlzLm0ucGFkR3JvdW5kWSk7XG4gICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgY29uc3Qgcm9ja2V0VGFyZ2V0SCA9IE1hdGgubWluKHRoaXMubS5oICogMC40MiwgMjYwKTtcbiAgICB0aGlzLnJvY2tldFNwcml0ZS5zZXRTY2FsZShyb2NrZXRUYXJnZXRIIC8gNTEyKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRqdXN0Wm9vbShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoKHRoaXMudGFyZ2V0Wm9vbSArIGRlbHRhKSAqIDQpIC8gNCwgMS4wLCAyLjApO1xuICAgIGlmIChuZXh0ICE9PSB0aGlzLnRhcmdldFpvb20pIHtcbiAgICAgIHRoaXMudGFyZ2V0Wm9vbSA9IG5leHQ7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgeyByYXRlOiBkZWx0YSA+IDAgPyAxLjE1IDogMC45IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0VmlzaWJsZVVXaW5kb3coKTogeyB1TWluOiBudW1iZXI7IHVNYXg6IG51bWJlciB9IHtcbiAgICBjb25zdCBzcGFuID0gMSAvIHRoaXMuem9vbTtcbiAgICBjb25zdCBoYWxmID0gc3BhbiAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXIgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnpvb21DZW50ZXIsIGhhbGYsIDEgLSBoYWxmKTtcbiAgICByZXR1cm4geyB1TWluOiBjZW50ZXIgLSBoYWxmLCB1TWF4OiBjZW50ZXIgKyBoYWxmIH07XG4gIH1cblxuICBwcml2YXRlIHVUb0hpbGxQb3ModTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB7IHVNaW4sIHVNYXggfSA9IHRoaXMuZ2V0VmlzaWJsZVVXaW5kb3coKTtcbiAgICBjb25zdCBmcmFjID0gKHUgLSB1TWluKSAvICh1TWF4IC0gdU1pbik7XG4gICAgY29uc3QgeCA9IHRoaXMubS5oaWxsTGVmdFggKyBmcmFjICogKHRoaXMubS5oaWxsUmlnaHRYIC0gdGhpcy5tLmhpbGxMZWZ0WCk7XG4gICAgY29uc3QgY2xhbXBlZFUgPSBQaGFzZXIuTWF0aC5DbGFtcCh1LCAwLCAxKTtcbiAgICBjb25zdCBlbGV2YXRpb24gPSBNYXRoLnBvdyhNYXRoLnNpbihNYXRoLlBJICogY2xhbXBlZFUpLCAxLjM1KTtcbiAgICBjb25zdCB5ID0gdGhpcy5tLmhpbGxCYXNlWSAtIGVsZXZhdGlvbiAqIHRoaXMubS5oaWxsSGVpZ2h0O1xuICAgIHJldHVybiB7IHgsIHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgcG9pbnRlclhUb1UocHg6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgeyB1TWluLCB1TWF4IH0gPSB0aGlzLmdldFZpc2libGVVV2luZG93KCk7XG4gICAgY29uc3QgZnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgKHB4IC0gdGhpcy5tLmhpbGxMZWZ0WCkgLyAodGhpcy5tLmhpbGxSaWdodFggLSB0aGlzLm0uaGlsbExlZnRYKSxcbiAgICAgIDAsXG4gICAgICAxLFxuICAgICk7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkNsYW1wKHVNaW4gKyBmcmFjICogKHVNYXggLSB1TWluKSwgMC4wMSwgMC45OSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbmlzdGVyRnJvbVBvaW50ZXJYKHB4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB1ID0gdGhpcy5wb2ludGVyWFRvVShweCk7XG4gICAgdGhpcy5zZXRQbGFjZWRVKHUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRQbGFjZWRVKHU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucGxhY2VkVSA9IFBoYXNlci5NYXRoLkNsYW1wKHUsIDAuMDEsIDAuOTkpO1xuICAgIGNvbnN0IHN0ZXAgPSBNYXRoLnJvdW5kKHRoaXMucGxhY2VkVSAqIDIwKTtcbiAgICBpZiAoc3RlcCAhPT0gdGhpcy5sYXN0VGlja1N0ZXApIHtcbiAgICAgIHRoaXMubGFzdFRpY2tTdGVwID0gc3RlcDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2xpZGVfdGljaycsIHsgcmF0ZTogMC44NSArIHRoaXMucGxhY2VkVSAqIDAuMzUsIHZvbHVtZTogMC40NSB9KTtcbiAgICB9XG4gICAgY29uc3QgbmVhckNyZXN0ID0gTWF0aC5hYnModGhpcy5wbGFjZWRVIC0gMC41KSA8IDAuMDM7XG4gICAgaWYgKG5lYXJDcmVzdCAmJiAhdGhpcy5jcmVzdFBpbmdlZCkge1xuICAgICAgdGhpcy5jcmVzdFBpbmdlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NyZXN0X3BpbmcnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICB9IGVsc2UgaWYgKCFuZWFyQ3Jlc3QpIHtcbiAgICAgIHRoaXMuY3Jlc3RQaW5nZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJSb2xsRnJvbVBsYWNlZCgpOiB2b2lkIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgIGlmICghbWlzc2lvbikgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAncm9sbGluZyc7XG4gICAgdGhpcy5yb2xsVSA9IHRoaXMucGxhY2VkVTtcblxuICAgIC8vIEV4YWN0IG1pZHBvaW50ICh1ID49IDAuNSB3aXRoaW4gc2xpZ2h0IHRvbGVyYW5jZSBmb3IgZXhhY3QgbWlkcG9pbnQgbnVtYmVycykgQUxXQVlTIHNuYXBzIHJpZ2h0L3VwIVxuICAgIGNvbnN0IHNuYXBzUmlnaHQgPSB0aGlzLnBsYWNlZFUgPj0gMC40OTU7XG4gICAgdGhpcy5jaG9zZW5UYW5rID0gc25hcHNSaWdodCA/ICdyaWdodCcgOiAnbGVmdCc7XG4gICAgdGhpcy5jaG9zZW5CZW5jaG1hcmsgPSBzbmFwc1JpZ2h0ID8gbWlzc2lvbi51cHBlciA6IG1pc3Npb24ubG93ZXI7XG4gICAgdGhpcy5yb2xsVmVsID0gc25hcHNSaWdodCA/IDAuMzIgOiAtMC4zMjtcblxuICAgIGlmIChNYXRoLmFicyh0aGlzLnBsYWNlZFUgLSAwLjUpIDwgMC4wNDUpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY3Jlc3RfcGluZycsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgY29uc3QgY3Jlc3RQb3MgPSB0aGlzLnVUb0hpbGxQb3MoMC41KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChjcmVzdFBvcy54LCBjcmVzdFBvcy55IC0gMTYsIDB4M2RkYzg0LCAxNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExhdW5jaFNlcXVlbmNlKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgaWYgKCFtaXNzaW9uKSByZXR1cm47XG4gICAgdGhpcy5waGFzZSA9ICdsYXVuY2hpbmcnO1xuICAgIHRoaXMubGF1bmNoRWxhcHNlZCA9IDA7XG5cbiAgICBpZiAodGhpcy5jaG9zZW5CZW5jaG1hcmsgPT09IG1pc3Npb24uY29ycmVjdCkge1xuICAgICAgdGhpcy5sYXN0T3V0Y29tZSA9ICdzdWNjZXNzJztcbiAgICB9IGVsc2UgaWYgKHRoaXMuY2hvc2VuQmVuY2htYXJrIDwgbWlzc2lvbi5jb3JyZWN0KSB7XG4gICAgICB0aGlzLmxhc3RPdXRjb21lID0gJ3NwdXR0ZXInO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhc3RPdXRjb21lID0gJ292ZXJzaG9vdCc7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdsYXVuY2gnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgICB0aGlzLnBhZFNoYWtlID0gMC40NTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVMYXVuY2hPdXRjb21lKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgaWYgKCFtaXNzaW9uKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5sYXN0T3V0Y29tZSA9PT0gJ3N1Y2Nlc3MnKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3N1Y2Nlc3MnO1xuICAgICAgdGhpcy5zdWNjZXNzVGltZXIgPSAxLjY1O1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdvcmJpdF9zdWNjZXNzJywgeyB2b2x1bWU6IDAuODUgfSk7XG5cbiAgICAgIGNvbnN0IHRydWVVID0gKG1pc3Npb24ucmF3VmFsdWUgLSBtaXNzaW9uLmxvd2VyKSAvIChtaXNzaW9uLnVwcGVyIC0gbWlzc2lvbi5sb3dlcik7XG4gICAgICBjb25zdCBpc1BlcmZlY3RTbmFwID0gTWF0aC5hYnModGhpcy5wbGFjZWRVIC0gdHJ1ZVUpIDw9IDAuMDY1O1xuICAgICAgY29uc3QgYmFzZVB0cyA9IHRoaXMucmV0cnlDb3VudEZvck1pc3Npb24gPT09IDAgPyAxMDAgOiA2MDtcbiAgICAgIGNvbnN0IHNuYXBCb251cyA9IGlzUGVyZmVjdFNuYXAgPyA1MCA6IDA7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbih0aGlzLnN0cmVhayAtIDEsIDQpICogMjU7XG4gICAgICBjb25zdCBnYWluZWQgPSBiYXNlUHRzICsgc25hcEJvbnVzICsgc3RyZWFrQm9udXM7XG5cbiAgICAgIHRoaXMuc2NvcmUgKz0gZ2FpbmVkO1xuICAgICAgdGhpcy5vcmJpdHNIaXQgKz0gMTtcbiAgICAgIGlmIChpc1BlcmZlY3RTbmFwKSB0aGlzLnBlcmZlY3RTbmFwcyArPSAxO1xuXG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjb3JlU2F2ZWQodGhpcy5zY29yZSwgdGhpcy5wZXJmZWN0U25hcHMsIGZhbHNlKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkU3RhdHMoKTtcblxuICAgICAgLy8gQ2VsZWJyYXRvcnkgYnVyc3QgYXQgb3JiaXRhbCByaW5nXG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5tLnBhZENlbnRlclgsIHRoaXMubS5vcmJpdFksIDB4NGNlMGQyLCAyNik7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5tLnBhZENlbnRlclgsIHRoaXMubS5vcmJpdFksIDB4ZjViODJlLCAxOCk7XG5cbiAgICAgIGNvbnN0IGJhbm5lciA9IGlzUGVyZmVjdFNuYXBcbiAgICAgICAgPyBgUEVSRkVDVCBTTkFQISArJHtnYWluZWR9IFBUU2BcbiAgICAgICAgOiBgT1JCSVQgTE9DS0VEISArJHtnYWluZWR9IFBUU2A7XG4gICAgICB0aGlzLmZsb2F0VGV4dFxuICAgICAgICAuc2V0VGV4dChiYW5uZXIpXG4gICAgICAgIC5zZXRDb2xvcihpc1BlcmZlY3RTbmFwID8gJyNmNWI4MmUnIDogJyMzZGRjODQnKVxuICAgICAgICAuc2V0UG9zaXRpb24odGhpcy5tLnBhZENlbnRlclgsIHRoaXMubS5vcmJpdFkgKyA1MilcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGhhc2UgPSAnZGlzcGF0Y2hlcic7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFN0YXRzKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NvbW1zX2JlZXAnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgY29uc3QgZmVlZGJhY2sgPSBidWlsZERpc3BhdGNoZXJGZWVkYmFjayhtaXNzaW9uLCB0aGlzLmNob3NlbkJlbmNobWFyayk7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TaG93RGlzcGF0Y2hlcihmZWVkYmFjayk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hUb3VyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnBoYXNlID0gJ2dhbWVvdmVyJztcbiAgICBjb25zdCBpc05ld1JlY29yZCA9IHRoaXMuc2NvcmUgPj0gdGhpcy5oaWdoU2NvcmUgJiYgdGhpcy5zY29yZSA+IDA7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU2NvcmVTYXZlZCh0aGlzLnNjb3JlLCB0aGlzLnBlcmZlY3RTbmFwcywgdHJ1ZSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU2hvd1N1bW1hcnkoe1xuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgb3JiaXRzSGl0OiB0aGlzLm9yYml0c0hpdCxcbiAgICAgIHRvdGFsTWlzc2lvbnM6IHRoaXMubWlzc2lvbnMubGVuZ3RoLFxuICAgICAgcGVyZmVjdFNuYXBzOiB0aGlzLnBlcmZlY3RTbmFwcyxcbiAgICAgIGlzTmV3UmVjb3JkLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSA1NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHI6IDMgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FeGhhdXN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBpbnRlbnNlOiBib29sZWFuLCBzcHV0dGVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSBpbnRlbnNlID8gNCA6IDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBjb2xvciA9IHNwdXR0ZXJcbiAgICAgICAgPyBQaGFzZXIuVXRpbHMuQXJyYXkuR2V0UmFuZG9tKFsweDhiOWFhMywgMHg1YzZkNzgsIDB4ZjViODJlXSlcbiAgICAgICAgOiBQaGFzZXIuVXRpbHMuQXJyYXkuR2V0UmFuZG9tKFsweGZmNzk0MiwgMHhmNWI4MmUsIDB4ZjVlYmQ2LCAweDRjZTBkMl0pO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCxcbiAgICAgICAgeTogeSArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogKGludGVuc2UgPyA5NSA6IDU1KSxcbiAgICAgICAgdnk6IDg1ICsgTWF0aC5yYW5kb20oKSAqIChpbnRlbnNlID8gMTkwIDogOTApLFxuICAgICAgICByOiBzcHV0dGVyID8gNiArIE1hdGgucmFuZG9tKCkgKiA2IDogNCArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIERldGVybWluaXN0aWMgc3RlcCBoZWxwZXIgKGFsc28gdXNlZCBieSB3aW5kb3cuZ2FtZS5zaW0pXG4gIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy5pZGxlVGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBTbW9vdGggem9vbSBpbnRlcnBvbGF0aW9uXG4gICAgdGhpcy56b29tID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuem9vbSwgdGhpcy50YXJnZXRab29tLCBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAxMCkpO1xuICAgIGNvbnN0IHRhcmdldENlbnRlciA9IHRoaXMuY2FuaXN0ZXJPbkhpbGwgJiYgdGhpcy56b29tID4gMS4wNSA/IHRoaXMucGxhY2VkVSA6IDAuNTtcbiAgICB0aGlzLnpvb21DZW50ZXIgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy56b29tQ2VudGVyLCB0YXJnZXRDZW50ZXIsIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDYpKTtcbiAgICBpZiAodGhpcy56b29tVmFsVGV4dCkge1xuICAgICAgdGhpcy56b29tVmFsVGV4dC5zZXRUZXh0KGAke3RoaXMuem9vbS50b0ZpeGVkKDEpfVx1MDBEN2ApO1xuICAgIH1cblxuICAgIC8vIEtleWJvYXJkICYgR2FtZXBhZCBzbGlkaW5nIHdoZW4gcGxheWluZyAmIHJlYWR5XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgKHRoaXMucGhhc2UgPT09ICdyZWFkeScgfHwgdGhpcy5waGFzZSA9PT0gJ2RyYWdnaW5nJykpIHtcbiAgICAgIGxldCBtb3ZlRGlyID0gMDtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMua2V5QT8uaXNEb3duKSBtb3ZlRGlyIC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIG1vdmVEaXIgKz0gMTtcblxuICAgICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgICBjb25zdCBwYWRzID0gdHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICAgIGNvbnN0IGdwID0gcGFkcz8uWzBdO1xuICAgICAgaWYgKGdwKSB7XG4gICAgICAgIGNvbnN0IGF4ID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgICAgICBpZiAoTWF0aC5hYnMoYXgpID4gMC4yNSkgbW92ZURpciArPSBNYXRoLnNpZ24oYXgpO1xuICAgICAgICBpZiAoZ3AuYnV0dG9uc1sxNF0/LnByZXNzZWQpIG1vdmVEaXIgLT0gMTtcbiAgICAgICAgaWYgKGdwLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSBtb3ZlRGlyICs9IDE7XG5cbiAgICAgICAgY29uc3QgYU5vdyA9IEJvb2xlYW4oZ3AuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgICAgIGlmIChhTm93ICYmICF0aGlzLmdhbWVwYWRQcmV2QSAmJiB0aGlzLmNhbmlzdGVyT25IaWxsKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyUm9sbEZyb21QbGFjZWQoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmdhbWVwYWRQcmV2QSA9IGFOb3c7XG5cbiAgICAgICAgY29uc3QgbGJOb3cgPSBCb29sZWFuKGdwLmJ1dHRvbnNbNF0/LnByZXNzZWQpO1xuICAgICAgICBpZiAobGJOb3cgJiYgIXRoaXMuZ2FtZXBhZFByZXZMQikgdGhpcy5hZGp1c3Rab29tKC0wLjI1KTtcbiAgICAgICAgdGhpcy5nYW1lcGFkUHJldkxCID0gbGJOb3c7XG5cbiAgICAgICAgY29uc3QgcmJOb3cgPSBCb29sZWFuKGdwLmJ1dHRvbnNbNV0/LnByZXNzZWQpO1xuICAgICAgICBpZiAocmJOb3cgJiYgIXRoaXMuZ2FtZXBhZFByZXZSQikgdGhpcy5hZGp1c3Rab29tKDAuMjUpO1xuICAgICAgICB0aGlzLmdhbWVwYWRQcmV2UkIgPSByYk5vdztcbiAgICAgIH1cblxuICAgICAgaWYgKG1vdmVEaXIgIT09IDApIHtcbiAgICAgICAgdGhpcy5jYW5pc3Rlck9uSGlsbCA9IHRydWU7XG4gICAgICAgIHRoaXMuc2V0UGxhY2VkVSh0aGlzLnBsYWNlZFUgKyBtb3ZlRGlyICogY2xhbXBlZER0ICogMC41Mik7XG4gICAgICB9XG5cbiAgICAgIGlmIChcbiAgICAgICAgdGhpcy5jYW5pc3Rlck9uSGlsbCAmJlxuICAgICAgICAoKHRoaXMua2V5U3BhY2UgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5U3BhY2UpKSB8fFxuICAgICAgICAgICh0aGlzLmtleUVudGVyICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleUVudGVyKSkpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyUm9sbEZyb21QbGFjZWQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQaGFzZSBzdGF0ZSBtYWNoaW5lXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdyb2xsaW5nJykge1xuICAgICAgY29uc3QgYWNjZWwgPSB0aGlzLmNob3NlblRhbmsgPT09ICdyaWdodCcgPyAxLjg1IDogLTEuODU7XG4gICAgICB0aGlzLnJvbGxWZWwgKz0gYWNjZWwgKiBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLnJvbGxVICs9IHRoaXMucm9sbFZlbCAqIGNsYW1wZWREdDtcblxuICAgICAgaWYgKHRoaXMuY2hvc2VuVGFuayA9PT0gJ2xlZnQnICYmIHRoaXMucm9sbFUgPD0gMCkge1xuICAgICAgICB0aGlzLnJvbGxVID0gMDtcbiAgICAgICAgdGhpcy5sZWZ0VGFua0ZpbGwgPSAxO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3JvbGxfc25hcCcsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLm0uaGlsbExlZnRYLCB0aGlzLm0uaGlsbEJhc2VZLCAweGY1YjgyZSwgMTQpO1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3B1bXBpbmcnO1xuICAgICAgICB0aGlzLnB1bXBQcm9ncmVzcyA9IDA7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY2hvc2VuVGFuayA9PT0gJ3JpZ2h0JyAmJiB0aGlzLnJvbGxVID49IDEpIHtcbiAgICAgICAgdGhpcy5yb2xsVSA9IDE7XG4gICAgICAgIHRoaXMucmlnaHRUYW5rRmlsbCA9IDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgncm9sbF9zbmFwJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMubS5oaWxsUmlnaHRYLCB0aGlzLm0uaGlsbEJhc2VZLCAweDNkZGM4NCwgMTQpO1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3B1bXBpbmcnO1xuICAgICAgICB0aGlzLnB1bXBQcm9ncmVzcyA9IDA7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncHVtcGluZycpIHtcbiAgICAgIHRoaXMucHVtcFByb2dyZXNzICs9IGNsYW1wZWREdCAqIDEuNDU7XG4gICAgICB0aGlzLnJvY2tldEZ1ZWxGaWxsID0gTWF0aC5taW4oMSwgdGhpcy5wdW1wUHJvZ3Jlc3MpO1xuICAgICAgaWYgKHRoaXMucHVtcFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5zdGFydExhdW5jaFNlcXVlbmNlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbGF1bmNoaW5nJykge1xuICAgICAgdGhpcy5sYXVuY2hFbGFwc2VkICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLnBhZFNoYWtlID4gMCkgdGhpcy5wYWRTaGFrZSA9IE1hdGgubWF4KDAsIHRoaXMucGFkU2hha2UgLSBjbGFtcGVkRHQpO1xuXG4gICAgICBjb25zdCBzdGFydFkgPSB0aGlzLm0ucGFkR3JvdW5kWTtcbiAgICAgIGNvbnN0IHRhcmdldE9yYml0WSA9IHRoaXMubS5vcmJpdFkgKyAyNDtcblxuICAgICAgaWYgKHRoaXMubGFzdE91dGNvbWUgPT09ICdzdWNjZXNzJykge1xuICAgICAgICBjb25zdCBkdXIgPSAxLjM1O1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgdGhpcy5sYXVuY2hFbGFwc2VkIC8gZHVyKTtcbiAgICAgICAgY29uc3QgZWFzZWQgPSAxIC0gTWF0aC5wb3coMSAtIHQsIDIuNCk7XG4gICAgICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRZLCB0YXJnZXRPcmJpdFksIGVhc2VkKTtcbiAgICAgICAgY29uc3Qgc2hha2VYID0gdGhpcy5wYWRTaGFrZSA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2IDogMDtcbiAgICAgICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5tLnBhZENlbnRlclggKyBzaGFrZVgsIHkpO1xuICAgICAgICBjb25zdCBiYXNlU2NhbGUgPSBNYXRoLm1pbih0aGlzLm0uaCAqIDAuNDIsIDI2MCkgLyA1MTI7XG4gICAgICAgIHRoaXMucm9ja2V0U3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqIFBoYXNlci5NYXRoLkxpbmVhcigxLCAwLjU4LCBlYXNlZCkpO1xuICAgICAgICB0aGlzLnNwYXduRXhoYXVzdCh0aGlzLnJvY2tldFNwcml0ZS54LCB0aGlzLnJvY2tldFNwcml0ZS55IC0gNCwgdHJ1ZSwgZmFsc2UpO1xuICAgICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZUxhdW5jaE91dGNvbWUoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmxhc3RPdXRjb21lID09PSAnc3B1dHRlcicpIHtcbiAgICAgICAgY29uc3QgZHVyID0gMS40NTtcbiAgICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHRoaXMubGF1bmNoRWxhcHNlZCAvIGR1cik7XG4gICAgICAgIGNvbnN0IHBlYWtZID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgdGFyZ2V0T3JiaXRZLCAwLjQ1KTtcbiAgICAgICAgaWYgKHQgPCAwLjU1KSB7XG4gICAgICAgICAgY29uc3QgdXBUID0gdCAvIDAuNTU7XG4gICAgICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFksIHBlYWtZLCAxIC0gTWF0aC5wb3coMSAtIHVwVCwgMikpO1xuICAgICAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHQgKiA0MikgKiA1O1xuICAgICAgICAgIHRoaXMucm9ja2V0U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMubS5wYWRDZW50ZXJYICsgd29iYmxlLCB5KTtcbiAgICAgICAgICB0aGlzLnJvY2tldFNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLnNpbih0ICogMjgpICogMC4wOCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkV4aGF1c3QodGhpcy5yb2NrZXRTcHJpdGUueCwgdGhpcy5yb2NrZXRTcHJpdGUueSAtIDQsIGZhbHNlLCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoTWF0aC5hYnModCAtIDAuNTYpIDwgMC4wMykge1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzcHV0dGVyX2ZhaWwnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgZG93blQgPSAodCAtIDAuNTUpIC8gMC40NTtcbiAgICAgICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHBlYWtZLCBzdGFydFksIGRvd25UICogZG93blQpO1xuICAgICAgICAgIHRoaXMucm9ja2V0U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMubS5wYWRDZW50ZXJYLCB5KTtcbiAgICAgICAgICB0aGlzLnJvY2tldFNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLnNpbihkb3duVCAqIDgpICogMC4xMik7XG4gICAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjQ1KSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduRXhoYXVzdCh0aGlzLnJvY2tldFNwcml0ZS54LCB0aGlzLnJvY2tldFNwcml0ZS55IC0gOCwgZmFsc2UsIHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5yZXNldFJvY2tldFRvUGFkKCk7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZUxhdW5jaE91dGNvbWUoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmxhc3RPdXRjb21lID09PSAnb3ZlcnNob290Jykge1xuICAgICAgICBjb25zdCBkdXIgPSAxLjE1O1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgdGhpcy5sYXVuY2hFbGFwc2VkIC8gZHVyKTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHQgLSAwLjI1KSA8IDAuMDMpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ292ZXJzaG9vdF9mYWlsJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZWFzZWQgPSBNYXRoLnBvdyh0LCAxLjU1KTtcbiAgICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFksIC0xNjAsIGVhc2VkKTtcbiAgICAgICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5tLnBhZENlbnRlclggKyBNYXRoLnNpbih0ICogMzYpICogNCwgeSk7XG4gICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IE1hdGgubWluKHRoaXMubS5oICogMC40MiwgMjYwKSAvIDUxMjtcbiAgICAgICAgdGhpcy5yb2NrZXRTcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlICogUGhhc2VyLk1hdGguTGluZWFyKDEsIDAuMzUsIGVhc2VkKSk7XG4gICAgICAgIHRoaXMuc3Bhd25FeGhhdXN0KHRoaXMucm9ja2V0U3ByaXRlLngsIHRoaXMucm9ja2V0U3ByaXRlLnkgLSA0LCB0cnVlLCBmYWxzZSk7XG4gICAgICAgIGlmICh0ID49IDEpIHtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlTGF1bmNoT3V0Y29tZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc3VjY2VzcycpIHtcbiAgICAgIHRoaXMuc3VjY2Vzc1RpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIC8vIEdlbnRsZSBvcmJpdGFsIGJvYlxuICAgICAgdGhpcy5yb2NrZXRTcHJpdGUueSA9IHRoaXMubS5vcmJpdFkgKyAyNCArIE1hdGguc2luKHRoaXMuaWRsZVRpbWUgKiA2KSAqIDU7XG4gICAgICBpZiAodGhpcy5zdWNjZXNzVGltZXIgPD0gMCkge1xuICAgICAgICBpZiAodGhpcy5taXNzaW9uSWR4ICsgMSA+PSB0aGlzLm1pc3Npb25zLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuZmluaXNoVG91cigpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSWR4ICsgMSwgZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAueCArPSBwLnZ4ICogY2xhbXBlZER0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgICAgcC5hbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT2ZmaWNlciBzdWJ0bGUgYW5pbWF0aW9uIChhbmNob3JlZCBmbHVzaCB3aXRoIGJvdHRvbSBmb3JlZ3JvdW5kKVxuICAgIGlmICh0aGlzLm9mZmljZXJTcHJpdGUgJiYgdGhpcy5tKSB7XG4gICAgICBjb25zdCBob3AgPSB0aGlzLnBoYXNlID09PSAnc3VjY2VzcycgPyBNYXRoLmFicyhNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogMTEpKSAqIDE0IDogTWF0aC5zaW4odGhpcy5pZGxlVGltZSAqIDIuNSkgKiAyO1xuICAgICAgdGhpcy5vZmZpY2VyU3ByaXRlLnkgPSB0aGlzLm0uaCArIDQgLSBob3A7XG4gICAgfVxuXG4gICAgLy8gUmVkcmF3IGR5bmFtaWMgZ3JhcGhpY3NcbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZGVsdGEgLyAxMDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm0pIHJldHVybjtcbiAgICB0aGlzLmRyYXdXb3JsZExheWVyKCk7XG4gICAgdGhpcy5kcmF3UGFydGljbGVzKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZHJhd0h1ZExheWVyKCk7XG4gICAgICB0aGlzLmRyYXdDb25zb2xlQW5kSGlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dvcmxkTGF5ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMud29ybGRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gR2xvd2luZyBPcmJpdGFsIFJpbmcgdGFyZ2V0IGJhbmQgb3ZlciB0aGUgcm9ja2V0IGxhdW5jaCBjb3JyaWRvclxuICAgIGNvbnN0IHJ4ID0gdGhpcy5tLnBhZENlbnRlclg7XG4gICAgY29uc3QgcnkgPSB0aGlzLm0ub3JiaXRZO1xuICAgIGNvbnN0IHJpbmdXID0gTWF0aC5taW4odGhpcy5tLncgKiAwLjI0LCAyMTApO1xuICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogMy4yKTtcblxuICAgIGcubGluZVN0eWxlKDUsIDB4ZjViODJlLCBwdWxzZSAqIDAuMzUpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShyeCwgcnksIHJpbmdXLCAyOCk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweGY1YjgyZSwgMC45KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UocngsIHJ5LCByaW5nVyAqIDAuOTIsIDIyKTtcblxuICAgIC8vIFRhcmdldCBjcm9zc2hhaXIgcGlwXG4gICAgZy5maWxsU3R5bGUoMHg0Y2UwZDIsIDAuOSk7XG4gICAgZy5maWxsQ2lyY2xlKHJ4LCByeSwgNC41KTtcblxuICAgIHRoaXMub3JiaXRUYWdUZXh0LnNldFBvc2l0aW9uKHJ4LCByeSAtIDE4KTtcblxuICAgIC8vIEZ1ZWwgaG9zZSBjb25kdWl0IGZyb20gY29uc29sZSB0byBnYW50cnkgZHVyaW5nIHB1bXBpbmcgb25seVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdwdW1waW5nJykge1xuICAgICAgY29uc3Qgc3RhcnRYID0gdGhpcy5tLmNvbnNvbGVYICsgdGhpcy5tLmNvbnNvbGVXIC0gNjtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMubS5oaWxsQmFzZVkgKyAxMjtcbiAgICAgIGNvbnN0IG1pZFggPSB0aGlzLmdhbnRyeVNwcml0ZS54O1xuICAgICAgY29uc3QgbWlkWSA9IHRoaXMubS5wYWRHcm91bmRZIC0gMjY7XG4gICAgICBjb25zdCBlbmRYID0gdGhpcy5yb2NrZXRTcHJpdGUueDtcbiAgICAgIGNvbnN0IGVuZFkgPSB0aGlzLm0ucGFkR3JvdW5kWSAtIHRoaXMucm9ja2V0U3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjU1O1xuXG4gICAgICBnLmxpbmVTdHlsZSg2LCAweDE1MmIzOCwgMC45NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oc3RhcnRYLCBzdGFydFkpO1xuICAgICAgZy5saW5lVG8obWlkWCwgbWlkWSk7XG4gICAgICBnLmxpbmVUbyhlbmRYLCBlbmRZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBjb25zdCBmdWVsQ29sb3IgPSB0aGlzLmNob3NlblRhbmsgPT09ICdyaWdodCcgPyAweDNkZGM4NCA6IDB4ZjViODJlO1xuICAgICAgZy5saW5lU3R5bGUoMywgZnVlbENvbG9yLCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzdGFydFgsIHN0YXJ0WSk7XG4gICAgICBnLmxpbmVUbyhtaWRYLCBtaWRZKTtcbiAgICAgIGcubGluZVRvKGVuZFgsIGVuZFkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAncHVtcGluZycpIHtcbiAgICAgICAgY29uc3QgcHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRYLCBlbmRYLCB0aGlzLnB1bXBQcm9ncmVzcyk7XG4gICAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgZW5kWSwgdGhpcy5wdW1wUHJvZ3Jlc3MpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGY1ZWJkNiwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShweCwgcHksIDYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJvY2tldCBmdWVsIGxldmVsIGJhciBvbiB0aGUgbGF1bmNocGFkIGRlY2tcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYmFyVyA9IDkyO1xuICAgICAgY29uc3QgYmFySCA9IDEwO1xuICAgICAgY29uc3QgYnggPSB0aGlzLm0ucGFkQ2VudGVyWCAtIGJhclcgKiAwLjU7XG4gICAgICBjb25zdCBieSA9IHRoaXMubS5wYWRHcm91bmRZICsgODtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MGYxYjI0LCAwLjg1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVywgYmFySCwgNCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZjVlYmQ2LCAwLjYpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChieCwgYnksIGJhclcsIGJhckgsIDQpO1xuICAgICAgaWYgKHRoaXMucm9ja2V0RnVlbEZpbGwgPiAwKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKHRoaXMuY2hvc2VuVGFuayA9PT0gJ3JpZ2h0JyA/IDB4M2RkYzg0IDogMHhmNWI4MmUsIDEpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChieCArIDIsIGJ5ICsgMiwgKGJhclcgLSA0KSAqIHRoaXMucm9ja2V0RnVlbEZpbGwsIGJhckggLSA0LCAzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgcC5hbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAucik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SHVkTGF5ZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuaHVkR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZSgweDBlMjMzMCwgMC45Mik7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB0aGlzLm0udywgdGhpcy5tLmh1ZEgpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MjRhODllLCAwLjg1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDAsIHRoaXMubS5odWRIKTtcbiAgICBnLmxpbmVUbyh0aGlzLm0udywgdGhpcy5tLmh1ZEgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gVGFyZ2V0IGJlbmNobWFyayBwaWxsIGJlaGluZCBodWRUYXJnZXRUZXh0XG4gICAgY29uc3QgcGlsbFcgPSBNYXRoLm1pbih0aGlzLm0udyAqIDAuMzQsIDI5MCk7XG4gICAgY29uc3QgcGlsbEggPSBNYXRoLm1pbih0aGlzLm0uaHVkSCAtIDE0LCAzNik7XG4gICAgY29uc3QgcGlsbFggPSB0aGlzLm0udyAqIDAuNDYgLSBwaWxsVyAqIDAuNTtcbiAgICBjb25zdCBwaWxsWSA9ICh0aGlzLm0uaHVkSCAtIHBpbGxIKSAqIDAuNTtcbiAgICBnLmZpbGxTdHlsZSgweGYwNWEyOCwgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocGlsbFgsIHBpbGxZLCBwaWxsVywgcGlsbEgsIDgpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4ZjVlYmQ2LCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocGlsbFgsIHBpbGxZLCBwaWxsVywgcGlsbEgsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29uc29sZUFuZEhpbGwoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29uc29sZUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCB7IGNvbnNvbGVYOiBjeCwgY29uc29sZVk6IGN5LCBjb25zb2xlVzogY3csIGNvbnNvbGVIOiBjaCB9ID0gdGhpcy5tO1xuXG4gICAgLy8gMS4gUmV0cm8gU3BhY2UtQWdlbmN5IENvbnNvbGUgQ2hhc3Npc1xuICAgIGcuZmlsbFN0eWxlKDB4MTEyNTMxLCAwLjkzKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCwgY3ksIGN3LCBjaCwgMTQpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4ZjVlYmQ2LCAwLjkyKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4LCBjeSwgY3csIGNoLCAxNCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDI0YTg5ZSwgMC40NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCArIDYsIGN5ICsgNiwgY3cgLSAxMiwgY2ggLSAxMiwgMTApO1xuXG4gICAgLy8gU3VidGxlIGNyaXNwIHRlbGVtZXRyeSBncmlkIGluc2lkZSBjb25zb2xlXG4gICAgZy5saW5lU3R5bGUoMSwgMHgyNGE4OWUsIDAuMTQpO1xuICAgIGNvbnN0IGdyaWRTdGVwID0gMjg7XG4gICAgZm9yIChsZXQgZ3ggPSBjeCArIDIwOyBneCA8IGN4ICsgY3cgLSAxNjsgZ3ggKz0gZ3JpZFN0ZXApIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhneCwgY3kgKyAxNCk7XG4gICAgICBnLmxpbmVUbyhneCwgY3kgKyBjaCAtIDE0KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICBmb3IgKGxldCBneSA9IGN5ICsgMjA7IGd5IDwgY3kgKyBjaCAtIDE0OyBneSArPSBncmlkU3RlcCkge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKGN4ICsgMTQsIGd5KTtcbiAgICAgIGcubGluZVRvKGN4ICsgY3cgLSAxNCwgZ3kpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUmF3IFRlbGVtZXRyeSBSZWFkb3V0IEJveCAodG9wLWxlZnQgb2YgY29uc29sZSlcbiAgICBjb25zdCByYXdCb3hXID0gTWF0aC5taW4oY3cgKiAwLjI4LCAxNjgpO1xuICAgIGNvbnN0IHJhd0JveEggPSB0aGlzLm0uaXNDb21wYWN0ID8gNDggOiA1ODtcbiAgICBnLmZpbGxTdHlsZSgweDBhMTkyMiwgMC45Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggKyAxNCwgY3kgKyAxMiwgcmF3Qm94VywgcmF3Qm94SCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmNWI4MmUsIDAuODUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggKyAxNCwgY3kgKyAxMiwgcmF3Qm94VywgcmF3Qm94SCwgOCk7XG5cbiAgICAvLyAzLiBDdXJ2ZWQgQ29sb3IgTWV0ZXIgR2F1Z2UgKHRvcC1jZW50ZXIgb2YgY29uc29sZSwgc2hpZnRzIHllbGxvdyAtPiBncmVlbiBhdCBtaWRwb2ludCBjcmVzdClcbiAgICBjb25zdCBpc1NldHRsZWQgPVxuICAgICAgdGhpcy5waGFzZSA9PT0gJ3JvbGxpbmcnIHx8XG4gICAgICB0aGlzLnBoYXNlID09PSAncHVtcGluZycgfHxcbiAgICAgIHRoaXMucGhhc2UgPT09ICdsYXVuY2hpbmcnIHx8XG4gICAgICB0aGlzLnBoYXNlID09PSAnc3VjY2VzcycgfHxcbiAgICAgIHRoaXMucGhhc2UgPT09ICdkaXNwYXRjaGVyJztcbiAgICBjb25zdCBhY3RpdmVVID0gaXNTZXR0bGVkID8gdGhpcy5yb2xsVSA6IHRoaXMucGxhY2VkVTtcbiAgICBjb25zdCBwcm94aW1pdHkgPSB0aGlzLmNhbmlzdGVyT25IaWxsID8gTWF0aC5tYXgoMCwgMSAtIE1hdGguYWJzKGFjdGl2ZVUgLSAwLjUpICogMikgOiAwO1xuICAgIHRoaXMuZHJhd01pZHBvaW50R2F1Z2UoZywgdGhpcy5tLmdhdWdlQ3gsIHRoaXMubS5nYXVnZUN5LCB0aGlzLm0uZ2F1Z2VSLCBhY3RpdmVVLCBwcm94aW1pdHkpO1xuXG4gICAgLy8gNC4gSGlsbC1TaGFwZWQgTnVtYmVyIExpbmVcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuICAgIGlmICghbWlzc2lvbikgcmV0dXJuO1xuXG4gICAgY29uc3QgeyB1TWluLCB1TWF4IH0gPSB0aGlzLmdldFZpc2libGVVV2luZG93KCk7XG4gICAgY29uc3Qgc3RlcHMgPSA2NDtcblxuICAgIC8vIEZpbGxlZCBoaWxsIHNpbGhvdWV0dGVcbiAgICBnLmZpbGxTdHlsZSgweDFiM2E0YSwgMC43Mik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBjb25zdCBmaXJzdFB0ID0gdGhpcy51VG9IaWxsUG9zKHVNaW4pO1xuICAgIGcubW92ZVRvKGZpcnN0UHQueCwgdGhpcy5tLmhpbGxCYXNlWSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdSA9IHVNaW4gKyAoaSAvIHN0ZXBzKSAqICh1TWF4IC0gdU1pbik7XG4gICAgICBjb25zdCBwdCA9IHRoaXMudVRvSGlsbFBvcyh1KTtcbiAgICAgIGcubGluZVRvKHB0LngsIHB0LnkpO1xuICAgIH1cbiAgICBjb25zdCBsYXN0UHQgPSB0aGlzLnVUb0hpbGxQb3ModU1heCk7XG4gICAgZy5saW5lVG8obGFzdFB0LngsIHRoaXMubS5oaWxsQmFzZVkpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gTGVmdCBzbG9wZSBhcmMgKGFtYmVyLWdvbGQ6IHJvbGxzIGxlZnQpICYgUmlnaHQgc2xvcGUgYXJjIChlbWVyYWxkLWdyZWVuOiByb2xscyByaWdodClcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHUwID0gdU1pbiArIChpIC8gc3RlcHMpICogKHVNYXggLSB1TWluKTtcbiAgICAgIGNvbnN0IHUxID0gdU1pbiArICgoaSArIDEpIC8gc3RlcHMpICogKHVNYXggLSB1TWluKTtcbiAgICAgIGNvbnN0IHAwID0gdGhpcy51VG9IaWxsUG9zKHUwKTtcbiAgICAgIGNvbnN0IHAxID0gdGhpcy51VG9IaWxsUG9zKHUxKTtcbiAgICAgIGNvbnN0IG1pZFNlZyA9ICh1MCArIHUxKSAqIDAuNTtcbiAgICAgIGNvbnN0IGRpc3RNaWQgPSBNYXRoLmFicyhtaWRTZWcgLSAwLjUpO1xuICAgICAgY29uc3QgY29sb3IgPVxuICAgICAgICBkaXN0TWlkIDwgMC4wNCA/IDB4M2RkYzg0IDogbWlkU2VnIDwgMC41ID8gMHhmNWI4MmUgOiAweDI0Yzc5YTtcbiAgICAgIGcubGluZVN0eWxlKDUsIGNvbG9yLCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICAgIGcubGluZVRvKHAxLngsIHAxLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gTWlkcG9pbnQgdmVydGljYWwgY3Jlc3QgZ3VpZGUgbGluZVxuICAgIGlmICgwLjUgPj0gdU1pbiAmJiAwLjUgPD0gdU1heCkge1xuICAgICAgY29uc3QgY3Jlc3QgPSB0aGlzLnVUb0hpbGxQb3MoMC41KTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4M2RkYzg0LCAwLjc1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhjcmVzdC54LCBjcmVzdC55KTtcbiAgICAgIGcubGluZVRvKGNyZXN0LngsIHRoaXMubS5oaWxsQmFzZVkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4M2RkYzg0LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShjcmVzdC54LCBjcmVzdC55LCA3KTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZjVlYmQ2LCAxKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGNyZXN0LngsIGNyZXN0LnksIDcpO1xuXG4gICAgICB0aGlzLm1pZENyZXN0TGFiZWwuc2V0UG9zaXRpb24oY3Jlc3QueCwgY3Jlc3QueSAtIDEyKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1pZENyZXN0TGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gVGljayBtYXJrcyBhbG9uZyB0aGUgaGlsbCAoMTAgbWFqb3IgZGl2aXNpb25zLCBwbHVzIGZpbmVyIHRpY2tzIHdoZW4gem9vbWVkKVxuICAgIGNvbnN0IHRpY2tDb3VudCA9IDEwO1xuICAgIGxldCBsYWJlbElkeCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gdGlja0NvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSBpIC8gdGlja0NvdW50O1xuICAgICAgaWYgKHUgPCB1TWluIC0gMC4wMDEgfHwgdSA+IHVNYXggKyAwLjAwMSkgY29udGludWU7XG4gICAgICBjb25zdCBwdCA9IHRoaXMudVRvSGlsbFBvcyh1KTtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSBpID09PSAwIHx8IGkgPT09IDUgfHwgaSA9PT0gMTA7XG4gICAgICBjb25zdCB0aWNrTGVuID0gaXNNYWpvciA/IDE0IDogOTtcbiAgICAgIGcubGluZVN0eWxlKGlzTWFqb3IgPyAyLjUgOiAxLjUsIGkgPT09IDUgPyAweDNkZGM4NCA6IDB4ZjVlYmQ2LCBpc01ham9yID8gMC45NSA6IDAuNjUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHB0LngsIHB0LnkgLSAzKTtcbiAgICAgIGcubGluZVRvKHB0LngsIHB0LnkgKyB0aWNrTGVuKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTdWItdGlja3Mgd2hlbiB6b29tZWQgaW4gKD49IDEuNHgpXG4gICAgICBpZiAodGhpcy56b29tID49IDEuMzUgJiYgaSA8IHRpY2tDb3VudCkge1xuICAgICAgICBjb25zdCBzdWJVID0gKGkgKyAwLjUpIC8gdGlja0NvdW50O1xuICAgICAgICBpZiAoc3ViVSA+PSB1TWluICYmIHN1YlUgPD0gdU1heCkge1xuICAgICAgICAgIGNvbnN0IHNwdCA9IHRoaXMudVRvSGlsbFBvcyhzdWJVKTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLCAweDRjZTBkMiwgMC41NSk7XG4gICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICBnLm1vdmVUbyhzcHQueCwgc3B0LnkgLSAyKTtcbiAgICAgICAgICBnLmxpbmVUbyhzcHQueCwgc3B0LnkgKyA2KTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBTaG93IG51bWVyaWMgbGFiZWxzIGNsZWFubHkgd2l0aG91dCBjcm93ZGluZ1xuICAgICAgY29uc3Qgc2hvd0xhYmVsID0gdGhpcy56b29tID49IDEuNDUgPyBpID4gMCAmJiBpIDwgMTAgOiBpID09PSAyIHx8IGkgPT09IDQgfHwgaSA9PT0gNiB8fCBpID09PSA4O1xuICAgICAgaWYgKHNob3dMYWJlbCAmJiBsYWJlbElkeCA8IHRoaXMudGlja0xhYmVscy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgdmFsID0gTWF0aC5yb3VuZChtaXNzaW9uLmxvd2VyICsgdSAqIG1pc3Npb24ucGxhY2UpO1xuICAgICAgICBjb25zdCB0bCA9IHRoaXMudGlja0xhYmVsc1tsYWJlbElkeCsrXTtcbiAgICAgICAgdGwuc2V0VGV4dChmb3JtYXROdW0odmFsKSkuc2V0UG9zaXRpb24ocHQueCwgcHQueSArIHRpY2tMZW4gKyAyKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGxldCBrID0gbGFiZWxJZHg7IGsgPCB0aGlzLnRpY2tMYWJlbHMubGVuZ3RoOyBrKyspIHtcbiAgICAgIHRoaXMudGlja0xhYmVsc1trXS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBTbG9wZSBkaXJlY3Rpb24gY3Vlc1xuICAgIGNvbnN0IGxlZnRDdWVQdCA9IHRoaXMudVRvSGlsbFBvcyhQaGFzZXIuTWF0aC5DbGFtcCgwLjI0LCB1TWluICsgMC4wOCwgMC40NCkpO1xuICAgIGNvbnN0IHJpZ2h0Q3VlUHQgPSB0aGlzLnVUb0hpbGxQb3MoUGhhc2VyLk1hdGguQ2xhbXAoMC43NiwgMC41NiwgdU1heCAtIDAuMDgpKTtcbiAgICB0aGlzLmxlZnRTbG9wZUhpbnQuc2V0UG9zaXRpb24obGVmdEN1ZVB0LngsIHRoaXMubS5oaWxsQmFzZVkgLSAxMik7XG4gICAgdGhpcy5yaWdodFNsb3BlSGludC5zZXRQb3NpdGlvbihyaWdodEN1ZVB0LngsIHRoaXMubS5oaWxsQmFzZVkgLSAxMik7XG5cbiAgICAvLyA1LiBMZWZ0ICYgUmlnaHQgQmVuY2htYXJrIEZ1ZWwgVGFua3NcbiAgICBjb25zdCB0YW5rVyA9IHRoaXMubS5pc0NvbXBhY3QgPyA2OCA6IDgyO1xuICAgIGNvbnN0IHRhbmtIID0gdGhpcy5tLmlzQ29tcGFjdCA/IDQyIDogNDg7XG4gICAgY29uc3QgbGVmdFR4ID0gdGhpcy5tLmhpbGxMZWZ0WCAtIHRhbmtXICogMC41O1xuICAgIGNvbnN0IHJpZ2h0VHggPSB0aGlzLm0uaGlsbFJpZ2h0WCAtIHRhbmtXICogMC41O1xuICAgIGNvbnN0IHRhbmtZID0gdGhpcy5tLmhpbGxCYXNlWSArIDY7XG5cbiAgICBjb25zdCBoaWdobGlnaHRMZWZ0ID0gdGhpcy5jYW5pc3Rlck9uSGlsbCAmJiBhY3RpdmVVIDwgMC40OTU7XG4gICAgY29uc3QgaGlnaGxpZ2h0UmlnaHQgPSB0aGlzLmNhbmlzdGVyT25IaWxsICYmIGFjdGl2ZVUgPj0gMC40OTU7XG5cbiAgICAvLyBMZWZ0IHRhbmtcbiAgICBnLmZpbGxTdHlsZSgweDBjMWQyOCwgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobGVmdFR4LCB0YW5rWSwgdGFua1csIHRhbmtILCA4KTtcbiAgICBpZiAodGhpcy5sZWZ0VGFua0ZpbGwgPiAwKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGY1YjgyZSwgMC44KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnRUeCArIDMsIHRhbmtZICsgMywgdGFua1cgLSA2LCB0YW5rSCAtIDYsIDYpO1xuICAgIH1cbiAgICBnLmxpbmVTdHlsZShoaWdobGlnaHRMZWZ0ID8gMyA6IDIsIGhpZ2hsaWdodExlZnQgPyAweGY1YjgyZSA6IDB4ZDZjOGFkLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRUeCwgdGFua1ksIHRhbmtXLCB0YW5rSCwgOCk7XG4gICAgdGhpcy5sZWZ0VGFua0xhYmVsLnNldFBvc2l0aW9uKHRoaXMubS5oaWxsTGVmdFgsIHRhbmtZICsgdGFua0ggKiAwLjUpO1xuXG4gICAgLy8gUmlnaHQgdGFua1xuICAgIGcuZmlsbFN0eWxlKDB4MGMxZDI4LCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChyaWdodFR4LCB0YW5rWSwgdGFua1csIHRhbmtILCA4KTtcbiAgICBpZiAodGhpcy5yaWdodFRhbmtGaWxsID4gMCkge1xuICAgICAgZy5maWxsU3R5bGUoMHgzZGRjODQsIDAuOCk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChyaWdodFR4ICsgMywgdGFua1kgKyAzLCB0YW5rVyAtIDYsIHRhbmtIIC0gNiwgNik7XG4gICAgfVxuICAgIGcubGluZVN0eWxlKGhpZ2hsaWdodFJpZ2h0ID8gMyA6IDIsIGhpZ2hsaWdodFJpZ2h0ID8gMHgzZGRjODQgOiAweGQ2YzhhZCwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyaWdodFR4LCB0YW5rWSwgdGFua1csIHRhbmtILCA4KTtcbiAgICB0aGlzLnJpZ2h0VGFua0xhYmVsLnNldFBvc2l0aW9uKHRoaXMubS5oaWxsUmlnaHRYLCB0YW5rWSArIHRhbmtIICogMC41KTtcblxuICAgIC8vIDYuIFBvc2l0aW9uIHRoZSBGdWVsIENhbmlzdGVyICYgVGVsZW1ldHJ5IERyb3AtTGluZVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncHVtcGluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2xhdW5jaGluZycgfHwgdGhpcy5waGFzZSA9PT0gJ3N1Y2Nlc3MnIHx8IHRoaXMucGhhc2UgPT09ICdkaXNwYXRjaGVyJykge1xuICAgICAgLy8gQ2FuaXN0ZXIgaGFzIHNuYXBwZWQgaW50byB0aGUgY2hvc2VuIHRhbmtcbiAgICAgIHRoaXMuY2FuaXN0ZXJTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmNhbmlzdGVyVmFsdWVCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuY2FuaXN0ZXJPbkhpbGwgfHwgdGhpcy5waGFzZSA9PT0gJ3JvbGxpbmcnKSB7XG4gICAgICB0aGlzLmNhbmlzdGVyU3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmNhbmlzdGVyVmFsdWVCYWRnZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgY29uc3QgdSA9IHRoaXMucGhhc2UgPT09ICdyb2xsaW5nJyA/IHRoaXMucm9sbFUgOiB0aGlzLnBsYWNlZFU7XG4gICAgICBjb25zdCBwdCA9IHRoaXMudVRvSGlsbFBvcyh1KTtcbiAgICAgIGNvbnN0IGNhblkgPSBwdC55IC0gdGhpcy5jYW5pc3RlclNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC40NjtcbiAgICAgIHRoaXMuY2FuaXN0ZXJTcHJpdGUuc2V0UG9zaXRpb24ocHQueCwgY2FuWSk7XG4gICAgICBjb25zdCB0aWx0ID0gdGhpcy5waGFzZSA9PT0gJ3JvbGxpbmcnID8gKHRoaXMuY2hvc2VuVGFuayA9PT0gJ3JpZ2h0JyA/IDAuMjggOiAtMC4yOCkgOiAwO1xuICAgICAgdGhpcy5jYW5pc3RlclNwcml0ZS5zZXRSb3RhdGlvbih0aWx0KTtcblxuICAgICAgLy8gVmVydGljYWwgdGVsZW1ldHJ5IGRyb3AgbGluZVxuICAgICAgZy5saW5lU3R5bGUoMiwgcHJveGltaXR5ID4gMC44MiA/IDB4M2RkYzg0IDogMHhmNWI4MmUsIDAuODUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHB0LngsIHB0LnkpO1xuICAgICAgZy5saW5lVG8ocHQueCwgY2FuWSArIHRoaXMuY2FuaXN0ZXJTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuMzUpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGNvbnN0IGxpdmVWYWwgPSBNYXRoLnJvdW5kKG1pc3Npb24ubG93ZXIgKyB1ICogbWlzc2lvbi5wbGFjZSk7XG4gICAgICB0aGlzLmNhbmlzdGVyVmFsdWVCYWRnZVxuICAgICAgICAuc2V0VGV4dChgJHtmb3JtYXROdW0obGl2ZVZhbCl9IExgKVxuICAgICAgICAuc2V0QmFja2dyb3VuZENvbG9yKHByb3hpbWl0eSA+IDAuODUgPyAnIzNkZGM4NCcgOiAnI2Y1YjgyZScpXG4gICAgICAgIC5zZXRQb3NpdGlvbihwdC54LCBjYW5ZIC0gdGhpcy5jYW5pc3RlclNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC41NCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFJlc3RpbmcgaW4gYm90dG9tLWNlbnRlciBkb2NrIHdhaXRpbmcgdG8gYmUgZHJhZ2dlZC9wbGFjZWRcbiAgICAgIHRoaXMuY2FuaXN0ZXJTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuY2FuaXN0ZXJWYWx1ZUJhZGdlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmlkbGVUaW1lICogNCkgKiAzO1xuICAgICAgdGhpcy5jYW5pc3RlclNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLm0uZG9ja1gsIHRoaXMubS5kb2NrWSArIGJvYik7XG4gICAgICB0aGlzLmNhbmlzdGVyU3ByaXRlLnNldFJvdGF0aW9uKDApO1xuICAgICAgdGhpcy5jYW5pc3RlclZhbHVlQmFkZ2VcbiAgICAgICAgLnNldFRleHQoYCR7Zm9ybWF0TnVtKG1pc3Npb24ucmF3VmFsdWUpfSBMYClcbiAgICAgICAgLnNldEJhY2tncm91bmRDb2xvcignI2Y1YjgyZScpXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLm0uZG9ja1gsIHRoaXMubS5kb2NrWSAtIHRoaXMuY2FuaXN0ZXJTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNTggKyBib2IpO1xuICAgIH1cblxuICAgIC8vIFNob3cgRFJPUCAmIEZVRUwgYnV0dG9uIGNsZWFubHkgd2hlbiBjYW5pc3RlciBpcyBwbGFjZWQgb24gaGlsbCAmIGF3YWl0aW5nIGNvbmZpcm1hdGlvblxuICAgIGNvbnN0IGNhbkRyb3AgPSB0aGlzLmNhbmlzdGVyT25IaWxsICYmICh0aGlzLnBoYXNlID09PSAncmVhZHknIHx8IHRoaXMucGhhc2UgPT09ICdkcmFnZ2luZycpO1xuICAgIHRoaXMuZHJvcEJ0bkhpdC5zZXRWaXNpYmxlKGNhbkRyb3ApO1xuICAgIHRoaXMuZHJvcEJ0bkxhYmVsLnNldFZpc2libGUoY2FuRHJvcCk7XG4gICAgdGhpcy5wcm9tcHRIaW50VGV4dC5zZXRWaXNpYmxlKCFjYW5Ecm9wICYmIHRoaXMucGhhc2UgPT09ICdyZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWlkcG9pbnRHYXVnZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBhY3RpdmVVOiBudW1iZXIsXG4gICAgcHJveGltaXR5OiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIC8vIEdhdWdlIGRhcmsgZGlhbCBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlKDB4MGExOTIyLCAwLjkyKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKGN4LCBjeSwgciArIDgsIE1hdGguUEksIDAsIGZhbHNlKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIFNlZ21lbnRlZCBhcmM6IFllbGxvdyBhdCBvdXRlciBlbmRzIC0+IENoYXJ0cmV1c2UgLT4gQnJpZ2h0IEdyZWVuIGF0IHRvcCBjcmVzdCAoMTIgbydjbG9jaylcbiAgICBjb25zdCBzZWdzID0gMjQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzZWdzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEwID0gTWF0aC5QSSArIChpIC8gc2VncykgKiBNYXRoLlBJO1xuICAgICAgY29uc3QgYTEgPSBNYXRoLlBJICsgKChpICsgMSkgLyBzZWdzKSAqIE1hdGguUEk7XG4gICAgICBjb25zdCB0ID0gTWF0aC5hYnMoKGkgKyAwLjUpIC8gc2VncyAtIDAuNSkgKiAyOyAvLyAwIGF0IGNyZXN0LCAxIGF0IGVuZHNcbiAgICAgIC8vIEludGVycG9sYXRlIHllbGxvdyAoI2Y1YjgyZSkgLT4gZ3JlZW4gKCMzZGRjODQpXG4gICAgICBjb25zdCByciA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguTGluZWFyKDB4M2QsIDB4ZjUsIHQpKTtcbiAgICAgIGNvbnN0IGdnID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMHhkYywgMHhiOCwgdCkpO1xuICAgICAgY29uc3QgYmIgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkxpbmVhcigweDg0LCAweDJlLCB0KSk7XG4gICAgICBjb25zdCBjb2wgPSAocnIgPDwgMTYpIHwgKGdnIDw8IDgpIHwgYmI7XG4gICAgICBnLmxpbmVTdHlsZSg3LCBjb2wsIDAuOTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKGN4LCBjeSwgciwgYTAsIGExLCBmYWxzZSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgY3Jlc3QgdGlja1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHhmNWViZDYsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY3gsIGN5IC0gciAtIDUpO1xuICAgIGcubGluZVRvKGN4LCBjeSAtIHIgKyA3KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIE5lZWRsZSBwb2ludGluZyB0byBhY3RpdmVVIChQSSA9IGxlZnQvMCwgMS41KlBJID0gY3Jlc3QvMC41LCAyKlBJID0gcmlnaHQvMSlcbiAgICBjb25zdCBuZWVkbGVBbmdsZSA9IHRoaXMuY2FuaXN0ZXJPbkhpbGwgPyBNYXRoLlBJICsgYWN0aXZlVSAqIE1hdGguUEkgOiBNYXRoLlBJICogMS41O1xuICAgIGNvbnN0IG54ID0gY3ggKyBNYXRoLmNvcyhuZWVkbGVBbmdsZSkgKiAociAtIDQpO1xuICAgIGNvbnN0IG55ID0gY3kgKyBNYXRoLnNpbihuZWVkbGVBbmdsZSkgKiAociAtIDQpO1xuICAgIGcubGluZVN0eWxlKDMsIHByb3hpbWl0eSA+IDAuODUgPyAweDNkZGM4NCA6IDB4ZjVlYmQ2LCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGN4LCBjeSk7XG4gICAgZy5saW5lVG8obngsIG55KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICBnLmZpbGxTdHlsZSgweGYwNWEyOCwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgNC41KTtcblxuICAgIGNvbnN0IHN0YXR1cyA9ICF0aGlzLmNhbmlzdGVyT25IaWxsXG4gICAgICA/ICdNSURQT0lOVCBNRVRFUidcbiAgICAgIDogcHJveGltaXR5ID4gMC44NlxuICAgICAgICA/ICdBVCBDUkVTVCEgU05BUFMgVVAnXG4gICAgICAgIDogYWN0aXZlVSA8IDAuNVxuICAgICAgICAgID8gJ0JFTE9XIE1JRFBPSU5UIChMRUZUKSdcbiAgICAgICAgICA6ICdQQVNUIE1JRFBPSU5UIChSSUdIVCknO1xuICAgIHRoaXMuZ2F1Z2VMYWJlbFRleHRcbiAgICAgIC5zZXRUZXh0KHN0YXR1cylcbiAgICAgIC5zZXRDb2xvcihwcm94aW1pdHkgPiAwLjg2ID8gJyMzZGRjODQnIDogJyNkNmM4YWQnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gaCA8IDUwMCB8fCB3IDwgNzYwO1xuICAgIGNvbnN0IGh1ZEggPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGggKiAwLjEpLCA0OCwgNjQpO1xuICAgIGNvbnN0IHBhZCA9IGlzQ29tcGFjdCA/IDEwIDogMTg7XG5cbiAgICBjb25zdCBjb25zb2xlWCA9IHBhZDtcbiAgICBjb25zdCBjb25zb2xlWSA9IGh1ZEggKyBwYWQ7XG4gICAgY29uc3QgY29uc29sZVcgPSBNYXRoLnJvdW5kKHcgKiAoaXNDb21wYWN0ID8gMC42IDogMC41OCkpIC0gcGFkO1xuICAgIGNvbnN0IGNvbnNvbGVIID0gaCAtIGNvbnNvbGVZIC0gcGFkO1xuXG4gICAgY29uc3QgaGlsbFBhZFggPSBpc0NvbXBhY3QgPyA0NiA6IDY0O1xuICAgIGNvbnN0IGhpbGxMZWZ0WCA9IGNvbnNvbGVYICsgaGlsbFBhZFg7XG4gICAgY29uc3QgaGlsbFJpZ2h0WCA9IGNvbnNvbGVYICsgY29uc29sZVcgLSBoaWxsUGFkWDtcbiAgICBjb25zdCBoaWxsQmFzZVkgPSBjb25zb2xlWSArIGNvbnNvbGVIIC0gKGlzQ29tcGFjdCA/IDY0IDogODgpO1xuICAgIGNvbnN0IGhpbGxIZWlnaHQgPSBNYXRoLm1heCg3NiwgTWF0aC5taW4oY29uc29sZUggKiAwLjQ4LCAyNTApKTtcblxuICAgIGNvbnN0IGdhdWdlUiA9IGlzQ29tcGFjdCA/IDI4IDogNDA7XG4gICAgY29uc3QgZ2F1Z2VDeCA9IGNvbnNvbGVYICsgY29uc29sZVcgKiAwLjUyO1xuICAgIGNvbnN0IGdhdWdlQ3kgPSBjb25zb2xlWSArIChpc0NvbXBhY3QgPyA0OCA6IDY0KTtcblxuICAgIGNvbnN0IGRvY2tYID0gY29uc29sZVggKyBjb25zb2xlVyAqIDAuNTtcbiAgICBjb25zdCBkb2NrWSA9IGhpbGxCYXNlWSArIChpc0NvbXBhY3QgPyAyNCA6IDMwKTtcblxuICAgIGNvbnN0IGRyb3BCdG5XID0gaXNDb21wYWN0ID8gMTQ4IDogMTc2O1xuICAgIGNvbnN0IGRyb3BCdG5IID0gNDQ7XG4gICAgY29uc3QgZHJvcEJ0blggPSBkb2NrWDtcbiAgICBjb25zdCBkcm9wQnRuWSA9IGNvbnNvbGVZICsgY29uc29sZUggLSAoaXNDb21wYWN0ID8gMjYgOiAzMik7XG5cbiAgICBjb25zdCB6b29tQnRuU2l6ZSA9IDQ0O1xuICAgIGNvbnN0IHpvb21ZID0gY29uc29sZVkgKyAoaXNDb21wYWN0ID8gMzQgOiA0MCk7XG4gICAgY29uc3Qgem9vbUluWCA9IGNvbnNvbGVYICsgY29uc29sZVcgLSAzMjtcbiAgICBjb25zdCB6b29tT3V0WCA9IHpvb21JblggLSA5NjtcblxuICAgIGNvbnN0IHBhZFpvbmVMZWZ0ID0gY29uc29sZVggKyBjb25zb2xlVyArIHBhZDtcbiAgICBjb25zdCBwYWRab25lVyA9IHcgLSBwYWRab25lTGVmdCAtIHBhZDtcbiAgICBjb25zdCBwYWRDZW50ZXJYID0gcGFkWm9uZUxlZnQgKyBwYWRab25lVyAqIDAuNTY7XG4gICAgY29uc3QgcGFkR3JvdW5kWSA9IGggLSAoaXNDb21wYWN0ID8gMjYgOiA0NCk7XG4gICAgY29uc3Qgb3JiaXRZID0gaHVkSCArIE1hdGgubWF4KDQyLCBoICogMC4xMSk7XG5cbiAgICB0aGlzLm0gPSB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGh1ZEgsXG4gICAgICBwYWQsXG4gICAgICBpc0NvbXBhY3QsXG4gICAgICBjb25zb2xlWCxcbiAgICAgIGNvbnNvbGVZLFxuICAgICAgY29uc29sZVcsXG4gICAgICBjb25zb2xlSCxcbiAgICAgIGhpbGxMZWZ0WCxcbiAgICAgIGhpbGxSaWdodFgsXG4gICAgICBoaWxsQmFzZVksXG4gICAgICBoaWxsSGVpZ2h0LFxuICAgICAgZ2F1Z2VDeCxcbiAgICAgIGdhdWdlQ3ksXG4gICAgICBnYXVnZVIsXG4gICAgICBkb2NrWCxcbiAgICAgIGRvY2tZLFxuICAgICAgZHJvcEJ0blgsXG4gICAgICBkcm9wQnRuWSxcbiAgICAgIGRyb3BCdG5XLFxuICAgICAgZHJvcEJ0bkgsXG4gICAgICB6b29tT3V0WCxcbiAgICAgIHpvb21JblgsXG4gICAgICB6b29tWSxcbiAgICAgIHpvb21CdG5TaXplLFxuICAgICAgcGFkQ2VudGVyWCxcbiAgICAgIHBhZEdyb3VuZFksXG4gICAgICBvcmJpdFksXG4gICAgfTtcblxuICAgIC8vIFNjYWxlIGJhY2tncm91bmQgdG8gY292ZXIgdmlld3BvcnQgc2VhbWxlc3NseVxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIGxhdW5jaHBhZCBzcHJpdGVzXG4gICAgY29uc3QgZ2FudHJ5SCA9IE1hdGgubWluKGggKiAwLjUyLCAzMzApO1xuICAgIHRoaXMuZ2FudHJ5U3ByaXRlXG4gICAgICAuc2V0U2NhbGUoZ2FudHJ5SCAvIDUxMilcbiAgICAgIC5zZXRQb3NpdGlvbihwYWRDZW50ZXJYIC0gTWF0aC5taW4ocGFkWm9uZVcgKiAwLjI4LCA5NiksIHBhZEdyb3VuZFkgKyA0KTtcblxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbGF1bmNoaW5nJyAmJiB0aGlzLnBoYXNlICE9PSAnc3VjY2VzcycpIHtcbiAgICAgIHRoaXMucmVzZXRSb2NrZXRUb1BhZCgpO1xuICAgIH1cblxuICAgIGNvbnN0IG9mZmljZXJIID0gTWF0aC5taW4oaCAqIDAuMywgMTc1KTtcbiAgICB0aGlzLm9mZmljZXJTcHJpdGVcbiAgICAgIC5zZXRTY2FsZShvZmZpY2VySCAvIDUxMilcbiAgICAgIC5zZXRQb3NpdGlvbihwYWRDZW50ZXJYICsgTWF0aC5taW4ocGFkWm9uZVcgKiAwLjMsIDEwOCksIHBhZEdyb3VuZFkgKyAxOCk7XG5cbiAgICAvLyBDYW5pc3RlciBzY2FsZVxuICAgIGNvbnN0IGNhbkggPSBpc0NvbXBhY3QgPyA1MCA6IDY2O1xuICAgIHRoaXMuY2FuaXN0ZXJTcHJpdGUuc2V0U2NhbGUoY2FuSCAvIDI1Nik7XG5cbiAgICAvLyBIVUQgbGF5b3V0XG4gICAgY29uc3QgaHVkTWlkWSA9IGh1ZEggKiAwLjU7XG4gICAgdGhpcy5odWRNaXNzaW9uVGV4dC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAxMyA6IDE1KS5zZXRQb3NpdGlvbihwYWQsIGh1ZE1pZFkpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuaHVkVGFyZ2V0VGV4dC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAxNCA6IDE4KS5zZXRQb3NpdGlvbih3ICogMC40NiwgaHVkTWlkWSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc2V0UG9zaXRpb24odyAtIHBhZCAtIDM4LCBodWRNaWRZKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFBvc2l0aW9uKHcgLSBwYWQgLSAzOCwgaHVkTWlkWSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gMTMgOiAxNSkuc2V0UG9zaXRpb24odyAtIHBhZCAtIDg4LCBodWRNaWRZKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAxMiA6IDE0KVxuICAgICAgLnNldFBvc2l0aW9uKHcgLSBwYWQgLSAoaXNDb21wYWN0ID8gMTgyIDogMjEwKSwgaHVkTWlkWSk7XG5cbiAgICAvLyBDb25zb2xlIHRleHRzICYgYnV0dG9uc1xuICAgIHRoaXMucmF3VGl0bGVUZXh0LnNldFBvc2l0aW9uKGNvbnNvbGVYICsgMjQsIGNvbnNvbGVZICsgMTgpO1xuICAgIHRoaXMucmF3VmFsdWVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gMjAgOiAyNilcbiAgICAgIC5zZXRQb3NpdGlvbihjb25zb2xlWCArIDI0LCBjb25zb2xlWSArIChpc0NvbXBhY3QgPyAzNCA6IDM2KSk7XG5cbiAgICB0aGlzLnpvb21PdXRIaXQuc2V0UG9zaXRpb24oem9vbU91dFgsIHpvb21ZKS5zZXRTaXplKHpvb21CdG5TaXplLCB6b29tQnRuU2l6ZSk7XG4gICAgdGhpcy56b29tT3V0TGFiZWwuc2V0UG9zaXRpb24oem9vbU91dFgsIHpvb21ZKTtcbiAgICB0aGlzLnpvb21JbkhpdC5zZXRQb3NpdGlvbih6b29tSW5YLCB6b29tWSkuc2V0U2l6ZSh6b29tQnRuU2l6ZSwgem9vbUJ0blNpemUpO1xuICAgIHRoaXMuem9vbUluTGFiZWwuc2V0UG9zaXRpb24oem9vbUluWCwgem9vbVkpO1xuICAgIHRoaXMuem9vbVZhbFRleHQuc2V0UG9zaXRpb24oKHpvb21PdXRYICsgem9vbUluWCkgKiAwLjUsIHpvb21ZKTtcblxuICAgIHRoaXMuZHJvcEJ0bkhpdC5zZXRQb3NpdGlvbihkcm9wQnRuWCwgZHJvcEJ0blkpLnNldFNpemUoZHJvcEJ0blcsIGRyb3BCdG5IKTtcbiAgICB0aGlzLmRyb3BCdG5MYWJlbC5zZXRQb3NpdGlvbihkcm9wQnRuWCwgZHJvcEJ0blkpO1xuICAgIHRoaXMucHJvbXB0SGludFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAxMSA6IDEzKVxuICAgICAgLnNldFBvc2l0aW9uKGRvY2tYLCBjb25zb2xlWSArIGNvbnNvbGVIIC0gMTQpO1xuICB9XG5cbiAgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICBjb25zdCBwbGFjZWRWYWx1ZSA9XG4gICAgICB0aGlzLmNhbmlzdGVyT25IaWxsICYmIG1pc3Npb25cbiAgICAgICAgPyBNYXRoLnJvdW5kKG1pc3Npb24ubG93ZXIgKyB0aGlzLnBsYWNlZFUgKiBtaXNzaW9uLnBsYWNlKVxuICAgICAgICA6IG51bGw7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIG1pc3Npb25JbmRleDogdGhpcy5taXNzaW9uSWR4ICsgMSxcbiAgICAgIHRvdGFsTWlzc2lvbnM6IHRoaXMubWlzc2lvbnMubGVuZ3RoLFxuICAgICAgb3JiaXRzSGl0OiB0aGlzLm9yYml0c0hpdCxcbiAgICAgIHBlcmZlY3RTbmFwczogdGhpcy5wZXJmZWN0U25hcHMsXG4gICAgICB6b29tOiBOdW1iZXIodGhpcy56b29tLnRvRml4ZWQoMikpLFxuICAgICAgcGxhY2VkVmFsdWUsXG4gICAgICBsYXN0T3V0Y29tZTogdGhpcy5sYXN0T3V0Y29tZSxcbiAgICAgIG1pc3Npb24sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLm9mZmljZXJTcHJpdGU/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5vZmZpY2VyU3ByaXRlPy55ID8/IDApLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBEaXNwYXRjaGVyRmVlZGJhY2ssIE1pc3Npb24sIFJvdW5kaW5nUGxhY2UgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE51bShuOiBudW1iZXIpOiBzdHJpbmcge1xuICByZXR1cm4gbi50b0xvY2FsZVN0cmluZygnZW4tVVMnKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJvdW5kV2hvbGVOdW1iZXIodmFsdWU6IG51bWJlciwgcGxhY2U6IFJvdW5kaW5nUGxhY2UpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5mbG9vcigodmFsdWUgKyBwbGFjZSAvIDIpIC8gcGxhY2UpICogcGxhY2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlTWlzc2lvbihpbmRleDogbnVtYmVyLCByYXdWYWx1ZTogbnVtYmVyLCBwbGFjZTogUm91bmRpbmdQbGFjZSk6IE1pc3Npb24ge1xuICBjb25zdCBsb3dlciA9IE1hdGguZmxvb3IocmF3VmFsdWUgLyBwbGFjZSkgKiBwbGFjZTtcbiAgY29uc3QgdXBwZXIgPSBsb3dlciArIHBsYWNlO1xuICBjb25zdCBtaWRwb2ludCA9IGxvd2VyICsgcGxhY2UgLyAyO1xuICBjb25zdCBjb3JyZWN0ID0gcm91bmRXaG9sZU51bWJlcihyYXdWYWx1ZSwgcGxhY2UpO1xuICByZXR1cm4ge1xuICAgIGluZGV4LFxuICAgIHBsYWNlLFxuICAgIHJhd1ZhbHVlLFxuICAgIGxvd2VyLFxuICAgIG1pZHBvaW50LFxuICAgIHVwcGVyLFxuICAgIGNvcnJlY3QsXG4gICAgaXNFeGFjdE1pZHBvaW50OiByYXdWYWx1ZSA9PT0gbWlkcG9pbnQsXG4gICAgbGFiZWw6IGBST1VORCBUTyBORUFSRVNUICR7Zm9ybWF0TnVtKHBsYWNlKX1gLFxuICB9O1xufVxuXG5mdW5jdGlvbiBwaWNrPFQ+KGFycjogcmVhZG9ubHkgVFtdKTogVCB7XG4gIHJldHVybiBhcnJbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYXJyLmxlbmd0aCldO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIDEwLW1pc3Npb24gcGVkYWdvZ2ljYWwgdG91cjpcbiAqIC0gTWlzc2lvbnMgMS0zOiBOZWFyZXN0IDEwIChkb3duLCB1cCwgZXhhY3QgbWlkcG9pbnQpXG4gKiAtIE1pc3Npb25zIDQtNjogTmVhcmVzdCAxMDAgKGRvd24sIHVwLCBleGFjdCBtaWRwb2ludClcbiAqIC0gTWlzc2lvbnMgNy04OiBOZWFyZXN0IDEsMDAwIChjbGVhciwgZXhhY3QgbWlkcG9pbnQpXG4gKiAtIE1pc3Npb25zIDktMTA6IE1peGVkIG1hc3RlcnkgKGJvdW5kYXJ5IGNhcnJ5ICYgY2xvc2UtdG8tbWlkcG9pbnQpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZE1pc3Npb25Ub3VyKCk6IE1pc3Npb25bXSB7XG4gIGNvbnN0IHNwZWNzOiBBcnJheTx7IHJhdzogbnVtYmVyOyBwbGFjZTogUm91bmRpbmdQbGFjZSB9PiA9IFtcbiAgICAvLyBNMTogTmVhcmVzdCAxMCAocm9sbHMgbGVmdClcbiAgICB7IHJhdzogcGljayhbMjMsIDQyLCA2MywgNzQsIDgyXSksIHBsYWNlOiAxMCB9LFxuICAgIC8vIE0yOiBOZWFyZXN0IDEwIChyb2xscyByaWdodClcbiAgICB7IHJhdzogcGljayhbMzcsIDQ4LCA1OSwgNjcsIDg4XSksIHBsYWNlOiAxMCB9LFxuICAgIC8vIE0zOiBOZWFyZXN0IDEwIChFWEFDVCBNSURQT0lOVCAtPiBzbmFwcyBVUCEpXG4gICAgeyByYXc6IHBpY2soWzI1LCAzNSwgNTUsIDY1LCA4NV0pLCBwbGFjZTogMTAgfSxcbiAgICAvLyBNNDogTmVhcmVzdCAxMDAgKHJvbGxzIGxlZnQpXG4gICAgeyByYXc6IHBpY2soWzIyMCwgMzMwLCA0NDAsIDYyNSwgNzM4XSksIHBsYWNlOiAxMDAgfSxcbiAgICAvLyBNNTogTmVhcmVzdCAxMDAgKHJvbGxzIHJpZ2h0KVxuICAgIHsgcmF3OiBwaWNrKFsyNzAsIDM4MCwgNDY1LCA1ODIsIDc5MF0pLCBwbGFjZTogMTAwIH0sXG4gICAgLy8gTTY6IE5lYXJlc3QgMTAwIChFWEFDVCBNSURQT0lOVCAtPiBzbmFwcyBVUCEpXG4gICAgeyByYXc6IHBpY2soWzI1MCwgMzUwLCA0NTAsIDY1MCwgODUwXSksIHBsYWNlOiAxMDAgfSxcbiAgICAvLyBNNzogTmVhcmVzdCAxLDAwMCAoY2xlYXIgdXAgb3IgZG93bilcbiAgICB7IHJhdzogcGljayhbMjMwMCwgMzI1MCwgNDc4MCwgNTgyMCwgNjM0MF0pLCBwbGFjZTogMTAwMCB9LFxuICAgIC8vIE04OiBOZWFyZXN0IDEsMDAwIChFWEFDVCBNSURQT0lOVCAtPiBzbmFwcyBVUCEpXG4gICAgeyByYXc6IHBpY2soWzE1MDAsIDI1MDAsIDM1MDAsIDQ1MDAsIDY1MDBdKSwgcGxhY2U6IDEwMDAgfSxcbiAgICAvLyBNOTogTWl4ZWQgbWFzdGVyeSAoYm91bmRhcnkgcm9sbC11cCBvciB0cmlja3kgMTAwcylcbiAgICB7IHJhdzogcGljayhbOTYwLCAxMjQwLCAxODcwLCAyOTUwXSksIHBsYWNlOiAxMDAgfSxcbiAgICAvLyBNMTA6IEdyYW5kIEZpbmFsZSAoY2xvc2UgdG8gbWlkcG9pbnQgb3IgMSwwMDBzIG1pZHBvaW50KVxuICAgIHsgcmF3OiBwaWNrKFszNDkwLCA1NTAwLCA3NDgwLCA4NTAwXSksIHBsYWNlOiAxMDAwIH0sXG4gIF07XG5cbiAgcmV0dXJuIHNwZWNzLm1hcCgocywgaWR4KSA9PiBtYWtlTWlzc2lvbihpZHggKyAxLCBzLnJhdywgcy5wbGFjZSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGREaXNwYXRjaGVyRmVlZGJhY2soXG4gIG1pc3Npb246IE1pc3Npb24sXG4gIGNob3NlbkJlbmNobWFyazogbnVtYmVyLFxuKTogRGlzcGF0Y2hlckZlZWRiYWNrIHtcbiAgY29uc3Qgb3V0Y29tZTogJ3NwdXR0ZXInIHwgJ292ZXJzaG9vdCcgPVxuICAgIGNob3NlbkJlbmNobWFyayA8IG1pc3Npb24uY29ycmVjdCA/ICdzcHV0dGVyJyA6ICdvdmVyc2hvb3QnO1xuXG4gIGNvbnN0IGJhZGdlID0gb3V0Y29tZSA9PT0gJ3NwdXR0ZXInID8gJ1NQVVRURVJFRCBTSE9SVCcgOiAnT1ZFUlNIT1QgT1JCSVQnO1xuICBjb25zdCByYXdTdHIgPSBmb3JtYXROdW0obWlzc2lvbi5yYXdWYWx1ZSk7XG4gIGNvbnN0IG1pZFN0ciA9IGZvcm1hdE51bShtaXNzaW9uLm1pZHBvaW50KTtcbiAgY29uc3QgbG93ZXJTdHIgPSBmb3JtYXROdW0obWlzc2lvbi5sb3dlcik7XG4gIGNvbnN0IHVwcGVyU3RyID0gZm9ybWF0TnVtKG1pc3Npb24udXBwZXIpO1xuICBjb25zdCBwbGFjZVN0ciA9IGZvcm1hdE51bShtaXNzaW9uLnBsYWNlKTtcblxuICBsZXQgcXVvdGU6IHN0cmluZztcbiAgaWYgKG1pc3Npb24uaXNFeGFjdE1pZHBvaW50KSB7XG4gICAgcXVvdGUgPSBgSG9sZCBpdCwgT2ZmaWNlciEgJHtyYXdTdHJ9IHNpdHMgcmlnaHQgb24gdGhlIG1pZHBvaW50IGNyZXN0ISBFeGFjdCBtaWRwb2ludHMgQUxXQVlTIHNuYXAgVVAgYW5kIHJvbGwgcmlnaHQgaW50byAke3VwcGVyU3RyfSBMIWA7XG4gIH0gZWxzZSBpZiAob3V0Y29tZSA9PT0gJ3NwdXR0ZXInKSB7XG4gICAgcXVvdGUgPSBgTm90IGVub3VnaCBmdWVsISAke3Jhd1N0cn0gaXMgcGFzdCB0aGUgbWlkcG9pbnQgJHttaWRTdHJ9LCBzbyBpdCBjcmVzdHMgdGhlIGhpbGwgYW5kIHJvbGxzIFJJR0hUIHRvICR7dXBwZXJTdHJ9IEwgXHUyMDE0IG5vdCAke2xvd2VyU3RyfSBMIWA7XG4gIH0gZWxzZSB7XG4gICAgcXVvdGUgPSBgV2hvYSwgdG9vIG11Y2ggdGhydXN0ISAke3Jhd1N0cn0gaXMgYmVsb3cgdGhlIG1pZHBvaW50ICR7bWlkU3RyfSwgc28gaXQgcm9sbHMgTEVGVCBkb3duIHRoZSBoaWxsIHRvICR7bG93ZXJTdHJ9IEwgXHUyMDE0IG5vdCAke3VwcGVyU3RyfSBMIWA7XG4gIH1cblxuICBjb25zdCBydWxlVGV4dCA9IG1pc3Npb24uaXNFeGFjdE1pZHBvaW50XG4gICAgPyBgJHtyYXdTdHJ9ID0gbWlkcG9pbnQgJHttaWRTdHJ9IFx1MjE5MiByb3VuZHMgVVAgdG8gJHt1cHBlclN0cn0gKG5lYXJlc3QgJHtwbGFjZVN0cn0pYFxuICAgIDogbWlzc2lvbi5yYXdWYWx1ZSA+IG1pc3Npb24ubWlkcG9pbnRcbiAgICAgID8gYCR7cmF3U3RyfSA+IG1pZHBvaW50ICR7bWlkU3RyfSBcdTIxOTIgcm91bmRzIFVQIHRvICR7dXBwZXJTdHJ9IChuZWFyZXN0ICR7cGxhY2VTdHJ9KWBcbiAgICAgIDogYCR7cmF3U3RyfSA8IG1pZHBvaW50ICR7bWlkU3RyfSBcdTIxOTIgcm91bmRzIERPV04gdG8gJHtsb3dlclN0cn0gKG5lYXJlc3QgJHtwbGFjZVN0cn0pYDtcblxuICByZXR1cm4ge1xuICAgIG91dGNvbWUsXG4gICAgYmFkZ2UsXG4gICAgcXVvdGUsXG4gICAgZm9ybXVsYTogcnVsZVRleHQsXG4gIH07XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtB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LE1BQU0sQ0FBQztBQUFBLEVBQ25EO0FBU08sV0FBUyxtQkFBOEI7QUFDNUMsVUFBTSxRQUFzRDtBQUFBO0FBQUEsTUFFMUQsRUFBRSxLQUFLLEtBQUssQ0FBQyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsQ0FBQyxHQUFHLE9BQU8sR0FBRztBQUFBO0FBQUEsTUFFN0MsRUFBRSxLQUFLLEtBQUssQ0FBQyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsQ0FBQyxHQUFHLE9BQU8sR0FBRztBQUFBO0FBQUEsTUFFN0MsRUFBRSxLQUFLLEtBQUssQ0FBQyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUUsQ0FBQyxHQUFHLE9BQU8sR0FBRztBQUFBO0FBQUEsTUFFN0MsRUFBRSxLQUFLLEtBQUssQ0FBQyxLQUFLLEtBQUssS0FBSyxLQUFLLEdBQUcsQ0FBQyxHQUFHLE9BQU8sSUFBSTtBQUFBO0FBQUEsTUFFbkQsRUFBRSxLQUFLLEtBQUssQ0FBQyxLQUFLLEtBQUssS0FBSyxLQUFLLEdBQUcsQ0FBQyxHQUFHLE9BQU8sSUFBSTtBQUFBO0FBQUEsTUFFbkQsRUFBRSxLQUFLLEtBQUssQ0FBQyxLQUFLLEtBQUssS0FBSyxLQUFLLEdBQUcsQ0FBQyxHQUFHLE9BQU8sSUFBSTtBQUFBO0FBQUEsTUFFbkQsRUFBRSxLQUFLLEtBQUssQ0FBQyxNQUFNLE1BQU0sTUFBTSxNQUFNLElBQUksQ0FBQyxHQUFHLE9BQU8sSUFBSztBQUFBO0FBQUEsTUFFekQsRUFBRSxLQUFLLEtBQUssQ0FBQyxNQUFNLE1BQU0sTUFBTSxNQUFNLElBQUksQ0FBQyxHQUFHLE9BQU8sSUFBSztBQUFBO0FBQUEsTUFFekQsRUFBRSxLQUFLLEtBQUssQ0FBQyxLQUFLLE1BQU0sTUFBTSxJQUFJLENBQUMsR0FBRyxPQUFPLElBQUk7QUFBQTtBQUFBLE1BRWpELEVBQUUsS0FBSyxLQUFLLENBQUMsTUFBTSxNQUFNLE1BQU0sSUFBSSxDQUFDLEdBQUcsT0FBTyxJQUFLO0FBQUEsSUFDckQ7QUFFQSxXQUFPLE1BQU0sSUFBSSxDQUFDLEdBQUcsUUFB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
