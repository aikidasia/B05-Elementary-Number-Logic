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

  // ../tmp/pf-build-phaser-shim-nbHphD/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-nbHphD/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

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

  // src/audio/SynthAudio.ts
  var SynthAudio = class {
    audio;
    musicTimer = null;
    step = 0;
    activeLayers = 1;
    // 1..6 progressive oscillator layers
    filterCutoff = 1600;
    // Controlled by Bakelite CUTOFF knob (300..5200 Hz)
    synthVolume = 0.75;
    // Controlled by Bakelite GAIN knob (0.15..1.0)
    masterFilter = null;
    musicBus = null;
    isPlayingBgm = false;
    // Am9 -> Fmaj7 -> Cmaj7 -> G6 analog chord progression (in Hz)
    chords = [
      [220, 261.63, 329.63, 392],
      // Am7
      [174.61, 220, 261.63, 329.63],
      // Fmaj7
      [261.63, 329.63, 392, 493.88],
      // Cmaj7
      [196, 246.94, 293.66, 329.63]
      // G6
    ];
    bassRoots = [55, 43.65, 65.41, 49];
    // A1, F1, C2, G1
    arpPattern = [0, 1, 2, 3, 2, 1, 3, 2];
    leadNotes = [
      659.25,
      0,
      587.33,
      523.25,
      0,
      440,
      523.25,
      0,
      523.25,
      0,
      587.33,
      659.25,
      0,
      783.99,
      659.25,
      0
    ];
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "pemdas_circuit_muted"
      });
    }
    unlock() {
      this.audio.unlock();
      this.ensureSynthBus();
      if (!this.isPlayingBgm) {
        this.startSequencer();
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      return muted;
    }
    setActiveLayers(count) {
      this.activeLayers = Math.max(1, Math.min(6, count));
    }
    getActiveLayers() {
      return this.activeLayers;
    }
    /** Normalized 0..1 knob value for analog lowpass filter cutoff */
    setFilterKnob(norm) {
      const t = Math.max(0, Math.min(1, norm));
      this.filterCutoff = 320 * Math.pow(16, t);
      if (this.masterFilter && this.audio.context) {
        this.masterFilter.frequency.setTargetAtTime(this.filterCutoff, this.audio.context.currentTime, 0.04);
      }
    }
    /** Normalized 0..1 knob value for synth gain */
    setVolumeKnob(norm) {
      const t = Math.max(0, Math.min(1, norm));
      this.synthVolume = 0.1 + t * 0.9;
      this.audio.setBgmVolume(0.42 * this.synthVolume);
    }
    ensureSynthBus() {
      const ctx = this.audio.context;
      const bgmGain = this.audio.bgmGain;
      if (!ctx || !bgmGain) return false;
      if (!this.masterFilter) {
        this.masterFilter = ctx.createBiquadFilter();
        this.masterFilter.type = "lowpass";
        this.masterFilter.frequency.value = this.filterCutoff;
        this.masterFilter.Q.value = 1.6;
        this.musicBus = ctx.createGain();
        this.musicBus.gain.value = 0.85;
        this.musicBus.connect(this.masterFilter);
        this.masterFilter.connect(bgmGain);
      }
      return true;
    }
    startSequencer() {
      if (this.isPlayingBgm) return;
      this.isPlayingBgm = true;
      const stepMs = 150;
      this.musicTimer = window.setInterval(() => {
        this.tickSequencer();
      }, stepMs);
    }
    stopSequencer() {
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.isPlayingBgm = false;
    }
    tickSequencer() {
      if (this.audio.isMuted()) return;
      if (!this.ensureSynthBus()) return;
      const ctx = this.audio.context;
      if (ctx.state !== "running") return;
      const now = ctx.currentTime + 0.01;
      const bar = Math.floor(this.step / 16) % 4;
      const beatStep = this.step % 16;
      const chord = this.chords[bar];
      const root = this.bassRoots[bar];
      if (this.activeLayers >= 1 && beatStep % 4 === 0) {
        this.playTone(root, "sine", now, 0.36, 0.24, this.musicBus);
      }
      if (this.activeLayers >= 2 && beatStep % 2 === 0) {
        const oct = beatStep % 4 === 2 ? 2 : 1;
        this.playTone(root * oct * 2, "sawtooth", now, 0.16, 0.09, this.musicBus);
      }
      if (this.activeLayers >= 3 && beatStep === 0) {
        for (const freq of chord) {
          this.playTone(freq, "triangle", now, 2.1, 0.055, this.musicBus, 0.12);
        }
      }
      if (this.activeLayers >= 4 && beatStep % 2 === 0) {
        const arpIdx = this.arpPattern[beatStep / 2 % this.arpPattern.length];
        const freq = chord[arpIdx % chord.length] * 2;
        this.playTone(freq, "square", now, 0.11, 0.04, this.musicBus);
      }
      if (this.activeLayers >= 5) {
        const leadFreq = this.leadNotes[beatStep];
        if (leadFreq > 0) {
          this.playTone(leadFreq, "triangle", now, 0.24, 0.065, this.musicBus, 0.015);
        }
      }
      if (this.activeLayers >= 6 && beatStep % 2 === 1) {
        this.playNoiseTick(now, 0.035, 0.03, 6500, this.musicBus);
      }
      this.step = (this.step + 1) % 64;
    }
    playTone(freq, type, startTime, duration, peakGain, dest, attack = 8e-3) {
      const ctx = this.audio.context;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      g.gain.setValueAtTime(1e-4, startTime);
      g.gain.linearRampToValueAtTime(peakGain, startTime + attack);
      g.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      osc.connect(g);
      g.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
    playNoiseTick(startTime, duration, peakGain, highpassHz, dest) {
      const ctx = this.audio.context;
      if (!ctx) return;
      const bufSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = highpassHz;
      const g = ctx.createGain();
      g.gain.setValueAtTime(peakGain, startTime);
      g.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
      src.connect(filter);
      filter.connect(g);
      g.connect(dest);
      src.start(startTime);
    }
    // ==================== TACTILE SYNTH SFX ====================
    /** Tactile Bakelite switch click */
    playClick() {
      this.unlock();
      const ctx = this.audio.context;
      const sfx = this.audio.sfxGain;
      if (!ctx || !sfx || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      this.playTone(1200, "triangle", now, 0.03, 0.18, sfx, 2e-3);
      this.playTone(420, "sine", now + 6e-3, 0.035, 0.14, sfx, 2e-3);
    }
    /** Metallic patch-clip snap when placing movable parentheses */
    playBracketSnap() {
      this.unlock();
      const ctx = this.audio.context;
      const sfx = this.audio.sfxGain;
      if (!ctx || !sfx || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      this.playTone(880, "square", now, 0.04, 0.09, sfx, 2e-3);
      this.playTone(1320, "triangle", now + 0.025, 0.06, 0.13, sfx, 2e-3);
    }
    /** Valid PEMDAS operation pulse + harmonic pitch climb */
    playValidPulse(comboStep = 0) {
      this.unlock();
      const ctx = this.audio.context;
      const sfx = this.audio.sfxGain;
      if (!ctx || !sfx || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const scale = [329.63, 392, 440, 523.25, 587.33, 659.25, 783.99];
      const base = scale[comboStep % scale.length];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(base * 0.5, now);
      osc.frequency.exponentialRampToValueAtTime(base, now + 0.12);
      g.gain.setValueAtTime(1e-3, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.02);
      g.gain.exponentialRampToValueAtTime(1e-4, now + 0.24);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2200;
      osc.connect(lp);
      lp.connect(g);
      g.connect(sfx);
      osc.start(now);
      osc.stop(now + 0.26);
      this.playTone(base * 2, "sine", now + 0.06, 0.22, 0.16, sfx, 5e-3);
    }
    /** Short-circuit spark buzz + crackle */
    playShortCircuit() {
      this.unlock();
      const ctx = this.audio.context;
      const sfx = this.audio.sfxGain;
      if (!ctx || !sfx || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      for (const detune of [-14, 17]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(165 + detune, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.34);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(1e-4, now + 0.36);
        osc.connect(g);
        g.connect(sfx);
        osc.start(now);
        osc.stop(now + 0.38);
      }
      this.playNoiseTick(now, 0.18, 0.22, 1800, sfx);
    }
    /** Voltage spike erratic flicker chirp */
    playSpikeGlitch() {
      const ctx = this.audio.context;
      const sfx = this.audio.sfxGain;
      if (!ctx || !sfx || this.audio.isMuted() || ctx.state !== "running") return;
      const now = ctx.currentTime;
      this.playTone(1480, "square", now, 0.035, 0.045, sfx, 1e-3);
      this.playTone(990, "square", now + 0.035, 0.04, 0.035, sfx, 1e-3);
    }
    /** Clean Patch Bonus / Circuit Power-Up harmonic synth chime */
    playCircuitComplete(cleanPatch) {
      this.unlock();
      const ctx = this.audio.context;
      const sfx = this.audio.sfxGain;
      if (!ctx || !sfx || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const notes = cleanPatch ? [440, 554.37, 659.25, 880, 1108.73] : [329.63, 392, 523.25, 659.25];
      notes.forEach((n, idx) => {
        this.playTone(n, "triangle", now + idx * 0.065, 0.42, 0.18, sfx, 8e-3);
        this.playTone(n * 0.5, "sine", now + idx * 0.065, 0.38, 0.11, sfx, 0.01);
      });
    }
    dispose() {
      this.stopSequencer();
      this.audio.dispose();
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/game/CircuitEngine.ts
  var _tokSeq = 0;
  function nextTokId(prefix = "t") {
    _tokSeq += 1;
    return `${prefix}_${_tokSeq}`;
  }
  function cloneTokens(tokens) {
    return tokens.map((t) => {
      if (t.type === "num") {
        return {
          ...t,
          spikeValues: t.spikeValues ? [...t.spikeValues] : void 0
        };
      }
      return { ...t };
    });
  }
  function computeDepths(tokens) {
    const depths = [];
    let depth = 0;
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.type === "open") {
        depth += 1;
        depths.push(depth);
      } else if (t.type === "close") {
        depths.push(depth);
        depth = Math.max(0, depth - 1);
      } else {
        depths.push(depth);
      }
    }
    return depths;
  }
  function getValidOperatorIndices(tokens) {
    const depths = computeDepths(tokens);
    let maxOpDepth = -1;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type === "op" && depths[i] > maxOpDepth) {
        maxOpDepth = depths[i];
      }
    }
    if (maxOpDepth < 0) return [];
    const spans = [];
    let currentSpan = [];
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.type === "op" && depths[i] === maxOpDepth) {
        currentSpan.push(i);
      } else if (depths[i] < maxOpDepth || t.type === "close" || t.type === "open") {
        if (currentSpan.length > 0) {
          spans.push(currentSpan);
          currentSpan = [];
        }
      }
    }
    if (currentSpan.length > 0) spans.push(currentSpan);
    const valid = [];
    for (const span of spans) {
      const firstMulDiv = span.find((idx) => {
        const tok = tokens[idx];
        return tok.type === "op" && (tok.op === "\xD7" || tok.op === "\xF7");
      });
      if (firstMulDiv !== void 0) {
        valid.push(firstMulDiv);
      } else if (span.length > 0) {
        valid.push(span[0]);
      }
    }
    return valid;
  }
  function diagnoseWrongOperator(tokens, clickedIdx) {
    const depths = computeDepths(tokens);
    let maxOpDepth = -1;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type === "op" && depths[i] > maxOpDepth) {
        maxOpDepth = depths[i];
      }
    }
    const clickedDepth = depths[clickedIdx] ?? 0;
    if (clickedDepth < maxOpDepth) {
      return "SHORT CIRCUIT! SOLVE INNERMOST ( ) [ ] { } FIRST";
    }
    const clickedTok = tokens[clickedIdx];
    if (clickedTok?.type === "op" && (clickedTok.op === "+" || clickedTok.op === "-")) {
      let spanStart = clickedIdx;
      while (spanStart > 0 && depths[spanStart - 1] >= maxOpDepth && tokens[spanStart - 1].type !== "open") {
        spanStart--;
      }
      let spanEnd = clickedIdx;
      while (spanEnd < tokens.length - 1 && depths[spanEnd + 1] >= maxOpDepth && tokens[spanEnd + 1].type !== "close") {
        spanEnd++;
      }
      for (let i = spanStart; i <= spanEnd; i++) {
        const t = tokens[i];
        if (t.type === "op" && (t.op === "\xD7" || t.op === "\xF7")) {
          return "SHORT CIRCUIT! SOLVE \xD7 / \xF7 BEFORE + / -";
        }
      }
    }
    return "SHORT CIRCUIT! EVALUATE SAME-TIER OPS LEFT TO RIGHT";
  }
  function evalBinary(a, op, b) {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "\xD7":
        return a * b;
      case "\xF7":
        if (b === 0) return null;
        return a / b;
    }
  }
  function applyOperator(tokens, opIdx) {
    const leftTok = tokens[opIdx - 1];
    const opTok = tokens[opIdx];
    const rightTok = tokens[opIdx + 1];
    if (!leftTok || !rightTok || leftTok.type !== "num" || opTok.type !== "op" || rightTok.type !== "num") {
      return null;
    }
    const rawResult = evalBinary(leftTok.value, opTok.op, rightTok.value);
    if (rawResult === null || !Number.isFinite(rawResult)) return null;
    const result = Number.isInteger(rawResult) ? rawResult : Math.round(rawResult * 100) / 100;
    const next = cloneTokens(tokens);
    const resToken = {
      type: "num",
      id: nextTokId("res"),
      value: result,
      isEvaluated: true
    };
    next.splice(opIdx - 1, 3, resToken);
    let resIdx = opIdx - 1;
    let strippedBrackets = 0;
    while (resIdx > 0 && resIdx < next.length - 1 && next[resIdx - 1].type === "open" && next[resIdx + 1].type === "close") {
      next.splice(resIdx + 1, 1);
      next.splice(resIdx - 1, 1);
      resIdx -= 1;
      strippedBrackets += 1;
    }
    return {
      nextTokens: next,
      leftVal: leftTok.value,
      rightVal: rightTok.value,
      op: opTok.op,
      result,
      resultIndex: resIdx,
      strippedBrackets
    };
  }
  function buildPatchedTokens(numbers, ops, openNumIdx, closeNumIdx, spike) {
    const tokens = [];
    for (let i = 0; i < numbers.length; i++) {
      if (i === openNumIdx) {
        tokens.push({ type: "open", id: nextTokId("po"), bracket: "(" });
      }
      const isSpike = spike && spike.numIndex === i;
      tokens.push({
        type: "num",
        id: nextTokId("pn"),
        value: isSpike ? spike.values[spike.currentIdx % spike.values.length] : numbers[i],
        spikeValues: isSpike ? [...spike.values] : void 0,
        spikeIndex: isSpike ? spike.currentIdx : void 0
      });
      if (i === closeNumIdx) {
        tokens.push({ type: "close", id: nextTokId("pc"), bracket: ")" });
      }
      if (i < ops.length) {
        tokens.push({ type: "op", id: nextTokId("pop"), op: ops[i] });
      }
    }
    return tokens;
  }
  function evaluateTokensFull(tokens) {
    let cur = cloneTokens(tokens);
    const steps = [];
    let guard = 0;
    while (cur.length > 1 && guard < 30) {
      guard += 1;
      const valid = getValidOperatorIndices(cur);
      if (valid.length === 0) return { value: null, steps };
      const opIdx = valid[0];
      const step = applyOperator(cur, opIdx);
      if (!step) return { value: null, steps };
      steps.push({ opIdx, result: step.result, snapshot: step.nextTokens });
      cur = step.nextTokens;
    }
    if (cur.length === 1 && cur[0].type === "num") {
      return { value: cur[0].value, steps };
    }
    return { value: null, steps };
  }
  function parseExpression(expr, spikes) {
    const parts = expr.trim().split(/\s+/);
    const tokens = [];
    let numCounter = 0;
    for (const part of parts) {
      if (part === "(" || part === "[" || part === "{") {
        tokens.push({ type: "open", id: nextTokId("o"), bracket: part });
      } else if (part === ")" || part === "]" || part === "}") {
        tokens.push({ type: "close", id: nextTokId("c"), bracket: part });
      } else if (part === "+" || part === "-" || part === "\xD7" || part === "\xF7") {
        tokens.push({ type: "op", id: nextTokId("op"), op: part });
      } else {
        const val = Number(part);
        const spikeVals = spikes?.[numCounter];
        tokens.push({
          type: "num",
          id: nextTokId("n"),
          value: spikeVals ? spikeVals[0] : val,
          spikeValues: spikeVals ? [...spikeVals] : void 0,
          spikeIndex: spikeVals ? 0 : void 0
        });
        numCounter += 1;
      }
    }
    return tokens;
  }

  // src/game/Levels.ts
  var OSCILLATOR_LAYERS = [
    { name: "SUB BASS", short: "SUB", color: 61695 },
    { name: "WARM SAW", short: "SAW", color: 16754740 },
    { name: "DETUNED PAD", short: "PAD", color: 3800968 },
    { name: "ARP PULSE", short: "ARP", color: 16732120 },
    { name: "RETRO LEAD", short: "LEAD", color: 16769095 },
    { name: "HARMONIC DRV", short: "DRV", color: 8086015 }
  ];
  function createCuratedLevels() {
    return [
      {
        id: 1,
        title: "CIRCUIT 01 // POWER RAIL",
        subtitle: "SEQUENCE MODE \u2014 MULTIPLY BEFORE ADD",
        mode: "sequence",
        oscillatorUnlock: 0,
        oscillatorName: "SUB BASS",
        tokens: parseExpression("4 + 3 \xD7 2"),
        hint: "Tap \xD7 before + to power up the Sub Bass oscillator."
      },
      {
        id: 2,
        title: "CIRCUIT 02 // PAREN GATE",
        subtitle: "SEQUENCE MODE \u2014 PARENTHESES FIRST",
        mode: "sequence",
        oscillatorUnlock: 1,
        oscillatorName: "WARM SAW",
        tokens: parseExpression("( 4 + 3 ) \xD7 2"),
        hint: "Solve inside ( ) first \u2014 notice how grouping changes the output!"
      },
      {
        id: 3,
        title: "CIRCUIT 03 // VOLTAGE PATCH",
        subtitle: "PATCH MODE \u2014 PLACE ( ) TO HIT TARGET",
        mode: "patch",
        oscillatorUnlock: 2,
        oscillatorName: "DETUNED PAD",
        patchNumbers: [2, 6, 3, 4],
        patchOps: ["+", "\xD7", "-"],
        targetVoltage: 20,
        initialParen: [1, 2],
        hint: "Move ( ) around two or more numbers to reach 20V, then press TEST PATCH."
      },
      {
        id: 4,
        title: "CIRCUIT 04 // SIGNAL FLOW",
        subtitle: "SEQUENCE MODE \u2014 LEFT TO RIGHT \xD7 AND \xF7",
        mode: "sequence",
        oscillatorUnlock: 3,
        oscillatorName: "ARP PULSE",
        tokens: parseExpression("24 \xF7 6 \xD7 2 + 5 - 3"),
        hint: "\xF7 and \xD7 share the same tier \u2014 always solve left to right!"
      },
      {
        id: 5,
        title: "CIRCUIT 05 // BRACKET BUS",
        subtitle: "SEQUENCE MODE \u2014 NESTED [ ] AND ( )",
        mode: "sequence",
        oscillatorUnlock: 4,
        oscillatorName: "RETRO LEAD",
        tokens: parseExpression("[ 18 - ( 4 + 2 ) ] \xF7 3 + 5"),
        hint: "Work outward from the innermost ( ) into [ ] brackets."
      },
      {
        id: 6,
        title: "CIRCUIT 06 // CAPACITOR PATCH",
        subtitle: "PATCH MODE \u2014 REROUTE THE DIVIDER",
        mode: "patch",
        oscillatorUnlock: 5,
        oscillatorName: "HARMONIC DRV",
        patchNumbers: [8, 12, 4, 2],
        patchOps: ["+", "\xF7", "\xD7"],
        targetVoltage: 10,
        initialParen: [2, 3],
        hint: "Wrap the addition in ( ) so it divides cleanly by 4."
      },
      {
        id: 7,
        title: "CIRCUIT 07 // TRIPLE NEST",
        subtitle: "SEQUENCE MODE \u2014 BRACES { }, BRACKETS [ ], PARENS ( )",
        mode: "sequence",
        tokens: parseExpression("{ 2 \xD7 [ 5 + ( 9 - 3 ) ] } - 4"),
        hint: "Deepest first: ( ) then [ ] then { }, then finish outside."
      },
      {
        id: 8,
        title: "CIRCUIT 08 // VOLTAGE SPIKE",
        subtitle: "SEQUENCE MODE \u2014 ERRATIC CAPACITOR DETECTED",
        mode: "sequence",
        tokens: parseExpression("( 16 \xF7 4 + 2 ) \xD7 3 - 5", { 3: [3, 4, 2] }),
        hint: "Watch the flickering Voltage Spike node \u2014 math adapts to its live value!"
      },
      {
        id: 9,
        title: "CIRCUIT 09 // PHASE INVERTER",
        subtitle: "PATCH MODE \u2014 PRECISION TARGET VOLTAGE",
        mode: "patch",
        patchNumbers: [36, 6, 3, 2, 4],
        patchOps: ["\xF7", "+", "\xD7", "-"],
        targetVoltage: 4,
        initialParen: [0, 1],
        hint: "Find which grouping turns 36 \xF7 ... into an exact 4V output."
      },
      {
        id: 10,
        title: "CIRCUIT 10 // MASTER SYNTH",
        subtitle: "FINALE \u2014 FULL GROUPING + VOLTAGE SPIKE",
        mode: "sequence",
        tokens: parseExpression("{ [ ( 7 + 5 ) \xF7 3 ] \xD7 4 + 6 } \xF7 2", { 4: [6, 8, 4] }),
        hint: "Mastery test: ( ) -> [ ] -> { } while adapting to the flickering spike!"
      }
    ];
  }
  function generateEndlessLevel(levelNum) {
    const isPatch = levelNum % 3 === 0;
    if (isPatch) {
      const templates = [
        { nums: [5, 7, 3, 6], ops: ["+", "\xD7", "-"], sol: [0, 1], init: [1, 2] },
        { nums: [40, 5, 3, 2], ops: ["\xF7", "+", "\xD7"], sol: [1, 2], init: [0, 1] },
        { nums: [3, 9, 4, 2], ops: ["+", "\xF7", "\xD7"], sol: [0, 1], init: [2, 3] },
        { nums: [24, 2, 4, 3], ops: ["\xF7", "+", "\xD7"], sol: [1, 2], init: [0, 1] },
        { nums: [6, 4, 5, 2], ops: ["+", "\xD7", "-"], sol: [0, 1], init: [2, 3] }
      ];
      const tpl2 = templates[(levelNum - 1) % templates.length];
      const solTokens = buildPatchedTokens(tpl2.nums, tpl2.ops, tpl2.sol[0], tpl2.sol[1]);
      const evaluated = evaluateTokensFull(solTokens);
      const target = evaluated.value ?? 12;
      return {
        id: levelNum,
        title: `ENDLESS #${levelNum} // PATCH LAB`,
        subtitle: "PATCH MODE \u2014 ALIGN ( ) TO TARGET VOLTAGE",
        mode: "patch",
        patchNumbers: [...tpl2.nums],
        patchOps: [...tpl2.ops],
        targetVoltage: target,
        initialParen: [...tpl2.init],
        hint: `Place ( ) to route the circuit to exactly ${target}V.`
      };
    }
    const seqTemplates = [
      { expr: "{ [ ( 8 + 4 ) \xF7 2 ] \xD7 3 } - 5", spikes: { 3: [3, 4, 2] } },
      { expr: "[ 30 \xF7 ( 2 + 3 ) + 4 ] \xD7 2", spikes: { 4: [2, 3, 5] } },
      { expr: "( 9 - 4 ) \xD7 ( 12 \xF7 3 + 2 )", spikes: { 4: [2, 5, 1] } },
      { expr: "{ 3 \xD7 [ 14 - ( 2 \xD7 4 ) ] } \xF7 3", spikes: { 0: [3, 6, 9] } }
    ];
    const tpl = seqTemplates[(levelNum - 1) % seqTemplates.length];
    return {
      id: levelNum,
      title: `ENDLESS #${levelNum} // OVERDRIVE`,
      subtitle: "SEQUENCE MODE \u2014 VOLTAGE SPIKE ACTIVE",
      mode: "sequence",
      tokens: parseExpression(tpl.expr, tpl.spikes),
      hint: "Solve innermost grouping first, then \xD7 / \xF7 left to right, then + / -."
    };
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser.default.Scene {
    synth;
    saveData = { highScore: 0, maxLevelReached: 1, bestStreak: 0 };
    bgImage;
    traceGfx;
    pulseGfx;
    uiContainer;
    leftKnob;
    rightKnob;
    pulseTime = 0;
    _starting = false;
    resizeHandler;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this._starting = false;
    }
    preload() {
      if (!this.textures.exists("pcb_board")) {
        this.load.image("pcb_board", "assets/backgrounds/pcb_board.png");
      }
      if (!this.textures.exists("bakelite_knob")) {
        this.load.image("bakelite_knob", "assets/sprites/bakelite_knob.png");
      }
      if (!this.textures.exists("circuit_socket")) {
        this.load.image("circuit_socket", "assets/sprites/circuit_socket.png");
      }
    }
    create() {
      this._starting = false;
      this.synth = this.registry.get("synth");
      this.pulseTime = 0;
      if (window.game) {
        window.game.state.screen = "title";
      }
      this.bgImage = this.add.image(0, 0, "pcb_board").setOrigin(0.5);
      this.traceGfx = this.add.graphics();
      this.pulseGfx = this.add.graphics();
      this.uiContainer = this.add.container(0, 0);
      this.leftKnob = this.add.image(0, 0, "bakelite_knob").setOrigin(0.5);
      this.rightKnob = this.add.image(0, 0, "bakelite_knob").setOrigin(0.5);
      this.buildLayout(this.scale.width, this.scale.height);
      loadState("pemdas_circuit_save_v1", {
        highScore: 0,
        maxLevelReached: 1,
        bestStreak: 0
      }).then((data) => {
        if (!this.scene.isActive("TitleScene")) return;
        this.saveData = data;
        this.buildLayout(this.scale.width, this.scale.height);
      });
      this.resizeHandler = (gameSize) => {
        if (!this.scene.isActive("TitleScene")) return;
        this.buildLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.input.keyboard?.removeAllListeners();
      });
    }
    buildLayout(w, h) {
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
      const compact = h < 480 || w < 640;
      const knobSize = compact ? 64 : Math.min(104, w * 0.085);
      const knobScale = knobSize / 256;
      this.leftKnob.setPosition(w * 0.14, h * 0.76).setScale(knobScale).setRotation(-0.45);
      this.rightKnob.setPosition(w * 0.86, h * 0.76).setScale(knobScale).setRotation(0.55);
      this.drawAmbientTraces(w, h);
      this.uiContainer.removeAll(true);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const panelW = Math.min(w - 36, compact ? 540 : 680);
      const panelH = Math.min(h - 32, compact ? 310 : 410);
      const plate = this.add.graphics();
      plate.fillStyle(593429, 0.86);
      plate.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
      plate.lineStyle(2, 13137203, 0.85);
      plate.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
      plate.lineStyle(1, 61695, 0.28);
      plate.strokeRoundedRect(cx - panelW / 2 + 6, cy - panelH / 2 + 6, panelW - 12, panelH - 12, 12);
      this.uiContainer.add(plate);
      const topBadge = this.add.text(cx, cy - panelH * 0.37, "ANALOG SYNTHESIS // GRADE 5 ORDER OF OPERATIONS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "11px" : "13px",
        color: "#ffaa44",
        letterSpacing: 1.5
      }).setOrigin(0.5);
      this.uiContainer.add(topBadge);
      const titleSize = compact ? 30 : Math.min(50, Math.floor(w * 0.044));
      const title = this.add.text(cx, cy - panelH * 0.21, "PEMDAS CIRCUIT BOARD", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: `${titleSize}px`,
        color: "#00f0ff",
        stroke: "#041a24",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.uiContainer.add(title);
      const formulaY = cy - panelH * 0.03;
      const formulaText = this.add.text(cx, formulaY, "{ [ ( ) ] }  \u2192  \xD7  \xF7  \u2192  +  -", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "15px" : "20px",
        color: "#e8f6f8",
        backgroundColor: "#0e1926",
        padding: { x: 14, y: 6 }
      }).setOrigin(0.5);
      this.uiContainer.add(formulaText);
      const pitch = this.add.text(
        cx,
        cy + panelH * 0.11,
        "Tap operators in PEMDAS order or patch ( ) to hit target voltage.\nEach completed circuit powers up a live analog synth layer.",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "13px" : "16px",
          color: "#b7cdd6",
          align: "center",
          lineSpacing: 4,
          wordWrap: { width: panelW - 48 }
        }
      ).setOrigin(0.5);
      this.uiContainer.add(pitch);
      const btnW = compact ? 220 : 270;
      const btnH = compact ? 48 : 58;
      const btnY = cy + panelH * 0.28;
      const btnContainer = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (hovered) => {
        btnBg.clear();
        btnBg.fillStyle(hovered ? 61695 : 736073, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
        btnBg.lineStyle(2.5, hovered ? 16777215 : 61695, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      };
      drawBtn(false);
      const btnLabel = this.add.text(0, 0, "\u26A1 POWER ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "24px",
        color: "#e8ffff"
      }).setOrigin(0.5);
      btnContainer.add([btnBg, btnLabel]);
      btnContainer.setSize(btnW, btnH);
      btnContainer.setInteractive({ useHandCursor: true });
      btnContainer.on("pointerover", () => {
        drawBtn(true);
        btnLabel.setColor("#05141c");
      });
      btnContainer.on("pointerout", () => {
        drawBtn(false);
        btnLabel.setColor("#e8ffff");
      });
      btnContainer.on("pointerdown", () => {
        this.startGame();
      });
      this.uiContainer.add(btnContainer);
      const footY = cy + panelH * 0.42;
      const hsStr = this.saveData.highScore > 0 ? `HIGH SCORE: ${this.saveData.highScore}  \u2022  BEST STREAK: ${this.saveData.bestStreak}` : "6 ANALOG OSCILLATORS READY  \u2022  10 CIRCUITS + ENDLESS LAB";
      const footer = this.add.text(cx, footY, hsStr, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "11px" : "12px",
        color: "#7da3b0"
      }).setOrigin(0.5);
      this.uiContainer.add(footer);
      const ledSpacing = compact ? 54 : 74;
      const ledStartX = cx - (OSCILLATOR_LAYERS.length - 1) * ledSpacing / 2;
      const ledY = cy - panelH / 2 - (compact ? 18 : 26);
      if (ledY > 22) {
        OSCILLATOR_LAYERS.forEach((osc, i) => {
          const lx = ledStartX + i * ledSpacing;
          const dot = this.add.circle(lx, ledY - 4, 4.5, osc.color, 0.95);
          const lbl = this.add.text(lx, ledY + 8, osc.short, {
            fontFamily: "SpaceMono, monospace",
            fontSize: compact ? "9px" : "10px",
            color: "#9ec2cf"
          }).setOrigin(0.5);
          this.uiContainer.add([dot, lbl]);
        });
      }
    }
    drawAmbientTraces(w, h) {
      this.traceGfx.clear();
      this.traceGfx.lineStyle(2.5, 13137203, 0.42);
      this.traceGfx.beginPath();
      this.traceGfx.moveTo(w * 0.06, h * 0.26);
      this.traceGfx.lineTo(w * 0.14, h * 0.26);
      this.traceGfx.lineTo(w * 0.18, h * 0.36);
      this.traceGfx.lineTo(w * 0.18, h * 0.66);
      this.traceGfx.lineTo(w * 0.14, h * 0.76);
      this.traceGfx.strokePath();
      this.traceGfx.beginPath();
      this.traceGfx.moveTo(w * 0.94, h * 0.26);
      this.traceGfx.lineTo(w * 0.86, h * 0.26);
      this.traceGfx.lineTo(w * 0.82, h * 0.36);
      this.traceGfx.lineTo(w * 0.82, h * 0.66);
      this.traceGfx.lineTo(w * 0.86, h * 0.76);
      this.traceGfx.strokePath();
    }
    startGame() {
      if (this._starting) return;
      this._starting = true;
      this.synth.unlock();
      this.synth.playClick();
      this.synth.playValidPulse(2);
      this.scene.start("GameScene", { levelIndex: 0, score: 0, cleanStreak: 0, isEndless: false });
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.pulseTime += dt;
      if (this.leftKnob && this.rightKnob) {
        this.leftKnob.setRotation(-0.45 + Math.sin(this.pulseTime * 1.1) * 0.22);
        this.rightKnob.setRotation(0.55 + Math.cos(this.pulseTime * 0.9) * 0.22);
      }
      const w = this.scale.width;
      const h = this.scale.height;
      this.pulseGfx.clear();
      const t = this.pulseTime * 0.55 % 1;
      const py = import_phaser.default.Math.Linear(h * 0.28, h * 0.72, t);
      this.pulseGfx.fillStyle(61695, 0.85);
      this.pulseGfx.fillCircle(w * 0.18, py, 4.5);
      this.pulseGfx.fillStyle(16755251, 0.85);
      this.pulseGfx.fillCircle(w * 0.82, h - py, 4.5);
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser2.default.Scene {
    synth;
    levels = [];
    currentLevelIndex = 0;
    currentLevel;
    isEndless = false;
    // Circuit state
    tokens = [];
    faults = 0;
    score = 0;
    cleanStreak = 0;
    totalCleanPatches = 0;
    stepCombo = 0;
    isAnimatingStep = false;
    isLevelCleared = false;
    isHelpOpen = false;
    isVictoryOpen = false;
    // Patch mode state
    patchOpenIdx = 0;
    patchCloseIdx = 1;
    patchSelectPendingStart = null;
    // Voltage spike state
    spikeTimer = 0;
    spikeInterval = 2.7;
    // seconds between erratic value flickers
    spikeWarningActive = false;
    // Audio knob state
    filterKnobVal = 0.55;
    gainKnobVal = 0.72;
    activeDragKnob = null;
    dragStartY = 0;
    dragStartVal = 0;
    // Display objects
    bgImage;
    traceGfx;
    fxGfx;
    hudContainer;
    boardContainer;
    rackContainer;
    modalContainer;
    // HUD dynamic text refs
    diagnosticText;
    diagnosticBg;
    diagnosticColor = 61695;
    diagnosticMsg = "";
    targetValText;
    scoreValText;
    streakValText;
    muteBtnText;
    filterKnobSprite;
    gainKnobSprite;
    oscLedDots = [];
    nodeItems = [];
    sparks = [];
    pulses = [];
    elapsed = 0;
    saveData = { highScore: 0, maxLevelReached: 1, bestStreak: 0 };
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      this.levels = createCuratedLevels();
      this.currentLevelIndex = data?.levelIndex ?? 0;
      this.score = data?.score ?? 0;
      this.cleanStreak = data?.cleanStreak ?? 0;
      this.isEndless = data?.isEndless ?? false;
      this.totalCleanPatches = 0;
      this.isAnimatingStep = false;
      this.isLevelCleared = false;
      this.isHelpOpen = false;
      this.isVictoryOpen = false;
      this.sparks = [];
      this.pulses = [];
      this.activeDragKnob = null;
      this.diagnosticText = void 0;
      this.diagnosticBg = void 0;
      this.targetValText = void 0;
      this.scoreValText = void 0;
      this.streakValText = void 0;
      this.muteBtnText = void 0;
      this.filterKnobSprite = void 0;
      this.gainKnobSprite = void 0;
      this.oscLedDots = [];
      this.nodeItems = [];
    }
    create() {
      this.synth = this.registry.get("synth");
      this.synth.unlock();
      this.bgImage = this.add.image(0, 0, "pcb_board").setOrigin(0.5);
      this.traceGfx = this.add.graphics();
      this.boardContainer = this.add.container(0, 0);
      this.fxGfx = this.add.graphics();
      this.hudContainer = this.add.container(0, 0);
      this.rackContainer = this.add.container(0, 0);
      this.modalContainer = this.add.container(0, 0);
      loadState("pemdas_circuit_save_v1", {
        highScore: 0,
        maxLevelReached: 1,
        bestStreak: 0
      }).then((d) => {
        this.saveData = d;
      });
      this.input.on("pointermove", (ptr) => {
        if (!this.activeDragKnob) return;
        const dy = this.dragStartY - ptr.y;
        const nextVal = import_phaser2.default.Math.Clamp(this.dragStartVal + dy / 110, 0, 1);
        if (this.activeDragKnob === "filter") {
          this.filterKnobVal = nextVal;
          this.synth.setFilterKnob(nextVal);
          this.filterKnobSprite?.setRotation(import_phaser2.default.Math.Linear(-2.2, 2.2, nextVal));
        } else {
          this.gainKnobVal = nextVal;
          this.synth.setVolumeKnob(nextVal);
          this.gainKnobSprite?.setRotation(import_phaser2.default.Math.Linear(-2.2, 2.2, nextVal));
        }
      });
      this.input.on("pointerup", () => {
        this.activeDragKnob = null;
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (!this.isHelpOpen && !this.isVictoryOpen && !this.isLevelCleared) {
          this.resetCurrentCircuit(true);
        }
      });
      this.input.keyboard?.on("keydown-H", () => {
        this.toggleHelpModal();
      });
      this.input.keyboard?.on("keydown-M", () => {
        this.toggleMute();
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.isLevelCleared && !this.isVictoryOpen) {
          this.advanceToNextLevel();
        } else if (this.currentLevel?.mode === "patch" && !this.isAnimatingStep && !this.isHelpOpen) {
          this.runPatchTest();
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.isLevelCleared && !this.isVictoryOpen) {
          this.advanceToNextLevel();
        } else if (this.currentLevel?.mode === "patch" && !this.isAnimatingStep && !this.isHelpOpen) {
          this.runPatchTest();
        }
      });
      this.resizeHandler = () => {
        if (!this.scene.isActive("GameScene")) return;
        this.relayoutAll();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.input.keyboard?.removeAllListeners();
      });
      this.bindGameHandleHooks();
      this.loadLevel(this.currentLevelIndex);
    }
    bindGameHandleHooks() {
      if (!window.game) return;
      window.game.startLevel = (levelNum) => {
        this.isEndless = levelNum > this.levels.length;
        this.loadLevel(Math.max(0, levelNum - 1));
      };
      window.game.getValidOps = () => getValidOperatorIndices(this.tokens);
      window.game.tapOp = (tokenIndex) => {
        if (this.currentLevel.mode !== "sequence" || this.isAnimatingStep || this.isLevelCleared) {
          return false;
        }
        this.handleSequenceOperatorTap(tokenIndex);
        return true;
      };
    }
    syncWindowState() {
      if (!window.game) return;
      const evalNow = evaluateTokensFull(this.tokens);
      window.game.state = {
        screen: this.isVictoryOpen ? "victory" : "playing",
        score: this.score,
        lives: Math.max(0, 3 - this.faults),
        level: this.currentLevelIndex + 1,
        totalLevels: this.levels.length,
        mode: this.currentLevel?.mode ?? "sequence",
        faults: this.faults,
        cleanStreak: this.cleanStreak,
        oscillatorsActive: this.synth.getActiveLayers(),
        targetVoltage: this.currentLevel?.targetVoltage ?? evalNow.value,
        currentVoltage: evalNow.value,
        isEndless: this.isEndless,
        player: {
          x: Math.round(this.scale.width * 0.5),
          y: Math.round(this.scale.height * 0.5)
        }
      };
    }
    loadLevel(index) {
      this.currentLevelIndex = index;
      if (index < this.levels.length) {
        this.currentLevel = this.levels[index];
        this.isEndless = false;
      } else {
        this.currentLevel = generateEndlessLevel(index + 1);
        this.isEndless = true;
      }
      this.faults = 0;
      this.stepCombo = 0;
      this.isAnimatingStep = false;
      this.isLevelCleared = false;
      this.isVictoryOpen = false;
      this.patchSelectPendingStart = null;
      this.spikeTimer = 0;
      this.spikeWarningActive = false;
      this.modalContainer.removeAll(true);
      const activeLayers = Math.min(6, Math.max(1, index + 1));
      this.synth.setActiveLayers(activeLayers);
      this.resetTokensFromLevel();
      this.setDiagnostic(this.currentLevel.hint, 61695);
      this.relayoutAll();
      this.syncWindowState();
    }
    resetTokensFromLevel() {
      if (this.currentLevel.mode === "sequence" && this.currentLevel.tokens) {
        this.tokens = cloneTokens(this.currentLevel.tokens);
      } else if (this.currentLevel.mode === "patch" && this.currentLevel.patchNumbers && this.currentLevel.patchOps) {
        const initP = this.currentLevel.initialParen ?? [0, 1];
        this.patchOpenIdx = initP[0];
        this.patchCloseIdx = initP[1];
        this.tokens = buildPatchedTokens(
          this.currentLevel.patchNumbers,
          this.currentLevel.patchOps,
          this.patchOpenIdx,
          this.patchCloseIdx
        );
      }
    }
    resetCurrentCircuit(playSfx) {
      if (playSfx) this.synth.playClick();
      this.isAnimatingStep = false;
      this.stepCombo = 0;
      this.patchSelectPendingStart = null;
      this.resetTokensFromLevel();
      this.setDiagnostic("CIRCUIT LINE RESET \u2014 READY FOR SIGNAL", 16755251);
      this.rebuildBoard();
      this.syncWindowState();
    }
    setDiagnostic(msg, color) {
      this.diagnosticMsg = msg;
      this.diagnosticColor = color;
      if (this.diagnosticText) {
        this.diagnosticText.setText(msg);
        this.diagnosticText.setColor("#" + color.toString(16).padStart(6, "0"));
      }
    }
    relayoutAll() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const sx = w / this.bgImage.width;
      const sy = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(sx, sy));
      this.rebuildHud();
      this.rebuildRack();
      this.rebuildBoard();
      if (this.isHelpOpen) {
        this.renderHelpModal();
      } else if (this.isVictoryOpen) {
        this.renderVictoryModal();
      } else if (this.isLevelCleared) {
        this.renderLevelCompleteModal();
      }
    }
    // ==================== TOP HUD ====================
    rebuildHud() {
      this.hudContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 720;
      const padX = compact ? 14 : 24;
      const topY = compact ? 10 : 16;
      const barH = compact ? 52 : 66;
      const bar = this.add.graphics();
      bar.fillStyle(593687, 0.9);
      bar.fillRoundedRect(padX, topY, w - padX * 2, barH, 10);
      bar.lineStyle(1.5, 13137203, 0.72);
      bar.strokeRoundedRect(padX, topY, w - padX * 2, barH, 10);
      this.hudContainer.add(bar);
      const midY = topY + barH * 0.5;
      const lvlStr = this.isEndless ? `ENDLESS #${this.currentLevelIndex + 1}` : `CIRCUIT ${String(this.currentLevelIndex + 1).padStart(2, "0")}/${this.levels.length}`;
      const modeColor = this.currentLevel.mode === "patch" ? "#ff4fd8" : "#00f0ff";
      const modeLabel = this.currentLevel.mode === "patch" ? "PATCH ( ) MODE" : "PEMDAS SEQUENCE";
      const lvlText = this.add.text(padX + 14, midY - (compact ? 9 : 11), lvlStr, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "14px" : "18px",
        color: "#ffffff"
      }).setOrigin(0, 0.5);
      const modeText = this.add.text(padX + 14, midY + (compact ? 10 : 12), modeLabel, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "10px" : "12px",
        color: modeColor
      }).setOrigin(0, 0.5);
      this.hudContainer.add([lvlText, modeText]);
      const centerX = w * 0.5 - (compact ? 16 : 24);
      const plateGap = compact ? 8 : 14;
      const plateW = compact ? 84 : 116;
      const plateH = compact ? 38 : 48;
      const makeLedPlate = (x, label, value, accent) => {
        const g = this.add.graphics();
        g.fillStyle(329998, 0.96);
        g.fillRoundedRect(x - plateW / 2, midY - plateH / 2, plateW, plateH, 6);
        g.lineStyle(1, 2507090, 0.9);
        g.strokeRoundedRect(x - plateW / 2, midY - plateH / 2, plateW, plateH, 6);
        this.hudContainer.add(g);
        const lbl = this.add.text(x, midY - plateH * 0.25, label, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "9px" : "10px",
          color: "#7da3b0"
        }).setOrigin(0.5);
        const val = this.add.text(x, midY + plateH * 0.19, value, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "14px" : "18px",
          color: accent
        }).setOrigin(0.5);
        this.hudContainer.add([lbl, val]);
        return val;
      };
      const targetDisplay = this.currentLevel.mode === "patch" ? `${this.currentLevel.targetVoltage}V` : `${evaluateTokensFull(this.tokens).value ?? "--"}V`;
      const targetLabel = this.currentLevel.mode === "patch" ? "TARGET" : "CIRCUIT";
      this.targetValText = makeLedPlate(
        centerX - (plateW + plateGap),
        targetLabel,
        targetDisplay,
        this.currentLevel.mode === "patch" ? "#ff4fd8" : "#39ff88"
      );
      this.scoreValText = makeLedPlate(centerX, "SCORE", String(this.score), "#00f0ff");
      this.streakValText = makeLedPlate(
        centerX + (plateW + plateGap),
        "CLEAN",
        `\xD7${this.cleanStreak}`,
        "#ffaa33"
      );
      const btnH = compact ? 38 : 44;
      const btnGap = compact ? 6 : 8;
      const rightEdge = w - padX - 10;
      const addHudBtn = (xRight, btnW, label, colorHex, onClick) => {
        const bx = xRight - btnW / 2;
        const c = this.add.container(bx, midY);
        const bg = this.add.graphics();
        const draw = (hi) => {
          bg.clear();
          bg.fillStyle(hi ? colorHex : 1055784, hi ? 0.9 : 0.95);
          bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 7);
          bg.lineStyle(1.5, colorHex, 0.9);
          bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 7);
        };
        draw(false);
        const txt = this.add.text(0, 0, label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "12px" : "13px",
          color: "#e8f6f8"
        }).setOrigin(0.5);
        c.add([bg, txt]);
        c.setSize(Math.max(44, btnW), Math.max(44, btnH));
        c.setInteractive({ useHandCursor: true });
        c.on("pointerover", () => {
          draw(true);
          txt.setColor("#071219");
        });
        c.on("pointerout", () => {
          draw(false);
          txt.setColor("#e8f6f8");
        });
        c.on("pointerdown", onClick);
        this.hudContainer.add(c);
        return txt;
      };
      const resetW = compact ? 52 : 64;
      const audioW = compact ? 52 : 66;
      const helpW = compact ? 66 : 84;
      addHudBtn(rightEdge, resetW, "RESET", 16755251, () => {
        if (!this.isHelpOpen && !this.isVictoryOpen && !this.isLevelCleared) {
          this.resetCurrentCircuit(true);
        }
      });
      this.muteBtnText = addHudBtn(
        rightEdge - resetW - btnGap,
        audioW,
        this.synth.isMuted() ? "MUTE" : "SFX ON",
        3800968,
        () => this.toggleMute()
      );
      addHudBtn(
        rightEdge - resetW - audioW - btnGap * 2,
        helpW,
        "PEMDAS",
        61695,
        () => this.toggleHelpModal()
      );
    }
    // ==================== BOTTOM ANALOG SYNTH RACK ====================
    rebuildRack() {
      this.rackContainer.removeAll(true);
      this.oscLedDots = [];
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 720;
      const padX = compact ? 14 : 24;
      const rackH = compact ? 74 : 96;
      const rackY = h - rackH - (compact ? 10 : 16);
      const plate = this.add.graphics();
      plate.fillStyle(593687, 0.92);
      plate.fillRoundedRect(padX, rackY, w - padX * 2, rackH, 10);
      plate.lineStyle(1.5, 13137203, 0.72);
      plate.strokeRoundedRect(padX, rackY, w - padX * 2, rackH, 10);
      this.rackContainer.add(plate);
      const oscStartX = padX + (compact ? 18 : 26);
      const oscSpacing = compact ? 38 : 50;
      const oscY = rackY + rackH * 0.58;
      const activeCount = this.synth.getActiveLayers();
      const oscHeader = this.add.text(oscStartX - 6, rackY + (compact ? 12 : 16), "OSCILLATOR LAYERS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "9px" : "11px",
        color: "#c87533"
      }).setOrigin(0, 0.5);
      this.rackContainer.add(oscHeader);
      OSCILLATOR_LAYERS.forEach((layer, idx) => {
        const lx = oscStartX + idx * oscSpacing + 10;
        const powered = idx < activeCount;
        const ring = this.add.circle(lx, oscY - 4, compact ? 9 : 11, 1450542, 1);
        ring.setStrokeStyle(1.5, powered ? layer.color : 3163476, 0.9);
        const dot = this.add.circle(
          lx,
          oscY - 4,
          compact ? 5.5 : 7,
          powered ? layer.color : 2043192,
          powered ? 1 : 0.6
        );
        const lbl = this.add.text(lx, oscY + (compact ? 16 : 20), layer.short, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "9px" : "10px",
          color: powered ? "#e6f4f1" : "#4f6573"
        }).setOrigin(0.5);
        this.rackContainer.add([ring, dot, lbl]);
        this.oscLedDots.push(dot);
      });
      const leftBlockEnd = oscStartX + OSCILLATOR_LAYERS.length * oscSpacing + 12;
      const rightKnobsW = compact ? 136 : 184;
      const diagX = leftBlockEnd;
      const diagW = Math.max(150, w - padX - rightKnobsW - diagX - 10);
      const diagH = rackH - (compact ? 18 : 24);
      const diagY = rackY + (rackH - diagH) / 2;
      this.diagnosticBg = this.add.graphics();
      this.diagnosticBg.fillStyle(330256, 0.96);
      this.diagnosticBg.fillRoundedRect(diagX, diagY, diagW, diagH, 8);
      this.diagnosticBg.lineStyle(1, 2507090, 0.9);
      this.diagnosticBg.strokeRoundedRect(diagX, diagY, diagW, diagH, 8);
      this.rackContainer.add(this.diagnosticBg);
      this.diagnosticText = this.add.text(diagX + diagW / 2, diagY + diagH / 2, this.diagnosticMsg, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "11px" : "13px",
        color: "#" + this.diagnosticColor.toString(16).padStart(6, "0"),
        align: "center",
        wordWrap: { width: diagW - 18 }
      }).setOrigin(0.5);
      this.rackContainer.add(this.diagnosticText);
      const knobSize = compact ? 44 : 58;
      const knobScale = knobSize / 256;
      const knobY = rackY + rackH * 0.43;
      const filterX = w - padX - rightKnobsW + (compact ? 34 : 46);
      const gainX = w - padX - (compact ? 34 : 46);
      const makeKnob = (x, label, which, val) => {
        const sprite = this.add.image(x, knobY, "bakelite_knob").setOrigin(0.5).setScale(knobScale).setRotation(import_phaser2.default.Math.Linear(-2.2, 2.2, val)).setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", (ptr) => {
          this.synth.unlock();
          this.synth.playClick();
          this.activeDragKnob = which;
          this.dragStartY = ptr.y;
          this.dragStartVal = which === "filter" ? this.filterKnobVal : this.gainKnobVal;
        });
        const txt = this.add.text(x, rackY + rackH - (compact ? 11 : 14), label, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "9px" : "10px",
          color: "#b89a7a"
        }).setOrigin(0.5);
        this.rackContainer.add([sprite, txt]);
        return sprite;
      };
      this.filterKnobSprite = makeKnob(filterX, "FILTER", "filter", this.filterKnobVal);
      this.gainKnobSprite = makeKnob(gainX, "GAIN", "gain", this.gainKnobVal);
    }
    // ==================== CIRCUIT BOARD WORKSPACE ====================
    rebuildBoard() {
      this.boardContainer.removeAll(true);
      this.nodeItems = [];
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 720;
      const topSafe = compact ? 72 : 94;
      const botSafe = h - (compact ? 94 : 122);
      const boardCy = (topSafe + botSafe) * 0.5 - (this.currentLevel.mode === "patch" ? compact ? 22 : 28 : 0);
      const subBanner = this.add.text(w * 0.5, topSafe + (compact ? 14 : 22), `${this.currentLevel.title}  \u2022  ${this.currentLevel.subtitle}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "11px" : "13px",
        color: "#88b4c4"
      }).setOrigin(0.5);
      this.boardContainer.add(subBanner);
      const maxAvailW = w - (compact ? 44 : 96);
      const weights = this.tokens.map((t) => t.type === "open" || t.type === "close" ? 0.58 : 1);
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      const gapPx = compact ? 6 : 10;
      const totalGaps = Math.max(0, this.tokens.length - 1) * gapPx;
      const baseSize = import_phaser2.default.Math.Clamp(
        (maxAvailW - totalGaps) / Math.max(1, totalWeight),
        compact ? 40 : 48,
        compact ? 68 : 88
      );
      const slotWidths = weights.map((wt) => baseSize * wt);
      const totalRowW = slotWidths.reduce((a, b) => a + b, 0) + totalGaps;
      let curX = (w - totalRowW) * 0.5;
      this.traceGfx.clear();
      const traceY = boardCy;
      this.traceGfx.lineStyle(6, 3875344, 0.9);
      this.traceGfx.beginPath();
      this.traceGfx.moveTo(Math.max(24, curX - 32), traceY);
      this.traceGfx.lineTo(Math.min(w - 24, curX + totalRowW + 32), traceY);
      this.traceGfx.strokePath();
      this.traceGfx.lineStyle(2.5, 15239996, 0.85);
      this.traceGfx.beginPath();
      this.traceGfx.moveTo(Math.max(24, curX - 32), traceY);
      this.traceGfx.lineTo(Math.min(w - 24, curX + totalRowW + 32), traceY);
      this.traceGfx.strokePath();
      const leftTermX = Math.max(24, curX - 32);
      const rightTermX = Math.min(w - 24, curX + totalRowW + 32);
      this.traceGfx.fillStyle(61695, 1);
      this.traceGfx.fillCircle(leftTermX, traceY, 6);
      this.traceGfx.fillStyle(3800968, 1);
      this.traceGfx.fillCircle(rightTermX, traceY, 6);
      let numOrdinal = 0;
      this.tokens.forEach((tok, idx) => {
        const slotW = slotWidths[idx];
        const cx = curX + slotW * 0.5;
        curX += slotW + gapPx;
        const nodeContainer = this.add.container(cx, boardCy);
        if (tok.type === "open" || tok.type === "close") {
          const bColor = tok.bracket === "(" || tok.bracket === ")" ? "#00f0ff" : tok.bracket === "[" || tok.bracket === "]" ? "#ffaa33" : "#ff4fd8";
          const bHex = tok.bracket === "(" || tok.bracket === ")" ? 61695 : tok.bracket === "[" || tok.bracket === "]" ? 16755251 : 16732120;
          const plate = this.add.graphics();
          plate.fillStyle(463387, 0.85);
          plate.fillRoundedRect(-slotW * 0.44, -baseSize * 0.52, slotW * 0.88, baseSize * 1.04, 8);
          plate.lineStyle(2, bHex, 0.9);
          plate.strokeRoundedRect(-slotW * 0.44, -baseSize * 0.52, slotW * 0.88, baseSize * 1.04, 8);
          const sym = this.add.text(0, -2, tok.bracket, {
            fontFamily: "SpaceMono, monospace",
            fontSize: `${Math.round(baseSize * 0.62)}px`,
            color: bColor
          }).setOrigin(0.5);
          nodeContainer.add([plate, sym]);
          this.boardContainer.add(nodeContainer);
          this.nodeItems.push({ index: idx, x: cx, y: boardCy, size: slotW, token: tok, container: nodeContainer, textObj: sym });
        } else if (tok.type === "num") {
          const myNumOrd = numOrdinal;
          numOrdinal += 1;
          const socket = this.add.image(0, 0, "circuit_socket").setOrigin(0.5).setScale(baseSize * 1.04 / 256);
          const isSpike = Boolean(tok.spikeValues && tok.spikeValues.length > 1);
          const ringGfx = this.add.graphics();
          if (isSpike) {
            ringGfx.lineStyle(2.5, 16732120, 0.95);
            ringGfx.strokeRoundedRect(-baseSize * 0.5, -baseSize * 0.5, baseSize, baseSize, 10);
          } else if (tok.isEvaluated) {
            ringGfx.lineStyle(2.5, 3800968, 0.95);
            ringGfx.strokeRoundedRect(-baseSize * 0.5, -baseSize * 0.5, baseSize, baseSize, 10);
          }
          const valStr = String(tok.value);
          const fontSize = valStr.length >= 3 ? Math.round(baseSize * 0.34) : Math.round(baseSize * 0.42);
          const txt = this.add.text(0, 0, valStr, {
            fontFamily: "SpaceMono, monospace",
            fontSize: `${fontSize}px`,
            color: isSpike ? "#ff8ef0" : tok.isEvaluated ? "#5dff9f" : "#e9faff"
          }).setOrigin(0.5);
          nodeContainer.add([socket, ringGfx, txt]);
          if (isSpike) {
            const badge = this.add.text(0, -baseSize * 0.64, "\u26A1SPIKE", {
              fontFamily: "SpaceMono, monospace",
              fontSize: compact ? "9px" : "11px",
              color: "#ff66e0",
              backgroundColor: "#1a0a1f",
              padding: { x: 4, y: 2 }
            }).setOrigin(0.5);
            nodeContainer.add(badge);
          }
          if (this.currentLevel.mode === "patch" && !this.isAnimatingStep && !this.isLevelCleared) {
            const hitSize = Math.max(44, baseSize);
            nodeContainer.setSize(hitSize, hitSize);
            nodeContainer.setInteractive({ useHandCursor: true });
            nodeContainer.on("pointerdown", () => {
              this.handlePatchNumberTap(myNumOrd);
            });
            if (this.patchSelectPendingStart === myNumOrd) {
              ringGfx.lineStyle(3, 61695, 1);
              ringGfx.strokeRoundedRect(-baseSize * 0.52, -baseSize * 0.52, baseSize * 1.04, baseSize * 1.04, 10);
            }
          }
          this.boardContainer.add(nodeContainer);
          this.nodeItems.push({
            index: idx,
            x: cx,
            y: boardCy,
            size: baseSize,
            token: tok,
            container: nodeContainer,
            textObj: txt,
            ringGfx
          });
        } else if (tok.type === "op") {
          const isSeq = this.currentLevel.mode === "sequence";
          const opSize = baseSize * 0.88;
          const opBg = this.add.graphics();
          const drawOp = (hovered) => {
            opBg.clear();
            opBg.fillStyle(hovered ? 61695 : 1450542, 0.96);
            opBg.fillRoundedRect(-opSize / 2, -opSize / 2, opSize, opSize, 14);
            opBg.lineStyle(2.5, hovered ? 16777215 : isSeq ? 16754740 : 6059914, 1);
            opBg.strokeRoundedRect(-opSize / 2, -opSize / 2, opSize, opSize, 14);
          };
          drawOp(false);
          const opTxt = this.add.text(0, -1, tok.op, {
            fontFamily: "ChakraPetch, sans-serif",
            fontSize: `${Math.round(baseSize * 0.48)}px`,
            color: isSeq ? "#ffd27d" : "#9bb4c2"
          }).setOrigin(0.5);
          nodeContainer.add([opBg, opTxt]);
          if (isSeq && !this.isAnimatingStep && !this.isLevelCleared) {
            const hitSize = Math.max(46, opSize);
            nodeContainer.setSize(hitSize, hitSize);
            nodeContainer.setInteractive({ useHandCursor: true });
            nodeContainer.on("pointerover", () => {
              drawOp(true);
              opTxt.setColor("#05141c");
            });
            nodeContainer.on("pointerout", () => {
              drawOp(false);
              opTxt.setColor("#ffd27d");
            });
            nodeContainer.on("pointerdown", () => {
              this.handleSequenceOperatorTap(idx);
            });
          }
          this.boardContainer.add(nodeContainer);
          this.nodeItems.push({
            index: idx,
            x: cx,
            y: boardCy,
            size: opSize,
            token: tok,
            container: nodeContainer,
            textObj: opTxt,
            ringGfx: opBg
          });
        }
      });
      if (this.currentLevel.mode === "patch" && !this.isLevelCleared) {
        this.buildPatchControls(w, boardCy + baseSize * 0.82 + (compact ? 18 : 26), compact);
      }
      if (this.targetValText) {
        const opsLeft = this.tokens.filter((t) => t.type === "op").length;
        const targetDisplay = this.currentLevel.mode === "patch" ? `${this.currentLevel.targetVoltage}V` : opsLeft > 0 ? `${opsLeft} ${opsLeft === 1 ? "OP" : "OPS"}` : `${this.tokens[0]?.type === "num" ? this.tokens[0].value : "--"}V`;
        this.targetValText.setText(targetDisplay);
      }
    }
    buildPatchControls(w, ctrlY, compact) {
      const cx = w * 0.5;
      const btnH = compact ? 42 : 46;
      const nudgeW = compact ? 44 : 48;
      const makeCtrlBtn = (x, bw, label, color, onClick) => {
        const c = this.add.container(x, ctrlY);
        const bg = this.add.graphics();
        const draw = (hi) => {
          bg.clear();
          bg.fillStyle(hi ? color : 858918, hi ? 0.95 : 0.95);
          bg.fillRoundedRect(-bw / 2, -btnH / 2, bw, btnH, 8);
          bg.lineStyle(2, color, 0.95);
          bg.strokeRoundedRect(-bw / 2, -btnH / 2, bw, btnH, 8);
        };
        draw(false);
        const t = this.add.text(0, 0, label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "14px" : "16px",
          color: "#e8faff"
        }).setOrigin(0.5);
        c.add([bg, t]);
        c.setSize(Math.max(44, bw), Math.max(44, btnH));
        c.setInteractive({ useHandCursor: true });
        c.on("pointerover", () => {
          draw(true);
          t.setColor("#05141c");
        });
        c.on("pointerout", () => {
          draw(false);
          t.setColor("#e8faff");
        });
        c.on("pointerdown", onClick);
        this.boardContainer.add(c);
      };
      const testW = compact ? 154 : 186;
      const gap = compact ? 8 : 12;
      const leftGroupX = cx - testW / 2 - gap - nudgeW * 1.5;
      const rightGroupX = cx + testW / 2 + gap + nudgeW * 1.5;
      makeCtrlBtn(leftGroupX - nudgeW * 0.55, nudgeW, "\u25C0 (", 61695, () => this.nudgeParen("open", -1));
      makeCtrlBtn(leftGroupX + nudgeW * 0.55, nudgeW, "( \u25B6", 61695, () => this.nudgeParen("open", 1));
      makeCtrlBtn(cx, testW, "\u26A1 TEST PATCH", 3800968, () => this.runPatchTest());
      makeCtrlBtn(rightGroupX - nudgeW * 0.55, nudgeW, "\u25C0 )", 61695, () => this.nudgeParen("close", -1));
      makeCtrlBtn(rightGroupX + nudgeW * 0.55, nudgeW, ") \u25B6", 61695, () => this.nudgeParen("close", 1));
      const tip = this.add.text(cx, ctrlY + (compact ? 30 : 34), "Tap two numbers or use \u25C0 ( \u25B6 / \u25C0 ) \u25B6 clips to move parentheses", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "10px" : "11px",
        color: "#7aa4b5"
      }).setOrigin(0.5);
      this.boardContainer.add(tip);
    }
    nudgeParen(which, delta) {
      if (this.isAnimatingStep || this.isLevelCleared || !this.currentLevel.patchNumbers) return;
      const maxIdx = this.currentLevel.patchNumbers.length - 1;
      let nextOpen = this.patchOpenIdx;
      let nextClose = this.patchCloseIdx;
      if (which === "open") {
        nextOpen = import_phaser2.default.Math.Clamp(nextOpen + delta, 0, nextClose - 1);
      } else {
        nextClose = import_phaser2.default.Math.Clamp(nextClose + delta, nextOpen + 1, maxIdx);
      }
      if (nextOpen !== this.patchOpenIdx || nextClose !== this.patchCloseIdx) {
        this.patchOpenIdx = nextOpen;
        this.patchCloseIdx = nextClose;
        this.patchSelectPendingStart = null;
        this.synth.playBracketSnap();
        this.tokens = buildPatchedTokens(
          this.currentLevel.patchNumbers,
          this.currentLevel.patchOps,
          this.patchOpenIdx,
          this.patchCloseIdx
        );
        this.rebuildBoard();
        this.syncWindowState();
      }
    }
    handlePatchNumberTap(numOrd) {
      if (this.isAnimatingStep || this.isLevelCleared || !this.currentLevel.patchNumbers) return;
      this.synth.playClick();
      if (this.patchSelectPendingStart === null) {
        this.patchSelectPendingStart = numOrd;
        this.setDiagnostic("NOW TAP A SECOND NUMBER TO CLOSE ( )", 61695);
        this.rebuildBoard();
        return;
      }
      if (this.patchSelectPendingStart === numOrd) {
        this.patchSelectPendingStart = null;
        this.rebuildBoard();
        return;
      }
      this.patchOpenIdx = Math.min(this.patchSelectPendingStart, numOrd);
      this.patchCloseIdx = Math.max(this.patchSelectPendingStart, numOrd);
      this.patchSelectPendingStart = null;
      this.synth.playBracketSnap();
      this.tokens = buildPatchedTokens(
        this.currentLevel.patchNumbers,
        this.currentLevel.patchOps,
        this.patchOpenIdx,
        this.patchCloseIdx
      );
      this.setDiagnostic("PARENTHESES PATCHED \u2014 PRESS TEST PATCH \u26A1", 3800968);
      this.rebuildBoard();
      this.syncWindowState();
    }
    runPatchTest() {
      if (this.isAnimatingStep || this.isLevelCleared || !this.currentLevel.patchNumbers) return;
      this.synth.unlock();
      const res = evaluateTokensFull(this.tokens);
      const target = this.currentLevel.targetVoltage ?? 0;
      if (res.value === null) {
        this.triggerShortCircuit(this.scale.width * 0.5, this.scale.height * 0.45, "SHORT CIRCUIT! INVALID DIVISION");
        return;
      }
      this.isAnimatingStep = true;
      this.stepCombo = 0;
      const runNextStep = () => {
        const validOps = getValidOperatorIndices(this.tokens);
        if (validOps.length === 0 || this.tokens.length <= 1) {
          const finalVal = this.tokens[0]?.type === "num" ? this.tokens[0].value : null;
          if (finalVal === target) {
            this.isAnimatingStep = false;
            this.handleCircuitCompleted(finalVal);
          } else {
            const cx = this.nodeItems[0]?.x ?? this.scale.width * 0.5;
            const cy = this.nodeItems[0]?.y ?? this.scale.height * 0.45;
            this.triggerShortCircuit(
              cx,
              cy,
              `OUTPUT ${finalVal}V \u2260 TARGET ${target}V \u2014 ADJUST ( ) AND RE-TEST`
            );
          }
          return;
        }
        const opIdx = validOps[0];
        const opNode = this.nodeItems[opIdx];
        const leftNode = this.nodeItems[opIdx - 1];
        const rightNode = this.nodeItems[opIdx + 1];
        const stepRes = applyOperator(this.tokens, opIdx);
        if (!stepRes) {
          this.isAnimatingStep = false;
          return;
        }
        this.synth.playValidPulse(this.stepCombo);
        this.stepCombo += 1;
        if (leftNode && opNode && rightNode) {
          this.spawnPulse(leftNode.x, leftNode.y, opNode.x, opNode.y, 61695, 0.24);
          this.spawnPulse(rightNode.x, rightNode.y, opNode.x, opNode.y, 61695, 0.24);
        }
        this.setDiagnostic(
          `PULSE: ${stepRes.leftVal} ${stepRes.op} ${stepRes.rightVal} = ${stepRes.result}V`,
          3800968
        );
        this.time.delayedCall(260, () => {
          if (!this.scene.isActive("GameScene")) return;
          this.tokens = stepRes.nextTokens;
          this.rebuildBoard();
          this.syncWindowState();
          this.time.delayedCall(180, runNextStep);
        });
      };
      runNextStep();
    }
    // ==================== SEQUENCE MODE INTERACTION ====================
    handleSequenceOperatorTap(opIdx) {
      if (this.isAnimatingStep || this.isLevelCleared) return;
      this.synth.unlock();
      const validOps = getValidOperatorIndices(this.tokens);
      const opNode = this.nodeItems[opIdx];
      if (!validOps.includes(opIdx)) {
        const diag = diagnoseWrongOperator(this.tokens, opIdx);
        this.triggerShortCircuit(
          opNode?.x ?? this.scale.width * 0.5,
          opNode?.y ?? this.scale.height * 0.48,
          diag
        );
        return;
      }
      const step = applyOperator(this.tokens, opIdx);
      if (!step) return;
      this.isAnimatingStep = true;
      this.synth.playValidPulse(this.stepCombo);
      this.stepCombo += 1;
      const leftNode = this.nodeItems[opIdx - 1];
      const rightNode = this.nodeItems[opIdx + 1];
      if (leftNode && opNode && rightNode) {
        this.spawnPulse(leftNode.x, leftNode.y, opNode.x, opNode.y, 61695, 0.24);
        this.spawnPulse(rightNode.x, rightNode.y, opNode.x, opNode.y, 61695, 0.24);
        this.spawnSparks(opNode.x, opNode.y, 12, 61695);
      }
      this.score += 50;
      this.scoreValText?.setText(String(this.score));
      const bracketMsg = step.strippedBrackets > 0 ? " \u2022 GROUP CLEARED!" : "";
      this.setDiagnostic(
        `${step.leftVal} ${step.op} ${step.rightVal} = ${step.result}V${bracketMsg}`,
        3800968
      );
      this.time.delayedCall(240, () => {
        if (!this.scene.isActive("GameScene")) return;
        this.tokens = step.nextTokens;
        this.isAnimatingStep = false;
        this.rebuildBoard();
        this.syncWindowState();
        if (this.tokens.length === 1 && this.tokens[0].type === "num") {
          this.handleCircuitCompleted(this.tokens[0].value);
        }
      });
    }
    triggerShortCircuit(x, y, reason) {
      this.isAnimatingStep = true;
      this.faults += 1;
      this.cleanStreak = 0;
      this.streakValText?.setText("\xD70");
      this.synth.playShortCircuit();
      this.cameras.main.shake(220, 85e-4);
      this.spawnSparks(x, y, 28, 16733474);
      this.spawnSparks(x, y, 16, 16772693);
      this.setDiagnostic(reason, 16732754);
      this.syncWindowState();
      this.time.delayedCall(650, () => {
        if (!this.scene.isActive("GameScene")) return;
        this.isAnimatingStep = false;
        this.stepCombo = 0;
        this.resetTokensFromLevel();
        this.rebuildBoard();
        this.syncWindowState();
      });
    }
    handleCircuitCompleted(finalVoltage) {
      this.isLevelCleared = true;
      const isClean = this.faults === 0;
      if (isClean) {
        this.cleanStreak += 1;
        this.totalCleanPatches += 1;
        this.score += 150 + this.cleanStreak * 25;
      } else {
        this.score += 100;
      }
      const nextLayers = Math.min(6, Math.max(this.synth.getActiveLayers(), this.currentLevelIndex + 2));
      this.synth.setActiveLayers(nextLayers);
      this.synth.playCircuitComplete(isClean);
      const cx = this.nodeItems[0]?.x ?? this.scale.width * 0.5;
      const cy = this.nodeItems[0]?.y ?? this.scale.height * 0.46;
      this.spawnSparks(cx, cy, 32, isClean ? 3800968 : 61695);
      this.scoreValText?.setText(String(this.score));
      this.streakValText?.setText(`\xD7${this.cleanStreak}`);
      this.rebuildRack();
      const updatedSave = {
        highScore: Math.max(this.saveData.highScore, this.score),
        maxLevelReached: Math.max(this.saveData.maxLevelReached, this.currentLevelIndex + 2),
        bestStreak: Math.max(this.saveData.bestStreak, this.cleanStreak)
      };
      this.saveData = updatedSave;
      saveState("pemdas_circuit_save_v1", updatedSave);
      this.setDiagnostic(
        isClean ? `CLEAN PATCH! OUTPUT LOCKED AT ${finalVoltage}V (+${150 + this.cleanStreak * 25} PTS)` : `CIRCUIT ONLINE: ${finalVoltage}V`,
        3800968
      );
      this.syncWindowState();
      if (!this.isEndless && this.currentLevelIndex === this.levels.length - 1) {
        this.isVictoryOpen = true;
        this.syncWindowState();
        this.renderVictoryModal();
      } else {
        this.renderLevelCompleteModal();
      }
    }
    advanceToNextLevel() {
      this.synth.playClick();
      this.loadLevel(this.currentLevelIndex + 1);
    }
    // ==================== MODALS (COMPLETE / VICTORY / PEMDAS HELP) ====================
    renderLevelCompleteModal() {
      this.modalContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 640;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const mw = Math.min(w - 40, compact ? 420 : 480);
      const mh = compact ? 236 : 276;
      const backdrop = this.add.rectangle(cx, cy, w, h, 263948, 0.65).setInteractive();
      const card = this.add.graphics();
      card.fillStyle(594203, 0.96);
      card.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);
      card.lineStyle(2.5, this.faults === 0 ? 3800968 : 61695, 1);
      card.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);
      const header = this.add.text(cx, cy - mh * 0.34, this.faults === 0 ? "\u26A1 CLEAN PATCH BONUS!" : "CIRCUIT ONLINE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "22px" : "28px",
        color: this.faults === 0 ? "#39ff88" : "#00f0ff"
      }).setOrigin(0.5);
      const bonusLine = this.faults === 0 ? `Zero short-circuits! Clean Streak \xD7${this.cleanStreak} (+${150 + this.cleanStreak * 25} pts)` : `Patched with ${this.faults} short-circuit${this.faults > 1 ? "s" : ""} (+100 pts)`;
      const sub = this.add.text(cx, cy - mh * 0.12, bonusLine, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "12px" : "14px",
        color: "#d4e8f0",
        align: "center",
        wordWrap: { width: mw - 36 }
      }).setOrigin(0.5);
      const oscInfo = this.currentLevel.oscillatorName ? `OSCILLATOR ONLINE: ${this.currentLevel.oscillatorName}` : `ALL ${this.synth.getActiveLayers()} SYNTH LAYERS HUMMING`;
      const oscTxt = this.add.text(cx, cy + mh * 0.06, oscInfo, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "12px" : "13px",
        color: "#ffaa33"
      }).setOrigin(0.5);
      const btnW = compact ? 200 : 230;
      const btnH = compact ? 44 : 50;
      const btn = this.add.container(cx, cy + mh * 0.3);
      const btnBg = this.add.graphics();
      const draw = (hi) => {
        btnBg.clear();
        btnBg.fillStyle(hi ? 3800968 : 735788, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
        btnBg.lineStyle(2, 3800968, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
      };
      draw(false);
      const btnLbl = this.add.text(0, 0, "NEXT CIRCUIT \u25B6", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "18px" : "20px",
        color: "#eafff5"
      }).setOrigin(0.5);
      btn.add([btnBg, btnLbl]);
      btn.setSize(btnW, btnH);
      btn.setInteractive({ useHandCursor: true });
      btn.on("pointerover", () => {
        draw(true);
        btnLbl.setColor("#051910");
      });
      btn.on("pointerout", () => {
        draw(false);
        btnLbl.setColor("#eafff5");
      });
      btn.on("pointerdown", () => this.advanceToNextLevel());
      this.modalContainer.add([backdrop, card, header, sub, oscTxt, btn]);
    }
    renderVictoryModal() {
      this.modalContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 640;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const mw = Math.min(w - 36, compact ? 460 : 540);
      const mh = compact ? 270 : 320;
      const backdrop = this.add.rectangle(cx, cy, w, h, 263948, 0.75).setInteractive();
      const card = this.add.graphics();
      card.fillStyle(594203, 0.97);
      card.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);
      card.lineStyle(2.5, 16755251, 1);
      card.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);
      const title = this.add.text(cx, cy - mh * 0.35, "SYNTH BOARD FULLY POWERED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "22px" : "28px",
        color: "#ffaa33"
      }).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy - mh * 0.08,
        `FINAL SCORE: ${this.score}   \u2022   HIGH SCORE: ${this.saveData.highScore}
CLEAN PATCHES: ${this.totalCleanPatches}/10   \u2022   ALL 6 OSCILLATORS ONLINE`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "14px",
          color: "#d4f0f5",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const btnH = compact ? 44 : 48;
      const btnW = compact ? 180 : 206;
      const makeBtn = (x, label, color, cb) => {
        const b = this.add.container(x, cy + mh * 0.28);
        const g = this.add.graphics();
        const draw = (hi) => {
          g.clear();
          g.fillStyle(hi ? color : 991019, 1);
          g.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
          g.lineStyle(2, color, 1);
          g.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
        };
        draw(false);
        const t = this.add.text(0, 0, label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "15px" : "17px",
          color: "#ffffff"
        }).setOrigin(0.5);
        b.add([g, t]);
        b.setSize(btnW, btnH);
        b.setInteractive({ useHandCursor: true });
        b.on("pointerover", () => {
          draw(true);
          t.setColor("#05141c");
        });
        b.on("pointerout", () => {
          draw(false);
          t.setColor("#ffffff");
        });
        b.on("pointerdown", cb);
        return b;
      };
      const endlessBtn = makeBtn(cx - btnW * 0.56, "\u26A1 ENDLESS LAB", 3800968, () => {
        this.synth.playClick();
        this.loadLevel(this.levels.length);
      });
      const replayBtn = makeBtn(cx + btnW * 0.56, "REPLAY 01\u201310", 61695, () => {
        this.synth.playClick();
        this.score = 0;
        this.cleanStreak = 0;
        this.totalCleanPatches = 0;
        this.loadLevel(0);
      });
      this.modalContainer.add([backdrop, card, title, stats, endlessBtn, replayBtn]);
    }
    toggleHelpModal() {
      this.synth.playClick();
      this.isHelpOpen = !this.isHelpOpen;
      if (this.isHelpOpen) {
        this.renderHelpModal();
      } else {
        this.modalContainer.removeAll(true);
        if (this.isVictoryOpen) this.renderVictoryModal();
        else if (this.isLevelCleared) this.renderLevelCompleteModal();
      }
    }
    renderHelpModal() {
      this.modalContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 640;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const mw = Math.min(w - 36, compact ? 480 : 560);
      const mh = Math.min(h - 32, compact ? 296 : 340);
      const backdrop = this.add.rectangle(cx, cy, w, h, 263948, 0.72).setInteractive();
      backdrop.on("pointerdown", () => this.toggleHelpModal());
      const card = this.add.graphics();
      card.fillStyle(594203, 0.97);
      card.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);
      card.lineStyle(2, 61695, 0.95);
      card.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 14);
      const title = this.add.text(cx, cy - mh * 0.39, "PEMDAS CIRCUIT REFERENCE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "24px",
        color: "#00f0ff"
      }).setOrigin(0.5);
      const rules = [
        "1. GROUPING FIRST: Innermost ( ) \u2192 [ ] \u2192 { }",
        "2. MULTIPLY & DIVIDE: Tap \xD7 and \xF7 left to right",
        "3. ADD & SUBTRACT: Tap + and - left to right",
        "4. PATCH MODE: Place ( ) around terms to hit TARGET V",
        "5. VOLTAGE SPIKES: Flickering \u26A1 nodes cycle values!"
      ].join("\n");
      const body = this.add.text(cx, cy - mh * 0.02, rules, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "12px" : "14px",
        color: "#dff4fa",
        lineSpacing: compact ? 8 : 11,
        wordWrap: { width: mw - 42 }
      }).setOrigin(0.5);
      const closeBtn = this.add.text(cx, cy + mh * 0.37, "[ CLOSE REFERENCE ]", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "15px" : "17px",
        color: "#ffaa33",
        backgroundColor: "#13202d",
        padding: { x: 16, y: 8 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      closeBtn.on("pointerdown", () => this.toggleHelpModal());
      this.modalContainer.add([backdrop, card, title, body, closeBtn]);
    }
    toggleMute() {
      const muted = this.synth.toggleMute();
      this.muteBtnText?.setText(muted ? "MUTE" : "SFX ON");
    }
    // ==================== PARTICLES & PULSES ====================
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 210;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: 0,
          maxLife: 0.25 + Math.random() * 0.35,
          color,
          size: 2 + Math.random() * 3
        });
      }
    }
    spawnPulse(x0, y0, x1, y1, color, duration) {
      this.pulses.push({ x0, y0, x1, y1, t: 0, duration, color });
    }
    // ==================== UPDATE LOOP ====================
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      const activeCount = this.synth.getActiveLayers();
      for (let i = 0; i < this.oscLedDots.length; i++) {
        if (i < activeCount) {
          const beat = 0.72 + 0.28 * Math.sin(this.elapsed * 5.2 + i * 0.9);
          this.oscLedDots[i].setAlpha(beat);
        }
      }
      if (!this.isAnimatingStep && !this.isLevelCleared && !this.isHelpOpen) {
        const hasSpike = this.tokens.some((t) => t.type === "num" && t.spikeValues && t.spikeValues.length > 1);
        if (hasSpike) {
          this.spikeTimer += dt;
          const warnWindow = this.spikeInterval - 0.55;
          if (this.spikeTimer >= warnWindow && !this.spikeWarningActive) {
            this.spikeWarningActive = true;
          }
          if (this.spikeTimer >= this.spikeInterval) {
            this.spikeTimer = 0;
            this.spikeWarningActive = false;
            let changed = false;
            for (let i = 0; i < this.tokens.length; i++) {
              const t = this.tokens[i];
              if (t.type === "num" && t.spikeValues && t.spikeValues.length > 1) {
                const nextIdx = ((t.spikeIndex ?? 0) + 1) % t.spikeValues.length;
                t.spikeIndex = nextIdx;
                t.value = t.spikeValues[nextIdx];
                const item = this.nodeItems[i];
                if (item?.textObj) {
                  item.textObj.setText(String(t.value));
                  this.spawnSparks(item.x, item.y, 7, 16732120);
                }
                changed = true;
              }
            }
            if (changed) {
              this.synth.playSpikeGlitch();
              this.syncWindowState();
            }
          }
        }
      }
      this.fxGfx.clear();
      if (this.nodeItems.length > 1) {
        const first = this.nodeItems[0];
        const last = this.nodeItems[this.nodeItems.length - 1];
        const prog = this.elapsed * 0.45 % 1;
        const px = import_phaser2.default.Math.Linear(first.x - 30, last.x + 30, prog);
        this.fxGfx.fillStyle(61695, 0.75);
        this.fxGfx.fillCircle(px, first.y, 3.5);
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.t += dt;
        const u = Math.min(1, p.t / p.duration);
        const px = import_phaser2.default.Math.Linear(p.x0, p.x1, u);
        const py = import_phaser2.default.Math.Linear(p.y0, p.y1, u);
        this.fxGfx.fillStyle(p.color, 0.95);
        this.fxGfx.fillCircle(px, py, 8 * (1 - u * 0.35));
        this.fxGfx.lineStyle(3, 16777215, 0.85 * (1 - u * 0.5));
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(p.x0, p.y0);
        this.fxGfx.lineTo(px, py);
        this.fxGfx.strokePath();
        if (p.t >= p.duration) {
          this.pulses.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 320 * dt;
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        this.fxGfx.fillStyle(s.color, alpha);
        this.fxGfx.fillCircle(s.x, s.y, s.size * alpha + 0.8);
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
        }
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const synth = new SynthAudio();
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#090d12",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [TitleScene, GameScene]
    };
    const game = new import_phaser3.default.Game(config);
    game.registry.set("synth", synth);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const handle = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        level: 1,
        totalLevels: 10,
        mode: "sequence",
        faults: 0,
        cleanStreak: 0,
        oscillatorsActive: 1,
        targetVoltage: null,
        currentVoltage: null,
        isEndless: false,
        player: { x: 0, y: 0 }
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        const gs = game.scene.getScene("GameScene");
        if (gs && gs.scene.isActive()) {
          for (let i = 0; i < steps; i++) {
            gs.stepSimulation(dt);
          }
        }
      },
      pause() {
        game.scene.getScenes(true).forEach((s) => s.scene.pause());
      },
      resume() {
        game.scene.getScenes(false).forEach((s) => {
          if (s.scene.isPaused()) s.scene.resume();
        });
      }
    };
    window.game = handle;
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW5iSHBoRC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vU3ludGhBdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL2dhbWUvQ2lyY3VpdEVuZ2luZS50cyIsICIuLi9zcmMvZ2FtZS9MZXZlbHMudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU3ludGhBdWRpbyB9IGZyb20gJy4vYXVkaW8vU3ludGhBdWRpbyc7XG5pbXBvcnQgeyBUaXRsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGl0bGVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIG9mZmxpbmUgT0ZMIEBmb250LWZhY2UgdHlwb2dyYXBoeSBiZWZvcmUgZHJhd2luZyBQaGFzZXIgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgdG8gc3lzdGVtIG1vbm9zcGFjZSBpZiBmb250IEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc3ludGggPSBuZXcgU3ludGhBdWRpbygpO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTBkMTInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtUaXRsZVNjZW5lLCBHYW1lU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiAgZ2FtZS5yZWdpc3RyeS5zZXQoJ3N5bnRoJywgc3ludGgpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbDogMSxcbiAgICAgIHRvdGFsTGV2ZWxzOiAxMCxcbiAgICAgIG1vZGU6ICdzZXF1ZW5jZScsXG4gICAgICBmYXVsdHM6IDAsXG4gICAgICBjbGVhblN0cmVhazogMCxcbiAgICAgIG9zY2lsbGF0b3JzQWN0aXZlOiAxLFxuICAgICAgdGFyZ2V0Vm9sdGFnZTogbnVsbCxcbiAgICAgIGN1cnJlbnRWb2x0YWdlOiBudWxsLFxuICAgICAgaXNFbmRsZXNzOiBmYWxzZSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGNvbnN0IGdzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgbnVsbDtcbiAgICAgIGlmIChncyAmJiBncy5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIGdzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLmdldFNjZW5lcyh0cnVlKS5mb3JFYWNoKChzKSA9PiBzLnNjZW5lLnBhdXNlKCkpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5zY2VuZS5nZXRTY2VuZXMoZmFsc2UpLmZvckVhY2goKHMpID0+IHtcbiAgICAgICAgaWYgKHMuc2NlbmUuaXNQYXVzZWQoKSkgcy5zY2VuZS5yZXN1bWUoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbmJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuLyoqXG4gKiBSZXRybyBBbmFsb2cgU3ludGhlc2l6ZXIgV2ViIEF1ZGlvIEVuZ2luZS5cbiAqIFVzZXMgQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyBmb3IgZ2VzdHVyZSB1bmxvY2ssIG11dGUgcGVyc2lzdGVuY2UsIGFuZCBtYXN0ZXIgYnVzZXMsXG4gKiB3aGlsZSBzeW50aGVzaXppbmcgYWxsIDYgcHJvZ3Jlc3NpdmUgYW5hbG9nIG9zY2lsbGF0b3IgbGF5ZXJzIGFuZCB0YWN0aWxlIFNGWCBuYXRpdmVseVxuICogb24gYXVkaW8uY29udGV4dCAtPiBhdWRpby5iZ21HYWluIC8gYXVkaW8uc2Z4R2Fpbi5cbiAqL1xuZXhwb3J0IGNsYXNzIFN5bnRoQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbXVzaWNUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3RlcCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlTGF5ZXJzID0gMTsgLy8gMS4uNiBwcm9ncmVzc2l2ZSBvc2NpbGxhdG9yIGxheWVyc1xuICBwcml2YXRlIGZpbHRlckN1dG9mZiA9IDE2MDA7IC8vIENvbnRyb2xsZWQgYnkgQmFrZWxpdGUgQ1VUT0ZGIGtub2IgKDMwMC4uNTIwMCBIeilcbiAgcHJpdmF0ZSBzeW50aFZvbHVtZSA9IDAuNzU7ICAvLyBDb250cm9sbGVkIGJ5IEJha2VsaXRlIEdBSU4ga25vYiAoMC4xNS4uMS4wKVxuICBwcml2YXRlIG1hc3RlckZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11c2ljQnVzOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzUGxheWluZ0JnbSA9IGZhbHNlO1xuXG4gIC8vIEFtOSAtPiBGbWFqNyAtPiBDbWFqNyAtPiBHNiBhbmFsb2cgY2hvcmQgcHJvZ3Jlc3Npb24gKGluIEh6KVxuICBwcml2YXRlIHJlYWRvbmx5IGNob3JkczogbnVtYmVyW11bXSA9IFtcbiAgICBbMjIwLjAsIDI2MS42MywgMzI5LjYzLCAzOTIuMF0sIC8vIEFtN1xuICAgIFsxNzQuNjEsIDIyMC4wLCAyNjEuNjMsIDMyOS42M10sIC8vIEZtYWo3XG4gICAgWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNDkzLjg4XSwgLy8gQ21hajdcbiAgICBbMTk2LjAsIDI0Ni45NCwgMjkzLjY2LCAzMjkuNjNdLCAvLyBHNlxuICBdO1xuICBwcml2YXRlIHJlYWRvbmx5IGJhc3NSb290czogbnVtYmVyW10gPSBbNTUuMCwgNDMuNjUsIDY1LjQxLCA0OS4wXTsgLy8gQTEsIEYxLCBDMiwgRzFcbiAgcHJpdmF0ZSByZWFkb25seSBhcnBQYXR0ZXJuOiBudW1iZXJbXSA9IFswLCAxLCAyLCAzLCAyLCAxLCAzLCAyXTtcbiAgcHJpdmF0ZSByZWFkb25seSBsZWFkTm90ZXM6IG51bWJlcltdID0gW1xuICAgIDY1OS4yNSwgMCwgNTg3LjMzLCA1MjMuMjUsIDAsIDQ0MC4wLCA1MjMuMjUsIDAsXG4gICAgNTIzLjI1LCAwLCA1ODcuMzMsIDY1OS4yNSwgMCwgNzgzLjk5LCA2NTkuMjUsIDAsXG4gIF07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC40MixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGVtZGFzX2NpcmN1aXRfbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuZW5zdXJlU3ludGhCdXMoKTtcbiAgICBpZiAoIXRoaXMuaXNQbGF5aW5nQmdtKSB7XG4gICAgICB0aGlzLnN0YXJ0U2VxdWVuY2VyKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBY3RpdmVMYXllcnMoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlTGF5ZXJzID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oNiwgY291bnQpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVMYXllcnMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5hY3RpdmVMYXllcnM7XG4gIH1cblxuICAvKiogTm9ybWFsaXplZCAwLi4xIGtub2IgdmFsdWUgZm9yIGFuYWxvZyBsb3dwYXNzIGZpbHRlciBjdXRvZmYgKi9cbiAgcHVibGljIHNldEZpbHRlcktub2Iobm9ybTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIG5vcm0pKTtcbiAgICB0aGlzLmZpbHRlckN1dG9mZiA9IDMyMCAqIE1hdGgucG93KDE2LCB0KTsgLy8gMzIwIEh6IC4uIDUxMjAgSHpcbiAgICBpZiAodGhpcy5tYXN0ZXJGaWx0ZXIgJiYgdGhpcy5hdWRpby5jb250ZXh0KSB7XG4gICAgICB0aGlzLm1hc3RlckZpbHRlci5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRoaXMuZmlsdGVyQ3V0b2ZmLCB0aGlzLmF1ZGlvLmNvbnRleHQuY3VycmVudFRpbWUsIDAuMDQpO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBOb3JtYWxpemVkIDAuLjEga25vYiB2YWx1ZSBmb3Igc3ludGggZ2FpbiAqL1xuICBwdWJsaWMgc2V0Vm9sdW1lS25vYihub3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgbm9ybSkpO1xuICAgIHRoaXMuc3ludGhWb2x1bWUgPSAwLjEgKyB0ICogMC45O1xuICAgIHRoaXMuYXVkaW8uc2V0QmdtVm9sdW1lKDAuNDIgKiB0aGlzLnN5bnRoVm9sdW1lKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlU3ludGhCdXMoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJnbUdhaW4gPSB0aGlzLmF1ZGlvLmJnbUdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJnbUdhaW4pIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIXRoaXMubWFzdGVyRmlsdGVyKSB7XG4gICAgICB0aGlzLm1hc3RlckZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIHRoaXMubWFzdGVyRmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICB0aGlzLm1hc3RlckZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSB0aGlzLmZpbHRlckN1dG9mZjtcbiAgICAgIHRoaXMubWFzdGVyRmlsdGVyLlEudmFsdWUgPSAxLjY7XG5cbiAgICAgIHRoaXMubXVzaWNCdXMgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgdGhpcy5tdXNpY0J1cy5nYWluLnZhbHVlID0gMC44NTtcbiAgICAgIHRoaXMubXVzaWNCdXMuY29ubmVjdCh0aGlzLm1hc3RlckZpbHRlcik7XG4gICAgICB0aGlzLm1hc3RlckZpbHRlci5jb25uZWN0KGJnbUdhaW4pO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNlcXVlbmNlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BsYXlpbmdCZ20pIHJldHVybjtcbiAgICB0aGlzLmlzUGxheWluZ0JnbSA9IHRydWU7XG4gICAgY29uc3Qgc3RlcE1zID0gMTUwOyAvLyB+MTAwIEJQTSAxNnRoLW5vdGUgZ3Jvb3ZlXG4gICAgdGhpcy5tdXNpY1RpbWVyID0gd2luZG93LnNldEludGVydmFsKCgpID0+IHtcbiAgICAgIHRoaXMudGlja1NlcXVlbmNlcigpO1xuICAgIH0sIHN0ZXBNcyk7XG4gIH1cblxuICBwdWJsaWMgc3RvcFNlcXVlbmNlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXNpY1RpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJJbnRlcnZhbCh0aGlzLm11c2ljVGltZXIpO1xuICAgICAgdGhpcy5tdXNpY1RpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5pc1BsYXlpbmdCZ20gPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgdGlja1NlcXVlbmNlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuZW5zdXJlU3ludGhCdXMoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dCE7XG4gICAgaWYgKGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWUgKyAwLjAxO1xuICAgIGNvbnN0IGJhciA9IE1hdGguZmxvb3IodGhpcy5zdGVwIC8gMTYpICUgNDtcbiAgICBjb25zdCBiZWF0U3RlcCA9IHRoaXMuc3RlcCAlIDE2O1xuICAgIGNvbnN0IGNob3JkID0gdGhpcy5jaG9yZHNbYmFyXTtcbiAgICBjb25zdCByb290ID0gdGhpcy5iYXNzUm9vdHNbYmFyXTtcblxuICAgIC8vIExheWVyIDEgKFNVQik6IERlZXAgYW5hbG9nIHNpbmUgc3ViLWJhc3MgcHVsc2Ugb24gcXVhcnRlciBub3Rlc1xuICAgIGlmICh0aGlzLmFjdGl2ZUxheWVycyA+PSAxICYmIGJlYXRTdGVwICUgNCA9PT0gMCkge1xuICAgICAgdGhpcy5wbGF5VG9uZShyb290LCAnc2luZScsIG5vdywgMC4zNiwgMC4yNCwgdGhpcy5tdXNpY0J1cyEpO1xuICAgIH1cblxuICAgIC8vIExheWVyIDIgKFNBVyk6IFdhcm0gZHJpdmluZyBzYXd0b290aCBiYXNzbGluZSBvbiA4dGggbm90ZXNcbiAgICBpZiAodGhpcy5hY3RpdmVMYXllcnMgPj0gMiAmJiBiZWF0U3RlcCAlIDIgPT09IDApIHtcbiAgICAgIGNvbnN0IG9jdCA9IGJlYXRTdGVwICUgNCA9PT0gMiA/IDIgOiAxO1xuICAgICAgdGhpcy5wbGF5VG9uZShyb290ICogb2N0ICogMiwgJ3Nhd3Rvb3RoJywgbm93LCAwLjE2LCAwLjA5LCB0aGlzLm11c2ljQnVzISk7XG4gICAgfVxuXG4gICAgLy8gTGF5ZXIgMyAoUEFEKTogV2FybSBkZXR1bmVkIGNob3JkIHBhZCBhdCBzdGFydCBvZiBlYWNoIGJhclxuICAgIGlmICh0aGlzLmFjdGl2ZUxheWVycyA+PSAzICYmIGJlYXRTdGVwID09PSAwKSB7XG4gICAgICBmb3IgKGNvbnN0IGZyZXEgb2YgY2hvcmQpIHtcbiAgICAgICAgdGhpcy5wbGF5VG9uZShmcmVxLCAndHJpYW5nbGUnLCBub3csIDIuMSwgMC4wNTUsIHRoaXMubXVzaWNCdXMhLCAwLjEyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMYXllciA0IChBUlApOiBDcmlzcCByZXRybyBzcXVhcmUgYXJwZWdnaWF0b3IgcHVsc2VcbiAgICBpZiAodGhpcy5hY3RpdmVMYXllcnMgPj0gNCAmJiBiZWF0U3RlcCAlIDIgPT09IDApIHtcbiAgICAgIGNvbnN0IGFycElkeCA9IHRoaXMuYXJwUGF0dGVyblsoYmVhdFN0ZXAgLyAyKSAlIHRoaXMuYXJwUGF0dGVybi5sZW5ndGhdO1xuICAgICAgY29uc3QgZnJlcSA9IGNob3JkW2FycElkeCAlIGNob3JkLmxlbmd0aF0gKiAyO1xuICAgICAgdGhpcy5wbGF5VG9uZShmcmVxLCAnc3F1YXJlJywgbm93LCAwLjExLCAwLjA0LCB0aGlzLm11c2ljQnVzISk7XG4gICAgfVxuXG4gICAgLy8gTGF5ZXIgNSAoTEVBRCk6IFNoaW1tZXJpbmcgcmV0cm8gdHJpYW5nbGUgbWVsb2R5XG4gICAgaWYgKHRoaXMuYWN0aXZlTGF5ZXJzID49IDUpIHtcbiAgICAgIGNvbnN0IGxlYWRGcmVxID0gdGhpcy5sZWFkTm90ZXNbYmVhdFN0ZXBdO1xuICAgICAgaWYgKGxlYWRGcmVxID4gMCkge1xuICAgICAgICB0aGlzLnBsYXlUb25lKGxlYWRGcmVxLCAndHJpYW5nbGUnLCBub3csIDAuMjQsIDAuMDY1LCB0aGlzLm11c2ljQnVzISwgMC4wMTUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExheWVyIDYgKERSSVZFKTogQ3Jpc3AgZmlsdGVyZWQgaGktaGF0IHB1bHNlICsgb2N0YXZlIHNoaW1tZXJcbiAgICBpZiAodGhpcy5hY3RpdmVMYXllcnMgPj0gNiAmJiBiZWF0U3RlcCAlIDIgPT09IDEpIHtcbiAgICAgIHRoaXMucGxheU5vaXNlVGljayhub3csIDAuMDM1LCAwLjAzLCA2NTAwLCB0aGlzLm11c2ljQnVzISk7XG4gICAgfVxuXG4gICAgdGhpcy5zdGVwID0gKHRoaXMuc3RlcCArIDEpICUgNjQ7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSxcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHBlYWtHYWluOiBudW1iZXIsXG4gICAgZGVzdDogQXVkaW9Ob2RlLFxuICAgIGF0dGFjayA9IDAuMDA4XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnRUaW1lKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUpO1xuICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwZWFrR2Fpbiwgc3RhcnRUaW1lICsgYXR0YWNrKTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0VGltZSArIGR1cmF0aW9uKTtcbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KHN0YXJ0VGltZSk7XG4gICAgb3NjLnN0b3Aoc3RhcnRUaW1lICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheU5vaXNlVGljayhcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHBlYWtHYWluOiBudW1iZXIsXG4gICAgaGlnaHBhc3NIejogbnVtYmVyLFxuICAgIGRlc3Q6IEF1ZGlvTm9kZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBidWZTaXplID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIGR1cmF0aW9uKSk7XG4gICAgY29uc3QgYnVmID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZlNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2hpZ2hwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gaGlnaHBhc3NIejtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUocGVha0dhaW4sIHN0YXJ0VGltZSk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBzdGFydFRpbWUgKyBkdXJhdGlvbik7XG4gICAgc3JjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgc3JjLnN0YXJ0KHN0YXJ0VGltZSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBUQUNUSUxFIFNZTlRIIFNGWCA9PT09PT09PT09PT09PT09PT09PVxuXG4gIC8qKiBUYWN0aWxlIEJha2VsaXRlIHN3aXRjaCBjbGljayAqL1xuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IHNmeCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIHRoaXMucGxheVRvbmUoMTIwMCwgJ3RyaWFuZ2xlJywgbm93LCAwLjAzLCAwLjE4LCBzZngsIDAuMDAyKTtcbiAgICB0aGlzLnBsYXlUb25lKDQyMCwgJ3NpbmUnLCBub3cgKyAwLjAwNiwgMC4wMzUsIDAuMTQsIHNmeCwgMC4wMDIpO1xuICB9XG5cbiAgLyoqIE1ldGFsbGljIHBhdGNoLWNsaXAgc25hcCB3aGVuIHBsYWNpbmcgbW92YWJsZSBwYXJlbnRoZXNlcyAqL1xuICBwdWJsaWMgcGxheUJyYWNrZXRTbmFwKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IHNmeCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhc2Z4IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIHRoaXMucGxheVRvbmUoODgwLCAnc3F1YXJlJywgbm93LCAwLjA0LCAwLjA5LCBzZngsIDAuMDAyKTtcbiAgICB0aGlzLnBsYXlUb25lKDEzMjAsICd0cmlhbmdsZScsIG5vdyArIDAuMDI1LCAwLjA2LCAwLjEzLCBzZngsIDAuMDAyKTtcbiAgfVxuXG4gIC8qKiBWYWxpZCBQRU1EQVMgb3BlcmF0aW9uIHB1bHNlICsgaGFybW9uaWMgcGl0Y2ggY2xpbWIgKi9cbiAgcHVibGljIHBsYXlWYWxpZFB1bHNlKGNvbWJvU3RlcCA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnVubG9jaygpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBzZnggPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBzY2FsZSA9IFszMjkuNjMsIDM5Mi4wLCA0NDAuMCwgNTIzLjI1LCA1ODcuMzMsIDY1OS4yNSwgNzgzLjk5XTtcbiAgICBjb25zdCBiYXNlID0gc2NhbGVbY29tYm9TdGVwICUgc2NhbGUubGVuZ3RoXTtcblxuICAgIC8vIEVsZWN0cmljIHRyYWNlIHN3ZWVwXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlICogMC41LCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlLCBub3cgKyAwLjEyKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIDAuMDIpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4yNCk7XG4gICAgY29uc3QgbHAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgbHAudHlwZSA9ICdsb3dwYXNzJztcbiAgICBscC5mcmVxdWVuY3kudmFsdWUgPSAyMjAwO1xuICAgIG9zYy5jb25uZWN0KGxwKTtcbiAgICBscC5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdChzZngpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjYpO1xuXG4gICAgLy8gQ3Jpc3AgaGFybW9uaWMgcGluZ1xuICAgIHRoaXMucGxheVRvbmUoYmFzZSAqIDIsICdzaW5lJywgbm93ICsgMC4wNiwgMC4yMiwgMC4xNiwgc2Z4LCAwLjAwNSk7XG4gIH1cblxuICAvKiogU2hvcnQtY2lyY3VpdCBzcGFyayBidXp6ICsgY3JhY2tsZSAqL1xuICBwdWJsaWMgcGxheVNob3J0Q2lyY3VpdCgpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9jaygpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBzZnggPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIEhhcnNoIGRldHVuZWQgYnV6eiBkcm9wXG4gICAgZm9yIChjb25zdCBkZXR1bmUgb2YgWy0xNCwgMTddKSB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2NSArIGRldHVuZSwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg2Miwgbm93ICsgMC4zNCk7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4zNik7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChzZngpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjM4KTtcbiAgICB9XG5cbiAgICAvLyBFbGVjdHJpYyBjcmFja2xlIGJ1cnN0XG4gICAgdGhpcy5wbGF5Tm9pc2VUaWNrKG5vdywgMC4xOCwgMC4yMiwgMTgwMCwgc2Z4KTtcbiAgfVxuXG4gIC8qKiBWb2x0YWdlIHNwaWtlIGVycmF0aWMgZmxpY2tlciBjaGlycCAqL1xuICBwdWJsaWMgcGxheVNwaWtlR2xpdGNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBzZnggPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIXNmeCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICB0aGlzLnBsYXlUb25lKDE0ODAsICdzcXVhcmUnLCBub3csIDAuMDM1LCAwLjA0NSwgc2Z4LCAwLjAwMSk7XG4gICAgdGhpcy5wbGF5VG9uZSg5OTAsICdzcXVhcmUnLCBub3cgKyAwLjAzNSwgMC4wNCwgMC4wMzUsIHNmeCwgMC4wMDEpO1xuICB9XG5cbiAgLyoqIENsZWFuIFBhdGNoIEJvbnVzIC8gQ2lyY3VpdCBQb3dlci1VcCBoYXJtb25pYyBzeW50aCBjaGltZSAqL1xuICBwdWJsaWMgcGxheUNpcmN1aXRDb21wbGV0ZShjbGVhblBhdGNoOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgc2Z4ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFzZnggfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBjbGVhblBhdGNoXG4gICAgICA/IFs0NDAuMCwgNTU0LjM3LCA2NTkuMjUsIDg4MC4wLCAxMTA4LjczXSAvLyBCcmlnaHQgQS1tYWpvciA5dGggYXJwZWdnaW9cbiAgICAgIDogWzMyOS42MywgMzkyLjAsIDUyMy4yNSwgNjU5LjI1XTtcblxuICAgIG5vdGVzLmZvckVhY2goKG4sIGlkeCkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShuLCAndHJpYW5nbGUnLCBub3cgKyBpZHggKiAwLjA2NSwgMC40MiwgMC4xOCwgc2Z4LCAwLjAwOCk7XG4gICAgICB0aGlzLnBsYXlUb25lKG4gKiAwLjUsICdzaW5lJywgbm93ICsgaWR4ICogMC4wNjUsIDAuMzgsIDAuMTEsIHNmeCwgMC4wMSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0b3BTZXF1ZW5jZXIoKTtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFN5bnRoQXVkaW8gfSBmcm9tICcuLi9hdWRpby9TeW50aEF1ZGlvJztcbmltcG9ydCB7IE9TQ0lMTEFUT1JfTEFZRVJTIH0gZnJvbSAnLi4vZ2FtZS9MZXZlbHMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHN5bnRoITogU3ludGhBdWRpbztcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IGhpZ2hTY29yZTogMCwgbWF4TGV2ZWxSZWFjaGVkOiAxLCBiZXN0U3RyZWFrOiAwIH07XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cmFjZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwdWxzZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB1aUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVmdEtub2IhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmlnaHRLbm9iITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHB1bHNlVGltZSA9IDA7XG4gIHByaXZhdGUgX3N0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5fc3RhcnRpbmcgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BjYl9ib2FyZCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BjYl9ib2FyZCcsICdhc3NldHMvYmFja2dyb3VuZHMvcGNiX2JvYXJkLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdiYWtlbGl0ZV9rbm9iJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnYmFrZWxpdGVfa25vYicsICdhc3NldHMvc3ByaXRlcy9iYWtlbGl0ZV9rbm9iLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdjaXJjdWl0X3NvY2tldCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NpcmN1aXRfc29ja2V0JywgJ2Fzc2V0cy9zcHJpdGVzL2NpcmN1aXRfc29ja2V0LnBuZycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5fc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN5bnRoID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3N5bnRoJykgYXMgU3ludGhBdWRpbztcbiAgICB0aGlzLnB1bHNlVGltZSA9IDA7XG5cbiAgICAvLyBVcGRhdGUgd2luZG93LmdhbWUgc3RhdGVcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgfVxuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BjYl9ib2FyZCcpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHJhY2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHVsc2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudWlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIHJvdGFyeSBrbm9ic1xuICAgIHRoaXMubGVmdEtub2IgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFrZWxpdGVfa25vYicpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmlnaHRLbm9iID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jha2VsaXRlX2tub2InKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuYnVpbGRMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBoaWdoIHNjb3JlIGFzeW5jaHJvbm91c2x5XG4gICAgbG9hZFN0YXRlPFNhdmVEYXRhPigncGVtZGFzX2NpcmN1aXRfc2F2ZV92MScsIHtcbiAgICAgIGhpZ2hTY29yZTogMCxcbiAgICAgIG1heExldmVsUmVhY2hlZDogMSxcbiAgICAgIGJlc3RTdHJlYWs6IDAsXG4gICAgfSkudGhlbigoZGF0YSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdUaXRsZVNjZW5lJykpIHJldHVybjtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBkYXRhO1xuICAgICAgdGhpcy5idWlsZExheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnVGl0bGVTY2VuZScpKSByZXR1cm47XG4gICAgICB0aGlzLmJ1aWxkTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIEtleWJvYXJkIHN0YXJ0XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNjQwO1xuICAgIGNvbnN0IGtub2JTaXplID0gY29tcGFjdCA/IDY0IDogTWF0aC5taW4oMTA0LCB3ICogMC4wODUpO1xuICAgIGNvbnN0IGtub2JTY2FsZSA9IGtub2JTaXplIC8gMjU2O1xuICAgIHRoaXMubGVmdEtub2JcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC4xNCwgaCAqIDAuNzYpXG4gICAgICAuc2V0U2NhbGUoa25vYlNjYWxlKVxuICAgICAgLnNldFJvdGF0aW9uKC0wLjQ1KTtcbiAgICB0aGlzLnJpZ2h0S25vYlxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjg2LCBoICogMC43NilcbiAgICAgIC5zZXRTY2FsZShrbm9iU2NhbGUpXG4gICAgICAuc2V0Um90YXRpb24oMC41NSk7XG5cbiAgICB0aGlzLmRyYXdBbWJpZW50VHJhY2VzKHcsIGgpO1xuXG4gICAgLy8gUmVidWlsZCBVSSBjb250YWluZXJcbiAgICB0aGlzLnVpQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU7XG5cbiAgICAvLyBTdWJ0bGUgZGFyayByZWNlc3NlZCBzeW50aCBmYWNlcGxhdGUgYmVoaW5kIHRpdGxlIGZvciBjcnlzdGFsLWNsZWFyIGNvbnRyYXN0XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDM2LCBjb21wYWN0ID8gNTQwIDogNjgwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAzMTAgOiA0MTApO1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHgwOTBlMTUsIDAuODYpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMiwgMHhjODc1MzMsIDAuODUpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gcGFuZWxXIC8gMiwgY3kgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgxLCAweDAwZjBmZiwgMC4yOCk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyICsgNiwgY3kgLSBwYW5lbEggLyAyICsgNiwgcGFuZWxXIC0gMTIsIHBhbmVsSCAtIDEyLCAxMik7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQocGxhdGUpO1xuXG4gICAgLy8gVG9wIG1pbmktbGFiZWxcbiAgICBjb25zdCB0b3BCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBwYW5lbEggKiAwLjM3LCAnQU5BTE9HIFNZTlRIRVNJUyAvLyBHUkFERSA1IE9SREVSIE9GIE9QRVJBVElPTlMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmFhNDQnLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLjUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlDb250YWluZXIuYWRkKHRvcEJhZGdlKTtcblxuICAgIC8vIE1haW4gdGl0bGVcbiAgICBjb25zdCB0aXRsZVNpemUgPSBjb21wYWN0ID8gMzAgOiBNYXRoLm1pbig1MCwgTWF0aC5mbG9vcih3ICogMC4wNDQpKTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBwYW5lbEggKiAwLjIxLCAnUEVNREFTIENJUkNVSVQgQk9BUkQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHt0aXRsZVNpemV9cHhgLFxuICAgICAgICBjb2xvcjogJyMwMGYwZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDQxYTI0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZCh0aXRsZSk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIGZvcm11bGEgc3RyaXAgc2hvd2luZyB0aGUgMiBtb2Rlc1xuICAgIGNvbnN0IGZvcm11bGFZID0gY3kgLSBwYW5lbEggKiAwLjAzO1xuICAgIGNvbnN0IGZvcm11bGFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBmb3JtdWxhWSwgJ3sgWyAoICkgXSB9ICBcdTIxOTIgIFx1MDBENyAgXHUwMEY3ICBcdTIxOTIgICsgIC0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNlOGY2ZjgnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGUxOTI2JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxNCwgeTogNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChmb3JtdWxhVGV4dCk7XG5cbiAgICAvLyBTaG9ydCBwaXRjaCBsaW5lXG4gICAgY29uc3QgcGl0Y2ggPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSArIHBhbmVsSCAqIDAuMTEsXG4gICAgICAgICdUYXAgb3BlcmF0b3JzIGluIFBFTURBUyBvcmRlciBvciBwYXRjaCAoICkgdG8gaGl0IHRhcmdldCB2b2x0YWdlLlxcbkVhY2ggY29tcGxldGVkIGNpcmN1aXQgcG93ZXJzIHVwIGEgbGl2ZSBhbmFsb2cgc3ludGggbGF5ZXIuJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjYjdjZGQ2JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHBhbmVsVyAtIDQ4IH0sXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChwaXRjaCk7XG5cbiAgICAvLyBQT1dFUiBPTiBidXR0b25cbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIyMCA6IDI3MDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ4IDogNTg7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgcGFuZWxIICogMC4yODtcblxuICAgIGNvbnN0IGJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgYnRuWSk7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXJlZDogYm9vbGVhbikgPT4ge1xuICAgICAgYnRuQmcuY2xlYXIoKTtcbiAgICAgIGJ0bkJnLmZpbGxTdHlsZShob3ZlcmVkID8gMHgwMGYwZmYgOiAweDBiM2I0OSwgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEwKTtcbiAgICAgIGJ0bkJnLmxpbmVTdHlsZSgyLjUsIGhvdmVyZWQgPyAweGZmZmZmZiA6IDB4MDBmMGZmLCAxKTtcbiAgICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlKTtcblxuICAgIGNvbnN0IGJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2QTEgUE9XRVIgT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNlOGZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJ0bkNvbnRhaW5lci5hZGQoW2J0bkJnLCBidG5MYWJlbF0pO1xuICAgIGJ0bkNvbnRhaW5lci5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgIGJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuQ29udGFpbmVyLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGRyYXdCdG4odHJ1ZSk7XG4gICAgICBidG5MYWJlbC5zZXRDb2xvcignIzA1MTQxYycpO1xuICAgIH0pO1xuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGRyYXdCdG4oZmFsc2UpO1xuICAgICAgYnRuTGFiZWwuc2V0Q29sb3IoJyNlOGZmZmYnKTtcbiAgICB9KTtcbiAgICBidG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChidG5Db250YWluZXIpO1xuXG4gICAgLy8gQm90dG9tIHN0YXR1cyAvIG9zY2lsbGF0b3IgcHJldmlldyArIGhpZ2ggc2NvcmVcbiAgICBjb25zdCBmb290WSA9IGN5ICsgcGFuZWxIICogMC40MjtcbiAgICBjb25zdCBoc1N0ciA9XG4gICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA+IDBcbiAgICAgICAgPyBgSElHSCBTQ09SRTogJHt0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZX0gIFx1MjAyMiAgQkVTVCBTVFJFQUs6ICR7dGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrfWBcbiAgICAgICAgOiAnNiBBTkFMT0cgT1NDSUxMQVRPUlMgUkVBRFkgIFx1MjAyMiAgMTAgQ0lSQ1VJVFMgKyBFTkRMRVNTIExBQic7XG4gICAgY29uc3QgZm9vdGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBmb290WSwgaHNTdHIsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzdkYTNiMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlDb250YWluZXIuYWRkKGZvb3Rlcik7XG5cbiAgICAvLyBPc2NpbGxhdG9yIExFRCBwcmV2aWV3IGluZGljYXRvcnMgd2l0aCBjcmlzcCBsYWJlbHMgYWxvbmcgdG9wIG9mIHBhbmVsXG4gICAgY29uc3QgbGVkU3BhY2luZyA9IGNvbXBhY3QgPyA1NCA6IDc0O1xuICAgIGNvbnN0IGxlZFN0YXJ0WCA9IGN4IC0gKChPU0NJTExBVE9SX0xBWUVSUy5sZW5ndGggLSAxKSAqIGxlZFNwYWNpbmcpIC8gMjtcbiAgICBjb25zdCBsZWRZID0gY3kgLSBwYW5lbEggLyAyIC0gKGNvbXBhY3QgPyAxOCA6IDI2KTtcbiAgICBpZiAobGVkWSA+IDIyKSB7XG4gICAgICBPU0NJTExBVE9SX0xBWUVSUy5mb3JFYWNoKChvc2MsIGkpID0+IHtcbiAgICAgICAgY29uc3QgbHggPSBsZWRTdGFydFggKyBpICogbGVkU3BhY2luZztcbiAgICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuY2lyY2xlKGx4LCBsZWRZIC0gNCwgNC41LCBvc2MuY29sb3IsIDAuOTUpO1xuICAgICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KGx4LCBsZWRZICsgOCwgb3NjLnNob3J0LCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzllYzJjZicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHRoaXMudWlDb250YWluZXIuYWRkKFtkb3QsIGxibF0pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QW1iaWVudFRyYWNlcyh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudHJhY2VHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4Yzg3NTMzLCAwLjQyKTtcblxuICAgIC8vIExlZnQgY29wcGVyIHRyYWNlIHBhdGhcbiAgICB0aGlzLnRyYWNlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMudHJhY2VHZngubW92ZVRvKHcgKiAwLjA2LCBoICogMC4yNik7XG4gICAgdGhpcy50cmFjZUdmeC5saW5lVG8odyAqIDAuMTQsIGggKiAwLjI2KTtcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVUbyh3ICogMC4xOCwgaCAqIDAuMzYpO1xuICAgIHRoaXMudHJhY2VHZngubGluZVRvKHcgKiAwLjE4LCBoICogMC42Nik7XG4gICAgdGhpcy50cmFjZUdmeC5saW5lVG8odyAqIDAuMTQsIGggKiAwLjc2KTtcbiAgICB0aGlzLnRyYWNlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFJpZ2h0IGNvcHBlciB0cmFjZSBwYXRoXG4gICAgdGhpcy50cmFjZUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnRyYWNlR2Z4Lm1vdmVUbyh3ICogMC45NCwgaCAqIDAuMjYpO1xuICAgIHRoaXMudHJhY2VHZngubGluZVRvKHcgKiAwLjg2LCBoICogMC4yNik7XG4gICAgdGhpcy50cmFjZUdmeC5saW5lVG8odyAqIDAuODIsIGggKiAwLjM2KTtcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVUbyh3ICogMC44MiwgaCAqIDAuNjYpO1xuICAgIHRoaXMudHJhY2VHZngubGluZVRvKHcgKiAwLjg2LCBoICogMC43Nik7XG4gICAgdGhpcy50cmFjZUdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5fc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLl9zdGFydGluZyA9IHRydWU7XG4gICAgdGhpcy5zeW50aC51bmxvY2soKTtcbiAgICB0aGlzLnN5bnRoLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc3ludGgucGxheVZhbGlkUHVsc2UoMik7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJywgeyBsZXZlbEluZGV4OiAwLCBzY29yZTogMCwgY2xlYW5TdHJlYWs6IDAsIGlzRW5kbGVzczogZmFsc2UgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHJvdGFyeSBicmVhdGhpbmcgb24gdGl0bGUga25vYnNcbiAgICBpZiAodGhpcy5sZWZ0S25vYiAmJiB0aGlzLnJpZ2h0S25vYikge1xuICAgICAgdGhpcy5sZWZ0S25vYi5zZXRSb3RhdGlvbigtMC40NSArIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogMS4xKSAqIDAuMjIpO1xuICAgICAgdGhpcy5yaWdodEtub2Iuc2V0Um90YXRpb24oMC41NSArIE1hdGguY29zKHRoaXMucHVsc2VUaW1lICogMC45KSAqIDAuMjIpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIHRyYXZlbGluZyBlbGVjdHJpYyBwdWxzZSBhbG9uZyBzaWRlIHRyYWNlc1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLnB1bHNlR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgdCA9ICh0aGlzLnB1bHNlVGltZSAqIDAuNTUpICUgMTtcbiAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcihoICogMC4yOCwgaCAqIDAuNzIsIHQpO1xuICAgIHRoaXMucHVsc2VHZnguZmlsbFN0eWxlKDB4MDBmMGZmLCAwLjg1KTtcbiAgICB0aGlzLnB1bHNlR2Z4LmZpbGxDaXJjbGUodyAqIDAuMTgsIHB5LCA0LjUpO1xuICAgIHRoaXMucHVsc2VHZnguZmlsbFN0eWxlKDB4ZmZhYTMzLCAwLjg1KTtcbiAgICB0aGlzLnB1bHNlR2Z4LmZpbGxDaXJjbGUodyAqIDAuODIsIGggLSBweSwgNC41KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENpcmN1aXRUb2tlbiwgTnVtVG9rZW4sIE9wU3ltYm9sLCBPcGVuQnJhY2tldCwgQ2xvc2VCcmFja2V0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5sZXQgX3Rva1NlcSA9IDA7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRva0lkKHByZWZpeCA9ICd0Jyk6IHN0cmluZyB7XG4gIF90b2tTZXEgKz0gMTtcbiAgcmV0dXJuIGAke3ByZWZpeH1fJHtfdG9rU2VxfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbG9uZVRva2Vucyh0b2tlbnM6IENpcmN1aXRUb2tlbltdKTogQ2lyY3VpdFRva2VuW10ge1xuICByZXR1cm4gdG9rZW5zLm1hcCgodCkgPT4ge1xuICAgIGlmICh0LnR5cGUgPT09ICdudW0nKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICAuLi50LFxuICAgICAgICBzcGlrZVZhbHVlczogdC5zcGlrZVZhbHVlcyA/IFsuLi50LnNwaWtlVmFsdWVzXSA6IHVuZGVmaW5lZCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7IC4uLnQgfTtcbiAgfSk7XG59XG5cbi8qKlxuICogQ29tcHV0ZSBuZXN0aW5nIGRlcHRoIGF0IGV2ZXJ5IHRva2VuIGluZGV4LlxuICogT3BlbiBicmFja2V0cyBzaXQgYXQgdGhlIGRlcHRoIHRoZXkgb3BlbiBpbnRvOyBjbG9zZSBicmFja2V0cyBzaXQgYXQgdGhlIGRlcHRoIHRoZXkgY2xvc2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlRGVwdGhzKHRva2VuczogQ2lyY3VpdFRva2VuW10pOiBudW1iZXJbXSB7XG4gIGNvbnN0IGRlcHRoczogbnVtYmVyW10gPSBbXTtcbiAgbGV0IGRlcHRoID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b2tlbnMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCB0ID0gdG9rZW5zW2ldO1xuICAgIGlmICh0LnR5cGUgPT09ICdvcGVuJykge1xuICAgICAgZGVwdGggKz0gMTtcbiAgICAgIGRlcHRocy5wdXNoKGRlcHRoKTtcbiAgICB9IGVsc2UgaWYgKHQudHlwZSA9PT0gJ2Nsb3NlJykge1xuICAgICAgZGVwdGhzLnB1c2goZGVwdGgpO1xuICAgICAgZGVwdGggPSBNYXRoLm1heCgwLCBkZXB0aCAtIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICBkZXB0aHMucHVzaChkZXB0aCk7XG4gICAgfVxuICB9XG4gIHJldHVybiBkZXB0aHM7XG59XG5cbi8qKlxuICogUmV0dXJucyBhbGwgdG9rZW4gaW5kaWNlcyBvZiBvcGVyYXRvcnMgdGhhdCBhcmUgc3RyaWN0bHkgdmFsaWQgdG8gZXZhbHVhdGUgbmV4dFxuICogYWNjb3JkaW5nIHRvIEdyYWRlIDUgT3JkZXIgb2YgT3BlcmF0aW9ucyAoUEVNREFTKTpcbiAqIDEuIElubmVybW9zdCBncm91cGluZyBzeW1ib2xzIGZpcnN0IChoaWdoZXN0IG5lc3RpbmcgZGVwdGggYW1vbmcgcmVtYWluaW5nIG9wZXJhdG9ycylcbiAqIDIuIEluc2lkZSBlYWNoIGlubmVybW9zdCBncm91cCwgbGVmdG1vc3QgXHUwMEQ3IG9yIFx1MDBGNyBmaXJzdFxuICogMy4gT3RoZXJ3aXNlLCBsZWZ0bW9zdCArIG9yIC0gaW4gdGhhdCBpbm5lcm1vc3QgZ3JvdXBcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFZhbGlkT3BlcmF0b3JJbmRpY2VzKHRva2VuczogQ2lyY3VpdFRva2VuW10pOiBudW1iZXJbXSB7XG4gIGNvbnN0IGRlcHRocyA9IGNvbXB1dGVEZXB0aHModG9rZW5zKTtcbiAgbGV0IG1heE9wRGVwdGggPSAtMTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b2tlbnMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAodG9rZW5zW2ldLnR5cGUgPT09ICdvcCcgJiYgZGVwdGhzW2ldID4gbWF4T3BEZXB0aCkge1xuICAgICAgbWF4T3BEZXB0aCA9IGRlcHRoc1tpXTtcbiAgICB9XG4gIH1cbiAgaWYgKG1heE9wRGVwdGggPCAwKSByZXR1cm4gW107XG5cbiAgLy8gUGFydGl0aW9uIG9wZXJhdG9ycyBhdCBtYXhPcERlcHRoIGludG8gaW5kZXBlbmRlbnQgY29udGlndW91cyBzcGFuc1xuICAvLyAoc2VwYXJhdGVkIGJ5IGFueSB0b2tlbiB3aG9zZSBkZXB0aCA8IG1heE9wRGVwdGggb3IgYSBjbG9zZS9vcGVuIGJvdW5kYXJ5KS5cbiAgY29uc3Qgc3BhbnM6IG51bWJlcltdW10gPSBbXTtcbiAgbGV0IGN1cnJlbnRTcGFuOiBudW1iZXJbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHRva2Vucy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHQgPSB0b2tlbnNbaV07XG4gICAgaWYgKHQudHlwZSA9PT0gJ29wJyAmJiBkZXB0aHNbaV0gPT09IG1heE9wRGVwdGgpIHtcbiAgICAgIGN1cnJlbnRTcGFuLnB1c2goaSk7XG4gICAgfSBlbHNlIGlmIChkZXB0aHNbaV0gPCBtYXhPcERlcHRoIHx8IHQudHlwZSA9PT0gJ2Nsb3NlJyB8fCB0LnR5cGUgPT09ICdvcGVuJykge1xuICAgICAgaWYgKGN1cnJlbnRTcGFuLmxlbmd0aCA+IDApIHtcbiAgICAgICAgc3BhbnMucHVzaChjdXJyZW50U3Bhbik7XG4gICAgICAgIGN1cnJlbnRTcGFuID0gW107XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGlmIChjdXJyZW50U3Bhbi5sZW5ndGggPiAwKSBzcGFucy5wdXNoKGN1cnJlbnRTcGFuKTtcblxuICBjb25zdCB2YWxpZDogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChjb25zdCBzcGFuIG9mIHNwYW5zKSB7XG4gICAgY29uc3QgZmlyc3RNdWxEaXYgPSBzcGFuLmZpbmQoKGlkeCkgPT4ge1xuICAgICAgY29uc3QgdG9rID0gdG9rZW5zW2lkeF07XG4gICAgICByZXR1cm4gdG9rLnR5cGUgPT09ICdvcCcgJiYgKHRvay5vcCA9PT0gJ1x1MDBENycgfHwgdG9rLm9wID09PSAnXHUwMEY3Jyk7XG4gICAgfSk7XG4gICAgaWYgKGZpcnN0TXVsRGl2ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHZhbGlkLnB1c2goZmlyc3RNdWxEaXYpO1xuICAgIH0gZWxzZSBpZiAoc3Bhbi5sZW5ndGggPiAwKSB7XG4gICAgICB2YWxpZC5wdXNoKHNwYW5bMF0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gdmFsaWQ7XG59XG5cbi8qKlxuICogUHJvdmlkZXMgYSBjcmlzcCBlZHVjYXRpb25hbCBzaG9ydC1jaXJjdWl0IGRpYWdub3N0aWMgbWVzc2FnZSB3aGVuIGEgcGxheWVyIHRhcHMgYW4gb3V0LW9mLW9yZGVyIG9wZXJhdG9yLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZGlhZ25vc2VXcm9uZ09wZXJhdG9yKHRva2VuczogQ2lyY3VpdFRva2VuW10sIGNsaWNrZWRJZHg6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGRlcHRocyA9IGNvbXB1dGVEZXB0aHModG9rZW5zKTtcbiAgbGV0IG1heE9wRGVwdGggPSAtMTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b2tlbnMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAodG9rZW5zW2ldLnR5cGUgPT09ICdvcCcgJiYgZGVwdGhzW2ldID4gbWF4T3BEZXB0aCkge1xuICAgICAgbWF4T3BEZXB0aCA9IGRlcHRoc1tpXTtcbiAgICB9XG4gIH1cbiAgY29uc3QgY2xpY2tlZERlcHRoID0gZGVwdGhzW2NsaWNrZWRJZHhdID8/IDA7XG4gIGlmIChjbGlja2VkRGVwdGggPCBtYXhPcERlcHRoKSB7XG4gICAgcmV0dXJuICdTSE9SVCBDSVJDVUlUISBTT0xWRSBJTk5FUk1PU1QgKCApIFsgXSB7IH0gRklSU1QnO1xuICB9XG4gIGNvbnN0IGNsaWNrZWRUb2sgPSB0b2tlbnNbY2xpY2tlZElkeF07XG4gIGlmIChjbGlja2VkVG9rPy50eXBlID09PSAnb3AnICYmIChjbGlja2VkVG9rLm9wID09PSAnKycgfHwgY2xpY2tlZFRvay5vcCA9PT0gJy0nKSkge1xuICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgXHUwMEQ3IG9yIFx1MDBGNyBhdCB0aGUgc2FtZSBzcGFuXG4gICAgbGV0IHNwYW5TdGFydCA9IGNsaWNrZWRJZHg7XG4gICAgd2hpbGUgKHNwYW5TdGFydCA+IDAgJiYgZGVwdGhzW3NwYW5TdGFydCAtIDFdID49IG1heE9wRGVwdGggJiYgdG9rZW5zW3NwYW5TdGFydCAtIDFdLnR5cGUgIT09ICdvcGVuJykge1xuICAgICAgc3BhblN0YXJ0LS07XG4gICAgfVxuICAgIGxldCBzcGFuRW5kID0gY2xpY2tlZElkeDtcbiAgICB3aGlsZSAoc3BhbkVuZCA8IHRva2Vucy5sZW5ndGggLSAxICYmIGRlcHRoc1tzcGFuRW5kICsgMV0gPj0gbWF4T3BEZXB0aCAmJiB0b2tlbnNbc3BhbkVuZCArIDFdLnR5cGUgIT09ICdjbG9zZScpIHtcbiAgICAgIHNwYW5FbmQrKztcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHNwYW5TdGFydDsgaSA8PSBzcGFuRW5kOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSB0b2tlbnNbaV07XG4gICAgICBpZiAodC50eXBlID09PSAnb3AnICYmICh0Lm9wID09PSAnXHUwMEQ3JyB8fCB0Lm9wID09PSAnXHUwMEY3JykpIHtcbiAgICAgICAgcmV0dXJuICdTSE9SVCBDSVJDVUlUISBTT0xWRSBcdTAwRDcgLyBcdTAwRjcgQkVGT1JFICsgLyAtJztcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuICdTSE9SVCBDSVJDVUlUISBFVkFMVUFURSBTQU1FLVRJRVIgT1BTIExFRlQgVE8gUklHSFQnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbEJpbmFyeShhOiBudW1iZXIsIG9wOiBPcFN5bWJvbCwgYjogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gIHN3aXRjaCAob3ApIHtcbiAgICBjYXNlICcrJzogcmV0dXJuIGEgKyBiO1xuICAgIGNhc2UgJy0nOiByZXR1cm4gYSAtIGI7XG4gICAgY2FzZSAnXHUwMEQ3JzogcmV0dXJuIGEgKiBiO1xuICAgIGNhc2UgJ1x1MDBGNyc6XG4gICAgICBpZiAoYiA9PT0gMCkgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYSAvIGI7XG4gIH1cbn1cblxuZXhwb3J0IGludGVyZmFjZSBTdGVwUmVzdWx0IHtcbiAgbmV4dFRva2VuczogQ2lyY3VpdFRva2VuW107XG4gIGxlZnRWYWw6IG51bWJlcjtcbiAgcmlnaHRWYWw6IG51bWJlcjtcbiAgb3A6IE9wU3ltYm9sO1xuICByZXN1bHQ6IG51bWJlcjtcbiAgcmVzdWx0SW5kZXg6IG51bWJlcjtcbiAgc3RyaXBwZWRCcmFja2V0czogbnVtYmVyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlPcGVyYXRvcih0b2tlbnM6IENpcmN1aXRUb2tlbltdLCBvcElkeDogbnVtYmVyKTogU3RlcFJlc3VsdCB8IG51bGwge1xuICBjb25zdCBsZWZ0VG9rID0gdG9rZW5zW29wSWR4IC0gMV07XG4gIGNvbnN0IG9wVG9rID0gdG9rZW5zW29wSWR4XTtcbiAgY29uc3QgcmlnaHRUb2sgPSB0b2tlbnNbb3BJZHggKyAxXTtcbiAgaWYgKCFsZWZ0VG9rIHx8ICFyaWdodFRvayB8fCBsZWZ0VG9rLnR5cGUgIT09ICdudW0nIHx8IG9wVG9rLnR5cGUgIT09ICdvcCcgfHwgcmlnaHRUb2sudHlwZSAhPT0gJ251bScpIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuICBjb25zdCByYXdSZXN1bHQgPSBldmFsQmluYXJ5KGxlZnRUb2sudmFsdWUsIG9wVG9rLm9wLCByaWdodFRvay52YWx1ZSk7XG4gIGlmIChyYXdSZXN1bHQgPT09IG51bGwgfHwgIU51bWJlci5pc0Zpbml0ZShyYXdSZXN1bHQpKSByZXR1cm4gbnVsbDtcbiAgLy8gUm91bmQgdG8gMiBkZWNpbWFscyBvbmx5IGlmIHNvbWVob3cgbm9uLWludGVnZXIgKGN1cmF0ZWQvZW5kbGVzcyBsZXZlbHMgYXJlIGludGVnZXJzKVxuICBjb25zdCByZXN1bHQgPSBOdW1iZXIuaXNJbnRlZ2VyKHJhd1Jlc3VsdCkgPyByYXdSZXN1bHQgOiBNYXRoLnJvdW5kKHJhd1Jlc3VsdCAqIDEwMCkgLyAxMDA7XG5cbiAgY29uc3QgbmV4dCA9IGNsb25lVG9rZW5zKHRva2Vucyk7XG4gIGNvbnN0IHJlc1Rva2VuOiBOdW1Ub2tlbiA9IHtcbiAgICB0eXBlOiAnbnVtJyxcbiAgICBpZDogbmV4dFRva0lkKCdyZXMnKSxcbiAgICB2YWx1ZTogcmVzdWx0LFxuICAgIGlzRXZhbHVhdGVkOiB0cnVlLFxuICB9O1xuICBuZXh0LnNwbGljZShvcElkeCAtIDEsIDMsIHJlc1Rva2VuKTtcbiAgbGV0IHJlc0lkeCA9IG9wSWR4IC0gMTtcbiAgbGV0IHN0cmlwcGVkQnJhY2tldHMgPSAwO1xuXG4gIC8vIFN0cmlwIGFueSBub3ctcmVkdW5kYW50IHNpbmdsZS1udW1iZXIgZ3JvdXBpbmcgcGFpcjogKCBOICksIFsgTiBdLCB7IE4gfVxuICB3aGlsZSAoXG4gICAgcmVzSWR4ID4gMCAmJlxuICAgIHJlc0lkeCA8IG5leHQubGVuZ3RoIC0gMSAmJlxuICAgIG5leHRbcmVzSWR4IC0gMV0udHlwZSA9PT0gJ29wZW4nICYmXG4gICAgbmV4dFtyZXNJZHggKyAxXS50eXBlID09PSAnY2xvc2UnXG4gICkge1xuICAgIG5leHQuc3BsaWNlKHJlc0lkeCArIDEsIDEpO1xuICAgIG5leHQuc3BsaWNlKHJlc0lkeCAtIDEsIDEpO1xuICAgIHJlc0lkeCAtPSAxO1xuICAgIHN0cmlwcGVkQnJhY2tldHMgKz0gMTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgbmV4dFRva2VuczogbmV4dCxcbiAgICBsZWZ0VmFsOiBsZWZ0VG9rLnZhbHVlLFxuICAgIHJpZ2h0VmFsOiByaWdodFRvay52YWx1ZSxcbiAgICBvcDogb3BUb2sub3AsXG4gICAgcmVzdWx0LFxuICAgIHJlc3VsdEluZGV4OiByZXNJZHgsXG4gICAgc3RyaXBwZWRCcmFja2V0cyxcbiAgfTtcbn1cblxuLyoqXG4gKiBCdWlsZHMgYSBDaXJjdWl0VG9rZW5bXSBmcm9tIGZsYXQgbnVtYmVycywgb3BzLCBhbmQgYSBtb3ZhYmxlIHBhcmVudGhlc2lzIHBhaXIgW29wZW5OdW1JZHgsIGNsb3NlTnVtSWR4XS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkUGF0Y2hlZFRva2VucyhcbiAgbnVtYmVyczogbnVtYmVyW10sXG4gIG9wczogT3BTeW1ib2xbXSxcbiAgb3Blbk51bUlkeDogbnVtYmVyLFxuICBjbG9zZU51bUlkeDogbnVtYmVyLFxuICBzcGlrZT86IHsgbnVtSW5kZXg6IG51bWJlcjsgdmFsdWVzOiBudW1iZXJbXTsgY3VycmVudElkeDogbnVtYmVyIH1cbik6IENpcmN1aXRUb2tlbltdIHtcbiAgY29uc3QgdG9rZW5zOiBDaXJjdWl0VG9rZW5bXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG51bWJlcnMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoaSA9PT0gb3Blbk51bUlkeCkge1xuICAgICAgdG9rZW5zLnB1c2goeyB0eXBlOiAnb3BlbicsIGlkOiBuZXh0VG9rSWQoJ3BvJyksIGJyYWNrZXQ6ICcoJyB9KTtcbiAgICB9XG4gICAgY29uc3QgaXNTcGlrZSA9IHNwaWtlICYmIHNwaWtlLm51bUluZGV4ID09PSBpO1xuICAgIHRva2Vucy5wdXNoKHtcbiAgICAgIHR5cGU6ICdudW0nLFxuICAgICAgaWQ6IG5leHRUb2tJZCgncG4nKSxcbiAgICAgIHZhbHVlOiBpc1NwaWtlID8gc3Bpa2UudmFsdWVzW3NwaWtlLmN1cnJlbnRJZHggJSBzcGlrZS52YWx1ZXMubGVuZ3RoXSA6IG51bWJlcnNbaV0sXG4gICAgICBzcGlrZVZhbHVlczogaXNTcGlrZSA/IFsuLi5zcGlrZS52YWx1ZXNdIDogdW5kZWZpbmVkLFxuICAgICAgc3Bpa2VJbmRleDogaXNTcGlrZSA/IHNwaWtlLmN1cnJlbnRJZHggOiB1bmRlZmluZWQsXG4gICAgfSk7XG4gICAgaWYgKGkgPT09IGNsb3NlTnVtSWR4KSB7XG4gICAgICB0b2tlbnMucHVzaCh7IHR5cGU6ICdjbG9zZScsIGlkOiBuZXh0VG9rSWQoJ3BjJyksIGJyYWNrZXQ6ICcpJyB9KTtcbiAgICB9XG4gICAgaWYgKGkgPCBvcHMubGVuZ3RoKSB7XG4gICAgICB0b2tlbnMucHVzaCh7IHR5cGU6ICdvcCcsIGlkOiBuZXh0VG9rSWQoJ3BvcCcpLCBvcDogb3BzW2ldIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gdG9rZW5zO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyBhIGZ1bGwgdG9rZW4gbGlzdCBpbiBzdHJpY3QgUEVNREFTIG9yZGVyIGFuZCByZXR1cm5zIHRoZSBmaW5hbCB2b2x0YWdlICsgc3RlcCB0cmFjZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlVG9rZW5zRnVsbCh0b2tlbnM6IENpcmN1aXRUb2tlbltdKToge1xuICB2YWx1ZTogbnVtYmVyIHwgbnVsbDtcbiAgc3RlcHM6IHsgb3BJZHg6IG51bWJlcjsgcmVzdWx0OiBudW1iZXI7IHNuYXBzaG90OiBDaXJjdWl0VG9rZW5bXSB9W107XG59IHtcbiAgbGV0IGN1ciA9IGNsb25lVG9rZW5zKHRva2Vucyk7XG4gIGNvbnN0IHN0ZXBzOiB7IG9wSWR4OiBudW1iZXI7IHJlc3VsdDogbnVtYmVyOyBzbmFwc2hvdDogQ2lyY3VpdFRva2VuW10gfVtdID0gW107XG4gIGxldCBndWFyZCA9IDA7XG4gIHdoaWxlIChjdXIubGVuZ3RoID4gMSAmJiBndWFyZCA8IDMwKSB7XG4gICAgZ3VhcmQgKz0gMTtcbiAgICBjb25zdCB2YWxpZCA9IGdldFZhbGlkT3BlcmF0b3JJbmRpY2VzKGN1cik7XG4gICAgaWYgKHZhbGlkLmxlbmd0aCA9PT0gMCkgcmV0dXJuIHsgdmFsdWU6IG51bGwsIHN0ZXBzIH07XG4gICAgY29uc3Qgb3BJZHggPSB2YWxpZFswXTtcbiAgICBjb25zdCBzdGVwID0gYXBwbHlPcGVyYXRvcihjdXIsIG9wSWR4KTtcbiAgICBpZiAoIXN0ZXApIHJldHVybiB7IHZhbHVlOiBudWxsLCBzdGVwcyB9O1xuICAgIHN0ZXBzLnB1c2goeyBvcElkeCwgcmVzdWx0OiBzdGVwLnJlc3VsdCwgc25hcHNob3Q6IHN0ZXAubmV4dFRva2VucyB9KTtcbiAgICBjdXIgPSBzdGVwLm5leHRUb2tlbnM7XG4gIH1cbiAgaWYgKGN1ci5sZW5ndGggPT09IDEgJiYgY3VyWzBdLnR5cGUgPT09ICdudW0nKSB7XG4gICAgcmV0dXJuIHsgdmFsdWU6IGN1clswXS52YWx1ZSwgc3RlcHMgfTtcbiAgfVxuICByZXR1cm4geyB2YWx1ZTogbnVsbCwgc3RlcHMgfTtcbn1cblxuLyoqXG4gKiBIZWxwZXIgdG8gcGFyc2UgYSBzcGFjZS1zZXBhcmF0ZWQgbWF0aCBleHByZXNzaW9uIHN0cmluZyBpbnRvIENpcmN1aXRUb2tlbltdLlxuICogU3VwcG9ydHMgbnVtYmVycywgKywgLSwgXHUwMEQ3LCBcdTAwRjcsICgsICksIFssIF0sIHssIH0uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUV4cHJlc3Npb24oZXhwcjogc3RyaW5nLCBzcGlrZXM/OiBSZWNvcmQ8bnVtYmVyLCBudW1iZXJbXT4pOiBDaXJjdWl0VG9rZW5bXSB7XG4gIGNvbnN0IHBhcnRzID0gZXhwci50cmltKCkuc3BsaXQoL1xccysvKTtcbiAgY29uc3QgdG9rZW5zOiBDaXJjdWl0VG9rZW5bXSA9IFtdO1xuICBsZXQgbnVtQ291bnRlciA9IDA7XG4gIGZvciAoY29uc3QgcGFydCBvZiBwYXJ0cykge1xuICAgIGlmIChwYXJ0ID09PSAnKCcgfHwgcGFydCA9PT0gJ1snIHx8IHBhcnQgPT09ICd7Jykge1xuICAgICAgdG9rZW5zLnB1c2goeyB0eXBlOiAnb3BlbicsIGlkOiBuZXh0VG9rSWQoJ28nKSwgYnJhY2tldDogcGFydCBhcyBPcGVuQnJhY2tldCB9KTtcbiAgICB9IGVsc2UgaWYgKHBhcnQgPT09ICcpJyB8fCBwYXJ0ID09PSAnXScgfHwgcGFydCA9PT0gJ30nKSB7XG4gICAgICB0b2tlbnMucHVzaCh7IHR5cGU6ICdjbG9zZScsIGlkOiBuZXh0VG9rSWQoJ2MnKSwgYnJhY2tldDogcGFydCBhcyBDbG9zZUJyYWNrZXQgfSk7XG4gICAgfSBlbHNlIGlmIChwYXJ0ID09PSAnKycgfHwgcGFydCA9PT0gJy0nIHx8IHBhcnQgPT09ICdcdTAwRDcnIHx8IHBhcnQgPT09ICdcdTAwRjcnKSB7XG4gICAgICB0b2tlbnMucHVzaCh7IHR5cGU6ICdvcCcsIGlkOiBuZXh0VG9rSWQoJ29wJyksIG9wOiBwYXJ0IGFzIE9wU3ltYm9sIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB2YWwgPSBOdW1iZXIocGFydCk7XG4gICAgICBjb25zdCBzcGlrZVZhbHMgPSBzcGlrZXM/LltudW1Db3VudGVyXTtcbiAgICAgIHRva2Vucy5wdXNoKHtcbiAgICAgICAgdHlwZTogJ251bScsXG4gICAgICAgIGlkOiBuZXh0VG9rSWQoJ24nKSxcbiAgICAgICAgdmFsdWU6IHNwaWtlVmFscyA/IHNwaWtlVmFsc1swXSA6IHZhbCxcbiAgICAgICAgc3Bpa2VWYWx1ZXM6IHNwaWtlVmFscyA/IFsuLi5zcGlrZVZhbHNdIDogdW5kZWZpbmVkLFxuICAgICAgICBzcGlrZUluZGV4OiBzcGlrZVZhbHMgPyAwIDogdW5kZWZpbmVkLFxuICAgICAgfSk7XG4gICAgICBudW1Db3VudGVyICs9IDE7XG4gICAgfVxuICB9XG4gIHJldHVybiB0b2tlbnM7XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxEZWYsIE9wU3ltYm9sIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgcGFyc2VFeHByZXNzaW9uLCBidWlsZFBhdGNoZWRUb2tlbnMsIGV2YWx1YXRlVG9rZW5zRnVsbCB9IGZyb20gJy4vQ2lyY3VpdEVuZ2luZSc7XG5cbmV4cG9ydCBjb25zdCBPU0NJTExBVE9SX0xBWUVSUyA9IFtcbiAgeyBuYW1lOiAnU1VCIEJBU1MnLCBzaG9ydDogJ1NVQicsIGNvbG9yOiAweDAwZjBmZiB9LFxuICB7IG5hbWU6ICdXQVJNIFNBVycsIHNob3J0OiAnU0FXJywgY29sb3I6IDB4ZmZhODM0IH0sXG4gIHsgbmFtZTogJ0RFVFVORUQgUEFEJywgc2hvcnQ6ICdQQUQnLCBjb2xvcjogMHgzOWZmODggfSxcbiAgeyBuYW1lOiAnQVJQIFBVTFNFJywgc2hvcnQ6ICdBUlAnLCBjb2xvcjogMHhmZjRmZDggfSxcbiAgeyBuYW1lOiAnUkVUUk8gTEVBRCcsIHNob3J0OiAnTEVBRCcsIGNvbG9yOiAweGZmZTA0NyB9LFxuICB7IG5hbWU6ICdIQVJNT05JQyBEUlYnLCBzaG9ydDogJ0RSVicsIGNvbG9yOiAweDdiNjFmZiB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUN1cmF0ZWRMZXZlbHMoKTogTGV2ZWxEZWZbXSB7XG4gIHJldHVybiBbXG4gICAge1xuICAgICAgaWQ6IDEsXG4gICAgICB0aXRsZTogJ0NJUkNVSVQgMDEgLy8gUE9XRVIgUkFJTCcsXG4gICAgICBzdWJ0aXRsZTogJ1NFUVVFTkNFIE1PREUgXHUyMDE0IE1VTFRJUExZIEJFRk9SRSBBREQnLFxuICAgICAgbW9kZTogJ3NlcXVlbmNlJyxcbiAgICAgIG9zY2lsbGF0b3JVbmxvY2s6IDAsXG4gICAgICBvc2NpbGxhdG9yTmFtZTogJ1NVQiBCQVNTJyxcbiAgICAgIHRva2VuczogcGFyc2VFeHByZXNzaW9uKCc0ICsgMyBcdTAwRDcgMicpLFxuICAgICAgaGludDogJ1RhcCBcdTAwRDcgYmVmb3JlICsgdG8gcG93ZXIgdXAgdGhlIFN1YiBCYXNzIG9zY2lsbGF0b3IuJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAyLFxuICAgICAgdGl0bGU6ICdDSVJDVUlUIDAyIC8vIFBBUkVOIEdBVEUnLFxuICAgICAgc3VidGl0bGU6ICdTRVFVRU5DRSBNT0RFIFx1MjAxNCBQQVJFTlRIRVNFUyBGSVJTVCcsXG4gICAgICBtb2RlOiAnc2VxdWVuY2UnLFxuICAgICAgb3NjaWxsYXRvclVubG9jazogMSxcbiAgICAgIG9zY2lsbGF0b3JOYW1lOiAnV0FSTSBTQVcnLFxuICAgICAgdG9rZW5zOiBwYXJzZUV4cHJlc3Npb24oJyggNCArIDMgKSBcdTAwRDcgMicpLFxuICAgICAgaGludDogJ1NvbHZlIGluc2lkZSAoICkgZmlyc3QgXHUyMDE0IG5vdGljZSBob3cgZ3JvdXBpbmcgY2hhbmdlcyB0aGUgb3V0cHV0IScsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogMyxcbiAgICAgIHRpdGxlOiAnQ0lSQ1VJVCAwMyAvLyBWT0xUQUdFIFBBVENIJyxcbiAgICAgIHN1YnRpdGxlOiAnUEFUQ0ggTU9ERSBcdTIwMTQgUExBQ0UgKCApIFRPIEhJVCBUQVJHRVQnLFxuICAgICAgbW9kZTogJ3BhdGNoJyxcbiAgICAgIG9zY2lsbGF0b3JVbmxvY2s6IDIsXG4gICAgICBvc2NpbGxhdG9yTmFtZTogJ0RFVFVORUQgUEFEJyxcbiAgICAgIHBhdGNoTnVtYmVyczogWzIsIDYsIDMsIDRdLFxuICAgICAgcGF0Y2hPcHM6IFsnKycsICdcdTAwRDcnLCAnLSddLFxuICAgICAgdGFyZ2V0Vm9sdGFnZTogMjAsXG4gICAgICBpbml0aWFsUGFyZW46IFsxLCAyXSxcbiAgICAgIGhpbnQ6ICdNb3ZlICggKSBhcm91bmQgdHdvIG9yIG1vcmUgbnVtYmVycyB0byByZWFjaCAyMFYsIHRoZW4gcHJlc3MgVEVTVCBQQVRDSC4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6IDQsXG4gICAgICB0aXRsZTogJ0NJUkNVSVQgMDQgLy8gU0lHTkFMIEZMT1cnLFxuICAgICAgc3VidGl0bGU6ICdTRVFVRU5DRSBNT0RFIFx1MjAxNCBMRUZUIFRPIFJJR0hUIFx1MDBENyBBTkQgXHUwMEY3JyxcbiAgICAgIG1vZGU6ICdzZXF1ZW5jZScsXG4gICAgICBvc2NpbGxhdG9yVW5sb2NrOiAzLFxuICAgICAgb3NjaWxsYXRvck5hbWU6ICdBUlAgUFVMU0UnLFxuICAgICAgdG9rZW5zOiBwYXJzZUV4cHJlc3Npb24oJzI0IFx1MDBGNyA2IFx1MDBENyAyICsgNSAtIDMnKSxcbiAgICAgIGhpbnQ6ICdcdTAwRjcgYW5kIFx1MDBENyBzaGFyZSB0aGUgc2FtZSB0aWVyIFx1MjAxNCBhbHdheXMgc29sdmUgbGVmdCB0byByaWdodCEnLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6IDUsXG4gICAgICB0aXRsZTogJ0NJUkNVSVQgMDUgLy8gQlJBQ0tFVCBCVVMnLFxuICAgICAgc3VidGl0bGU6ICdTRVFVRU5DRSBNT0RFIFx1MjAxNCBORVNURUQgWyBdIEFORCAoICknLFxuICAgICAgbW9kZTogJ3NlcXVlbmNlJyxcbiAgICAgIG9zY2lsbGF0b3JVbmxvY2s6IDQsXG4gICAgICBvc2NpbGxhdG9yTmFtZTogJ1JFVFJPIExFQUQnLFxuICAgICAgdG9rZW5zOiBwYXJzZUV4cHJlc3Npb24oJ1sgMTggLSAoIDQgKyAyICkgXSBcdTAwRjcgMyArIDUnKSxcbiAgICAgIGhpbnQ6ICdXb3JrIG91dHdhcmQgZnJvbSB0aGUgaW5uZXJtb3N0ICggKSBpbnRvIFsgXSBicmFja2V0cy4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6IDYsXG4gICAgICB0aXRsZTogJ0NJUkNVSVQgMDYgLy8gQ0FQQUNJVE9SIFBBVENIJyxcbiAgICAgIHN1YnRpdGxlOiAnUEFUQ0ggTU9ERSBcdTIwMTQgUkVST1VURSBUSEUgRElWSURFUicsXG4gICAgICBtb2RlOiAncGF0Y2gnLFxuICAgICAgb3NjaWxsYXRvclVubG9jazogNSxcbiAgICAgIG9zY2lsbGF0b3JOYW1lOiAnSEFSTU9OSUMgRFJWJyxcbiAgICAgIHBhdGNoTnVtYmVyczogWzgsIDEyLCA0LCAyXSxcbiAgICAgIHBhdGNoT3BzOiBbJysnLCAnXHUwMEY3JywgJ1x1MDBENyddLFxuICAgICAgdGFyZ2V0Vm9sdGFnZTogMTAsXG4gICAgICBpbml0aWFsUGFyZW46IFsyLCAzXSxcbiAgICAgIGhpbnQ6ICdXcmFwIHRoZSBhZGRpdGlvbiBpbiAoICkgc28gaXQgZGl2aWRlcyBjbGVhbmx5IGJ5IDQuJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiA3LFxuICAgICAgdGl0bGU6ICdDSVJDVUlUIDA3IC8vIFRSSVBMRSBORVNUJyxcbiAgICAgIHN1YnRpdGxlOiAnU0VRVUVOQ0UgTU9ERSBcdTIwMTQgQlJBQ0VTIHsgfSwgQlJBQ0tFVFMgWyBdLCBQQVJFTlMgKCApJyxcbiAgICAgIG1vZGU6ICdzZXF1ZW5jZScsXG4gICAgICB0b2tlbnM6IHBhcnNlRXhwcmVzc2lvbigneyAyIFx1MDBENyBbIDUgKyAoIDkgLSAzICkgXSB9IC0gNCcpLFxuICAgICAgaGludDogJ0RlZXBlc3QgZmlyc3Q6ICggKSB0aGVuIFsgXSB0aGVuIHsgfSwgdGhlbiBmaW5pc2ggb3V0c2lkZS4nLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6IDgsXG4gICAgICB0aXRsZTogJ0NJUkNVSVQgMDggLy8gVk9MVEFHRSBTUElLRScsXG4gICAgICBzdWJ0aXRsZTogJ1NFUVVFTkNFIE1PREUgXHUyMDE0IEVSUkFUSUMgQ0FQQUNJVE9SIERFVEVDVEVEJyxcbiAgICAgIG1vZGU6ICdzZXF1ZW5jZScsXG4gICAgICB0b2tlbnM6IHBhcnNlRXhwcmVzc2lvbignKCAxNiBcdTAwRjcgNCArIDIgKSBcdTAwRDcgMyAtIDUnLCB7IDM6IFszLCA0LCAyXSB9KSxcbiAgICAgIGhpbnQ6ICdXYXRjaCB0aGUgZmxpY2tlcmluZyBWb2x0YWdlIFNwaWtlIG5vZGUgXHUyMDE0IG1hdGggYWRhcHRzIHRvIGl0cyBsaXZlIHZhbHVlIScsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogOSxcbiAgICAgIHRpdGxlOiAnQ0lSQ1VJVCAwOSAvLyBQSEFTRSBJTlZFUlRFUicsXG4gICAgICBzdWJ0aXRsZTogJ1BBVENIIE1PREUgXHUyMDE0IFBSRUNJU0lPTiBUQVJHRVQgVk9MVEFHRScsXG4gICAgICBtb2RlOiAncGF0Y2gnLFxuICAgICAgcGF0Y2hOdW1iZXJzOiBbMzYsIDYsIDMsIDIsIDRdLFxuICAgICAgcGF0Y2hPcHM6IFsnXHUwMEY3JywgJysnLCAnXHUwMEQ3JywgJy0nXSxcbiAgICAgIHRhcmdldFZvbHRhZ2U6IDQsXG4gICAgICBpbml0aWFsUGFyZW46IFswLCAxXSxcbiAgICAgIGhpbnQ6ICdGaW5kIHdoaWNoIGdyb3VwaW5nIHR1cm5zIDM2IFx1MDBGNyAuLi4gaW50byBhbiBleGFjdCA0ViBvdXRwdXQuJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAxMCxcbiAgICAgIHRpdGxlOiAnQ0lSQ1VJVCAxMCAvLyBNQVNURVIgU1lOVEgnLFxuICAgICAgc3VidGl0bGU6ICdGSU5BTEUgXHUyMDE0IEZVTEwgR1JPVVBJTkcgKyBWT0xUQUdFIFNQSUtFJyxcbiAgICAgIG1vZGU6ICdzZXF1ZW5jZScsXG4gICAgICB0b2tlbnM6IHBhcnNlRXhwcmVzc2lvbigneyBbICggNyArIDUgKSBcdTAwRjcgMyBdIFx1MDBENyA0ICsgNiB9IFx1MDBGNyAyJywgeyA0OiBbNiwgOCwgNF0gfSksXG4gICAgICBoaW50OiAnTWFzdGVyeSB0ZXN0OiAoICkgLT4gWyBdIC0+IHsgfSB3aGlsZSBhZGFwdGluZyB0byB0aGUgZmxpY2tlcmluZyBzcGlrZSEnLFxuICAgIH0sXG4gIF07XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGFuIGVuZGxlc3MgcHJvY2VkdXJhbCBHcmFkZSA1IFBFTURBUyBjaXJjdWl0IChhbHRlcm5hdGluZyBTZXF1ZW5jZSBhbmQgUGF0Y2ggbW9kZXMpXG4gKiB3aXRoIGd1YXJhbnRlZWQgY2xlYW4gaW50ZWdlciBhcml0aG1ldGljIGFuZCBvY2Nhc2lvbmFsIFZvbHRhZ2UgU3Bpa2VzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVFbmRsZXNzTGV2ZWwobGV2ZWxOdW06IG51bWJlcik6IExldmVsRGVmIHtcbiAgY29uc3QgaXNQYXRjaCA9IGxldmVsTnVtICUgMyA9PT0gMDtcbiAgaWYgKGlzUGF0Y2gpIHtcbiAgICAvLyBDb25zdHJ1Y3QgYSBndWFyYW50ZWVkIHNvbHZhYmxlIFBhdGNoIE1vZGUgcHV6emxlIHdoZXJlIG1vdmluZyBwYXJlbnMgY2hhbmdlcyB0aGUgcmVzdWx0XG4gICAgY29uc3QgdGVtcGxhdGVzOiBBcnJheTx7IG51bXM6IG51bWJlcltdOyBvcHM6IE9wU3ltYm9sW107IHNvbDogW251bWJlciwgbnVtYmVyXTsgaW5pdDogW251bWJlciwgbnVtYmVyXSB9PiA9IFtcbiAgICAgIHsgbnVtczogWzUsIDcsIDMsIDZdLCBvcHM6IFsnKycsICdcdTAwRDcnLCAnLSddLCBzb2w6IFswLCAxXSwgaW5pdDogWzEsIDJdIH0sXG4gICAgICB7IG51bXM6IFs0MCwgNSwgMywgMl0sIG9wczogWydcdTAwRjcnLCAnKycsICdcdTAwRDcnXSwgc29sOiBbMSwgMl0sIGluaXQ6IFswLCAxXSB9LFxuICAgICAgeyBudW1zOiBbMywgOSwgNCwgMl0sIG9wczogWycrJywgJ1x1MDBGNycsICdcdTAwRDcnXSwgc29sOiBbMCwgMV0sIGluaXQ6IFsyLCAzXSB9LFxuICAgICAgeyBudW1zOiBbMjQsIDIsIDQsIDNdLCBvcHM6IFsnXHUwMEY3JywgJysnLCAnXHUwMEQ3J10sIHNvbDogWzEsIDJdLCBpbml0OiBbMCwgMV0gfSxcbiAgICAgIHsgbnVtczogWzYsIDQsIDUsIDJdLCBvcHM6IFsnKycsICdcdTAwRDcnLCAnLSddLCBzb2w6IFswLCAxXSwgaW5pdDogWzIsIDNdIH0sXG4gICAgXTtcbiAgICBjb25zdCB0cGwgPSB0ZW1wbGF0ZXNbKGxldmVsTnVtIC0gMSkgJSB0ZW1wbGF0ZXMubGVuZ3RoXTtcbiAgICBjb25zdCBzb2xUb2tlbnMgPSBidWlsZFBhdGNoZWRUb2tlbnModHBsLm51bXMsIHRwbC5vcHMsIHRwbC5zb2xbMF0sIHRwbC5zb2xbMV0pO1xuICAgIGNvbnN0IGV2YWx1YXRlZCA9IGV2YWx1YXRlVG9rZW5zRnVsbChzb2xUb2tlbnMpO1xuICAgIGNvbnN0IHRhcmdldCA9IGV2YWx1YXRlZC52YWx1ZSA/PyAxMjtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IGxldmVsTnVtLFxuICAgICAgdGl0bGU6IGBFTkRMRVNTICMke2xldmVsTnVtfSAvLyBQQVRDSCBMQUJgLFxuICAgICAgc3VidGl0bGU6ICdQQVRDSCBNT0RFIFx1MjAxNCBBTElHTiAoICkgVE8gVEFSR0VUIFZPTFRBR0UnLFxuICAgICAgbW9kZTogJ3BhdGNoJyxcbiAgICAgIHBhdGNoTnVtYmVyczogWy4uLnRwbC5udW1zXSxcbiAgICAgIHBhdGNoT3BzOiBbLi4udHBsLm9wc10sXG4gICAgICB0YXJnZXRWb2x0YWdlOiB0YXJnZXQsXG4gICAgICBpbml0aWFsUGFyZW46IFsuLi50cGwuaW5pdF0sXG4gICAgICBoaW50OiBgUGxhY2UgKCApIHRvIHJvdXRlIHRoZSBjaXJjdWl0IHRvIGV4YWN0bHkgJHt0YXJnZXR9Vi5gLFxuICAgIH07XG4gIH1cblxuICAvLyBTZXF1ZW5jZSBtb2RlIGVuZGxlc3MgdGVtcGxhdGVzIHdpdGggc2FmZSBpbnRlZ2VyIGRpdmlzaW9uIGFuZCB2b2x0YWdlIHNwaWtlc1xuICBjb25zdCBzZXFUZW1wbGF0ZXM6IEFycmF5PHsgZXhwcjogc3RyaW5nOyBzcGlrZXM/OiBSZWNvcmQ8bnVtYmVyLCBudW1iZXJbXT4gfT4gPSBbXG4gICAgeyBleHByOiAneyBbICggOCArIDQgKSBcdTAwRjcgMiBdIFx1MDBENyAzIH0gLSA1Jywgc3Bpa2VzOiB7IDM6IFszLCA0LCAyXSB9IH0sXG4gICAgeyBleHByOiAnWyAzMCBcdTAwRjcgKCAyICsgMyApICsgNCBdIFx1MDBENyAyJywgc3Bpa2VzOiB7IDQ6IFsyLCAzLCA1XSB9IH0sXG4gICAgeyBleHByOiAnKCA5IC0gNCApIFx1MDBENyAoIDEyIFx1MDBGNyAzICsgMiApJywgc3Bpa2VzOiB7IDQ6IFsyLCA1LCAxXSB9IH0sXG4gICAgeyBleHByOiAneyAzIFx1MDBENyBbIDE0IC0gKCAyIFx1MDBENyA0ICkgXSB9IFx1MDBGNyAzJywgc3Bpa2VzOiB7IDA6IFszLCA2LCA5XSB9IH0sXG4gIF07XG4gIGNvbnN0IHRwbCA9IHNlcVRlbXBsYXRlc1sobGV2ZWxOdW0gLSAxKSAlIHNlcVRlbXBsYXRlcy5sZW5ndGhdO1xuICByZXR1cm4ge1xuICAgIGlkOiBsZXZlbE51bSxcbiAgICB0aXRsZTogYEVORExFU1MgIyR7bGV2ZWxOdW19IC8vIE9WRVJEUklWRWAsXG4gICAgc3VidGl0bGU6ICdTRVFVRU5DRSBNT0RFIFx1MjAxNCBWT0xUQUdFIFNQSUtFIEFDVElWRScsXG4gICAgbW9kZTogJ3NlcXVlbmNlJyxcbiAgICB0b2tlbnM6IHBhcnNlRXhwcmVzc2lvbih0cGwuZXhwciwgdHBsLnNwaWtlcyksXG4gICAgaGludDogJ1NvbHZlIGlubmVybW9zdCBncm91cGluZyBmaXJzdCwgdGhlbiBcdTAwRDcgLyBcdTAwRjcgbGVmdCB0byByaWdodCwgdGhlbiArIC8gLS4nLFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFN5bnRoQXVkaW8gfSBmcm9tICcuLi9hdWRpby9TeW50aEF1ZGlvJztcbmltcG9ydCB7XG4gIENpcmN1aXRUb2tlbixcbiAgTGV2ZWxEZWYsXG4gIFNhdmVEYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBhcHBseU9wZXJhdG9yLFxuICBidWlsZFBhdGNoZWRUb2tlbnMsXG4gIGNsb25lVG9rZW5zLFxuICBkaWFnbm9zZVdyb25nT3BlcmF0b3IsXG4gIGV2YWx1YXRlVG9rZW5zRnVsbCxcbiAgZ2V0VmFsaWRPcGVyYXRvckluZGljZXMsXG59IGZyb20gJy4uL2dhbWUvQ2lyY3VpdEVuZ2luZSc7XG5pbXBvcnQge1xuICBjcmVhdGVDdXJhdGVkTGV2ZWxzLFxuICBnZW5lcmF0ZUVuZGxlc3NMZXZlbCxcbiAgT1NDSUxMQVRPUl9MQVlFUlMsXG59IGZyb20gJy4uL2dhbWUvTGV2ZWxzJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbmludGVyZmFjZSBOb2RlTGF5b3V0SXRlbSB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHRva2VuOiBDaXJjdWl0VG9rZW47XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgdGV4dE9iaj86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICByaW5nR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRWxlY3RyaWNQdWxzZSB7XG4gIHgwOiBudW1iZXI7XG4gIHkwOiBudW1iZXI7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIHQ6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc3ludGghOiBTeW50aEF1ZGlvO1xuICBwcml2YXRlIGxldmVsczogTGV2ZWxEZWZbXSA9IFtdO1xuICBwcml2YXRlIGN1cnJlbnRMZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWwhOiBMZXZlbERlZjtcbiAgcHJpdmF0ZSBpc0VuZGxlc3MgPSBmYWxzZTtcblxuICAvLyBDaXJjdWl0IHN0YXRlXG4gIHByaXZhdGUgdG9rZW5zOiBDaXJjdWl0VG9rZW5bXSA9IFtdO1xuICBwcml2YXRlIGZhdWx0cyA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGNsZWFuU3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB0b3RhbENsZWFuUGF0Y2hlcyA9IDA7XG4gIHByaXZhdGUgc3RlcENvbWJvID0gMDtcbiAgcHJpdmF0ZSBpc0FuaW1hdGluZ1N0ZXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0xldmVsQ2xlYXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzSGVscE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1ZpY3RvcnlPcGVuID0gZmFsc2U7XG5cbiAgLy8gUGF0Y2ggbW9kZSBzdGF0ZVxuICBwcml2YXRlIHBhdGNoT3BlbklkeCA9IDA7XG4gIHByaXZhdGUgcGF0Y2hDbG9zZUlkeCA9IDE7XG4gIHByaXZhdGUgcGF0Y2hTZWxlY3RQZW5kaW5nU3RhcnQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFZvbHRhZ2Ugc3Bpa2Ugc3RhdGVcbiAgcHJpdmF0ZSBzcGlrZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSByZWFkb25seSBzcGlrZUludGVydmFsID0gMi43OyAvLyBzZWNvbmRzIGJldHdlZW4gZXJyYXRpYyB2YWx1ZSBmbGlja2Vyc1xuICBwcml2YXRlIHNwaWtlV2FybmluZ0FjdGl2ZSA9IGZhbHNlO1xuXG4gIC8vIEF1ZGlvIGtub2Igc3RhdGVcbiAgcHJpdmF0ZSBmaWx0ZXJLbm9iVmFsID0gMC41NTtcbiAgcHJpdmF0ZSBnYWluS25vYlZhbCA9IDAuNzI7XG4gIHByaXZhdGUgYWN0aXZlRHJhZ0tub2I6ICdmaWx0ZXInIHwgJ2dhaW4nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0VmFsID0gMDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRyYWNlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYm9hcmRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJhY2tDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBIVUQgZHluYW1pYyB0ZXh0IHJlZnNcbiAgcHJpdmF0ZSBkaWFnbm9zdGljVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRpYWdub3N0aWNCZz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaWFnbm9zdGljQ29sb3IgPSAweDAwZjBmZjtcbiAgcHJpdmF0ZSBkaWFnbm9zdGljTXNnID0gJyc7XG4gIHByaXZhdGUgdGFyZ2V0VmFsVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVmFsVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmVha1ZhbFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZpbHRlcktub2JTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2Fpbktub2JTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb3NjTGVkRG90czogUGhhc2VyLkdhbWVPYmplY3RzLkFyY1tdID0gW107XG5cbiAgcHJpdmF0ZSBub2RlSXRlbXM6IE5vZGVMYXlvdXRJdGVtW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlczogRWxlY3RyaWNQdWxzZVtdID0gW107XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyBoaWdoU2NvcmU6IDAsIG1heExldmVsUmVhY2hlZDogMSwgYmVzdFN0cmVhazogMCB9O1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHtcbiAgICBsZXZlbEluZGV4PzogbnVtYmVyO1xuICAgIHNjb3JlPzogbnVtYmVyO1xuICAgIGNsZWFuU3RyZWFrPzogbnVtYmVyO1xuICAgIGlzRW5kbGVzcz86IGJvb2xlYW47XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVscyA9IGNyZWF0ZUN1cmF0ZWRMZXZlbHMoKTtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID0gZGF0YT8ubGV2ZWxJbmRleCA/PyAwO1xuICAgIHRoaXMuc2NvcmUgPSBkYXRhPy5zY29yZSA/PyAwO1xuICAgIHRoaXMuY2xlYW5TdHJlYWsgPSBkYXRhPy5jbGVhblN0cmVhayA/PyAwO1xuICAgIHRoaXMuaXNFbmRsZXNzID0gZGF0YT8uaXNFbmRsZXNzID8/IGZhbHNlO1xuICAgIHRoaXMudG90YWxDbGVhblBhdGNoZXMgPSAwO1xuICAgIHRoaXMuaXNBbmltYXRpbmdTdGVwID0gZmFsc2U7XG4gICAgdGhpcy5pc0xldmVsQ2xlYXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuaXNIZWxwT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuaXNWaWN0b3J5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5wdWxzZXMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZURyYWdLbm9iID0gbnVsbDtcbiAgICB0aGlzLmRpYWdub3N0aWNUZXh0ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuZGlhZ25vc3RpY0JnID0gdW5kZWZpbmVkO1xuICAgIHRoaXMudGFyZ2V0VmFsVGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnNjb3JlVmFsVGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLnN0cmVha1ZhbFRleHQgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLmZpbHRlcktub2JTcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5nYWluS25vYlNwcml0ZSA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLm9zY0xlZERvdHMgPSBbXTtcbiAgICB0aGlzLm5vZGVJdGVtcyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN5bnRoID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3N5bnRoJykgYXMgU3ludGhBdWRpbztcbiAgICB0aGlzLnN5bnRoLnVubG9jaygpO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BjYl9ib2FyZCcpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHJhY2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5yYWNrQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyBMb2FkIHNhdmUgZGF0YVxuICAgIGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ3BlbWRhc19jaXJjdWl0X3NhdmVfdjEnLCB7XG4gICAgICBoaWdoU2NvcmU6IDAsXG4gICAgICBtYXhMZXZlbFJlYWNoZWQ6IDEsXG4gICAgICBiZXN0U3RyZWFrOiAwLFxuICAgIH0pLnRoZW4oKGQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBkO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZS91cCBmb3Igcm90YXJ5IEJha2VsaXRlIGtub2JzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmFjdGl2ZURyYWdLbm9iKSByZXR1cm47XG4gICAgICBjb25zdCBkeSA9IHRoaXMuZHJhZ1N0YXJ0WSAtIHB0ci55O1xuICAgICAgY29uc3QgbmV4dFZhbCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZHJhZ1N0YXJ0VmFsICsgZHkgLyAxMTAsIDAsIDEpO1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRHJhZ0tub2IgPT09ICdmaWx0ZXInKSB7XG4gICAgICAgIHRoaXMuZmlsdGVyS25vYlZhbCA9IG5leHRWYWw7XG4gICAgICAgIHRoaXMuc3ludGguc2V0RmlsdGVyS25vYihuZXh0VmFsKTtcbiAgICAgICAgdGhpcy5maWx0ZXJLbm9iU3ByaXRlPy5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5MaW5lYXIoLTIuMiwgMi4yLCBuZXh0VmFsKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmdhaW5Lbm9iVmFsID0gbmV4dFZhbDtcbiAgICAgICAgdGhpcy5zeW50aC5zZXRWb2x1bWVLbm9iKG5leHRWYWwpO1xuICAgICAgICB0aGlzLmdhaW5Lbm9iU3ByaXRlPy5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5MaW5lYXIoLTIuMiwgMi4yLCBuZXh0VmFsKSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3RpdmVEcmFnS25vYiA9IG51bGw7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzSGVscE9wZW4gJiYgIXRoaXMuaXNWaWN0b3J5T3BlbiAmJiAhdGhpcy5pc0xldmVsQ2xlYXJlZCkge1xuICAgICAgICB0aGlzLnJlc2V0Q3VycmVudENpcmN1aXQodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tSCcsICgpID0+IHtcbiAgICAgIHRoaXMudG9nZ2xlSGVscE1vZGFsKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNMZXZlbENsZWFyZWQgJiYgIXRoaXMuaXNWaWN0b3J5T3Blbikge1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRMZXZlbCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmN1cnJlbnRMZXZlbD8ubW9kZSA9PT0gJ3BhdGNoJyAmJiAhdGhpcy5pc0FuaW1hdGluZ1N0ZXAgJiYgIXRoaXMuaXNIZWxwT3Blbikge1xuICAgICAgICB0aGlzLnJ1blBhdGNoVGVzdCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNMZXZlbENsZWFyZWQgJiYgIXRoaXMuaXNWaWN0b3J5T3Blbikge1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRMZXZlbCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmN1cnJlbnRMZXZlbD8ubW9kZSA9PT0gJ3BhdGNoJyAmJiAhdGhpcy5pc0FuaW1hdGluZ1N0ZXAgJiYgIXRoaXMuaXNIZWxwT3Blbikge1xuICAgICAgICB0aGlzLnJ1blBhdGNoVGVzdCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdHYW1lU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5yZWxheW91dEFsbCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/LnJlbW92ZUFsbExpc3RlbmVycygpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVnaXN0ZXIgZGVidWcgLyBkZXRlcm1pbmlzdGljIHBsYXl0ZXN0IGhvb2tzIG9uIHdpbmRvdy5nYW1lXG4gICAgdGhpcy5iaW5kR2FtZUhhbmRsZUhvb2tzKCk7XG5cbiAgICAvLyBMb2FkIHN0YXJ0aW5nIGxldmVsXG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5jdXJyZW50TGV2ZWxJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRHYW1lSGFuZGxlSG9va3MoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXJ0TGV2ZWwgPSAobGV2ZWxOdW06IG51bWJlcikgPT4ge1xuICAgICAgdGhpcy5pc0VuZGxlc3MgPSBsZXZlbE51bSA+IHRoaXMubGV2ZWxzLmxlbmd0aDtcbiAgICAgIHRoaXMubG9hZExldmVsKE1hdGgubWF4KDAsIGxldmVsTnVtIC0gMSkpO1xuICAgIH07XG4gICAgd2luZG93LmdhbWUuZ2V0VmFsaWRPcHMgPSAoKSA9PiBnZXRWYWxpZE9wZXJhdG9ySW5kaWNlcyh0aGlzLnRva2Vucyk7XG4gICAgd2luZG93LmdhbWUudGFwT3AgPSAodG9rZW5JbmRleDogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5jdXJyZW50TGV2ZWwubW9kZSAhPT0gJ3NlcXVlbmNlJyB8fCB0aGlzLmlzQW5pbWF0aW5nU3RlcCB8fCB0aGlzLmlzTGV2ZWxDbGVhcmVkKSB7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaGFuZGxlU2VxdWVuY2VPcGVyYXRvclRhcCh0b2tlbkluZGV4KTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgZXZhbE5vdyA9IGV2YWx1YXRlVG9rZW5zRnVsbCh0aGlzLnRva2Vucyk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuaXNWaWN0b3J5T3BlbiA/ICd2aWN0b3J5JyA6ICdwbGF5aW5nJyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIDMgLSB0aGlzLmZhdWx0cyksXG4gICAgICBsZXZlbDogdGhpcy5jdXJyZW50TGV2ZWxJbmRleCArIDEsXG4gICAgICB0b3RhbExldmVsczogdGhpcy5sZXZlbHMubGVuZ3RoLFxuICAgICAgbW9kZTogdGhpcy5jdXJyZW50TGV2ZWw/Lm1vZGUgPz8gJ3NlcXVlbmNlJyxcbiAgICAgIGZhdWx0czogdGhpcy5mYXVsdHMsXG4gICAgICBjbGVhblN0cmVhazogdGhpcy5jbGVhblN0cmVhayxcbiAgICAgIG9zY2lsbGF0b3JzQWN0aXZlOiB0aGlzLnN5bnRoLmdldEFjdGl2ZUxheWVycygpLFxuICAgICAgdGFyZ2V0Vm9sdGFnZTogdGhpcy5jdXJyZW50TGV2ZWw/LnRhcmdldFZvbHRhZ2UgPz8gZXZhbE5vdy52YWx1ZSxcbiAgICAgIGN1cnJlbnRWb2x0YWdlOiBldmFsTm93LnZhbHVlLFxuICAgICAgaXNFbmRsZXNzOiB0aGlzLmlzRW5kbGVzcyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuc2NhbGUud2lkdGggKiAwLjUpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41KSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID0gaW5kZXg7XG4gICAgaWYgKGluZGV4IDwgdGhpcy5sZXZlbHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmN1cnJlbnRMZXZlbCA9IHRoaXMubGV2ZWxzW2luZGV4XTtcbiAgICAgIHRoaXMuaXNFbmRsZXNzID0gZmFsc2U7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY3VycmVudExldmVsID0gZ2VuZXJhdGVFbmRsZXNzTGV2ZWwoaW5kZXggKyAxKTtcbiAgICAgIHRoaXMuaXNFbmRsZXNzID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLmZhdWx0cyA9IDA7XG4gICAgdGhpcy5zdGVwQ29tYm8gPSAwO1xuICAgIHRoaXMuaXNBbmltYXRpbmdTdGVwID0gZmFsc2U7XG4gICAgdGhpcy5pc0xldmVsQ2xlYXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuaXNWaWN0b3J5T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMucGF0Y2hTZWxlY3RQZW5kaW5nU3RhcnQgPSBudWxsO1xuICAgIHRoaXMuc3Bpa2VUaW1lciA9IDA7XG4gICAgdGhpcy5zcGlrZVdhcm5pbmdBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIC8vIE9zY2lsbGF0b3IgbGF5ZXJzIHVubG9ja2VkID0gYXQgbGVhc3QgMSwgcGx1cyAxIGZvciBlYWNoIGNvbXBsZXRlZCBlYXJseSBjaXJjdWl0ICh1cCB0byA2KVxuICAgIGNvbnN0IGFjdGl2ZUxheWVycyA9IE1hdGgubWluKDYsIE1hdGgubWF4KDEsIGluZGV4ICsgMSkpO1xuICAgIHRoaXMuc3ludGguc2V0QWN0aXZlTGF5ZXJzKGFjdGl2ZUxheWVycyk7XG5cbiAgICB0aGlzLnJlc2V0VG9rZW5zRnJvbUxldmVsKCk7XG4gICAgdGhpcy5zZXREaWFnbm9zdGljKHRoaXMuY3VycmVudExldmVsLmhpbnQsIDB4MDBmMGZmKTtcbiAgICB0aGlzLnJlbGF5b3V0QWxsKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRUb2tlbnNGcm9tTGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY3VycmVudExldmVsLm1vZGUgPT09ICdzZXF1ZW5jZScgJiYgdGhpcy5jdXJyZW50TGV2ZWwudG9rZW5zKSB7XG4gICAgICB0aGlzLnRva2VucyA9IGNsb25lVG9rZW5zKHRoaXMuY3VycmVudExldmVsLnRva2Vucyk7XG4gICAgfSBlbHNlIGlmIChcbiAgICAgIHRoaXMuY3VycmVudExldmVsLm1vZGUgPT09ICdwYXRjaCcgJiZcbiAgICAgIHRoaXMuY3VycmVudExldmVsLnBhdGNoTnVtYmVycyAmJlxuICAgICAgdGhpcy5jdXJyZW50TGV2ZWwucGF0Y2hPcHNcbiAgICApIHtcbiAgICAgIGNvbnN0IGluaXRQID0gdGhpcy5jdXJyZW50TGV2ZWwuaW5pdGlhbFBhcmVuID8/IFswLCAxXTtcbiAgICAgIHRoaXMucGF0Y2hPcGVuSWR4ID0gaW5pdFBbMF07XG4gICAgICB0aGlzLnBhdGNoQ2xvc2VJZHggPSBpbml0UFsxXTtcbiAgICAgIHRoaXMudG9rZW5zID0gYnVpbGRQYXRjaGVkVG9rZW5zKFxuICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC5wYXRjaE51bWJlcnMsXG4gICAgICAgIHRoaXMuY3VycmVudExldmVsLnBhdGNoT3BzLFxuICAgICAgICB0aGlzLnBhdGNoT3BlbklkeCxcbiAgICAgICAgdGhpcy5wYXRjaENsb3NlSWR4XG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDdXJyZW50Q2lyY3VpdChwbGF5U2Z4OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHBsYXlTZngpIHRoaXMuc3ludGgucGxheUNsaWNrKCk7XG4gICAgdGhpcy5pc0FuaW1hdGluZ1N0ZXAgPSBmYWxzZTtcbiAgICB0aGlzLnN0ZXBDb21ibyA9IDA7XG4gICAgdGhpcy5wYXRjaFNlbGVjdFBlbmRpbmdTdGFydCA9IG51bGw7XG4gICAgdGhpcy5yZXNldFRva2Vuc0Zyb21MZXZlbCgpO1xuICAgIHRoaXMuc2V0RGlhZ25vc3RpYygnQ0lSQ1VJVCBMSU5FIFJFU0VUIFx1MjAxNCBSRUFEWSBGT1IgU0lHTkFMJywgMHhmZmFhMzMpO1xuICAgIHRoaXMucmVidWlsZEJvYXJkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0RGlhZ25vc3RpYyhtc2c6IHN0cmluZywgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZGlhZ25vc3RpY01zZyA9IG1zZztcbiAgICB0aGlzLmRpYWdub3N0aWNDb2xvciA9IGNvbG9yO1xuICAgIGlmICh0aGlzLmRpYWdub3N0aWNUZXh0KSB7XG4gICAgICB0aGlzLmRpYWdub3N0aWNUZXh0LnNldFRleHQobXNnKTtcbiAgICAgIHRoaXMuZGlhZ25vc3RpY1RleHQuc2V0Q29sb3IoJyMnICsgY29sb3IudG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDYsICcwJykpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVsYXlvdXRBbGwoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIGNvbnN0IHN4ID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICBjb25zdCBzeSA9IGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShNYXRoLm1heChzeCwgc3kpKTtcblxuICAgIHRoaXMucmVidWlsZEh1ZCgpO1xuICAgIHRoaXMucmVidWlsZFJhY2soKTtcbiAgICB0aGlzLnJlYnVpbGRCb2FyZCgpO1xuXG4gICAgaWYgKHRoaXMuaXNIZWxwT3Blbikge1xuICAgICAgdGhpcy5yZW5kZXJIZWxwTW9kYWwoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuaXNWaWN0b3J5T3Blbikge1xuICAgICAgdGhpcy5yZW5kZXJWaWN0b3J5TW9kYWwoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuaXNMZXZlbENsZWFyZWQpIHtcbiAgICAgIHRoaXMucmVuZGVyTGV2ZWxDb21wbGV0ZU1vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVE9QIEhVRCA9PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MCB8fCB3IDwgNzIwO1xuICAgIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gMTQgOiAyNDtcbiAgICBjb25zdCB0b3BZID0gY29tcGFjdCA/IDEwIDogMTY7XG4gICAgY29uc3QgYmFySCA9IGNvbXBhY3QgPyA1MiA6IDY2O1xuXG4gICAgLy8gQmFja2luZyBhbm9kaXplZCBIVUQgYmFyXG4gICAgY29uc3QgYmFyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYXIuZmlsbFN0eWxlKDB4MDkwZjE3LCAwLjkpO1xuICAgIGJhci5maWxsUm91bmRlZFJlY3QocGFkWCwgdG9wWSwgdyAtIHBhZFggKiAyLCBiYXJILCAxMCk7XG4gICAgYmFyLmxpbmVTdHlsZSgxLjUsIDB4Yzg3NTMzLCAwLjcyKTtcbiAgICBiYXIuc3Ryb2tlUm91bmRlZFJlY3QocGFkWCwgdG9wWSwgdyAtIHBhZFggKiAyLCBiYXJILCAxMCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKGJhcik7XG5cbiAgICBjb25zdCBtaWRZID0gdG9wWSArIGJhckggKiAwLjU7XG5cbiAgICAvLyBMZWZ0OiBMZXZlbCBUaXRsZSArIE1vZGUgQmFkZ2VcbiAgICBjb25zdCBsdmxTdHIgPSB0aGlzLmlzRW5kbGVzc1xuICAgICAgPyBgRU5ETEVTUyAjJHt0aGlzLmN1cnJlbnRMZXZlbEluZGV4ICsgMX1gXG4gICAgICA6IGBDSVJDVUlUICR7U3RyaW5nKHRoaXMuY3VycmVudExldmVsSW5kZXggKyAxKS5wYWRTdGFydCgyLCAnMCcpfS8ke3RoaXMubGV2ZWxzLmxlbmd0aH1gO1xuICAgIGNvbnN0IG1vZGVDb2xvciA9IHRoaXMuY3VycmVudExldmVsLm1vZGUgPT09ICdwYXRjaCcgPyAnI2ZmNGZkOCcgOiAnIzAwZjBmZic7XG4gICAgY29uc3QgbW9kZUxhYmVsID0gdGhpcy5jdXJyZW50TGV2ZWwubW9kZSA9PT0gJ3BhdGNoJyA/ICdQQVRDSCAoICkgTU9ERScgOiAnUEVNREFTIFNFUVVFTkNFJztcblxuICAgIGNvbnN0IGx2bFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCArIDE0LCBtaWRZIC0gKGNvbXBhY3QgPyA5IDogMTEpLCBsdmxTdHIsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IG1vZGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBhZFggKyAxNCwgbWlkWSArIChjb21wYWN0ID8gMTAgOiAxMiksIG1vZGVMYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IG1vZGVDb2xvcixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtsdmxUZXh0LCBtb2RlVGV4dF0pO1xuXG4gICAgLy8gQ2VudGVyOiAzIExFRCBSZWFkb3V0IFBsYXRlcyAoVEFSR0VUIC8gU0NPUkUgLyBTVFJFQUspXG4gICAgY29uc3QgY2VudGVyWCA9IHcgKiAwLjUgLSAoY29tcGFjdCA/IDE2IDogMjQpO1xuICAgIGNvbnN0IHBsYXRlR2FwID0gY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBwbGF0ZVcgPSBjb21wYWN0ID8gODQgOiAxMTY7XG4gICAgY29uc3QgcGxhdGVIID0gY29tcGFjdCA/IDM4IDogNDg7XG5cbiAgICBjb25zdCBtYWtlTGVkUGxhdGUgPSAoXG4gICAgICB4OiBudW1iZXIsXG4gICAgICBsYWJlbDogc3RyaW5nLFxuICAgICAgdmFsdWU6IHN0cmluZyxcbiAgICAgIGFjY2VudDogc3RyaW5nXG4gICAgKTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgPT4ge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDA1MDkwZSwgMC45Nik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4IC0gcGxhdGVXIC8gMiwgbWlkWSAtIHBsYXRlSCAvIDIsIHBsYXRlVywgcGxhdGVILCA2KTtcbiAgICAgIGcubGluZVN0eWxlKDEsIDB4MjY0MTUyLCAwLjkpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gcGxhdGVXIC8gMiwgbWlkWSAtIHBsYXRlSCAvIDIsIHBsYXRlVywgcGxhdGVILCA2KTtcbiAgICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChnKTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgbWlkWSAtIHBsYXRlSCAqIDAuMjUsIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkYTNiMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHgsIG1pZFkgKyBwbGF0ZUggKiAwLjE5LCB2YWx1ZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6IGFjY2VudCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtsYmwsIHZhbF0pO1xuICAgICAgcmV0dXJuIHZhbDtcbiAgICB9O1xuXG4gICAgY29uc3QgdGFyZ2V0RGlzcGxheSA9XG4gICAgICB0aGlzLmN1cnJlbnRMZXZlbC5tb2RlID09PSAncGF0Y2gnXG4gICAgICAgID8gYCR7dGhpcy5jdXJyZW50TGV2ZWwudGFyZ2V0Vm9sdGFnZX1WYFxuICAgICAgICA6IGAke2V2YWx1YXRlVG9rZW5zRnVsbCh0aGlzLnRva2VucykudmFsdWUgPz8gJy0tJ31WYDtcbiAgICBjb25zdCB0YXJnZXRMYWJlbCA9IHRoaXMuY3VycmVudExldmVsLm1vZGUgPT09ICdwYXRjaCcgPyAnVEFSR0VUJyA6ICdDSVJDVUlUJztcblxuICAgIHRoaXMudGFyZ2V0VmFsVGV4dCA9IG1ha2VMZWRQbGF0ZShcbiAgICAgIGNlbnRlclggLSAocGxhdGVXICsgcGxhdGVHYXApLFxuICAgICAgdGFyZ2V0TGFiZWwsXG4gICAgICB0YXJnZXREaXNwbGF5LFxuICAgICAgdGhpcy5jdXJyZW50TGV2ZWwubW9kZSA9PT0gJ3BhdGNoJyA/ICcjZmY0ZmQ4JyA6ICcjMzlmZjg4J1xuICAgICk7XG4gICAgdGhpcy5zY29yZVZhbFRleHQgPSBtYWtlTGVkUGxhdGUoY2VudGVyWCwgJ1NDT1JFJywgU3RyaW5nKHRoaXMuc2NvcmUpLCAnIzAwZjBmZicpO1xuICAgIHRoaXMuc3RyZWFrVmFsVGV4dCA9IG1ha2VMZWRQbGF0ZShcbiAgICAgIGNlbnRlclggKyAocGxhdGVXICsgcGxhdGVHYXApLFxuICAgICAgJ0NMRUFOJyxcbiAgICAgIGBcdTAwRDcke3RoaXMuY2xlYW5TdHJlYWt9YCxcbiAgICAgICcjZmZhYTMzJ1xuICAgICk7XG5cbiAgICAvLyBSaWdodDogQ29tcGFjdCB0YWN0aWxlIGJ1dHRvbnMgKFBFTURBUywgQVVESU8sIFJFU0VUKSBcdTIwMTQgYWxsID49IDQ0cHggdGFwIHRhcmdldHNcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDM4IDogNDQ7XG4gICAgY29uc3QgYnRuR2FwID0gY29tcGFjdCA/IDYgOiA4O1xuICAgIGNvbnN0IHJpZ2h0RWRnZSA9IHcgLSBwYWRYIC0gMTA7XG5cbiAgICBjb25zdCBhZGRIdWRCdG4gPSAoXG4gICAgICB4UmlnaHQ6IG51bWJlcixcbiAgICAgIGJ0blc6IG51bWJlcixcbiAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICBjb2xvckhleDogbnVtYmVyLFxuICAgICAgb25DbGljazogKCkgPT4gdm9pZFxuICAgICk6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0ID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0geFJpZ2h0IC0gYnRuVyAvIDI7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKGJ4LCBtaWRZKTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyYXcgPSAoaGk6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgYmcuY2xlYXIoKTtcbiAgICAgICAgYmcuZmlsbFN0eWxlKGhpID8gY29sb3JIZXggOiAweDEwMWMyOCwgaGkgPyAwLjkgOiAwLjk1KTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCA3KTtcbiAgICAgICAgYmcubGluZVN0eWxlKDEuNSwgY29sb3JIZXgsIDAuOSk7XG4gICAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCA3KTtcbiAgICAgIH07XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNlOGY2ZjgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjLmFkZChbYmcsIHR4dF0pO1xuICAgICAgYy5zZXRTaXplKE1hdGgubWF4KDQ0LCBidG5XKSwgTWF0aC5tYXgoNDQsIGJ0bkgpKTtcbiAgICAgIGMuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgYy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGRyYXcodHJ1ZSk7XG4gICAgICAgIHR4dC5zZXRDb2xvcignIzA3MTIxOScpO1xuICAgICAgfSk7XG4gICAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBkcmF3KGZhbHNlKTtcbiAgICAgICAgdHh0LnNldENvbG9yKCcjZThmNmY4Jyk7XG4gICAgICB9KTtcbiAgICAgIGMub24oJ3BvaW50ZXJkb3duJywgb25DbGljayk7XG4gICAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoYyk7XG4gICAgICByZXR1cm4gdHh0O1xuICAgIH07XG5cbiAgICBjb25zdCByZXNldFcgPSBjb21wYWN0ID8gNTIgOiA2NDtcbiAgICBjb25zdCBhdWRpb1cgPSBjb21wYWN0ID8gNTIgOiA2NjtcbiAgICBjb25zdCBoZWxwVyA9IGNvbXBhY3QgPyA2NiA6IDg0O1xuXG4gICAgYWRkSHVkQnRuKHJpZ2h0RWRnZSwgcmVzZXRXLCAnUkVTRVQnLCAweGZmYWEzMywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzSGVscE9wZW4gJiYgIXRoaXMuaXNWaWN0b3J5T3BlbiAmJiAhdGhpcy5pc0xldmVsQ2xlYXJlZCkge1xuICAgICAgICB0aGlzLnJlc2V0Q3VycmVudENpcmN1aXQodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IGFkZEh1ZEJ0bihcbiAgICAgIHJpZ2h0RWRnZSAtIHJlc2V0VyAtIGJ0bkdhcCxcbiAgICAgIGF1ZGlvVyxcbiAgICAgIHRoaXMuc3ludGguaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCBPTicsXG4gICAgICAweDM5ZmY4OCxcbiAgICAgICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpXG4gICAgKTtcbiAgICBhZGRIdWRCdG4oXG4gICAgICByaWdodEVkZ2UgLSByZXNldFcgLSBhdWRpb1cgLSBidG5HYXAgKiAyLFxuICAgICAgaGVscFcsXG4gICAgICAnUEVNREFTJyxcbiAgICAgIDB4MDBmMGZmLFxuICAgICAgKCkgPT4gdGhpcy50b2dnbGVIZWxwTW9kYWwoKVxuICAgICk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBCT1RUT00gQU5BTE9HIFNZTlRIIFJBQ0sgPT09PT09PT09PT09PT09PT09PT1cbiAgcHJpdmF0ZSByZWJ1aWxkUmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLnJhY2tDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMub3NjTGVkRG90cyA9IFtdO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MCB8fCB3IDwgNzIwO1xuICAgIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gMTQgOiAyNDtcbiAgICBjb25zdCByYWNrSCA9IGNvbXBhY3QgPyA3NCA6IDk2O1xuICAgIGNvbnN0IHJhY2tZID0gaCAtIHJhY2tIIC0gKGNvbXBhY3QgPyAxMCA6IDE2KTtcblxuICAgIC8vIFJhY2sgY2hhc3NpcyBwbGF0ZVxuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHgwOTBmMTcsIDAuOTIpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdChwYWRYLCByYWNrWSwgdyAtIHBhZFggKiAyLCByYWNrSCwgMTApO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgxLjUsIDB4Yzg3NTMzLCAwLjcyKTtcbiAgICBwbGF0ZS5zdHJva2VSb3VuZGVkUmVjdChwYWRYLCByYWNrWSwgdyAtIHBhZFggKiAyLCByYWNrSCwgMTApO1xuICAgIHRoaXMucmFja0NvbnRhaW5lci5hZGQocGxhdGUpO1xuXG4gICAgLy8gTGVmdDogNiBPc2NpbGxhdG9yIExheWVyIExFRHNcbiAgICBjb25zdCBvc2NTdGFydFggPSBwYWRYICsgKGNvbXBhY3QgPyAxOCA6IDI2KTtcbiAgICBjb25zdCBvc2NTcGFjaW5nID0gY29tcGFjdCA/IDM4IDogNTA7XG4gICAgY29uc3Qgb3NjWSA9IHJhY2tZICsgcmFja0ggKiAwLjU4O1xuICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gdGhpcy5zeW50aC5nZXRBY3RpdmVMYXllcnMoKTtcblxuICAgIGNvbnN0IG9zY0hlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChvc2NTdGFydFggLSA2LCByYWNrWSArIChjb21wYWN0ID8gMTIgOiAxNiksICdPU0NJTExBVE9SIExBWUVSUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnOXB4JyA6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjYzg3NTMzJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5yYWNrQ29udGFpbmVyLmFkZChvc2NIZWFkZXIpO1xuXG4gICAgT1NDSUxMQVRPUl9MQVlFUlMuZm9yRWFjaCgobGF5ZXIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgbHggPSBvc2NTdGFydFggKyBpZHggKiBvc2NTcGFjaW5nICsgMTA7XG4gICAgICBjb25zdCBwb3dlcmVkID0gaWR4IDwgYWN0aXZlQ291bnQ7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuY2lyY2xlKGx4LCBvc2NZIC0gNCwgY29tcGFjdCA/IDkgOiAxMSwgMHgxNjIyMmUsIDEpO1xuICAgICAgcmluZy5zZXRTdHJva2VTdHlsZSgxLjUsIHBvd2VyZWQgPyBsYXllci5jb2xvciA6IDB4MzA0NTU0LCAwLjkpO1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuY2lyY2xlKFxuICAgICAgICBseCxcbiAgICAgICAgb3NjWSAtIDQsXG4gICAgICAgIGNvbXBhY3QgPyA1LjUgOiA3LFxuICAgICAgICBwb3dlcmVkID8gbGF5ZXIuY29sb3IgOiAweDFmMmQzOCxcbiAgICAgICAgcG93ZXJlZCA/IDEgOiAwLjZcbiAgICAgICk7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChseCwgb3NjWSArIChjb21wYWN0ID8gMTYgOiAyMCksIGxheWVyLnNob3J0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiBwb3dlcmVkID8gJyNlNmY0ZjEnIDogJyM0ZjY1NzMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLnJhY2tDb250YWluZXIuYWRkKFtyaW5nLCBkb3QsIGxibF0pO1xuICAgICAgdGhpcy5vc2NMZWREb3RzLnB1c2goZG90KTtcbiAgICB9KTtcblxuICAgIC8vIENlbnRlcjogRGlhZ25vc3RpYyAvIEhpbnQgTEVEIFN0cmlwXG4gICAgY29uc3QgbGVmdEJsb2NrRW5kID0gb3NjU3RhcnRYICsgT1NDSUxMQVRPUl9MQVlFUlMubGVuZ3RoICogb3NjU3BhY2luZyArIDEyO1xuICAgIGNvbnN0IHJpZ2h0S25vYnNXID0gY29tcGFjdCA/IDEzNiA6IDE4NDtcbiAgICBjb25zdCBkaWFnWCA9IGxlZnRCbG9ja0VuZDtcbiAgICBjb25zdCBkaWFnVyA9IE1hdGgubWF4KDE1MCwgdyAtIHBhZFggLSByaWdodEtub2JzVyAtIGRpYWdYIC0gMTApO1xuICAgIGNvbnN0IGRpYWdIID0gcmFja0ggLSAoY29tcGFjdCA/IDE4IDogMjQpO1xuICAgIGNvbnN0IGRpYWdZID0gcmFja1kgKyAocmFja0ggLSBkaWFnSCkgLyAyO1xuXG4gICAgdGhpcy5kaWFnbm9zdGljQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZGlhZ25vc3RpY0JnLmZpbGxTdHlsZSgweDA1MGExMCwgMC45Nik7XG4gICAgdGhpcy5kaWFnbm9zdGljQmcuZmlsbFJvdW5kZWRSZWN0KGRpYWdYLCBkaWFnWSwgZGlhZ1csIGRpYWdILCA4KTtcbiAgICB0aGlzLmRpYWdub3N0aWNCZy5saW5lU3R5bGUoMSwgMHgyNjQxNTIsIDAuOSk7XG4gICAgdGhpcy5kaWFnbm9zdGljQmcuc3Ryb2tlUm91bmRlZFJlY3QoZGlhZ1gsIGRpYWdZLCBkaWFnVywgZGlhZ0gsIDgpO1xuICAgIHRoaXMucmFja0NvbnRhaW5lci5hZGQodGhpcy5kaWFnbm9zdGljQmcpO1xuXG4gICAgdGhpcy5kaWFnbm9zdGljVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChkaWFnWCArIGRpYWdXIC8gMiwgZGlhZ1kgKyBkaWFnSCAvIDIsIHRoaXMuZGlhZ25vc3RpY01zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjJyArIHRoaXMuZGlhZ25vc3RpY0NvbG9yLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg2LCAnMCcpLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBkaWFnVyAtIDE4IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmFja0NvbnRhaW5lci5hZGQodGhpcy5kaWFnbm9zdGljVGV4dCk7XG5cbiAgICAvLyBSaWdodDogMiBJbnRlcmFjdGl2ZSBCYWtlbGl0ZSBSb3RhcnkgS25vYnMgKEZJTFRFUiAmIEdBSU4pXG4gICAgY29uc3Qga25vYlNpemUgPSBjb21wYWN0ID8gNDQgOiA1ODtcbiAgICBjb25zdCBrbm9iU2NhbGUgPSBrbm9iU2l6ZSAvIDI1NjtcbiAgICBjb25zdCBrbm9iWSA9IHJhY2tZICsgcmFja0ggKiAwLjQzO1xuICAgIGNvbnN0IGZpbHRlclggPSB3IC0gcGFkWCAtIHJpZ2h0S25vYnNXICsgKGNvbXBhY3QgPyAzNCA6IDQ2KTtcbiAgICBjb25zdCBnYWluWCA9IHcgLSBwYWRYIC0gKGNvbXBhY3QgPyAzNCA6IDQ2KTtcblxuICAgIGNvbnN0IG1ha2VLbm9iID0gKFxuICAgICAgeDogbnVtYmVyLFxuICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgIHdoaWNoOiAnZmlsdGVyJyB8ICdnYWluJyxcbiAgICAgIHZhbDogbnVtYmVyXG4gICAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlID0+IHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCBrbm9iWSwgJ2Jha2VsaXRlX2tub2InKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFNjYWxlKGtub2JTY2FsZSlcbiAgICAgICAgLnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkxpbmVhcigtMi4yLCAyLjIsIHZhbCkpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICB0aGlzLnN5bnRoLnVubG9jaygpO1xuICAgICAgICB0aGlzLnN5bnRoLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmFjdGl2ZURyYWdLbm9iID0gd2hpY2g7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHB0ci55O1xuICAgICAgICB0aGlzLmRyYWdTdGFydFZhbCA9IHdoaWNoID09PSAnZmlsdGVyJyA/IHRoaXMuZmlsdGVyS25vYlZhbCA6IHRoaXMuZ2Fpbktub2JWYWw7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgcmFja1kgKyByYWNrSCAtIChjb21wYWN0ID8gMTEgOiAxNCksIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2I4OWE3YScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgdGhpcy5yYWNrQ29udGFpbmVyLmFkZChbc3ByaXRlLCB0eHRdKTtcbiAgICAgIHJldHVybiBzcHJpdGU7XG4gICAgfTtcblxuICAgIHRoaXMuZmlsdGVyS25vYlNwcml0ZSA9IG1ha2VLbm9iKGZpbHRlclgsICdGSUxURVInLCAnZmlsdGVyJywgdGhpcy5maWx0ZXJLbm9iVmFsKTtcbiAgICB0aGlzLmdhaW5Lbm9iU3ByaXRlID0gbWFrZUtub2IoZ2FpblgsICdHQUlOJywgJ2dhaW4nLCB0aGlzLmdhaW5Lbm9iVmFsKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IENJUkNVSVQgQk9BUkQgV09SS1NQQUNFID09PT09PT09PT09PT09PT09PT09XG4gIHByaXZhdGUgcmVidWlsZEJvYXJkKCk6IHZvaWQge1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMubm9kZUl0ZW1zID0gW107XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDcyMDtcblxuICAgIC8vIFdvcmtzcGFjZSB2ZXJ0aWNhbCBjZW50ZXIgYmV0d2VlbiB0b3AgSFVEIGFuZCBib3R0b20gcmFja1xuICAgIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0ID8gNzIgOiA5NDtcbiAgICBjb25zdCBib3RTYWZlID0gaCAtIChjb21wYWN0ID8gOTQgOiAxMjIpO1xuICAgIGNvbnN0IGJvYXJkQ3kgPSAodG9wU2FmZSArIGJvdFNhZmUpICogMC41IC0gKHRoaXMuY3VycmVudExldmVsLm1vZGUgPT09ICdwYXRjaCcgPyAoY29tcGFjdCA/IDIyIDogMjgpIDogMCk7XG5cbiAgICAvLyBTdWJ0bGUgY2lyY3VpdCB0aXRsZSBiYW5uZXIgYWJvdmUgbm9kZXNcbiAgICBjb25zdCBzdWJCYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAqIDAuNSwgdG9wU2FmZSArIChjb21wYWN0ID8gMTQgOiAyMiksIGAke3RoaXMuY3VycmVudExldmVsLnRpdGxlfSAgXHUyMDIyICAke3RoaXMuY3VycmVudExldmVsLnN1YnRpdGxlfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzg4YjRjNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKHN1YkJhbm5lcik7XG5cbiAgICAvLyBDb21wdXRlIHRva2VuIHNsb3Qgd2lkdGhzIHNvIGxvbmcgbmVzdGVkIGV4cHJlc3Npb25zIGZpdCBjb21mb3J0YWJseSB3aXRob3V0IGNsaXBwaW5nXG4gICAgY29uc3QgbWF4QXZhaWxXID0gdyAtIChjb21wYWN0ID8gNDQgOiA5Nik7XG4gICAgY29uc3Qgd2VpZ2h0cyA9IHRoaXMudG9rZW5zLm1hcCgodCkgPT4gKHQudHlwZSA9PT0gJ29wZW4nIHx8IHQudHlwZSA9PT0gJ2Nsb3NlJyA/IDAuNTggOiAxLjApKTtcbiAgICBjb25zdCB0b3RhbFdlaWdodCA9IHdlaWdodHMucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgY29uc3QgZ2FwUHggPSBjb21wYWN0ID8gNiA6IDEwO1xuICAgIGNvbnN0IHRvdGFsR2FwcyA9IE1hdGgubWF4KDAsIHRoaXMudG9rZW5zLmxlbmd0aCAtIDEpICogZ2FwUHg7XG4gICAgY29uc3QgYmFzZVNpemUgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIChtYXhBdmFpbFcgLSB0b3RhbEdhcHMpIC8gTWF0aC5tYXgoMSwgdG90YWxXZWlnaHQpLFxuICAgICAgY29tcGFjdCA/IDQwIDogNDgsXG4gICAgICBjb21wYWN0ID8gNjggOiA4OFxuICAgICk7XG5cbiAgICBjb25zdCBzbG90V2lkdGhzID0gd2VpZ2h0cy5tYXAoKHd0KSA9PiBiYXNlU2l6ZSAqIHd0KTtcbiAgICBjb25zdCB0b3RhbFJvd1cgPSBzbG90V2lkdGhzLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApICsgdG90YWxHYXBzO1xuICAgIGxldCBjdXJYID0gKHcgLSB0b3RhbFJvd1cpICogMC41O1xuXG4gICAgLy8gRHJhdyBtYWluIGdsb3dpbmcgY29wcGVyIGJ1cyB0cmFjZSBiZWhpbmQgdGhlIG5vZGVzXG4gICAgdGhpcy50cmFjZUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHRyYWNlWSA9IGJvYXJkQ3k7XG4gICAgdGhpcy50cmFjZUdmeC5saW5lU3R5bGUoNiwgMHgzYjIyMTAsIDAuOSk7XG4gICAgdGhpcy50cmFjZUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnRyYWNlR2Z4Lm1vdmVUbyhNYXRoLm1heCgyNCwgY3VyWCAtIDMyKSwgdHJhY2VZKTtcbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVUbyhNYXRoLm1pbih3IC0gMjQsIGN1clggKyB0b3RhbFJvd1cgKyAzMiksIHRyYWNlWSk7XG4gICAgdGhpcy50cmFjZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICB0aGlzLnRyYWNlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZTg4YjNjLCAwLjg1KTtcbiAgICB0aGlzLnRyYWNlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMudHJhY2VHZngubW92ZVRvKE1hdGgubWF4KDI0LCBjdXJYIC0gMzIpLCB0cmFjZVkpO1xuICAgIHRoaXMudHJhY2VHZngubGluZVRvKE1hdGgubWluKHcgLSAyNCwgY3VyWCArIHRvdGFsUm93VyArIDMyKSwgdHJhY2VZKTtcbiAgICB0aGlzLnRyYWNlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFRlcm1pbmFsIHBvd2VyIG5vZGVzIG9uIGxlZnQgYW5kIHJpZ2h0IGVuZHMgb2YgdGhlIGNvcHBlciBidXNcbiAgICBjb25zdCBsZWZ0VGVybVggPSBNYXRoLm1heCgyNCwgY3VyWCAtIDMyKTtcbiAgICBjb25zdCByaWdodFRlcm1YID0gTWF0aC5taW4odyAtIDI0LCBjdXJYICsgdG90YWxSb3dXICsgMzIpO1xuICAgIHRoaXMudHJhY2VHZnguZmlsbFN0eWxlKDB4MDBmMGZmLCAxKTtcbiAgICB0aGlzLnRyYWNlR2Z4LmZpbGxDaXJjbGUobGVmdFRlcm1YLCB0cmFjZVksIDYpO1xuICAgIHRoaXMudHJhY2VHZnguZmlsbFN0eWxlKDB4MzlmZjg4LCAxKTtcbiAgICB0aGlzLnRyYWNlR2Z4LmZpbGxDaXJjbGUocmlnaHRUZXJtWCwgdHJhY2VZLCA2KTtcblxuICAgIC8vIFRyYWNrIG51bWJlciBpbmRleCBmb3IgUGF0Y2ggTW9kZSB0YXAtdG8tcGxhY2VcbiAgICBsZXQgbnVtT3JkaW5hbCA9IDA7XG5cbiAgICB0aGlzLnRva2Vucy5mb3JFYWNoKCh0b2ssIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc2xvdFcgPSBzbG90V2lkdGhzW2lkeF07XG4gICAgICBjb25zdCBjeCA9IGN1clggKyBzbG90VyAqIDAuNTtcbiAgICAgIGN1clggKz0gc2xvdFcgKyBnYXBQeDtcblxuICAgICAgY29uc3Qgbm9kZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgYm9hcmRDeSk7XG5cbiAgICAgIGlmICh0b2sudHlwZSA9PT0gJ29wZW4nIHx8IHRvay50eXBlID09PSAnY2xvc2UnKSB7XG4gICAgICAgIC8vIENvbG9yLWNvZGVkIGdyb3VwaW5nIHN5bWJvbDogKCkgY3lhbiwgW10gYW1iZXIsIHt9IG1hZ2VudGFcbiAgICAgICAgY29uc3QgYkNvbG9yID1cbiAgICAgICAgICB0b2suYnJhY2tldCA9PT0gJygnIHx8IHRvay5icmFja2V0ID09PSAnKSdcbiAgICAgICAgICAgID8gJyMwMGYwZmYnXG4gICAgICAgICAgICA6IHRvay5icmFja2V0ID09PSAnWycgfHwgdG9rLmJyYWNrZXQgPT09ICddJ1xuICAgICAgICAgICAgICA/ICcjZmZhYTMzJ1xuICAgICAgICAgICAgICA6ICcjZmY0ZmQ4JztcbiAgICAgICAgY29uc3QgYkhleCA9XG4gICAgICAgICAgdG9rLmJyYWNrZXQgPT09ICcoJyB8fCB0b2suYnJhY2tldCA9PT0gJyknXG4gICAgICAgICAgICA/IDB4MDBmMGZmXG4gICAgICAgICAgICA6IHRvay5icmFja2V0ID09PSAnWycgfHwgdG9rLmJyYWNrZXQgPT09ICddJ1xuICAgICAgICAgICAgICA/IDB4ZmZhYTMzXG4gICAgICAgICAgICAgIDogMHhmZjRmZDg7XG5cbiAgICAgICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBwbGF0ZS5maWxsU3R5bGUoMHgwNzEyMWIsIDAuODUpO1xuICAgICAgICBwbGF0ZS5maWxsUm91bmRlZFJlY3QoLXNsb3RXICogMC40NCwgLWJhc2VTaXplICogMC41Miwgc2xvdFcgKiAwLjg4LCBiYXNlU2l6ZSAqIDEuMDQsIDgpO1xuICAgICAgICBwbGF0ZS5saW5lU3R5bGUoMiwgYkhleCwgMC45KTtcbiAgICAgICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXNsb3RXICogMC40NCwgLWJhc2VTaXplICogMC41Miwgc2xvdFcgKiAwLjg4LCBiYXNlU2l6ZSAqIDEuMDQsIDgpO1xuXG4gICAgICAgIGNvbnN0IHN5bSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgLTIsIHRvay5icmFja2V0LCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6IGAke01hdGgucm91bmQoYmFzZVNpemUgKiAwLjYyKX1weGAsXG4gICAgICAgICAgICBjb2xvcjogYkNvbG9yLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICAgIG5vZGVDb250YWluZXIuYWRkKFtwbGF0ZSwgc3ltXSk7XG4gICAgICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKG5vZGVDb250YWluZXIpO1xuICAgICAgICB0aGlzLm5vZGVJdGVtcy5wdXNoKHsgaW5kZXg6IGlkeCwgeDogY3gsIHk6IGJvYXJkQ3ksIHNpemU6IHNsb3RXLCB0b2tlbjogdG9rLCBjb250YWluZXI6IG5vZGVDb250YWluZXIsIHRleHRPYmo6IHN5bSB9KTtcbiAgICAgIH0gZWxzZSBpZiAodG9rLnR5cGUgPT09ICdudW0nKSB7XG4gICAgICAgIGNvbnN0IG15TnVtT3JkID0gbnVtT3JkaW5hbDtcbiAgICAgICAgbnVtT3JkaW5hbCArPSAxO1xuXG4gICAgICAgIGNvbnN0IHNvY2tldCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDAsIDAsICdjaXJjdWl0X3NvY2tldCcpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgICAgLnNldFNjYWxlKChiYXNlU2l6ZSAqIDEuMDQpIC8gMjU2KTtcblxuICAgICAgICBjb25zdCBpc1NwaWtlID0gQm9vbGVhbih0b2suc3Bpa2VWYWx1ZXMgJiYgdG9rLnNwaWtlVmFsdWVzLmxlbmd0aCA+IDEpO1xuICAgICAgICBjb25zdCByaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgaWYgKGlzU3Bpa2UpIHtcbiAgICAgICAgICByaW5nR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmY0ZmQ4LCAwLjk1KTtcbiAgICAgICAgICByaW5nR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1iYXNlU2l6ZSAqIDAuNSwgLWJhc2VTaXplICogMC41LCBiYXNlU2l6ZSwgYmFzZVNpemUsIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmICh0b2suaXNFdmFsdWF0ZWQpIHtcbiAgICAgICAgICByaW5nR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MzlmZjg4LCAwLjk1KTtcbiAgICAgICAgICByaW5nR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1iYXNlU2l6ZSAqIDAuNSwgLWJhc2VTaXplICogMC41LCBiYXNlU2l6ZSwgYmFzZVNpemUsIDEwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHZhbFN0ciA9IFN0cmluZyh0b2sudmFsdWUpO1xuICAgICAgICBjb25zdCBmb250U2l6ZSA9IHZhbFN0ci5sZW5ndGggPj0gMyA/IE1hdGgucm91bmQoYmFzZVNpemUgKiAwLjM0KSA6IE1hdGgucm91bmQoYmFzZVNpemUgKiAwLjQyKTtcbiAgICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCB2YWxTdHIsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICAgICAgY29sb3I6IGlzU3Bpa2UgPyAnI2ZmOGVmMCcgOiB0b2suaXNFdmFsdWF0ZWQgPyAnIzVkZmY5ZicgOiAnI2U5ZmFmZicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgICAgbm9kZUNvbnRhaW5lci5hZGQoW3NvY2tldCwgcmluZ0dmeCwgdHh0XSk7XG5cbiAgICAgICAgaWYgKGlzU3Bpa2UpIHtcbiAgICAgICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dCgwLCAtYmFzZVNpemUgKiAwLjY0LCAnXHUyNkExU1BJS0UnLCB7XG4gICAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzlweCcgOiAnMTFweCcsXG4gICAgICAgICAgICAgIGNvbG9yOiAnI2ZmNjZlMCcsXG4gICAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxYTBhMWYnLFxuICAgICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgICAgbm9kZUNvbnRhaW5lci5hZGQoYmFkZ2UpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gSW4gUGF0Y2ggTW9kZSwgY2xpY2tpbmcgYSBudW1iZXIgbm9kZSBsZXRzIHBsYXllcnMgY2xpY2stdG8tcGxhY2UgcGFyZW50aGVzZXMhXG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRMZXZlbC5tb2RlID09PSAncGF0Y2gnICYmICF0aGlzLmlzQW5pbWF0aW5nU3RlcCAmJiAhdGhpcy5pc0xldmVsQ2xlYXJlZCkge1xuICAgICAgICAgIGNvbnN0IGhpdFNpemUgPSBNYXRoLm1heCg0NCwgYmFzZVNpemUpO1xuICAgICAgICAgIG5vZGVDb250YWluZXIuc2V0U2l6ZShoaXRTaXplLCBoaXRTaXplKTtcbiAgICAgICAgICBub2RlQ29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgICBub2RlQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlUGF0Y2hOdW1iZXJUYXAobXlOdW1PcmQpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIGlmICh0aGlzLnBhdGNoU2VsZWN0UGVuZGluZ1N0YXJ0ID09PSBteU51bU9yZCkge1xuICAgICAgICAgICAgcmluZ0dmeC5saW5lU3R5bGUoMywgMHgwMGYwZmYsIDEpO1xuICAgICAgICAgICAgcmluZ0dmeC5zdHJva2VSb3VuZGVkUmVjdCgtYmFzZVNpemUgKiAwLjUyLCAtYmFzZVNpemUgKiAwLjUyLCBiYXNlU2l6ZSAqIDEuMDQsIGJhc2VTaXplICogMS4wNCwgMTApO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKG5vZGVDb250YWluZXIpO1xuICAgICAgICB0aGlzLm5vZGVJdGVtcy5wdXNoKHtcbiAgICAgICAgICBpbmRleDogaWR4LFxuICAgICAgICAgIHg6IGN4LFxuICAgICAgICAgIHk6IGJvYXJkQ3ksXG4gICAgICAgICAgc2l6ZTogYmFzZVNpemUsXG4gICAgICAgICAgdG9rZW46IHRvayxcbiAgICAgICAgICBjb250YWluZXI6IG5vZGVDb250YWluZXIsXG4gICAgICAgICAgdGV4dE9iajogdHh0LFxuICAgICAgICAgIHJpbmdHZngsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmICh0b2sudHlwZSA9PT0gJ29wJykge1xuICAgICAgICAvLyBPcGVyYXRvciBub2RlXG4gICAgICAgIGNvbnN0IGlzU2VxID0gdGhpcy5jdXJyZW50TGV2ZWwubW9kZSA9PT0gJ3NlcXVlbmNlJztcbiAgICAgICAgY29uc3Qgb3BTaXplID0gYmFzZVNpemUgKiAwLjg4O1xuXG4gICAgICAgIGNvbnN0IG9wQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBjb25zdCBkcmF3T3AgPSAoaG92ZXJlZDogYm9vbGVhbikgPT4ge1xuICAgICAgICAgIG9wQmcuY2xlYXIoKTtcbiAgICAgICAgICBvcEJnLmZpbGxTdHlsZShob3ZlcmVkID8gMHgwMGYwZmYgOiAweDE2MjIyZSwgMC45Nik7XG4gICAgICAgICAgb3BCZy5maWxsUm91bmRlZFJlY3QoLW9wU2l6ZSAvIDIsIC1vcFNpemUgLyAyLCBvcFNpemUsIG9wU2l6ZSwgMTQpO1xuICAgICAgICAgIG9wQmcubGluZVN0eWxlKDIuNSwgaG92ZXJlZCA/IDB4ZmZmZmZmIDogaXNTZXEgPyAweGZmYTgzNCA6IDB4NWM3NzhhLCAxKTtcbiAgICAgICAgICBvcEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1vcFNpemUgLyAyLCAtb3BTaXplIC8gMiwgb3BTaXplLCBvcFNpemUsIDE0KTtcbiAgICAgICAgfTtcbiAgICAgICAgZHJhd09wKGZhbHNlKTtcblxuICAgICAgICBjb25zdCBvcFR4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgLTEsIHRvay5vcCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLnJvdW5kKGJhc2VTaXplICogMC40OCl9cHhgLFxuICAgICAgICAgICAgY29sb3I6IGlzU2VxID8gJyNmZmQyN2QnIDogJyM5YmI0YzInLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICAgIG5vZGVDb250YWluZXIuYWRkKFtvcEJnLCBvcFR4dF0pO1xuXG4gICAgICAgIGlmIChpc1NlcSAmJiAhdGhpcy5pc0FuaW1hdGluZ1N0ZXAgJiYgIXRoaXMuaXNMZXZlbENsZWFyZWQpIHtcbiAgICAgICAgICBjb25zdCBoaXRTaXplID0gTWF0aC5tYXgoNDYsIG9wU2l6ZSk7XG4gICAgICAgICAgbm9kZUNvbnRhaW5lci5zZXRTaXplKGhpdFNpemUsIGhpdFNpemUpO1xuICAgICAgICAgIG5vZGVDb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICAgIG5vZGVDb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICAgICAgZHJhd09wKHRydWUpO1xuICAgICAgICAgICAgb3BUeHQuc2V0Q29sb3IoJyMwNTE0MWMnKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBub2RlQ29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICAgICAgZHJhd09wKGZhbHNlKTtcbiAgICAgICAgICAgIG9wVHh0LnNldENvbG9yKCcjZmZkMjdkJyk7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgbm9kZUNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmhhbmRsZVNlcXVlbmNlT3BlcmF0b3JUYXAoaWR4KTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKG5vZGVDb250YWluZXIpO1xuICAgICAgICB0aGlzLm5vZGVJdGVtcy5wdXNoKHtcbiAgICAgICAgICBpbmRleDogaWR4LFxuICAgICAgICAgIHg6IGN4LFxuICAgICAgICAgIHk6IGJvYXJkQ3ksXG4gICAgICAgICAgc2l6ZTogb3BTaXplLFxuICAgICAgICAgIHRva2VuOiB0b2ssXG4gICAgICAgICAgY29udGFpbmVyOiBub2RlQ29udGFpbmVyLFxuICAgICAgICAgIHRleHRPYmo6IG9wVHh0LFxuICAgICAgICAgIHJpbmdHZng6IG9wQmcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSWYgUGF0Y2ggTW9kZSwgcmVuZGVyIHRoZSBtb3ZhYmxlIHBhcmVudGhlc2lzIG51ZGdlIGNvbnRyb2xzICYgVEVTVCBQQVRDSCBidXR0b24gYmVsb3cgdGhlIGV4cHJlc3Npb25cbiAgICBpZiAodGhpcy5jdXJyZW50TGV2ZWwubW9kZSA9PT0gJ3BhdGNoJyAmJiAhdGhpcy5pc0xldmVsQ2xlYXJlZCkge1xuICAgICAgdGhpcy5idWlsZFBhdGNoQ29udHJvbHModywgYm9hcmRDeSArIGJhc2VTaXplICogMC44MiArIChjb21wYWN0ID8gMTggOiAyNiksIGNvbXBhY3QpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0YXJnZXQgLyBub2Rlcy1sZWZ0IExFRCByZWFkb3V0XG4gICAgaWYgKHRoaXMudGFyZ2V0VmFsVGV4dCkge1xuICAgICAgY29uc3Qgb3BzTGVmdCA9IHRoaXMudG9rZW5zLmZpbHRlcigodCkgPT4gdC50eXBlID09PSAnb3AnKS5sZW5ndGg7XG4gICAgICBjb25zdCB0YXJnZXREaXNwbGF5ID1cbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwubW9kZSA9PT0gJ3BhdGNoJ1xuICAgICAgICAgID8gYCR7dGhpcy5jdXJyZW50TGV2ZWwudGFyZ2V0Vm9sdGFnZX1WYFxuICAgICAgICAgIDogb3BzTGVmdCA+IDBcbiAgICAgICAgICAgID8gYCR7b3BzTGVmdH0gJHtvcHNMZWZ0ID09PSAxID8gJ09QJyA6ICdPUFMnfWBcbiAgICAgICAgICAgIDogYCR7dGhpcy50b2tlbnNbMF0/LnR5cGUgPT09ICdudW0nID8gdGhpcy50b2tlbnNbMF0udmFsdWUgOiAnLS0nfVZgO1xuICAgICAgdGhpcy50YXJnZXRWYWxUZXh0LnNldFRleHQodGFyZ2V0RGlzcGxheSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBhdGNoQ29udHJvbHModzogbnVtYmVyLCBjdHJsWTogbnVtYmVyLCBjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDIgOiA0NjtcbiAgICBjb25zdCBudWRnZVcgPSBjb21wYWN0ID8gNDQgOiA0ODtcblxuICAgIGNvbnN0IG1ha2VDdHJsQnRuID0gKFxuICAgICAgeDogbnVtYmVyLFxuICAgICAgYnc6IG51bWJlcixcbiAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICBjb2xvcjogbnVtYmVyLFxuICAgICAgb25DbGljazogKCkgPT4gdm9pZFxuICAgICkgPT4ge1xuICAgICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCBjdHJsWSk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBkcmF3ID0gKGhpOiBib29sZWFuKSA9PiB7XG4gICAgICAgIGJnLmNsZWFyKCk7XG4gICAgICAgIGJnLmZpbGxTdHlsZShoaSA/IGNvbG9yIDogMHgwZDFiMjYsIGhpID8gMC45NSA6IDAuOTUpO1xuICAgICAgICBiZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJ0bkggLyAyLCBidywgYnRuSCwgOCk7XG4gICAgICAgIGJnLmxpbmVTdHlsZSgyLCBjb2xvciwgMC45NSk7XG4gICAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1idG5IIC8gMiwgYncsIGJ0bkgsIDgpO1xuICAgICAgfTtcbiAgICAgIGRyYXcoZmFsc2UpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlOGZhZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjLmFkZChbYmcsIHRdKTtcbiAgICAgIGMuc2V0U2l6ZShNYXRoLm1heCg0NCwgYncpLCBNYXRoLm1heCg0NCwgYnRuSCkpO1xuICAgICAgYy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgZHJhdyh0cnVlKTtcbiAgICAgICAgdC5zZXRDb2xvcignIzA1MTQxYycpO1xuICAgICAgfSk7XG4gICAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBkcmF3KGZhbHNlKTtcbiAgICAgICAgdC5zZXRDb2xvcignI2U4ZmFmZicpO1xuICAgICAgfSk7XG4gICAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQoYyk7XG4gICAgfTtcblxuICAgIGNvbnN0IHRlc3RXID0gY29tcGFjdCA/IDE1NCA6IDE4NjtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IGxlZnRHcm91cFggPSBjeCAtIHRlc3RXIC8gMiAtIGdhcCAtIG51ZGdlVyAqIDEuNTtcbiAgICBjb25zdCByaWdodEdyb3VwWCA9IGN4ICsgdGVzdFcgLyAyICsgZ2FwICsgbnVkZ2VXICogMS41O1xuXG4gICAgLy8gTGVmdCBjbGlwIGNvbnRyb2xzOiBcdTI1QzAgKCBhbmQgKCBcdTI1QjZcbiAgICBtYWtlQ3RybEJ0bihsZWZ0R3JvdXBYIC0gbnVkZ2VXICogMC41NSwgbnVkZ2VXLCAnXHUyNUMwICgnLCAweDAwZjBmZiwgKCkgPT4gdGhpcy5udWRnZVBhcmVuKCdvcGVuJywgLTEpKTtcbiAgICBtYWtlQ3RybEJ0bihsZWZ0R3JvdXBYICsgbnVkZ2VXICogMC41NSwgbnVkZ2VXLCAnKCBcdTI1QjYnLCAweDAwZjBmZiwgKCkgPT4gdGhpcy5udWRnZVBhcmVuKCdvcGVuJywgMSkpO1xuXG4gICAgLy8gQ2VudGVyIFRFU1QgUEFUQ0ggYnV0dG9uXG4gICAgbWFrZUN0cmxCdG4oY3gsIHRlc3RXLCAnXHUyNkExIFRFU1QgUEFUQ0gnLCAweDM5ZmY4OCwgKCkgPT4gdGhpcy5ydW5QYXRjaFRlc3QoKSk7XG5cbiAgICAvLyBSaWdodCBjbGlwIGNvbnRyb2xzOiBcdTI1QzAgKSBhbmQgKSBcdTI1QjZcbiAgICBtYWtlQ3RybEJ0bihyaWdodEdyb3VwWCAtIG51ZGdlVyAqIDAuNTUsIG51ZGdlVywgJ1x1MjVDMCApJywgMHgwMGYwZmYsICgpID0+IHRoaXMubnVkZ2VQYXJlbignY2xvc2UnLCAtMSkpO1xuICAgIG1ha2VDdHJsQnRuKHJpZ2h0R3JvdXBYICsgbnVkZ2VXICogMC41NSwgbnVkZ2VXLCAnKSBcdTI1QjYnLCAweDAwZjBmZiwgKCkgPT4gdGhpcy5udWRnZVBhcmVuKCdjbG9zZScsIDEpKTtcblxuICAgIC8vIFN1YnRsZSB0aXAgdGV4dFxuICAgIGNvbnN0IHRpcCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3RybFkgKyAoY29tcGFjdCA/IDMwIDogMzQpLCAnVGFwIHR3byBudW1iZXJzIG9yIHVzZSBcdTI1QzAgKCBcdTI1QjYgLyBcdTI1QzAgKSBcdTI1QjYgY2xpcHMgdG8gbW92ZSBwYXJlbnRoZXNlcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzdhYTRiNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKHRpcCk7XG4gIH1cblxuICBwcml2YXRlIG51ZGdlUGFyZW4od2hpY2g6ICdvcGVuJyB8ICdjbG9zZScsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0FuaW1hdGluZ1N0ZXAgfHwgdGhpcy5pc0xldmVsQ2xlYXJlZCB8fCAhdGhpcy5jdXJyZW50TGV2ZWwucGF0Y2hOdW1iZXJzKSByZXR1cm47XG4gICAgY29uc3QgbWF4SWR4ID0gdGhpcy5jdXJyZW50TGV2ZWwucGF0Y2hOdW1iZXJzLmxlbmd0aCAtIDE7XG4gICAgbGV0IG5leHRPcGVuID0gdGhpcy5wYXRjaE9wZW5JZHg7XG4gICAgbGV0IG5leHRDbG9zZSA9IHRoaXMucGF0Y2hDbG9zZUlkeDtcblxuICAgIGlmICh3aGljaCA9PT0gJ29wZW4nKSB7XG4gICAgICBuZXh0T3BlbiA9IFBoYXNlci5NYXRoLkNsYW1wKG5leHRPcGVuICsgZGVsdGEsIDAsIG5leHRDbG9zZSAtIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICBuZXh0Q2xvc2UgPSBQaGFzZXIuTWF0aC5DbGFtcChuZXh0Q2xvc2UgKyBkZWx0YSwgbmV4dE9wZW4gKyAxLCBtYXhJZHgpO1xuICAgIH1cblxuICAgIGlmIChuZXh0T3BlbiAhPT0gdGhpcy5wYXRjaE9wZW5JZHggfHwgbmV4dENsb3NlICE9PSB0aGlzLnBhdGNoQ2xvc2VJZHgpIHtcbiAgICAgIHRoaXMucGF0Y2hPcGVuSWR4ID0gbmV4dE9wZW47XG4gICAgICB0aGlzLnBhdGNoQ2xvc2VJZHggPSBuZXh0Q2xvc2U7XG4gICAgICB0aGlzLnBhdGNoU2VsZWN0UGVuZGluZ1N0YXJ0ID0gbnVsbDtcbiAgICAgIHRoaXMuc3ludGgucGxheUJyYWNrZXRTbmFwKCk7XG4gICAgICB0aGlzLnRva2VucyA9IGJ1aWxkUGF0Y2hlZFRva2VucyhcbiAgICAgICAgdGhpcy5jdXJyZW50TGV2ZWwucGF0Y2hOdW1iZXJzLFxuICAgICAgICB0aGlzLmN1cnJlbnRMZXZlbC5wYXRjaE9wcyEsXG4gICAgICAgIHRoaXMucGF0Y2hPcGVuSWR4LFxuICAgICAgICB0aGlzLnBhdGNoQ2xvc2VJZHhcbiAgICAgICk7XG4gICAgICB0aGlzLnJlYnVpbGRCb2FyZCgpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBhdGNoTnVtYmVyVGFwKG51bU9yZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNBbmltYXRpbmdTdGVwIHx8IHRoaXMuaXNMZXZlbENsZWFyZWQgfHwgIXRoaXMuY3VycmVudExldmVsLnBhdGNoTnVtYmVycykgcmV0dXJuO1xuICAgIHRoaXMuc3ludGgucGxheUNsaWNrKCk7XG4gICAgaWYgKHRoaXMucGF0Y2hTZWxlY3RQZW5kaW5nU3RhcnQgPT09IG51bGwpIHtcbiAgICAgIHRoaXMucGF0Y2hTZWxlY3RQZW5kaW5nU3RhcnQgPSBudW1PcmQ7XG4gICAgICB0aGlzLnNldERpYWdub3N0aWMoJ05PVyBUQVAgQSBTRUNPTkQgTlVNQkVSIFRPIENMT1NFICggKScsIDB4MDBmMGZmKTtcbiAgICAgIHRoaXMucmVidWlsZEJvYXJkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnBhdGNoU2VsZWN0UGVuZGluZ1N0YXJ0ID09PSBudW1PcmQpIHtcbiAgICAgIHRoaXMucGF0Y2hTZWxlY3RQZW5kaW5nU3RhcnQgPSBudWxsO1xuICAgICAgdGhpcy5yZWJ1aWxkQm9hcmQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5wYXRjaE9wZW5JZHggPSBNYXRoLm1pbih0aGlzLnBhdGNoU2VsZWN0UGVuZGluZ1N0YXJ0LCBudW1PcmQpO1xuICAgIHRoaXMucGF0Y2hDbG9zZUlkeCA9IE1hdGgubWF4KHRoaXMucGF0Y2hTZWxlY3RQZW5kaW5nU3RhcnQsIG51bU9yZCk7XG4gICAgdGhpcy5wYXRjaFNlbGVjdFBlbmRpbmdTdGFydCA9IG51bGw7XG4gICAgdGhpcy5zeW50aC5wbGF5QnJhY2tldFNuYXAoKTtcbiAgICB0aGlzLnRva2VucyA9IGJ1aWxkUGF0Y2hlZFRva2VucyhcbiAgICAgIHRoaXMuY3VycmVudExldmVsLnBhdGNoTnVtYmVycyxcbiAgICAgIHRoaXMuY3VycmVudExldmVsLnBhdGNoT3BzISxcbiAgICAgIHRoaXMucGF0Y2hPcGVuSWR4LFxuICAgICAgdGhpcy5wYXRjaENsb3NlSWR4XG4gICAgKTtcbiAgICB0aGlzLnNldERpYWdub3N0aWMoJ1BBUkVOVEhFU0VTIFBBVENIRUQgXHUyMDE0IFBSRVNTIFRFU1QgUEFUQ0ggXHUyNkExJywgMHgzOWZmODgpO1xuICAgIHRoaXMucmVidWlsZEJvYXJkKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcnVuUGF0Y2hUZXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzQW5pbWF0aW5nU3RlcCB8fCB0aGlzLmlzTGV2ZWxDbGVhcmVkIHx8ICF0aGlzLmN1cnJlbnRMZXZlbC5wYXRjaE51bWJlcnMpIHJldHVybjtcbiAgICB0aGlzLnN5bnRoLnVubG9jaygpO1xuICAgIGNvbnN0IHJlcyA9IGV2YWx1YXRlVG9rZW5zRnVsbCh0aGlzLnRva2Vucyk7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5jdXJyZW50TGV2ZWwudGFyZ2V0Vm9sdGFnZSA/PyAwO1xuXG4gICAgaWYgKHJlcy52YWx1ZSA9PT0gbnVsbCkge1xuICAgICAgdGhpcy50cmlnZ2VyU2hvcnRDaXJjdWl0KHRoaXMuc2NhbGUud2lkdGggKiAwLjUsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NSwgJ1NIT1JUIENJUkNVSVQhIElOVkFMSUQgRElWSVNJT04nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlIHN0ZXAtYnktc3RlcCBldmFsdWF0aW9uIHB1bHNlIHRocm91Z2ggdGhlIHBhdGNoZWQgY2lyY3VpdFxuICAgIHRoaXMuaXNBbmltYXRpbmdTdGVwID0gdHJ1ZTtcbiAgICB0aGlzLnN0ZXBDb21ibyA9IDA7XG5cbiAgICBjb25zdCBydW5OZXh0U3RlcCA9ICgpID0+IHtcbiAgICAgIGNvbnN0IHZhbGlkT3BzID0gZ2V0VmFsaWRPcGVyYXRvckluZGljZXModGhpcy50b2tlbnMpO1xuICAgICAgaWYgKHZhbGlkT3BzLmxlbmd0aCA9PT0gMCB8fCB0aGlzLnRva2Vucy5sZW5ndGggPD0gMSkge1xuICAgICAgICBjb25zdCBmaW5hbFZhbCA9IHRoaXMudG9rZW5zWzBdPy50eXBlID09PSAnbnVtJyA/IHRoaXMudG9rZW5zWzBdLnZhbHVlIDogbnVsbDtcbiAgICAgICAgaWYgKGZpbmFsVmFsID09PSB0YXJnZXQpIHtcbiAgICAgICAgICB0aGlzLmlzQW5pbWF0aW5nU3RlcCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuaGFuZGxlQ2lyY3VpdENvbXBsZXRlZChmaW5hbFZhbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgY3ggPSB0aGlzLm5vZGVJdGVtc1swXT8ueCA/PyB0aGlzLnNjYWxlLndpZHRoICogMC41O1xuICAgICAgICAgIGNvbnN0IGN5ID0gdGhpcy5ub2RlSXRlbXNbMF0/LnkgPz8gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjQ1O1xuICAgICAgICAgIHRoaXMudHJpZ2dlclNob3J0Q2lyY3VpdChcbiAgICAgICAgICAgIGN4LFxuICAgICAgICAgICAgY3ksXG4gICAgICAgICAgICBgT1VUUFVUICR7ZmluYWxWYWx9ViBcdTIyNjAgVEFSR0VUICR7dGFyZ2V0fVYgXHUyMDE0IEFESlVTVCAoICkgQU5EIFJFLVRFU1RgXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG9wSWR4ID0gdmFsaWRPcHNbMF07XG4gICAgICBjb25zdCBvcE5vZGUgPSB0aGlzLm5vZGVJdGVtc1tvcElkeF07XG4gICAgICBjb25zdCBsZWZ0Tm9kZSA9IHRoaXMubm9kZUl0ZW1zW29wSWR4IC0gMV07XG4gICAgICBjb25zdCByaWdodE5vZGUgPSB0aGlzLm5vZGVJdGVtc1tvcElkeCArIDFdO1xuICAgICAgY29uc3Qgc3RlcFJlcyA9IGFwcGx5T3BlcmF0b3IodGhpcy50b2tlbnMsIG9wSWR4KTtcbiAgICAgIGlmICghc3RlcFJlcykge1xuICAgICAgICB0aGlzLmlzQW5pbWF0aW5nU3RlcCA9IGZhbHNlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3ludGgucGxheVZhbGlkUHVsc2UodGhpcy5zdGVwQ29tYm8pO1xuICAgICAgdGhpcy5zdGVwQ29tYm8gKz0gMTtcbiAgICAgIGlmIChsZWZ0Tm9kZSAmJiBvcE5vZGUgJiYgcmlnaHROb2RlKSB7XG4gICAgICAgIHRoaXMuc3Bhd25QdWxzZShsZWZ0Tm9kZS54LCBsZWZ0Tm9kZS55LCBvcE5vZGUueCwgb3BOb2RlLnksIDB4MDBmMGZmLCAwLjI0KTtcbiAgICAgICAgdGhpcy5zcGF3blB1bHNlKHJpZ2h0Tm9kZS54LCByaWdodE5vZGUueSwgb3BOb2RlLngsIG9wTm9kZS55LCAweDAwZjBmZiwgMC4yNCk7XG4gICAgICB9XG4gICAgICB0aGlzLnNldERpYWdub3N0aWMoXG4gICAgICAgIGBQVUxTRTogJHtzdGVwUmVzLmxlZnRWYWx9ICR7c3RlcFJlcy5vcH0gJHtzdGVwUmVzLnJpZ2h0VmFsfSA9ICR7c3RlcFJlcy5yZXN1bHR9VmAsXG4gICAgICAgIDB4MzlmZjg4XG4gICAgICApO1xuXG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjYwLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnR2FtZVNjZW5lJykpIHJldHVybjtcbiAgICAgICAgdGhpcy50b2tlbnMgPSBzdGVwUmVzLm5leHRUb2tlbnM7XG4gICAgICAgIHRoaXMucmVidWlsZEJvYXJkKCk7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxODAsIHJ1bk5leHRTdGVwKTtcbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICBydW5OZXh0U3RlcCgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gU0VRVUVOQ0UgTU9ERSBJTlRFUkFDVElPTiA9PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIGhhbmRsZVNlcXVlbmNlT3BlcmF0b3JUYXAob3BJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzQW5pbWF0aW5nU3RlcCB8fCB0aGlzLmlzTGV2ZWxDbGVhcmVkKSByZXR1cm47XG4gICAgdGhpcy5zeW50aC51bmxvY2soKTtcblxuICAgIGNvbnN0IHZhbGlkT3BzID0gZ2V0VmFsaWRPcGVyYXRvckluZGljZXModGhpcy50b2tlbnMpO1xuICAgIGNvbnN0IG9wTm9kZSA9IHRoaXMubm9kZUl0ZW1zW29wSWR4XTtcblxuICAgIGlmICghdmFsaWRPcHMuaW5jbHVkZXMob3BJZHgpKSB7XG4gICAgICBjb25zdCBkaWFnID0gZGlhZ25vc2VXcm9uZ09wZXJhdG9yKHRoaXMudG9rZW5zLCBvcElkeCk7XG4gICAgICB0aGlzLnRyaWdnZXJTaG9ydENpcmN1aXQoXG4gICAgICAgIG9wTm9kZT8ueCA/PyB0aGlzLnNjYWxlLndpZHRoICogMC41LFxuICAgICAgICBvcE5vZGU/LnkgPz8gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjQ4LFxuICAgICAgICBkaWFnXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFZhbGlkIFBFTURBUyBvcGVyYXRvciB0YXBwZWQhXG4gICAgY29uc3Qgc3RlcCA9IGFwcGx5T3BlcmF0b3IodGhpcy50b2tlbnMsIG9wSWR4KTtcbiAgICBpZiAoIXN0ZXApIHJldHVybjtcblxuICAgIHRoaXMuaXNBbmltYXRpbmdTdGVwID0gdHJ1ZTtcbiAgICB0aGlzLnN5bnRoLnBsYXlWYWxpZFB1bHNlKHRoaXMuc3RlcENvbWJvKTtcbiAgICB0aGlzLnN0ZXBDb21ibyArPSAxO1xuXG4gICAgY29uc3QgbGVmdE5vZGUgPSB0aGlzLm5vZGVJdGVtc1tvcElkeCAtIDFdO1xuICAgIGNvbnN0IHJpZ2h0Tm9kZSA9IHRoaXMubm9kZUl0ZW1zW29wSWR4ICsgMV07XG4gICAgaWYgKGxlZnROb2RlICYmIG9wTm9kZSAmJiByaWdodE5vZGUpIHtcbiAgICAgIHRoaXMuc3Bhd25QdWxzZShsZWZ0Tm9kZS54LCBsZWZ0Tm9kZS55LCBvcE5vZGUueCwgb3BOb2RlLnksIDB4MDBmMGZmLCAwLjI0KTtcbiAgICAgIHRoaXMuc3Bhd25QdWxzZShyaWdodE5vZGUueCwgcmlnaHROb2RlLnksIG9wTm9kZS54LCBvcE5vZGUueSwgMHgwMGYwZmYsIDAuMjQpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhvcE5vZGUueCwgb3BOb2RlLnksIDEyLCAweDAwZjBmZik7XG4gICAgfVxuXG4gICAgLy8gQXdhcmQgcGVyLXN0ZXAgcG9pbnRzXG4gICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICB0aGlzLnNjb3JlVmFsVGV4dD8uc2V0VGV4dChTdHJpbmcodGhpcy5zY29yZSkpO1xuXG4gICAgY29uc3QgYnJhY2tldE1zZyA9IHN0ZXAuc3RyaXBwZWRCcmFja2V0cyA+IDAgPyAnIFx1MjAyMiBHUk9VUCBDTEVBUkVEIScgOiAnJztcbiAgICB0aGlzLnNldERpYWdub3N0aWMoXG4gICAgICBgJHtzdGVwLmxlZnRWYWx9ICR7c3RlcC5vcH0gJHtzdGVwLnJpZ2h0VmFsfSA9ICR7c3RlcC5yZXN1bHR9ViR7YnJhY2tldE1zZ31gLFxuICAgICAgMHgzOWZmODhcbiAgICApO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI0MCwgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdHYW1lU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy50b2tlbnMgPSBzdGVwLm5leHRUb2tlbnM7XG4gICAgICB0aGlzLmlzQW5pbWF0aW5nU3RlcCA9IGZhbHNlO1xuICAgICAgdGhpcy5yZWJ1aWxkQm9hcmQoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGV4cHJlc3Npb24gaXMgZnVsbHkgcmVkdWNlZCB0byBhIHNpbmdsZSB2b2x0YWdlIHZhbHVlXG4gICAgICBpZiAodGhpcy50b2tlbnMubGVuZ3RoID09PSAxICYmIHRoaXMudG9rZW5zWzBdLnR5cGUgPT09ICdudW0nKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQ2lyY3VpdENvbXBsZXRlZCh0aGlzLnRva2Vuc1swXS52YWx1ZSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTaG9ydENpcmN1aXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5pc0FuaW1hdGluZ1N0ZXAgPSB0cnVlO1xuICAgIHRoaXMuZmF1bHRzICs9IDE7XG4gICAgdGhpcy5jbGVhblN0cmVhayA9IDA7XG4gICAgdGhpcy5zdHJlYWtWYWxUZXh0Py5zZXRUZXh0KCdcdTAwRDcwJyk7XG4gICAgdGhpcy5zeW50aC5wbGF5U2hvcnRDaXJjdWl0KCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwODUpO1xuICAgIHRoaXMuc3Bhd25TcGFya3MoeCwgeSwgMjgsIDB4ZmY1NTIyKTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHgsIHksIDE2LCAweGZmZWU1NSk7XG4gICAgdGhpcy5zZXREaWFnbm9zdGljKHJlYXNvbiwgMHhmZjUyNTIpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICAvLyBSZXNldCB0aGUgZXhwcmVzc2lvbiBsaW5lIGFmdGVyIGJyaWVmIHNwYXJrIGJlYXRcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjUwLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ0dhbWVTY2VuZScpKSByZXR1cm47XG4gICAgICB0aGlzLmlzQW5pbWF0aW5nU3RlcCA9IGZhbHNlO1xuICAgICAgdGhpcy5zdGVwQ29tYm8gPSAwO1xuICAgICAgdGhpcy5yZXNldFRva2Vuc0Zyb21MZXZlbCgpO1xuICAgICAgdGhpcy5yZWJ1aWxkQm9hcmQoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNpcmN1aXRDb21wbGV0ZWQoZmluYWxWb2x0YWdlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmlzTGV2ZWxDbGVhcmVkID0gdHJ1ZTtcbiAgICBjb25zdCBpc0NsZWFuID0gdGhpcy5mYXVsdHMgPT09IDA7XG4gICAgaWYgKGlzQ2xlYW4pIHtcbiAgICAgIHRoaXMuY2xlYW5TdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMudG90YWxDbGVhblBhdGNoZXMgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwICsgdGhpcy5jbGVhblN0cmVhayAqIDI1O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2sgbmV4dCBvc2NpbGxhdG9yIGxheWVyIGlmIGFwcGxpY2FibGVcbiAgICBjb25zdCBuZXh0TGF5ZXJzID0gTWF0aC5taW4oNiwgTWF0aC5tYXgodGhpcy5zeW50aC5nZXRBY3RpdmVMYXllcnMoKSwgdGhpcy5jdXJyZW50TGV2ZWxJbmRleCArIDIpKTtcbiAgICB0aGlzLnN5bnRoLnNldEFjdGl2ZUxheWVycyhuZXh0TGF5ZXJzKTtcbiAgICB0aGlzLnN5bnRoLnBsYXlDaXJjdWl0Q29tcGxldGUoaXNDbGVhbik7XG5cbiAgICAvLyBCdXJzdCBjZWxlYnJhdGlvbiBzcGFya3MgZnJvbSBjZW50ZXIgbm9kZVxuICAgIGNvbnN0IGN4ID0gdGhpcy5ub2RlSXRlbXNbMF0/LnggPz8gdGhpcy5zY2FsZS53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMubm9kZUl0ZW1zWzBdPy55ID8/IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NjtcbiAgICB0aGlzLnNwYXduU3BhcmtzKGN4LCBjeSwgMzIsIGlzQ2xlYW4gPyAweDM5ZmY4OCA6IDB4MDBmMGZmKTtcblxuICAgIHRoaXMuc2NvcmVWYWxUZXh0Py5zZXRUZXh0KFN0cmluZyh0aGlzLnNjb3JlKSk7XG4gICAgdGhpcy5zdHJlYWtWYWxUZXh0Py5zZXRUZXh0KGBcdTAwRDcke3RoaXMuY2xlYW5TdHJlYWt9YCk7XG4gICAgdGhpcy5yZWJ1aWxkUmFjaygpO1xuXG4gICAgLy8gUGVyc2lzdCBoaWdoIHNjb3JlICYgYmVzdCBzdHJlYWtcbiAgICBjb25zdCB1cGRhdGVkU2F2ZTogU2F2ZURhdGEgPSB7XG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIG1heExldmVsUmVhY2hlZDogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5tYXhMZXZlbFJlYWNoZWQsIHRoaXMuY3VycmVudExldmVsSW5kZXggKyAyKSxcbiAgICAgIGJlc3RTdHJlYWs6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhaywgdGhpcy5jbGVhblN0cmVhayksXG4gICAgfTtcbiAgICB0aGlzLnNhdmVEYXRhID0gdXBkYXRlZFNhdmU7XG4gICAgc2F2ZVN0YXRlKCdwZW1kYXNfY2lyY3VpdF9zYXZlX3YxJywgdXBkYXRlZFNhdmUpO1xuXG4gICAgdGhpcy5zZXREaWFnbm9zdGljKFxuICAgICAgaXNDbGVhblxuICAgICAgICA/IGBDTEVBTiBQQVRDSCEgT1VUUFVUIExPQ0tFRCBBVCAke2ZpbmFsVm9sdGFnZX1WICgrJHsxNTAgKyB0aGlzLmNsZWFuU3RyZWFrICogMjV9IFBUUylgXG4gICAgICAgIDogYENJUkNVSVQgT05MSU5FOiAke2ZpbmFsVm9sdGFnZX1WYCxcbiAgICAgIDB4MzlmZjg4XG4gICAgKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuXG4gICAgLy8gSWYgTGV2ZWwgMTAganVzdCBmaW5pc2hlZCAobm90IHlldCBlbmRsZXNzKSwgc2hvdyBWaWN0b3J5ICYgRW5kbGVzcyBMYWIgdW5sb2NrIG1vZGFsXG4gICAgaWYgKCF0aGlzLmlzRW5kbGVzcyAmJiB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID09PSB0aGlzLmxldmVscy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLmlzVmljdG9yeU9wZW4gPSB0cnVlO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIHRoaXMucmVuZGVyVmljdG9yeU1vZGFsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyTGV2ZWxDb21wbGV0ZU1vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aC5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmN1cnJlbnRMZXZlbEluZGV4ICsgMSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBNT0RBTFMgKENPTVBMRVRFIC8gVklDVE9SWSAvIFBFTURBUyBIRUxQKSA9PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHJlbmRlckxldmVsQ29tcGxldGVNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDY0MDtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuICAgIGNvbnN0IG13ID0gTWF0aC5taW4odyAtIDQwLCBjb21wYWN0ID8gNDIwIDogNDgwKTtcbiAgICBjb25zdCBtaCA9IGNvbXBhY3QgPyAyMzYgOiAyNzY7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIHcsIGgsIDB4MDQwNzBjLCAwLjY1KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MDkxMTFiLCAwLjk2KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIG13IC8gMiwgY3kgLSBtaCAvIDIsIG13LCBtaCwgMTQpO1xuICAgIGNhcmQubGluZVN0eWxlKDIuNSwgdGhpcy5mYXVsdHMgPT09IDAgPyAweDM5ZmY4OCA6IDB4MDBmMGZmLCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gbXcgLyAyLCBjeSAtIG1oIC8gMiwgbXcsIG1oLCAxNCk7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gbWggKiAwLjM0LCB0aGlzLmZhdWx0cyA9PT0gMCA/ICdcdTI2QTEgQ0xFQU4gUEFUQ0ggQk9OVVMhJyA6ICdDSVJDVUlUIE9OTElORScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiB0aGlzLmZhdWx0cyA9PT0gMCA/ICcjMzlmZjg4JyA6ICcjMDBmMGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBib251c0xpbmUgPVxuICAgICAgdGhpcy5mYXVsdHMgPT09IDBcbiAgICAgICAgPyBgWmVybyBzaG9ydC1jaXJjdWl0cyEgQ2xlYW4gU3RyZWFrIFx1MDBENyR7dGhpcy5jbGVhblN0cmVha30gKCskezE1MCArIHRoaXMuY2xlYW5TdHJlYWsgKiAyNX0gcHRzKWBcbiAgICAgICAgOiBgUGF0Y2hlZCB3aXRoICR7dGhpcy5mYXVsdHN9IHNob3J0LWNpcmN1aXQke3RoaXMuZmF1bHRzID4gMSA/ICdzJyA6ICcnfSAoKzEwMCBwdHMpYDtcblxuICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBtaCAqIDAuMTIsIGJvbnVzTGluZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZDRlOGYwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogbXcgLSAzNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IG9zY0luZm8gPSB0aGlzLmN1cnJlbnRMZXZlbC5vc2NpbGxhdG9yTmFtZVxuICAgICAgPyBgT1NDSUxMQVRPUiBPTkxJTkU6ICR7dGhpcy5jdXJyZW50TGV2ZWwub3NjaWxsYXRvck5hbWV9YFxuICAgICAgOiBgQUxMICR7dGhpcy5zeW50aC5nZXRBY3RpdmVMYXllcnMoKX0gU1lOVEggTEFZRVJTIEhVTU1JTkdgO1xuICAgIGNvbnN0IG9zY1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgKyBtaCAqIDAuMDYsIG9zY0luZm8sIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYWEzMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAyMDAgOiAyMzA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NCA6IDUwO1xuICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kgKyBtaCAqIDAuMyk7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAoaGk6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaGkgPyAweDM5ZmY4OCA6IDB4MGIzYTJjLCAxKTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgOSk7XG4gICAgICBidG5CZy5saW5lU3R5bGUoMiwgMHgzOWZmODgsIDEpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDkpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG4gICAgY29uc3QgYnRuTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdORVhUIENJUkNVSVQgXHUyNUI2Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxOHB4JyA6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZWFmZmY1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgYnRuLmFkZChbYnRuQmcsIGJ0bkxibF0pO1xuICAgIGJ0bi5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgIGJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGRyYXcodHJ1ZSk7XG4gICAgICBidG5MYmwuc2V0Q29sb3IoJyMwNTE5MTAnKTtcbiAgICB9KTtcbiAgICBidG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIGJ0bkxibC5zZXRDb2xvcignI2VhZmZmNScpO1xuICAgIH0pO1xuICAgIGJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmFkdmFuY2VUb05leHRMZXZlbCgpKTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtiYWNrZHJvcCwgY2FyZCwgaGVhZGVyLCBzdWIsIG9zY1R4dCwgYnRuXSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclZpY3RvcnlNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDY0MDtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuICAgIGNvbnN0IG13ID0gTWF0aC5taW4odyAtIDM2LCBjb21wYWN0ID8gNDYwIDogNTQwKTtcbiAgICBjb25zdCBtaCA9IGNvbXBhY3QgPyAyNzAgOiAzMjA7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIHcsIGgsIDB4MDQwNzBjLCAwLjc1KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MDkxMTFiLCAwLjk3KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIG13IC8gMiwgY3kgLSBtaCAvIDIsIG13LCBtaCwgMTYpO1xuICAgIGNhcmQubGluZVN0eWxlKDIuNSwgMHhmZmFhMzMsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBtdyAvIDIsIGN5IC0gbWggLyAyLCBtdywgbWgsIDE2KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIG1oICogMC4zNSwgJ1NZTlRIIEJPQVJEIEZVTExZIFBPV0VSRUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZhYTMzJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5IC0gbWggKiAwLjA4LFxuICAgICAgICBgRklOQUwgU0NPUkU6ICR7dGhpcy5zY29yZX0gICBcdTIwMjIgICBISUdIIFNDT1JFOiAke3RoaXMuc2F2ZURhdGEuaGlnaFNjb3JlfVxcbkNMRUFOIFBBVENIRVM6ICR7dGhpcy50b3RhbENsZWFuUGF0Y2hlc30vMTAgICBcdTIwMjIgICBBTEwgNiBPU0NJTExBVE9SUyBPTkxJTkVgLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNkNGYwZjUnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NCA6IDQ4O1xuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMTgwIDogMjA2O1xuICAgIGNvbnN0IG1ha2VCdG4gPSAoeDogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogbnVtYmVyLCBjYjogKCkgPT4gdm9pZCkgPT4ge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCBjeSArIG1oICogMC4yOCk7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyYXcgPSAoaGk6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgZy5jbGVhcigpO1xuICAgICAgICBnLmZpbGxTdHlsZShoaSA/IGNvbG9yIDogMHgwZjFmMmIsIDEpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgOSk7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIGNvbG9yLCAxKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgOSk7XG4gICAgICB9O1xuICAgICAgZHJhdyhmYWxzZSk7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGIuYWRkKFtnLCB0XSk7XG4gICAgICBiLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgICBiLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBkcmF3KHRydWUpO1xuICAgICAgICB0LnNldENvbG9yKCcjMDUxNDFjJyk7XG4gICAgICB9KTtcbiAgICAgIGIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGRyYXcoZmFsc2UpO1xuICAgICAgICB0LnNldENvbG9yKCcjZmZmZmZmJyk7XG4gICAgICB9KTtcbiAgICAgIGIub24oJ3BvaW50ZXJkb3duJywgY2IpO1xuICAgICAgcmV0dXJuIGI7XG4gICAgfTtcblxuICAgIGNvbnN0IGVuZGxlc3NCdG4gPSBtYWtlQnRuKGN4IC0gYnRuVyAqIDAuNTYsICdcdTI2QTEgRU5ETEVTUyBMQUInLCAweDM5ZmY4OCwgKCkgPT4ge1xuICAgICAgdGhpcy5zeW50aC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxzLmxlbmd0aCk7XG4gICAgfSk7XG4gICAgY29uc3QgcmVwbGF5QnRuID0gbWFrZUJ0bihjeCArIGJ0blcgKiAwLjU2LCAnUkVQTEFZIDAxXHUyMDEzMTAnLCAweDAwZjBmZiwgKCkgPT4ge1xuICAgICAgdGhpcy5zeW50aC5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgdGhpcy5jbGVhblN0cmVhayA9IDA7XG4gICAgICB0aGlzLnRvdGFsQ2xlYW5QYXRjaGVzID0gMDtcbiAgICAgIHRoaXMubG9hZExldmVsKDApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2JhY2tkcm9wLCBjYXJkLCB0aXRsZSwgc3RhdHMsIGVuZGxlc3NCdG4sIHJlcGxheUJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVIZWxwTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5zeW50aC5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmlzSGVscE9wZW4gPSAhdGhpcy5pc0hlbHBPcGVuO1xuICAgIGlmICh0aGlzLmlzSGVscE9wZW4pIHtcbiAgICAgIHRoaXMucmVuZGVySGVscE1vZGFsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgICAgaWYgKHRoaXMuaXNWaWN0b3J5T3BlbikgdGhpcy5yZW5kZXJWaWN0b3J5TW9kYWwoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuaXNMZXZlbENsZWFyZWQpIHRoaXMucmVuZGVyTGV2ZWxDb21wbGV0ZU1vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIZWxwTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA2NDA7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gaCAqIDAuNTtcbiAgICBjb25zdCBtdyA9IE1hdGgubWluKHcgLSAzNiwgY29tcGFjdCA/IDQ4MCA6IDU2MCk7XG4gICAgY29uc3QgbWggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAyOTYgOiAzNDApO1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5LCB3LCBoLCAweDA0MDcwYywgMC43Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBiYWNrZHJvcC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZUhlbHBNb2RhbCgpKTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MDkxMTFiLCAwLjk3KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIG13IC8gMiwgY3kgLSBtaCAvIDIsIG13LCBtaCwgMTQpO1xuICAgIGNhcmQubGluZVN0eWxlKDIsIDB4MDBmMGZmLCAwLjk1KTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gbXcgLyAyLCBjeSAtIG1oIC8gMiwgbXcsIG1oLCAxNCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBtaCAqIDAuMzksICdQRU1EQVMgQ0lSQ1VJVCBSRUZFUkVOQ0UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyMwMGYwZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHJ1bGVzID0gW1xuICAgICAgJzEuIEdST1VQSU5HIEZJUlNUOiBJbm5lcm1vc3QgKCApIFx1MjE5MiBbIF0gXHUyMTkyIHsgfScsXG4gICAgICAnMi4gTVVMVElQTFkgJiBESVZJREU6IFRhcCBcdTAwRDcgYW5kIFx1MDBGNyBsZWZ0IHRvIHJpZ2h0JyxcbiAgICAgICczLiBBREQgJiBTVUJUUkFDVDogVGFwICsgYW5kIC0gbGVmdCB0byByaWdodCcsXG4gICAgICAnNC4gUEFUQ0ggTU9ERTogUGxhY2UgKCApIGFyb3VuZCB0ZXJtcyB0byBoaXQgVEFSR0VUIFYnLFxuICAgICAgJzUuIFZPTFRBR0UgU1BJS0VTOiBGbGlja2VyaW5nIFx1MjZBMSBub2RlcyBjeWNsZSB2YWx1ZXMhJyxcbiAgICBdLmpvaW4oJ1xcbicpO1xuXG4gICAgY29uc3QgYm9keSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBtaCAqIDAuMDIsIHJ1bGVzLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNkZmY0ZmEnLFxuICAgICAgICBsaW5lU3BhY2luZzogY29tcGFjdCA/IDggOiAxMSxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IG13IC0gNDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgKyBtaCAqIDAuMzcsICdbIENMT1NFIFJFRkVSRU5DRSBdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZhYTMzJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzEzMjAyZCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTYsIHk6IDggfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY2xvc2VCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50b2dnbGVIZWxwTW9kYWwoKSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbYmFja2Ryb3AsIGNhcmQsIHRpdGxlLCBib2R5LCBjbG9zZUJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5zeW50aC50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dD8uc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlggT04nKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFBBUlRJQ0xFUyAmIFBVTFNFUyA9PT09PT09PT09PT09PT09PT09PVxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAyMTA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMzUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QdWxzZSh4MDogbnVtYmVyLCB5MDogbnVtYmVyLCB4MTogbnVtYmVyLCB5MTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBkdXJhdGlvbjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZXMucHVzaCh7IHgwLCB5MCwgeDEsIHkxLCB0OiAwLCBkdXJhdGlvbiwgY29sb3IgfSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBVUERBVEUgTE9PUCA9PT09PT09PT09PT09PT09PT09PVxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBQdWxzZSBhY3RpdmUgb3NjaWxsYXRvciBMRURzIGdlbnRseSBpbiByaHl0aG1cbiAgICBjb25zdCBhY3RpdmVDb3VudCA9IHRoaXMuc3ludGguZ2V0QWN0aXZlTGF5ZXJzKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm9zY0xlZERvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChpIDwgYWN0aXZlQ291bnQpIHtcbiAgICAgICAgY29uc3QgYmVhdCA9IDAuNzIgKyAwLjI4ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNS4yICsgaSAqIDAuOSk7XG4gICAgICAgIHRoaXMub3NjTGVkRG90c1tpXS5zZXRBbHBoYShiZWF0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgVm9sdGFnZSBTcGlrZSBub2RlcyAoaWYgYW55IGV4aXN0IGluIGN1cnJlbnQgZXhwcmVzc2lvbilcbiAgICBpZiAoIXRoaXMuaXNBbmltYXRpbmdTdGVwICYmICF0aGlzLmlzTGV2ZWxDbGVhcmVkICYmICF0aGlzLmlzSGVscE9wZW4pIHtcbiAgICAgIGNvbnN0IGhhc1NwaWtlID0gdGhpcy50b2tlbnMuc29tZSgodCkgPT4gdC50eXBlID09PSAnbnVtJyAmJiB0LnNwaWtlVmFsdWVzICYmIHQuc3Bpa2VWYWx1ZXMubGVuZ3RoID4gMSk7XG4gICAgICBpZiAoaGFzU3Bpa2UpIHtcbiAgICAgICAgdGhpcy5zcGlrZVRpbWVyICs9IGR0O1xuICAgICAgICBjb25zdCB3YXJuV2luZG93ID0gdGhpcy5zcGlrZUludGVydmFsIC0gMC41NTtcbiAgICAgICAgaWYgKHRoaXMuc3Bpa2VUaW1lciA+PSB3YXJuV2luZG93ICYmICF0aGlzLnNwaWtlV2FybmluZ0FjdGl2ZSkge1xuICAgICAgICAgIHRoaXMuc3Bpa2VXYXJuaW5nQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5zcGlrZVRpbWVyID49IHRoaXMuc3Bpa2VJbnRlcnZhbCkge1xuICAgICAgICAgIHRoaXMuc3Bpa2VUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy5zcGlrZVdhcm5pbmdBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICBsZXQgY2hhbmdlZCA9IGZhbHNlO1xuICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50b2tlbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHQgPSB0aGlzLnRva2Vuc1tpXTtcbiAgICAgICAgICAgIGlmICh0LnR5cGUgPT09ICdudW0nICYmIHQuc3Bpa2VWYWx1ZXMgJiYgdC5zcGlrZVZhbHVlcy5sZW5ndGggPiAxKSB7XG4gICAgICAgICAgICAgIGNvbnN0IG5leHRJZHggPSAoKHQuc3Bpa2VJbmRleCA/PyAwKSArIDEpICUgdC5zcGlrZVZhbHVlcy5sZW5ndGg7XG4gICAgICAgICAgICAgIHQuc3Bpa2VJbmRleCA9IG5leHRJZHg7XG4gICAgICAgICAgICAgIHQudmFsdWUgPSB0LnNwaWtlVmFsdWVzW25leHRJZHhdO1xuICAgICAgICAgICAgICBjb25zdCBpdGVtID0gdGhpcy5ub2RlSXRlbXNbaV07XG4gICAgICAgICAgICAgIGlmIChpdGVtPy50ZXh0T2JqKSB7XG4gICAgICAgICAgICAgICAgaXRlbS50ZXh0T2JqLnNldFRleHQoU3RyaW5nKHQudmFsdWUpKTtcbiAgICAgICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGl0ZW0ueCwgaXRlbS55LCA3LCAweGZmNGZkOCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICAgICAgICB0aGlzLnN5bnRoLnBsYXlTcGlrZUdsaXRjaCgpO1xuICAgICAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IHNwYXJrcyAmIGVsZWN0cmljIHB1bHNlc1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIC8vIERyYXcgc3VidGxlIGFtYmllbnQgZWxlY3RyaWNhbCBjdXJyZW50IG1vdmluZyBhbG9uZyB0aGUgbWFpbiBjb3BwZXIgYnVzXG4gICAgaWYgKHRoaXMubm9kZUl0ZW1zLmxlbmd0aCA+IDEpIHtcbiAgICAgIGNvbnN0IGZpcnN0ID0gdGhpcy5ub2RlSXRlbXNbMF07XG4gICAgICBjb25zdCBsYXN0ID0gdGhpcy5ub2RlSXRlbXNbdGhpcy5ub2RlSXRlbXMubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBwcm9nID0gKHRoaXMuZWxhcHNlZCAqIDAuNDUpICUgMTtcbiAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguTGluZWFyKGZpcnN0LnggLSAzMCwgbGFzdC54ICsgMzAsIHByb2cpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHgwMGYwZmYsIDAuNzUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHB4LCBmaXJzdC55LCAzLjUpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSAmIHJlbmRlciBhY3RpdmUgZWxlY3RyaWMgcHVsc2VzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVsc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wdWxzZXNbaV07XG4gICAgICBwLnQgKz0gZHQ7XG4gICAgICBjb25zdCB1ID0gTWF0aC5taW4oMSwgcC50IC8gcC5kdXJhdGlvbik7XG4gICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihwLngwLCBwLngxLCB1KTtcbiAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHAueTAsIHAueTEsIHUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgMC45NSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocHgsIHB5LCA4ICogKDEgLSB1ICogMC4zNSkpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgMHhmZmZmZmYsIDAuODUgKiAoMSAtIHUgKiAwLjUpKTtcbiAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyhwLngwLCBwLnkwKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVRvKHB4LCBweSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIGlmIChwLnQgPj0gcC5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLnB1bHNlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlICYgcmVuZGVyIHNwYXJrIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlICs9IGR0O1xuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBzLnZ5ICs9IDMyMCAqIGR0OyAvLyBzdWJ0bGUgZ3Jhdml0eVxuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHMuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5zaXplICogYWxwaGEgKyAwLjgpO1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFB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QUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGNBQU0sS0FBSyxLQUFLLE1BQU0sU0FBUyxXQUFXO0FBQzFDLFlBQUksTUFBTSxHQUFHLE1BQU0sU0FBUyxHQUFHO0FBQzdCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixlQUFHLGVBQWUsRUFBRTtBQUFBLFVBQ3RCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixhQUFLLE1BQU0sVUFBVSxJQUFJLEVBQUUsUUFBUSxDQUFDLE1BQU0sRUFBRSxNQUFNLE1BQU0sQ0FBQztBQUFBLE1BQzNEO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLFVBQVUsS0FBSyxFQUFFLFFBQVEsQ0FBQyxNQUFNO0FBQ3pDLGNBQUksRUFBRSxNQUFNLFNBQVMsRUFBRyxHQUFFLE1BQU0sT0FBTztBQUFBLFFBQ3pDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsWUFBVTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJ0cGwiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
