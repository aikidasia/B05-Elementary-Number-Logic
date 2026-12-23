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

  // ../tmp/pf-build-phaser-shim-t6mmBp/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-t6mmBp/phaser-global-shim.cjs"(exports, module) {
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
  var ExpeditionAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "summit_transport_ledger_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/alpine_theme.mp3",
        click: "assets/audio/click.wav",
        chunk: "assets/audio/chunk.wav",
        undo: "assets/audio/undo.wav",
        stage_ready: "assets/audio/stage_ready.wav",
        wrong: "assets/audio/wrong.wav",
        launch: "assets/audio/launch.wav",
        success: "assets/audio/success.wav",
        mist: "assets/audio/mist.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      this.audio.playSfx(key, { rate, jitter: 0.04 });
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && this.bgmStarted) {
        this.audio.playBgm("bgm", { loop: true, fadeMs: 250 });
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

  // src/missions.ts
  var MISSIONS = [
    {
      id: 1,
      passName: "Pinecrest Switchback",
      dividend: 146,
      divisor: 6,
      vehicle: "bus",
      itemLabel: "hikers",
      groupSingular: "bus",
      groupPlural: "buses",
      story: "146 hikers are ready for Pinecrest Pass. Each alpine bus holds 6 hikers. Everyone must ride!",
      rule: "round_up",
      fogDurationSec: 65,
      hints: {
        round_up: "Correct! Adding 1 extra bus makes sure the remaining 2 hikers are not left behind.",
        ignore: "Wait \u2014 if we leave the leftover 2 hikers behind, they will miss the expedition! Everyone must ride.",
        exact_remainder: "We need to know how many total buses to send so every hiker has a seat, not just how many are left over."
      },
      launchSummary: (q, r) => `${q} full buses + 1 extra bus for the ${r} hikers = ${q + 1} buses heading up Pinecrest!`
    },
    {
      id: 2,
      passName: "Cedar Ridge Supply Drop",
      dividend: 185,
      divisor: 7,
      vehicle: "supply_crate",
      itemLabel: "lanterns",
      groupSingular: "crate",
      groupPlural: "crates",
      story: "185 camp lanterns arrived at base camp. Only full crates of 7 lanterns can be sealed and shipped. Partial crates stay behind.",
      rule: "ignore",
      fogDurationSec: 65,
      hints: {
        round_up: "Careful! Partial crates cannot be sealed or shipped, so we cannot count an extra crate.",
        ignore: "Spot on! Only full crates of 7 can ship, so the 3 extra lanterns stay at base camp.",
        exact_remainder: "The ridge lift needs the count of full sealed crates ready to ship, not the leftover lanterns."
      },
      launchSummary: (q, r) => `${q} full supply crates sealed and dispatched (${r} extra lanterns safely stored).`
    },
    {
      id: 3,
      passName: "Glacier Gondola Line",
      dividend: 194,
      divisor: 5,
      vehicle: "cable_car",
      itemLabel: "snack packs",
      groupSingular: "gondola",
      groupPlural: "gondolas",
      story: "194 trail snack packs are divided equally among 5 gondola cabins. Report exactly how many leftover packs remain for the dispatch booth.",
      rule: "exact_remainder",
      fogDurationSec: 65,
      hints: {
        round_up: "Read the briefing closely! We are not adding another gondola\u2014we need to report the leftover snack packs.",
        ignore: "Do not drop the leftover packs! The dispatch booth specifically needs the exact remainder.",
        exact_remainder: "Nice reading! After sharing equally across 5 gondolas, exactly 4 snack packs remain."
      },
      launchSummary: (q, r) => `38 packs per gondola loaded, and ${r} leftover snack packs reported to dispatch!`
    },
    {
      id: 4,
      passName: "Timberline Basecamp",
      dividend: 235,
      divisor: 8,
      vehicle: "tent",
      itemLabel: "campers",
      groupSingular: "tent",
      groupPlural: "tents",
      story: "235 mountain campers are staying overnight at Timberline. Each dome tent sleeps 8 campers. Nobody can sleep outside!",
      rule: "round_up",
      fogDurationSec: 68,
      hints: {
        round_up: "Great call! Pitching 1 extra tent gives the final 3 campers a warm place to sleep.",
        ignore: "Hold on! Dropping the remainder would leave 3 campers outside in the cold mountain air.",
        exact_remainder: "Basecamp needs the total number of tents to pitch for all 235 campers, not just the leftover count."
      },
      launchSummary: (q, r) => `${q} full tents + 1 extra tent for ${r} campers = ${q + 1} dome tents pitched!`
    },
    {
      id: 5,
      passName: "Eagle Tarn Crossing",
      dividend: 216,
      divisor: 6,
      vehicle: "cable_car",
      itemLabel: "hikers",
      groupSingular: "gondola",
      groupPlural: "gondolas",
      story: "216 hikers are crossing Eagle Tarn in cable cars that hold 6 hikers each. Check if every gondola fills evenly!",
      rule: "exact_zero",
      fogDurationSec: 62,
      hints: {
        round_up: "No remainder left\u2014every gondola is completely full!",
        ignore: "No remainder left\u2014every gondola is completely full!",
        exact_remainder: "No remainder left\u2014every gondola is completely full!"
      },
      launchSummary: (q) => `Exact match! All ${q} gondolas filled cleanly with 0 hikers left over!`
    },
    {
      id: 6,
      passName: "Granite Hairpin Run",
      dividend: 269,
      divisor: 8,
      vehicle: "supply_crate",
      itemLabel: "climbing ropes",
      groupSingular: "crate",
      groupPlural: "crates",
      story: "269 climbing ropes are packed into full crates of 8. Incomplete crates cannot be loaded onto the ridge convoy.",
      rule: "ignore",
      fogDurationSec: 70,
      hints: {
        round_up: "Remember: incomplete crates cannot be loaded, so the leftover 5 ropes cannot make another crate.",
        ignore: "Right on target! 33 full crates go up the pass while the 5 extra ropes wait in storage.",
        exact_remainder: "We need the number of full crates to load onto the convoy, not the leftover ropes."
      },
      launchSummary: (q, r) => `${q} full rope crates dispatched up Granite Hairpin (${r} spare ropes held back).`
    },
    {
      id: 7,
      passName: "Cloudbreak Summit",
      dividend: 317,
      divisor: 7,
      vehicle: "bus",
      itemLabel: "first-aid kits",
      groupSingular: "station",
      groupPlural: "stations",
      story: "317 first-aid kits are shared equally across 7 mountain ranger stations. Report the exact number of leftover kits.",
      rule: "exact_remainder",
      fogDurationSec: 72,
      hints: {
        round_up: "We already have 7 ranger stations\u2014check what the briefing asks us to report.",
        ignore: "Look again! The briefing asks for the exact number of leftover kits, so do not ignore the remainder.",
        exact_remainder: "Exact! Each of the 7 stations gets 45 kits, leaving exactly 2 kits to report."
      },
      launchSummary: (q, r) => `${q} kits delivered to each station, and ${r} leftover kits logged in the ledger!`
    },
    {
      id: 8,
      passName: "Aurora Peak Finale",
      dividend: 349,
      divisor: 9,
      vehicle: "bus",
      itemLabel: "explorers",
      groupSingular: "bus",
      groupPlural: "buses",
      story: "349 summit explorers need transport down from Aurora Peak! Each alpine bus fits 9 explorers. Every explorer must board!",
      rule: "round_up",
      fogDurationSec: 75,
      hints: {
        round_up: "Brilliant logistics! Adding 1 extra bus ensures all 7 remaining explorers get a ride home.",
        ignore: "Oh no\u2014ignoring the remainder would leave 7 explorers stranded on Aurora Peak!",
        exact_remainder: "We need the total number of buses required to carry every explorer down safely."
      },
      launchSummary: (q, r) => `${q} full buses + 1 extra bus for ${r} explorers = ${q + 1} buses completing Aurora Peak!`
    }
  ];
  var FRIENDLY_MULTIPLIERS = [20, 10, 5, 2, 1];

  // src/scenes/MapScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PASS_ROUTES = [
    // Pass 1: Classic 3-hairpin switchback
    [[0.22, 0.79], [0.76, 0.72], [0.24, 0.58], [0.76, 0.44], [0.3, 0.31], [0.58, 0.17]],
    // Pass 2: Wide ridge climb
    [[0.26, 0.79], [0.78, 0.69], [0.2, 0.54], [0.72, 0.38], [0.42, 0.19]],
    // Pass 3: Aerial gondola straight-ish sweep
    [[0.22, 0.77], [0.44, 0.58], [0.68, 0.36], [0.54, 0.17]],
    // Pass 4: Tight timberline zig-zag
    [[0.72, 0.79], [0.22, 0.7], [0.76, 0.56], [0.22, 0.42], [0.7, 0.29], [0.48, 0.17]],
    // Pass 5: Tarn crossing gondola
    [[0.24, 0.78], [0.52, 0.58], [0.74, 0.37], [0.56, 0.18]],
    // Pass 6: Granite double-S
    [[0.22, 0.79], [0.74, 0.73], [0.28, 0.6], [0.78, 0.47], [0.24, 0.33], [0.62, 0.18]],
    // Pass 7: Cloudbreak ascent
    [[0.76, 0.79], [0.24, 0.68], [0.74, 0.53], [0.26, 0.37], [0.58, 0.17]],
    // Pass 8: Aurora Peak grand switchback
    [[0.22, 0.79], [0.78, 0.72], [0.2, 0.6], [0.78, 0.48], [0.22, 0.36], [0.72, 0.25], [0.52, 0.16]]
  ];
  var MapScene = class extends import_phaser.default.Scene {
    bg;
    routeGraphics;
    fogGraphics;
    outpostSprite;
    baseTentA;
    baseTentB;
    baseCrate;
    curve = null;
    convoyUnits = [];
    clouds = [];
    particles = [];
    currentPassIndex = 0;
    currentVehicle = "bus";
    ledgerOpen = false;
    fogProgress = 0;
    mistActive = false;
    isLaunching = false;
    launchProgress = 0;
    launchDurationSec = 2.6;
    onLaunchComplete = null;
    ambientProgress = 0.12;
    pulseTimer = 0;
    particleEmitAccum = 0;
    simTime = 0;
    isPaused = false;
    leadPosition = { x: 0, y: 0 };
    onReadyCallback = null;
    constructor() {
      super({ key: "MapScene" });
    }
    setOnReady(cb) {
      this.onReadyCallback = cb;
      if (this.scene && this.scene.isActive() && this.bg) {
        cb();
      }
    }
    preload() {
      this.load.image("alpine_map", "assets/backgrounds/alpine_map.png");
      this.load.image("bus", "assets/sprites/bus.png");
      this.load.image("cable_car", "assets/sprites/cable_car.png");
      this.load.image("tent", "assets/sprites/tent.png");
      this.load.image("supply_crate", "assets/sprites/supply_crate.png");
      this.load.image("outpost", "assets/sprites/outpost.png");
    }
    create() {
      this.convoyUnits = [];
      this.clouds = [];
      this.particles = [];
      this.isLaunching = false;
      this.launchProgress = 0;
      this.onLaunchComplete = null;
      this.fogProgress = 0;
      this.mistActive = false;
      this.pulseTimer = 0;
      this.simTime = 0;
      this.bg = this.add.image(0, 0, "alpine_map").setOrigin(0.5, 0.5).setDepth(0);
      this.routeGraphics = this.add.graphics().setDepth(2);
      this.baseTentA = this.add.image(0, 0, "tent").setDepth(4);
      this.baseTentB = this.add.image(0, 0, "tent").setDepth(4);
      this.baseCrate = this.add.image(0, 0, "supply_crate").setDepth(4);
      this.outpostSprite = this.add.image(0, 0, "outpost").setDepth(5);
      for (let i = 0; i < 10; i++) {
        const rx = 90 + i % 4 * 45;
        const ry = 38 + i % 3 * 18;
        const ell = this.add.ellipse(0, 0, rx * 2, ry * 2, 15923192, 0.16).setDepth(15);
        this.clouds.push({
          g: ell,
          baseX: i * 0.13 % 1.2 - 0.1,
          yFrac: 0.1 + i * 0.085 % 0.8,
          speed: 0.012 + i % 3 * 6e-3,
          baseAlpha: 0.1 + i % 3 * 0.04
        });
      }
      this.fogGraphics = this.add.graphics().setDepth(16);
      this.rebuildConvoy("bus");
      this.layoutScene();
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    handleResize() {
      if (!this.bg) return;
      this.layoutScene();
    }
    setLedgerOpen(open) {
      if (this.ledgerOpen === open) return;
      this.ledgerOpen = open;
      if (this.bg) {
        this.layoutScene();
      }
    }
    configurePass(passIndex, vehicle) {
      this.currentPassIndex = Math.max(0, Math.min(PASS_ROUTES.length - 1, passIndex));
      this.currentVehicle = vehicle;
      this.isLaunching = false;
      this.launchProgress = 0;
      this.onLaunchComplete = null;
      this.fogProgress = 0;
      this.mistActive = false;
      if (this.bg) {
        this.rebuildConvoy(vehicle);
        this.layoutScene();
      }
    }
    setFogState(progress, mistActive) {
      this.fogProgress = import_phaser.default.Math.Clamp(progress, 0, 1);
      this.mistActive = mistActive;
    }
    pulseChunkLoad() {
      this.pulseTimer = 0.28;
      if (this.convoyUnits.length > 0) {
        const lead = this.convoyUnits[0].sprite;
        this.spawnBurst(lead.x, lead.y, 6, 16765286);
      }
    }
    launchConvoy(onComplete) {
      this.isLaunching = true;
      this.launchProgress = 0;
      this.onLaunchComplete = onComplete;
      if (this.convoyUnits.length > 0) {
        const lead = this.convoyUnits[0].sprite;
        this.spawnBurst(lead.x, lead.y, 10, 16774084);
      }
    }
    getConvoyProgress() {
      return this.isLaunching ? this.launchProgress : 0;
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    getMapRect() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      if (!this.ledgerOpen) {
        return {
          x: vw * 0.08,
          y: vh * 0.08,
          w: vw * 0.84,
          h: vh * 0.84
        };
      }
      const isCompact = vw <= 900 || vh <= 460;
      const ledgerW = isCompact ? Math.min(410, vw * 0.53) + 16 : Math.min(440, vw * 0.46) + 24;
      const topPad = isCompact ? 46 : 64;
      const leftPad = 16;
      const mapW = Math.max(200, vw - ledgerW - leftPad);
      const mapH = Math.max(200, vh - topPad - 20);
      return {
        x: leftPad,
        y: topPad,
        w: mapW,
        h: mapH
      };
    }
    rebuildConvoy(vehicle) {
      for (const u of this.convoyUnits) {
        u.sprite.destroy();
        u.shadow.destroy();
      }
      this.convoyUnits = [];
      const unitCount = vehicle === "cable_car" ? 2 : 3;
      const texKey = vehicle === "tent" ? "bus" : vehicle === "supply_crate" ? "bus" : vehicle;
      for (let i = 0; i < unitCount; i++) {
        const shadow = this.add.ellipse(0, 0, 44, 20, 1384987, 0.32).setDepth(7);
        const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5).setDepth(8 + (unitCount - i));
        this.convoyUnits.push({
          sprite,
          shadow,
          lag: i * 0.075,
          wobblePhase: i * 1.4
        });
      }
    }
    layoutScene() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      const bgScale = Math.max(vw / this.bg.width, vh / this.bg.height);
      this.bg.setPosition(vw / 2, vh / 2).setScale(bgScale);
      const rect = this.getMapRect();
      const normPts = PASS_ROUTES[this.currentPassIndex] ?? PASS_ROUTES[0];
      const worldPts = normPts.map(
        ([nx, ny]) => new import_phaser.default.Math.Vector2(rect.x + nx * rect.w, rect.y + ny * rect.h)
      );
      this.curve = new import_phaser.default.Curves.Spline(worldPts);
      this.routeGraphics.clear();
      const sampleCount = 90;
      const sampled = this.curve.getPoints(sampleCount);
      const isCable = this.currentVehicle === "cable_car";
      const roadWidth = Math.max(14, Math.min(24, rect.w * 0.04));
      if (isCable) {
        this.routeGraphics.lineStyle(roadWidth * 0.6, 8088146, 0.35);
        this.routeGraphics.beginPath();
        sampled.forEach((p, idx) => idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y));
        this.routeGraphics.strokePath();
        this.routeGraphics.lineStyle(3, 1780516, 0.35);
        this.routeGraphics.beginPath();
        sampled.forEach((p, idx) => idx === 0 ? this.routeGraphics.moveTo(p.x + 4, p.y + 8) : this.routeGraphics.lineTo(p.x + 4, p.y + 8));
        this.routeGraphics.strokePath();
        this.routeGraphics.lineStyle(3.5, 3754834, 0.95);
        this.routeGraphics.beginPath();
        sampled.forEach((p, idx) => idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y));
        this.routeGraphics.strokePath();
        for (let i = 1; i < worldPts.length - 1; i++) {
          const pt = worldPts[i];
          this.routeGraphics.fillStyle(4872542, 1);
          this.routeGraphics.fillCircle(pt.x, pt.y, 7);
          this.routeGraphics.lineStyle(2, 2371627, 1);
          this.routeGraphics.strokeCircle(pt.x, pt.y, 7);
        }
      } else {
        this.routeGraphics.lineStyle(roadWidth + 5, 4930089, 0.82);
        this.routeGraphics.beginPath();
        sampled.forEach((p, idx) => idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y));
        this.routeGraphics.strokePath();
        this.routeGraphics.lineStyle(roadWidth, 15127729, 0.96);
        this.routeGraphics.beginPath();
        sampled.forEach((p, idx) => idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y));
        this.routeGraphics.strokePath();
        this.routeGraphics.lineStyle(2.2, 9401170, 0.8);
        for (let i = 0; i < sampled.length - 2; i += 3) {
          const a = sampled[i];
          const b = sampled[i + 1];
          this.routeGraphics.beginPath();
          this.routeGraphics.moveTo(a.x, a.y);
          this.routeGraphics.lineTo(b.x, b.y);
          this.routeGraphics.strokePath();
        }
        for (let i = 1; i < worldPts.length - 1; i++) {
          const pt = worldPts[i];
          this.routeGraphics.fillStyle(13128251, 1);
          this.routeGraphics.fillCircle(pt.x, pt.y, 5);
          this.routeGraphics.lineStyle(1.8, 16446952, 1);
          this.routeGraphics.strokeCircle(pt.x, pt.y, 5);
        }
      }
      const startPt = worldPts[0];
      const endPt = worldPts[worldPts.length - 1];
      const propScale = Math.max(0.14, Math.min(0.24, rect.w / 2400));
      this.baseTentA.setPosition(startPt.x - 36, startPt.y + 16).setScale(propScale);
      this.baseTentB.setPosition(startPt.x + 34, startPt.y + 22).setScale(propScale * 0.85);
      this.baseCrate.setPosition(startPt.x - 10, startPt.y + 30).setScale(propScale * 0.72);
      this.outpostSprite.setPosition(endPt.x, endPt.y - 12).setScale(propScale * 1.25);
      const vehicleScale = this.currentVehicle === "cable_car" ? Math.max(0.14, Math.min(0.22, rect.w / 2400)) : Math.max(0.16, Math.min(0.26, rect.w / 2200));
      for (const u of this.convoyUnits) {
        u.sprite.setScale(vehicleScale);
      }
      this.updateConvoyPositions();
      this.drawFogOverlay();
    }
    updateConvoyPositions() {
      if (!this.curve || this.convoyUnits.length === 0) return;
      const baseT = this.isLaunching ? this.launchProgress : !this.ledgerOpen ? this.ambientProgress : 0.04;
      const isCable = this.currentVehicle === "cable_car";
      const pulseBoost = this.pulseTimer > 0 ? 1 + Math.sin(this.pulseTimer / 0.28 * Math.PI) * 0.22 : 1;
      this.convoyUnits.forEach((u, idx) => {
        const t = import_phaser.default.Math.Clamp(baseT - u.lag, 5e-3, 0.995);
        const pos = this.curve.getPoint(t);
        const tan = this.curve.getTangent(t);
        const wobble = this.isLaunching || !this.ledgerOpen ? Math.sin(this.simTime * 10 + u.wobblePhase) * 1.4 : 0;
        u.sprite.setPosition(pos.x, pos.y + wobble);
        u.shadow.setPosition(pos.x + 3, pos.y + (isCable ? 16 : 6));
        if (isCable) {
          u.sprite.setRotation(Math.sin(this.simTime * 4 + u.wobblePhase) * 0.06);
        } else {
          u.sprite.setRotation(Math.atan2(tan.y, tan.x));
        }
        if (idx === 0) {
          this.leadPosition.x = Math.round(pos.x);
          this.leadPosition.y = Math.round(pos.y);
        }
        if (!this.isLaunching && this.ledgerOpen) {
          const baseScale = this.currentVehicle === "cable_car" ? Math.max(0.14, Math.min(0.22, this.getMapRect().w / 2400)) : Math.max(0.16, Math.min(0.26, this.getMapRect().w / 2200));
          u.sprite.setScale(baseScale * (idx === 0 ? pulseBoost : 1));
        }
      });
    }
    drawFogOverlay() {
      const vw = this.scale.width;
      const vh = this.scale.height;
      this.fogGraphics.clear();
      if (this.fogProgress <= 0.01 && !this.mistActive) return;
      const rect = this.getMapRect();
      const alpha = this.fogProgress * 0.42;
      const fogColor = this.mistActive ? 14283255 : 15002862;
      const bankHeight = (rect.h + 120) * (0.18 + this.fogProgress * 0.85);
      this.fogGraphics.fillStyle(fogColor, alpha);
      this.fogGraphics.fillRect(0, 0, vw, bankHeight * 0.55);
      this.fogGraphics.fillStyle(fogColor, alpha * 0.55);
      this.fogGraphics.fillRect(0, bankHeight * 0.55, vw, bankHeight * 0.45);
    }
    spawnBurst(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 28 + Math.random() * 48;
        const circle = this.add.circle(x, y, 3.5 + Math.random() * 2.5, color, 0.95).setDepth(12);
        this.particles.push({
          circle,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25
        });
      }
    }
    advanceSim(dt) {
      if (this.isPaused || !this.bg) return;
      this.simTime += dt;
      if (this.pulseTimer > 0) {
        this.pulseTimer = Math.max(0, this.pulseTimer - dt);
      }
      const vw = this.scale.width;
      const vh = this.scale.height;
      const cloudFogBoost = this.fogProgress * 0.45;
      for (const c of this.clouds) {
        const speedMult = this.mistActive ? 0.45 : 1 + this.fogProgress * 0.6;
        c.baseX += c.speed * speedMult * dt;
        if (c.baseX > 1.2) c.baseX = -0.2;
        c.g.setPosition(c.baseX * vw, c.yFrac * vh);
        c.g.setAlpha(Math.min(0.68, c.baseAlpha + cloudFogBoost));
        c.g.setFillStyle(this.mistActive ? 14218232 : 15923192);
      }
      if (!this.ledgerOpen && !this.isLaunching) {
        this.ambientProgress += dt * 0.085;
        if (this.ambientProgress > 1.05) {
          this.ambientProgress = 0.02;
        }
      }
      if (this.isLaunching) {
        this.launchProgress += dt / this.launchDurationSec;
        this.particleEmitAccum += dt;
        if (this.particleEmitAccum >= 0.09 && this.convoyUnits.length > 0) {
          this.particleEmitAccum = 0;
          const lead = this.convoyUnits[0].sprite;
          this.spawnBurst(lead.x, lead.y, 2, 16248016);
        }
        if (this.launchProgress >= 1) {
          this.launchProgress = 1;
          this.isLaunching = false;
          this.updateConvoyPositions();
          if (this.outpostSprite) {
            this.spawnBurst(this.outpostSprite.x, this.outpostSprite.y, 16, 16765286);
            this.spawnBurst(this.outpostSprite.x, this.outpostSprite.y, 10, 8115081);
          }
          const cb = this.onLaunchComplete;
          this.onLaunchComplete = null;
          if (cb) cb();
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.circle.destroy();
          this.particles.splice(i, 1);
        } else {
          p.circle.x += p.vx * dt;
          p.circle.y += p.vy * dt;
          const t = 1 - p.life / p.maxLife;
          p.circle.setAlpha(t);
          p.circle.setScale(0.4 + t * 0.6);
        }
      }
      this.updateConvoyPositions();
      this.drawFogOverlay();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.advanceSim(dt);
    }
  };

  // src/ui/LedgerUI.ts
  var LedgerUI = class {
    titleOverlay;
    summaryOverlay;
    topHud;
    playWorkspace;
    btnStart;
    btnPlayAgain;
    btnMute;
    btnNextPass;
    hudPass;
    hudScore;
    hudFogPill;
    hudFogFill;
    hudFogPct;
    hudMistBadge;
    mapBannerTitle;
    mapBannerSub;
    ledgerPassName;
    ledgerStagePill;
    missionStory;
    missionEq;
    missionUnitTag;
    stage1Panel;
    statRemaining;
    statDivisor;
    statQuotient;
    chunkLogEl;
    chunkGridEl;
    stage2Panel;
    stage2Eq;
    stage2Prompt;
    routingSlotsEl;
    routingHintEl;
    stageLaunchPanel;
    launchTitle;
    launchDetail;
    bonusListEl;
    sumScore;
    sumClear;
    sumFirstTry;
    summaryMessage;
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.summaryOverlay = document.getElementById("summary-overlay");
      this.topHud = document.getElementById("top-hud");
      this.playWorkspace = document.getElementById("play-workspace");
      this.btnStart = document.getElementById("btn-start");
      this.btnPlayAgain = document.getElementById("btn-play-again");
      this.btnMute = document.getElementById("btn-mute");
      this.btnNextPass = document.getElementById("btn-next-pass");
      this.hudPass = document.getElementById("hud-pass");
      this.hudScore = document.getElementById("hud-score");
      this.hudFogPill = document.getElementById("hud-fog-pill");
      this.hudFogFill = document.getElementById("hud-fog-fill");
      this.hudFogPct = document.getElementById("hud-fog-pct");
      this.hudMistBadge = document.getElementById("hud-mist-badge");
      this.mapBannerTitle = document.getElementById("map-banner-title");
      this.mapBannerSub = document.getElementById("map-banner-sub");
      this.ledgerPassName = document.getElementById("ledger-pass-name");
      this.ledgerStagePill = document.getElementById("ledger-stage-pill");
      this.missionStory = document.getElementById("mission-story");
      this.missionEq = document.getElementById("mission-eq");
      this.missionUnitTag = document.getElementById("mission-unit-tag");
      this.stage1Panel = document.getElementById("stage-1-panel");
      this.statRemaining = document.getElementById("stat-remaining");
      this.statDivisor = document.getElementById("stat-divisor");
      this.statQuotient = document.getElementById("stat-quotient");
      this.chunkLogEl = document.getElementById("chunk-log");
      this.chunkGridEl = document.getElementById("chunk-grid");
      this.stage2Panel = document.getElementById("stage-2-panel");
      this.stage2Eq = document.getElementById("stage2-eq");
      this.stage2Prompt = document.getElementById("stage2-prompt");
      this.routingSlotsEl = document.getElementById("routing-slots");
      this.routingHintEl = document.getElementById("routing-hint");
      this.stageLaunchPanel = document.getElementById("stage-launch-panel");
      this.launchTitle = document.getElementById("launch-title");
      this.launchDetail = document.getElementById("launch-detail");
      this.bonusListEl = document.getElementById("bonus-list");
      this.sumScore = document.getElementById("sum-score");
      this.sumClear = document.getElementById("sum-clear");
      this.sumFirstTry = document.getElementById("sum-first-try");
      this.summaryMessage = document.getElementById("summary-message");
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnPlayAgain.addEventListener("click", () => this.callbacks.onPlayAgain());
      this.btnNextPass.addEventListener("click", () => this.callbacks.onNextMission());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
    }
    setReadyToStart() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Expedition";
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    renderScreen(screen) {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.summaryOverlay.classList.toggle("hidden", screen !== "gameover");
      this.topHud.classList.toggle("hidden", screen !== "playing");
      this.playWorkspace.classList.toggle("hidden", screen !== "playing");
    }
    renderHud(state) {
      this.hudPass.textContent = `${state.missionIndex + 1} / ${state.totalMissions}`;
      this.hudScore.textContent = `${state.score}`;
      const pct = Math.round(state.fogProgress * 100);
      this.hudFogFill.style.width = `${pct}%`;
      this.hudFogPct.textContent = `${pct}%`;
      this.hudFogPill.classList.toggle("mist-active", state.mistActive);
      this.hudMistBadge.classList.toggle("hidden", !state.mistActive);
      if (state.mistActive) {
        this.mapBannerSub.textContent = "Gentle Mist active \u2014 fog slowed! Take a steady breath.";
      } else if (state.fogProgress >= 1) {
        this.mapBannerSub.textContent = "Mountain fog rolled in \u2014 finish calculations to guide the convoy safely!";
      } else if (state.stage === "launching") {
        this.mapBannerSub.textContent = "Convoy navigating the switchback pass to the summit outpost!";
      } else if (state.stage === "cleared") {
        this.mapBannerSub.textContent = "Summit Outpost reached! Ready for the next mountain pass.";
      } else {
        this.mapBannerSub.textContent = "Solve the ledger before mountain fog rolls in for a Clear Route bonus!";
      }
    }
    renderMissionHeader(mission, stage) {
      this.ledgerPassName.textContent = mission.passName;
      this.mapBannerTitle.textContent = mission.passName;
      this.missionStory.textContent = mission.story;
      this.missionEq.textContent = `${mission.dividend} \xF7 ${mission.divisor}`;
      this.missionUnitTag.textContent = `${mission.divisor} ${mission.itemLabel} / ${mission.groupSingular}`;
      const stageLabels = {
        chunks: "STAGE 1: CHUNKS",
        remainder: "STAGE 2: REMAINDER",
        launching: "CONVOY EN ROUTE",
        cleared: "PASS CLEARED"
      };
      this.ledgerStagePill.textContent = stageLabels[stage];
      this.stage1Panel.classList.toggle("hidden", stage !== "chunks");
      this.stage2Panel.classList.toggle("hidden", stage !== "remainder");
      this.stageLaunchPanel.classList.toggle("hidden", stage !== "launching" && stage !== "cleared");
    }
    renderStage1(mission, remaining, partialQuotient, log) {
      this.statRemaining.textContent = `${remaining}`;
      this.statDivisor.textContent = `${mission.divisor}`;
      this.statQuotient.textContent = `${partialQuotient}`;
      this.chunkLogEl.innerHTML = "";
      if (log.length === 0) {
        const empty = document.createElement("div");
        empty.className = "chunk-log-empty";
        empty.textContent = "Tap a friendly chunk below to subtract groups!";
        this.chunkLogEl.appendChild(empty);
      } else {
        for (const entry of log) {
          const row = document.createElement("div");
          row.className = "chunk-log-row";
          row.innerHTML = `<span>${entry.before} \u2212 ${entry.subtracted} = <strong>${entry.after}</strong></span><span class="chunk-badge">+${entry.multiplier}</span>`;
          this.chunkLogEl.appendChild(row);
        }
        this.chunkLogEl.scrollTop = this.chunkLogEl.scrollHeight;
      }
      this.chunkGridEl.innerHTML = "";
      for (const mult of FRIENDLY_MULTIPLIERS) {
        const product = mult * mission.divisor;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-chunk";
        btn.disabled = product > remaining;
        btn.dataset.mult = String(mult);
        btn.innerHTML = `<span class="btn-chunk-mult">\xD7${mult}</span><span class="btn-chunk-calc">${mult}\xD7${mission.divisor} = ${product}</span>`;
        btn.addEventListener("click", () => this.callbacks.onSelectChunk(mult));
        this.chunkGridEl.appendChild(btn);
      }
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "btn-undo";
      undoBtn.disabled = log.length === 0;
      undoBtn.textContent = "Undo";
      undoBtn.addEventListener("click", () => this.callbacks.onUndo());
      this.chunkGridEl.appendChild(undoBtn);
    }
    renderStage2(mission, quotient, remainder, hintText) {
      this.stage2Eq.textContent = `${mission.dividend} \xF7 ${mission.divisor} = ${quotient} R ${remainder}`;
      this.routingSlotsEl.innerHTML = "";
      if (remainder === 0) {
        this.stage2Prompt.textContent = "No remainder left over! Every group is completely full.";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-primary";
        btn.style.width = "100%";
        btn.textContent = `Launch Convoy! (${quotient} ${mission.groupPlural})`;
        btn.addEventListener("click", () => this.callbacks.onSelectRemainder("exact_zero"));
        this.routingSlotsEl.appendChild(btn);
      } else {
        this.stage2Prompt.textContent = `You have ${quotient} full ${mission.groupPlural} and ${remainder} ${mission.itemLabel} left over. Route the remainder:`;
        const options = [
          {
            action: "round_up",
            title: "Add Extra (+1)",
            sub: `Include 1 more ${mission.groupSingular} for the ${remainder} leftover ${mission.itemLabel}`,
            pill: `${quotient + 1} ${mission.groupPlural}`
          },
          {
            action: "ignore",
            title: "Leave Leftover (Drop)",
            sub: `Use only full ${mission.groupPlural} and drop the ${remainder} leftover`,
            pill: `${quotient} ${mission.groupPlural}`
          },
          {
            action: "exact_remainder",
            title: "Report Exact Remainder",
            sub: `The exact leftover count is the answer`,
            pill: `${remainder} left`
          }
        ];
        for (const opt of options) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn-route";
          btn.dataset.action = opt.action;
          btn.innerHTML = `
          <div>
            <span class="route-title">${opt.title}</span>
            <span class="route-sub">${opt.sub}</span>
          </div>
          <span class="route-answer-pill">${opt.pill}</span>
        `;
          btn.addEventListener("click", () => this.callbacks.onSelectRemainder(opt.action));
          this.routingSlotsEl.appendChild(btn);
        }
      }
      if (hintText) {
        this.routingHintEl.textContent = hintText;
        this.routingHintEl.classList.remove("hidden");
      } else {
        this.routingHintEl.classList.add("hidden");
      }
    }
    renderLaunching(mission, quotient, remainder) {
      this.launchTitle.textContent = "Convoy Departing!";
      this.launchDetail.textContent = mission.launchSummary(quotient, remainder);
      this.bonusListEl.classList.add("hidden");
      this.btnNextPass.classList.add("hidden");
    }
    renderPassCleared(mission, quotient, remainder, breakdown, isFinalPass) {
      this.launchTitle.textContent = `${mission.passName} Cleared!`;
      this.launchDetail.textContent = mission.launchSummary(quotient, remainder);
      this.bonusListEl.innerHTML = `
      <div class="bonus-row"><span>Mission Complete</span><span>+${breakdown.basePoints}</span></div>
      <div class="bonus-row"><span>${breakdown.wasClearRoute ? "Clear Route Bonus (Beat Fog!)" : "Foggy Route Completed"}</span><span>+${breakdown.clearRouteBonus}</span></div>
      <div class="bonus-row"><span>Remainder Routing Bonus</span><span>+${breakdown.firstTryBonus}</span></div>
      <div class="bonus-row" style="border-top: 1px solid #cbb99a; padding-top: 4px; font-weight: 700;"><span>Pass Total</span><span>+${breakdown.totalEarned} pts</span></div>
    `;
      this.bonusListEl.classList.remove("hidden");
      this.btnNextPass.textContent = isFinalPass ? "View Expedition Summary \u2192" : "Next Mountain Pass \u2192";
      this.btnNextPass.classList.remove("hidden");
    }
    renderSummary(state) {
      this.sumScore.textContent = `${state.score}`;
      this.sumClear.textContent = `${state.clearRoutesCount} / ${state.totalMissions}`;
      this.sumFirstTry.textContent = `${state.firstTryCount} / ${state.totalMissions}`;
      if (state.clearRoutesCount === state.totalMissions && state.firstTryCount === state.totalMissions) {
        this.summaryMessage.textContent = "Master Logistics Director! Every single pass beat the mountain fog on the first try!";
      } else if (state.clearRoutesCount >= 6) {
        this.summaryMessage.textContent = "Fantastic alpine leadership! Your partial quotients kept the convoys ahead of the mountain fog.";
      } else {
        this.summaryMessage.textContent = "Every expedition convoy reached its summit outpost safely. Play again to beat more fog timers!";
      }
    }
  };

  // src/main.ts
  var SummitTransportGame = class {
    phaserGame;
    mapScene;
    audio;
    ui;
    screen = "title";
    score = 0;
    missionIndex = 0;
    stage = "chunks";
    remaining = 0;
    partialQuotient = 0;
    chunkLog = [];
    hintText = null;
    wrongAttemptsThisMission = 0;
    fogProgress = 0;
    // 0..1
    mistTriggeredThisMission = false;
    mistRemainingSec = 0;
    clearRoutesCount = 0;
    firstTryCount = 0;
    paused = false;
    lastTickMs = performance.now();
    rafId = 0;
    constructor() {
      this.audio = new ExpeditionAudio();
      this.mapScene = new MapScene();
      this.ui = new LedgerUI({
        onStart: () => this.startGame(),
        onPlayAgain: () => this.startGame(),
        onToggleMute: () => this.audio.toggleMute(),
        onSelectChunk: (mult) => this.selectChunk(mult),
        onUndo: () => this.undoChunk(),
        onSelectRemainder: (action) => this.selectRemainderAction(action),
        onNextMission: () => this.nextMission()
      });
      this.ui.setMuteLabel(this.audio.isMuted());
      void this.audio.preload();
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#22352c",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.mapScene]
      });
      this.phaserGame.events.once("ready", () => {
        const canvas = this.phaserGame.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      });
      this.mapScene.setOnReady(() => {
        this.ui.setReadyToStart();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen !== "playing" || this.paused) return;
        if (this.stage === "chunks") {
          const keyMap = {
            "1": 20,
            "2": 10,
            "3": 5,
            "4": 2,
            "5": 1
          };
          if (keyMap[e.key] !== void 0) {
            this.selectChunk(keyMap[e.key]);
          } else if (e.key === "Backspace" || e.key === "z" || e.key === "Z") {
            this.undoChunk();
          }
        } else if (this.stage === "cleared" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.nextMission();
        }
      });
      this.registerWindowHandle();
      this.startLogicLoop();
    }
    getCurrentMission() {
      return MISSIONS[this.missionIndex] ?? MISSIONS[0];
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.screen = "playing";
      this.score = 0;
      this.missionIndex = 0;
      this.clearRoutesCount = 0;
      this.firstTryCount = 0;
      this.mapScene.setLedgerOpen(true);
      this.ui.renderScreen("playing");
      this.loadMission(0);
      this.syncHandleState();
    }
    loadMission(index) {
      this.missionIndex = index;
      const mission = this.getCurrentMission();
      this.stage = "chunks";
      this.remaining = mission.dividend;
      this.partialQuotient = 0;
      this.chunkLog = [];
      this.hintText = null;
      this.wrongAttemptsThisMission = 0;
      this.fogProgress = 0;
      this.mistTriggeredThisMission = false;
      this.mistRemainingSec = 0;
      this.mapScene.configurePass(index, mission.vehicle);
      this.ui.renderMissionHeader(mission, this.stage);
      this.ui.renderStage1(mission, this.remaining, this.partialQuotient, this.chunkLog);
      this.ui.renderHud(this.buildStateSnapshot());
      this.syncHandleState();
    }
    selectChunk(multiplier) {
      if (this.screen !== "playing" || this.stage !== "chunks") return false;
      if (!FRIENDLY_MULTIPLIERS.includes(multiplier)) {
        return false;
      }
      const mission = this.getCurrentMission();
      const subtracted = multiplier * mission.divisor;
      if (subtracted > this.remaining) return false;
      const before = this.remaining;
      this.remaining -= subtracted;
      this.partialQuotient += multiplier;
      this.chunkLog.push({
        before,
        multiplier,
        subtracted,
        after: this.remaining
      });
      this.audio.play("chunk", 0.96 + Math.min(0.28, this.chunkLog.length * 0.04));
      this.mapScene.pulseChunkLoad();
      if (this.remaining < mission.divisor) {
        this.stage = "remainder";
        this.hintText = null;
        this.audio.play("stage_ready");
        this.ui.renderMissionHeader(mission, this.stage);
        this.ui.renderStage2(mission, this.partialQuotient, this.remaining, null);
      } else {
        this.ui.renderStage1(mission, this.remaining, this.partialQuotient, this.chunkLog);
      }
      this.syncHandleState();
      return true;
    }
    undoChunk() {
      if (this.screen !== "playing" || this.stage !== "chunks") return false;
      const last = this.chunkLog.pop();
      if (!last) return false;
      this.remaining = last.before;
      this.partialQuotient -= last.multiplier;
      this.audio.play("undo");
      const mission = this.getCurrentMission();
      this.ui.renderStage1(mission, this.remaining, this.partialQuotient, this.chunkLog);
      this.syncHandleState();
      return true;
    }
    selectRemainderAction(action) {
      if (this.screen !== "playing" || this.stage !== "remainder") return false;
      const mission = this.getCurrentMission();
      if (action === mission.rule) {
        this.stage = "launching";
        this.hintText = null;
        this.audio.play("launch");
        this.ui.renderMissionHeader(mission, this.stage);
        this.ui.renderLaunching(mission, this.partialQuotient, this.remaining);
        this.ui.renderHud(this.buildStateSnapshot());
        this.mapScene.launchConvoy(() => {
          this.onConvoyArrived();
        });
        this.syncHandleState();
        return true;
      }
      this.wrongAttemptsThisMission += 1;
      this.audio.play("wrong");
      if (action === "round_up" || action === "ignore" || action === "exact_remainder") {
        this.hintText = mission.hints[action];
      } else {
        this.hintText = "Check the mission story closely to see what the leftover means!";
      }
      this.ui.renderStage2(mission, this.partialQuotient, this.remaining, this.hintText);
      this.syncHandleState();
      return false;
    }
    onConvoyArrived() {
      if (this.screen !== "playing" || this.stage !== "launching") return;
      const mission = this.getCurrentMission();
      this.stage = "cleared";
      const wasClearRoute = this.fogProgress < 1;
      const basePoints = 200 + mission.id * 25;
      const clearRouteBonus = wasClearRoute ? Math.round(150 + (1 - this.fogProgress) * 100) : 0;
      const firstTryBonus = this.wrongAttemptsThisMission === 0 ? 100 : Math.max(25, 100 - this.wrongAttemptsThisMission * 35);
      const totalEarned = basePoints + clearRouteBonus + firstTryBonus;
      this.score += totalEarned;
      if (wasClearRoute) this.clearRoutesCount += 1;
      if (this.wrongAttemptsThisMission === 0) this.firstTryCount += 1;
      const breakdown = {
        basePoints,
        clearRouteBonus,
        firstTryBonus,
        totalEarned,
        wasClearRoute
      };
      this.audio.play("success");
      this.ui.renderMissionHeader(mission, this.stage);
      this.ui.renderPassCleared(
        mission,
        this.partialQuotient,
        this.remaining,
        breakdown,
        this.missionIndex >= MISSIONS.length - 1
      );
      this.ui.renderHud(this.buildStateSnapshot());
      this.syncHandleState();
    }
    nextMission() {
      if (this.screen !== "playing" || this.stage !== "cleared") return;
      this.audio.play("click");
      if (this.missionIndex + 1 >= MISSIONS.length) {
        this.screen = "gameover";
        this.mapScene.setLedgerOpen(false);
        const snap = this.buildStateSnapshot();
        this.ui.renderScreen("gameover");
        this.ui.renderSummary(snap);
        this.syncHandleState();
        return;
      }
      this.loadMission(this.missionIndex + 1);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      if (this.screen === "playing" && (this.stage === "chunks" || this.stage === "remainder")) {
        const mission = this.getCurrentMission();
        if (!this.mistTriggeredThisMission && this.fogProgress >= 0.75) {
          this.mistTriggeredThisMission = true;
          this.mistRemainingSec = 10;
          this.audio.play("mist");
        }
        let fogRate = 1 / mission.fogDurationSec;
        if (this.mistRemainingSec > 0) {
          this.mistRemainingSec = Math.max(0, this.mistRemainingSec - dt);
          fogRate *= 0.38;
        }
        this.fogProgress = Math.min(1, this.fogProgress + fogRate * dt);
        this.mapScene.setFogState(this.fogProgress, this.mistRemainingSec > 0);
        this.ui.renderHud(this.buildStateSnapshot());
      }
      this.syncHandleState();
    }
    startLogicLoop() {
      const tick = (now) => {
        const dt = Math.min((now - this.lastTickMs) / 1e3, 0.1);
        this.lastTickMs = now;
        this.stepSimulation(dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remainingSec = Math.max(0, seconds);
      while (remainingSec > 0) {
        const dt = Math.min(step, remainingSec);
        this.stepSimulation(dt);
        this.mapScene.advanceSim(dt);
        remainingSec -= dt;
      }
      this.syncHandleState();
    }
    pause() {
      this.paused = true;
      this.mapScene.setPaused(true);
    }
    resume() {
      this.paused = false;
      this.lastTickMs = performance.now();
      this.mapScene.setPaused(false);
    }
    buildStateSnapshot() {
      const mission = this.getCurrentMission();
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        missionIndex: this.missionIndex,
        totalMissions: MISSIONS.length,
        passName: mission.passName,
        stage: this.stage,
        dividend: mission.dividend,
        divisor: mission.divisor,
        remaining: this.remaining,
        partialQuotient: this.partialQuotient,
        fogProgress: Number(this.fogProgress.toFixed(3)),
        mistActive: this.mistRemainingSec > 0,
        mistRemainingSec: Number(this.mistRemainingSec.toFixed(2)),
        clearRoutesCount: this.clearRoutesCount,
        firstTryCount: this.firstTryCount,
        wrongAttemptsThisMission: this.wrongAttemptsThisMission,
        player: {
          x: this.mapScene.leadPosition.x,
          y: this.mapScene.leadPosition.y,
          convoyProgress: Number(this.mapScene.getConvoyProgress().toFixed(3))
        }
      };
    }
    syncHandleState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    registerWindowHandle() {
      const handle = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => this.sim(seconds),
        pause: () => this.pause(),
        resume: () => this.resume(),
        selectChunk: (mult) => this.selectChunk(mult),
        undoChunk: () => this.undoChunk(),
        selectRemainderAction: (action) => this.selectRemainderAction(action),
        nextMission: () => this.nextMission(),
        startGame: () => this.startGame()
      };
      window.game = handle;
    }
    destroy() {
      cancelAnimationFrame(this.rafId);
      this.audio.dispose();
      this.phaserGame.destroy(true);
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new SummitTransportGame();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXQ2bW1CcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL21pc3Npb25zLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWFwU2NlbmUudHMiLCAiLi4vc3JjL3VpL0xlZGdlclVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEV4cGVkaXRpb25BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRlJJRU5ETFlfTVVMVElQTElFUlMsIE1JU1NJT05TIH0gZnJvbSAnLi9taXNzaW9ucyc7XG5pbXBvcnQgeyBNYXBTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01hcFNjZW5lJztcbmltcG9ydCB0eXBlIHtcbiAgQ2h1bmtMb2dFbnRyeSxcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1pc3Npb24sXG4gIE1pc3Npb25Cb251c0JyZWFrZG93bixcbiAgTWlzc2lvblN0YWdlLFxuICBSZW1haW5kZXJSdWxlLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExlZGdlclVJIH0gZnJvbSAnLi91aS9MZWRnZXJVSSc7XG5cbmNsYXNzIFN1bW1pdFRyYW5zcG9ydEdhbWUge1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIG1hcFNjZW5lOiBNYXBTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogRXhwZWRpdGlvbkF1ZGlvO1xuICBwcml2YXRlIHVpOiBMZWRnZXJVSTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIG1pc3Npb25JbmRleCA9IDA7XG4gIHByaXZhdGUgc3RhZ2U6IE1pc3Npb25TdGFnZSA9ICdjaHVua3MnO1xuXG4gIHByaXZhdGUgcmVtYWluaW5nID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWFsUXVvdGllbnQgPSAwO1xuICBwcml2YXRlIGNodW5rTG9nOiBDaHVua0xvZ0VudHJ5W10gPSBbXTtcbiAgcHJpdmF0ZSBoaW50VGV4dDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd3JvbmdBdHRlbXB0c1RoaXNNaXNzaW9uID0gMDtcblxuICBwcml2YXRlIGZvZ1Byb2dyZXNzID0gMDsgLy8gMC4uMVxuICBwcml2YXRlIG1pc3RUcmlnZ2VyZWRUaGlzTWlzc2lvbiA9IGZhbHNlO1xuICBwcml2YXRlIG1pc3RSZW1haW5pbmdTZWMgPSAwO1xuXG4gIHByaXZhdGUgY2xlYXJSb3V0ZXNDb3VudCA9IDA7XG4gIHByaXZhdGUgZmlyc3RUcnlDb3VudCA9IDA7XG5cbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0VGlja01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgRXhwZWRpdGlvbkF1ZGlvKCk7XG4gICAgdGhpcy5tYXBTY2VuZSA9IG5ldyBNYXBTY2VuZSgpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBMZWRnZXJVSSh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25QbGF5QWdhaW46ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgICAgb25TZWxlY3RDaHVuazogKG11bHQpID0+IHRoaXMuc2VsZWN0Q2h1bmsobXVsdCksXG4gICAgICBvblVuZG86ICgpID0+IHRoaXMudW5kb0NodW5rKCksXG4gICAgICBvblNlbGVjdFJlbWFpbmRlcjogKGFjdGlvbikgPT4gdGhpcy5zZWxlY3RSZW1haW5kZXJBY3Rpb24oYWN0aW9uKSxcbiAgICAgIG9uTmV4dE1pc3Npb246ICgpID0+IHRoaXMubmV4dE1pc3Npb24oKSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkuc2V0TXV0ZUxhYmVsKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIC8vIFByZWxvYWQgYXVkaW8gYXNzZXRzIGluIGJhY2tncm91bmQgKHdpbGwgdW5sb2NrIG9uIGZpcnN0IHVzZXIgZ2VzdHVyZSlcbiAgICB2b2lkIHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjIzNTJjJyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5tYXBTY2VuZV0sXG4gICAgfSk7XG5cbiAgICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgICB0aGlzLnBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgICAgY29uc3QgY2FudmFzID0gdGhpcy5waGFzZXJHYW1lLmNhbnZhcztcbiAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm1hcFNjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgICAgdGhpcy51aS5zZXRSZWFkeVRvU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZmFzdCBTdGFnZSAxIGNodW5rIGVudHJ5ICYgVW5kb1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zdGFnZSA9PT0gJ2NodW5rcycpIHtcbiAgICAgICAgY29uc3Qga2V5TWFwOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge1xuICAgICAgICAgICcxJzogMjAsXG4gICAgICAgICAgJzInOiAxMCxcbiAgICAgICAgICAnMyc6IDUsXG4gICAgICAgICAgJzQnOiAyLFxuICAgICAgICAgICc1JzogMSxcbiAgICAgICAgfTtcbiAgICAgICAgaWYgKGtleU1hcFtlLmtleV0gIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0Q2h1bmsoa2V5TWFwW2Uua2V5XSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdCYWNrc3BhY2UnIHx8IGUua2V5ID09PSAneicgfHwgZS5rZXkgPT09ICdaJykge1xuICAgICAgICAgIHRoaXMudW5kb0NodW5rKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGFnZSA9PT0gJ2NsZWFyZWQnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMubmV4dE1pc3Npb24oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnN0YXJ0TG9naWNMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRNaXNzaW9uKCk6IE1pc3Npb24ge1xuICAgIHJldHVybiBNSVNTSU9OU1t0aGlzLm1pc3Npb25JbmRleF0gPz8gTUlTU0lPTlNbMF07XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IDA7XG4gICAgdGhpcy5jbGVhclJvdXRlc0NvdW50ID0gMDtcbiAgICB0aGlzLmZpcnN0VHJ5Q291bnQgPSAwO1xuXG4gICAgdGhpcy5tYXBTY2VuZS5zZXRMZWRnZXJPcGVuKHRydWUpO1xuICAgIHRoaXMudWkucmVuZGVyU2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbigwKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTWlzc2lvbihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSBpbmRleDtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuXG4gICAgdGhpcy5zdGFnZSA9ICdjaHVua3MnO1xuICAgIHRoaXMucmVtYWluaW5nID0gbWlzc2lvbi5kaXZpZGVuZDtcbiAgICB0aGlzLnBhcnRpYWxRdW90aWVudCA9IDA7XG4gICAgdGhpcy5jaHVua0xvZyA9IFtdO1xuICAgIHRoaXMuaGludFRleHQgPSBudWxsO1xuICAgIHRoaXMud3JvbmdBdHRlbXB0c1RoaXNNaXNzaW9uID0gMDtcbiAgICB0aGlzLmZvZ1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLm1pc3RUcmlnZ2VyZWRUaGlzTWlzc2lvbiA9IGZhbHNlO1xuICAgIHRoaXMubWlzdFJlbWFpbmluZ1NlYyA9IDA7XG5cbiAgICB0aGlzLm1hcFNjZW5lLmNvbmZpZ3VyZVBhc3MoaW5kZXgsIG1pc3Npb24udmVoaWNsZSk7XG4gICAgdGhpcy51aS5yZW5kZXJNaXNzaW9uSGVhZGVyKG1pc3Npb24sIHRoaXMuc3RhZ2UpO1xuICAgIHRoaXMudWkucmVuZGVyU3RhZ2UxKG1pc3Npb24sIHRoaXMucmVtYWluaW5nLCB0aGlzLnBhcnRpYWxRdW90aWVudCwgdGhpcy5jaHVua0xvZyk7XG4gICAgdGhpcy51aS5yZW5kZXJIdWQodGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RDaHVuayhtdWx0aXBsaWVyOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAnY2h1bmtzJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICghRlJJRU5ETFlfTVVMVElQTElFUlMuaW5jbHVkZXMobXVsdGlwbGllciBhcyAodHlwZW9mIEZSSUVORExZX01VTFRJUExJRVJTKVtudW1iZXJdKSkge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgY29uc3Qgc3VidHJhY3RlZCA9IG11bHRpcGxpZXIgKiBtaXNzaW9uLmRpdmlzb3I7XG4gICAgaWYgKHN1YnRyYWN0ZWQgPiB0aGlzLnJlbWFpbmluZykgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgYmVmb3JlID0gdGhpcy5yZW1haW5pbmc7XG4gICAgdGhpcy5yZW1haW5pbmcgLT0gc3VidHJhY3RlZDtcbiAgICB0aGlzLnBhcnRpYWxRdW90aWVudCArPSBtdWx0aXBsaWVyO1xuICAgIHRoaXMuY2h1bmtMb2cucHVzaCh7XG4gICAgICBiZWZvcmUsXG4gICAgICBtdWx0aXBsaWVyLFxuICAgICAgc3VidHJhY3RlZCxcbiAgICAgIGFmdGVyOiB0aGlzLnJlbWFpbmluZyxcbiAgICB9KTtcblxuICAgIHRoaXMuYXVkaW8ucGxheSgnY2h1bmsnLCAwLjk2ICsgTWF0aC5taW4oMC4yOCwgdGhpcy5jaHVua0xvZy5sZW5ndGggKiAwLjA0KSk7XG4gICAgdGhpcy5tYXBTY2VuZS5wdWxzZUNodW5rTG9hZCgpO1xuXG4gICAgaWYgKHRoaXMucmVtYWluaW5nIDwgbWlzc2lvbi5kaXZpc29yKSB7XG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGFkdmFuY2UgdG8gU3RhZ2UgMiBcdTIwMTQgUmVtYWluZGVyIFJvdXRpbmchXG4gICAgICB0aGlzLnN0YWdlID0gJ3JlbWFpbmRlcic7XG4gICAgICB0aGlzLmhpbnRUZXh0ID0gbnVsbDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3RhZ2VfcmVhZHknKTtcbiAgICAgIHRoaXMudWkucmVuZGVyTWlzc2lvbkhlYWRlcihtaXNzaW9uLCB0aGlzLnN0YWdlKTtcbiAgICAgIHRoaXMudWkucmVuZGVyU3RhZ2UyKG1pc3Npb24sIHRoaXMucGFydGlhbFF1b3RpZW50LCB0aGlzLnJlbWFpbmluZywgbnVsbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudWkucmVuZGVyU3RhZ2UxKG1pc3Npb24sIHRoaXMucmVtYWluaW5nLCB0aGlzLnBhcnRpYWxRdW90aWVudCwgdGhpcy5jaHVua0xvZyk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB1bmRvQ2h1bmsoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGFnZSAhPT0gJ2NodW5rcycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBsYXN0ID0gdGhpcy5jaHVua0xvZy5wb3AoKTtcbiAgICBpZiAoIWxhc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMucmVtYWluaW5nID0gbGFzdC5iZWZvcmU7XG4gICAgdGhpcy5wYXJ0aWFsUXVvdGllbnQgLT0gbGFzdC5tdWx0aXBsaWVyO1xuICAgIHRoaXMuYXVkaW8ucGxheSgndW5kbycpO1xuXG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB0aGlzLnVpLnJlbmRlclN0YWdlMShtaXNzaW9uLCB0aGlzLnJlbWFpbmluZywgdGhpcy5wYXJ0aWFsUXVvdGllbnQsIHRoaXMuY2h1bmtMb2cpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0UmVtYWluZGVyQWN0aW9uKGFjdGlvbjogUmVtYWluZGVyUnVsZSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhZ2UgIT09ICdyZW1haW5kZXInKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcblxuICAgIGlmIChhY3Rpb24gPT09IG1pc3Npb24ucnVsZSkge1xuICAgICAgLy8gQ29ycmVjdCByb3V0aW5nIFx1MjAxNCBsYXVuY2ggdGhlIG1pbmlhdHVyZSBjb252b3khXG4gICAgICB0aGlzLnN0YWdlID0gJ2xhdW5jaGluZyc7XG4gICAgICB0aGlzLmhpbnRUZXh0ID0gbnVsbDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbGF1bmNoJyk7XG4gICAgICB0aGlzLnVpLnJlbmRlck1pc3Npb25IZWFkZXIobWlzc2lvbiwgdGhpcy5zdGFnZSk7XG4gICAgICB0aGlzLnVpLnJlbmRlckxhdW5jaGluZyhtaXNzaW9uLCB0aGlzLnBhcnRpYWxRdW90aWVudCwgdGhpcy5yZW1haW5pbmcpO1xuICAgICAgdGhpcy51aS5yZW5kZXJIdWQodGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSk7XG5cbiAgICAgIHRoaXMubWFwU2NlbmUubGF1bmNoQ29udm95KCgpID0+IHtcbiAgICAgICAgdGhpcy5vbkNvbnZveUFycml2ZWQoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIC8vIFdyb25nIHNsb3QgXHUyMDE0IGdlbnRsZSBudWRnZSArIGhlbHBmdWwgbWlzc2lvbi1zcGVjaWZpYyBoaW50XG4gICAgdGhpcy53cm9uZ0F0dGVtcHRzVGhpc01pc3Npb24gKz0gMTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dyb25nJyk7XG5cbiAgICBpZiAoYWN0aW9uID09PSAncm91bmRfdXAnIHx8IGFjdGlvbiA9PT0gJ2lnbm9yZScgfHwgYWN0aW9uID09PSAnZXhhY3RfcmVtYWluZGVyJykge1xuICAgICAgdGhpcy5oaW50VGV4dCA9IG1pc3Npb24uaGludHNbYWN0aW9uXTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oaW50VGV4dCA9ICdDaGVjayB0aGUgbWlzc2lvbiBzdG9yeSBjbG9zZWx5IHRvIHNlZSB3aGF0IHRoZSBsZWZ0b3ZlciBtZWFucyEnO1xuICAgIH1cblxuICAgIHRoaXMudWkucmVuZGVyU3RhZ2UyKG1pc3Npb24sIHRoaXMucGFydGlhbFF1b3RpZW50LCB0aGlzLnJlbWFpbmluZywgdGhpcy5oaW50VGV4dCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIG9uQ29udm95QXJyaXZlZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN0YWdlICE9PSAnbGF1bmNoaW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgbWlzc2lvbiA9IHRoaXMuZ2V0Q3VycmVudE1pc3Npb24oKTtcbiAgICB0aGlzLnN0YWdlID0gJ2NsZWFyZWQnO1xuXG4gICAgY29uc3Qgd2FzQ2xlYXJSb3V0ZSA9IHRoaXMuZm9nUHJvZ3Jlc3MgPCAxLjA7XG4gICAgY29uc3QgYmFzZVBvaW50cyA9IDIwMCArIG1pc3Npb24uaWQgKiAyNTtcbiAgICBjb25zdCBjbGVhclJvdXRlQm9udXMgPSB3YXNDbGVhclJvdXRlID8gTWF0aC5yb3VuZCgxNTAgKyAoMSAtIHRoaXMuZm9nUHJvZ3Jlc3MpICogMTAwKSA6IDA7XG4gICAgY29uc3QgZmlyc3RUcnlCb251cyA9IHRoaXMud3JvbmdBdHRlbXB0c1RoaXNNaXNzaW9uID09PSAwID8gMTAwIDogTWF0aC5tYXgoMjUsIDEwMCAtIHRoaXMud3JvbmdBdHRlbXB0c1RoaXNNaXNzaW9uICogMzUpO1xuICAgIGNvbnN0IHRvdGFsRWFybmVkID0gYmFzZVBvaW50cyArIGNsZWFyUm91dGVCb251cyArIGZpcnN0VHJ5Qm9udXM7XG5cbiAgICB0aGlzLnNjb3JlICs9IHRvdGFsRWFybmVkO1xuICAgIGlmICh3YXNDbGVhclJvdXRlKSB0aGlzLmNsZWFyUm91dGVzQ291bnQgKz0gMTtcbiAgICBpZiAodGhpcy53cm9uZ0F0dGVtcHRzVGhpc01pc3Npb24gPT09IDApIHRoaXMuZmlyc3RUcnlDb3VudCArPSAxO1xuXG4gICAgY29uc3QgYnJlYWtkb3duOiBNaXNzaW9uQm9udXNCcmVha2Rvd24gPSB7XG4gICAgICBiYXNlUG9pbnRzLFxuICAgICAgY2xlYXJSb3V0ZUJvbnVzLFxuICAgICAgZmlyc3RUcnlCb251cyxcbiAgICAgIHRvdGFsRWFybmVkLFxuICAgICAgd2FzQ2xlYXJSb3V0ZSxcbiAgICB9O1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdzdWNjZXNzJyk7XG4gICAgdGhpcy51aS5yZW5kZXJNaXNzaW9uSGVhZGVyKG1pc3Npb24sIHRoaXMuc3RhZ2UpO1xuICAgIHRoaXMudWkucmVuZGVyUGFzc0NsZWFyZWQoXG4gICAgICBtaXNzaW9uLFxuICAgICAgdGhpcy5wYXJ0aWFsUXVvdGllbnQsXG4gICAgICB0aGlzLnJlbWFpbmluZyxcbiAgICAgIGJyZWFrZG93bixcbiAgICAgIHRoaXMubWlzc2lvbkluZGV4ID49IE1JU1NJT05TLmxlbmd0aCAtIDFcbiAgICApO1xuICAgIHRoaXMudWkucmVuZGVySHVkKHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCkpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgbmV4dE1pc3Npb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zdGFnZSAhPT0gJ2NsZWFyZWQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuXG4gICAgaWYgKHRoaXMubWlzc2lvbkluZGV4ICsgMSA+PSBNSVNTSU9OUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMubWFwU2NlbmUuc2V0TGVkZ2VyT3BlbihmYWxzZSk7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKTtcbiAgICAgIHRoaXMudWkucmVuZGVyU2NyZWVuKCdnYW1lb3ZlcicpO1xuICAgICAgdGhpcy51aS5yZW5kZXJTdW1tYXJ5KHNuYXApO1xuICAgICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4ICsgMSk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIC8vIEFkdmFuY2UgTW91bnRhaW4gRm9nIHRpbWVyIG9ubHkgZHVyaW5nIGFjdGl2ZSBjYWxjdWxhdGlvbiBzdGFnZXNcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAodGhpcy5zdGFnZSA9PT0gJ2NodW5rcycgfHwgdGhpcy5zdGFnZSA9PT0gJ3JlbWFpbmRlcicpKSB7XG4gICAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5nZXRDdXJyZW50TWlzc2lvbigpO1xuXG4gICAgICAvLyBUcmlnZ2VyIEdlbnRsZSBNaXN0IG9uY2Ugd2hlbiBmb2cgZW50ZXJzIHRoZSBsYXN0IDI1JSAoNzUlKylcbiAgICAgIGlmICghdGhpcy5taXN0VHJpZ2dlcmVkVGhpc01pc3Npb24gJiYgdGhpcy5mb2dQcm9ncmVzcyA+PSAwLjc1KSB7XG4gICAgICAgIHRoaXMubWlzdFRyaWdnZXJlZFRoaXNNaXNzaW9uID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5taXN0UmVtYWluaW5nU2VjID0gMTAuMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdtaXN0Jyk7XG4gICAgICB9XG5cbiAgICAgIGxldCBmb2dSYXRlID0gMSAvIG1pc3Npb24uZm9nRHVyYXRpb25TZWM7XG4gICAgICBpZiAodGhpcy5taXN0UmVtYWluaW5nU2VjID4gMCkge1xuICAgICAgICB0aGlzLm1pc3RSZW1haW5pbmdTZWMgPSBNYXRoLm1heCgwLCB0aGlzLm1pc3RSZW1haW5pbmdTZWMgLSBkdCk7XG4gICAgICAgIGZvZ1JhdGUgKj0gMC4zODsgLy8gR2VudGxlIE1pc3Qgc2xvd2Rvd24gZ2l2ZXMgYnJlYXRoaW5nIHJvb21cbiAgICAgIH1cblxuICAgICAgdGhpcy5mb2dQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuZm9nUHJvZ3Jlc3MgKyBmb2dSYXRlICogZHQpO1xuICAgICAgdGhpcy5tYXBTY2VuZS5zZXRGb2dTdGF0ZSh0aGlzLmZvZ1Byb2dyZXNzLCB0aGlzLm1pc3RSZW1haW5pbmdTZWMgPiAwKTtcbiAgICAgIHRoaXMudWkucmVuZGVySHVkKHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCkpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9naWNMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oKG5vdyAtIHRoaXMubGFzdFRpY2tNcykgLyAxMDAwLCAwLjEpO1xuICAgICAgdGhpcy5sYXN0VGlja01zID0gbm93O1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nU2VjID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZ1NlYyA+IDApIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nU2VjKTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgdGhpcy5tYXBTY2VuZS5hZHZhbmNlU2ltKGR0KTtcbiAgICAgIHJlbWFpbmluZ1NlYyAtPSBkdDtcbiAgICB9XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy5tYXBTY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0VGlja01zID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgdGhpcy5tYXBTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmdldEN1cnJlbnRNaXNzaW9uKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIHRvdGFsTWlzc2lvbnM6IE1JU1NJT05TLmxlbmd0aCxcbiAgICAgIHBhc3NOYW1lOiBtaXNzaW9uLnBhc3NOYW1lLFxuICAgICAgc3RhZ2U6IHRoaXMuc3RhZ2UsXG4gICAgICBkaXZpZGVuZDogbWlzc2lvbi5kaXZpZGVuZCxcbiAgICAgIGRpdmlzb3I6IG1pc3Npb24uZGl2aXNvcixcbiAgICAgIHJlbWFpbmluZzogdGhpcy5yZW1haW5pbmcsXG4gICAgICBwYXJ0aWFsUXVvdGllbnQ6IHRoaXMucGFydGlhbFF1b3RpZW50LFxuICAgICAgZm9nUHJvZ3Jlc3M6IE51bWJlcih0aGlzLmZvZ1Byb2dyZXNzLnRvRml4ZWQoMykpLFxuICAgICAgbWlzdEFjdGl2ZTogdGhpcy5taXN0UmVtYWluaW5nU2VjID4gMCxcbiAgICAgIG1pc3RSZW1haW5pbmdTZWM6IE51bWJlcih0aGlzLm1pc3RSZW1haW5pbmdTZWMudG9GaXhlZCgyKSksXG4gICAgICBjbGVhclJvdXRlc0NvdW50OiB0aGlzLmNsZWFyUm91dGVzQ291bnQsXG4gICAgICBmaXJzdFRyeUNvdW50OiB0aGlzLmZpcnN0VHJ5Q291bnQsXG4gICAgICB3cm9uZ0F0dGVtcHRzVGhpc01pc3Npb246IHRoaXMud3JvbmdBdHRlbXB0c1RoaXNNaXNzaW9uLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IHRoaXMubWFwU2NlbmUubGVhZFBvc2l0aW9uLngsXG4gICAgICAgIHk6IHRoaXMubWFwU2NlbmUubGVhZFBvc2l0aW9uLnksXG4gICAgICAgIGNvbnZveVByb2dyZXNzOiBOdW1iZXIodGhpcy5tYXBTY2VuZS5nZXRDb252b3lQcm9ncmVzcygpLnRvRml4ZWQoMykpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4gdGhpcy5zaW0oc2Vjb25kcyksXG4gICAgICBwYXVzZTogKCkgPT4gdGhpcy5wYXVzZSgpLFxuICAgICAgcmVzdW1lOiAoKSA9PiB0aGlzLnJlc3VtZSgpLFxuICAgICAgc2VsZWN0Q2h1bms6IChtdWx0OiBudW1iZXIpID0+IHRoaXMuc2VsZWN0Q2h1bmsobXVsdCksXG4gICAgICB1bmRvQ2h1bms6ICgpID0+IHRoaXMudW5kb0NodW5rKCksXG4gICAgICBzZWxlY3RSZW1haW5kZXJBY3Rpb246IChhY3Rpb246IFJlbWFpbmRlclJ1bGUpID0+IHRoaXMuc2VsZWN0UmVtYWluZGVyQWN0aW9uKGFjdGlvbiksXG4gICAgICBuZXh0TWlzc2lvbjogKCkgPT4gdGhpcy5uZXh0TWlzc2lvbigpLFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgICB0aGlzLnBoYXNlckdhbWUuZGVzdHJveSh0cnVlKTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgZm9udCBsb2FkaW5nIGZhaWxzXG4gICAgfVxuICB9XG4gIG5ldyBTdW1taXRUcmFuc3BvcnRHYW1lKCk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnY2xpY2snXG4gIHwgJ2NodW5rJ1xuICB8ICd1bmRvJ1xuICB8ICdzdGFnZV9yZWFkeSdcbiAgfCAnd3JvbmcnXG4gIHwgJ2xhdW5jaCdcbiAgfCAnc3VjY2VzcydcbiAgfCAnbWlzdCc7XG5cbmV4cG9ydCBjbGFzcyBFeHBlZGl0aW9uQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3N1bW1pdF90cmFuc3BvcnRfbGVkZ2VyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FscGluZV90aGVtZS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vY2xpY2sud2F2JyxcbiAgICAgIGNodW5rOiAnYXNzZXRzL2F1ZGlvL2NodW5rLndhdicsXG4gICAgICB1bmRvOiAnYXNzZXRzL2F1ZGlvL3VuZG8ud2F2JyxcbiAgICAgIHN0YWdlX3JlYWR5OiAnYXNzZXRzL2F1ZGlvL3N0YWdlX3JlYWR5LndhdicsXG4gICAgICB3cm9uZzogJ2Fzc2V0cy9hdWRpby93cm9uZy53YXYnLFxuICAgICAgbGF1bmNoOiAnYXNzZXRzL2F1ZGlvL2xhdW5jaC53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zdWNjZXNzLndhdicsXG4gICAgICBtaXN0OiAnYXNzZXRzL2F1ZGlvL21pc3Qud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmIHRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogMjUwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTWlzc2lvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25bXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHBhc3NOYW1lOiAnUGluZWNyZXN0IFN3aXRjaGJhY2snLFxuICAgIGRpdmlkZW5kOiAxNDYsXG4gICAgZGl2aXNvcjogNixcbiAgICB2ZWhpY2xlOiAnYnVzJyxcbiAgICBpdGVtTGFiZWw6ICdoaWtlcnMnLFxuICAgIGdyb3VwU2luZ3VsYXI6ICdidXMnLFxuICAgIGdyb3VwUGx1cmFsOiAnYnVzZXMnLFxuICAgIHN0b3J5OiAnMTQ2IGhpa2VycyBhcmUgcmVhZHkgZm9yIFBpbmVjcmVzdCBQYXNzLiBFYWNoIGFscGluZSBidXMgaG9sZHMgNiBoaWtlcnMuIEV2ZXJ5b25lIG11c3QgcmlkZSEnLFxuICAgIHJ1bGU6ICdyb3VuZF91cCcsXG4gICAgZm9nRHVyYXRpb25TZWM6IDY1LFxuICAgIGhpbnRzOiB7XG4gICAgICByb3VuZF91cDogJ0NvcnJlY3QhIEFkZGluZyAxIGV4dHJhIGJ1cyBtYWtlcyBzdXJlIHRoZSByZW1haW5pbmcgMiBoaWtlcnMgYXJlIG5vdCBsZWZ0IGJlaGluZC4nLFxuICAgICAgaWdub3JlOiAnV2FpdCBcdTIwMTQgaWYgd2UgbGVhdmUgdGhlIGxlZnRvdmVyIDIgaGlrZXJzIGJlaGluZCwgdGhleSB3aWxsIG1pc3MgdGhlIGV4cGVkaXRpb24hIEV2ZXJ5b25lIG11c3QgcmlkZS4nLFxuICAgICAgZXhhY3RfcmVtYWluZGVyOiAnV2UgbmVlZCB0byBrbm93IGhvdyBtYW55IHRvdGFsIGJ1c2VzIHRvIHNlbmQgc28gZXZlcnkgaGlrZXIgaGFzIGEgc2VhdCwgbm90IGp1c3QgaG93IG1hbnkgYXJlIGxlZnQgb3Zlci4nLFxuICAgIH0sXG4gICAgbGF1bmNoU3VtbWFyeTogKHEsIHIpID0+IGAke3F9IGZ1bGwgYnVzZXMgKyAxIGV4dHJhIGJ1cyBmb3IgdGhlICR7cn0gaGlrZXJzID0gJHtxICsgMX0gYnVzZXMgaGVhZGluZyB1cCBQaW5lY3Jlc3QhYCxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHBhc3NOYW1lOiAnQ2VkYXIgUmlkZ2UgU3VwcGx5IERyb3AnLFxuICAgIGRpdmlkZW5kOiAxODUsXG4gICAgZGl2aXNvcjogNyxcbiAgICB2ZWhpY2xlOiAnc3VwcGx5X2NyYXRlJyxcbiAgICBpdGVtTGFiZWw6ICdsYW50ZXJucycsXG4gICAgZ3JvdXBTaW5ndWxhcjogJ2NyYXRlJyxcbiAgICBncm91cFBsdXJhbDogJ2NyYXRlcycsXG4gICAgc3Rvcnk6ICcxODUgY2FtcCBsYW50ZXJucyBhcnJpdmVkIGF0IGJhc2UgY2FtcC4gT25seSBmdWxsIGNyYXRlcyBvZiA3IGxhbnRlcm5zIGNhbiBiZSBzZWFsZWQgYW5kIHNoaXBwZWQuIFBhcnRpYWwgY3JhdGVzIHN0YXkgYmVoaW5kLicsXG4gICAgcnVsZTogJ2lnbm9yZScsXG4gICAgZm9nRHVyYXRpb25TZWM6IDY1LFxuICAgIGhpbnRzOiB7XG4gICAgICByb3VuZF91cDogJ0NhcmVmdWwhIFBhcnRpYWwgY3JhdGVzIGNhbm5vdCBiZSBzZWFsZWQgb3Igc2hpcHBlZCwgc28gd2UgY2Fubm90IGNvdW50IGFuIGV4dHJhIGNyYXRlLicsXG4gICAgICBpZ25vcmU6ICdTcG90IG9uISBPbmx5IGZ1bGwgY3JhdGVzIG9mIDcgY2FuIHNoaXAsIHNvIHRoZSAzIGV4dHJhIGxhbnRlcm5zIHN0YXkgYXQgYmFzZSBjYW1wLicsXG4gICAgICBleGFjdF9yZW1haW5kZXI6ICdUaGUgcmlkZ2UgbGlmdCBuZWVkcyB0aGUgY291bnQgb2YgZnVsbCBzZWFsZWQgY3JhdGVzIHJlYWR5IHRvIHNoaXAsIG5vdCB0aGUgbGVmdG92ZXIgbGFudGVybnMuJyxcbiAgICB9LFxuICAgIGxhdW5jaFN1bW1hcnk6IChxLCByKSA9PiBgJHtxfSBmdWxsIHN1cHBseSBjcmF0ZXMgc2VhbGVkIGFuZCBkaXNwYXRjaGVkICgke3J9IGV4dHJhIGxhbnRlcm5zIHNhZmVseSBzdG9yZWQpLmAsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBwYXNzTmFtZTogJ0dsYWNpZXIgR29uZG9sYSBMaW5lJyxcbiAgICBkaXZpZGVuZDogMTk0LFxuICAgIGRpdmlzb3I6IDUsXG4gICAgdmVoaWNsZTogJ2NhYmxlX2NhcicsXG4gICAgaXRlbUxhYmVsOiAnc25hY2sgcGFja3MnLFxuICAgIGdyb3VwU2luZ3VsYXI6ICdnb25kb2xhJyxcbiAgICBncm91cFBsdXJhbDogJ2dvbmRvbGFzJyxcbiAgICBzdG9yeTogJzE5NCB0cmFpbCBzbmFjayBwYWNrcyBhcmUgZGl2aWRlZCBlcXVhbGx5IGFtb25nIDUgZ29uZG9sYSBjYWJpbnMuIFJlcG9ydCBleGFjdGx5IGhvdyBtYW55IGxlZnRvdmVyIHBhY2tzIHJlbWFpbiBmb3IgdGhlIGRpc3BhdGNoIGJvb3RoLicsXG4gICAgcnVsZTogJ2V4YWN0X3JlbWFpbmRlcicsXG4gICAgZm9nRHVyYXRpb25TZWM6IDY1LFxuICAgIGhpbnRzOiB7XG4gICAgICByb3VuZF91cDogJ1JlYWQgdGhlIGJyaWVmaW5nIGNsb3NlbHkhIFdlIGFyZSBub3QgYWRkaW5nIGFub3RoZXIgZ29uZG9sYVx1MjAxNHdlIG5lZWQgdG8gcmVwb3J0IHRoZSBsZWZ0b3ZlciBzbmFjayBwYWNrcy4nLFxuICAgICAgaWdub3JlOiAnRG8gbm90IGRyb3AgdGhlIGxlZnRvdmVyIHBhY2tzISBUaGUgZGlzcGF0Y2ggYm9vdGggc3BlY2lmaWNhbGx5IG5lZWRzIHRoZSBleGFjdCByZW1haW5kZXIuJyxcbiAgICAgIGV4YWN0X3JlbWFpbmRlcjogJ05pY2UgcmVhZGluZyEgQWZ0ZXIgc2hhcmluZyBlcXVhbGx5IGFjcm9zcyA1IGdvbmRvbGFzLCBleGFjdGx5IDQgc25hY2sgcGFja3MgcmVtYWluLicsXG4gICAgfSxcbiAgICBsYXVuY2hTdW1tYXJ5OiAocSwgcikgPT4gYDM4IHBhY2tzIHBlciBnb25kb2xhIGxvYWRlZCwgYW5kICR7cn0gbGVmdG92ZXIgc25hY2sgcGFja3MgcmVwb3J0ZWQgdG8gZGlzcGF0Y2ghYCxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHBhc3NOYW1lOiAnVGltYmVybGluZSBCYXNlY2FtcCcsXG4gICAgZGl2aWRlbmQ6IDIzNSxcbiAgICBkaXZpc29yOiA4LFxuICAgIHZlaGljbGU6ICd0ZW50JyxcbiAgICBpdGVtTGFiZWw6ICdjYW1wZXJzJyxcbiAgICBncm91cFNpbmd1bGFyOiAndGVudCcsXG4gICAgZ3JvdXBQbHVyYWw6ICd0ZW50cycsXG4gICAgc3Rvcnk6ICcyMzUgbW91bnRhaW4gY2FtcGVycyBhcmUgc3RheWluZyBvdmVybmlnaHQgYXQgVGltYmVybGluZS4gRWFjaCBkb21lIHRlbnQgc2xlZXBzIDggY2FtcGVycy4gTm9ib2R5IGNhbiBzbGVlcCBvdXRzaWRlIScsXG4gICAgcnVsZTogJ3JvdW5kX3VwJyxcbiAgICBmb2dEdXJhdGlvblNlYzogNjgsXG4gICAgaGludHM6IHtcbiAgICAgIHJvdW5kX3VwOiAnR3JlYXQgY2FsbCEgUGl0Y2hpbmcgMSBleHRyYSB0ZW50IGdpdmVzIHRoZSBmaW5hbCAzIGNhbXBlcnMgYSB3YXJtIHBsYWNlIHRvIHNsZWVwLicsXG4gICAgICBpZ25vcmU6ICdIb2xkIG9uISBEcm9wcGluZyB0aGUgcmVtYWluZGVyIHdvdWxkIGxlYXZlIDMgY2FtcGVycyBvdXRzaWRlIGluIHRoZSBjb2xkIG1vdW50YWluIGFpci4nLFxuICAgICAgZXhhY3RfcmVtYWluZGVyOiAnQmFzZWNhbXAgbmVlZHMgdGhlIHRvdGFsIG51bWJlciBvZiB0ZW50cyB0byBwaXRjaCBmb3IgYWxsIDIzNSBjYW1wZXJzLCBub3QganVzdCB0aGUgbGVmdG92ZXIgY291bnQuJyxcbiAgICB9LFxuICAgIGxhdW5jaFN1bW1hcnk6IChxLCByKSA9PiBgJHtxfSBmdWxsIHRlbnRzICsgMSBleHRyYSB0ZW50IGZvciAke3J9IGNhbXBlcnMgPSAke3EgKyAxfSBkb21lIHRlbnRzIHBpdGNoZWQhYCxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHBhc3NOYW1lOiAnRWFnbGUgVGFybiBDcm9zc2luZycsXG4gICAgZGl2aWRlbmQ6IDIxNixcbiAgICBkaXZpc29yOiA2LFxuICAgIHZlaGljbGU6ICdjYWJsZV9jYXInLFxuICAgIGl0ZW1MYWJlbDogJ2hpa2VycycsXG4gICAgZ3JvdXBTaW5ndWxhcjogJ2dvbmRvbGEnLFxuICAgIGdyb3VwUGx1cmFsOiAnZ29uZG9sYXMnLFxuICAgIHN0b3J5OiAnMjE2IGhpa2VycyBhcmUgY3Jvc3NpbmcgRWFnbGUgVGFybiBpbiBjYWJsZSBjYXJzIHRoYXQgaG9sZCA2IGhpa2VycyBlYWNoLiBDaGVjayBpZiBldmVyeSBnb25kb2xhIGZpbGxzIGV2ZW5seSEnLFxuICAgIHJ1bGU6ICdleGFjdF96ZXJvJyxcbiAgICBmb2dEdXJhdGlvblNlYzogNjIsXG4gICAgaGludHM6IHtcbiAgICAgIHJvdW5kX3VwOiAnTm8gcmVtYWluZGVyIGxlZnRcdTIwMTRldmVyeSBnb25kb2xhIGlzIGNvbXBsZXRlbHkgZnVsbCEnLFxuICAgICAgaWdub3JlOiAnTm8gcmVtYWluZGVyIGxlZnRcdTIwMTRldmVyeSBnb25kb2xhIGlzIGNvbXBsZXRlbHkgZnVsbCEnLFxuICAgICAgZXhhY3RfcmVtYWluZGVyOiAnTm8gcmVtYWluZGVyIGxlZnRcdTIwMTRldmVyeSBnb25kb2xhIGlzIGNvbXBsZXRlbHkgZnVsbCEnLFxuICAgIH0sXG4gICAgbGF1bmNoU3VtbWFyeTogKHEpID0+IGBFeGFjdCBtYXRjaCEgQWxsICR7cX0gZ29uZG9sYXMgZmlsbGVkIGNsZWFubHkgd2l0aCAwIGhpa2VycyBsZWZ0IG92ZXIhYCxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHBhc3NOYW1lOiAnR3Jhbml0ZSBIYWlycGluIFJ1bicsXG4gICAgZGl2aWRlbmQ6IDI2OSxcbiAgICBkaXZpc29yOiA4LFxuICAgIHZlaGljbGU6ICdzdXBwbHlfY3JhdGUnLFxuICAgIGl0ZW1MYWJlbDogJ2NsaW1iaW5nIHJvcGVzJyxcbiAgICBncm91cFNpbmd1bGFyOiAnY3JhdGUnLFxuICAgIGdyb3VwUGx1cmFsOiAnY3JhdGVzJyxcbiAgICBzdG9yeTogJzI2OSBjbGltYmluZyByb3BlcyBhcmUgcGFja2VkIGludG8gZnVsbCBjcmF0ZXMgb2YgOC4gSW5jb21wbGV0ZSBjcmF0ZXMgY2Fubm90IGJlIGxvYWRlZCBvbnRvIHRoZSByaWRnZSBjb252b3kuJyxcbiAgICBydWxlOiAnaWdub3JlJyxcbiAgICBmb2dEdXJhdGlvblNlYzogNzAsXG4gICAgaGludHM6IHtcbiAgICAgIHJvdW5kX3VwOiAnUmVtZW1iZXI6IGluY29tcGxldGUgY3JhdGVzIGNhbm5vdCBiZSBsb2FkZWQsIHNvIHRoZSBsZWZ0b3ZlciA1IHJvcGVzIGNhbm5vdCBtYWtlIGFub3RoZXIgY3JhdGUuJyxcbiAgICAgIGlnbm9yZTogJ1JpZ2h0IG9uIHRhcmdldCEgMzMgZnVsbCBjcmF0ZXMgZ28gdXAgdGhlIHBhc3Mgd2hpbGUgdGhlIDUgZXh0cmEgcm9wZXMgd2FpdCBpbiBzdG9yYWdlLicsXG4gICAgICBleGFjdF9yZW1haW5kZXI6ICdXZSBuZWVkIHRoZSBudW1iZXIgb2YgZnVsbCBjcmF0ZXMgdG8gbG9hZCBvbnRvIHRoZSBjb252b3ksIG5vdCB0aGUgbGVmdG92ZXIgcm9wZXMuJyxcbiAgICB9LFxuICAgIGxhdW5jaFN1bW1hcnk6IChxLCByKSA9PiBgJHtxfSBmdWxsIHJvcGUgY3JhdGVzIGRpc3BhdGNoZWQgdXAgR3Jhbml0ZSBIYWlycGluICgke3J9IHNwYXJlIHJvcGVzIGhlbGQgYmFjaykuYCxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIHBhc3NOYW1lOiAnQ2xvdWRicmVhayBTdW1taXQnLFxuICAgIGRpdmlkZW5kOiAzMTcsXG4gICAgZGl2aXNvcjogNyxcbiAgICB2ZWhpY2xlOiAnYnVzJyxcbiAgICBpdGVtTGFiZWw6ICdmaXJzdC1haWQga2l0cycsXG4gICAgZ3JvdXBTaW5ndWxhcjogJ3N0YXRpb24nLFxuICAgIGdyb3VwUGx1cmFsOiAnc3RhdGlvbnMnLFxuICAgIHN0b3J5OiAnMzE3IGZpcnN0LWFpZCBraXRzIGFyZSBzaGFyZWQgZXF1YWxseSBhY3Jvc3MgNyBtb3VudGFpbiByYW5nZXIgc3RhdGlvbnMuIFJlcG9ydCB0aGUgZXhhY3QgbnVtYmVyIG9mIGxlZnRvdmVyIGtpdHMuJyxcbiAgICBydWxlOiAnZXhhY3RfcmVtYWluZGVyJyxcbiAgICBmb2dEdXJhdGlvblNlYzogNzIsXG4gICAgaGludHM6IHtcbiAgICAgIHJvdW5kX3VwOiAnV2UgYWxyZWFkeSBoYXZlIDcgcmFuZ2VyIHN0YXRpb25zXHUyMDE0Y2hlY2sgd2hhdCB0aGUgYnJpZWZpbmcgYXNrcyB1cyB0byByZXBvcnQuJyxcbiAgICAgIGlnbm9yZTogJ0xvb2sgYWdhaW4hIFRoZSBicmllZmluZyBhc2tzIGZvciB0aGUgZXhhY3QgbnVtYmVyIG9mIGxlZnRvdmVyIGtpdHMsIHNvIGRvIG5vdCBpZ25vcmUgdGhlIHJlbWFpbmRlci4nLFxuICAgICAgZXhhY3RfcmVtYWluZGVyOiAnRXhhY3QhIEVhY2ggb2YgdGhlIDcgc3RhdGlvbnMgZ2V0cyA0NSBraXRzLCBsZWF2aW5nIGV4YWN0bHkgMiBraXRzIHRvIHJlcG9ydC4nLFxuICAgIH0sXG4gICAgbGF1bmNoU3VtbWFyeTogKHEsIHIpID0+IGAke3F9IGtpdHMgZGVsaXZlcmVkIHRvIGVhY2ggc3RhdGlvbiwgYW5kICR7cn0gbGVmdG92ZXIga2l0cyBsb2dnZWQgaW4gdGhlIGxlZGdlciFgLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgcGFzc05hbWU6ICdBdXJvcmEgUGVhayBGaW5hbGUnLFxuICAgIGRpdmlkZW5kOiAzNDksXG4gICAgZGl2aXNvcjogOSxcbiAgICB2ZWhpY2xlOiAnYnVzJyxcbiAgICBpdGVtTGFiZWw6ICdleHBsb3JlcnMnLFxuICAgIGdyb3VwU2luZ3VsYXI6ICdidXMnLFxuICAgIGdyb3VwUGx1cmFsOiAnYnVzZXMnLFxuICAgIHN0b3J5OiAnMzQ5IHN1bW1pdCBleHBsb3JlcnMgbmVlZCB0cmFuc3BvcnQgZG93biBmcm9tIEF1cm9yYSBQZWFrISBFYWNoIGFscGluZSBidXMgZml0cyA5IGV4cGxvcmVycy4gRXZlcnkgZXhwbG9yZXIgbXVzdCBib2FyZCEnLFxuICAgIHJ1bGU6ICdyb3VuZF91cCcsXG4gICAgZm9nRHVyYXRpb25TZWM6IDc1LFxuICAgIGhpbnRzOiB7XG4gICAgICByb3VuZF91cDogJ0JyaWxsaWFudCBsb2dpc3RpY3MhIEFkZGluZyAxIGV4dHJhIGJ1cyBlbnN1cmVzIGFsbCA3IHJlbWFpbmluZyBleHBsb3JlcnMgZ2V0IGEgcmlkZSBob21lLicsXG4gICAgICBpZ25vcmU6ICdPaCBub1x1MjAxNGlnbm9yaW5nIHRoZSByZW1haW5kZXIgd291bGQgbGVhdmUgNyBleHBsb3JlcnMgc3RyYW5kZWQgb24gQXVyb3JhIFBlYWshJyxcbiAgICAgIGV4YWN0X3JlbWFpbmRlcjogJ1dlIG5lZWQgdGhlIHRvdGFsIG51bWJlciBvZiBidXNlcyByZXF1aXJlZCB0byBjYXJyeSBldmVyeSBleHBsb3JlciBkb3duIHNhZmVseS4nLFxuICAgIH0sXG4gICAgbGF1bmNoU3VtbWFyeTogKHEsIHIpID0+IGAke3F9IGZ1bGwgYnVzZXMgKyAxIGV4dHJhIGJ1cyBmb3IgJHtyfSBleHBsb3JlcnMgPSAke3EgKyAxfSBidXNlcyBjb21wbGV0aW5nIEF1cm9yYSBQZWFrIWAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRlJJRU5ETFlfTVVMVElQTElFUlMgPSBbMjAsIDEwLCA1LCAyLCAxXSBhcyBjb25zdDtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IFZlaGljbGVUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ29udm95VW5pdCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBsYWc6IG51bWJlcjtcbiAgd29iYmxlUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIENsb3VkUHVmZiB7XG4gIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBiYXNlWDogbnVtYmVyO1xuICB5RnJhYzogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBhcnRpY2xlRG90IHtcbiAgY2lyY2xlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuLy8gTm9ybWFsaXplZCBzd2l0Y2hiYWNrIHdheXBvaW50cyB3aXRoaW4gdGhlIHZpc2libGUgbWFwIHZpZXdwb3J0ICgwLi4xKVxuLy8gRGVzaWduZWQgc28gYm90dG9tIGlzIEJhc2UgQ2FtcCBhbmQgdG9wIGlzIFN1bW1pdCBPdXRwb3N0IG5lYXIgdGhlIHR1cnF1b2lzZSB0YXJuL3JpZGdlc1xuY29uc3QgUEFTU19ST1VURVM6IEFycmF5PEFycmF5PFtudW1iZXIsIG51bWJlcl0+PiA9IFtcbiAgLy8gUGFzcyAxOiBDbGFzc2ljIDMtaGFpcnBpbiBzd2l0Y2hiYWNrXG4gIFtbMC4yMiwgMC43OV0sIFswLjc2LCAwLjcyXSwgWzAuMjQsIDAuNThdLCBbMC43NiwgMC40NF0sIFswLjMwLCAwLjMxXSwgWzAuNTgsIDAuMTddXSxcbiAgLy8gUGFzcyAyOiBXaWRlIHJpZGdlIGNsaW1iXG4gIFtbMC4yNiwgMC43OV0sIFswLjc4LCAwLjY5XSwgWzAuMjAsIDAuNTRdLCBbMC43MiwgMC4zOF0sIFswLjQyLCAwLjE5XV0sXG4gIC8vIFBhc3MgMzogQWVyaWFsIGdvbmRvbGEgc3RyYWlnaHQtaXNoIHN3ZWVwXG4gIFtbMC4yMiwgMC43N10sIFswLjQ0LCAwLjU4XSwgWzAuNjgsIDAuMzZdLCBbMC41NCwgMC4xN11dLFxuICAvLyBQYXNzIDQ6IFRpZ2h0IHRpbWJlcmxpbmUgemlnLXphZ1xuICBbWzAuNzIsIDAuNzldLCBbMC4yMiwgMC43MF0sIFswLjc2LCAwLjU2XSwgWzAuMjIsIDAuNDJdLCBbMC43MCwgMC4yOV0sIFswLjQ4LCAwLjE3XV0sXG4gIC8vIFBhc3MgNTogVGFybiBjcm9zc2luZyBnb25kb2xhXG4gIFtbMC4yNCwgMC43OF0sIFswLjUyLCAwLjU4XSwgWzAuNzQsIDAuMzddLCBbMC41NiwgMC4xOF1dLFxuICAvLyBQYXNzIDY6IEdyYW5pdGUgZG91YmxlLVNcbiAgW1swLjIyLCAwLjc5XSwgWzAuNzQsIDAuNzNdLCBbMC4yOCwgMC42MF0sIFswLjc4LCAwLjQ3XSwgWzAuMjQsIDAuMzNdLCBbMC42MiwgMC4xOF1dLFxuICAvLyBQYXNzIDc6IENsb3VkYnJlYWsgYXNjZW50XG4gIFtbMC43NiwgMC43OV0sIFswLjI0LCAwLjY4XSwgWzAuNzQsIDAuNTNdLCBbMC4yNiwgMC4zN10sIFswLjU4LCAwLjE3XV0sXG4gIC8vIFBhc3MgODogQXVyb3JhIFBlYWsgZ3JhbmQgc3dpdGNoYmFja1xuICBbWzAuMjIsIDAuNzldLCBbMC43OCwgMC43Ml0sIFswLjIwLCAwLjYwXSwgWzAuNzgsIDAuNDhdLCBbMC4yMiwgMC4zNl0sIFswLjcyLCAwLjI1XSwgWzAuNTIsIDAuMTZdXSxcbl07XG5cbmV4cG9ydCBjbGFzcyBNYXBTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm91dGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmb2dHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdXRwb3N0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJhc2VUZW50QSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYXNlVGVudEIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmFzZUNyYXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgY3VydmU6IFBoYXNlci5DdXJ2ZXMuU3BsaW5lIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29udm95VW5pdHM6IENvbnZveVVuaXRbXSA9IFtdO1xuICBwcml2YXRlIGNsb3VkczogQ2xvdWRQdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlRG90W10gPSBbXTtcblxuICBwcml2YXRlIGN1cnJlbnRQYXNzSW5kZXggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRWZWhpY2xlOiBWZWhpY2xlVHlwZSA9ICdidXMnO1xuICBwcml2YXRlIGxlZGdlck9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBmb2dQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgbWlzdEFjdGl2ZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgaXNMYXVuY2hpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXVuY2hQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgbGF1bmNoRHVyYXRpb25TZWMgPSAyLjY7XG4gIHByaXZhdGUgb25MYXVuY2hDb21wbGV0ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYW1iaWVudFByb2dyZXNzID0gMC4xMjtcbiAgcHJpdmF0ZSBwdWxzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZUVtaXRBY2N1bSA9IDA7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgbGVhZFBvc2l0aW9uID0geyB4OiAwLCB5OiAwIH07XG5cbiAgcHJpdmF0ZSBvblJlYWR5Q2FsbGJhY2s6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFwU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldE9uUmVhZHkoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IGNiO1xuICAgIGlmICh0aGlzLnNjZW5lICYmIHRoaXMuc2NlbmUuaXNBY3RpdmUoKSAmJiB0aGlzLmJnKSB7XG4gICAgICBjYigpO1xuICAgIH1cbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbHBpbmVfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9hbHBpbmVfbWFwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnVzJywgJ2Fzc2V0cy9zcHJpdGVzL2J1cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhYmxlX2NhcicsICdhc3NldHMvc3ByaXRlcy9jYWJsZV9jYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0ZW50JywgJ2Fzc2V0cy9zcHJpdGVzL3RlbnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdXBwbHlfY3JhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvc3VwcGx5X2NyYXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3V0cG9zdCcsICdhc3NldHMvc3ByaXRlcy9vdXRwb3N0LnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuY29udm95VW5pdHMgPSBbXTtcbiAgICB0aGlzLmNsb3VkcyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5pc0xhdW5jaGluZyA9IGZhbHNlO1xuICAgIHRoaXMubGF1bmNoUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMub25MYXVuY2hDb21wbGV0ZSA9IG51bGw7XG4gICAgdGhpcy5mb2dQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5taXN0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5wdWxzZVRpbWVyID0gMDtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZVxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYWxwaW5lX21hcCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTd2l0Y2hiYWNrIHJvYWQgJiBjYWJsZXdheSBncmFwaGljc1xuICAgIHRoaXMucm91dGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBDYW1wICYgT3V0cG9zdCBwcm9wc1xuICAgIHRoaXMuYmFzZVRlbnRBID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RlbnQnKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmJhc2VUZW50QiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0ZW50Jykuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5iYXNlQ3JhdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3VwcGx5X2NyYXRlJykuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5vdXRwb3N0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ291dHBvc3QnKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIENyZWF0ZSBkcmlmdGluZyBjbG91ZHMvZm9nIGJhbmtzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICBjb25zdCByeCA9IDkwICsgKGkgJSA0KSAqIDQ1O1xuICAgICAgY29uc3QgcnkgPSAzOCArIChpICUgMykgKiAxODtcbiAgICAgIGNvbnN0IGVsbCA9IHRoaXMuYWRkXG4gICAgICAgIC5lbGxpcHNlKDAsIDAsIHJ4ICogMiwgcnkgKiAyLCAweGYyZjdmOCwgMC4xNilcbiAgICAgICAgLnNldERlcHRoKDE1KTtcbiAgICAgIHRoaXMuY2xvdWRzLnB1c2goe1xuICAgICAgICBnOiBlbGwsXG4gICAgICAgIGJhc2VYOiAoaSAqIDAuMTMpICUgMS4yIC0gMC4xLFxuICAgICAgICB5RnJhYzogMC4xMCArIChpICogMC4wODUpICUgMC44MCxcbiAgICAgICAgc3BlZWQ6IDAuMDEyICsgKGkgJSAzKSAqIDAuMDA2LFxuICAgICAgICBiYXNlQWxwaGE6IDAuMTAgKyAoaSAlIDMpICogMC4wNCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEZvZyBvdmVybGF5IGdyYXBoaWNzIChhYm92ZSBjbG91ZHMpXG4gICAgdGhpcy5mb2dHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuXG4gICAgLy8gU3Bhd24gaW5pdGlhbCBhbWJpZW50IGNvbnZveSBmb3IgdGhlIGxpdmUgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5yZWJ1aWxkQ29udm95KCdidXMnKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKCk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMub25SZWFkeUNhbGxiYWNrKSB7XG4gICAgICB0aGlzLm9uUmVhZHlDYWxsYmFjaygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMZWRnZXJPcGVuKG9wZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZWRnZXJPcGVuID09PSBvcGVuKSByZXR1cm47XG4gICAgdGhpcy5sZWRnZXJPcGVuID0gb3BlbjtcbiAgICBpZiAodGhpcy5iZykge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmVQYXNzKHBhc3NJbmRleDogbnVtYmVyLCB2ZWhpY2xlOiBWZWhpY2xlVHlwZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFBhc3NJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFBBU1NfUk9VVEVTLmxlbmd0aCAtIDEsIHBhc3NJbmRleCkpO1xuICAgIHRoaXMuY3VycmVudFZlaGljbGUgPSB2ZWhpY2xlO1xuICAgIHRoaXMuaXNMYXVuY2hpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmxhdW5jaFByb2dyZXNzID0gMDtcbiAgICB0aGlzLm9uTGF1bmNoQ29tcGxldGUgPSBudWxsO1xuICAgIHRoaXMuZm9nUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMubWlzdEFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMuYmcpIHtcbiAgICAgIHRoaXMucmVidWlsZENvbnZveSh2ZWhpY2xlKTtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0Rm9nU3RhdGUocHJvZ3Jlc3M6IG51bWJlciwgbWlzdEFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZm9nUHJvZ3Jlc3MgPSBQaGFzZXIuTWF0aC5DbGFtcChwcm9ncmVzcywgMCwgMSk7XG4gICAgdGhpcy5taXN0QWN0aXZlID0gbWlzdEFjdGl2ZTtcbiAgfVxuXG4gIHB1YmxpYyBwdWxzZUNodW5rTG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlVGltZXIgPSAwLjI4O1xuICAgIC8vIEVtaXQgYSBzbWFsbCBidXJzdCBvZiBnb2xkZW4gc3BhcmtsZXMgYXQgdGhlIGxlYWQgd2FpdGluZyB2ZWhpY2xlXG4gICAgaWYgKHRoaXMuY29udm95VW5pdHMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgbGVhZCA9IHRoaXMuY29udm95VW5pdHNbMF0uc3ByaXRlO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGxlYWQueCwgbGVhZC55LCA2LCAweGZmZDE2Nik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxhdW5jaENvbnZveShvbkNvbXBsZXRlOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5pc0xhdW5jaGluZyA9IHRydWU7XG4gICAgdGhpcy5sYXVuY2hQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5vbkxhdW5jaENvbXBsZXRlID0gb25Db21wbGV0ZTtcbiAgICBpZiAodGhpcy5jb252b3lVbml0cy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBsZWFkID0gdGhpcy5jb252b3lVbml0c1swXS5zcHJpdGU7XG4gICAgICB0aGlzLnNwYXduQnVyc3QobGVhZC54LCBsZWFkLnksIDEwLCAweGZmZjNjNCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldENvbnZveVByb2dyZXNzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuaXNMYXVuY2hpbmcgPyB0aGlzLmxhdW5jaFByb2dyZXNzIDogMDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TWFwUmVjdCgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9IHtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGlmICghdGhpcy5sZWRnZXJPcGVuKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiB2dyAqIDAuMDgsXG4gICAgICAgIHk6IHZoICogMC4wOCxcbiAgICAgICAgdzogdncgKiAwLjg0LFxuICAgICAgICBoOiB2aCAqIDAuODQsXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIFJlc2VydmUgc3BhY2Ugb24gdGhlIHJpZ2h0IGZvciB0aGUgbGVkZ2VyIHBhbmVsIGFuZCB0b3AgZm9yIEhVRFxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHZ3IDw9IDkwMCB8fCB2aCA8PSA0NjA7XG4gICAgY29uc3QgbGVkZ2VyVyA9IGlzQ29tcGFjdCA/IE1hdGgubWluKDQxMCwgdncgKiAwLjUzKSArIDE2IDogTWF0aC5taW4oNDQwLCB2dyAqIDAuNDYpICsgMjQ7XG4gICAgY29uc3QgdG9wUGFkID0gaXNDb21wYWN0ID8gNDYgOiA2NDtcbiAgICBjb25zdCBsZWZ0UGFkID0gMTY7XG4gICAgY29uc3QgbWFwVyA9IE1hdGgubWF4KDIwMCwgdncgLSBsZWRnZXJXIC0gbGVmdFBhZCk7XG4gICAgY29uc3QgbWFwSCA9IE1hdGgubWF4KDIwMCwgdmggLSB0b3BQYWQgLSAyMCk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgeDogbGVmdFBhZCxcbiAgICAgIHk6IHRvcFBhZCxcbiAgICAgIHc6IG1hcFcsXG4gICAgICBoOiBtYXBILFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRDb252b3kodmVoaWNsZTogVmVoaWNsZVR5cGUpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHUgb2YgdGhpcy5jb252b3lVbml0cykge1xuICAgICAgdS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdS5zaGFkb3cuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNvbnZveVVuaXRzID0gW107XG5cbiAgICBjb25zdCB1bml0Q291bnQgPSB2ZWhpY2xlID09PSAnY2FibGVfY2FyJyA/IDIgOiAzO1xuICAgIGNvbnN0IHRleEtleSA9IHZlaGljbGUgPT09ICd0ZW50JyA/ICdidXMnIDogdmVoaWNsZSA9PT0gJ3N1cHBseV9jcmF0ZScgPyAnYnVzJyA6IHZlaGljbGU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHVuaXRDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKDAsIDAsIDQ0LCAyMCwgMHgxNTIyMWIsIDAuMzIpLnNldERlcHRoKDcpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGV4S2V5KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDggKyAodW5pdENvdW50IC0gaSkpO1xuICAgICAgdGhpcy5jb252b3lVbml0cy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzaGFkb3csXG4gICAgICAgIGxhZzogaSAqIDAuMDc1LFxuICAgICAgICB3b2JibGVQaGFzZTogaSAqIDEuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBDb3ZlciBmdWxsIHZpZXdwb3J0IHdpdGggYWxwaW5lX21hcCBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHZ3IC8gdGhpcy5iZy53aWR0aCwgdmggLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih2dyAvIDIsIHZoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCByZWN0ID0gdGhpcy5nZXRNYXBSZWN0KCk7XG4gICAgY29uc3Qgbm9ybVB0cyA9IFBBU1NfUk9VVEVTW3RoaXMuY3VycmVudFBhc3NJbmRleF0gPz8gUEFTU19ST1VURVNbMF07XG4gICAgY29uc3Qgd29ybGRQdHMgPSBub3JtUHRzLm1hcChcbiAgICAgIChbbngsIG55XSkgPT4gbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIocmVjdC54ICsgbnggKiByZWN0LncsIHJlY3QueSArIG55ICogcmVjdC5oKVxuICAgICk7XG5cbiAgICB0aGlzLmN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuU3BsaW5lKHdvcmxkUHRzKTtcblxuICAgIC8vIERyYXcgY3Jpc3AgYWR2ZW50dXJlLW1hcCBzd2l0Y2hiYWNrIHJvYWQgb3IgY2FibGV3YXlcbiAgICB0aGlzLnJvdXRlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCBzYW1wbGVDb3VudCA9IDkwO1xuICAgIGNvbnN0IHNhbXBsZWQgPSB0aGlzLmN1cnZlLmdldFBvaW50cyhzYW1wbGVDb3VudCk7XG5cbiAgICBjb25zdCBpc0NhYmxlID0gdGhpcy5jdXJyZW50VmVoaWNsZSA9PT0gJ2NhYmxlX2Nhcic7XG4gICAgY29uc3Qgcm9hZFdpZHRoID0gTWF0aC5tYXgoMTQsIE1hdGgubWluKDI0LCByZWN0LncgKiAwLjA0KSk7XG5cbiAgICBpZiAoaXNDYWJsZSkge1xuICAgICAgLy8gRHJhdyBzdWJ0bGUgbW91bnRhaW4gZm9vdHBhdGggdW5kZXJuZWF0aCArIHRhdXQgc3RlZWwgYWVyaWFsIGNhYmxld2F5XG4gICAgICB0aGlzLnJvdXRlR3JhcGhpY3MubGluZVN0eWxlKHJvYWRXaWR0aCAqIDAuNiwgMHg3YjZhNTIsIDAuMzUpO1xuICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgc2FtcGxlZC5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyB0aGlzLnJvdXRlR3JhcGhpY3MubW92ZVRvKHAueCwgcC55KSA6IHRoaXMucm91dGVHcmFwaGljcy5saW5lVG8ocC54LCBwLnkpKSk7XG4gICAgICB0aGlzLnJvdXRlR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTaGFkb3cgb2YgY2FibGVcbiAgICAgIHRoaXMucm91dGVHcmFwaGljcy5saW5lU3R5bGUoMywgMHgxYjJiMjQsIDAuMzUpO1xuICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgc2FtcGxlZC5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyB0aGlzLnJvdXRlR3JhcGhpY3MubW92ZVRvKHAueCArIDQsIHAueSArIDgpIDogdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVUbyhwLnggKyA0LCBwLnkgKyA4KSkpO1xuICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gTWFpbiBzdGVlbCBjYWJsZVxuICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVTdHlsZSgzLjUsIDB4Mzk0YjUyLCAwLjk1KTtcbiAgICAgIHRoaXMucm91dGVHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIHNhbXBsZWQuZm9yRWFjaCgocCwgaWR4KSA9PiAoaWR4ID09PSAwID8gdGhpcy5yb3V0ZUdyYXBoaWNzLm1vdmVUbyhwLngsIHAueSkgOiB0aGlzLnJvdXRlR3JhcGhpY3MubGluZVRvKHAueCwgcC55KSkpO1xuICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gUHlsb24gdG93ZXJzIGF0IGludGVybWVkaWF0ZSB3YXlwb2ludHNcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgd29ybGRQdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gd29ybGRQdHNbaV07XG4gICAgICAgIHRoaXMucm91dGVHcmFwaGljcy5maWxsU3R5bGUoMHg0YTU5NWUsIDEpO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3MuZmlsbENpcmNsZShwdC54LCBwdC55LCA3KTtcbiAgICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweDI0MzAyYiwgMSk7XG4gICAgICAgIHRoaXMucm91dGVHcmFwaGljcy5zdHJva2VDaXJjbGUocHQueCwgcHQueSwgNyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE91dGVyIGRhcmsgaW5rIGNhc2luZ1xuICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVTdHlsZShyb2FkV2lkdGggKyA1LCAweDRiM2EyOSwgMC44Mik7XG4gICAgICB0aGlzLnJvdXRlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICBzYW1wbGVkLmZvckVhY2goKHAsIGlkeCkgPT4gKGlkeCA9PT0gMCA/IHRoaXMucm91dGVHcmFwaGljcy5tb3ZlVG8ocC54LCBwLnkpIDogdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICAgIHRoaXMucm91dGVHcmFwaGljcy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFdhcm0gcGFyY2htZW50LXNhbmRzdG9uZSByb2FkIHN1cmZhY2VcbiAgICAgIHRoaXMucm91dGVHcmFwaGljcy5saW5lU3R5bGUocm9hZFdpZHRoLCAweGU2ZDRiMSwgMC45Nik7XG4gICAgICB0aGlzLnJvdXRlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICBzYW1wbGVkLmZvckVhY2goKHAsIGlkeCkgPT4gKGlkeCA9PT0gMCA/IHRoaXMucm91dGVHcmFwaGljcy5tb3ZlVG8ocC54LCBwLnkpIDogdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICAgIHRoaXMucm91dGVHcmFwaGljcy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIERhc2hlZCBjZW50ZXIgdHJhaWwgbGluZVxuICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmxpbmVTdHlsZSgyLjIsIDB4OGY3MzUyLCAwLjgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVkLmxlbmd0aCAtIDI7IGkgKz0gMykge1xuICAgICAgICBjb25zdCBhID0gc2FtcGxlZFtpXTtcbiAgICAgICAgY29uc3QgYiA9IHNhbXBsZWRbaSArIDFdO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMucm91dGVHcmFwaGljcy5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3MubGluZVRvKGIueCwgYi55KTtcbiAgICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGFpcnBpbiB0dXJuIHdvb2RlbiBtaWxlcG9zdCBkb3RzXG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHdvcmxkUHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBwdCA9IHdvcmxkUHRzW2ldO1xuICAgICAgICB0aGlzLnJvdXRlR3JhcGhpY3MuZmlsbFN0eWxlKDB4Yzg1MjNiLCAxKTtcbiAgICAgICAgdGhpcy5yb3V0ZUdyYXBoaWNzLmZpbGxDaXJjbGUocHQueCwgcHQueSwgNSk7XG4gICAgICAgIHRoaXMucm91dGVHcmFwaGljcy5saW5lU3R5bGUoMS44LCAweGZhZjVlOCwgMSk7XG4gICAgICAgIHRoaXMucm91dGVHcmFwaGljcy5zdHJva2VDaXJjbGUocHQueCwgcHQueSwgNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGxhY2UgQmFzZSBDYW1wIHByb3BzIG5lYXIgc3RhcnQgb2Ygcm91dGVcbiAgICBjb25zdCBzdGFydFB0ID0gd29ybGRQdHNbMF07XG4gICAgY29uc3QgZW5kUHQgPSB3b3JsZFB0c1t3b3JsZFB0cy5sZW5ndGggLSAxXTtcbiAgICBjb25zdCBwcm9wU2NhbGUgPSBNYXRoLm1heCgwLjE0LCBNYXRoLm1pbigwLjI0LCByZWN0LncgLyAyNDAwKSk7XG5cbiAgICB0aGlzLmJhc2VUZW50QS5zZXRQb3NpdGlvbihzdGFydFB0LnggLSAzNiwgc3RhcnRQdC55ICsgMTYpLnNldFNjYWxlKHByb3BTY2FsZSk7XG4gICAgdGhpcy5iYXNlVGVudEIuc2V0UG9zaXRpb24oc3RhcnRQdC54ICsgMzQsIHN0YXJ0UHQueSArIDIyKS5zZXRTY2FsZShwcm9wU2NhbGUgKiAwLjg1KTtcbiAgICB0aGlzLmJhc2VDcmF0ZS5zZXRQb3NpdGlvbihzdGFydFB0LnggLSAxMCwgc3RhcnRQdC55ICsgMzApLnNldFNjYWxlKHByb3BTY2FsZSAqIDAuNzIpO1xuICAgIHRoaXMub3V0cG9zdFNwcml0ZS5zZXRQb3NpdGlvbihlbmRQdC54LCBlbmRQdC55IC0gMTIpLnNldFNjYWxlKHByb3BTY2FsZSAqIDEuMjUpO1xuXG4gICAgLy8gU2NhbGUgY29udm95IHNwcml0ZXMgY2xlYW5seVxuICAgIGNvbnN0IHZlaGljbGVTY2FsZSA9IHRoaXMuY3VycmVudFZlaGljbGUgPT09ICdjYWJsZV9jYXInXG4gICAgICA/IE1hdGgubWF4KDAuMTQsIE1hdGgubWluKDAuMjIsIHJlY3QudyAvIDI0MDApKVxuICAgICAgOiBNYXRoLm1heCgwLjE2LCBNYXRoLm1pbigwLjI2LCByZWN0LncgLyAyMjAwKSk7XG5cbiAgICBmb3IgKGNvbnN0IHUgb2YgdGhpcy5jb252b3lVbml0cykge1xuICAgICAgdS5zcHJpdGUuc2V0U2NhbGUodmVoaWNsZVNjYWxlKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUNvbnZveVBvc2l0aW9ucygpO1xuICAgIHRoaXMuZHJhd0ZvZ092ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ29udm95UG9zaXRpb25zKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJ2ZSB8fCB0aGlzLmNvbnZveVVuaXRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYmFzZVQgPSB0aGlzLmlzTGF1bmNoaW5nXG4gICAgICA/IHRoaXMubGF1bmNoUHJvZ3Jlc3NcbiAgICAgIDogIXRoaXMubGVkZ2VyT3BlblxuICAgICAgICA/IHRoaXMuYW1iaWVudFByb2dyZXNzXG4gICAgICAgIDogMC4wNDtcblxuICAgIGNvbnN0IGlzQ2FibGUgPSB0aGlzLmN1cnJlbnRWZWhpY2xlID09PSAnY2FibGVfY2FyJztcbiAgICBjb25zdCBwdWxzZUJvb3N0ID0gdGhpcy5wdWxzZVRpbWVyID4gMCA/IDEgKyBNYXRoLnNpbigodGhpcy5wdWxzZVRpbWVyIC8gMC4yOCkgKiBNYXRoLlBJKSAqIDAuMjIgOiAxO1xuXG4gICAgdGhpcy5jb252b3lVbml0cy5mb3JFYWNoKCh1LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcChiYXNlVCAtIHUubGFnLCAwLjAwNSwgMC45OTUpO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5jdXJ2ZSEuZ2V0UG9pbnQodCk7XG4gICAgICBjb25zdCB0YW4gPSB0aGlzLmN1cnZlIS5nZXRUYW5nZW50KHQpO1xuXG4gICAgICBjb25zdCB3b2JibGUgPSB0aGlzLmlzTGF1bmNoaW5nIHx8ICF0aGlzLmxlZGdlck9wZW5cbiAgICAgICAgPyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMCArIHUud29iYmxlUGhhc2UpICogMS40XG4gICAgICAgIDogMDtcblxuICAgICAgdS5zcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55ICsgd29iYmxlKTtcbiAgICAgIHUuc2hhZG93LnNldFBvc2l0aW9uKHBvcy54ICsgMywgcG9zLnkgKyAoaXNDYWJsZSA/IDE2IDogNikpO1xuXG4gICAgICBpZiAoaXNDYWJsZSkge1xuICAgICAgICB1LnNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0ICsgdS53b2JibGVQaGFzZSkgKiAwLjA2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHUuc3ByaXRlLnNldFJvdGF0aW9uKE1hdGguYXRhbjIodGFuLnksIHRhbi54KSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChpZHggPT09IDApIHtcbiAgICAgICAgdGhpcy5sZWFkUG9zaXRpb24ueCA9IE1hdGgucm91bmQocG9zLngpO1xuICAgICAgICB0aGlzLmxlYWRQb3NpdGlvbi55ID0gTWF0aC5yb3VuZChwb3MueSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFwcGx5IHRlbXBvcmFyeSBjaHVuay1sb2FkIHB1bHNlIG9uIHdhaXRpbmcgY29udm95XG4gICAgICBpZiAoIXRoaXMuaXNMYXVuY2hpbmcgJiYgdGhpcy5sZWRnZXJPcGVuKSB7XG4gICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuY3VycmVudFZlaGljbGUgPT09ICdjYWJsZV9jYXInXG4gICAgICAgICAgPyBNYXRoLm1heCgwLjE0LCBNYXRoLm1pbigwLjIyLCB0aGlzLmdldE1hcFJlY3QoKS53IC8gMjQwMCkpXG4gICAgICAgICAgOiBNYXRoLm1heCgwLjE2LCBNYXRoLm1pbigwLjI2LCB0aGlzLmdldE1hcFJlY3QoKS53IC8gMjIwMCkpO1xuICAgICAgICB1LnNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiAoaWR4ID09PSAwID8gcHVsc2VCb29zdCA6IDEpKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZvZ092ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmZvZ0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuZm9nUHJvZ3Jlc3MgPD0gMC4wMSAmJiAhdGhpcy5taXN0QWN0aXZlKSByZXR1cm47XG5cbiAgICBjb25zdCByZWN0ID0gdGhpcy5nZXRNYXBSZWN0KCk7XG4gICAgY29uc3QgYWxwaGEgPSB0aGlzLmZvZ1Byb2dyZXNzICogMC40MjtcbiAgICBjb25zdCBmb2dDb2xvciA9IHRoaXMubWlzdEFjdGl2ZSA/IDB4ZDlmMWY3IDogMHhlNGVjZWU7XG5cbiAgICAvLyBSb2xsaW5nIGZvZyBiYW5rIGNyZWVwaW5nIGRvd24gZnJvbSB0aGUgc3VtbWl0IHJpZGdlXG4gICAgY29uc3QgYmFua0hlaWdodCA9IChyZWN0LmggKyAxMjApICogKDAuMTggKyB0aGlzLmZvZ1Byb2dyZXNzICogMC44NSk7XG4gICAgdGhpcy5mb2dHcmFwaGljcy5maWxsU3R5bGUoZm9nQ29sb3IsIGFscGhhKTtcbiAgICB0aGlzLmZvZ0dyYXBoaWNzLmZpbGxSZWN0KDAsIDAsIHZ3LCBiYW5rSGVpZ2h0ICogMC41NSk7XG4gICAgdGhpcy5mb2dHcmFwaGljcy5maWxsU3R5bGUoZm9nQ29sb3IsIGFscGhhICogMC41NSk7XG4gICAgdGhpcy5mb2dHcmFwaGljcy5maWxsUmVjdCgwLCBiYW5rSGVpZ2h0ICogMC41NSwgdncsIGJhbmtIZWlnaHQgKiAwLjQ1KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSAyOCArIE1hdGgucmFuZG9tKCkgKiA0ODtcbiAgICAgIGNvbnN0IGNpcmNsZSA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAzLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LCBjb2xvciwgMC45NSkuc2V0RGVwdGgoMTIpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIGNpcmNsZSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQgfHwgIXRoaXMuYmcpIHJldHVybjtcblxuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnB1bHNlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnB1bHNlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnB1bHNlVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gRHJpZnQgY2xvdWRzIGdlbnRseSBhY3Jvc3MgdGhlIHZhbGxleVxuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNsb3VkRm9nQm9vc3QgPSB0aGlzLmZvZ1Byb2dyZXNzICogMC40NTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZHMpIHtcbiAgICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMubWlzdEFjdGl2ZSA/IDAuNDUgOiAxICsgdGhpcy5mb2dQcm9ncmVzcyAqIDAuNjtcbiAgICAgIGMuYmFzZVggKz0gYy5zcGVlZCAqIHNwZWVkTXVsdCAqIGR0O1xuICAgICAgaWYgKGMuYmFzZVggPiAxLjIpIGMuYmFzZVggPSAtMC4yO1xuICAgICAgYy5nLnNldFBvc2l0aW9uKGMuYmFzZVggKiB2dywgYy55RnJhYyAqIHZoKTtcbiAgICAgIGMuZy5zZXRBbHBoYShNYXRoLm1pbigwLjY4LCBjLmJhc2VBbHBoYSArIGNsb3VkRm9nQm9vc3QpKTtcbiAgICAgIGMuZy5zZXRGaWxsU3R5bGUodGhpcy5taXN0QWN0aXZlID8gMHhkOGYzZjggOiAweGYyZjdmOCk7XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCBjb252b3kgcGF0cm9sIG9uIFRpdGxlIFNjcmVlblxuICAgIGlmICghdGhpcy5sZWRnZXJPcGVuICYmICF0aGlzLmlzTGF1bmNoaW5nKSB7XG4gICAgICB0aGlzLmFtYmllbnRQcm9ncmVzcyArPSBkdCAqIDAuMDg1O1xuICAgICAgaWYgKHRoaXMuYW1iaWVudFByb2dyZXNzID4gMS4wNSkge1xuICAgICAgICB0aGlzLmFtYmllbnRQcm9ncmVzcyA9IDAuMDI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIG1pc3Npb24gbGF1bmNoIGFuaW1hdGlvbiBhbG9uZyBzd2l0Y2hiYWNrXG4gICAgaWYgKHRoaXMuaXNMYXVuY2hpbmcpIHtcbiAgICAgIHRoaXMubGF1bmNoUHJvZ3Jlc3MgKz0gZHQgLyB0aGlzLmxhdW5jaER1cmF0aW9uU2VjO1xuICAgICAgdGhpcy5wYXJ0aWNsZUVtaXRBY2N1bSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnBhcnRpY2xlRW1pdEFjY3VtID49IDAuMDkgJiYgdGhpcy5jb252b3lVbml0cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVFbWl0QWNjdW0gPSAwO1xuICAgICAgICBjb25zdCBsZWFkID0gdGhpcy5jb252b3lVbml0c1swXS5zcHJpdGU7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChsZWFkLngsIGxlYWQueSwgMiwgMHhmN2VjZDApO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5sYXVuY2hQcm9ncmVzcyA+PSAxLjApIHtcbiAgICAgICAgdGhpcy5sYXVuY2hQcm9ncmVzcyA9IDEuMDtcbiAgICAgICAgdGhpcy5pc0xhdW5jaGluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnVwZGF0ZUNvbnZveVBvc2l0aW9ucygpO1xuICAgICAgICAvLyBTdW1taXQgYXJyaXZhbCBidXJzdFxuICAgICAgICBpZiAodGhpcy5vdXRwb3N0U3ByaXRlKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMub3V0cG9zdFNwcml0ZS54LCB0aGlzLm91dHBvc3RTcHJpdGUueSwgMTYsIDB4ZmZkMTY2KTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5vdXRwb3N0U3ByaXRlLngsIHRoaXMub3V0cG9zdFNwcml0ZS55LCAxMCwgMHg3YmQzODkpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGNiID0gdGhpcy5vbkxhdW5jaENvbXBsZXRlO1xuICAgICAgICB0aGlzLm9uTGF1bmNoQ29tcGxldGUgPSBudWxsO1xuICAgICAgICBpZiAoY2IpIGNiKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC5jaXJjbGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLmNpcmNsZS54ICs9IHAudnggKiBkdDtcbiAgICAgICAgcC5jaXJjbGUueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIGNvbnN0IHQgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgICBwLmNpcmNsZS5zZXRBbHBoYSh0KTtcbiAgICAgICAgcC5jaXJjbGUuc2V0U2NhbGUoMC40ICsgdCAqIDAuNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVDb252b3lQb3NpdGlvbnMoKTtcbiAgICB0aGlzLmRyYXdGb2dPdmVybGF5KCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuYWR2YW5jZVNpbShkdCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBGUklFTkRMWV9NVUxUSVBMSUVSUyB9IGZyb20gJy4uL21pc3Npb25zJztcbmltcG9ydCB0eXBlIHtcbiAgQ2h1bmtMb2dFbnRyeSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1pc3Npb24sXG4gIE1pc3Npb25Cb251c0JyZWFrZG93bixcbiAgUmVtYWluZGVyUnVsZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIExlZGdlckNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUGxheUFnYWluOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uU2VsZWN0Q2h1bms6IChtdWx0aXBsaWVyOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVW5kbzogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RSZW1haW5kZXI6IChhY3Rpb246IFJlbWFpbmRlclJ1bGUpID0+IHZvaWQ7XG4gIG9uTmV4dE1pc3Npb246ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBMZWRnZXJVSSB7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9wSHVkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwbGF5V29ya3NwYWNlOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRQYXNzOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFBhc3M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRGb2dQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRGb2dGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRGb2dQY3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE1pc3RCYWRnZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtYXBCYW5uZXJUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFwQmFubmVyU3ViOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGxlZGdlclBhc3NOYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZWRnZXJTdGFnZVBpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pc3Npb25TdG9yeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlzc2lvbkVxOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXNzaW9uVW5pdFRhZzogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdGFnZTFQYW5lbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFJlbWFpbmluZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdERpdmlzb3I6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRRdW90aWVudDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2h1bmtMb2dFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2h1bmtHcmlkRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc3RhZ2UyUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YWdlMkVxOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFnZTJQcm9tcHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJvdXRpbmdTbG90c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByb3V0aW5nSGludEVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHN0YWdlTGF1bmNoUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxhdW5jaFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsYXVuY2hEZXRhaWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJvbnVzTGlzdEVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHN1bVNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1DbGVhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtRmlyc3RUcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlNZXNzYWdlOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGNhbGxiYWNrczogTGVkZ2VyQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogTGVkZ2VyQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuICAgIHRoaXMudG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gICAgdGhpcy5wbGF5V29ya3NwYWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktd29ya3NwYWNlJykhO1xuXG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blBsYXlBZ2FpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTmV4dFBhc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtcGFzcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5odWRQYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wYXNzJykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkRm9nUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZm9nLXBpbGwnKSE7XG4gICAgdGhpcy5odWRGb2dGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mb2ctZmlsbCcpITtcbiAgICB0aGlzLmh1ZEZvZ1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZm9nLXBjdCcpITtcbiAgICB0aGlzLmh1ZE1pc3RCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzdC1iYWRnZScpITtcblxuICAgIHRoaXMubWFwQmFubmVyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWFwLWJhbm5lci10aXRsZScpITtcbiAgICB0aGlzLm1hcEJhbm5lclN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXAtYmFubmVyLXN1YicpITtcblxuICAgIHRoaXMubGVkZ2VyUGFzc05hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVkZ2VyLXBhc3MtbmFtZScpITtcbiAgICB0aGlzLmxlZGdlclN0YWdlUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWRnZXItc3RhZ2UtcGlsbCcpITtcbiAgICB0aGlzLm1pc3Npb25TdG9yeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLXN0b3J5JykhO1xuICAgIHRoaXMubWlzc2lvbkVxID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tZXEnKSE7XG4gICAgdGhpcy5taXNzaW9uVW5pdFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLXVuaXQtdGFnJykhO1xuXG4gICAgdGhpcy5zdGFnZTFQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS0xLXBhbmVsJykhO1xuICAgIHRoaXMuc3RhdFJlbWFpbmluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXJlbWFpbmluZycpITtcbiAgICB0aGlzLnN0YXREaXZpc29yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtZGl2aXNvcicpITtcbiAgICB0aGlzLnN0YXRRdW90aWVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXF1b3RpZW50JykhO1xuICAgIHRoaXMuY2h1bmtMb2dFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaHVuay1sb2cnKSE7XG4gICAgdGhpcy5jaHVua0dyaWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaHVuay1ncmlkJykhO1xuXG4gICAgdGhpcy5zdGFnZTJQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS0yLXBhbmVsJykhO1xuICAgIHRoaXMuc3RhZ2UyRXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UyLWVxJykhO1xuICAgIHRoaXMuc3RhZ2UyUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlMi1wcm9tcHQnKSE7XG4gICAgdGhpcy5yb3V0aW5nU2xvdHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3V0aW5nLXNsb3RzJykhO1xuICAgIHRoaXMucm91dGluZ0hpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3V0aW5nLWhpbnQnKSE7XG5cbiAgICB0aGlzLnN0YWdlTGF1bmNoUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtbGF1bmNoLXBhbmVsJykhO1xuICAgIHRoaXMubGF1bmNoVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGF1bmNoLXRpdGxlJykhO1xuICAgIHRoaXMubGF1bmNoRGV0YWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhdW5jaC1kZXRhaWwnKSE7XG4gICAgdGhpcy5ib251c0xpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib251cy1saXN0JykhO1xuXG4gICAgdGhpcy5zdW1TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc2NvcmUnKSE7XG4gICAgdGhpcy5zdW1DbGVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tY2xlYXInKSE7XG4gICAgdGhpcy5zdW1GaXJzdFRyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tZmlyc3QtdHJ5JykhO1xuICAgIHRoaXMuc3VtbWFyeU1lc3NhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1tZXNzYWdlJykhO1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblBsYXlBZ2FpbigpKTtcbiAgICB0aGlzLmJ0bk5leHRQYXNzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25OZXh0TWlzc2lvbigpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5VG9TdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBFeHBlZGl0aW9uJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHJlbmRlclNjcmVlbihzY3JlZW46IEdhbWVTdGF0ZVNuYXBzaG90WydzY3JlZW4nXSk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnBsYXlXb3Jrc3BhY2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlckh1ZChzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFBhc3MudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5taXNzaW9uSW5kZXggKyAxfSAvICR7c3RhdGUudG90YWxNaXNzaW9uc31gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5zY29yZX1gO1xuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChzdGF0ZS5mb2dQcm9ncmVzcyAqIDEwMCk7XG4gICAgdGhpcy5odWRGb2dGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgIHRoaXMuaHVkRm9nUGN0LnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgIHRoaXMuaHVkRm9nUGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdtaXN0LWFjdGl2ZScsIHN0YXRlLm1pc3RBY3RpdmUpO1xuICAgIHRoaXMuaHVkTWlzdEJhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGF0ZS5taXN0QWN0aXZlKTtcblxuICAgIGlmIChzdGF0ZS5taXN0QWN0aXZlKSB7XG4gICAgICB0aGlzLm1hcEJhbm5lclN1Yi50ZXh0Q29udGVudCA9ICdHZW50bGUgTWlzdCBhY3RpdmUgXHUyMDE0IGZvZyBzbG93ZWQhIFRha2UgYSBzdGVhZHkgYnJlYXRoLic7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5mb2dQcm9ncmVzcyA+PSAxKSB7XG4gICAgICB0aGlzLm1hcEJhbm5lclN1Yi50ZXh0Q29udGVudCA9ICdNb3VudGFpbiBmb2cgcm9sbGVkIGluIFx1MjAxNCBmaW5pc2ggY2FsY3VsYXRpb25zIHRvIGd1aWRlIHRoZSBjb252b3kgc2FmZWx5ISc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zdGFnZSA9PT0gJ2xhdW5jaGluZycpIHtcbiAgICAgIHRoaXMubWFwQmFubmVyU3ViLnRleHRDb250ZW50ID0gJ0NvbnZveSBuYXZpZ2F0aW5nIHRoZSBzd2l0Y2hiYWNrIHBhc3MgdG8gdGhlIHN1bW1pdCBvdXRwb3N0ISc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5zdGFnZSA9PT0gJ2NsZWFyZWQnKSB7XG4gICAgICB0aGlzLm1hcEJhbm5lclN1Yi50ZXh0Q29udGVudCA9ICdTdW1taXQgT3V0cG9zdCByZWFjaGVkISBSZWFkeSBmb3IgdGhlIG5leHQgbW91bnRhaW4gcGFzcy4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1hcEJhbm5lclN1Yi50ZXh0Q29udGVudCA9ICdTb2x2ZSB0aGUgbGVkZ2VyIGJlZm9yZSBtb3VudGFpbiBmb2cgcm9sbHMgaW4gZm9yIGEgQ2xlYXIgUm91dGUgYm9udXMhJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyTWlzc2lvbkhlYWRlcihtaXNzaW9uOiBNaXNzaW9uLCBzdGFnZTogR2FtZVN0YXRlU25hcHNob3RbJ3N0YWdlJ10pOiB2b2lkIHtcbiAgICB0aGlzLmxlZGdlclBhc3NOYW1lLnRleHRDb250ZW50ID0gbWlzc2lvbi5wYXNzTmFtZTtcbiAgICB0aGlzLm1hcEJhbm5lclRpdGxlLnRleHRDb250ZW50ID0gbWlzc2lvbi5wYXNzTmFtZTtcbiAgICB0aGlzLm1pc3Npb25TdG9yeS50ZXh0Q29udGVudCA9IG1pc3Npb24uc3Rvcnk7XG4gICAgdGhpcy5taXNzaW9uRXEudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLmRpdmlkZW5kfSBcdTAwRjcgJHttaXNzaW9uLmRpdmlzb3J9YDtcbiAgICB0aGlzLm1pc3Npb25Vbml0VGFnLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5kaXZpc29yfSAke21pc3Npb24uaXRlbUxhYmVsfSAvICR7bWlzc2lvbi5ncm91cFNpbmd1bGFyfWA7XG5cbiAgICBjb25zdCBzdGFnZUxhYmVsczogUmVjb3JkPEdhbWVTdGF0ZVNuYXBzaG90WydzdGFnZSddLCBzdHJpbmc+ID0ge1xuICAgICAgY2h1bmtzOiAnU1RBR0UgMTogQ0hVTktTJyxcbiAgICAgIHJlbWFpbmRlcjogJ1NUQUdFIDI6IFJFTUFJTkRFUicsXG4gICAgICBsYXVuY2hpbmc6ICdDT05WT1kgRU4gUk9VVEUnLFxuICAgICAgY2xlYXJlZDogJ1BBU1MgQ0xFQVJFRCcsXG4gICAgfTtcbiAgICB0aGlzLmxlZGdlclN0YWdlUGlsbC50ZXh0Q29udGVudCA9IHN0YWdlTGFiZWxzW3N0YWdlXTtcblxuICAgIHRoaXMuc3RhZ2UxUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhZ2UgIT09ICdjaHVua3MnKTtcbiAgICB0aGlzLnN0YWdlMlBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YWdlICE9PSAncmVtYWluZGVyJyk7XG4gICAgdGhpcy5zdGFnZUxhdW5jaFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YWdlICE9PSAnbGF1bmNoaW5nJyAmJiBzdGFnZSAhPT0gJ2NsZWFyZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTdGFnZTEoXG4gICAgbWlzc2lvbjogTWlzc2lvbixcbiAgICByZW1haW5pbmc6IG51bWJlcixcbiAgICBwYXJ0aWFsUXVvdGllbnQ6IG51bWJlcixcbiAgICBsb2c6IENodW5rTG9nRW50cnlbXVxuICApOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRSZW1haW5pbmcudGV4dENvbnRlbnQgPSBgJHtyZW1haW5pbmd9YDtcbiAgICB0aGlzLnN0YXREaXZpc29yLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5kaXZpc29yfWA7XG4gICAgdGhpcy5zdGF0UXVvdGllbnQudGV4dENvbnRlbnQgPSBgJHtwYXJ0aWFsUXVvdGllbnR9YDtcblxuICAgIC8vIFJlbmRlciBjaHVuayBzdWJ0cmFjdGlvbiB0YXBlXG4gICAgdGhpcy5jaHVua0xvZ0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChsb2cubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBlbXB0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZW1wdHkuY2xhc3NOYW1lID0gJ2NodW5rLWxvZy1lbXB0eSc7XG4gICAgICBlbXB0eS50ZXh0Q29udGVudCA9ICdUYXAgYSBmcmllbmRseSBjaHVuayBiZWxvdyB0byBzdWJ0cmFjdCBncm91cHMhJztcbiAgICAgIHRoaXMuY2h1bmtMb2dFbC5hcHBlbmRDaGlsZChlbXB0eSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgZW50cnkgb2YgbG9nKSB7XG4gICAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICByb3cuY2xhc3NOYW1lID0gJ2NodW5rLWxvZy1yb3cnO1xuICAgICAgICByb3cuaW5uZXJIVE1MID0gYDxzcGFuPiR7ZW50cnkuYmVmb3JlfSBcdTIyMTIgJHtlbnRyeS5zdWJ0cmFjdGVkfSA9IDxzdHJvbmc+JHtlbnRyeS5hZnRlcn08L3N0cm9uZz48L3NwYW4+PHNwYW4gY2xhc3M9XCJjaHVuay1iYWRnZVwiPiske2VudHJ5Lm11bHRpcGxpZXJ9PC9zcGFuPmA7XG4gICAgICAgIHRoaXMuY2h1bmtMb2dFbC5hcHBlbmRDaGlsZChyb3cpO1xuICAgICAgfVxuICAgICAgdGhpcy5jaHVua0xvZ0VsLnNjcm9sbFRvcCA9IHRoaXMuY2h1bmtMb2dFbC5zY3JvbGxIZWlnaHQ7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIGZyaWVuZGx5IGNodW5rIGJ1dHRvbnMgKyBVbmRvXG4gICAgdGhpcy5jaHVua0dyaWRFbC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG11bHQgb2YgRlJJRU5ETFlfTVVMVElQTElFUlMpIHtcbiAgICAgIGNvbnN0IHByb2R1Y3QgPSBtdWx0ICogbWlzc2lvbi5kaXZpc29yO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4tY2h1bmsnO1xuICAgICAgYnRuLmRpc2FibGVkID0gcHJvZHVjdCA+IHJlbWFpbmluZztcbiAgICAgIGJ0bi5kYXRhc2V0Lm11bHQgPSBTdHJpbmcobXVsdCk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiYnRuLWNodW5rLW11bHRcIj5cdTAwRDcke211bHR9PC9zcGFuPjxzcGFuIGNsYXNzPVwiYnRuLWNodW5rLWNhbGNcIj4ke211bHR9XHUwMEQ3JHttaXNzaW9uLmRpdmlzb3J9ID0gJHtwcm9kdWN0fTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZWxlY3RDaHVuayhtdWx0KSk7XG4gICAgICB0aGlzLmNodW5rR3JpZEVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgY29uc3QgdW5kb0J0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIHVuZG9CdG4udHlwZSA9ICdidXR0b24nO1xuICAgIHVuZG9CdG4uY2xhc3NOYW1lID0gJ2J0bi11bmRvJztcbiAgICB1bmRvQnRuLmRpc2FibGVkID0gbG9nLmxlbmd0aCA9PT0gMDtcbiAgICB1bmRvQnRuLnRleHRDb250ZW50ID0gJ1VuZG8nO1xuICAgIHVuZG9CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblVuZG8oKSk7XG4gICAgdGhpcy5jaHVua0dyaWRFbC5hcHBlbmRDaGlsZCh1bmRvQnRuKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTdGFnZTIoXG4gICAgbWlzc2lvbjogTWlzc2lvbixcbiAgICBxdW90aWVudDogbnVtYmVyLFxuICAgIHJlbWFpbmRlcjogbnVtYmVyLFxuICAgIGhpbnRUZXh0OiBzdHJpbmcgfCBudWxsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2UyRXEudGV4dENvbnRlbnQgPSBgJHttaXNzaW9uLmRpdmlkZW5kfSBcdTAwRjcgJHttaXNzaW9uLmRpdmlzb3J9ID0gJHtxdW90aWVudH0gUiAke3JlbWFpbmRlcn1gO1xuICAgIHRoaXMucm91dGluZ1Nsb3RzRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAocmVtYWluZGVyID09PSAwKSB7XG4gICAgICB0aGlzLnN0YWdlMlByb21wdC50ZXh0Q29udGVudCA9ICdObyByZW1haW5kZXIgbGVmdCBvdmVyISBFdmVyeSBncm91cCBpcyBjb21wbGV0ZWx5IGZ1bGwuJztcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnknO1xuICAgICAgYnRuLnN0eWxlLndpZHRoID0gJzEwMCUnO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gYExhdW5jaCBDb252b3khICgke3F1b3RpZW50fSAke21pc3Npb24uZ3JvdXBQbHVyYWx9KWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFJlbWFpbmRlcignZXhhY3RfemVybycpKTtcbiAgICAgIHRoaXMucm91dGluZ1Nsb3RzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFnZTJQcm9tcHQudGV4dENvbnRlbnQgPSBgWW91IGhhdmUgJHtxdW90aWVudH0gZnVsbCAke21pc3Npb24uZ3JvdXBQbHVyYWx9IGFuZCAke3JlbWFpbmRlcn0gJHttaXNzaW9uLml0ZW1MYWJlbH0gbGVmdCBvdmVyLiBSb3V0ZSB0aGUgcmVtYWluZGVyOmA7XG5cbiAgICAgIGNvbnN0IG9wdGlvbnM6IEFycmF5PHtcbiAgICAgICAgYWN0aW9uOiBSZW1haW5kZXJSdWxlO1xuICAgICAgICB0aXRsZTogc3RyaW5nO1xuICAgICAgICBzdWI6IHN0cmluZztcbiAgICAgICAgcGlsbDogc3RyaW5nO1xuICAgICAgfT4gPSBbXG4gICAgICAgIHtcbiAgICAgICAgICBhY3Rpb246ICdyb3VuZF91cCcsXG4gICAgICAgICAgdGl0bGU6ICdBZGQgRXh0cmEgKCsxKScsXG4gICAgICAgICAgc3ViOiBgSW5jbHVkZSAxIG1vcmUgJHttaXNzaW9uLmdyb3VwU2luZ3VsYXJ9IGZvciB0aGUgJHtyZW1haW5kZXJ9IGxlZnRvdmVyICR7bWlzc2lvbi5pdGVtTGFiZWx9YCxcbiAgICAgICAgICBwaWxsOiBgJHtxdW90aWVudCArIDF9ICR7bWlzc2lvbi5ncm91cFBsdXJhbH1gLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgYWN0aW9uOiAnaWdub3JlJyxcbiAgICAgICAgICB0aXRsZTogJ0xlYXZlIExlZnRvdmVyIChEcm9wKScsXG4gICAgICAgICAgc3ViOiBgVXNlIG9ubHkgZnVsbCAke21pc3Npb24uZ3JvdXBQbHVyYWx9IGFuZCBkcm9wIHRoZSAke3JlbWFpbmRlcn0gbGVmdG92ZXJgLFxuICAgICAgICAgIHBpbGw6IGAke3F1b3RpZW50fSAke21pc3Npb24uZ3JvdXBQbHVyYWx9YCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGFjdGlvbjogJ2V4YWN0X3JlbWFpbmRlcicsXG4gICAgICAgICAgdGl0bGU6ICdSZXBvcnQgRXhhY3QgUmVtYWluZGVyJyxcbiAgICAgICAgICBzdWI6IGBUaGUgZXhhY3QgbGVmdG92ZXIgY291bnQgaXMgdGhlIGFuc3dlcmAsXG4gICAgICAgICAgcGlsbDogYCR7cmVtYWluZGVyfSBsZWZ0YCxcbiAgICAgICAgfSxcbiAgICAgIF07XG5cbiAgICAgIGZvciAoY29uc3Qgb3B0IG9mIG9wdGlvbnMpIHtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLXJvdXRlJztcbiAgICAgICAgYnRuLmRhdGFzZXQuYWN0aW9uID0gb3B0LmFjdGlvbjtcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJyb3V0ZS10aXRsZVwiPiR7b3B0LnRpdGxlfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicm91dGUtc3ViXCI+JHtvcHQuc3VifTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInJvdXRlLWFuc3dlci1waWxsXCI+JHtvcHQucGlsbH08L3NwYW4+XG4gICAgICAgIGA7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0UmVtYWluZGVyKG9wdC5hY3Rpb24pKTtcbiAgICAgICAgdGhpcy5yb3V0aW5nU2xvdHNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChoaW50VGV4dCkge1xuICAgICAgdGhpcy5yb3V0aW5nSGludEVsLnRleHRDb250ZW50ID0gaGludFRleHQ7XG4gICAgICB0aGlzLnJvdXRpbmdIaW50RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm91dGluZ0hpbnRFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyTGF1bmNoaW5nKG1pc3Npb246IE1pc3Npb24sIHF1b3RpZW50OiBudW1iZXIsIHJlbWFpbmRlcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXVuY2hUaXRsZS50ZXh0Q29udGVudCA9ICdDb252b3kgRGVwYXJ0aW5nISc7XG4gICAgdGhpcy5sYXVuY2hEZXRhaWwudGV4dENvbnRlbnQgPSBtaXNzaW9uLmxhdW5jaFN1bW1hcnkocXVvdGllbnQsIHJlbWFpbmRlcik7XG4gICAgdGhpcy5ib251c0xpc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bk5leHRQYXNzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlclBhc3NDbGVhcmVkKFxuICAgIG1pc3Npb246IE1pc3Npb24sXG4gICAgcXVvdGllbnQ6IG51bWJlcixcbiAgICByZW1haW5kZXI6IG51bWJlcixcbiAgICBicmVha2Rvd246IE1pc3Npb25Cb251c0JyZWFrZG93bixcbiAgICBpc0ZpbmFsUGFzczogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLmxhdW5jaFRpdGxlLnRleHRDb250ZW50ID0gYCR7bWlzc2lvbi5wYXNzTmFtZX0gQ2xlYXJlZCFgO1xuICAgIHRoaXMubGF1bmNoRGV0YWlsLnRleHRDb250ZW50ID0gbWlzc2lvbi5sYXVuY2hTdW1tYXJ5KHF1b3RpZW50LCByZW1haW5kZXIpO1xuXG4gICAgdGhpcy5ib251c0xpc3RFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiYm9udXMtcm93XCI+PHNwYW4+TWlzc2lvbiBDb21wbGV0ZTwvc3Bhbj48c3Bhbj4rJHticmVha2Rvd24uYmFzZVBvaW50c308L3NwYW4+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiYm9udXMtcm93XCI+PHNwYW4+JHticmVha2Rvd24ud2FzQ2xlYXJSb3V0ZSA/ICdDbGVhciBSb3V0ZSBCb251cyAoQmVhdCBGb2chKScgOiAnRm9nZ3kgUm91dGUgQ29tcGxldGVkJ308L3NwYW4+PHNwYW4+KyR7YnJlYWtkb3duLmNsZWFyUm91dGVCb251c308L3NwYW4+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiYm9udXMtcm93XCI+PHNwYW4+UmVtYWluZGVyIFJvdXRpbmcgQm9udXM8L3NwYW4+PHNwYW4+KyR7YnJlYWtkb3duLmZpcnN0VHJ5Qm9udXN9PC9zcGFuPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImJvbnVzLXJvd1wiIHN0eWxlPVwiYm9yZGVyLXRvcDogMXB4IHNvbGlkICNjYmI5OWE7IHBhZGRpbmctdG9wOiA0cHg7IGZvbnQtd2VpZ2h0OiA3MDA7XCI+PHNwYW4+UGFzcyBUb3RhbDwvc3Bhbj48c3Bhbj4rJHticmVha2Rvd24udG90YWxFYXJuZWR9IHB0czwvc3Bhbj48L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMuYm9udXNMaXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmJ0bk5leHRQYXNzLnRleHRDb250ZW50ID0gaXNGaW5hbFBhc3MgPyAnVmlldyBFeHBlZGl0aW9uIFN1bW1hcnkgXHUyMTkyJyA6ICdOZXh0IE1vdW50YWluIFBhc3MgXHUyMTkyJztcbiAgICB0aGlzLmJ0bk5leHRQYXNzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlclN1bW1hcnkoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5zdW1TY29yZS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNjb3JlfWA7XG4gICAgdGhpcy5zdW1DbGVhci50ZXh0Q29udGVudCA9IGAke3N0YXRlLmNsZWFyUm91dGVzQ291bnR9IC8gJHtzdGF0ZS50b3RhbE1pc3Npb25zfWA7XG4gICAgdGhpcy5zdW1GaXJzdFRyeS50ZXh0Q29udGVudCA9IGAke3N0YXRlLmZpcnN0VHJ5Q291bnR9IC8gJHtzdGF0ZS50b3RhbE1pc3Npb25zfWA7XG5cbiAgICBpZiAoc3RhdGUuY2xlYXJSb3V0ZXNDb3VudCA9PT0gc3RhdGUudG90YWxNaXNzaW9ucyAmJiBzdGF0ZS5maXJzdFRyeUNvdW50ID09PSBzdGF0ZS50b3RhbE1pc3Npb25zKSB7XG4gICAgICB0aGlzLnN1bW1hcnlNZXNzYWdlLnRleHRDb250ZW50ID0gJ01hc3RlciBMb2dpc3RpY3MgRGlyZWN0b3IhIEV2ZXJ5IHNpbmdsZSBwYXNzIGJlYXQgdGhlIG1vdW50YWluIGZvZyBvbiB0aGUgZmlyc3QgdHJ5ISc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5jbGVhclJvdXRlc0NvdW50ID49IDYpIHtcbiAgICAgIHRoaXMuc3VtbWFyeU1lc3NhZ2UudGV4dENvbnRlbnQgPSAnRmFudGFzdGljIGFscGluZSBsZWFkZXJzaGlwISBZb3VyIHBhcnRpYWwgcXVvdGllbnRzIGtlcHQgdGhlIGNvbnZveXMgYWhlYWQgb2YgdGhlIG1vdW50YWluIGZvZy4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bW1hcnlNZXNzYWdlLnRleHRDb250ZW50ID0gJ0V2ZXJ5IGV4cGVkaXRpb24gY29udm95IHJlYWNoZWQgaXRzIHN1bW1pdCBvdXRwb3N0IHNhZmVseS4gUGxheSBhZ2FpbiB0byBiZWF0IG1vcmUgZm9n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R0FBRyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsS0FBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLE1BQU0sSUFBSSxDQUFDO0FBQUE7QUFBQSxJQUVyRSxDQUFDLENBQUMsTUFBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLENBQUM7QUFBQTtBQUFBLElBRXZELENBQUMsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLE1BQU0sR0FBSSxHQUFHLENBQUMsTUFBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLEtBQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLENBQUM7QUFBQTtBQUFBLElBRW5GLENBQUMsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksQ0FBQztBQUFBO0FBQUEsSUFFdkQsQ0FBQyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLEdBQUksR0FBRyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksQ0FBQztBQUFBO0FBQUEsSUFFbkYsQ0FBQyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLENBQUM7QUFBQTtBQUFBLElBRXJFLENBQUMsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsS0FBTSxHQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksR0FBRyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsTUFBTSxJQUFJLEdBQUcsQ0FBQyxNQUFNLElBQUksQ0FBQztBQUFBLEVBQ25HO0FBRU8sTUFBTSxXQUFOLGNBQXVCLGNBQUFDLFFBQU8sTUFBTTtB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dUIsQ0FBQyxXQUEwQixLQUFLLHNCQUFzQixNQUFNO0FBQUEsUUFDbkYsYUFBYSxNQUFNLEtBQUssWUFBWTtBQUFBLFFBQ3BDLFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxNQUNsQztBQUNBLGFBQU8sT0FBTztBQUFBLElBQ2hCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQiwyQkFBcUIsS0FBSyxLQUFLO0FBQy9CLFdBQUssTUFBTSxRQUFRO0FBQ25CLFdBQUssV0FBVyxRQUFRLElBQUk7QUFBQSxJQUM5QjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxRQUFJLG9CQUFvQjtBQUFBLEVBQzFCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
