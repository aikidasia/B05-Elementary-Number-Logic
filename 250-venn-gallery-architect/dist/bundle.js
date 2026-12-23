(() => {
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
  var GalleryAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "venn_gallery_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async initAndUnlock() {
      this.mgr.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        const res = await this.mgr.load({
          bgm: "assets/audio/museum_bgm.mp3"
        });
        if (res.loaded.includes("bgm") && !this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        }
      } else if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    tone(freq, duration, type, gainPeak, delay = 0, freqEnd) {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== void 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      env.gain.setValueAtTime(1e-4, now);
      env.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      env.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(env);
      env.connect(bus);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playPickup() {
      this.tone(420, 0.09, "sine", 0.16, 0, 560);
      this.tone(630, 0.08, "triangle", 0.08, 0.02, 740);
    }
    playGateTick(valid) {
      if (valid) {
        this.tone(720, 0.05, "sine", 0.07, 0, 820);
      } else {
        this.tone(310, 0.05, "triangle", 0.07, 0, 260);
      }
    }
    playValidPlace(depth) {
      const base = 440 + depth * 65;
      this.tone(base, 0.22, "sine", 0.2);
      this.tone(base * 1.25, 0.26, "triangle", 0.14, 0.055);
      this.tone(base * 1.5, 0.34, "sine", 0.12, 0.11);
    }
    playDeeperHint() {
      this.tone(490, 0.14, "triangle", 0.15, 0, 440);
      this.tone(390, 0.18, "sine", 0.13, 0.08, 460);
    }
    playBounceInvalid() {
      this.tone(210, 0.16, "triangle", 0.22, 0, 125);
      this.tone(155, 0.2, "sine", 0.18, 0.04, 105);
    }
    playCrack() {
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus || this.mgr.isMuted()) return;
      const bufferSize = Math.floor(ctx.sampleRate * 0.12);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const decay = Math.pow(1 - i / bufferSize, 2.5);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 2600;
      filter.Q.value = 1.8;
      const gain = ctx.createGain();
      gain.gain.value = 0.36;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      noise.start();
      this.tone(1180, 0.09, "sawtooth", 0.12, 0, 620);
      this.tone(860, 0.11, "triangle", 0.1, 0.03, 420);
    }
    playGuardShift() {
      this.tone(330, 0.08, "triangle", 0.12, 0, 390);
      this.tone(495, 0.1, "sine", 0.1, 0.06, 440);
    }
    playWinBrass() {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((n, idx) => {
        const t = idx * 0.085;
        this.tone(n * 0.5, 0.55, "sawtooth", 0.075, t);
        this.tone(n, 0.65, "triangle", 0.16, t);
        this.tone(n * 2, 0.42, "sine", 0.06, t + 0.02);
      });
    }
    playLoseDim() {
      this.tone(349.23, 0.3, "triangle", 0.15, 0, 311.13);
      this.tone(293.66, 0.42, "sine", 0.16, 0.16, 233.08);
    }
  };

  // src/geometry.ts
  var CHAMBER_RULES = {
    quad: {
      id: "quad",
      name: "Quadrilateral",
      shortName: "Quadrilateral",
      ruleSummary: "4 straight sides",
      depth: 1,
      accentColor: "#6f7c8c",
      fillRgba: "rgba(218, 224, 232, 0.34)",
      borderRgba: "rgba(111, 124, 140, 0.62)"
    },
    trap: {
      id: "trap",
      name: "Trapezoid",
      shortName: "Trapezoid",
      ruleSummary: "Exactly 1 pair of parallel sides",
      depth: 2,
      accentColor: "#c47a34",
      fillRgba: "rgba(242, 206, 158, 0.38)",
      borderRgba: "rgba(196, 122, 52, 0.72)"
    },
    para: {
      id: "para",
      name: "Parallelogram",
      shortName: "Parallelogram",
      ruleSummary: "2 pairs of parallel sides",
      depth: 2,
      accentColor: "#3a7ca5",
      fillRgba: "rgba(174, 211, 232, 0.36)",
      borderRgba: "rgba(58, 124, 165, 0.72)"
    },
    rect: {
      id: "rect",
      name: "Rectangle",
      shortName: "Rectangle",
      ruleSummary: "2 parallel pairs + 4 right angles",
      depth: 3,
      accentColor: "#2b7a78",
      fillRgba: "rgba(136, 209, 202, 0.42)",
      borderRgba: "rgba(43, 122, 120, 0.78)"
    },
    rhomb: {
      id: "rhomb",
      name: "Rhombus",
      shortName: "Rhombus",
      ruleSummary: "2 parallel pairs + 4 equal sides",
      depth: 3,
      accentColor: "#8d5b97",
      fillRgba: "rgba(205, 174, 214, 0.42)",
      borderRgba: "rgba(141, 91, 151, 0.78)"
    },
    square: {
      id: "square",
      name: "Square",
      shortName: "Square",
      ruleSummary: "4 right angles AND 4 equal sides",
      depth: 4,
      accentColor: "#b88a3b",
      fillRgba: "rgba(242, 215, 138, 0.56)",
      borderRgba: "rgba(184, 138, 59, 0.92)"
    }
  };
  function evaluatePlacement(spec, chamberId) {
    const a = spec.attributes;
    const gates = [
      {
        key: "sides",
        label: "Sides",
        valueText: `${a.sides} sides`,
        state: a.sides === 4 ? "pass" : "fail"
      },
      {
        key: "parallel",
        label: "Parallel Pairs",
        valueText: `${a.parallelPairs} ${a.parallelPairs === 1 ? "pair" : "pairs"}`,
        state: "neutral"
      },
      {
        key: "rightAngles",
        label: "Right Angles",
        valueText: a.rightAngles ? "4 \xD7 90\xB0" : "Not all 90\xB0",
        state: "neutral"
      },
      {
        key: "congruent",
        label: "Equal Sides",
        valueText: a.congruentSides ? "4 equal" : "Unequal",
        state: "neutral"
      }
    ];
    if (!chamberId) {
      return {
        valid: true,
        isDeepest: false,
        failingReasons: [],
        deepestHint: "",
        gates
      };
    }
    const failingReasons = [];
    if (a.sides !== 4) {
      failingReasons.push("Needs 4 straight sides");
      gates[0].state = "fail";
    }
    if (chamberId === "trap") {
      if (a.parallelPairs === 1) {
        gates[1].state = "pass";
      } else {
        gates[1].state = "fail";
        failingReasons.push(
          a.parallelPairs === 2 ? "Has 2 parallel pairs (Trapezoid needs exactly 1)" : "Needs 1 pair of parallel sides"
        );
      }
    } else if (chamberId === "para" || chamberId === "rect" || chamberId === "rhomb" || chamberId === "square") {
      if (a.parallelPairs === 2) {
        gates[1].state = "pass";
      } else {
        gates[1].state = "fail";
        failingReasons.push("Needs 2 pairs of parallel sides");
      }
    }
    if (chamberId === "rect" || chamberId === "square") {
      if (a.rightAngles) {
        gates[2].state = "pass";
      } else {
        gates[2].state = "fail";
        failingReasons.push("Needs 4 right angles (90\xB0)");
      }
    }
    if (chamberId === "rhomb" || chamberId === "square") {
      if (a.congruentSides) {
        gates[3].state = "pass";
      } else {
        gates[3].state = "fail";
        failingReasons.push("Needs 4 congruent (equal) sides");
      }
    }
    const valid = failingReasons.length === 0;
    const isDeepest = valid && chamberId === spec.deepestChamber;
    const deepestName = CHAMBER_RULES[spec.deepestChamber].name;
    const deepestHint = valid && !isDeepest ? `Valid here, but can go deeper! Try ${deepestName}.` : "";
    return {
      valid,
      isDeepest,
      failingReasons,
      deepestHint,
      gates
    };
  }
  function rotateVertices(verts, deg) {
    if (!deg) return verts.map((v) => ({ x: v.x, y: v.y }));
    const rad = deg * Math.PI / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return verts.map((v) => ({
      x: v.x * c - v.y * s,
      y: v.x * s + v.y * c
    }));
  }
  function makeSquare(id, rotationDeg = 0, opts) {
    const s = 0.72;
    return {
      id,
      name: opts?.name ?? (rotationDeg % 90 !== 0 ? "Tilted Square" : "Square"),
      vertices: [
        { x: -s, y: -s },
        { x: s, y: -s },
        { x: s, y: s },
        { x: -s, y: s }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 2,
        rightAngles: true,
        congruentSides: true
      },
      deepestChamber: "square",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#e6b85c",
      strokeColor: "#7a5817",
      rightAngleIndices: [0, 1, 2, 3],
      parallelEdgePairs: [
        [0, 2],
        [1, 3]
      ],
      congruentEdgeGroups: [[0, 1, 2, 3]]
    };
  }
  function makeRectangle(id, rotationDeg = 0, opts) {
    const w = 0.96;
    const h = 0.54;
    return {
      id,
      name: opts?.name ?? "Rectangle",
      vertices: [
        { x: -w, y: -h },
        { x: w, y: -h },
        { x: w, y: h },
        { x: -w, y: h }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 2,
        rightAngles: true,
        congruentSides: false
      },
      deepestChamber: "rect",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#55aba5",
      strokeColor: "#1d5451",
      rightAngleIndices: [0, 1, 2, 3],
      parallelEdgePairs: [
        [0, 2],
        [1, 3]
      ],
      congruentEdgeGroups: [
        [0, 2],
        [1, 3]
      ]
    };
  }
  function makeRhombus(id, rotationDeg = 0, opts) {
    const rx = 0.98;
    const ry = 0.56;
    return {
      id,
      name: opts?.name ?? "Rhombus",
      vertices: [
        { x: 0, y: -ry },
        { x: rx, y: 0 },
        { x: 0, y: ry },
        { x: -rx, y: 0 }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 2,
        rightAngles: false,
        congruentSides: true
      },
      deepestChamber: "rhomb",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#a676b2",
      strokeColor: "#54335c",
      rightAngleIndices: [],
      parallelEdgePairs: [
        [0, 2],
        [1, 3]
      ],
      congruentEdgeGroups: [[0, 1, 2, 3]]
    };
  }
  function makeParallelogram(id, rotationDeg = 0, opts) {
    return {
      id,
      name: opts?.name ?? "Parallelogram",
      vertices: [
        { x: -0.62, y: -0.48 },
        { x: 0.94, y: -0.48 },
        { x: 0.62, y: 0.48 },
        { x: -0.94, y: 0.48 }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 2,
        rightAngles: false,
        congruentSides: false
      },
      deepestChamber: "para",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#629ec4",
      strokeColor: "#254e6b",
      rightAngleIndices: [],
      parallelEdgePairs: [
        [0, 2],
        [1, 3]
      ],
      congruentEdgeGroups: [
        [0, 2],
        [1, 3]
      ]
    };
  }
  function makeIsoscelesTrapezoid(id, rotationDeg = 0, opts) {
    return {
      id,
      name: opts?.name ?? "Isosceles Trapezoid",
      vertices: [
        { x: -0.52, y: -0.52 },
        { x: 0.52, y: -0.52 },
        { x: 0.94, y: 0.52 },
        { x: -0.94, y: 0.52 }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 1,
        rightAngles: false,
        congruentSides: false
      },
      deepestChamber: "trap",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#df9a57",
      strokeColor: "#7a4919",
      rightAngleIndices: [],
      parallelEdgePairs: [[0, 2]],
      congruentEdgeGroups: [[1, 3]]
    };
  }
  function makeRightTrapezoid(id, rotationDeg = 0, opts) {
    return {
      id,
      name: opts?.name ?? "Right Trapezoid",
      vertices: [
        { x: -0.82, y: -0.52 },
        { x: 0.34, y: -0.52 },
        { x: 0.88, y: 0.52 },
        { x: -0.82, y: 0.52 }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 1,
        rightAngles: false,
        congruentSides: false
      },
      deepestChamber: "trap",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#d98850",
      strokeColor: "#733e1b",
      rightAngleIndices: [0, 3],
      parallelEdgePairs: [[0, 2]],
      congruentEdgeGroups: []
    };
  }
  function makeKite(id, rotationDeg = 0, opts) {
    return {
      id,
      name: opts?.name ?? "Kite",
      vertices: [
        { x: 0, y: -0.88 },
        { x: 0.62, y: -0.22 },
        { x: 0, y: 0.94 },
        { x: -0.62, y: -0.22 }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 0,
        rightAngles: false,
        congruentSides: false
      },
      deepestChamber: "quad",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#8e9bab",
      strokeColor: "#3f4954",
      rightAngleIndices: [],
      parallelEdgePairs: [],
      congruentEdgeGroups: [
        [0, 3],
        [1, 2]
      ]
    };
  }
  function makeGeneralQuad(id, rotationDeg = 0, opts) {
    return {
      id,
      name: opts?.name ?? "Irregular Quad",
      vertices: [
        { x: -0.78, y: -0.54 },
        { x: 0.42, y: -0.72 },
        { x: 0.92, y: 0.36 },
        { x: -0.48, y: 0.72 }
      ],
      rotationDeg,
      attributes: {
        sides: 4,
        parallelPairs: 0,
        rightAngles: false,
        congruentSides: false
      },
      deepestChamber: "quad",
      delicate: opts?.delicate,
      fillColor: opts?.fillColor ?? "#9ca6b0",
      strokeColor: "#454f59",
      rightAngleIndices: [],
      parallelEdgePairs: [],
      congruentEdgeGroups: []
    };
  }

  // src/layout.ts
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function computeLayout(width, height, shapeCount) {
    const isPortrait = width < height * 1.02;
    const compact = height < 460 || width < 860;
    const topSafe = compact ? 48 : 60;
    const sideMargin = compact ? 10 : 18;
    const bottomMargin = compact ? 10 : 16;
    const gateH = compact ? 32 : 40;
    const gateBar = {
      x: sideMargin,
      y: topSafe + 4,
      w: width - sideMargin * 2,
      h: gateH
    };
    const bodyTop = gateBar.y + gateBar.h + (compact ? 8 : 12);
    const bodyH = Math.max(180, height - bodyTop - bottomMargin);
    const bodyW = Math.max(260, width - sideMargin * 2);
    let dock;
    let venn;
    if (!isPortrait) {
      const dockW = clamp(bodyW * 0.24, 152, 260);
      const gap = compact ? 10 : 16;
      dock = { x: sideMargin, y: bodyTop, w: dockW, h: bodyH };
      venn = {
        x: dock.x + dock.w + gap,
        y: bodyTop,
        w: bodyW - dockW - gap,
        h: bodyH
      };
    } else {
      const dockH = clamp(bodyH * 0.28, 130, 210);
      const gap = 12;
      venn = { x: sideMargin, y: bodyTop, w: bodyW, h: bodyH - dockH - gap };
      dock = { x: sideMargin, y: venn.y + venn.h + gap, w: bodyW, h: dockH };
    }
    const quadRadius = Math.min(venn.w, venn.h) * 0.065;
    const quad = {
      x: venn.x,
      y: venn.y,
      w: venn.w,
      h: venn.h,
      radius: quadRadius
    };
    const trap = {
      x: venn.x + venn.w * 0.035,
      y: venn.y + venn.h * 0.14,
      w: venn.w * 0.24,
      h: venn.h * 0.56,
      radius: Math.min(venn.w * 0.12, venn.h * 0.16)
    };
    const para = {
      x: venn.x + venn.w * 0.305,
      y: venn.y + venn.h * 0.1,
      w: venn.w * 0.66,
      h: venn.h * 0.83,
      radius: Math.min(venn.w * 0.08, venn.h * 0.12)
    };
    const ellipseCy = para.y + para.h * 0.52;
    const ellipseRx = para.w * 0.32;
    const ellipseRy = para.h * 0.355;
    const rect = {
      cx: para.x + para.w * 0.36,
      cy: ellipseCy,
      rx: ellipseRx,
      ry: ellipseRy
    };
    const rhomb = {
      cx: para.x + para.w * 0.64,
      cy: ellipseCy,
      rx: ellipseRx,
      ry: ellipseRy
    };
    const squareCenter = {
      x: (rect.cx + rhomb.cx) * 0.5,
      y: ellipseCy
    };
    const count = Math.max(1, shapeCount);
    const pedestals = [];
    let cols;
    let rows;
    if (!isPortrait) {
      cols = count > 4 || dock.h < 340 ? 2 : 1;
      rows = Math.ceil(count / cols);
    } else {
      rows = count > 5 ? 2 : 1;
      cols = Math.ceil(count / rows);
    }
    const headerPad = compact ? 24 : 30;
    const padX = compact ? 8 : 12;
    const padY = compact ? 6 : 10;
    const usableW = Math.max(60, dock.w - padX * 2);
    const usableH = Math.max(60, dock.h - headerPad - padY);
    const cellW = usableW / cols;
    const cellH = usableH / rows;
    for (let i = 0; i < count; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const itemsInRow = r === rows - 1 ? count - r * cols : cols;
      const rowOffsetX = (cols - itemsInRow) * cellW / 2;
      pedestals.push({
        x: dock.x + padX + rowOffsetX + (c + 0.5) * cellW,
        y: dock.y + headerPad + (r + 0.5) * cellH
      });
    }
    const pedW = clamp(cellW - 10, 48, 108);
    const pedH = clamp(cellH - 10, 46, 94);
    const shapeRadius = clamp(Math.min(pedW, pedH) * 0.36, 17, 34);
    return {
      width,
      height,
      isPortrait,
      compact,
      gateBar,
      dock,
      venn,
      quad,
      trap,
      para,
      rect,
      rhomb,
      squareCenter,
      shapeRadius,
      pedestals,
      pedestalSize: { w: pedW, h: pedH }
    };
  }
  function pointInRoundedRect(x, y, r) {
    if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) return false;
    const rad = Math.min(r.radius, r.w * 0.5, r.h * 0.5);
    const ix = clamp(x, r.x + rad, r.x + r.w - rad);
    const iy = clamp(y, r.y + rad, r.y + r.h - rad);
    const dx = x - ix;
    const dy = y - iy;
    return dx * dx + dy * dy <= rad * rad + 0.5;
  }
  function pointInEllipse(x, y, e) {
    const dx = (x - e.cx) / e.rx;
    const dy = (y - e.cy) / e.ry;
    return dx * dx + dy * dy <= 1;
  }
  function hitTestChamber(x, y, layout) {
    const inRect = pointInEllipse(x, y, layout.rect);
    const inRhomb = pointInEllipse(x, y, layout.rhomb);
    if (inRect && inRhomb) return "square";
    if (inRect) return "rect";
    if (inRhomb) return "rhomb";
    if (pointInRoundedRect(x, y, layout.para)) return "para";
    if (pointInRoundedRect(x, y, layout.trap)) return "trap";
    if (pointInRoundedRect(x, y, layout.quad)) return "quad";
    return null;
  }
  function getChamberSlotPosition(chamberId, slotIndex, layout) {
    const offset = slotIndex === 0 ? 0 : (slotIndex % 2 === 1 ? 1 : -1) * layout.shapeRadius * 1.35;
    switch (chamberId) {
      case "square":
        return {
          x: layout.squareCenter.x,
          y: layout.squareCenter.y + layout.rect.ry * 0.08 + offset * 0.45
        };
      case "rect":
        return {
          x: layout.rect.cx - layout.rect.rx * 0.44,
          y: layout.rect.cy + layout.rect.ry * 0.08 + offset * 0.6
        };
      case "rhomb":
        return {
          x: layout.rhomb.cx + layout.rhomb.rx * 0.44,
          y: layout.rhomb.cy + layout.rhomb.ry * 0.08 + offset * 0.6
        };
      case "para":
        return {
          x: layout.para.x + layout.para.w * 0.14 + slotIndex * layout.shapeRadius * 2.1,
          y: layout.para.y + layout.para.h * 0.88
        };
      case "trap":
        return {
          x: layout.trap.x + layout.trap.w * 0.5,
          y: layout.trap.y + layout.trap.h * 0.58 + offset * 0.65
        };
      case "quad":
        return {
          x: layout.quad.x + layout.quad.w * 0.145 + slotIndex * layout.shapeRadius * 2.2,
          y: layout.quad.y + layout.quad.h * 0.84
        };
    }
  }
  function getChamberBadgeCenter(chamberId, layout) {
    return getChamberSlotPosition(chamberId, 0, layout);
  }

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "Wing of Foundations",
      subtitle: "Nested Galleries",
      maxMoves: 7,
      guardCount: 0,
      guardPool: [],
      hint: "Place each sculpture in its deepest valid Venn chamber.",
      shapes: [
        makeSquare("l1-sq", 0),
        makeRectangle("l1-rect", 0),
        makeParallelogram("l1-para", 0),
        makeGeneralQuad("l1-quad", 0)
      ]
    },
    {
      id: 2,
      title: "The Parallel Divide",
      subtitle: "Trapezoid vs. Parallelogram",
      maxMoves: 8,
      guardCount: 0,
      guardPool: [],
      hint: "Trapezoids have exactly 1 parallel pair; Parallelograms have 2.",
      shapes: [
        makeIsoscelesTrapezoid("l2-trap", 0),
        makeRhombus("l2-rhomb", 0),
        makeRectangle("l2-rect", 90, { name: "Tall Rectangle" }),
        makeSquare("l2-sq", 0),
        makeKite("l2-kite", 0)
      ]
    },
    {
      id: 3,
      title: "Rotated Perspectives",
      subtitle: "Delicate Artifacts",
      maxMoves: 9,
      guardCount: 0,
      guardPool: [],
      hint: "Orientation never changes a shape! Delicate pieces crack after 2 wrong drops.",
      shapes: [
        makeSquare("l3-sq45", 45, {
          delicate: true,
          name: "Diamond-Tilted Square"
        }),
        makeRightTrapezoid("l3-rtrap", 0),
        makeRhombus("l3-rhomb30", 28, { name: "Tilted Rhombus" }),
        makeRectangle("l3-rect25", -22, { name: "Angled Rectangle" }),
        makeParallelogram("l3-para15", 18)
      ]
    },
    {
      id: 4,
      title: "Night Patrol",
      subtitle: "Shifting Gallery Guards",
      maxMoves: 9,
      guardCount: 1,
      guardPool: ["square", "rect", "rhomb", "trap", "para"],
      hint: "A guard locks 1 chamber each turn. Place other pieces or Shift Patrol.",
      shapes: [
        makeSquare("l4-sq", 45),
        makeRhombus("l4-rhomb", 0, { delicate: true }),
        makeIsoscelesTrapezoid("l4-trap", 180, { name: "Inverted Trapezoid" }),
        makeRectangle("l4-rect", 0),
        makeParallelogram("l4-para", -15)
      ]
    },
    {
      id: 5,
      title: "Fragile Symmetry",
      subtitle: "Precision Curation",
      maxMoves: 11,
      guardCount: 1,
      guardPool: ["square", "rect", "rhomb", "trap", "para", "quad"],
      hint: "Inspect all 4 attribute gates before dropping fragile sculptures.",
      shapes: [
        makeSquare("l5-sq", 45, { delicate: true }),
        makeRhombus("l5-rhomb", 18, { delicate: true }),
        makeRightTrapezoid("l5-rtrap", 90, { name: "Upright Trapezoid" }),
        makeKite("l5-kite", 35),
        makeRectangle("l5-rect", 90),
        makeParallelogram("l5-para", 20)
      ]
    },
    {
      id: 6,
      title: "Grand Curatorial Finale",
      subtitle: "All Six Chambers",
      maxMoves: 13,
      guardCount: 2,
      guardPool: ["square", "rect", "rhomb", "trap", "para", "quad"],
      hint: "Two guards patrol the grand wing. Route carefully before the lights dim!",
      shapes: [
        makeSquare("l6-sq", 45, { delicate: true }),
        makeRectangle("l6-rect", -18),
        makeRhombus("l6-rhomb", 32, { delicate: true }),
        makeParallelogram("l6-para", 12),
        makeIsoscelesTrapezoid("l6-trap", -25),
        makeKite("l6-kite", -40),
        makeGeneralQuad("l6-quad", 15)
      ]
    }
  ];

  // src/renderer.ts
  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  function renderGallery(ctx, state) {
    const { layout, time } = state;
    const { width, height } = layout;
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#f7f3ec");
    bgGrad.addColorStop(0.5, "#f2ece1");
    bgGrad.addColorStop(1, "#eae2d4");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.strokeStyle = "rgba(165, 146, 114, 0.13)";
    ctx.lineWidth = 1;
    const tileStep = layout.compact ? 42 : 56;
    ctx.beginPath();
    for (let gx = tileStep; gx < width; gx += tileStep) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
    }
    for (let gy = tileStep; gy < height; gy += tileStep) {
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
    }
    ctx.stroke();
    ctx.restore();
    drawPedestalDock(ctx, state);
    drawVennChambers(ctx, state);
    const placed = state.sculptures.filter((s) => s.placedChamber !== null);
    const resting = state.sculptures.filter(
      (s) => s.placedChamber === null && s !== state.activeSculpture
    );
    for (const s of placed) {
      drawSculpture(ctx, s, layout.shapeRadius * 0.9, false, time);
    }
    for (const s of resting) {
      drawSculpture(ctx, s, layout.shapeRadius, false, time);
    }
    drawLightingOverlay(ctx, state);
    if (state.activeSculpture) {
      drawSculpture(ctx, state.activeSculpture, layout.shapeRadius * 1.08, true, time);
    }
    drawParticles(ctx, state.particles);
    drawConfetti(ctx, state.confetti);
    drawAttributeGateStrip(ctx, state);
    if (state.banner) {
      drawFeedbackBanner(ctx, state.banner, layout);
    }
  }
  function drawPedestalDock(ctx, state) {
    const { layout, sculptures, activeSculpture } = state;
    const { dock } = layout;
    ctx.save();
    drawRoundedRectPath(ctx, dock.x, dock.y, dock.w, dock.h, 16);
    ctx.fillStyle = "rgba(253, 250, 245, 0.86)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(184, 138, 59, 0.34)";
    ctx.stroke();
    ctx.fillStyle = "#5c5344";
    ctx.font = `700 ${layout.compact ? 12 : 13}px SpectralMuseum, Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      "SCULPTURE PEDESTALS",
      dock.x + dock.w * 0.5,
      dock.y + (layout.compact ? 14 : 18)
    );
    const { w: pw, h: ph } = layout.pedestalSize;
    sculptures.forEach((sc, idx) => {
      const pos = layout.pedestals[idx];
      if (!pos) return;
      const isSelected = sc === activeSculpture;
      const isPlaced = sc.placedChamber !== null;
      const px = pos.x - pw * 0.5;
      const py = pos.y - ph * 0.5;
      ctx.save();
      drawRoundedRectPath(ctx, px + 2, py + 4, pw, ph, 12);
      ctx.fillStyle = "rgba(30, 26, 20, 0.08)";
      ctx.fill();
      const pedGrad = ctx.createLinearGradient(px, py, px, py + ph);
      if (isPlaced) {
        pedGrad.addColorStop(0, "#efeae0");
        pedGrad.addColorStop(1, "#e6dfd3");
      } else if (isSelected) {
        pedGrad.addColorStop(0, "#fffdf7");
        pedGrad.addColorStop(1, "#f7eccf");
      } else {
        pedGrad.addColorStop(0, "#ffffff");
        pedGrad.addColorStop(1, "#f2ece1");
      }
      drawRoundedRectPath(ctx, px, py, pw, ph, 12);
      ctx.fillStyle = pedGrad;
      ctx.fill();
      ctx.lineWidth = isSelected ? 2 : 1.25;
      ctx.strokeStyle = isSelected ? "#b88a3b" : sc.spec.delicate && !isPlaced ? "rgba(200, 75, 49, 0.5)" : "rgba(165, 148, 120, 0.42)";
      ctx.stroke();
      drawRoundedRectPath(ctx, px + 4, py + 4, pw - 8, ph - 8, 8);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(184, 138, 59, 0.22)";
      ctx.stroke();
      if (sc.spec.delicate && !isPlaced) {
        ctx.fillStyle = sc.cracks > 0 ? "#c84b31" : "#b86b35";
        ctx.font = `400 ${layout.compact ? 9 : 10}px VarelaGallery, sans-serif`;
        ctx.textAlign = "right";
        ctx.textBaseline = "top";
        ctx.fillText(
          sc.cracks > 0 ? "CRACKED!" : "FRAGILE",
          px + pw - 6,
          py + 5
        );
      }
      if (isPlaced) {
        ctx.fillStyle = "rgba(43, 122, 120, 0.55)";
        ctx.font = `700 ${layout.compact ? 14 : 16}px VarelaGallery, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2713", pos.x, pos.y);
      }
      ctx.restore();
    });
    ctx.restore();
  }
  function drawVennChambers(ctx, state) {
    const { layout, hoveredChamber, lockedChambers, activeSculpture, time } = state;
    const compact = layout.compact;
    const evalForHover = activeSculpture && hoveredChamber ? evaluatePlacement(activeSculpture.spec, hoveredChamber) : null;
    const isLocked = (id) => lockedChambers.includes(id);
    const chamberStyle = (id) => {
      const rule = CHAMBER_RULES[id];
      const hovered = hoveredChamber === id && activeSculpture !== null;
      const locked = isLocked(id);
      let fill = rule.fillRgba;
      let stroke = rule.borderRgba;
      let lineWidth = 2;
      if (locked) {
        fill = "rgba(145, 58, 52, 0.14)";
        stroke = "rgba(176, 56, 46, 0.82)";
        lineWidth = 2.4;
      } else if (hovered && evalForHover) {
        lineWidth = 3.2;
        if (evalForHover.isDeepest) {
          stroke = "#1e7a68";
          fill = "rgba(72, 184, 166, 0.28)";
        } else if (evalForHover.valid) {
          stroke = "#c78a22";
          fill = "rgba(235, 194, 96, 0.30)";
        } else {
          stroke = "#c84b31";
          fill = "rgba(218, 92, 70, 0.24)";
        }
      }
      return { fill, stroke, lineWidth, locked, hovered };
    };
    {
      const st = chamberStyle("quad");
      drawRoundedRectPath(
        ctx,
        layout.quad.x,
        layout.quad.y,
        layout.quad.w,
        layout.quad.h,
        layout.quad.radius
      );
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.lineWidth = st.lineWidth;
      ctx.strokeStyle = st.stroke;
      ctx.stroke();
      ctx.fillStyle = "#3c4552";
      ctx.font = `700 ${compact ? 13 : 16}px SpectralMuseum, Georgia, serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("QUADRILATERAL", layout.quad.x + 16, layout.quad.y + 10);
      ctx.fillStyle = "#626d7d";
      ctx.font = `400 ${compact ? 10 : 12}px VarelaGallery, sans-serif`;
      ctx.fillText(
        "4 straight sides",
        layout.quad.x + 16,
        layout.quad.y + (compact ? 25 : 29)
      );
    }
    {
      const st = chamberStyle("trap");
      drawRoundedRectPath(
        ctx,
        layout.trap.x,
        layout.trap.y,
        layout.trap.w,
        layout.trap.h,
        layout.trap.radius
      );
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.lineWidth = st.lineWidth;
      ctx.strokeStyle = st.stroke;
      ctx.stroke();
      ctx.fillStyle = "#7d4916";
      ctx.font = `700 ${compact ? 12 : 15}px SpectralMuseum, Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(
        "TRAPEZOID",
        layout.trap.x + layout.trap.w * 0.5,
        layout.trap.y + 10
      );
      ctx.fillStyle = "#8f5e2c";
      ctx.font = `400 ${compact ? 10 : 11}px VarelaGallery, sans-serif`;
      ctx.fillText(
        "1 parallel pair",
        layout.trap.x + layout.trap.w * 0.5,
        layout.trap.y + (compact ? 25 : 29)
      );
    }
    {
      const st = chamberStyle("para");
      drawRoundedRectPath(
        ctx,
        layout.para.x,
        layout.para.y,
        layout.para.w,
        layout.para.h,
        layout.para.radius
      );
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.lineWidth = st.lineWidth;
      ctx.strokeStyle = st.stroke;
      ctx.stroke();
      ctx.fillStyle = "#1f5273";
      ctx.font = `700 ${compact ? 12 : 15}px SpectralMuseum, Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(
        "PARALLELOGRAM",
        layout.para.x + layout.para.w * 0.5,
        layout.para.y + 9
      );
      ctx.fillStyle = "#386a8a";
      ctx.font = `400 ${compact ? 10 : 11}px VarelaGallery, sans-serif`;
      ctx.fillText(
        "2 pairs of parallel sides",
        layout.para.x + layout.para.w * 0.5,
        layout.para.y + (compact ? 23 : 27)
      );
    }
    {
      const st = chamberStyle("rect");
      ctx.beginPath();
      ctx.ellipse(
        layout.rect.cx,
        layout.rect.cy,
        layout.rect.rx,
        layout.rect.ry,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.lineWidth = st.lineWidth;
      ctx.strokeStyle = st.stroke;
      ctx.stroke();
    }
    {
      const st = chamberStyle("rhomb");
      ctx.beginPath();
      ctx.ellipse(
        layout.rhomb.cx,
        layout.rhomb.cy,
        layout.rhomb.rx,
        layout.rhomb.ry,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.lineWidth = st.lineWidth;
      ctx.strokeStyle = st.stroke;
      ctx.stroke();
    }
    {
      const st = chamberStyle("square");
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(
        layout.rect.cx,
        layout.rect.cy,
        layout.rect.rx,
        layout.rect.ry,
        0,
        0,
        Math.PI * 2
      );
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(
        layout.rhomb.cx,
        layout.rhomb.cy,
        layout.rhomb.rx,
        layout.rhomb.ry,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = st.fill;
      ctx.fill();
      ctx.lineWidth = st.lineWidth + 0.6;
      ctx.strokeStyle = st.stroke;
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const rectLabelX = layout.rect.cx - layout.rect.rx * 0.44;
    const ellipseLabelY = layout.rect.cy - layout.rect.ry * 0.72;
    ctx.fillStyle = "#185452";
    ctx.font = `700 ${compact ? 11 : 14}px SpectralMuseum, Georgia, serif`;
    ctx.fillText("RECTANGLE", rectLabelX, ellipseLabelY);
    ctx.fillStyle = "#256c69";
    ctx.font = `400 ${compact ? 9 : 11}px VarelaGallery, sans-serif`;
    ctx.fillText("4 right angles", rectLabelX, ellipseLabelY + (compact ? 14 : 18));
    const rhombLabelX = layout.rhomb.cx + layout.rhomb.rx * 0.44;
    ctx.fillStyle = "#5c3463";
    ctx.font = `700 ${compact ? 11 : 14}px SpectralMuseum, Georgia, serif`;
    ctx.fillText("RHOMBUS", rhombLabelX, ellipseLabelY);
    ctx.fillStyle = "#73447a";
    ctx.font = `400 ${compact ? 9 : 11}px VarelaGallery, sans-serif`;
    ctx.fillText("4 equal sides", rhombLabelX, ellipseLabelY + (compact ? 14 : 18));
    const sqLabelY = layout.squareCenter.y - layout.rect.ry * 0.62;
    ctx.fillStyle = "#755312";
    ctx.font = `700 ${compact ? 12 : 15}px SpectralMuseum, Georgia, serif`;
    ctx.fillText("SQUARE", layout.squareCenter.x, sqLabelY);
    ctx.fillStyle = "#8c671e";
    ctx.font = `400 ${compact ? 9 : 10}px VarelaGallery, sans-serif`;
    ctx.fillText("90\xB0 & equal", layout.squareCenter.x, sqLabelY + (compact ? 14 : 18));
    ctx.restore();
    for (const lockedId of lockedChambers) {
      const pos = getChamberBadgeCenter(lockedId, layout);
      const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
      ctx.save();
      const badgeR = compact ? 18 : 23;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, badgeR + 4 + pulse * 3, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(196, 62, 50, ${0.35 + pulse * 0.25})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, badgeR, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(182, 52, 42, 0.92)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#f2d48f";
      ctx.stroke();
      ctx.fillStyle = "#fff9ee";
      ctx.font = `700 ${compact ? 10 : 11}px VarelaGallery, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("GUARD", pos.x, pos.y - 4);
      ctx.font = `400 ${compact ? 8 : 9}px VarelaGallery, sans-serif`;
      ctx.fillStyle = "#f8dfad";
      ctx.fillText("LOCKED", pos.x, pos.y + 7);
      ctx.restore();
    }
  }
  function drawSculpture(ctx, entity, radius, isLifted, time) {
    const { spec } = entity;
    const shakeX = entity.shakeTimer > 0 ? Math.sin(entity.shakeTimer * 52) * 7 * (entity.shakeTimer / 0.35) : 0;
    const cx = entity.x + shakeX;
    const cy = entity.y - entity.lift * 10;
    const verts = rotateVertices(spec.vertices, spec.rotationDeg).map((v) => ({
      x: cx + v.x * radius * entity.scale,
      y: cy + v.y * radius * entity.scale
    }));
    ctx.save();
    if (entity.glowTimer > 0) {
      const g = entity.glowTimer / 0.9;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * (1.2 + (1 - g) * 0.5), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(218, 168, 62, ${g * 0.75})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.save();
    ctx.beginPath();
    verts.forEach((v, i) => {
      const sx = v.x + (isLifted ? 6 : 2);
      const sy = v.y + (isLifted ? 14 : 4);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.fillStyle = isLifted ? "rgba(22, 26, 33, 0.24)" : "rgba(22, 26, 33, 0.14)";
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    verts.forEach((v, i) => {
      if (i === 0) ctx.moveTo(v.x, v.y);
      else ctx.lineTo(v.x, v.y);
    });
    ctx.closePath();
    const grad = ctx.createLinearGradient(
      cx - radius,
      cy - radius,
      cx + radius,
      cy + radius
    );
    grad.addColorStop(0, lightenHex(spec.fillColor, 0.18));
    grad.addColorStop(1, spec.fillColor);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = isLifted ? 2.8 : 2;
    ctx.strokeStyle = isLifted ? "#1f242c" : spec.strokeColor;
    ctx.lineJoin = "round";
    ctx.stroke();
    if (spec.delicate) {
      ctx.save();
      ctx.strokeStyle = entity.cracks > 0 ? "rgba(200, 48, 36, 0.9)" : `rgba(255, 250, 240, ${0.55 + 0.25 * Math.sin(time * 3)})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (entity.cracks >= 1) {
        ctx.beginPath();
        ctx.moveTo(cx - radius * 0.45, cy - radius * 0.28);
        ctx.lineTo(cx - radius * 0.08, cy + radius * 0.05);
        ctx.lineTo(cx + radius * 0.36, cy - radius * 0.12);
        ctx.moveTo(cx - radius * 0.08, cy + radius * 0.05);
        ctx.lineTo(cx + radius * 0.12, cy + radius * 0.4);
        ctx.strokeStyle = "#3b1510";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawGeometryMarkings(ctx, spec, verts, isLifted ? 1 : 0.82);
    ctx.restore();
  }
  function drawGeometryMarkings(ctx, spec, verts, alpha) {
    const n = verts.length;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const vi of spec.rightAngleIndices) {
      const prev = verts[(vi - 1 + n) % n];
      const curr = verts[vi];
      const next = verts[(vi + 1) % n];
      const u1 = unitVec(prev.x - curr.x, prev.y - curr.y);
      const u2 = unitVec(next.x - curr.x, next.y - curr.y);
      const sz = 6.5;
      const p1 = { x: curr.x + u1.x * sz, y: curr.y + u1.y * sz };
      const p2 = { x: p1.x + u2.x * sz, y: p1.y + u2.y * sz };
      const p3 = { x: curr.x + u2.x * sz, y: curr.y + u2.y * sz };
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    spec.congruentEdgeGroups.forEach((group, groupIdx) => {
      const tickCount = groupIdx === 0 ? 1 : 2;
      for (const edgeIdx of group) {
        const a = verts[edgeIdx];
        const b = verts[(edgeIdx + 1) % n];
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        const dir = unitVec(b.x - a.x, b.y - a.y);
        const norm = { x: -dir.y, y: dir.x };
        const tickLen = 4.2;
        const spacing = 3.2;
        ctx.strokeStyle = "rgba(28, 32, 38, 0.85)";
        ctx.lineWidth = 1.5;
        for (let t = 0; t < tickCount; t++) {
          const off = (t - (tickCount - 1) * 0.5) * spacing;
          const px = mx + dir.x * off;
          const py = my + dir.y * off;
          ctx.beginPath();
          ctx.moveTo(px - norm.x * tickLen, py - norm.y * tickLen);
          ctx.lineTo(px + norm.x * tickLen, py + norm.y * tickLen);
          ctx.stroke();
        }
      }
    });
    spec.parallelEdgePairs.forEach((pair, pairIdx) => {
      const arrowCount = pairIdx === 0 ? 1 : 2;
      pair.forEach((edgeIdx, sideInPair) => {
        const a = verts[edgeIdx];
        const b = verts[(edgeIdx + 1) % n];
        const pStart = sideInPair === 0 ? a : b;
        const pEnd = sideInPair === 0 ? b : a;
        const dir = unitVec(pEnd.x - pStart.x, pEnd.y - pStart.y);
        const norm = { x: -dir.y, y: dir.x };
        const tPos = 0.31;
        const bx = pStart.x + (pEnd.x - pStart.x) * tPos;
        const by = pStart.y + (pEnd.y - pStart.y) * tPos;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
        ctx.lineWidth = 1.5;
        for (let k = 0; k < arrowCount; k++) {
          const shift = (k - (arrowCount - 1) * 0.5) * 4.2;
          const cx = bx + dir.x * shift;
          const cy = by + dir.y * shift;
          const wing = 3.8;
          ctx.beginPath();
          ctx.moveTo(cx - dir.x * wing + norm.x * wing, cy - dir.y * wing + norm.y * wing);
          ctx.lineTo(cx + dir.x * 1.5, cy + dir.y * 1.5);
          ctx.lineTo(cx - dir.x * wing - norm.x * wing, cy - dir.y * wing - norm.y * wing);
          ctx.stroke();
        }
      });
    });
    ctx.restore();
  }
  function drawLightingOverlay(ctx, state) {
    const { layout, lightRatio, pointer, activeSculpture, winSpotlight } = state;
    if (winSpotlight > 0.01) {
      ctx.save();
      const cx = layout.venn.x + layout.venn.w * 0.5;
      const cy = layout.venn.y + layout.venn.h * 0.5;
      const rad = Math.max(layout.venn.w, layout.venn.h) * 0.72;
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rad);
      g.addColorStop(0, `rgba(255, 224, 130, ${0.38 * winSpotlight})`);
      g.addColorStop(0.65, `rgba(240, 196, 85, ${0.14 * winSpotlight})`);
      g.addColorStop(1, "rgba(240, 196, 85, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, layout.width, layout.height);
      ctx.restore();
      return;
    }
    const darkness = Math.max(0, (1 - lightRatio) * 0.56);
    if (darkness <= 0.02) return;
    ctx.save();
    const focusX = activeSculpture ? activeSculpture.x : pointer.x || layout.width * 0.55;
    const focusY = activeSculpture ? activeSculpture.y : pointer.y || layout.height * 0.52;
    const spotR = Math.max(layout.width, layout.height) * 0.36;
    const grad = ctx.createRadialGradient(
      focusX,
      focusY,
      spotR * 0.18,
      focusX,
      focusY,
      spotR * 1.35
    );
    grad.addColorStop(0, `rgba(18, 22, 30, ${darkness * 0.16})`);
    grad.addColorStop(0.6, `rgba(18, 22, 30, ${darkness * 0.68})`);
    grad.addColorStop(1, `rgba(14, 18, 26, ${darkness})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, layout.width, layout.height);
    ctx.restore();
  }
  function drawAttributeGateStrip(ctx, state) {
    const { layout, activeSculpture, hoveredChamber, lockedChambers, levelHint, isCoarsePointer } = state;
    const bar = layout.gateBar;
    ctx.save();
    drawRoundedRectPath(ctx, bar.x, bar.y, bar.w, bar.h, 12);
    ctx.fillStyle = "rgba(253, 250, 245, 0.94)";
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = "rgba(184, 138, 59, 0.38)";
    ctx.stroke();
    if (!activeSculpture) {
      ctx.fillStyle = "#47515e";
      ctx.font = `400 ${layout.compact ? 12 : 14}px VarelaGallery, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const prompt = isCoarsePointer ? `Tap or drag a sculpture into its deepest Venn chamber \xB7 ${levelHint}` : `Drag a sculpture (or click & click) to inspect live attribute gates \xB7 ${levelHint}`;
      ctx.fillText(prompt, bar.x + bar.w * 0.5, bar.y + bar.h * 0.5, bar.w - 24);
      ctx.restore();
      return;
    }
    const evalRes = evaluatePlacement(activeSculpture.spec, hoveredChamber);
    const locked = hoveredChamber ? lockedChambers.includes(hoveredChamber) : false;
    const leftPad = 12;
    const midY = bar.y + bar.h * 0.5;
    const targetText = hoveredChamber ? locked ? `${CHAMBER_RULES[hoveredChamber].shortName} (LOCKED)` : `\u2192 ${CHAMBER_RULES[hoveredChamber].shortName}` : "Inspecting";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#1f242c";
    ctx.font = `700 ${layout.compact ? 12 : 14}px SpectralMuseum, Georgia, serif`;
    const titleStr = `${activeSculpture.spec.name} ${targetText}`;
    const titleMaxW = bar.w * 0.32;
    ctx.fillText(titleStr, bar.x + leftPad, midY, titleMaxW);
    const gates = evalRes.gates;
    const gatesStartX = bar.x + bar.w * 0.34;
    const gatesW = bar.w * 0.66 - 10;
    const pillGap = 6;
    const pillW = (gatesW - pillGap * (gates.length - 1)) / gates.length;
    const pillH = bar.h - 10;
    gates.forEach((g, idx) => {
      const px = gatesStartX + idx * (pillW + pillGap);
      const py = bar.y + 5;
      let bg = "rgba(31, 36, 44, 0.06)";
      let border = "rgba(31, 36, 44, 0.16)";
      let ink = "#3c4552";
      let icon = "\u2022";
      if (g.state === "pass") {
        bg = "rgba(43, 122, 120, 0.15)";
        border = "rgba(43, 122, 120, 0.55)";
        ink = "#175755";
        icon = "\u2713";
      } else if (g.state === "fail") {
        bg = "rgba(200, 75, 49, 0.16)";
        border = "rgba(200, 75, 49, 0.68)";
        ink = "#9e2e19";
        icon = "\u2717";
      }
      drawRoundedRectPath(ctx, px, py, pillW, pillH, 8);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = border;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = `400 ${layout.compact ? 10 : 12}px VarelaGallery, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${icon} ${g.valueText}`, px + pillW * 0.5, py + pillH * 0.5, pillW - 8);
    });
    ctx.restore();
  }
  function drawFeedbackBanner(ctx, banner, layout) {
    const alpha = Math.min(1, banner.timer * 2.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    const cx = layout.venn.x + layout.venn.w * 0.5;
    const cy = layout.venn.y + layout.venn.h - (layout.compact ? 28 : 34);
    ctx.font = `700 ${layout.compact ? 12 : 14}px VarelaGallery, sans-serif`;
    const textW = ctx.measureText(banner.text).width;
    const subW = banner.subtext ? ctx.measureText(banner.subtext).width * 0.88 : 0;
    const boxW = Math.min(layout.venn.w - 24, Math.max(textW, subW) + 34);
    const boxH = banner.subtext ? layout.compact ? 42 : 48 : layout.compact ? 32 : 36;
    let bg = "#1f242c";
    let border = "#b88a3b";
    if (banner.tone === "success") {
      bg = "#1b5755";
      border = "#7ad1c8";
    } else if (banner.tone === "warn") {
      bg = "#7d5314";
      border = "#f0c869";
    } else if (banner.tone === "error") {
      bg = "#8a2b1c";
      border = "#f29b8a";
    }
    drawRoundedRectPath(ctx, cx - boxW * 0.5, cy - boxH * 0.5, boxW, boxH, 12);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.fillStyle = "#fffdf8";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (banner.subtext) {
      ctx.fillText(banner.text, cx, cy - 8, boxW - 20);
      ctx.font = `400 ${layout.compact ? 10 : 12}px VarelaGallery, sans-serif`;
      ctx.fillStyle = "rgba(255, 253, 248, 0.88)";
      ctx.fillText(banner.subtext, cx, cy + 9, boxW - 20);
    } else {
      ctx.fillText(banner.text, cx, cy, boxW - 20);
    }
    ctx.restore();
  }
  function drawParticles(ctx, particles) {
    for (const p of particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * (0.5 + 0.5 * a), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  function drawConfetti(ctx, confetti) {
    for (const c of confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.fillStyle = c.color;
      const s = c.size;
      if (c.kind === "square") {
        ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      } else if (c.kind === "rect") {
        ctx.fillRect(-s * 0.7, -s * 0.35, s * 1.4, s * 0.7);
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.65);
        ctx.lineTo(s * 0.5, 0);
        ctx.lineTo(0, s * 0.65);
        ctx.lineTo(-s * 0.5, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }
  function unitVec(x, y) {
    const len = Math.hypot(x, y) || 1;
    return { x: x / len, y: y / len };
  }
  function lightenHex(hex, amount) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.round((num >> 16 & 255) + 255 * amount));
    const g = Math.min(255, Math.round((num >> 8 & 255) + 255 * amount));
    const b = Math.min(255, Math.round((num & 255) + 255 * amount));
    return `rgb(${r}, ${g}, ${b})`;
  }

  // src/game.ts
  var SAVE_KEY = "venn_gallery_architect_v1";
  var VennGalleryGame = class {
    canvas;
    ctx;
    audio;
    callbacks;
    screen = "title";
    levelIndex = 0;
    score = 0;
    movesLeft = 7;
    maxMoves = 7;
    lockedChambers = [];
    progress = {
      completedStars: {},
      bestScore: 0,
      highestUnlocked: 0
    };
    layout;
    sculptures = [];
    activeSculpture = null;
    isDragging = false;
    pointer = { x: 0, y: 0 };
    hoveredChamber = null;
    lastHoveredChamber = null;
    banner = null;
    confetti = [];
    particles = [];
    winSpotlight = 0;
    time = 0;
    paused = false;
    rafId = 0;
    lastFrameMs = 0;
    turnCounter = 0;
    isCoarsePointer = false;
    gamepadCooldown = 0;
    constructor(canvas, audio, callbacks) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = context;
      this.audio = audio;
      this.callbacks = callbacks;
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
      this.layout = computeLayout(
        window.innerWidth || 1280,
        window.innerHeight || 720,
        LEVELS[0].shapes.length
      );
      this.loadLevel(0, false);
      this.resize();
      this.bindInput();
      this.hydrateProgress();
    }
    async hydrateProgress() {
      try {
        const saved = await loadState(SAVE_KEY, this.progress);
        if (saved && typeof saved === "object") {
          this.progress = {
            completedStars: saved.completedStars ?? {},
            bestScore: saved.bestScore ?? 0,
            highestUnlocked: saved.highestUnlocked ?? 0
          };
          this.callbacks.onStateChange();
        }
      } catch {
      }
    }
    persistProgress() {
      saveState(SAVE_KEY, this.progress).catch(() => {
      });
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    getPlacedCount() {
      return this.sculptures.filter((s) => s.placedChamber !== null).length;
    }
    getTotalShapes() {
      return this.sculptures.length;
    }
    getLives() {
      const hasShattered = this.sculptures.some((s) => s.shattered);
      return hasShattered || this.screen === "gameover" && this.movesLeft <= 0 ? 0 : 1;
    }
    startGame(levelIdx = this.levelIndex) {
      this.audio.initAndUnlock();
      this.screen = "playing";
      this.loadLevel(levelIdx, true);
    }
    loadLevel(index, notify = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.getCurrentLevel();
      this.maxMoves = lvl.maxMoves;
      this.movesLeft = lvl.maxMoves;
      this.activeSculpture = null;
      this.isDragging = false;
      this.hoveredChamber = null;
      this.lastHoveredChamber = null;
      this.banner = null;
      this.confetti = [];
      this.particles = [];
      this.winSpotlight = 0;
      this.turnCounter = 0;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      this.layout = computeLayout(w, h, lvl.shapes.length);
      this.sculptures = lvl.shapes.map((spec, idx) => {
        const ped = this.layout.pedestals[idx] ?? { x: 100, y: 200 };
        return {
          spec,
          x: ped.x,
          y: ped.y,
          homeX: ped.x,
          homeY: ped.y,
          targetX: ped.x,
          targetY: ped.y,
          placedChamber: null,
          placedSlotIndex: 0,
          lift: 0,
          scale: 1,
          cracks: 0,
          shattered: false,
          shakeTimer: 0,
          glowTimer: 0
        };
      });
      this.rollGuards(false);
      if (notify) {
        this.callbacks.onStateChange();
      }
    }
    restartLevel() {
      this.audio.initAndUnlock();
      this.screen = "playing";
      this.loadLevel(this.levelIndex, true);
    }
    nextLevel() {
      const next = (this.levelIndex + 1) % LEVELS.length;
      this.startGame(next);
    }
    shiftGuardsAction() {
      if (this.screen !== "playing") return;
      const lvl = this.getCurrentLevel();
      if (lvl.guardCount <= 0 || this.movesLeft <= 0) return;
      this.audio.initAndUnlock();
      this.movesLeft = Math.max(0, this.movesLeft - 1);
      this.turnCounter++;
      this.rollGuards(true);
      this.audio.playGuardShift();
      this.showBanner("Gallery Patrol Shifted", "Guards moved to new chambers", "info", 2);
      this.checkOutOfMoves();
      this.callbacks.onStateChange();
    }
    rollGuards(avoidPrevious) {
      const lvl = this.getCurrentLevel();
      if (lvl.guardCount <= 0 || lvl.guardPool.length === 0) {
        this.lockedChambers = [];
        return;
      }
      const unplacedTargets = new Set(
        this.sculptures.filter((s) => s.placedChamber === null).map((s) => s.spec.deepestChamber)
      );
      const pool = [...lvl.guardPool];
      const picked = [];
      let seed = (lvl.id * 97 + this.turnCounter * 31 + 13) % 997;
      const nextRand = () => {
        seed = seed * 48271 % 2147483647;
        return seed / 2147483647;
      };
      let guardTries = 0;
      while (picked.length < lvl.guardCount && guardTries < 30) {
        guardTries++;
        const candidate = pool[Math.floor(nextRand() * pool.length)];
        if (picked.includes(candidate)) continue;
        if (avoidPrevious && this.lockedChambers.includes(candidate) && pool.length > lvl.guardCount) {
          continue;
        }
        if (unplacedTargets.size >= 2) {
          const wouldLockAll = [...unplacedTargets].every(
            (t) => t === candidate || picked.includes(t)
          );
          if (wouldLockAll) continue;
        }
        picked.push(candidate);
      }
      this.lockedChambers = picked;
    }
    resize() {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const lvl = this.getCurrentLevel();
      this.layout = computeLayout(w, h, lvl.shapes.length);
      this.sculptures.forEach((sc, idx) => {
        const ped = this.layout.pedestals[idx] ?? { x: 100, y: 200 };
        sc.homeX = ped.x;
        sc.homeY = ped.y;
        if (sc.placedChamber) {
          const slot = getChamberSlotPosition(
            sc.placedChamber,
            sc.placedSlotIndex,
            this.layout
          );
          sc.targetX = slot.x;
          sc.targetY = slot.y;
          sc.x = slot.x;
          sc.y = slot.y;
        } else if (sc !== this.activeSculpture || !this.isDragging) {
          sc.targetX = ped.x;
          sc.targetY = ped.y;
          sc.x = ped.x;
          sc.y = ped.y;
        }
      });
    }
    startLoop() {
      this.lastFrameMs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1e3));
        this.lastFrameMs = now;
        if (!this.paused) {
          this.step(dt);
        }
        this.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
      this.lastFrameMs = performance.now();
    }
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.step(dt);
      }
      this.render();
    }
    step(dt) {
      this.time += dt;
      this.pollGamepad(dt);
      const lerpRate = Math.min(1, dt * 14);
      for (const sc of this.sculptures) {
        if (sc === this.activeSculpture && this.isDragging) {
          sc.x += (this.pointer.x - sc.x) * Math.min(1, dt * 28);
          sc.y += (this.pointer.y - sc.y) * Math.min(1, dt * 28);
          sc.lift += (1 - sc.lift) * Math.min(1, dt * 16);
        } else {
          sc.x += (sc.targetX - sc.x) * lerpRate;
          sc.y += (sc.targetY - sc.y) * lerpRate;
          const targetLift = sc === this.activeSculpture ? 0.65 : 0;
          sc.lift += (targetLift - sc.lift) * Math.min(1, dt * 14);
        }
        if (sc.shakeTimer > 0) sc.shakeTimer = Math.max(0, sc.shakeTimer - dt);
        if (sc.glowTimer > 0) sc.glowTimer = Math.max(0, sc.glowTimer - dt);
      }
      if (this.banner) {
        this.banner.timer -= dt;
        if (this.banner.timer <= 0) {
          this.banner = null;
        }
      }
      if (this.screen === "win") {
        this.winSpotlight = Math.min(1, this.winSpotlight + dt * 1.8);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 120 * dt;
        c.vx *= 0.99;
        c.angle += c.vAngle * dt;
        c.life -= dt;
        if (c.life <= 0 || c.y > this.layout.height + 40) {
          this.confetti.splice(i, 1);
        }
      }
    }
    render() {
      const lvl = this.getCurrentLevel();
      const lightRatio = this.screen === "title" ? 1 : this.maxMoves > 0 ? this.movesLeft / this.maxMoves : 1;
      renderGallery(this.ctx, {
        layout: this.layout,
        sculptures: this.sculptures,
        activeSculpture: this.activeSculpture,
        hoveredChamber: this.hoveredChamber,
        lockedChambers: this.lockedChambers,
        lightRatio,
        pointer: this.pointer,
        time: this.time,
        banner: this.banner,
        confetti: this.confetti,
        particles: this.particles,
        winSpotlight: this.winSpotlight,
        levelHint: lvl.hint,
        isCoarsePointer: this.isCoarsePointer
      });
    }
    // ---------- Placement Logic (shared by pointer, tap, keyboard, and debug API) ----------
    attemptPlacement(sculpture, chamberId) {
      if (this.screen !== "playing" || sculpture.placedChamber !== null) {
        return "ignored";
      }
      if (this.lockedChambers.includes(chamberId)) {
        sculpture.targetX = sculpture.homeX;
        sculpture.targetY = sculpture.homeY;
        sculpture.shakeTimer = 0.3;
        this.audio.playBounceInvalid();
        this.showBanner(
          `${CHAMBER_RULES[chamberId].name} is Locked by Guard`,
          "Place another sculpture first or tap Shift Patrol",
          "warn",
          2.6
        );
        return "locked";
      }
      const evalRes = evaluatePlacement(sculpture.spec, chamberId);
      this.movesLeft = Math.max(0, this.movesLeft - 1);
      this.turnCounter++;
      if (evalRes.isDeepest) {
        const existingInChamber = this.sculptures.filter(
          (s) => s.placedChamber === chamberId
        ).length;
        const slot = getChamberSlotPosition(chamberId, existingInChamber, this.layout);
        sculpture.placedChamber = chamberId;
        sculpture.placedSlotIndex = existingInChamber;
        sculpture.targetX = slot.x;
        sculpture.targetY = slot.y;
        sculpture.glowTimer = 0.9;
        const depthBonus = CHAMBER_RULES[chamberId].depth * 40;
        const delicateBonus = sculpture.spec.delicate ? 60 : 0;
        this.score += 100 + depthBonus + delicateBonus;
        this.audio.playValidPlace(CHAMBER_RULES[chamberId].depth);
        this.spawnDustBurst(slot.x, slot.y, "#e3b857", 16);
        this.showBanner(
          `${sculpture.spec.name} Curated!`,
          `Deepest chamber: ${CHAMBER_RULES[chamberId].name}`,
          "success",
          2.1
        );
        if (this.getPlacedCount() >= this.getTotalShapes()) {
          this.handleWin();
        } else {
          this.rollGuards(true);
          this.checkOutOfMoves();
        }
        this.callbacks.onStateChange();
        return "placed";
      }
      sculpture.targetX = sculpture.homeX;
      sculpture.targetY = sculpture.homeY;
      sculpture.shakeTimer = 0.35;
      if (evalRes.valid && !evalRes.isDeepest) {
        this.audio.playDeeperHint();
        this.showBanner(
          "Can Go Deeper!",
          evalRes.deepestHint,
          "warn",
          3
        );
        this.rollGuards(true);
        this.checkOutOfMoves();
        this.callbacks.onStateChange();
        return "not_deepest";
      }
      const reason = evalRes.failingReasons[0] ?? "Does not meet chamber rules";
      this.spawnDustBurst(sculpture.x, sculpture.y, "#d6654e", 10);
      if (sculpture.spec.delicate) {
        sculpture.cracks += 1;
        this.audio.playCrack();
        if (sculpture.cracks >= 2) {
          sculpture.shattered = true;
          this.screen = "gameover";
          this.audio.playLoseDim();
          this.showBanner(
            "Delicate Artifact Shattered!",
            reason,
            "error",
            3.5
          );
          this.callbacks.onStateChange();
          this.callbacks.onLose(
            `The delicate ${sculpture.spec.name} shattered after two invalid placements (${reason}).`
          );
          return "shattered";
        } else {
          this.showBanner(
            `Invalid: ${reason}`,
            "Delicate artifact cracked (1/2) \u2014 one more mistake will shatter it!",
            "error",
            3.4
          );
        }
      } else {
        this.audio.playBounceInvalid();
        this.showBanner(
          `Invalid for ${CHAMBER_RULES[chamberId].name}`,
          reason,
          "error",
          3
        );
      }
      this.rollGuards(true);
      this.checkOutOfMoves();
      this.callbacks.onStateChange();
      return "invalid";
    }
    placeShapeById(shapeId, chamberId) {
      const sc = this.sculptures.find((s) => s.spec.id === shapeId);
      if (!sc) return "not_found";
      return this.attemptPlacement(sc, chamberId);
    }
    checkOutOfMoves() {
      if (this.screen === "playing" && this.movesLeft <= 0 && this.getPlacedCount() < this.getTotalShapes()) {
        this.screen = "gameover";
        this.audio.playLoseDim();
        this.callbacks.onStateChange();
        this.callbacks.onLose(
          "The gallery lights dimmed out before all sculptures reached their chambers."
        );
      }
    }
    handleWin() {
      this.screen = "win";
      this.lockedChambers = [];
      this.activeSculpture = null;
      this.isDragging = false;
      const movesUsed = this.maxMoves - this.movesLeft;
      const perfectMoves = this.getTotalShapes();
      const anyCracks = this.sculptures.some((s) => s.cracks > 0);
      let stars = 1;
      if (movesUsed <= perfectMoves + 1 && !anyCracks) stars = 3;
      else if (movesUsed <= perfectMoves + 3) stars = 2;
      const efficiencyBonus = this.movesLeft * 35;
      this.score += efficiencyBonus;
      const lvlId = this.getCurrentLevel().id;
      const prevStars = this.progress.completedStars[lvlId] ?? 0;
      this.progress.completedStars[lvlId] = Math.max(prevStars, stars);
      this.progress.bestScore = Math.max(this.progress.bestScore, this.score);
      this.progress.highestUnlocked = Math.max(
        this.progress.highestUnlocked,
        Math.min(LEVELS.length - 1, this.levelIndex + 1)
      );
      this.persistProgress();
      this.audio.playWinBrass();
      this.spawnCelebrationConfetti();
      this.callbacks.onStateChange();
      this.callbacks.onWin(
        stars,
        movesUsed,
        this.maxMoves,
        this.score,
        this.levelIndex < LEVELS.length - 1
      );
    }
    showBanner(text, subtext, tone, duration) {
      this.banner = { text, subtext, tone, timer: duration, maxTimer: duration };
    }
    spawnDustBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 40 + Math.random() * 110;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          radius: 2.5 + Math.random() * 3.5,
          color,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8
        });
      }
    }
    spawnCelebrationConfetti() {
      const colors = ["#e6b85c", "#2b7a78", "#d97b54", "#9c6fa8", "#4c8cb5", "#fff8e8"];
      const kinds = ["square", "rhombus", "rect"];
      const cx = this.layout.venn.x + this.layout.venn.w * 0.5;
      const cy = this.layout.venn.y + this.layout.venn.h * 0.32;
      for (let i = 0; i < 68; i++) {
        const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.4;
        const spd = 120 + Math.random() * 260;
        this.confetti.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          size: 6 + Math.random() * 6,
          angle: Math.random() * Math.PI * 2,
          vAngle: (Math.random() - 0.5) * 9,
          color: colors[i % colors.length],
          kind: kinds[i % kinds.length],
          life: 2.6 + Math.random() * 1.6
        });
      }
    }
    // ---------- Pointer, Touch, Keyboard & Gamepad Controls ----------
    bindInput() {
      const getCanvasPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing") return;
        this.audio.initAndUnlock();
        const pos = getCanvasPos(e);
        this.pointer = pos;
        const hit = this.hitTestSculpture(pos.x, pos.y);
        if (hit) {
          this.activeSculpture = hit;
          this.isDragging = true;
          this.hoveredChamber = hitTestChamber(pos.x, pos.y, this.layout);
          this.audio.playPickup();
          try {
            this.canvas.setPointerCapture(e.pointerId);
          } catch {
          }
          return;
        }
        if (this.activeSculpture && !this.isDragging) {
          const ch = hitTestChamber(pos.x, pos.y, this.layout);
          if (ch) {
            const sc = this.activeSculpture;
            this.activeSculpture = null;
            this.hoveredChamber = null;
            this.attemptPlacement(sc, ch);
          } else {
            this.activeSculpture = null;
            this.hoveredChamber = null;
          }
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        const pos = getCanvasPos(e);
        this.pointer = pos;
        if (this.screen !== "playing") return;
        const ch = hitTestChamber(pos.x, pos.y, this.layout);
        this.hoveredChamber = ch;
        if (this.isDragging && this.activeSculpture && ch !== this.lastHoveredChamber) {
          this.lastHoveredChamber = ch;
          if (ch) {
            const ev = evaluatePlacement(this.activeSculpture.spec, ch);
            this.audio.playGateTick(ev.valid && !this.lockedChambers.includes(ch));
          }
        }
        if (this.isDragging) {
          this.canvas.style.cursor = "grabbing";
        } else if (this.hitTestSculpture(pos.x, pos.y)) {
          this.canvas.style.cursor = "grab";
        } else {
          this.canvas.style.cursor = "default";
        }
      });
      const releasePointer = (e) => {
        if (!this.isDragging || !this.activeSculpture) return;
        const pos = getCanvasPos(e);
        this.pointer = pos;
        const sc = this.activeSculpture;
        this.isDragging = false;
        this.canvas.style.cursor = "default";
        const ch = hitTestChamber(pos.x, pos.y, this.layout);
        if (ch) {
          this.activeSculpture = null;
          this.hoveredChamber = null;
          this.attemptPlacement(sc, ch);
        } else {
          const distFromHome = Math.hypot(pos.x - sc.homeX, pos.y - sc.homeY);
          sc.targetX = sc.homeX;
          sc.targetY = sc.homeY;
          if (distFromHome > 38) {
            this.activeSculpture = null;
          }
        }
      };
      this.canvas.addEventListener("pointerup", releasePointer);
      this.canvas.addEventListener("pointercancel", releasePointer);
      window.addEventListener("keydown", (e) => {
        if (e.key === "r" || e.key === "R") {
          if (this.screen === "playing" || this.screen === "gameover") {
            this.restartLevel();
          }
        } else if (e.key === "Tab" && this.screen === "playing") {
          e.preventDefault();
          this.cycleSelectedSculpture(e.shiftKey ? -1 : 1);
        } else if (e.key === " " && this.screen === "playing") {
          const lvl = this.getCurrentLevel();
          if (lvl.guardCount > 0) {
            e.preventDefault();
            this.shiftGuardsAction();
          }
        }
      });
    }
    cycleSelectedSculpture(dir) {
      const unplaced = this.sculptures.filter((s) => s.placedChamber === null);
      if (unplaced.length === 0) return;
      const idx = this.activeSculpture ? unplaced.indexOf(this.activeSculpture) : -1;
      const nextIdx = (idx + dir + unplaced.length) % unplaced.length;
      this.activeSculpture = unplaced[nextIdx];
      this.audio.playPickup();
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || typeof navigator === "undefined" || !navigator.getGamepads) {
        return;
      }
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      const ax = Math.abs(gp.axes[0] ?? 0) > 0.2 ? gp.axes[0] : 0;
      const ay = Math.abs(gp.axes[1] ?? 0) > 0.2 ? gp.axes[1] : 0;
      if (ax !== 0 || ay !== 0) {
        this.pointer.x = Math.max(0, Math.min(this.layout.width, this.pointer.x + ax * 420 * dt));
        this.pointer.y = Math.max(0, Math.min(this.layout.height, this.pointer.y + ay * 420 * dt));
        this.hoveredChamber = hitTestChamber(this.pointer.x, this.pointer.y, this.layout);
      }
      if (this.gamepadCooldown <= 0) {
        if (gp.buttons[4]?.pressed || gp.buttons[5]?.pressed) {
          this.cycleSelectedSculpture(gp.buttons[5]?.pressed ? 1 : -1);
          this.gamepadCooldown = 0.25;
        } else if (gp.buttons[0]?.pressed && this.activeSculpture && this.hoveredChamber) {
          const sc = this.activeSculpture;
          this.activeSculpture = null;
          this.attemptPlacement(sc, this.hoveredChamber);
          this.gamepadCooldown = 0.3;
        }
      }
    }
    hitTestSculpture(x, y) {
      const hitR = Math.max(this.layout.shapeRadius * 1.35, 32);
      for (let i = this.sculptures.length - 1; i >= 0; i--) {
        const sc = this.sculptures[i];
        if (sc.placedChamber !== null) continue;
        if (Math.hypot(x - sc.x, y - sc.y) <= hitR) {
          return sc;
        }
      }
      return null;
    }
    getPointer() {
      return this.pointer;
    }
    destroy() {
      cancelAnimationFrame(this.rafId);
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
    const canvas = document.getElementById("game-canvas");
    if (!canvas) throw new Error("Missing #game-canvas");
    const hudLayer = document.getElementById("hud-layer");
    const titleOverlay = document.getElementById("title-overlay");
    const wingsOverlay = document.getElementById("wings-overlay");
    const winOverlay = document.getElementById("win-overlay");
    const loseOverlay = document.getElementById("lose-overlay");
    const hudLevelLabel = document.getElementById("hud-level-label");
    const hudLevelName = document.getElementById("hud-level-name");
    const hudPlacedCount = document.getElementById("hud-placed-count");
    const hudMovesLabel = document.getElementById("hud-moves-label");
    const hudLightFill = document.getElementById("hud-light-fill");
    const btnStart = document.getElementById("btn-start");
    const btnOpenWings = document.getElementById("btn-open-wings");
    const btnCloseWings = document.getElementById("btn-close-wings");
    const btnWings = document.getElementById("btn-wings");
    const btnShiftGuard = document.getElementById("btn-shift-guard");
    const btnRestart = document.getElementById("btn-restart");
    const btnMute = document.getElementById("btn-mute");
    const btnNextLevel = document.getElementById("btn-next-level");
    const btnWinReplay = document.getElementById("btn-win-replay");
    const btnLoseRetry = document.getElementById("btn-lose-retry");
    const btnLoseWings = document.getElementById("btn-lose-wings");
    const wingsGrid = document.getElementById("wings-grid");
    const winTitle = document.getElementById("win-title");
    const winStars = document.getElementById("win-stars");
    const winSubtitle = document.getElementById("win-subtitle");
    const winMoves = document.getElementById("win-moves");
    const winScore = document.getElementById("win-score");
    const loseReason = document.getElementById("lose-reason");
    const audio = new GalleryAudio();
    let returnToTitleFromWings = true;
    const updateMuteLabel = () => {
      btnMute.textContent = audio.isMuted() ? "Sound: Off" : "Sound: On";
    };
    const game = new VennGalleryGame(canvas, audio, {
      onStateChange: () => syncHud(),
      onWin: (stars, movesUsed, maxMoves, score, hasNext) => {
        const lvl = game.getCurrentLevel();
        winTitle.textContent = `Wing ${lvl.id} Curated!`;
        winStars.innerHTML = "\u2605".repeat(stars) + `<span class="star-dim">${"\u2605".repeat(3 - stars)}</span>`;
        winSubtitle.textContent = hasNext ? "Golden spotlights illuminate your mathematically sound gallery." : "Master Architect! You curated every wing of the Grand Geometry Museum.";
        winMoves.textContent = `${movesUsed}/${maxMoves}`;
        winScore.textContent = String(score);
        btnNextLevel.textContent = hasNext ? "Next Wing" : "Replay Campaign";
        winOverlay.classList.remove("hidden");
      },
      onLose: (reason) => {
        loseReason.textContent = reason;
        loseOverlay.classList.remove("hidden");
      }
    });
    function syncHud() {
      const lvl = game.getCurrentLevel();
      hudLevelLabel.textContent = `Wing ${lvl.id}/${LEVELS.length}`;
      hudLevelName.textContent = lvl.title;
      hudPlacedCount.textContent = `${game.getPlacedCount()}/${game.getTotalShapes()}`;
      hudMovesLabel.innerHTML = `Moves: <strong>${game.movesLeft}/${game.maxMoves}</strong>`;
      const pct = game.maxMoves > 0 ? Math.round(game.movesLeft / game.maxMoves * 100) : 0;
      hudLightFill.style.width = `${pct}%`;
      hudLightFill.classList.toggle("low", pct <= 30);
      btnShiftGuard.classList.toggle(
        "hidden",
        lvl.guardCount <= 0 || game.screen !== "playing"
      );
      const showHud = game.screen !== "title";
      hudLayer.classList.toggle("hidden", !showHud);
      titleOverlay.classList.toggle("hidden", game.screen !== "title");
      if (game.screen === "playing") {
        winOverlay.classList.add("hidden");
        loseOverlay.classList.add("hidden");
      }
      updateMuteLabel();
    }
    function renderWingsGrid() {
      wingsGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const stars = game.progress.completedStars[lvl.id] ?? 0;
        const tile = document.createElement("button");
        tile.className = `level-tile${idx === game.levelIndex ? " current" : ""}`;
        tile.innerHTML = `
        <div class="level-tile-num">Wing ${lvl.id}</div>
        <div class="level-tile-name">${lvl.subtitle}</div>
        <div class="level-tile-stars">${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}</div>
      `;
        tile.addEventListener("click", () => {
          wingsOverlay.classList.add("hidden");
          game.startGame(idx);
        });
        wingsGrid.appendChild(tile);
      });
    }
    btnStart.addEventListener("click", () => {
      game.startGame(game.levelIndex);
    });
    btnOpenWings.addEventListener("click", () => {
      returnToTitleFromWings = true;
      renderWingsGrid();
      titleOverlay.classList.add("hidden");
      wingsOverlay.classList.remove("hidden");
    });
    btnWings.addEventListener("click", () => {
      returnToTitleFromWings = false;
      renderWingsGrid();
      wingsOverlay.classList.remove("hidden");
    });
    btnCloseWings.addEventListener("click", () => {
      wingsOverlay.classList.add("hidden");
      if (returnToTitleFromWings && game.screen === "title") {
        titleOverlay.classList.remove("hidden");
      }
    });
    btnShiftGuard.addEventListener("click", () => {
      game.shiftGuardsAction();
    });
    btnRestart.addEventListener("click", () => {
      game.restartLevel();
    });
    btnMute.addEventListener("click", () => {
      audio.initAndUnlock();
      audio.toggleMute();
      updateMuteLabel();
    });
    btnNextLevel.addEventListener("click", () => {
      winOverlay.classList.add("hidden");
      game.nextLevel();
    });
    btnWinReplay.addEventListener("click", () => {
      winOverlay.classList.add("hidden");
      game.restartLevel();
    });
    btnLoseRetry.addEventListener("click", () => {
      loseOverlay.classList.add("hidden");
      game.restartLevel();
    });
    btnLoseWings.addEventListener("click", () => {
      loseOverlay.classList.add("hidden");
      returnToTitleFromWings = false;
      renderWingsGrid();
      wingsOverlay.classList.remove("hidden");
    });
    window.addEventListener("resize", () => game.resize());
    window.addEventListener("keydown", (e) => {
      if (e.key === "m" || e.key === "M") {
        audio.initAndUnlock();
        audio.toggleMute();
        updateMuteLabel();
      }
    });
    window.game = {
      get state() {
        const p = game.getPointer();
        return {
          screen: game.screen,
          score: game.score,
          lives: game.getLives(),
          level: game.levelIndex + 1,
          movesLeft: game.movesLeft,
          maxMoves: game.maxMoves,
          placedCount: game.getPlacedCount(),
          totalShapes: game.getTotalShapes(),
          lockedChambers: [...game.lockedChambers],
          player: { x: Math.round(p.x), y: Math.round(p.y) }
        };
      },
      sim(seconds) {
        game.sim(seconds);
      },
      pause() {
        game.pause();
      },
      resume() {
        game.resume();
      },
      startLevel(levelIndex) {
        game.startGame(levelIndex);
      },
      placeShapeById(shapeId, chamberId) {
        return game.placeShapeById(shapeId, chamberId);
      }
    };
    syncHud();
    game.startLoop();
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZ2VvbWV0cnkudHMiLCAiLi4vc3JjL2xheW91dC50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvZ2FtZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgR2FsbGVyeUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3Zlbm5fZ2FsbGVyeV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdEFuZFVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHRydWU7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL211c2V1bV9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgaWYgKHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogOTAwIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b25lKFxuICAgIGZyZXE6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIGdhaW5QZWFrOiBudW1iZXIsXG4gICAgZGVsYXkgPSAwLFxuICAgIGZyZXFFbmQ/OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWUgKyBkZWxheTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICBpZiAoZnJlcUVuZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoTWF0aC5tYXgoNDAsIGZyZXFFbmQpLCBub3cgKyBkdXJhdGlvbik7XG4gICAgfVxuXG4gICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGVudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGdhaW5QZWFrLCBub3cgKyAwLjAxMik7XG4gICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG9zYy5jb25uZWN0KGVudik7XG4gICAgZW52LmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcGxheVBpY2t1cCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvbmUoNDIwLCAwLjA5LCAnc2luZScsIDAuMTYsIDAsIDU2MCk7XG4gICAgdGhpcy50b25lKDYzMCwgMC4wOCwgJ3RyaWFuZ2xlJywgMC4wOCwgMC4wMiwgNzQwKTtcbiAgfVxuXG4gIHBsYXlHYXRlVGljayh2YWxpZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh2YWxpZCkge1xuICAgICAgdGhpcy50b25lKDcyMCwgMC4wNSwgJ3NpbmUnLCAwLjA3LCAwLCA4MjApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRvbmUoMzEwLCAwLjA1LCAndHJpYW5nbGUnLCAwLjA3LCAwLCAyNjApO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlWYWxpZFBsYWNlKGRlcHRoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlID0gNDQwICsgZGVwdGggKiA2NTtcbiAgICB0aGlzLnRvbmUoYmFzZSwgMC4yMiwgJ3NpbmUnLCAwLjIpO1xuICAgIHRoaXMudG9uZShiYXNlICogMS4yNSwgMC4yNiwgJ3RyaWFuZ2xlJywgMC4xNCwgMC4wNTUpO1xuICAgIHRoaXMudG9uZShiYXNlICogMS41LCAwLjM0LCAnc2luZScsIDAuMTIsIDAuMTEpO1xuICB9XG5cbiAgcGxheURlZXBlckhpbnQoKTogdm9pZCB7XG4gICAgdGhpcy50b25lKDQ5MCwgMC4xNCwgJ3RyaWFuZ2xlJywgMC4xNSwgMCwgNDQwKTtcbiAgICB0aGlzLnRvbmUoMzkwLCAwLjE4LCAnc2luZScsIDAuMTMsIDAuMDgsIDQ2MCk7XG4gIH1cblxuICBwbGF5Qm91bmNlSW52YWxpZCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvbmUoMjEwLCAwLjE2LCAndHJpYW5nbGUnLCAwLjIyLCAwLCAxMjUpO1xuICAgIHRoaXMudG9uZSgxNTUsIDAuMiwgJ3NpbmUnLCAwLjE4LCAwLjA0LCAxMDUpO1xuICB9XG5cbiAgcGxheUNyYWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5tZ3Iuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgLy8gQ3Jpc3AgY2VyYW1pYy9nbGFzcyBmcmFjdHVyZSB0cmFuc2llbnRcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMTIpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGNvbnN0IGRlY2F5ID0gTWF0aC5wb3coMSAtIGkgLyBidWZmZXJTaXplLCAyLjUpO1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogZGVjYXk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDI2MDA7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAxLjg7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4udmFsdWUgPSAwLjM2O1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgIG5vaXNlLnN0YXJ0KCk7XG5cbiAgICB0aGlzLnRvbmUoMTE4MCwgMC4wOSwgJ3Nhd3Rvb3RoJywgMC4xMiwgMCwgNjIwKTtcbiAgICB0aGlzLnRvbmUoODYwLCAwLjExLCAndHJpYW5nbGUnLCAwLjEsIDAuMDMsIDQyMCk7XG4gIH1cblxuICBwbGF5R3VhcmRTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvbmUoMzMwLCAwLjA4LCAndHJpYW5nbGUnLCAwLjEyLCAwLCAzOTApO1xuICAgIHRoaXMudG9uZSg0OTUsIDAuMSwgJ3NpbmUnLCAwLjEsIDAuMDYsIDQ0MCk7XG4gIH1cblxuICBwbGF5V2luQnJhc3MoKTogdm9pZCB7XG4gICAgLy8gQ2VsZWJyYXRvcnkgd2FybSBicmFzcyArIGNoaW1lIGNob3JkIGFycGVnZ2lvIChDNSAtIEU1IC0gRzUgLSBCNSAtIEM2KVxuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDk4Ny43NywgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBpZHggKiAwLjA4NTtcbiAgICAgIC8vIFdhcm0gYnJhc3MtbGlrZSBzYXd0b290aCBzb2Z0ZW5lZCB3aXRoIHRyaWFuZ2xlXG4gICAgICB0aGlzLnRvbmUobiAqIDAuNSwgMC41NSwgJ3Nhd3Rvb3RoJywgMC4wNzUsIHQpO1xuICAgICAgdGhpcy50b25lKG4sIDAuNjUsICd0cmlhbmdsZScsIDAuMTYsIHQpO1xuICAgICAgdGhpcy50b25lKG4gKiAyLCAwLjQyLCAnc2luZScsIDAuMDYsIHQgKyAwLjAyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlMb3NlRGltKCk6IHZvaWQge1xuICAgIHRoaXMudG9uZSgzNDkuMjMsIDAuMywgJ3RyaWFuZ2xlJywgMC4xNSwgMCwgMzExLjEzKTtcbiAgICB0aGlzLnRvbmUoMjkzLjY2LCAwLjQyLCAnc2luZScsIDAuMTYsIDAuMTYsIDIzMy4wOCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEF0dHJpYnV0ZUdhdGVTdGF0dXMsXG4gIENoYW1iZXJJZCxcbiAgUGxhY2VtZW50RXZhbHVhdGlvbixcbiAgU2hhcGVTcGVjLFxuICBWZWMyLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBDaGFtYmVyUnVsZSB7XG4gIGlkOiBDaGFtYmVySWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgc2hvcnROYW1lOiBzdHJpbmc7XG4gIHJ1bGVTdW1tYXJ5OiBzdHJpbmc7XG4gIGRlcHRoOiBudW1iZXI7XG4gIGFjY2VudENvbG9yOiBzdHJpbmc7XG4gIGZpbGxSZ2JhOiBzdHJpbmc7XG4gIGJvcmRlclJnYmE6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IENIQU1CRVJfUlVMRVM6IFJlY29yZDxDaGFtYmVySWQsIENoYW1iZXJSdWxlPiA9IHtcbiAgcXVhZDoge1xuICAgIGlkOiAncXVhZCcsXG4gICAgbmFtZTogJ1F1YWRyaWxhdGVyYWwnLFxuICAgIHNob3J0TmFtZTogJ1F1YWRyaWxhdGVyYWwnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnNCBzdHJhaWdodCBzaWRlcycsXG4gICAgZGVwdGg6IDEsXG4gICAgYWNjZW50Q29sb3I6ICcjNmY3YzhjJyxcbiAgICBmaWxsUmdiYTogJ3JnYmEoMjE4LCAyMjQsIDIzMiwgMC4zNCknLFxuICAgIGJvcmRlclJnYmE6ICdyZ2JhKDExMSwgMTI0LCAxNDAsIDAuNjIpJyxcbiAgfSxcbiAgdHJhcDoge1xuICAgIGlkOiAndHJhcCcsXG4gICAgbmFtZTogJ1RyYXBlem9pZCcsXG4gICAgc2hvcnROYW1lOiAnVHJhcGV6b2lkJyxcbiAgICBydWxlU3VtbWFyeTogJ0V4YWN0bHkgMSBwYWlyIG9mIHBhcmFsbGVsIHNpZGVzJyxcbiAgICBkZXB0aDogMixcbiAgICBhY2NlbnRDb2xvcjogJyNjNDdhMzQnLFxuICAgIGZpbGxSZ2JhOiAncmdiYSgyNDIsIDIwNiwgMTU4LCAwLjM4KScsXG4gICAgYm9yZGVyUmdiYTogJ3JnYmEoMTk2LCAxMjIsIDUyLCAwLjcyKScsXG4gIH0sXG4gIHBhcmE6IHtcbiAgICBpZDogJ3BhcmEnLFxuICAgIG5hbWU6ICdQYXJhbGxlbG9ncmFtJyxcbiAgICBzaG9ydE5hbWU6ICdQYXJhbGxlbG9ncmFtJyxcbiAgICBydWxlU3VtbWFyeTogJzIgcGFpcnMgb2YgcGFyYWxsZWwgc2lkZXMnLFxuICAgIGRlcHRoOiAyLFxuICAgIGFjY2VudENvbG9yOiAnIzNhN2NhNScsXG4gICAgZmlsbFJnYmE6ICdyZ2JhKDE3NCwgMjExLCAyMzIsIDAuMzYpJyxcbiAgICBib3JkZXJSZ2JhOiAncmdiYSg1OCwgMTI0LCAxNjUsIDAuNzIpJyxcbiAgfSxcbiAgcmVjdDoge1xuICAgIGlkOiAncmVjdCcsXG4gICAgbmFtZTogJ1JlY3RhbmdsZScsXG4gICAgc2hvcnROYW1lOiAnUmVjdGFuZ2xlJyxcbiAgICBydWxlU3VtbWFyeTogJzIgcGFyYWxsZWwgcGFpcnMgKyA0IHJpZ2h0IGFuZ2xlcycsXG4gICAgZGVwdGg6IDMsXG4gICAgYWNjZW50Q29sb3I6ICcjMmI3YTc4JyxcbiAgICBmaWxsUmdiYTogJ3JnYmEoMTM2LCAyMDksIDIwMiwgMC40MiknLFxuICAgIGJvcmRlclJnYmE6ICdyZ2JhKDQzLCAxMjIsIDEyMCwgMC43OCknLFxuICB9LFxuICByaG9tYjoge1xuICAgIGlkOiAncmhvbWInLFxuICAgIG5hbWU6ICdSaG9tYnVzJyxcbiAgICBzaG9ydE5hbWU6ICdSaG9tYnVzJyxcbiAgICBydWxlU3VtbWFyeTogJzIgcGFyYWxsZWwgcGFpcnMgKyA0IGVxdWFsIHNpZGVzJyxcbiAgICBkZXB0aDogMyxcbiAgICBhY2NlbnRDb2xvcjogJyM4ZDViOTcnLFxuICAgIGZpbGxSZ2JhOiAncmdiYSgyMDUsIDE3NCwgMjE0LCAwLjQyKScsXG4gICAgYm9yZGVyUmdiYTogJ3JnYmEoMTQxLCA5MSwgMTUxLCAwLjc4KScsXG4gIH0sXG4gIHNxdWFyZToge1xuICAgIGlkOiAnc3F1YXJlJyxcbiAgICBuYW1lOiAnU3F1YXJlJyxcbiAgICBzaG9ydE5hbWU6ICdTcXVhcmUnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnNCByaWdodCBhbmdsZXMgQU5EIDQgZXF1YWwgc2lkZXMnLFxuICAgIGRlcHRoOiA0LFxuICAgIGFjY2VudENvbG9yOiAnI2I4OGEzYicsXG4gICAgZmlsbFJnYmE6ICdyZ2JhKDI0MiwgMjE1LCAxMzgsIDAuNTYpJyxcbiAgICBib3JkZXJSZ2JhOiAncmdiYSgxODQsIDEzOCwgNTksIDAuOTIpJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVBsYWNlbWVudChcbiAgc3BlYzogU2hhcGVTcGVjLFxuICBjaGFtYmVySWQ6IENoYW1iZXJJZCB8IG51bGxcbik6IFBsYWNlbWVudEV2YWx1YXRpb24ge1xuICBjb25zdCBhID0gc3BlYy5hdHRyaWJ1dGVzO1xuICBjb25zdCBnYXRlczogQXR0cmlidXRlR2F0ZVN0YXR1c1tdID0gW1xuICAgIHtcbiAgICAgIGtleTogJ3NpZGVzJyxcbiAgICAgIGxhYmVsOiAnU2lkZXMnLFxuICAgICAgdmFsdWVUZXh0OiBgJHthLnNpZGVzfSBzaWRlc2AsXG4gICAgICBzdGF0ZTogYS5zaWRlcyA9PT0gNCA/ICdwYXNzJyA6ICdmYWlsJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGtleTogJ3BhcmFsbGVsJyxcbiAgICAgIGxhYmVsOiAnUGFyYWxsZWwgUGFpcnMnLFxuICAgICAgdmFsdWVUZXh0OiBgJHthLnBhcmFsbGVsUGFpcnN9ICR7YS5wYXJhbGxlbFBhaXJzID09PSAxID8gJ3BhaXInIDogJ3BhaXJzJ31gLFxuICAgICAgc3RhdGU6ICduZXV0cmFsJyxcbiAgICB9LFxuICAgIHtcbiAgICAgIGtleTogJ3JpZ2h0QW5nbGVzJyxcbiAgICAgIGxhYmVsOiAnUmlnaHQgQW5nbGVzJyxcbiAgICAgIHZhbHVlVGV4dDogYS5yaWdodEFuZ2xlcyA/ICc0IFx1MDBENyA5MFx1MDBCMCcgOiAnTm90IGFsbCA5MFx1MDBCMCcsXG4gICAgICBzdGF0ZTogJ25ldXRyYWwnLFxuICAgIH0sXG4gICAge1xuICAgICAga2V5OiAnY29uZ3J1ZW50JyxcbiAgICAgIGxhYmVsOiAnRXF1YWwgU2lkZXMnLFxuICAgICAgdmFsdWVUZXh0OiBhLmNvbmdydWVudFNpZGVzID8gJzQgZXF1YWwnIDogJ1VuZXF1YWwnLFxuICAgICAgc3RhdGU6ICduZXV0cmFsJyxcbiAgICB9LFxuICBdO1xuXG4gIGlmICghY2hhbWJlcklkKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiB0cnVlLFxuICAgICAgaXNEZWVwZXN0OiBmYWxzZSxcbiAgICAgIGZhaWxpbmdSZWFzb25zOiBbXSxcbiAgICAgIGRlZXBlc3RIaW50OiAnJyxcbiAgICAgIGdhdGVzLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBmYWlsaW5nUmVhc29uczogc3RyaW5nW10gPSBbXTtcblxuICBpZiAoYS5zaWRlcyAhPT0gNCkge1xuICAgIGZhaWxpbmdSZWFzb25zLnB1c2goJ05lZWRzIDQgc3RyYWlnaHQgc2lkZXMnKTtcbiAgICBnYXRlc1swXS5zdGF0ZSA9ICdmYWlsJztcbiAgfVxuXG4gIGlmIChjaGFtYmVySWQgPT09ICd0cmFwJykge1xuICAgIGlmIChhLnBhcmFsbGVsUGFpcnMgPT09IDEpIHtcbiAgICAgIGdhdGVzWzFdLnN0YXRlID0gJ3Bhc3MnO1xuICAgIH0gZWxzZSB7XG4gICAgICBnYXRlc1sxXS5zdGF0ZSA9ICdmYWlsJztcbiAgICAgIGZhaWxpbmdSZWFzb25zLnB1c2goXG4gICAgICAgIGEucGFyYWxsZWxQYWlycyA9PT0gMlxuICAgICAgICAgID8gJ0hhcyAyIHBhcmFsbGVsIHBhaXJzIChUcmFwZXpvaWQgbmVlZHMgZXhhY3RseSAxKSdcbiAgICAgICAgICA6ICdOZWVkcyAxIHBhaXIgb2YgcGFyYWxsZWwgc2lkZXMnXG4gICAgICApO1xuICAgIH1cbiAgfSBlbHNlIGlmIChcbiAgICBjaGFtYmVySWQgPT09ICdwYXJhJyB8fFxuICAgIGNoYW1iZXJJZCA9PT0gJ3JlY3QnIHx8XG4gICAgY2hhbWJlcklkID09PSAncmhvbWInIHx8XG4gICAgY2hhbWJlcklkID09PSAnc3F1YXJlJ1xuICApIHtcbiAgICBpZiAoYS5wYXJhbGxlbFBhaXJzID09PSAyKSB7XG4gICAgICBnYXRlc1sxXS5zdGF0ZSA9ICdwYXNzJztcbiAgICB9IGVsc2Uge1xuICAgICAgZ2F0ZXNbMV0uc3RhdGUgPSAnZmFpbCc7XG4gICAgICBmYWlsaW5nUmVhc29ucy5wdXNoKCdOZWVkcyAyIHBhaXJzIG9mIHBhcmFsbGVsIHNpZGVzJyk7XG4gICAgfVxuICB9XG5cbiAgaWYgKGNoYW1iZXJJZCA9PT0gJ3JlY3QnIHx8IGNoYW1iZXJJZCA9PT0gJ3NxdWFyZScpIHtcbiAgICBpZiAoYS5yaWdodEFuZ2xlcykge1xuICAgICAgZ2F0ZXNbMl0uc3RhdGUgPSAncGFzcyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdhdGVzWzJdLnN0YXRlID0gJ2ZhaWwnO1xuICAgICAgZmFpbGluZ1JlYXNvbnMucHVzaCgnTmVlZHMgNCByaWdodCBhbmdsZXMgKDkwXHUwMEIwKScpO1xuICAgIH1cbiAgfVxuXG4gIGlmIChjaGFtYmVySWQgPT09ICdyaG9tYicgfHwgY2hhbWJlcklkID09PSAnc3F1YXJlJykge1xuICAgIGlmIChhLmNvbmdydWVudFNpZGVzKSB7XG4gICAgICBnYXRlc1szXS5zdGF0ZSA9ICdwYXNzJztcbiAgICB9IGVsc2Uge1xuICAgICAgZ2F0ZXNbM10uc3RhdGUgPSAnZmFpbCc7XG4gICAgICBmYWlsaW5nUmVhc29ucy5wdXNoKCdOZWVkcyA0IGNvbmdydWVudCAoZXF1YWwpIHNpZGVzJyk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgdmFsaWQgPSBmYWlsaW5nUmVhc29ucy5sZW5ndGggPT09IDA7XG4gIGNvbnN0IGlzRGVlcGVzdCA9IHZhbGlkICYmIGNoYW1iZXJJZCA9PT0gc3BlYy5kZWVwZXN0Q2hhbWJlcjtcbiAgY29uc3QgZGVlcGVzdE5hbWUgPSBDSEFNQkVSX1JVTEVTW3NwZWMuZGVlcGVzdENoYW1iZXJdLm5hbWU7XG4gIGNvbnN0IGRlZXBlc3RIaW50ID1cbiAgICB2YWxpZCAmJiAhaXNEZWVwZXN0XG4gICAgICA/IGBWYWxpZCBoZXJlLCBidXQgY2FuIGdvIGRlZXBlciEgVHJ5ICR7ZGVlcGVzdE5hbWV9LmBcbiAgICAgIDogJyc7XG5cbiAgcmV0dXJuIHtcbiAgICB2YWxpZCxcbiAgICBpc0RlZXBlc3QsXG4gICAgZmFpbGluZ1JlYXNvbnMsXG4gICAgZGVlcGVzdEhpbnQsXG4gICAgZ2F0ZXMsXG4gIH07XG59XG5cbi8qKiBSb3RhdGUgYSBsaXN0IG9mIHZlcnRpY2VzIGJ5IGRlZ3JlZXMgYXJvdW5kICgwLCAwKSAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJvdGF0ZVZlcnRpY2VzKHZlcnRzOiBWZWMyW10sIGRlZzogbnVtYmVyKTogVmVjMltdIHtcbiAgaWYgKCFkZWcpIHJldHVybiB2ZXJ0cy5tYXAoKHYpID0+ICh7IHg6IHYueCwgeTogdi55IH0pKTtcbiAgY29uc3QgcmFkID0gKGRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICBjb25zdCBjID0gTWF0aC5jb3MocmFkKTtcbiAgY29uc3QgcyA9IE1hdGguc2luKHJhZCk7XG4gIHJldHVybiB2ZXJ0cy5tYXAoKHYpID0+ICh7XG4gICAgeDogdi54ICogYyAtIHYueSAqIHMsXG4gICAgeTogdi54ICogcyArIHYueSAqIGMsXG4gIH0pKTtcbn1cblxuLy8gLS0tLS0tLS0tLSBNYXRoZW1hdGljYWxseSBWZXJpZmllZCBQb2x5Z29uIEZhY3RvcmllcyAtLS0tLS0tLS0tXG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlU3F1YXJlKFxuICBpZDogc3RyaW5nLFxuICByb3RhdGlvbkRlZyA9IDAsXG4gIG9wdHM/OiB7IGRlbGljYXRlPzogYm9vbGVhbjsgbmFtZT86IHN0cmluZzsgZmlsbENvbG9yPzogc3RyaW5nIH1cbik6IFNoYXBlU3BlYyB7XG4gIGNvbnN0IHMgPSAwLjcyO1xuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIG5hbWU6IG9wdHM/Lm5hbWUgPz8gKHJvdGF0aW9uRGVnICUgOTAgIT09IDAgPyAnVGlsdGVkIFNxdWFyZScgOiAnU3F1YXJlJyksXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogLXMsIHk6IC1zIH0sXG4gICAgICB7IHg6IHMsIHk6IC1zIH0sXG4gICAgICB7IHg6IHMsIHk6IHMgfSxcbiAgICAgIHsgeDogLXMsIHk6IHMgfSxcbiAgICBdLFxuICAgIHJvdGF0aW9uRGVnLFxuICAgIGF0dHJpYnV0ZXM6IHtcbiAgICAgIHNpZGVzOiA0LFxuICAgICAgcGFyYWxsZWxQYWlyczogMixcbiAgICAgIHJpZ2h0QW5nbGVzOiB0cnVlLFxuICAgICAgY29uZ3J1ZW50U2lkZXM6IHRydWUsXG4gICAgfSxcbiAgICBkZWVwZXN0Q2hhbWJlcjogJ3NxdWFyZScsXG4gICAgZGVsaWNhdGU6IG9wdHM/LmRlbGljYXRlLFxuICAgIGZpbGxDb2xvcjogb3B0cz8uZmlsbENvbG9yID8/ICcjZTZiODVjJyxcbiAgICBzdHJva2VDb2xvcjogJyM3YTU4MTcnLFxuICAgIHJpZ2h0QW5nbGVJbmRpY2VzOiBbMCwgMSwgMiwgM10sXG4gICAgcGFyYWxsZWxFZGdlUGFpcnM6IFtcbiAgICAgIFswLCAyXSxcbiAgICAgIFsxLCAzXSxcbiAgICBdLFxuICAgIGNvbmdydWVudEVkZ2VHcm91cHM6IFtbMCwgMSwgMiwgM11dLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWFrZVJlY3RhbmdsZShcbiAgaWQ6IHN0cmluZyxcbiAgcm90YXRpb25EZWcgPSAwLFxuICBvcHRzPzogeyBkZWxpY2F0ZT86IGJvb2xlYW47IG5hbWU/OiBzdHJpbmc7IGZpbGxDb2xvcj86IHN0cmluZyB9XG4pOiBTaGFwZVNwZWMge1xuICBjb25zdCB3ID0gMC45NjtcbiAgY29uc3QgaCA9IDAuNTQ7XG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgbmFtZTogb3B0cz8ubmFtZSA/PyAnUmVjdGFuZ2xlJyxcbiAgICB2ZXJ0aWNlczogW1xuICAgICAgeyB4OiAtdywgeTogLWggfSxcbiAgICAgIHsgeDogdywgeTogLWggfSxcbiAgICAgIHsgeDogdywgeTogaCB9LFxuICAgICAgeyB4OiAtdywgeTogaCB9LFxuICAgIF0sXG4gICAgcm90YXRpb25EZWcsXG4gICAgYXR0cmlidXRlczoge1xuICAgICAgc2lkZXM6IDQsXG4gICAgICBwYXJhbGxlbFBhaXJzOiAyLFxuICAgICAgcmlnaHRBbmdsZXM6IHRydWUsXG4gICAgICBjb25ncnVlbnRTaWRlczogZmFsc2UsXG4gICAgfSxcbiAgICBkZWVwZXN0Q2hhbWJlcjogJ3JlY3QnLFxuICAgIGRlbGljYXRlOiBvcHRzPy5kZWxpY2F0ZSxcbiAgICBmaWxsQ29sb3I6IG9wdHM/LmZpbGxDb2xvciA/PyAnIzU1YWJhNScsXG4gICAgc3Ryb2tlQ29sb3I6ICcjMWQ1NDUxJyxcbiAgICByaWdodEFuZ2xlSW5kaWNlczogWzAsIDEsIDIsIDNdLFxuICAgIHBhcmFsbGVsRWRnZVBhaXJzOiBbXG4gICAgICBbMCwgMl0sXG4gICAgICBbMSwgM10sXG4gICAgXSxcbiAgICBjb25ncnVlbnRFZGdlR3JvdXBzOiBbXG4gICAgICBbMCwgMl0sXG4gICAgICBbMSwgM10sXG4gICAgXSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VSaG9tYnVzKFxuICBpZDogc3RyaW5nLFxuICByb3RhdGlvbkRlZyA9IDAsXG4gIG9wdHM/OiB7IGRlbGljYXRlPzogYm9vbGVhbjsgbmFtZT86IHN0cmluZzsgZmlsbENvbG9yPzogc3RyaW5nIH1cbik6IFNoYXBlU3BlYyB7XG4gIC8vIFRydWUgcmhvbWJ1czogZGlhZ29uYWxzIHBlcnBlbmRpY3VsYXIgYW5kIHVuZXF1YWwgLT4gYWxsIDQgc2lkZXMgZXhhY3RseSBlcXVhbCwgbm8gOTBcdTAwQjAgYW5nbGVzXG4gIGNvbnN0IHJ4ID0gMC45ODtcbiAgY29uc3QgcnkgPSAwLjU2O1xuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIG5hbWU6IG9wdHM/Lm5hbWUgPz8gJ1Job21idXMnLFxuICAgIHZlcnRpY2VzOiBbXG4gICAgICB7IHg6IDAsIHk6IC1yeSB9LFxuICAgICAgeyB4OiByeCwgeTogMCB9LFxuICAgICAgeyB4OiAwLCB5OiByeSB9LFxuICAgICAgeyB4OiAtcngsIHk6IDAgfSxcbiAgICBdLFxuICAgIHJvdGF0aW9uRGVnLFxuICAgIGF0dHJpYnV0ZXM6IHtcbiAgICAgIHNpZGVzOiA0LFxuICAgICAgcGFyYWxsZWxQYWlyczogMixcbiAgICAgIHJpZ2h0QW5nbGVzOiBmYWxzZSxcbiAgICAgIGNvbmdydWVudFNpZGVzOiB0cnVlLFxuICAgIH0sXG4gICAgZGVlcGVzdENoYW1iZXI6ICdyaG9tYicsXG4gICAgZGVsaWNhdGU6IG9wdHM/LmRlbGljYXRlLFxuICAgIGZpbGxDb2xvcjogb3B0cz8uZmlsbENvbG9yID8/ICcjYTY3NmIyJyxcbiAgICBzdHJva2VDb2xvcjogJyM1NDMzNWMnLFxuICAgIHJpZ2h0QW5nbGVJbmRpY2VzOiBbXSxcbiAgICBwYXJhbGxlbEVkZ2VQYWlyczogW1xuICAgICAgWzAsIDJdLFxuICAgICAgWzEsIDNdLFxuICAgIF0sXG4gICAgY29uZ3J1ZW50RWRnZUdyb3VwczogW1swLCAxLCAyLCAzXV0sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlUGFyYWxsZWxvZ3JhbShcbiAgaWQ6IHN0cmluZyxcbiAgcm90YXRpb25EZWcgPSAwLFxuICBvcHRzPzogeyBkZWxpY2F0ZT86IGJvb2xlYW47IG5hbWU/OiBzdHJpbmc7IGZpbGxDb2xvcj86IHN0cmluZyB9XG4pOiBTaGFwZVNwZWMge1xuICAvLyBCYXNlIHdpZHRoIDEuNTYsIHNsYW50IG9mZnNldCAwLjM0LCBoZWlnaHQgMC45NiAtPiBzaWRlIGxlbmd0aHMgMS41NiBhbmQgfjEuMDIgKHVuZXF1YWwsIG5vIDkwXHUwMEIwIGFuZ2xlcylcbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICBuYW1lOiBvcHRzPy5uYW1lID8/ICdQYXJhbGxlbG9ncmFtJyxcbiAgICB2ZXJ0aWNlczogW1xuICAgICAgeyB4OiAtMC42MiwgeTogLTAuNDggfSxcbiAgICAgIHsgeDogMC45NCwgeTogLTAuNDggfSxcbiAgICAgIHsgeDogMC42MiwgeTogMC40OCB9LFxuICAgICAgeyB4OiAtMC45NCwgeTogMC40OCB9LFxuICAgIF0sXG4gICAgcm90YXRpb25EZWcsXG4gICAgYXR0cmlidXRlczoge1xuICAgICAgc2lkZXM6IDQsXG4gICAgICBwYXJhbGxlbFBhaXJzOiAyLFxuICAgICAgcmlnaHRBbmdsZXM6IGZhbHNlLFxuICAgICAgY29uZ3J1ZW50U2lkZXM6IGZhbHNlLFxuICAgIH0sXG4gICAgZGVlcGVzdENoYW1iZXI6ICdwYXJhJyxcbiAgICBkZWxpY2F0ZTogb3B0cz8uZGVsaWNhdGUsXG4gICAgZmlsbENvbG9yOiBvcHRzPy5maWxsQ29sb3IgPz8gJyM2MjllYzQnLFxuICAgIHN0cm9rZUNvbG9yOiAnIzI1NGU2YicsXG4gICAgcmlnaHRBbmdsZUluZGljZXM6IFtdLFxuICAgIHBhcmFsbGVsRWRnZVBhaXJzOiBbXG4gICAgICBbMCwgMl0sXG4gICAgICBbMSwgM10sXG4gICAgXSxcbiAgICBjb25ncnVlbnRFZGdlR3JvdXBzOiBbXG4gICAgICBbMCwgMl0sXG4gICAgICBbMSwgM10sXG4gICAgXSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VJc29zY2VsZXNUcmFwZXpvaWQoXG4gIGlkOiBzdHJpbmcsXG4gIHJvdGF0aW9uRGVnID0gMCxcbiAgb3B0cz86IHsgZGVsaWNhdGU/OiBib29sZWFuOyBuYW1lPzogc3RyaW5nOyBmaWxsQ29sb3I/OiBzdHJpbmcgfVxuKTogU2hhcGVTcGVjIHtcbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICBuYW1lOiBvcHRzPy5uYW1lID8/ICdJc29zY2VsZXMgVHJhcGV6b2lkJyxcbiAgICB2ZXJ0aWNlczogW1xuICAgICAgeyB4OiAtMC41MiwgeTogLTAuNTIgfSxcbiAgICAgIHsgeDogMC41MiwgeTogLTAuNTIgfSxcbiAgICAgIHsgeDogMC45NCwgeTogMC41MiB9LFxuICAgICAgeyB4OiAtMC45NCwgeTogMC41MiB9LFxuICAgIF0sXG4gICAgcm90YXRpb25EZWcsXG4gICAgYXR0cmlidXRlczoge1xuICAgICAgc2lkZXM6IDQsXG4gICAgICBwYXJhbGxlbFBhaXJzOiAxLFxuICAgICAgcmlnaHRBbmdsZXM6IGZhbHNlLFxuICAgICAgY29uZ3J1ZW50U2lkZXM6IGZhbHNlLFxuICAgIH0sXG4gICAgZGVlcGVzdENoYW1iZXI6ICd0cmFwJyxcbiAgICBkZWxpY2F0ZTogb3B0cz8uZGVsaWNhdGUsXG4gICAgZmlsbENvbG9yOiBvcHRzPy5maWxsQ29sb3IgPz8gJyNkZjlhNTcnLFxuICAgIHN0cm9rZUNvbG9yOiAnIzdhNDkxOScsXG4gICAgcmlnaHRBbmdsZUluZGljZXM6IFtdLFxuICAgIHBhcmFsbGVsRWRnZVBhaXJzOiBbWzAsIDJdXSxcbiAgICBjb25ncnVlbnRFZGdlR3JvdXBzOiBbWzEsIDNdXSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VSaWdodFRyYXBlem9pZChcbiAgaWQ6IHN0cmluZyxcbiAgcm90YXRpb25EZWcgPSAwLFxuICBvcHRzPzogeyBkZWxpY2F0ZT86IGJvb2xlYW47IG5hbWU/OiBzdHJpbmc7IGZpbGxDb2xvcj86IHN0cmluZyB9XG4pOiBTaGFwZVNwZWMge1xuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIG5hbWU6IG9wdHM/Lm5hbWUgPz8gJ1JpZ2h0IFRyYXBlem9pZCcsXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogLTAuODIsIHk6IC0wLjUyIH0sXG4gICAgICB7IHg6IDAuMzQsIHk6IC0wLjUyIH0sXG4gICAgICB7IHg6IDAuODgsIHk6IDAuNTIgfSxcbiAgICAgIHsgeDogLTAuODIsIHk6IDAuNTIgfSxcbiAgICBdLFxuICAgIHJvdGF0aW9uRGVnLFxuICAgIGF0dHJpYnV0ZXM6IHtcbiAgICAgIHNpZGVzOiA0LFxuICAgICAgcGFyYWxsZWxQYWlyczogMSxcbiAgICAgIHJpZ2h0QW5nbGVzOiBmYWxzZSxcbiAgICAgIGNvbmdydWVudFNpZGVzOiBmYWxzZSxcbiAgICB9LFxuICAgIGRlZXBlc3RDaGFtYmVyOiAndHJhcCcsXG4gICAgZGVsaWNhdGU6IG9wdHM/LmRlbGljYXRlLFxuICAgIGZpbGxDb2xvcjogb3B0cz8uZmlsbENvbG9yID8/ICcjZDk4ODUwJyxcbiAgICBzdHJva2VDb2xvcjogJyM3MzNlMWInLFxuICAgIHJpZ2h0QW5nbGVJbmRpY2VzOiBbMCwgM10sXG4gICAgcGFyYWxsZWxFZGdlUGFpcnM6IFtbMCwgMl1dLFxuICAgIGNvbmdydWVudEVkZ2VHcm91cHM6IFtdLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWFrZUtpdGUoXG4gIGlkOiBzdHJpbmcsXG4gIHJvdGF0aW9uRGVnID0gMCxcbiAgb3B0cz86IHsgZGVsaWNhdGU/OiBib29sZWFuOyBuYW1lPzogc3RyaW5nOyBmaWxsQ29sb3I/OiBzdHJpbmcgfVxuKTogU2hhcGVTcGVjIHtcbiAgLy8gU3ltbWV0cmljIGtpdGU6IDAgcGFyYWxsZWwgcGFpcnMsIDIgcGFpcnMgb2YgYWRqYWNlbnQgY29uZ3J1ZW50IHNpZGVzXG4gIHJldHVybiB7XG4gICAgaWQsXG4gICAgbmFtZTogb3B0cz8ubmFtZSA/PyAnS2l0ZScsXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogMCwgeTogLTAuODggfSxcbiAgICAgIHsgeDogMC42MiwgeTogLTAuMjIgfSxcbiAgICAgIHsgeDogMCwgeTogMC45NCB9LFxuICAgICAgeyB4OiAtMC42MiwgeTogLTAuMjIgfSxcbiAgICBdLFxuICAgIHJvdGF0aW9uRGVnLFxuICAgIGF0dHJpYnV0ZXM6IHtcbiAgICAgIHNpZGVzOiA0LFxuICAgICAgcGFyYWxsZWxQYWlyczogMCxcbiAgICAgIHJpZ2h0QW5nbGVzOiBmYWxzZSxcbiAgICAgIGNvbmdydWVudFNpZGVzOiBmYWxzZSxcbiAgICB9LFxuICAgIGRlZXBlc3RDaGFtYmVyOiAncXVhZCcsXG4gICAgZGVsaWNhdGU6IG9wdHM/LmRlbGljYXRlLFxuICAgIGZpbGxDb2xvcjogb3B0cz8uZmlsbENvbG9yID8/ICcjOGU5YmFiJyxcbiAgICBzdHJva2VDb2xvcjogJyMzZjQ5NTQnLFxuICAgIHJpZ2h0QW5nbGVJbmRpY2VzOiBbXSxcbiAgICBwYXJhbGxlbEVkZ2VQYWlyczogW10sXG4gICAgY29uZ3J1ZW50RWRnZUdyb3VwczogW1xuICAgICAgWzAsIDNdLFxuICAgICAgWzEsIDJdLFxuICAgIF0sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlR2VuZXJhbFF1YWQoXG4gIGlkOiBzdHJpbmcsXG4gIHJvdGF0aW9uRGVnID0gMCxcbiAgb3B0cz86IHsgZGVsaWNhdGU/OiBib29sZWFuOyBuYW1lPzogc3RyaW5nOyBmaWxsQ29sb3I/OiBzdHJpbmcgfVxuKTogU2hhcGVTcGVjIHtcbiAgLy8gSXJyZWd1bGFyIGNvbnZleCBxdWFkcmlsYXRlcmFsOiAwIHBhcmFsbGVsIHBhaXJzLCBubyByaWdodCBhbmdsZXMsIHVuZXF1YWwgc2lkZXNcbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICBuYW1lOiBvcHRzPy5uYW1lID8/ICdJcnJlZ3VsYXIgUXVhZCcsXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogLTAuNzgsIHk6IC0wLjU0IH0sXG4gICAgICB7IHg6IDAuNDIsIHk6IC0wLjcyIH0sXG4gICAgICB7IHg6IDAuOTIsIHk6IDAuMzYgfSxcbiAgICAgIHsgeDogLTAuNDgsIHk6IDAuNzIgfSxcbiAgICBdLFxuICAgIHJvdGF0aW9uRGVnLFxuICAgIGF0dHJpYnV0ZXM6IHtcbiAgICAgIHNpZGVzOiA0LFxuICAgICAgcGFyYWxsZWxQYWlyczogMCxcbiAgICAgIHJpZ2h0QW5nbGVzOiBmYWxzZSxcbiAgICAgIGNvbmdydWVudFNpZGVzOiBmYWxzZSxcbiAgICB9LFxuICAgIGRlZXBlc3RDaGFtYmVyOiAncXVhZCcsXG4gICAgZGVsaWNhdGU6IG9wdHM/LmRlbGljYXRlLFxuICAgIGZpbGxDb2xvcjogb3B0cz8uZmlsbENvbG9yID8/ICcjOWNhNmIwJyxcbiAgICBzdHJva2VDb2xvcjogJyM0NTRmNTknLFxuICAgIHJpZ2h0QW5nbGVJbmRpY2VzOiBbXSxcbiAgICBwYXJhbGxlbEVkZ2VQYWlyczogW10sXG4gICAgY29uZ3J1ZW50RWRnZUdyb3VwczogW10sXG4gIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDaGFtYmVySWQsIFZlYzIgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZWN0Qm94IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEVsbGlwc2VCb3gge1xuICBjeDogbnVtYmVyO1xuICBjeTogbnVtYmVyO1xuICByeDogbnVtYmVyO1xuICByeTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbGxlcnlMYXlvdXQge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgaXNQb3J0cmFpdDogYm9vbGVhbjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgZ2F0ZUJhcjogUmVjdEJveDtcbiAgZG9jazogUmVjdEJveDtcbiAgdmVubjogUmVjdEJveDtcbiAgcXVhZDogUmVjdEJveCAmIHsgcmFkaXVzOiBudW1iZXIgfTtcbiAgdHJhcDogUmVjdEJveCAmIHsgcmFkaXVzOiBudW1iZXIgfTtcbiAgcGFyYTogUmVjdEJveCAmIHsgcmFkaXVzOiBudW1iZXIgfTtcbiAgcmVjdDogRWxsaXBzZUJveDtcbiAgcmhvbWI6IEVsbGlwc2VCb3g7XG4gIHNxdWFyZUNlbnRlcjogVmVjMjtcbiAgLyoqIERlZmF1bHQgc2N1bHB0dXJlIHZpc3VhbCByYWRpdXMgaW4gQ1NTIHBpeGVscyAqL1xuICBzaGFwZVJhZGl1czogbnVtYmVyO1xuICAvKiogUGVkZXN0YWwgcG9zaXRpb25zIGZvciBjdXJyZW50IGxldmVsJ3Mgc2hhcGVzICovXG4gIHBlZGVzdGFsczogVmVjMltdO1xuICBwZWRlc3RhbFNpemU6IHsgdzogbnVtYmVyOyBoOiBudW1iZXIgfTtcbn1cblxuZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBsbzogbnVtYmVyLCBoaTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgdikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUxheW91dChcbiAgd2lkdGg6IG51bWJlcixcbiAgaGVpZ2h0OiBudW1iZXIsXG4gIHNoYXBlQ291bnQ6IG51bWJlclxuKTogR2FsbGVyeUxheW91dCB7XG4gIGNvbnN0IGlzUG9ydHJhaXQgPSB3aWR0aCA8IGhlaWdodCAqIDEuMDI7XG4gIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA0NjAgfHwgd2lkdGggPCA4NjA7XG4gIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0ID8gNDggOiA2MDtcbiAgY29uc3Qgc2lkZU1hcmdpbiA9IGNvbXBhY3QgPyAxMCA6IDE4O1xuICBjb25zdCBib3R0b21NYXJnaW4gPSBjb21wYWN0ID8gMTAgOiAxNjtcblxuICBjb25zdCBnYXRlSCA9IGNvbXBhY3QgPyAzMiA6IDQwO1xuICBjb25zdCBnYXRlQmFyOiBSZWN0Qm94ID0ge1xuICAgIHg6IHNpZGVNYXJnaW4sXG4gICAgeTogdG9wU2FmZSArIDQsXG4gICAgdzogd2lkdGggLSBzaWRlTWFyZ2luICogMixcbiAgICBoOiBnYXRlSCxcbiAgfTtcblxuICBjb25zdCBib2R5VG9wID0gZ2F0ZUJhci55ICsgZ2F0ZUJhci5oICsgKGNvbXBhY3QgPyA4IDogMTIpO1xuICBjb25zdCBib2R5SCA9IE1hdGgubWF4KDE4MCwgaGVpZ2h0IC0gYm9keVRvcCAtIGJvdHRvbU1hcmdpbik7XG4gIGNvbnN0IGJvZHlXID0gTWF0aC5tYXgoMjYwLCB3aWR0aCAtIHNpZGVNYXJnaW4gKiAyKTtcblxuICBsZXQgZG9jazogUmVjdEJveDtcbiAgbGV0IHZlbm46IFJlY3RCb3g7XG5cbiAgaWYgKCFpc1BvcnRyYWl0KSB7XG4gICAgY29uc3QgZG9ja1cgPSBjbGFtcChib2R5VyAqIDAuMjQsIDE1MiwgMjYwKTtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBkb2NrID0geyB4OiBzaWRlTWFyZ2luLCB5OiBib2R5VG9wLCB3OiBkb2NrVywgaDogYm9keUggfTtcbiAgICB2ZW5uID0ge1xuICAgICAgeDogZG9jay54ICsgZG9jay53ICsgZ2FwLFxuICAgICAgeTogYm9keVRvcCxcbiAgICAgIHc6IGJvZHlXIC0gZG9ja1cgLSBnYXAsXG4gICAgICBoOiBib2R5SCxcbiAgICB9O1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGRvY2tIID0gY2xhbXAoYm9keUggKiAwLjI4LCAxMzAsIDIxMCk7XG4gICAgY29uc3QgZ2FwID0gMTI7XG4gICAgdmVubiA9IHsgeDogc2lkZU1hcmdpbiwgeTogYm9keVRvcCwgdzogYm9keVcsIGg6IGJvZHlIIC0gZG9ja0ggLSBnYXAgfTtcbiAgICBkb2NrID0geyB4OiBzaWRlTWFyZ2luLCB5OiB2ZW5uLnkgKyB2ZW5uLmggKyBnYXAsIHc6IGJvZHlXLCBoOiBkb2NrSCB9O1xuICB9XG5cbiAgLy8gTmVzdGVkIFZlbm4gZ2VvbWV0cnkgc3RyaWN0bHkgaW5zaWRlIGB2ZW5uYFxuICBjb25zdCBxdWFkUmFkaXVzID0gTWF0aC5taW4odmVubi53LCB2ZW5uLmgpICogMC4wNjU7XG4gIGNvbnN0IHF1YWQgPSB7XG4gICAgeDogdmVubi54LFxuICAgIHk6IHZlbm4ueSxcbiAgICB3OiB2ZW5uLncsXG4gICAgaDogdmVubi5oLFxuICAgIHJhZGl1czogcXVhZFJhZGl1cyxcbiAgfTtcblxuICAvLyBUcmFwZXpvaWQgb24gdGhlIGxlZnQgaW5zaWRlIFF1YWRyaWxhdGVyYWwgKGxlYXZpbmcgY2xlYW4gYm90dG9tLWxlZnQgc3BhY2UgZm9yIFF1YWQtb25seSBzaGFwZXMpXG4gIGNvbnN0IHRyYXAgPSB7XG4gICAgeDogdmVubi54ICsgdmVubi53ICogMC4wMzUsXG4gICAgeTogdmVubi55ICsgdmVubi5oICogMC4xNCxcbiAgICB3OiB2ZW5uLncgKiAwLjI0LFxuICAgIGg6IHZlbm4uaCAqIDAuNTYsXG4gICAgcmFkaXVzOiBNYXRoLm1pbih2ZW5uLncgKiAwLjEyLCB2ZW5uLmggKiAwLjE2KSxcbiAgfTtcblxuICAvLyBQYXJhbGxlbG9ncmFtIG9uIHRoZSByaWdodCBpbnNpZGUgUXVhZHJpbGF0ZXJhbFxuICBjb25zdCBwYXJhID0ge1xuICAgIHg6IHZlbm4ueCArIHZlbm4udyAqIDAuMzA1LFxuICAgIHk6IHZlbm4ueSArIHZlbm4uaCAqIDAuMSxcbiAgICB3OiB2ZW5uLncgKiAwLjY2LFxuICAgIGg6IHZlbm4uaCAqIDAuODMsXG4gICAgcmFkaXVzOiBNYXRoLm1pbih2ZW5uLncgKiAwLjA4LCB2ZW5uLmggKiAwLjEyKSxcbiAgfTtcblxuICAvLyBSZWN0YW5nbGUgJiBSaG9tYnVzIGFzIG92ZXJsYXBwaW5nIGVsbGlwc2VzIHN0cmljdGx5IGluc2lkZSBQYXJhbGxlbG9ncmFtXG4gIGNvbnN0IGVsbGlwc2VDeSA9IHBhcmEueSArIHBhcmEuaCAqIDAuNTI7XG4gIGNvbnN0IGVsbGlwc2VSeCA9IHBhcmEudyAqIDAuMzI7XG4gIGNvbnN0IGVsbGlwc2VSeSA9IHBhcmEuaCAqIDAuMzU1O1xuICBjb25zdCByZWN0OiBFbGxpcHNlQm94ID0ge1xuICAgIGN4OiBwYXJhLnggKyBwYXJhLncgKiAwLjM2LFxuICAgIGN5OiBlbGxpcHNlQ3ksXG4gICAgcng6IGVsbGlwc2VSeCxcbiAgICByeTogZWxsaXBzZVJ5LFxuICB9O1xuICBjb25zdCByaG9tYjogRWxsaXBzZUJveCA9IHtcbiAgICBjeDogcGFyYS54ICsgcGFyYS53ICogMC42NCxcbiAgICBjeTogZWxsaXBzZUN5LFxuICAgIHJ4OiBlbGxpcHNlUngsXG4gICAgcnk6IGVsbGlwc2VSeSxcbiAgfTtcbiAgY29uc3Qgc3F1YXJlQ2VudGVyOiBWZWMyID0ge1xuICAgIHg6IChyZWN0LmN4ICsgcmhvbWIuY3gpICogMC41LFxuICAgIHk6IGVsbGlwc2VDeSxcbiAgfTtcblxuICAvLyBDb21wdXRlIG1hcmJsZSBwZWRlc3RhbCBncmlkIGluc2lkZSBgZG9ja2BcbiAgY29uc3QgY291bnQgPSBNYXRoLm1heCgxLCBzaGFwZUNvdW50KTtcbiAgY29uc3QgcGVkZXN0YWxzOiBWZWMyW10gPSBbXTtcbiAgbGV0IGNvbHM6IG51bWJlcjtcbiAgbGV0IHJvd3M6IG51bWJlcjtcblxuICBpZiAoIWlzUG9ydHJhaXQpIHtcbiAgICBjb2xzID0gY291bnQgPiA0IHx8IGRvY2suaCA8IDM0MCA/IDIgOiAxO1xuICAgIHJvd3MgPSBNYXRoLmNlaWwoY291bnQgLyBjb2xzKTtcbiAgfSBlbHNlIHtcbiAgICByb3dzID0gY291bnQgPiA1ID8gMiA6IDE7XG4gICAgY29scyA9IE1hdGguY2VpbChjb3VudCAvIHJvd3MpO1xuICB9XG5cbiAgY29uc3QgaGVhZGVyUGFkID0gY29tcGFjdCA/IDI0IDogMzA7XG4gIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gOCA6IDEyO1xuICBjb25zdCBwYWRZID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDYwLCBkb2NrLncgLSBwYWRYICogMik7XG4gIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCg2MCwgZG9jay5oIC0gaGVhZGVyUGFkIC0gcGFkWSk7XG4gIGNvbnN0IGNlbGxXID0gdXNhYmxlVyAvIGNvbHM7XG4gIGNvbnN0IGNlbGxIID0gdXNhYmxlSCAvIHJvd3M7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgY29uc3QgYyA9IGkgJSBjb2xzO1xuICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKGkgLyBjb2xzKTtcbiAgICBjb25zdCBpdGVtc0luUm93ID0gciA9PT0gcm93cyAtIDEgPyBjb3VudCAtIHIgKiBjb2xzIDogY29scztcbiAgICBjb25zdCByb3dPZmZzZXRYID0gKChjb2xzIC0gaXRlbXNJblJvdykgKiBjZWxsVykgLyAyO1xuICAgIHBlZGVzdGFscy5wdXNoKHtcbiAgICAgIHg6IGRvY2sueCArIHBhZFggKyByb3dPZmZzZXRYICsgKGMgKyAwLjUpICogY2VsbFcsXG4gICAgICB5OiBkb2NrLnkgKyBoZWFkZXJQYWQgKyAociArIDAuNSkgKiBjZWxsSCxcbiAgICB9KTtcbiAgfVxuXG4gIGNvbnN0IHBlZFcgPSBjbGFtcChjZWxsVyAtIDEwLCA0OCwgMTA4KTtcbiAgY29uc3QgcGVkSCA9IGNsYW1wKGNlbGxIIC0gMTAsIDQ2LCA5NCk7XG4gIGNvbnN0IHNoYXBlUmFkaXVzID0gY2xhbXAoTWF0aC5taW4ocGVkVywgcGVkSCkgKiAwLjM2LCAxNywgMzQpO1xuXG4gIHJldHVybiB7XG4gICAgd2lkdGgsXG4gICAgaGVpZ2h0LFxuICAgIGlzUG9ydHJhaXQsXG4gICAgY29tcGFjdCxcbiAgICBnYXRlQmFyLFxuICAgIGRvY2ssXG4gICAgdmVubixcbiAgICBxdWFkLFxuICAgIHRyYXAsXG4gICAgcGFyYSxcbiAgICByZWN0LFxuICAgIHJob21iLFxuICAgIHNxdWFyZUNlbnRlcixcbiAgICBzaGFwZVJhZGl1cyxcbiAgICBwZWRlc3RhbHMsXG4gICAgcGVkZXN0YWxTaXplOiB7IHc6IHBlZFcsIGg6IHBlZEggfSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gcG9pbnRJblJvdW5kZWRSZWN0KFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgcjogUmVjdEJveCAmIHsgcmFkaXVzOiBudW1iZXIgfVxuKTogYm9vbGVhbiB7XG4gIGlmICh4IDwgci54IHx8IHggPiByLnggKyByLncgfHwgeSA8IHIueSB8fCB5ID4gci55ICsgci5oKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHJhZCA9IE1hdGgubWluKHIucmFkaXVzLCByLncgKiAwLjUsIHIuaCAqIDAuNSk7XG4gIGNvbnN0IGl4ID0gY2xhbXAoeCwgci54ICsgcmFkLCByLnggKyByLncgLSByYWQpO1xuICBjb25zdCBpeSA9IGNsYW1wKHksIHIueSArIHJhZCwgci55ICsgci5oIC0gcmFkKTtcbiAgY29uc3QgZHggPSB4IC0gaXg7XG4gIGNvbnN0IGR5ID0geSAtIGl5O1xuICByZXR1cm4gZHggKiBkeCArIGR5ICogZHkgPD0gcmFkICogcmFkICsgMC41O1xufVxuXG5mdW5jdGlvbiBwb2ludEluRWxsaXBzZSh4OiBudW1iZXIsIHk6IG51bWJlciwgZTogRWxsaXBzZUJveCk6IGJvb2xlYW4ge1xuICBjb25zdCBkeCA9ICh4IC0gZS5jeCkgLyBlLnJ4O1xuICBjb25zdCBkeSA9ICh5IC0gZS5jeSkgLyBlLnJ5O1xuICByZXR1cm4gZHggKiBkeCArIGR5ICogZHkgPD0gMTtcbn1cblxuLyoqIEhpdC10ZXN0IGRlZXBlc3QgVmVubiBjaGFtYmVyIGF0IGNhbnZhcyBwb2ludCAoeCwgeSkgKi9cbmV4cG9ydCBmdW5jdGlvbiBoaXRUZXN0Q2hhbWJlcihcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIGxheW91dDogR2FsbGVyeUxheW91dFxuKTogQ2hhbWJlcklkIHwgbnVsbCB7XG4gIGNvbnN0IGluUmVjdCA9IHBvaW50SW5FbGxpcHNlKHgsIHksIGxheW91dC5yZWN0KTtcbiAgY29uc3QgaW5SaG9tYiA9IHBvaW50SW5FbGxpcHNlKHgsIHksIGxheW91dC5yaG9tYik7XG4gIGlmIChpblJlY3QgJiYgaW5SaG9tYikgcmV0dXJuICdzcXVhcmUnO1xuICBpZiAoaW5SZWN0KSByZXR1cm4gJ3JlY3QnO1xuICBpZiAoaW5SaG9tYikgcmV0dXJuICdyaG9tYic7XG4gIGlmIChwb2ludEluUm91bmRlZFJlY3QoeCwgeSwgbGF5b3V0LnBhcmEpKSByZXR1cm4gJ3BhcmEnO1xuICBpZiAocG9pbnRJblJvdW5kZWRSZWN0KHgsIHksIGxheW91dC50cmFwKSkgcmV0dXJuICd0cmFwJztcbiAgaWYgKHBvaW50SW5Sb3VuZGVkUmVjdCh4LCB5LCBsYXlvdXQucXVhZCkpIHJldHVybiAncXVhZCc7XG4gIHJldHVybiBudWxsO1xufVxuXG4vKiogQ2VudGVyIGFuY2hvciBmb3IgYSBjaGFtYmVyICh1c2VkIGZvciBndWFyZCBiYWRnZXMsIGtleWJvYXJkIHRhcmdldGluZywgYW5kIHNsb3QgcGxhY2VtZW50KSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldENoYW1iZXJTbG90UG9zaXRpb24oXG4gIGNoYW1iZXJJZDogQ2hhbWJlcklkLFxuICBzbG90SW5kZXg6IG51bWJlcixcbiAgbGF5b3V0OiBHYWxsZXJ5TGF5b3V0XG4pOiBWZWMyIHtcbiAgY29uc3Qgb2Zmc2V0ID0gc2xvdEluZGV4ID09PSAwID8gMCA6IChzbG90SW5kZXggJSAyID09PSAxID8gMSA6IC0xKSAqIGxheW91dC5zaGFwZVJhZGl1cyAqIDEuMzU7XG5cbiAgc3dpdGNoIChjaGFtYmVySWQpIHtcbiAgICBjYXNlICdzcXVhcmUnOlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogbGF5b3V0LnNxdWFyZUNlbnRlci54LFxuICAgICAgICB5OiBsYXlvdXQuc3F1YXJlQ2VudGVyLnkgKyBsYXlvdXQucmVjdC5yeSAqIDAuMDggKyBvZmZzZXQgKiAwLjQ1LFxuICAgICAgfTtcbiAgICBjYXNlICdyZWN0JzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGxheW91dC5yZWN0LmN4IC0gbGF5b3V0LnJlY3QucnggKiAwLjQ0LFxuICAgICAgICB5OiBsYXlvdXQucmVjdC5jeSArIGxheW91dC5yZWN0LnJ5ICogMC4wOCArIG9mZnNldCAqIDAuNixcbiAgICAgIH07XG4gICAgY2FzZSAncmhvbWInOlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgeDogbGF5b3V0LnJob21iLmN4ICsgbGF5b3V0LnJob21iLnJ4ICogMC40NCxcbiAgICAgICAgeTogbGF5b3V0LnJob21iLmN5ICsgbGF5b3V0LnJob21iLnJ5ICogMC4wOCArIG9mZnNldCAqIDAuNixcbiAgICAgIH07XG4gICAgY2FzZSAncGFyYSc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBsYXlvdXQucGFyYS54ICsgbGF5b3V0LnBhcmEudyAqIDAuMTQgKyBzbG90SW5kZXggKiBsYXlvdXQuc2hhcGVSYWRpdXMgKiAyLjEsXG4gICAgICAgIHk6IGxheW91dC5wYXJhLnkgKyBsYXlvdXQucGFyYS5oICogMC44OCxcbiAgICAgIH07XG4gICAgY2FzZSAndHJhcCc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBsYXlvdXQudHJhcC54ICsgbGF5b3V0LnRyYXAudyAqIDAuNSxcbiAgICAgICAgeTogbGF5b3V0LnRyYXAueSArIGxheW91dC50cmFwLmggKiAwLjU4ICsgb2Zmc2V0ICogMC42NSxcbiAgICAgIH07XG4gICAgY2FzZSAncXVhZCc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBsYXlvdXQucXVhZC54ICsgbGF5b3V0LnF1YWQudyAqIDAuMTQ1ICsgc2xvdEluZGV4ICogbGF5b3V0LnNoYXBlUmFkaXVzICogMi4yLFxuICAgICAgICB5OiBsYXlvdXQucXVhZC55ICsgbGF5b3V0LnF1YWQuaCAqIDAuODQsXG4gICAgICB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDaGFtYmVyQmFkZ2VDZW50ZXIoXG4gIGNoYW1iZXJJZDogQ2hhbWJlcklkLFxuICBsYXlvdXQ6IEdhbGxlcnlMYXlvdXRcbik6IFZlYzIge1xuICByZXR1cm4gZ2V0Q2hhbWJlclNsb3RQb3NpdGlvbihjaGFtYmVySWQsIDAsIGxheW91dCk7XG59XG4iLCAiaW1wb3J0IHtcbiAgbWFrZUdlbmVyYWxRdWFkLFxuICBtYWtlSXNvc2NlbGVzVHJhcGV6b2lkLFxuICBtYWtlS2l0ZSxcbiAgbWFrZVBhcmFsbGVsb2dyYW0sXG4gIG1ha2VSZWN0YW5nbGUsXG4gIG1ha2VSaG9tYnVzLFxuICBtYWtlUmlnaHRUcmFwZXpvaWQsXG4gIG1ha2VTcXVhcmUsXG59IGZyb20gJy4vZ2VvbWV0cnknO1xuaW1wb3J0IHR5cGUgeyBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdXaW5nIG9mIEZvdW5kYXRpb25zJyxcbiAgICBzdWJ0aXRsZTogJ05lc3RlZCBHYWxsZXJpZXMnLFxuICAgIG1heE1vdmVzOiA3LFxuICAgIGd1YXJkQ291bnQ6IDAsXG4gICAgZ3VhcmRQb29sOiBbXSxcbiAgICBoaW50OiAnUGxhY2UgZWFjaCBzY3VscHR1cmUgaW4gaXRzIGRlZXBlc3QgdmFsaWQgVmVubiBjaGFtYmVyLicsXG4gICAgc2hhcGVzOiBbXG4gICAgICBtYWtlU3F1YXJlKCdsMS1zcScsIDApLFxuICAgICAgbWFrZVJlY3RhbmdsZSgnbDEtcmVjdCcsIDApLFxuICAgICAgbWFrZVBhcmFsbGVsb2dyYW0oJ2wxLXBhcmEnLCAwKSxcbiAgICAgIG1ha2VHZW5lcmFsUXVhZCgnbDEtcXVhZCcsIDApLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ1RoZSBQYXJhbGxlbCBEaXZpZGUnLFxuICAgIHN1YnRpdGxlOiAnVHJhcGV6b2lkIHZzLiBQYXJhbGxlbG9ncmFtJyxcbiAgICBtYXhNb3ZlczogOCxcbiAgICBndWFyZENvdW50OiAwLFxuICAgIGd1YXJkUG9vbDogW10sXG4gICAgaGludDogJ1RyYXBlem9pZHMgaGF2ZSBleGFjdGx5IDEgcGFyYWxsZWwgcGFpcjsgUGFyYWxsZWxvZ3JhbXMgaGF2ZSAyLicsXG4gICAgc2hhcGVzOiBbXG4gICAgICBtYWtlSXNvc2NlbGVzVHJhcGV6b2lkKCdsMi10cmFwJywgMCksXG4gICAgICBtYWtlUmhvbWJ1cygnbDItcmhvbWInLCAwKSxcbiAgICAgIG1ha2VSZWN0YW5nbGUoJ2wyLXJlY3QnLCA5MCwgeyBuYW1lOiAnVGFsbCBSZWN0YW5nbGUnIH0pLFxuICAgICAgbWFrZVNxdWFyZSgnbDItc3EnLCAwKSxcbiAgICAgIG1ha2VLaXRlKCdsMi1raXRlJywgMCksXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnUm90YXRlZCBQZXJzcGVjdGl2ZXMnLFxuICAgIHN1YnRpdGxlOiAnRGVsaWNhdGUgQXJ0aWZhY3RzJyxcbiAgICBtYXhNb3ZlczogOSxcbiAgICBndWFyZENvdW50OiAwLFxuICAgIGd1YXJkUG9vbDogW10sXG4gICAgaGludDogJ09yaWVudGF0aW9uIG5ldmVyIGNoYW5nZXMgYSBzaGFwZSEgRGVsaWNhdGUgcGllY2VzIGNyYWNrIGFmdGVyIDIgd3JvbmcgZHJvcHMuJyxcbiAgICBzaGFwZXM6IFtcbiAgICAgIG1ha2VTcXVhcmUoJ2wzLXNxNDUnLCA0NSwge1xuICAgICAgICBkZWxpY2F0ZTogdHJ1ZSxcbiAgICAgICAgbmFtZTogJ0RpYW1vbmQtVGlsdGVkIFNxdWFyZScsXG4gICAgICB9KSxcbiAgICAgIG1ha2VSaWdodFRyYXBlem9pZCgnbDMtcnRyYXAnLCAwKSxcbiAgICAgIG1ha2VSaG9tYnVzKCdsMy1yaG9tYjMwJywgMjgsIHsgbmFtZTogJ1RpbHRlZCBSaG9tYnVzJyB9KSxcbiAgICAgIG1ha2VSZWN0YW5nbGUoJ2wzLXJlY3QyNScsIC0yMiwgeyBuYW1lOiAnQW5nbGVkIFJlY3RhbmdsZScgfSksXG4gICAgICBtYWtlUGFyYWxsZWxvZ3JhbSgnbDMtcGFyYTE1JywgMTgpLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ05pZ2h0IFBhdHJvbCcsXG4gICAgc3VidGl0bGU6ICdTaGlmdGluZyBHYWxsZXJ5IEd1YXJkcycsXG4gICAgbWF4TW92ZXM6IDksXG4gICAgZ3VhcmRDb3VudDogMSxcbiAgICBndWFyZFBvb2w6IFsnc3F1YXJlJywgJ3JlY3QnLCAncmhvbWInLCAndHJhcCcsICdwYXJhJ10sXG4gICAgaGludDogJ0EgZ3VhcmQgbG9ja3MgMSBjaGFtYmVyIGVhY2ggdHVybi4gUGxhY2Ugb3RoZXIgcGllY2VzIG9yIFNoaWZ0IFBhdHJvbC4nLFxuICAgIHNoYXBlczogW1xuICAgICAgbWFrZVNxdWFyZSgnbDQtc3EnLCA0NSksXG4gICAgICBtYWtlUmhvbWJ1cygnbDQtcmhvbWInLCAwLCB7IGRlbGljYXRlOiB0cnVlIH0pLFxuICAgICAgbWFrZUlzb3NjZWxlc1RyYXBlem9pZCgnbDQtdHJhcCcsIDE4MCwgeyBuYW1lOiAnSW52ZXJ0ZWQgVHJhcGV6b2lkJyB9KSxcbiAgICAgIG1ha2VSZWN0YW5nbGUoJ2w0LXJlY3QnLCAwKSxcbiAgICAgIG1ha2VQYXJhbGxlbG9ncmFtKCdsNC1wYXJhJywgLTE1KSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdGcmFnaWxlIFN5bW1ldHJ5JyxcbiAgICBzdWJ0aXRsZTogJ1ByZWNpc2lvbiBDdXJhdGlvbicsXG4gICAgbWF4TW92ZXM6IDExLFxuICAgIGd1YXJkQ291bnQ6IDEsXG4gICAgZ3VhcmRQb29sOiBbJ3NxdWFyZScsICdyZWN0JywgJ3Job21iJywgJ3RyYXAnLCAncGFyYScsICdxdWFkJ10sXG4gICAgaGludDogJ0luc3BlY3QgYWxsIDQgYXR0cmlidXRlIGdhdGVzIGJlZm9yZSBkcm9wcGluZyBmcmFnaWxlIHNjdWxwdHVyZXMuJyxcbiAgICBzaGFwZXM6IFtcbiAgICAgIG1ha2VTcXVhcmUoJ2w1LXNxJywgNDUsIHsgZGVsaWNhdGU6IHRydWUgfSksXG4gICAgICBtYWtlUmhvbWJ1cygnbDUtcmhvbWInLCAxOCwgeyBkZWxpY2F0ZTogdHJ1ZSB9KSxcbiAgICAgIG1ha2VSaWdodFRyYXBlem9pZCgnbDUtcnRyYXAnLCA5MCwgeyBuYW1lOiAnVXByaWdodCBUcmFwZXpvaWQnIH0pLFxuICAgICAgbWFrZUtpdGUoJ2w1LWtpdGUnLCAzNSksXG4gICAgICBtYWtlUmVjdGFuZ2xlKCdsNS1yZWN0JywgOTApLFxuICAgICAgbWFrZVBhcmFsbGVsb2dyYW0oJ2w1LXBhcmEnLCAyMCksXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHRpdGxlOiAnR3JhbmQgQ3VyYXRvcmlhbCBGaW5hbGUnLFxuICAgIHN1YnRpdGxlOiAnQWxsIFNpeCBDaGFtYmVycycsXG4gICAgbWF4TW92ZXM6IDEzLFxuICAgIGd1YXJkQ291bnQ6IDIsXG4gICAgZ3VhcmRQb29sOiBbJ3NxdWFyZScsICdyZWN0JywgJ3Job21iJywgJ3RyYXAnLCAncGFyYScsICdxdWFkJ10sXG4gICAgaGludDogJ1R3byBndWFyZHMgcGF0cm9sIHRoZSBncmFuZCB3aW5nLiBSb3V0ZSBjYXJlZnVsbHkgYmVmb3JlIHRoZSBsaWdodHMgZGltIScsXG4gICAgc2hhcGVzOiBbXG4gICAgICBtYWtlU3F1YXJlKCdsNi1zcScsIDQ1LCB7IGRlbGljYXRlOiB0cnVlIH0pLFxuICAgICAgbWFrZVJlY3RhbmdsZSgnbDYtcmVjdCcsIC0xOCksXG4gICAgICBtYWtlUmhvbWJ1cygnbDYtcmhvbWInLCAzMiwgeyBkZWxpY2F0ZTogdHJ1ZSB9KSxcbiAgICAgIG1ha2VQYXJhbGxlbG9ncmFtKCdsNi1wYXJhJywgMTIpLFxuICAgICAgbWFrZUlzb3NjZWxlc1RyYXBlem9pZCgnbDYtdHJhcCcsIC0yNSksXG4gICAgICBtYWtlS2l0ZSgnbDYta2l0ZScsIC00MCksXG4gICAgICBtYWtlR2VuZXJhbFF1YWQoJ2w2LXF1YWQnLCAxNSksXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQ0hBTUJFUl9SVUxFUywgZXZhbHVhdGVQbGFjZW1lbnQsIHJvdGF0ZVZlcnRpY2VzIH0gZnJvbSAnLi9nZW9tZXRyeSc7XG5pbXBvcnQgeyBnZXRDaGFtYmVyQmFkZ2VDZW50ZXIsIHR5cGUgR2FsbGVyeUxheW91dCwgdHlwZSBSZWN0Qm94IH0gZnJvbSAnLi9sYXlvdXQnO1xuaW1wb3J0IHR5cGUge1xuICBDaGFtYmVySWQsXG4gIENvbmZldHRpUGllY2UsXG4gIER1c3RQYXJ0aWNsZSxcbiAgRmVlZGJhY2tCYW5uZXIsXG4gIFNjdWxwdHVyZUVudGl0eSxcbiAgU2hhcGVTcGVjLFxuICBWZWMyLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICBsYXlvdXQ6IEdhbGxlcnlMYXlvdXQ7XG4gIHNjdWxwdHVyZXM6IFNjdWxwdHVyZUVudGl0eVtdO1xuICBhY3RpdmVTY3VscHR1cmU6IFNjdWxwdHVyZUVudGl0eSB8IG51bGw7XG4gIGhvdmVyZWRDaGFtYmVyOiBDaGFtYmVySWQgfCBudWxsO1xuICBsb2NrZWRDaGFtYmVyczogQ2hhbWJlcklkW107XG4gIGxpZ2h0UmF0aW86IG51bWJlcjsgLy8gMC4uMSAoMSA9IGZ1bGwgZ2FsbGVyeSBicmlnaHRuZXNzLCAwID0gZGltKVxuICBwb2ludGVyOiBWZWMyO1xuICB0aW1lOiBudW1iZXI7XG4gIGJhbm5lcjogRmVlZGJhY2tCYW5uZXIgfCBudWxsO1xuICBjb25mZXR0aTogQ29uZmV0dGlQaWVjZVtdO1xuICBwYXJ0aWNsZXM6IER1c3RQYXJ0aWNsZVtdO1xuICB3aW5TcG90bGlnaHQ6IG51bWJlcjsgLy8gMC4uMVxuICBsZXZlbEhpbnQ6IHN0cmluZztcbiAgaXNDb2Fyc2VQb2ludGVyOiBib29sZWFuO1xufVxuXG5mdW5jdGlvbiBkcmF3Um91bmRlZFJlY3RQYXRoKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICByOiBudW1iZXJcbik6IHZvaWQge1xuICBjb25zdCByYWQgPSBNYXRoLm1pbihyLCB3ICogMC41LCBoICogMC41KTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHggKyByYWQsIHkpO1xuICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcmFkKTtcbiAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHJhZCk7XG4gIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcmFkKTtcbiAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByYWQpO1xuICBjdHguY2xvc2VQYXRoKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJHYWxsZXJ5KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZVxuKTogdm9pZCB7XG4gIGNvbnN0IHsgbGF5b3V0LCB0aW1lIH0gPSBzdGF0ZTtcbiAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSBsYXlvdXQ7XG5cbiAgLy8gMS4gV2FybSB0cmF2ZXJ0aW5lIGdhbGxlcnkgZmxvb3JcbiAgY29uc3QgYmdHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjZjdmM2VjJyk7XG4gIGJnR3JhZC5hZGRDb2xvclN0b3AoMC41LCAnI2YyZWNlMScpO1xuICBiZ0dyYWQuYWRkQ29sb3JTdG9wKDEsICcjZWFlMmQ0Jyk7XG4gIGN0eC5maWxsU3R5bGUgPSBiZ0dyYWQ7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICAvLyBTdWJ0bGUgYXJjaGl0ZWN0dXJhbCBzdG9uZSB0aWxlIGdyaWRcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTY1LCAxNDYsIDExNCwgMC4xMyknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgY29uc3QgdGlsZVN0ZXAgPSBsYXlvdXQuY29tcGFjdCA/IDQyIDogNTY7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgZ3ggPSB0aWxlU3RlcDsgZ3ggPCB3aWR0aDsgZ3ggKz0gdGlsZVN0ZXApIHtcbiAgICBjdHgubW92ZVRvKGd4LCAwKTtcbiAgICBjdHgubGluZVRvKGd4LCBoZWlnaHQpO1xuICB9XG4gIGZvciAobGV0IGd5ID0gdGlsZVN0ZXA7IGd5IDwgaGVpZ2h0OyBneSArPSB0aWxlU3RlcCkge1xuICAgIGN0eC5tb3ZlVG8oMCwgZ3kpO1xuICAgIGN0eC5saW5lVG8od2lkdGgsIGd5KTtcbiAgfVxuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gMi4gTWFyYmxlIFBlZGVzdGFsIERvY2tcbiAgZHJhd1BlZGVzdGFsRG9jayhjdHgsIHN0YXRlKTtcblxuICAvLyAzLiBDb25jZW50cmljIE5lc3RlZCBWZW5uIEdhbGxlcmllc1xuICBkcmF3VmVubkNoYW1iZXJzKGN0eCwgc3RhdGUpO1xuXG4gIC8vIDQuIFBsYWNlZCBTY3VscHR1cmVzIGZpcnN0LCB0aGVuIHJlc3RpbmcgcGVkZXN0YWwgc2N1bHB0dXJlcywgdGhlbiBsaWZ0ZWQgYWN0aXZlIHNjdWxwdHVyZSBvbiB0b3BcbiAgY29uc3QgcGxhY2VkID0gc3RhdGUuc2N1bHB0dXJlcy5maWx0ZXIoKHMpID0+IHMucGxhY2VkQ2hhbWJlciAhPT0gbnVsbCk7XG4gIGNvbnN0IHJlc3RpbmcgPSBzdGF0ZS5zY3VscHR1cmVzLmZpbHRlcihcbiAgICAocykgPT4gcy5wbGFjZWRDaGFtYmVyID09PSBudWxsICYmIHMgIT09IHN0YXRlLmFjdGl2ZVNjdWxwdHVyZVxuICApO1xuXG4gIGZvciAoY29uc3QgcyBvZiBwbGFjZWQpIHtcbiAgICBkcmF3U2N1bHB0dXJlKGN0eCwgcywgbGF5b3V0LnNoYXBlUmFkaXVzICogMC45LCBmYWxzZSwgdGltZSk7XG4gIH1cbiAgZm9yIChjb25zdCBzIG9mIHJlc3RpbmcpIHtcbiAgICBkcmF3U2N1bHB0dXJlKGN0eCwgcywgbGF5b3V0LnNoYXBlUmFkaXVzLCBmYWxzZSwgdGltZSk7XG4gIH1cblxuICAvLyA1LiBFbmVyZ3kgRHJhaW4gQ2xvY2s6IGFtYmllbnQgZGltbWluZyBvdmVybGF5IHdpdGggbXVzZXVtIHNwb3RsaWdodCBhcm91bmQgYWN0aXZlIGFyZWFcbiAgZHJhd0xpZ2h0aW5nT3ZlcmxheShjdHgsIHN0YXRlKTtcblxuICAvLyA2LiBBY3RpdmUvZHJhZ2dlZCBzY3VscHR1cmUgcmVuZGVyZWQgYWJvdmUgbGlnaHRpbmcgdmVpbCBzbyBpdCBnbGVhbXMgdW5kZXIgdGhlIHNwb3RsaWdodFxuICBpZiAoc3RhdGUuYWN0aXZlU2N1bHB0dXJlKSB7XG4gICAgZHJhd1NjdWxwdHVyZShjdHgsIHN0YXRlLmFjdGl2ZVNjdWxwdHVyZSwgbGF5b3V0LnNoYXBlUmFkaXVzICogMS4wOCwgdHJ1ZSwgdGltZSk7XG4gIH1cblxuICAvLyA3LiBEdXN0IHBhcnRpY2xlcyAmIGNlbGVicmF0b3J5IGNvbmZldHRpXG4gIGRyYXdQYXJ0aWNsZXMoY3R4LCBzdGF0ZS5wYXJ0aWNsZXMpO1xuICBkcmF3Q29uZmV0dGkoY3R4LCBzdGF0ZS5jb25mZXR0aSk7XG5cbiAgLy8gOC4gTGl2ZSBBdHRyaWJ1dGUgR2F0ZSBTdHJpcCAoYWx3YXlzIGNyaXNwIGFib3ZlIGxpZ2h0aW5nKVxuICBkcmF3QXR0cmlidXRlR2F0ZVN0cmlwKGN0eCwgc3RhdGUpO1xuXG4gIC8vIDkuIEZsb2F0aW5nIEZlZWRiYWNrIEJhbm5lclxuICBpZiAoc3RhdGUuYmFubmVyKSB7XG4gICAgZHJhd0ZlZWRiYWNrQmFubmVyKGN0eCwgc3RhdGUuYmFubmVyLCBsYXlvdXQpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGRyYXdQZWRlc3RhbERvY2soXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlXG4pOiB2b2lkIHtcbiAgY29uc3QgeyBsYXlvdXQsIHNjdWxwdHVyZXMsIGFjdGl2ZVNjdWxwdHVyZSB9ID0gc3RhdGU7XG4gIGNvbnN0IHsgZG9jayB9ID0gbGF5b3V0O1xuXG4gIC8vIE1hcmJsZSBnYWxsZXJ5IHBsaW50aCBwYW5lbFxuICBjdHguc2F2ZSgpO1xuICBkcmF3Um91bmRlZFJlY3RQYXRoKGN0eCwgZG9jay54LCBkb2NrLnksIGRvY2sudywgZG9jay5oLCAxNik7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTMsIDI1MCwgMjQ1LCAwLjg2KSc7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE4NCwgMTM4LCA1OSwgMC4zNCknO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gRG9jayBoZWFkaW5nXG4gIGN0eC5maWxsU3R5bGUgPSAnIzVjNTM0NCc7XG4gIGN0eC5mb250ID0gYDcwMCAke2xheW91dC5jb21wYWN0ID8gMTIgOiAxM31weCBTcGVjdHJhbE11c2V1bSwgR2VvcmdpYSwgc2VyaWZgO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgY3R4LmZpbGxUZXh0KFxuICAgICdTQ1VMUFRVUkUgUEVERVNUQUxTJyxcbiAgICBkb2NrLnggKyBkb2NrLncgKiAwLjUsXG4gICAgZG9jay55ICsgKGxheW91dC5jb21wYWN0ID8gMTQgOiAxOClcbiAgKTtcblxuICAvLyBEcmF3IGVhY2ggbWFyYmxlIHBlZGVzdGFsXG4gIGNvbnN0IHsgdzogcHcsIGg6IHBoIH0gPSBsYXlvdXQucGVkZXN0YWxTaXplO1xuICBzY3VscHR1cmVzLmZvckVhY2goKHNjLCBpZHgpID0+IHtcbiAgICBjb25zdCBwb3MgPSBsYXlvdXQucGVkZXN0YWxzW2lkeF07XG4gICAgaWYgKCFwb3MpIHJldHVybjtcbiAgICBjb25zdCBpc1NlbGVjdGVkID0gc2MgPT09IGFjdGl2ZVNjdWxwdHVyZTtcbiAgICBjb25zdCBpc1BsYWNlZCA9IHNjLnBsYWNlZENoYW1iZXIgIT09IG51bGw7XG5cbiAgICBjb25zdCBweCA9IHBvcy54IC0gcHcgKiAwLjU7XG4gICAgY29uc3QgcHkgPSBwb3MueSAtIHBoICogMC41O1xuXG4gICAgLy8gUGVkZXN0YWwgc2hhZG93XG4gICAgY3R4LnNhdmUoKTtcbiAgICBkcmF3Um91bmRlZFJlY3RQYXRoKGN0eCwgcHggKyAyLCBweSArIDQsIHB3LCBwaCwgMTIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzMCwgMjYsIDIwLCAwLjA4KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEJldmVsZWQgYWxhYmFzdGVyIG1hcmJsZSBibG9ja1xuICAgIGNvbnN0IHBlZEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQocHgsIHB5LCBweCwgcHkgKyBwaCk7XG4gICAgaWYgKGlzUGxhY2VkKSB7XG4gICAgICBwZWRHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2VmZWFlMCcpO1xuICAgICAgcGVkR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNlNmRmZDMnKTtcbiAgICB9IGVsc2UgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgIHBlZEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZGY3Jyk7XG4gICAgICBwZWRHcmFkLmFkZENvbG9yU3RvcCgxLCAnI2Y3ZWNjZicpO1xuICAgIH0gZWxzZSB7XG4gICAgICBwZWRHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmZmZicpO1xuICAgICAgcGVkR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNmMmVjZTEnKTtcbiAgICB9XG4gICAgZHJhd1JvdW5kZWRSZWN0UGF0aChjdHgsIHB4LCBweSwgcHcsIHBoLCAxMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHBlZEdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5saW5lV2lkdGggPSBpc1NlbGVjdGVkID8gMiA6IDEuMjU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNTZWxlY3RlZFxuICAgICAgPyAnI2I4OGEzYidcbiAgICAgIDogc2Muc3BlYy5kZWxpY2F0ZSAmJiAhaXNQbGFjZWRcbiAgICAgID8gJ3JnYmEoMjAwLCA3NSwgNDksIDAuNSknXG4gICAgICA6ICdyZ2JhKDE2NSwgMTQ4LCAxMjAsIDAuNDIpJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBTdWJ0bGUgYnJhc3MgaW5uZXIgcGxhcXVlIHJpbVxuICAgIGRyYXdSb3VuZGVkUmVjdFBhdGgoY3R4LCBweCArIDQsIHB5ICsgNCwgcHcgLSA4LCBwaCAtIDgsIDgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAwLjg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTg0LCAxMzgsIDU5LCAwLjIyKSc7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gRGVsaWNhdGUgYmFkZ2UgJiBjcmFjayBpbmRpY2F0b3JzXG4gICAgaWYgKHNjLnNwZWMuZGVsaWNhdGUgJiYgIWlzUGxhY2VkKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2MuY3JhY2tzID4gMCA/ICcjYzg0YjMxJyA6ICcjYjg2YjM1JztcbiAgICAgIGN0eC5mb250ID0gYDQwMCAke2xheW91dC5jb21wYWN0ID8gOSA6IDEwfXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgICBjdHguZmlsbFRleHQoXG4gICAgICAgIHNjLmNyYWNrcyA+IDAgPyAnQ1JBQ0tFRCEnIDogJ0ZSQUdJTEUnLFxuICAgICAgICBweCArIHB3IC0gNixcbiAgICAgICAgcHkgKyA1XG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIENoZWNrbWFyayBvbiBlbXB0eSBwZWRlc3RhbCBvbmNlIHBsYWNlZFxuICAgIGlmIChpc1BsYWNlZCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQzLCAxMjIsIDEyMCwgMC41NSknO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7bGF5b3V0LmNvbXBhY3QgPyAxNCA6IDE2fXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdcdTI3MTMnLCBwb3MueCwgcG9zLnkpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH0pO1xuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdWZW5uQ2hhbWJlcnMoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlXG4pOiB2b2lkIHtcbiAgY29uc3QgeyBsYXlvdXQsIGhvdmVyZWRDaGFtYmVyLCBsb2NrZWRDaGFtYmVycywgYWN0aXZlU2N1bHB0dXJlLCB0aW1lIH0gPSBzdGF0ZTtcbiAgY29uc3QgY29tcGFjdCA9IGxheW91dC5jb21wYWN0O1xuXG4gIGNvbnN0IGV2YWxGb3JIb3ZlciA9XG4gICAgYWN0aXZlU2N1bHB0dXJlICYmIGhvdmVyZWRDaGFtYmVyXG4gICAgICA/IGV2YWx1YXRlUGxhY2VtZW50KGFjdGl2ZVNjdWxwdHVyZS5zcGVjLCBob3ZlcmVkQ2hhbWJlcilcbiAgICAgIDogbnVsbDtcblxuICBjb25zdCBpc0xvY2tlZCA9IChpZDogQ2hhbWJlcklkKSA9PiBsb2NrZWRDaGFtYmVycy5pbmNsdWRlcyhpZCk7XG5cbiAgLy8gSGVscGVyIHRvIGdldCBzdHJva2UgY29sb3IgYmFzZWQgb24gaG92ZXIvbG9jayBzdGF0ZVxuICBjb25zdCBjaGFtYmVyU3R5bGUgPSAoaWQ6IENoYW1iZXJJZCkgPT4ge1xuICAgIGNvbnN0IHJ1bGUgPSBDSEFNQkVSX1JVTEVTW2lkXTtcbiAgICBjb25zdCBob3ZlcmVkID0gaG92ZXJlZENoYW1iZXIgPT09IGlkICYmIGFjdGl2ZVNjdWxwdHVyZSAhPT0gbnVsbDtcbiAgICBjb25zdCBsb2NrZWQgPSBpc0xvY2tlZChpZCk7XG4gICAgbGV0IGZpbGwgPSBydWxlLmZpbGxSZ2JhO1xuICAgIGxldCBzdHJva2UgPSBydWxlLmJvcmRlclJnYmE7XG4gICAgbGV0IGxpbmVXaWR0aCA9IDI7XG5cbiAgICBpZiAobG9ja2VkKSB7XG4gICAgICBmaWxsID0gJ3JnYmEoMTQ1LCA1OCwgNTIsIDAuMTQpJztcbiAgICAgIHN0cm9rZSA9ICdyZ2JhKDE3NiwgNTYsIDQ2LCAwLjgyKSc7XG4gICAgICBsaW5lV2lkdGggPSAyLjQ7XG4gICAgfSBlbHNlIGlmIChob3ZlcmVkICYmIGV2YWxGb3JIb3Zlcikge1xuICAgICAgbGluZVdpZHRoID0gMy4yO1xuICAgICAgaWYgKGV2YWxGb3JIb3Zlci5pc0RlZXBlc3QpIHtcbiAgICAgICAgc3Ryb2tlID0gJyMxZTdhNjgnO1xuICAgICAgICBmaWxsID0gJ3JnYmEoNzIsIDE4NCwgMTY2LCAwLjI4KSc7XG4gICAgICB9IGVsc2UgaWYgKGV2YWxGb3JIb3Zlci52YWxpZCkge1xuICAgICAgICBzdHJva2UgPSAnI2M3OGEyMic7XG4gICAgICAgIGZpbGwgPSAncmdiYSgyMzUsIDE5NCwgOTYsIDAuMzApJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0cm9rZSA9ICcjYzg0YjMxJztcbiAgICAgICAgZmlsbCA9ICdyZ2JhKDIxOCwgOTIsIDcwLCAwLjI0KSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgZmlsbCwgc3Ryb2tlLCBsaW5lV2lkdGgsIGxvY2tlZCwgaG92ZXJlZCB9O1xuICB9O1xuXG4gIC8vIC0tLSAxLiBRVUFEUklMQVRFUkFMIChPdXRlciBXaW5nKSAtLS1cbiAge1xuICAgIGNvbnN0IHN0ID0gY2hhbWJlclN0eWxlKCdxdWFkJyk7XG4gICAgZHJhd1JvdW5kZWRSZWN0UGF0aChcbiAgICAgIGN0eCxcbiAgICAgIGxheW91dC5xdWFkLngsXG4gICAgICBsYXlvdXQucXVhZC55LFxuICAgICAgbGF5b3V0LnF1YWQudyxcbiAgICAgIGxheW91dC5xdWFkLmgsXG4gICAgICBsYXlvdXQucXVhZC5yYWRpdXNcbiAgICApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdC5maWxsO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHN0LmxpbmVXaWR0aDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdC5zdHJva2U7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGFiZWwgYXQgdG9wLWxlZnRcbiAgICBjdHguZmlsbFN0eWxlID0gJyMzYzQ1NTInO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMyA6IDE2fXB4IFNwZWN0cmFsTXVzZXVtLCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KCdRVUFEUklMQVRFUkFMJywgbGF5b3V0LnF1YWQueCArIDE2LCBsYXlvdXQucXVhZC55ICsgMTApO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNjI2ZDdkJztcbiAgICBjdHguZm9udCA9IGA0MDAgJHtjb21wYWN0ID8gMTAgOiAxMn1weCBWYXJlbGFHYWxsZXJ5LCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICAnNCBzdHJhaWdodCBzaWRlcycsXG4gICAgICBsYXlvdXQucXVhZC54ICsgMTYsXG4gICAgICBsYXlvdXQucXVhZC55ICsgKGNvbXBhY3QgPyAyNSA6IDI5KVxuICAgICk7XG4gIH1cblxuICAvLyAtLS0gMi4gVFJBUEVaT0lEIChMZWZ0IHN1Yi13aW5nIGluc2lkZSBRdWFkKSAtLS1cbiAge1xuICAgIGNvbnN0IHN0ID0gY2hhbWJlclN0eWxlKCd0cmFwJyk7XG4gICAgZHJhd1JvdW5kZWRSZWN0UGF0aChcbiAgICAgIGN0eCxcbiAgICAgIGxheW91dC50cmFwLngsXG4gICAgICBsYXlvdXQudHJhcC55LFxuICAgICAgbGF5b3V0LnRyYXAudyxcbiAgICAgIGxheW91dC50cmFwLmgsXG4gICAgICBsYXlvdXQudHJhcC5yYWRpdXNcbiAgICApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzdC5maWxsO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LmxpbmVXaWR0aCA9IHN0LmxpbmVXaWR0aDtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdC5zdHJva2U7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2Q0OTE2JztcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTIgOiAxNX1weCBTcGVjdHJhbE11c2V1bSwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxUZXh0KFxuICAgICAgJ1RSQVBFWk9JRCcsXG4gICAgICBsYXlvdXQudHJhcC54ICsgbGF5b3V0LnRyYXAudyAqIDAuNSxcbiAgICAgIGxheW91dC50cmFwLnkgKyAxMFxuICAgICk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyM4ZjVlMmMnO1xuICAgIGN0eC5mb250ID0gYDQwMCAke2NvbXBhY3QgPyAxMCA6IDExfXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgICcxIHBhcmFsbGVsIHBhaXInLFxuICAgICAgbGF5b3V0LnRyYXAueCArIGxheW91dC50cmFwLncgKiAwLjUsXG4gICAgICBsYXlvdXQudHJhcC55ICsgKGNvbXBhY3QgPyAyNSA6IDI5KVxuICAgICk7XG4gIH1cblxuICAvLyAtLS0gMy4gUEFSQUxMRUxPR1JBTSAoUmlnaHQgbWFpbiBzdWItd2luZyBpbnNpZGUgUXVhZCkgLS0tXG4gIHtcbiAgICBjb25zdCBzdCA9IGNoYW1iZXJTdHlsZSgncGFyYScpO1xuICAgIGRyYXdSb3VuZGVkUmVjdFBhdGgoXG4gICAgICBjdHgsXG4gICAgICBsYXlvdXQucGFyYS54LFxuICAgICAgbGF5b3V0LnBhcmEueSxcbiAgICAgIGxheW91dC5wYXJhLncsXG4gICAgICBsYXlvdXQucGFyYS5oLFxuICAgICAgbGF5b3V0LnBhcmEucmFkaXVzXG4gICAgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3QuZmlsbDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSBzdC5saW5lV2lkdGg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Quc3Ryb2tlO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFmNTI3Myc7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDEyIDogMTV9cHggU3BlY3RyYWxNdXNldW0sIEdlb3JnaWEsIHNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dChcbiAgICAgICdQQVJBTExFTE9HUkFNJyxcbiAgICAgIGxheW91dC5wYXJhLnggKyBsYXlvdXQucGFyYS53ICogMC41LFxuICAgICAgbGF5b3V0LnBhcmEueSArIDlcbiAgICApO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzg2YThhJztcbiAgICBjdHguZm9udCA9IGA0MDAgJHtjb21wYWN0ID8gMTAgOiAxMX1weCBWYXJlbGFHYWxsZXJ5LCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFRleHQoXG4gICAgICAnMiBwYWlycyBvZiBwYXJhbGxlbCBzaWRlcycsXG4gICAgICBsYXlvdXQucGFyYS54ICsgbGF5b3V0LnBhcmEudyAqIDAuNSxcbiAgICAgIGxheW91dC5wYXJhLnkgKyAoY29tcGFjdCA/IDIzIDogMjcpXG4gICAgKTtcbiAgfVxuXG4gIC8vIC0tLSA0LiBSRUNUQU5HTEUgRWxsaXBzZSAoTGVmdCBpbnNpZGUgUGFyYWxsZWxvZ3JhbSkgLS0tXG4gIHtcbiAgICBjb25zdCBzdCA9IGNoYW1iZXJTdHlsZSgncmVjdCcpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZShcbiAgICAgIGxheW91dC5yZWN0LmN4LFxuICAgICAgbGF5b3V0LnJlY3QuY3ksXG4gICAgICBsYXlvdXQucmVjdC5yeCxcbiAgICAgIGxheW91dC5yZWN0LnJ5LFxuICAgICAgMCxcbiAgICAgIDAsXG4gICAgICBNYXRoLlBJICogMlxuICAgICk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHN0LmZpbGw7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gc3QubGluZVdpZHRoO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0LnN0cm9rZTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyAtLS0gNS4gUkhPTUJVUyBFbGxpcHNlIChSaWdodCBpbnNpZGUgUGFyYWxsZWxvZ3JhbSkgLS0tXG4gIHtcbiAgICBjb25zdCBzdCA9IGNoYW1iZXJTdHlsZSgncmhvbWInKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoXG4gICAgICBsYXlvdXQucmhvbWIuY3gsXG4gICAgICBsYXlvdXQucmhvbWIuY3ksXG4gICAgICBsYXlvdXQucmhvbWIucngsXG4gICAgICBsYXlvdXQucmhvbWIucnksXG4gICAgICAwLFxuICAgICAgMCxcbiAgICAgIE1hdGguUEkgKiAyXG4gICAgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3QuZmlsbDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSBzdC5saW5lV2lkdGg7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Quc3Ryb2tlO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIC0tLSA2LiBTUVVBUkUgSW50ZXJzZWN0aW9uIExlbnMgKENsaXBwZWQgaW50ZXJzZWN0aW9uIG9mIFJlY3QgJiBSaG9tYikgLS0tXG4gIHtcbiAgICBjb25zdCBzdCA9IGNoYW1iZXJTdHlsZSgnc3F1YXJlJyk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoXG4gICAgICBsYXlvdXQucmVjdC5jeCxcbiAgICAgIGxheW91dC5yZWN0LmN5LFxuICAgICAgbGF5b3V0LnJlY3QucngsXG4gICAgICBsYXlvdXQucmVjdC5yeSxcbiAgICAgIDAsXG4gICAgICAwLFxuICAgICAgTWF0aC5QSSAqIDJcbiAgICApO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoXG4gICAgICBsYXlvdXQucmhvbWIuY3gsXG4gICAgICBsYXlvdXQucmhvbWIuY3ksXG4gICAgICBsYXlvdXQucmhvbWIucngsXG4gICAgICBsYXlvdXQucmhvbWIucnksXG4gICAgICAwLFxuICAgICAgMCxcbiAgICAgIE1hdGguUEkgKiAyXG4gICAgKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3QuZmlsbDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSBzdC5saW5lV2lkdGggKyAwLjY7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Quc3Ryb2tlO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gQ3Jpc3AgbGFiZWxzIGZvciBSZWN0YW5nbGUsIFJob21idXMsIFNxdWFyZSAoZHJhd24gYWZ0ZXIgZmlsbHMgc28gbmV2ZXIgb2NjbHVkZWQpXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuXG4gIC8vIFJlY3RhbmdsZSBsYWJlbCAobGVmdCBjcmVzY2VudClcbiAgY29uc3QgcmVjdExhYmVsWCA9IGxheW91dC5yZWN0LmN4IC0gbGF5b3V0LnJlY3QucnggKiAwLjQ0O1xuICBjb25zdCBlbGxpcHNlTGFiZWxZID0gbGF5b3V0LnJlY3QuY3kgLSBsYXlvdXQucmVjdC5yeSAqIDAuNzI7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzE4NTQ1Mic7XG4gIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDE0fXB4IFNwZWN0cmFsTXVzZXVtLCBHZW9yZ2lhLCBzZXJpZmA7XG4gIGN0eC5maWxsVGV4dCgnUkVDVEFOR0xFJywgcmVjdExhYmVsWCwgZWxsaXBzZUxhYmVsWSk7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzI1NmM2OSc7XG4gIGN0eC5mb250ID0gYDQwMCAke2NvbXBhY3QgPyA5IDogMTF9cHggVmFyZWxhR2FsbGVyeSwgc2Fucy1zZXJpZmA7XG4gIGN0eC5maWxsVGV4dCgnNCByaWdodCBhbmdsZXMnLCByZWN0TGFiZWxYLCBlbGxpcHNlTGFiZWxZICsgKGNvbXBhY3QgPyAxNCA6IDE4KSk7XG5cbiAgLy8gUmhvbWJ1cyBsYWJlbCAocmlnaHQgY3Jlc2NlbnQpXG4gIGNvbnN0IHJob21iTGFiZWxYID0gbGF5b3V0LnJob21iLmN4ICsgbGF5b3V0LnJob21iLnJ4ICogMC40NDtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjNWMzNDYzJztcbiAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTR9cHggU3BlY3RyYWxNdXNldW0sIEdlb3JnaWEsIHNlcmlmYDtcbiAgY3R4LmZpbGxUZXh0KCdSSE9NQlVTJywgcmhvbWJMYWJlbFgsIGVsbGlwc2VMYWJlbFkpO1xuICBjdHguZmlsbFN0eWxlID0gJyM3MzQ0N2EnO1xuICBjdHguZm9udCA9IGA0MDAgJHtjb21wYWN0ID8gOSA6IDExfXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICBjdHguZmlsbFRleHQoJzQgZXF1YWwgc2lkZXMnLCByaG9tYkxhYmVsWCwgZWxsaXBzZUxhYmVsWSArIChjb21wYWN0ID8gMTQgOiAxOCkpO1xuXG4gIC8vIFNxdWFyZSBsYWJlbCAoY2VudGVyIGxlbnMpXG4gIGNvbnN0IHNxTGFiZWxZID0gbGF5b3V0LnNxdWFyZUNlbnRlci55IC0gbGF5b3V0LnJlY3QucnkgKiAwLjYyO1xuICBjdHguZmlsbFN0eWxlID0gJyM3NTUzMTInO1xuICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTIgOiAxNX1weCBTcGVjdHJhbE11c2V1bSwgR2VvcmdpYSwgc2VyaWZgO1xuICBjdHguZmlsbFRleHQoJ1NRVUFSRScsIGxheW91dC5zcXVhcmVDZW50ZXIueCwgc3FMYWJlbFkpO1xuICBjdHguZmlsbFN0eWxlID0gJyM4YzY3MWUnO1xuICBjdHguZm9udCA9IGA0MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICBjdHguZmlsbFRleHQoJzkwXHUwMEIwICYgZXF1YWwnLCBsYXlvdXQuc3F1YXJlQ2VudGVyLngsIHNxTGFiZWxZICsgKGNvbXBhY3QgPyAxNCA6IDE4KSk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gLS0tIDcuIFNoaWZ0aW5nIEdhbGxlcnkgR3VhcmQgTG9jayBCYWRnZXMgLS0tXG4gIGZvciAoY29uc3QgbG9ja2VkSWQgb2YgbG9ja2VkQ2hhbWJlcnMpIHtcbiAgICBjb25zdCBwb3MgPSBnZXRDaGFtYmVyQmFkZ2VDZW50ZXIobG9ja2VkSWQsIGxheW91dCk7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aW1lICogNC41KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gU3VidGxlIGNyaW1zb24gdmVsdmV0LXJvcGUgcmluZ1xuICAgIGNvbnN0IGJhZGdlUiA9IGNvbXBhY3QgPyAxOCA6IDIzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgYmFkZ2VSICsgNCArIHB1bHNlICogMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDE5NiwgNjIsIDUwLCAkezAuMzUgKyBwdWxzZSAqIDAuMjV9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LnNldExpbmVEYXNoKFs1LCA0XSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBCcmFzcy1yaW1tZWQgY3JpbXNvbiBwYXRyb2wgbWVkYWxsaW9uXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCBiYWRnZVIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTgyLCA1MiwgNDIsIDAuOTIpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjJkNDhmJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNaW5pbWFsaXN0IGxvY2sgLyBzaGllbGQgZ2x5cGhcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY5ZWUnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDExfXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KCdHVUFSRCcsIHBvcy54LCBwb3MueSAtIDQpO1xuICAgIGN0eC5mb250ID0gYDQwMCAke2NvbXBhY3QgPyA4IDogOX1weCBWYXJlbGFHYWxsZXJ5LCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmOGRmYWQnO1xuICAgIGN0eC5maWxsVGV4dCgnTE9DS0VEJywgcG9zLngsIHBvcy55ICsgNyk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3U2N1bHB0dXJlKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgZW50aXR5OiBTY3VscHR1cmVFbnRpdHksXG4gIHJhZGl1czogbnVtYmVyLFxuICBpc0xpZnRlZDogYm9vbGVhbixcbiAgdGltZTogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgeyBzcGVjIH0gPSBlbnRpdHk7XG4gIGNvbnN0IHNoYWtlWCA9XG4gICAgZW50aXR5LnNoYWtlVGltZXIgPiAwXG4gICAgICA/IE1hdGguc2luKGVudGl0eS5zaGFrZVRpbWVyICogNTIpICogNyAqIChlbnRpdHkuc2hha2VUaW1lciAvIDAuMzUpXG4gICAgICA6IDA7XG4gIGNvbnN0IGN4ID0gZW50aXR5LnggKyBzaGFrZVg7XG4gIGNvbnN0IGN5ID0gZW50aXR5LnkgLSBlbnRpdHkubGlmdCAqIDEwO1xuXG4gIGNvbnN0IHZlcnRzID0gcm90YXRlVmVydGljZXMoc3BlYy52ZXJ0aWNlcywgc3BlYy5yb3RhdGlvbkRlZykubWFwKCh2KSA9PiAoe1xuICAgIHg6IGN4ICsgdi54ICogcmFkaXVzICogZW50aXR5LnNjYWxlLFxuICAgIHk6IGN5ICsgdi55ICogcmFkaXVzICogZW50aXR5LnNjYWxlLFxuICB9KSk7XG5cbiAgY3R4LnNhdmUoKTtcblxuICAvLyBHb2xkZW4gcGxhY2VtZW50IGdsb3cgcmluZ1xuICBpZiAoZW50aXR5Lmdsb3dUaW1lciA+IDApIHtcbiAgICBjb25zdCBnID0gZW50aXR5Lmdsb3dUaW1lciAvIDAuOTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHJhZGl1cyAqICgxLjIgKyAoMSAtIGcpICogMC41KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDIxOCwgMTY4LCA2MiwgJHtnICogMC43NX0pYDtcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBEcm9wIHNoYWRvdyAoc2hpZnRzIGRvd253YXJkIGFzIHNjdWxwdHVyZSBsaWZ0cylcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICB2ZXJ0cy5mb3JFYWNoKCh2LCBpKSA9PiB7XG4gICAgY29uc3Qgc3ggPSB2LnggKyAoaXNMaWZ0ZWQgPyA2IDogMik7XG4gICAgY29uc3Qgc3kgPSB2LnkgKyAoaXNMaWZ0ZWQgPyAxNCA6IDQpO1xuICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHN4LCBzeSk7XG4gICAgZWxzZSBjdHgubGluZVRvKHN4LCBzeSk7XG4gIH0pO1xuICBjdHguY2xvc2VQYXRoKCk7XG4gIGN0eC5maWxsU3R5bGUgPSBpc0xpZnRlZFxuICAgID8gJ3JnYmEoMjIsIDI2LCAzMywgMC4yNCknXG4gICAgOiAncmdiYSgyMiwgMjYsIDMzLCAwLjE0KSc7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gUG9seWdvbiBzY3VscHR1cmUgYm9keSB3aXRoIHN1YnRsZSBtdXNldW0gc2hlZW4gZ3JhZGllbnRcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICB2ZXJ0cy5mb3JFYWNoKCh2LCBpKSA9PiB7XG4gICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8odi54LCB2LnkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh2LngsIHYueSk7XG4gIH0pO1xuICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChcbiAgICBjeCAtIHJhZGl1cyxcbiAgICBjeSAtIHJhZGl1cyxcbiAgICBjeCArIHJhZGl1cyxcbiAgICBjeSArIHJhZGl1c1xuICApO1xuICBncmFkLmFkZENvbG9yU3RvcCgwLCBsaWdodGVuSGV4KHNwZWMuZmlsbENvbG9yLCAwLjE4KSk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDEsIHNwZWMuZmlsbENvbG9yKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gIGN0eC5maWxsKCk7XG5cbiAgY3R4LmxpbmVXaWR0aCA9IGlzTGlmdGVkID8gMi44IDogMjtcbiAgY3R4LnN0cm9rZVN0eWxlID0gaXNMaWZ0ZWQgPyAnIzFmMjQyYycgOiBzcGVjLnN0cm9rZUNvbG9yO1xuICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gRGVsaWNhdGUgZmlsaWdyZWUgaW5uZXIgb3V0bGluZSArIGNyYWNrIGxpbmVzIGlmIGNyYWNrZWRcbiAgaWYgKHNwZWMuZGVsaWNhdGUpIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9XG4gICAgICBlbnRpdHkuY3JhY2tzID4gMFxuICAgICAgICA/ICdyZ2JhKDIwMCwgNDgsIDM2LCAwLjkpJ1xuICAgICAgICA6IGByZ2JhKDI1NSwgMjUwLCAyNDAsICR7MC41NSArIDAuMjUgKiBNYXRoLnNpbih0aW1lICogMyl9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGlmIChlbnRpdHkuY3JhY2tzID49IDEpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSByYWRpdXMgKiAwLjQ1LCBjeSAtIHJhZGl1cyAqIDAuMjgpO1xuICAgICAgY3R4LmxpbmVUbyhjeCAtIHJhZGl1cyAqIDAuMDgsIGN5ICsgcmFkaXVzICogMC4wNSk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgcmFkaXVzICogMC4zNiwgY3kgLSByYWRpdXMgKiAwLjEyKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSByYWRpdXMgKiAwLjA4LCBjeSArIHJhZGl1cyAqIDAuMDUpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIHJhZGl1cyAqIDAuMTIsIGN5ICsgcmFkaXVzICogMC40KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjM2IxNTEwJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvLyBDcmlzcCBHZW9tZXRyaWMgTWFya2luZ3MgKHJpZ2h0LWFuZ2xlIGJveGVzLCBjb25ncnVlbmNlIHRpY2tzLCBwYXJhbGxlbCBjaGV2cm9ucylcbiAgZHJhd0dlb21ldHJ5TWFya2luZ3MoY3R4LCBzcGVjLCB2ZXJ0cywgaXNMaWZ0ZWQgPyAxLjAgOiAwLjgyKTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3R2VvbWV0cnlNYXJraW5ncyhcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHNwZWM6IFNoYXBlU3BlYyxcbiAgdmVydHM6IFZlYzJbXSxcbiAgYWxwaGE6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IG4gPSB2ZXJ0cy5sZW5ndGg7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuXG4gIC8vIDEuIFJpZ2h0LWFuZ2xlIHNxdWFyZSBpbmRpY2F0b3JzIGF0IDkwLWRlZ3JlZSB2ZXJ0aWNlc1xuICBmb3IgKGNvbnN0IHZpIG9mIHNwZWMucmlnaHRBbmdsZUluZGljZXMpIHtcbiAgICBjb25zdCBwcmV2ID0gdmVydHNbKHZpIC0gMSArIG4pICUgbl07XG4gICAgY29uc3QgY3VyciA9IHZlcnRzW3ZpXTtcbiAgICBjb25zdCBuZXh0ID0gdmVydHNbKHZpICsgMSkgJSBuXTtcblxuICAgIGNvbnN0IHUxID0gdW5pdFZlYyhwcmV2LnggLSBjdXJyLngsIHByZXYueSAtIGN1cnIueSk7XG4gICAgY29uc3QgdTIgPSB1bml0VmVjKG5leHQueCAtIGN1cnIueCwgbmV4dC55IC0gY3Vyci55KTtcbiAgICBjb25zdCBzeiA9IDYuNTtcblxuICAgIGNvbnN0IHAxID0geyB4OiBjdXJyLnggKyB1MS54ICogc3osIHk6IGN1cnIueSArIHUxLnkgKiBzeiB9O1xuICAgIGNvbnN0IHAyID0geyB4OiBwMS54ICsgdTIueCAqIHN6LCB5OiBwMS55ICsgdTIueSAqIHN6IH07XG4gICAgY29uc3QgcDMgPSB7IHg6IGN1cnIueCArIHUyLnggKiBzeiwgeTogY3Vyci55ICsgdTIueSAqIHN6IH07XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICBjdHgubGluZVRvKHAyLngsIHAyLnkpO1xuICAgIGN0eC5saW5lVG8ocDMueCwgcDMueSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC45MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG5cbiAgLy8gMi4gQ29uZ3J1ZW5jZSB0aWNrIG1hcmtzICh8IGZvciBncm91cCAwLCB8fCBmb3IgZ3JvdXAgMSlcbiAgc3BlYy5jb25ncnVlbnRFZGdlR3JvdXBzLmZvckVhY2goKGdyb3VwLCBncm91cElkeCkgPT4ge1xuICAgIGNvbnN0IHRpY2tDb3VudCA9IGdyb3VwSWR4ID09PSAwID8gMSA6IDI7XG4gICAgZm9yIChjb25zdCBlZGdlSWR4IG9mIGdyb3VwKSB7XG4gICAgICBjb25zdCBhID0gdmVydHNbZWRnZUlkeF07XG4gICAgICBjb25zdCBiID0gdmVydHNbKGVkZ2VJZHggKyAxKSAlIG5dO1xuICAgICAgY29uc3QgbXggPSAoYS54ICsgYi54KSAqIDAuNTtcbiAgICAgIGNvbnN0IG15ID0gKGEueSArIGIueSkgKiAwLjU7XG4gICAgICBjb25zdCBkaXIgPSB1bml0VmVjKGIueCAtIGEueCwgYi55IC0gYS55KTtcbiAgICAgIGNvbnN0IG5vcm0gPSB7IHg6IC1kaXIueSwgeTogZGlyLnggfTtcbiAgICAgIGNvbnN0IHRpY2tMZW4gPSA0LjI7XG4gICAgICBjb25zdCBzcGFjaW5nID0gMy4yO1xuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyOCwgMzIsIDM4LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgZm9yIChsZXQgdCA9IDA7IHQgPCB0aWNrQ291bnQ7IHQrKykge1xuICAgICAgICBjb25zdCBvZmYgPSAodCAtICh0aWNrQ291bnQgLSAxKSAqIDAuNSkgKiBzcGFjaW5nO1xuICAgICAgICBjb25zdCBweCA9IG14ICsgZGlyLnggKiBvZmY7XG4gICAgICAgIGNvbnN0IHB5ID0gbXkgKyBkaXIueSAqIG9mZjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHB4IC0gbm9ybS54ICogdGlja0xlbiwgcHkgLSBub3JtLnkgKiB0aWNrTGVuKTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCArIG5vcm0ueCAqIHRpY2tMZW4sIHB5ICsgbm9ybS55ICogdGlja0xlbik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIC8vIDMuIFBhcmFsbGVsIHBhaXIgY2hldnJvbnMgKD4gZm9yIHBhaXIgMCwgPj4gZm9yIHBhaXIgMSkgcGxhY2VkIHNsaWdodGx5IG9mZnNldCBmcm9tIG1pZHBvaW50XG4gIHNwZWMucGFyYWxsZWxFZGdlUGFpcnMuZm9yRWFjaCgocGFpciwgcGFpcklkeCkgPT4ge1xuICAgIGNvbnN0IGFycm93Q291bnQgPSBwYWlySWR4ID09PSAwID8gMSA6IDI7XG4gICAgcGFpci5mb3JFYWNoKChlZGdlSWR4LCBzaWRlSW5QYWlyKSA9PiB7XG4gICAgICBjb25zdCBhID0gdmVydHNbZWRnZUlkeF07XG4gICAgICBjb25zdCBiID0gdmVydHNbKGVkZ2VJZHggKyAxKSAlIG5dO1xuICAgICAgLy8gT3JpZW50IGJvdGggb3Bwb3NpdGUgZWRnZXMgaW4gdGhlIHNhbWUgZGlyZWN0aW9uIGZvciBjbGVhbiB2aXN1YWwgcGFyYWxsZWwgYXJyb3dzXG4gICAgICBjb25zdCBwU3RhcnQgPSBzaWRlSW5QYWlyID09PSAwID8gYSA6IGI7XG4gICAgICBjb25zdCBwRW5kID0gc2lkZUluUGFpciA9PT0gMCA/IGIgOiBhO1xuICAgICAgY29uc3QgZGlyID0gdW5pdFZlYyhwRW5kLnggLSBwU3RhcnQueCwgcEVuZC55IC0gcFN0YXJ0LnkpO1xuICAgICAgY29uc3Qgbm9ybSA9IHsgeDogLWRpci55LCB5OiBkaXIueCB9O1xuXG4gICAgICAvLyBPZmZzZXQgc2xpZ2h0bHkgZnJvbSBjZW50ZXIgKGF0IDAuMzIgYWxvbmcgZWRnZSkgc28gdGlja3MgYXQgMC41MCBkb24ndCBjb2xsaWRlXG4gICAgICBjb25zdCB0UG9zID0gMC4zMTtcbiAgICAgIGNvbnN0IGJ4ID0gcFN0YXJ0LnggKyAocEVuZC54IC0gcFN0YXJ0LngpICogdFBvcztcbiAgICAgIGNvbnN0IGJ5ID0gcFN0YXJ0LnkgKyAocEVuZC55IC0gcFN0YXJ0LnkpICogdFBvcztcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC45NCknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgYXJyb3dDb3VudDsgaysrKSB7XG4gICAgICAgIGNvbnN0IHNoaWZ0ID0gKGsgLSAoYXJyb3dDb3VudCAtIDEpICogMC41KSAqIDQuMjtcbiAgICAgICAgY29uc3QgY3ggPSBieCArIGRpci54ICogc2hpZnQ7XG4gICAgICAgIGNvbnN0IGN5ID0gYnkgKyBkaXIueSAqIHNoaWZ0O1xuICAgICAgICBjb25zdCB3aW5nID0gMy44O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3ggLSBkaXIueCAqIHdpbmcgKyBub3JtLnggKiB3aW5nLCBjeSAtIGRpci55ICogd2luZyArIG5vcm0ueSAqIHdpbmcpO1xuICAgICAgICBjdHgubGluZVRvKGN4ICsgZGlyLnggKiAxLjUsIGN5ICsgZGlyLnkgKiAxLjUpO1xuICAgICAgICBjdHgubGluZVRvKGN4IC0gZGlyLnggKiB3aW5nIC0gbm9ybS54ICogd2luZywgY3kgLSBkaXIueSAqIHdpbmcgLSBub3JtLnkgKiB3aW5nKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9KTtcblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3TGlnaHRpbmdPdmVybGF5KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgc3RhdGU6IFJlbmRlckNvbnRleHRTdGF0ZVxuKTogdm9pZCB7XG4gIGNvbnN0IHsgbGF5b3V0LCBsaWdodFJhdGlvLCBwb2ludGVyLCBhY3RpdmVTY3VscHR1cmUsIHdpblNwb3RsaWdodCB9ID0gc3RhdGU7XG5cbiAgLy8gR29sZGVuIGNlbGVicmF0b3J5IHNwb3RsaWdodCBvbiB3aW5cbiAgaWYgKHdpblNwb3RsaWdodCA+IDAuMDEpIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IGN4ID0gbGF5b3V0LnZlbm4ueCArIGxheW91dC52ZW5uLncgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBsYXlvdXQudmVubi55ICsgbGF5b3V0LnZlbm4uaCAqIDAuNTtcbiAgICBjb25zdCByYWQgPSBNYXRoLm1heChsYXlvdXQudmVubi53LCBsYXlvdXQudmVubi5oKSAqIDAuNzI7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDEwLCBjeCwgY3ksIHJhZCk7XG4gICAgZy5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjU1LCAyMjQsIDEzMCwgJHswLjM4ICogd2luU3BvdGxpZ2h0fSlgKTtcbiAgICBnLmFkZENvbG9yU3RvcCgwLjY1LCBgcmdiYSgyNDAsIDE5NiwgODUsICR7MC4xNCAqIHdpblNwb3RsaWdodH0pYCk7XG4gICAgZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQwLCAxOTYsIDg1LCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBsYXlvdXQud2lkdGgsIGxheW91dC5oZWlnaHQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gRW5lcmd5IGRyYWluIGRpbW1pbmcgYXMgbW92ZXMgYXJlIGNvbnN1bWVkICgwIGF0IGZ1bGwgbW92ZXMgLT4gdXAgdG8gMC41NiBkYXJrbmVzcyBhdCAwIG1vdmVzKVxuICBjb25zdCBkYXJrbmVzcyA9IE1hdGgubWF4KDAsICgxIC0gbGlnaHRSYXRpbykgKiAwLjU2KTtcbiAgaWYgKGRhcmtuZXNzIDw9IDAuMDIpIHJldHVybjtcblxuICBjdHguc2F2ZSgpO1xuICBjb25zdCBmb2N1c1ggPSBhY3RpdmVTY3VscHR1cmUgPyBhY3RpdmVTY3VscHR1cmUueCA6IHBvaW50ZXIueCB8fCBsYXlvdXQud2lkdGggKiAwLjU1O1xuICBjb25zdCBmb2N1c1kgPSBhY3RpdmVTY3VscHR1cmUgPyBhY3RpdmVTY3VscHR1cmUueSA6IHBvaW50ZXIueSB8fCBsYXlvdXQuaGVpZ2h0ICogMC41MjtcbiAgY29uc3Qgc3BvdFIgPSBNYXRoLm1heChsYXlvdXQud2lkdGgsIGxheW91dC5oZWlnaHQpICogMC4zNjtcblxuICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgIGZvY3VzWCxcbiAgICBmb2N1c1ksXG4gICAgc3BvdFIgKiAwLjE4LFxuICAgIGZvY3VzWCxcbiAgICBmb2N1c1ksXG4gICAgc3BvdFIgKiAxLjM1XG4gICk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDE4LCAyMiwgMzAsICR7ZGFya25lc3MgKiAwLjE2fSlgKTtcbiAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCBgcmdiYSgxOCwgMjIsIDMwLCAke2RhcmtuZXNzICogMC42OH0pYCk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDE0LCAxOCwgMjYsICR7ZGFya25lc3N9KWApO1xuXG4gIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgbGF5b3V0LndpZHRoLCBsYXlvdXQuaGVpZ2h0KTtcbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0F0dHJpYnV0ZUdhdGVTdHJpcChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHN0YXRlOiBSZW5kZXJDb250ZXh0U3RhdGVcbik6IHZvaWQge1xuICBjb25zdCB7IGxheW91dCwgYWN0aXZlU2N1bHB0dXJlLCBob3ZlcmVkQ2hhbWJlciwgbG9ja2VkQ2hhbWJlcnMsIGxldmVsSGludCwgaXNDb2Fyc2VQb2ludGVyIH0gPVxuICAgIHN0YXRlO1xuICBjb25zdCBiYXI6IFJlY3RCb3ggPSBsYXlvdXQuZ2F0ZUJhcjtcblxuICBjdHguc2F2ZSgpO1xuICBkcmF3Um91bmRlZFJlY3RQYXRoKGN0eCwgYmFyLngsIGJhci55LCBiYXIudywgYmFyLmgsIDEyKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MywgMjUwLCAyNDUsIDAuOTQpJztcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE4NCwgMTM4LCA1OSwgMC4zOCknO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgaWYgKCFhY3RpdmVTY3VscHR1cmUpIHtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0NzUxNWUnO1xuICAgIGN0eC5mb250ID0gYDQwMCAke2xheW91dC5jb21wYWN0ID8gMTIgOiAxNH1weCBWYXJlbGFHYWxsZXJ5LCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGNvbnN0IHByb21wdCA9IGlzQ29hcnNlUG9pbnRlclxuICAgICAgPyBgVGFwIG9yIGRyYWcgYSBzY3VscHR1cmUgaW50byBpdHMgZGVlcGVzdCBWZW5uIGNoYW1iZXIgXHUwMEI3ICR7bGV2ZWxIaW50fWBcbiAgICAgIDogYERyYWcgYSBzY3VscHR1cmUgKG9yIGNsaWNrICYgY2xpY2spIHRvIGluc3BlY3QgbGl2ZSBhdHRyaWJ1dGUgZ2F0ZXMgXHUwMEI3ICR7bGV2ZWxIaW50fWA7XG4gICAgY3R4LmZpbGxUZXh0KHByb21wdCwgYmFyLnggKyBiYXIudyAqIDAuNSwgYmFyLnkgKyBiYXIuaCAqIDAuNSwgYmFyLncgLSAyNCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgICByZXR1cm47XG4gIH1cblxuICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVQbGFjZW1lbnQoYWN0aXZlU2N1bHB0dXJlLnNwZWMsIGhvdmVyZWRDaGFtYmVyKTtcbiAgY29uc3QgbG9ja2VkID0gaG92ZXJlZENoYW1iZXIgPyBsb2NrZWRDaGFtYmVycy5pbmNsdWRlcyhob3ZlcmVkQ2hhbWJlcikgOiBmYWxzZTtcblxuICAvLyBMZWZ0OiBTZWxlY3RlZCBzaGFwZSAmIGhvdmVyZWQgY2hhbWJlciB0YWdcbiAgY29uc3QgbGVmdFBhZCA9IDEyO1xuICBjb25zdCBtaWRZID0gYmFyLnkgKyBiYXIuaCAqIDAuNTtcbiAgY29uc3QgdGFyZ2V0VGV4dCA9IGhvdmVyZWRDaGFtYmVyXG4gICAgPyBsb2NrZWRcbiAgICAgID8gYCR7Q0hBTUJFUl9SVUxFU1tob3ZlcmVkQ2hhbWJlcl0uc2hvcnROYW1lfSAoTE9DS0VEKWBcbiAgICAgIDogYFx1MjE5MiAke0NIQU1CRVJfUlVMRVNbaG92ZXJlZENoYW1iZXJdLnNob3J0TmFtZX1gXG4gICAgOiAnSW5zcGVjdGluZyc7XG5cbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICBjdHguZmlsbFN0eWxlID0gJyMxZjI0MmMnO1xuICBjdHguZm9udCA9IGA3MDAgJHtsYXlvdXQuY29tcGFjdCA/IDEyIDogMTR9cHggU3BlY3RyYWxNdXNldW0sIEdlb3JnaWEsIHNlcmlmYDtcbiAgY29uc3QgdGl0bGVTdHIgPSBgJHthY3RpdmVTY3VscHR1cmUuc3BlYy5uYW1lfSAke3RhcmdldFRleHR9YDtcbiAgY29uc3QgdGl0bGVNYXhXID0gYmFyLncgKiAwLjMyO1xuICBjdHguZmlsbFRleHQodGl0bGVTdHIsIGJhci54ICsgbGVmdFBhZCwgbWlkWSwgdGl0bGVNYXhXKTtcblxuICAvLyBSaWdodDogNCBsaXZlIGF0dHJpYnV0ZSBnYXRlIHBpbGxzXG4gIGNvbnN0IGdhdGVzID0gZXZhbFJlcy5nYXRlcztcbiAgY29uc3QgZ2F0ZXNTdGFydFggPSBiYXIueCArIGJhci53ICogMC4zNDtcbiAgY29uc3QgZ2F0ZXNXID0gYmFyLncgKiAwLjY2IC0gMTA7XG4gIGNvbnN0IHBpbGxHYXAgPSA2O1xuICBjb25zdCBwaWxsVyA9IChnYXRlc1cgLSBwaWxsR2FwICogKGdhdGVzLmxlbmd0aCAtIDEpKSAvIGdhdGVzLmxlbmd0aDtcbiAgY29uc3QgcGlsbEggPSBiYXIuaCAtIDEwO1xuXG4gIGdhdGVzLmZvckVhY2goKGcsIGlkeCkgPT4ge1xuICAgIGNvbnN0IHB4ID0gZ2F0ZXNTdGFydFggKyBpZHggKiAocGlsbFcgKyBwaWxsR2FwKTtcbiAgICBjb25zdCBweSA9IGJhci55ICsgNTtcblxuICAgIGxldCBiZyA9ICdyZ2JhKDMxLCAzNiwgNDQsIDAuMDYpJztcbiAgICBsZXQgYm9yZGVyID0gJ3JnYmEoMzEsIDM2LCA0NCwgMC4xNiknO1xuICAgIGxldCBpbmsgPSAnIzNjNDU1Mic7XG4gICAgbGV0IGljb24gPSAnXHUyMDIyJztcblxuICAgIGlmIChnLnN0YXRlID09PSAncGFzcycpIHtcbiAgICAgIGJnID0gJ3JnYmEoNDMsIDEyMiwgMTIwLCAwLjE1KSc7XG4gICAgICBib3JkZXIgPSAncmdiYSg0MywgMTIyLCAxMjAsIDAuNTUpJztcbiAgICAgIGluayA9ICcjMTc1NzU1JztcbiAgICAgIGljb24gPSAnXHUyNzEzJztcbiAgICB9IGVsc2UgaWYgKGcuc3RhdGUgPT09ICdmYWlsJykge1xuICAgICAgYmcgPSAncmdiYSgyMDAsIDc1LCA0OSwgMC4xNiknO1xuICAgICAgYm9yZGVyID0gJ3JnYmEoMjAwLCA3NSwgNDksIDAuNjgpJztcbiAgICAgIGluayA9ICcjOWUyZTE5JztcbiAgICAgIGljb24gPSAnXHUyNzE3JztcbiAgICB9XG5cbiAgICBkcmF3Um91bmRlZFJlY3RQYXRoKGN0eCwgcHgsIHB5LCBwaWxsVywgcGlsbEgsIDgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiZztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm9yZGVyO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpbms7XG4gICAgY3R4LmZvbnQgPSBgNDAwICR7bGF5b3V0LmNvbXBhY3QgPyAxMCA6IDEyfXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGAke2ljb259ICR7Zy52YWx1ZVRleHR9YCwgcHggKyBwaWxsVyAqIDAuNSwgcHkgKyBwaWxsSCAqIDAuNSwgcGlsbFcgLSA4KTtcbiAgfSk7XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0ZlZWRiYWNrQmFubmVyKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgYmFubmVyOiBGZWVkYmFja0Jhbm5lcixcbiAgbGF5b3V0OiBHYWxsZXJ5TGF5b3V0XG4pOiB2b2lkIHtcbiAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCBiYW5uZXIudGltZXIgKiAyLjUpO1xuICBjdHguc2F2ZSgpO1xuICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcblxuICBjb25zdCBjeCA9IGxheW91dC52ZW5uLnggKyBsYXlvdXQudmVubi53ICogMC41O1xuICBjb25zdCBjeSA9IGxheW91dC52ZW5uLnkgKyBsYXlvdXQudmVubi5oIC0gKGxheW91dC5jb21wYWN0ID8gMjggOiAzNCk7XG5cbiAgY3R4LmZvbnQgPSBgNzAwICR7bGF5b3V0LmNvbXBhY3QgPyAxMiA6IDE0fXB4IFZhcmVsYUdhbGxlcnksIHNhbnMtc2VyaWZgO1xuICBjb25zdCB0ZXh0VyA9IGN0eC5tZWFzdXJlVGV4dChiYW5uZXIudGV4dCkud2lkdGg7XG4gIGNvbnN0IHN1YlcgPSBiYW5uZXIuc3VidGV4dCA/IGN0eC5tZWFzdXJlVGV4dChiYW5uZXIuc3VidGV4dCkud2lkdGggKiAwLjg4IDogMDtcbiAgY29uc3QgYm94VyA9IE1hdGgubWluKGxheW91dC52ZW5uLncgLSAyNCwgTWF0aC5tYXgodGV4dFcsIHN1YlcpICsgMzQpO1xuICBjb25zdCBib3hIID0gYmFubmVyLnN1YnRleHQgPyAobGF5b3V0LmNvbXBhY3QgPyA0MiA6IDQ4KSA6IGxheW91dC5jb21wYWN0ID8gMzIgOiAzNjtcblxuICBsZXQgYmcgPSAnIzFmMjQyYyc7XG4gIGxldCBib3JkZXIgPSAnI2I4OGEzYic7XG4gIGlmIChiYW5uZXIudG9uZSA9PT0gJ3N1Y2Nlc3MnKSB7XG4gICAgYmcgPSAnIzFiNTc1NSc7XG4gICAgYm9yZGVyID0gJyM3YWQxYzgnO1xuICB9IGVsc2UgaWYgKGJhbm5lci50b25lID09PSAnd2FybicpIHtcbiAgICBiZyA9ICcjN2Q1MzE0JztcbiAgICBib3JkZXIgPSAnI2YwYzg2OSc7XG4gIH0gZWxzZSBpZiAoYmFubmVyLnRvbmUgPT09ICdlcnJvcicpIHtcbiAgICBiZyA9ICcjOGEyYjFjJztcbiAgICBib3JkZXIgPSAnI2YyOWI4YSc7XG4gIH1cblxuICBkcmF3Um91bmRlZFJlY3RQYXRoKGN0eCwgY3ggLSBib3hXICogMC41LCBjeSAtIGJveEggKiAwLjUsIGJveFcsIGJveEgsIDEyKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGJnO1xuICBjdHguZmlsbCgpO1xuICBjdHgubGluZVdpZHRoID0gMS42O1xuICBjdHguc3Ryb2tlU3R5bGUgPSBib3JkZXI7XG4gIGN0eC5zdHJva2UoKTtcblxuICBjdHguZmlsbFN0eWxlID0gJyNmZmZkZjgnO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgaWYgKGJhbm5lci5zdWJ0ZXh0KSB7XG4gICAgY3R4LmZpbGxUZXh0KGJhbm5lci50ZXh0LCBjeCwgY3kgLSA4LCBib3hXIC0gMjApO1xuICAgIGN0eC5mb250ID0gYDQwMCAke2xheW91dC5jb21wYWN0ID8gMTAgOiAxMn1weCBWYXJlbGFHYWxsZXJ5LCBzYW5zLXNlcmlmYDtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTMsIDI0OCwgMC44OCknO1xuICAgIGN0eC5maWxsVGV4dChiYW5uZXIuc3VidGV4dCwgY3gsIGN5ICsgOSwgYm94VyAtIDIwKTtcbiAgfSBlbHNlIHtcbiAgICBjdHguZmlsbFRleHQoYmFubmVyLnRleHQsIGN4LCBjeSwgYm94VyAtIDIwKTtcbiAgfVxuXG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdQYXJ0aWNsZXMoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBwYXJ0aWNsZXM6IER1c3RQYXJ0aWNsZVtdXG4pOiB2b2lkIHtcbiAgZm9yIChjb25zdCBwIG9mIHBhcnRpY2xlcykge1xuICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gYTtcbiAgICBjdHguZmlsbFN0eWxlID0gcC5jb2xvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhwLngsIHAueSwgcC5yYWRpdXMgKiAoMC41ICsgMC41ICogYSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0NvbmZldHRpKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgY29uZmV0dGk6IENvbmZldHRpUGllY2VbXVxuKTogdm9pZCB7XG4gIGZvciAoY29uc3QgYyBvZiBjb25mZXR0aSkge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjLngsIGMueSk7XG4gICAgY3R4LnJvdGF0ZShjLmFuZ2xlKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYy5jb2xvcjtcbiAgICBjb25zdCBzID0gYy5zaXplO1xuICAgIGlmIChjLmtpbmQgPT09ICdzcXVhcmUnKSB7XG4gICAgICBjdHguZmlsbFJlY3QoLXMgKiAwLjUsIC1zICogMC41LCBzLCBzKTtcbiAgICB9IGVsc2UgaWYgKGMua2luZCA9PT0gJ3JlY3QnKSB7XG4gICAgICBjdHguZmlsbFJlY3QoLXMgKiAwLjcsIC1zICogMC4zNSwgcyAqIDEuNCwgcyAqIDAuNyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXMgKiAwLjY1KTtcbiAgICAgIGN0eC5saW5lVG8ocyAqIDAuNSwgMCk7XG4gICAgICBjdHgubGluZVRvKDAsIHMgKiAwLjY1KTtcbiAgICAgIGN0eC5saW5lVG8oLXMgKiAwLjUsIDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiB1bml0VmVjKHg6IG51bWJlciwgeTogbnVtYmVyKTogVmVjMiB7XG4gIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoeCwgeSkgfHwgMTtcbiAgcmV0dXJuIHsgeDogeCAvIGxlbiwgeTogeSAvIGxlbiB9O1xufVxuXG5mdW5jdGlvbiBsaWdodGVuSGV4KGhleDogc3RyaW5nLCBhbW91bnQ6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGNsZWFuID0gaGV4LnJlcGxhY2UoJyMnLCAnJyk7XG4gIGNvbnN0IG51bSA9IHBhcnNlSW50KGNsZWFuLCAxNik7XG4gIGNvbnN0IHIgPSBNYXRoLm1pbigyNTUsIE1hdGgucm91bmQoKChudW0gPj4gMTYpICYgMjU1KSArIDI1NSAqIGFtb3VudCkpO1xuICBjb25zdCBnID0gTWF0aC5taW4oMjU1LCBNYXRoLnJvdW5kKCgobnVtID4+IDgpICYgMjU1KSArIDI1NSAqIGFtb3VudCkpO1xuICBjb25zdCBiID0gTWF0aC5taW4oMjU1LCBNYXRoLnJvdW5kKChudW0gJiAyNTUpICsgMjU1ICogYW1vdW50KSk7XG4gIHJldHVybiBgcmdiKCR7cn0sICR7Z30sICR7Yn0pYDtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FsbGVyeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDSEFNQkVSX1JVTEVTLCBldmFsdWF0ZVBsYWNlbWVudCB9IGZyb20gJy4vZ2VvbWV0cnknO1xuaW1wb3J0IHtcbiAgY29tcHV0ZUxheW91dCxcbiAgZ2V0Q2hhbWJlclNsb3RQb3NpdGlvbixcbiAgaGl0VGVzdENoYW1iZXIsXG4gIHR5cGUgR2FsbGVyeUxheW91dCxcbn0gZnJvbSAnLi9sYXlvdXQnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgcmVuZGVyR2FsbGVyeSB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHR5cGUge1xuICBDaGFtYmVySWQsXG4gIENvbmZldHRpUGllY2UsXG4gIER1c3RQYXJ0aWNsZSxcbiAgRmVlZGJhY2tCYW5uZXIsXG4gIEdhbWVTY3JlZW4sXG4gIExldmVsQ29uZmlnLFxuICBTYXZlUHJvZ3Jlc3MsXG4gIFNjdWxwdHVyZUVudGl0eSxcbiAgVmVjMixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGF0ZUNoYW5nZTogKCkgPT4gdm9pZDtcbiAgb25XaW46IChzdGFyczogbnVtYmVyLCBtb3Zlc1VzZWQ6IG51bWJlciwgbWF4TW92ZXM6IG51bWJlciwgc2NvcmU6IG51bWJlciwgaGFzTmV4dDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25Mb3NlOiAocmVhc29uOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3Zlbm5fZ2FsbGVyeV9hcmNoaXRlY3RfdjEnO1xuXG5leHBvcnQgY2xhc3MgVmVubkdhbGxlcnlHYW1lIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGF1ZGlvOiBHYWxsZXJ5QXVkaW87XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG5cbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBsZXZlbEluZGV4ID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIG1vdmVzTGVmdCA9IDc7XG4gIHB1YmxpYyBtYXhNb3ZlcyA9IDc7XG4gIHB1YmxpYyBsb2NrZWRDaGFtYmVyczogQ2hhbWJlcklkW10gPSBbXTtcbiAgcHVibGljIHByb2dyZXNzOiBTYXZlUHJvZ3Jlc3MgPSB7XG4gICAgY29tcGxldGVkU3RhcnM6IHt9LFxuICAgIGJlc3RTY29yZTogMCxcbiAgICBoaWdoZXN0VW5sb2NrZWQ6IDAsXG4gIH07XG5cbiAgcHJpdmF0ZSBsYXlvdXQ6IEdhbGxlcnlMYXlvdXQ7XG4gIHByaXZhdGUgc2N1bHB0dXJlczogU2N1bHB0dXJlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVTY3VscHR1cmU6IFNjdWxwdHVyZUVudGl0eSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgaG92ZXJlZENoYW1iZXI6IENoYW1iZXJJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RIb3ZlcmVkQ2hhbWJlcjogQ2hhbWJlcklkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmFubmVyOiBGZWVkYmFja0Jhbm5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbmZldHRpOiBDb25mZXR0aVBpZWNlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IER1c3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgd2luU3BvdGxpZ2h0ID0gMDtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lTXMgPSAwO1xuICBwcml2YXRlIHR1cm5Db3VudGVyID0gMDtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgYXVkaW86IEdhbGxlcnlBdWRpbyxcbiAgICBjYWxsYmFja3M6IEh1ZENhbGxiYWNrc1xuICApIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjb250ZXh0ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjb250ZXh0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA9PT0gdHJ1ZTtcblxuICAgIHRoaXMubGF5b3V0ID0gY29tcHV0ZUxheW91dChcbiAgICAgIHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gICAgICB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICAgICAgTEVWRUxTWzBdLnNoYXBlcy5sZW5ndGhcbiAgICApO1xuXG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gICAgdGhpcy5iaW5kSW5wdXQoKTtcbiAgICB0aGlzLmh5ZHJhdGVQcm9ncmVzcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlUHJvZ3Jlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVQcm9ncmVzcz4oU0FWRV9LRVksIHRoaXMucHJvZ3Jlc3MpO1xuICAgICAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5wcm9ncmVzcyA9IHtcbiAgICAgICAgICBjb21wbGV0ZWRTdGFyczogc2F2ZWQuY29tcGxldGVkU3RhcnMgPz8ge30sXG4gICAgICAgICAgYmVzdFNjb3JlOiBzYXZlZC5iZXN0U2NvcmUgPz8gMCxcbiAgICAgICAgICBoaWdoZXN0VW5sb2NrZWQ6IHNhdmVkLmhpZ2hlc3RVbmxvY2tlZCA/PyAwLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBhbHJlYWR5IGluaXRpYWxpemVkXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnByb2dyZXNzKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBmYWlsdXJlc1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbENvbmZpZyB7XG4gICAgcmV0dXJuIExFVkVMU1t0aGlzLmxldmVsSW5kZXhdID8/IExFVkVMU1swXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQbGFjZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnNjdWxwdHVyZXMuZmlsdGVyKChzKSA9PiBzLnBsYWNlZENoYW1iZXIgIT09IG51bGwpLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUb3RhbFNoYXBlcygpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnNjdWxwdHVyZXMubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGdldExpdmVzKCk6IG51bWJlciB7XG4gICAgY29uc3QgaGFzU2hhdHRlcmVkID0gdGhpcy5zY3VscHR1cmVzLnNvbWUoKHMpID0+IHMuc2hhdHRlcmVkKTtcbiAgICByZXR1cm4gaGFzU2hhdHRlcmVkIHx8ICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiB0aGlzLm1vdmVzTGVmdCA8PSAwKSA/IDAgOiAxO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZShsZXZlbElkeCA9IHRoaXMubGV2ZWxJbmRleCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubG9hZExldmVsKGxldmVsSWR4LCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgbm90aWZ5ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5tYXhNb3ZlcyA9IGx2bC5tYXhNb3ZlcztcbiAgICB0aGlzLm1vdmVzTGVmdCA9IGx2bC5tYXhNb3ZlcztcbiAgICB0aGlzLmFjdGl2ZVNjdWxwdHVyZSA9IG51bGw7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5ob3ZlcmVkQ2hhbWJlciA9IG51bGw7XG4gICAgdGhpcy5sYXN0SG92ZXJlZENoYW1iZXIgPSBudWxsO1xuICAgIHRoaXMuYmFubmVyID0gbnVsbDtcbiAgICB0aGlzLmNvbmZldHRpID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLndpblNwb3RsaWdodCA9IDA7XG4gICAgdGhpcy50dXJuQ291bnRlciA9IDA7XG5cbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmxheW91dCA9IGNvbXB1dGVMYXlvdXQodywgaCwgbHZsLnNoYXBlcy5sZW5ndGgpO1xuXG4gICAgdGhpcy5zY3VscHR1cmVzID0gbHZsLnNoYXBlcy5tYXAoKHNwZWMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcGVkID0gdGhpcy5sYXlvdXQucGVkZXN0YWxzW2lkeF0gPz8geyB4OiAxMDAsIHk6IDIwMCB9O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc3BlYyxcbiAgICAgICAgeDogcGVkLngsXG4gICAgICAgIHk6IHBlZC55LFxuICAgICAgICBob21lWDogcGVkLngsXG4gICAgICAgIGhvbWVZOiBwZWQueSxcbiAgICAgICAgdGFyZ2V0WDogcGVkLngsXG4gICAgICAgIHRhcmdldFk6IHBlZC55LFxuICAgICAgICBwbGFjZWRDaGFtYmVyOiBudWxsLFxuICAgICAgICBwbGFjZWRTbG90SW5kZXg6IDAsXG4gICAgICAgIGxpZnQ6IDAsXG4gICAgICAgIHNjYWxlOiAxLFxuICAgICAgICBjcmFja3M6IDAsXG4gICAgICAgIHNoYXR0ZXJlZDogZmFsc2UsXG4gICAgICAgIHNoYWtlVGltZXI6IDAsXG4gICAgICAgIGdsb3dUaW1lcjogMCxcbiAgICAgIH07XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvbGxHdWFyZHMoZmFsc2UpO1xuXG4gICAgaWYgKG5vdGlmeSkge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0TGV2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9ICh0aGlzLmxldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgdGhpcy5zdGFydEdhbWUobmV4dCk7XG4gIH1cblxuICBwdWJsaWMgc2hpZnRHdWFyZHNBY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGlmIChsdmwuZ3VhcmRDb3VudCA8PSAwIHx8IHRoaXMubW92ZXNMZWZ0IDw9IDApIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIHRoaXMubW92ZXNMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5tb3Zlc0xlZnQgLSAxKTtcbiAgICB0aGlzLnR1cm5Db3VudGVyKys7XG4gICAgdGhpcy5yb2xsR3VhcmRzKHRydWUpO1xuICAgIHRoaXMuYXVkaW8ucGxheUd1YXJkU2hpZnQoKTtcbiAgICB0aGlzLnNob3dCYW5uZXIoJ0dhbGxlcnkgUGF0cm9sIFNoaWZ0ZWQnLCAnR3VhcmRzIG1vdmVkIHRvIG5ldyBjaGFtYmVycycsICdpbmZvJywgMi4wKTtcbiAgICB0aGlzLmNoZWNrT3V0T2ZNb3ZlcygpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm9sbEd1YXJkcyhhdm9pZFByZXZpb3VzOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBpZiAobHZsLmd1YXJkQ291bnQgPD0gMCB8fCBsdmwuZ3VhcmRQb29sLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5sb2NrZWRDaGFtYmVycyA9IFtdO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE9ubHkgcGljayBmcm9tIGNoYW1iZXJzIHRoYXQgc3RpbGwgaGF2ZSB1bnBsYWNlZCBzY3VscHR1cmVzIE9SIGFueSBpbiBwb29sLCBlbnN1cmluZyB2YXJpZXR5XG4gICAgY29uc3QgdW5wbGFjZWRUYXJnZXRzID0gbmV3IFNldChcbiAgICAgIHRoaXMuc2N1bHB0dXJlc1xuICAgICAgICAuZmlsdGVyKChzKSA9PiBzLnBsYWNlZENoYW1iZXIgPT09IG51bGwpXG4gICAgICAgIC5tYXAoKHMpID0+IHMuc3BlYy5kZWVwZXN0Q2hhbWJlcilcbiAgICApO1xuXG4gICAgY29uc3QgcG9vbCA9IFsuLi5sdmwuZ3VhcmRQb29sXTtcbiAgICBjb25zdCBwaWNrZWQ6IENoYW1iZXJJZFtdID0gW107XG4gICAgLy8gRGV0ZXJtaW5pc3RpYy1mcmllbmRseSBwc2V1ZG8tcmFuZG9tIHNlZWRlZCBieSBsZXZlbCAmIHR1cm4gc28gZ3VhcmRzIHNoaWZ0IHByZWRpY3RhYmx5L2ZhaXJseVxuICAgIGxldCBzZWVkID0gKGx2bC5pZCAqIDk3ICsgdGhpcy50dXJuQ291bnRlciAqIDMxICsgMTMpICUgOTk3O1xuICAgIGNvbnN0IG5leHRSYW5kID0gKCkgPT4ge1xuICAgICAgc2VlZCA9IChzZWVkICogNDgyNzEpICUgMjE0NzQ4MzY0NztcbiAgICAgIHJldHVybiBzZWVkIC8gMjE0NzQ4MzY0NztcbiAgICB9O1xuXG4gICAgLy8gTmV2ZXIgbG9jayBBTEwgcmVtYWluaW5nIHVucGxhY2VkIHRhcmdldCBjaGFtYmVycyBhdCBvbmNlIGlmIHdlIGhhdmUgPj0yIHVucGxhY2VkIHRhcmdldHNcbiAgICBsZXQgZ3VhcmRUcmllcyA9IDA7XG4gICAgd2hpbGUgKHBpY2tlZC5sZW5ndGggPCBsdmwuZ3VhcmRDb3VudCAmJiBndWFyZFRyaWVzIDwgMzApIHtcbiAgICAgIGd1YXJkVHJpZXMrKztcbiAgICAgIGNvbnN0IGNhbmRpZGF0ZSA9IHBvb2xbTWF0aC5mbG9vcihuZXh0UmFuZCgpICogcG9vbC5sZW5ndGgpXTtcbiAgICAgIGlmIChwaWNrZWQuaW5jbHVkZXMoY2FuZGlkYXRlKSkgY29udGludWU7XG4gICAgICBpZiAoYXZvaWRQcmV2aW91cyAmJiB0aGlzLmxvY2tlZENoYW1iZXJzLmluY2x1ZGVzKGNhbmRpZGF0ZSkgJiYgcG9vbC5sZW5ndGggPiBsdmwuZ3VhcmRDb3VudCkge1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIC8vIEF2b2lkIGxvY2tpbmcgZXZlcnkgc2luZ2xlIG5lZWRlZCB0YXJnZXQgY2hhbWJlciBzaW11bHRhbmVvdXNseSB3aGVuIG11bHRpcGxlIHJlbWFpblxuICAgICAgaWYgKHVucGxhY2VkVGFyZ2V0cy5zaXplID49IDIpIHtcbiAgICAgICAgY29uc3Qgd291bGRMb2NrQWxsID0gWy4uLnVucGxhY2VkVGFyZ2V0c10uZXZlcnkoXG4gICAgICAgICAgKHQpID0+IHQgPT09IGNhbmRpZGF0ZSB8fCBwaWNrZWQuaW5jbHVkZXModClcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKHdvdWxkTG9ja0FsbCkgY29udGludWU7XG4gICAgICB9XG4gICAgICBwaWNrZWQucHVzaChjYW5kaWRhdGUpO1xuICAgIH1cblxuICAgIHRoaXMubG9ja2VkQ2hhbWJlcnMgPSBwaWNrZWQ7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIGNvbnN0IGggPSB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHcgKiBkcHIpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgucm91bmQoaCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5sYXlvdXQgPSBjb21wdXRlTGF5b3V0KHcsIGgsIGx2bC5zaGFwZXMubGVuZ3RoKTtcblxuICAgIHRoaXMuc2N1bHB0dXJlcy5mb3JFYWNoKChzYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBwZWQgPSB0aGlzLmxheW91dC5wZWRlc3RhbHNbaWR4XSA/PyB7IHg6IDEwMCwgeTogMjAwIH07XG4gICAgICBzYy5ob21lWCA9IHBlZC54O1xuICAgICAgc2MuaG9tZVkgPSBwZWQueTtcbiAgICAgIGlmIChzYy5wbGFjZWRDaGFtYmVyKSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBnZXRDaGFtYmVyU2xvdFBvc2l0aW9uKFxuICAgICAgICAgIHNjLnBsYWNlZENoYW1iZXIsXG4gICAgICAgICAgc2MucGxhY2VkU2xvdEluZGV4LFxuICAgICAgICAgIHRoaXMubGF5b3V0XG4gICAgICAgICk7XG4gICAgICAgIHNjLnRhcmdldFggPSBzbG90Lng7XG4gICAgICAgIHNjLnRhcmdldFkgPSBzbG90Lnk7XG4gICAgICAgIHNjLnggPSBzbG90Lng7XG4gICAgICAgIHNjLnkgPSBzbG90Lnk7XG4gICAgICB9IGVsc2UgaWYgKHNjICE9PSB0aGlzLmFjdGl2ZVNjdWxwdHVyZSB8fCAhdGhpcy5pc0RyYWdnaW5nKSB7XG4gICAgICAgIHNjLnRhcmdldFggPSBwZWQueDtcbiAgICAgICAgc2MudGFyZ2V0WSA9IHBlZC55O1xuICAgICAgICBzYy54ID0gcGVkLng7XG4gICAgICAgIHNjLnkgPSBwZWQueTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydExvb3AoKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHRpY2sgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0RnJhbWVNcyA9IG5vdztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0RnJhbWVNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICB0aGlzLnN0ZXAoZHQpO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWUgKz0gZHQ7XG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG5cbiAgICAvLyBTbW9vdGhseSBzcHJpbmcgc2N1bHB0dXJlcyB0b3dhcmQgdGFyZ2V0IHBvc2l0aW9uc1xuICAgIGNvbnN0IGxlcnBSYXRlID0gTWF0aC5taW4oMSwgZHQgKiAxNCk7XG4gICAgZm9yIChjb25zdCBzYyBvZiB0aGlzLnNjdWxwdHVyZXMpIHtcbiAgICAgIGlmIChzYyA9PT0gdGhpcy5hY3RpdmVTY3VscHR1cmUgJiYgdGhpcy5pc0RyYWdnaW5nKSB7XG4gICAgICAgIHNjLnggKz0gKHRoaXMucG9pbnRlci54IC0gc2MueCkgKiBNYXRoLm1pbigxLCBkdCAqIDI4KTtcbiAgICAgICAgc2MueSArPSAodGhpcy5wb2ludGVyLnkgLSBzYy55KSAqIE1hdGgubWluKDEsIGR0ICogMjgpO1xuICAgICAgICBzYy5saWZ0ICs9ICgxIC0gc2MubGlmdCkgKiBNYXRoLm1pbigxLCBkdCAqIDE2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjLnggKz0gKHNjLnRhcmdldFggLSBzYy54KSAqIGxlcnBSYXRlO1xuICAgICAgICBzYy55ICs9IChzYy50YXJnZXRZIC0gc2MueSkgKiBsZXJwUmF0ZTtcbiAgICAgICAgY29uc3QgdGFyZ2V0TGlmdCA9IHNjID09PSB0aGlzLmFjdGl2ZVNjdWxwdHVyZSA/IDAuNjUgOiAwO1xuICAgICAgICBzYy5saWZ0ICs9ICh0YXJnZXRMaWZ0IC0gc2MubGlmdCkgKiBNYXRoLm1pbigxLCBkdCAqIDE0KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHNjLnNoYWtlVGltZXIgPiAwKSBzYy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgc2Muc2hha2VUaW1lciAtIGR0KTtcbiAgICAgIGlmIChzYy5nbG93VGltZXIgPiAwKSBzYy5nbG93VGltZXIgPSBNYXRoLm1heCgwLCBzYy5nbG93VGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYmFubmVyKSB7XG4gICAgICB0aGlzLmJhbm5lci50aW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJhbm5lci50aW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYmFubmVyID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd3aW4nKSB7XG4gICAgICB0aGlzLndpblNwb3RsaWdodCA9IE1hdGgubWluKDEsIHRoaXMud2luU3BvdGxpZ2h0ICsgZHQgKiAxLjgpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBkdXN0IHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBwLnZ5ICo9IDAuOTY7XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY29uZmV0dGlcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBjLnggKz0gYy52eCAqIGR0O1xuICAgICAgYy55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMudnkgKz0gMTIwICogZHQ7XG4gICAgICBjLnZ4ICo9IDAuOTk7XG4gICAgICBjLmFuZ2xlICs9IGMudkFuZ2xlICogZHQ7XG4gICAgICBjLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoYy5saWZlIDw9IDAgfHwgYy55ID4gdGhpcy5sYXlvdXQuaGVpZ2h0ICsgNDApIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGxpZ2h0UmF0aW8gPVxuICAgICAgdGhpcy5zY3JlZW4gPT09ICd0aXRsZSdcbiAgICAgICAgPyAxXG4gICAgICAgIDogdGhpcy5tYXhNb3ZlcyA+IDBcbiAgICAgICAgPyB0aGlzLm1vdmVzTGVmdCAvIHRoaXMubWF4TW92ZXNcbiAgICAgICAgOiAxO1xuXG4gICAgcmVuZGVyR2FsbGVyeSh0aGlzLmN0eCwge1xuICAgICAgbGF5b3V0OiB0aGlzLmxheW91dCxcbiAgICAgIHNjdWxwdHVyZXM6IHRoaXMuc2N1bHB0dXJlcyxcbiAgICAgIGFjdGl2ZVNjdWxwdHVyZTogdGhpcy5hY3RpdmVTY3VscHR1cmUsXG4gICAgICBob3ZlcmVkQ2hhbWJlcjogdGhpcy5ob3ZlcmVkQ2hhbWJlcixcbiAgICAgIGxvY2tlZENoYW1iZXJzOiB0aGlzLmxvY2tlZENoYW1iZXJzLFxuICAgICAgbGlnaHRSYXRpbyxcbiAgICAgIHBvaW50ZXI6IHRoaXMucG9pbnRlcixcbiAgICAgIHRpbWU6IHRoaXMudGltZSxcbiAgICAgIGJhbm5lcjogdGhpcy5iYW5uZXIsXG4gICAgICBjb25mZXR0aTogdGhpcy5jb25mZXR0aSxcbiAgICAgIHBhcnRpY2xlczogdGhpcy5wYXJ0aWNsZXMsXG4gICAgICB3aW5TcG90bGlnaHQ6IHRoaXMud2luU3BvdGxpZ2h0LFxuICAgICAgbGV2ZWxIaW50OiBsdmwuaGludCxcbiAgICAgIGlzQ29hcnNlUG9pbnRlcjogdGhpcy5pc0NvYXJzZVBvaW50ZXIsXG4gICAgfSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFBsYWNlbWVudCBMb2dpYyAoc2hhcmVkIGJ5IHBvaW50ZXIsIHRhcCwga2V5Ym9hcmQsIGFuZCBkZWJ1ZyBBUEkpIC0tLS0tLS0tLS1cblxuICBwdWJsaWMgYXR0ZW1wdFBsYWNlbWVudChzY3VscHR1cmU6IFNjdWxwdHVyZUVudGl0eSwgY2hhbWJlcklkOiBDaGFtYmVySWQpOiBzdHJpbmcge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNjdWxwdHVyZS5wbGFjZWRDaGFtYmVyICE9PSBudWxsKSB7XG4gICAgICByZXR1cm4gJ2lnbm9yZWQnO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGNoYW1iZXIgaXMgbG9ja2VkIGJ5IGEgc2hpZnRpbmcgZ2FsbGVyeSBndWFyZFxuICAgIGlmICh0aGlzLmxvY2tlZENoYW1iZXJzLmluY2x1ZGVzKGNoYW1iZXJJZCkpIHtcbiAgICAgIHNjdWxwdHVyZS50YXJnZXRYID0gc2N1bHB0dXJlLmhvbWVYO1xuICAgICAgc2N1bHB0dXJlLnRhcmdldFkgPSBzY3VscHR1cmUuaG9tZVk7XG4gICAgICBzY3VscHR1cmUuc2hha2VUaW1lciA9IDAuMztcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJvdW5jZUludmFsaWQoKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgYCR7Q0hBTUJFUl9SVUxFU1tjaGFtYmVySWRdLm5hbWV9IGlzIExvY2tlZCBieSBHdWFyZGAsXG4gICAgICAgICdQbGFjZSBhbm90aGVyIHNjdWxwdHVyZSBmaXJzdCBvciB0YXAgU2hpZnQgUGF0cm9sJyxcbiAgICAgICAgJ3dhcm4nLFxuICAgICAgICAyLjZcbiAgICAgICk7XG4gICAgICByZXR1cm4gJ2xvY2tlZCc7XG4gICAgfVxuXG4gICAgY29uc3QgZXZhbFJlcyA9IGV2YWx1YXRlUGxhY2VtZW50KHNjdWxwdHVyZS5zcGVjLCBjaGFtYmVySWQpO1xuXG4gICAgLy8gRXZlcnkgcGxhY2VtZW50IGF0dGVtcHQgaW50byBhbiB1bmxvY2tlZCBjaGFtYmVyIGNvbnN1bWVzIDEgbW92ZVxuICAgIHRoaXMubW92ZXNMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5tb3Zlc0xlZnQgLSAxKTtcbiAgICB0aGlzLnR1cm5Db3VudGVyKys7XG5cbiAgICBpZiAoZXZhbFJlcy5pc0RlZXBlc3QpIHtcbiAgICAgIC8vIFZhbGlkICYgZGVlcGVzdCBwbGFjZW1lbnQhXG4gICAgICBjb25zdCBleGlzdGluZ0luQ2hhbWJlciA9IHRoaXMuc2N1bHB0dXJlcy5maWx0ZXIoXG4gICAgICAgIChzKSA9PiBzLnBsYWNlZENoYW1iZXIgPT09IGNoYW1iZXJJZFxuICAgICAgKS5sZW5ndGg7XG4gICAgICBjb25zdCBzbG90ID0gZ2V0Q2hhbWJlclNsb3RQb3NpdGlvbihjaGFtYmVySWQsIGV4aXN0aW5nSW5DaGFtYmVyLCB0aGlzLmxheW91dCk7XG4gICAgICBzY3VscHR1cmUucGxhY2VkQ2hhbWJlciA9IGNoYW1iZXJJZDtcbiAgICAgIHNjdWxwdHVyZS5wbGFjZWRTbG90SW5kZXggPSBleGlzdGluZ0luQ2hhbWJlcjtcbiAgICAgIHNjdWxwdHVyZS50YXJnZXRYID0gc2xvdC54O1xuICAgICAgc2N1bHB0dXJlLnRhcmdldFkgPSBzbG90Lnk7XG4gICAgICBzY3VscHR1cmUuZ2xvd1RpbWVyID0gMC45O1xuXG4gICAgICBjb25zdCBkZXB0aEJvbnVzID0gQ0hBTUJFUl9SVUxFU1tjaGFtYmVySWRdLmRlcHRoICogNDA7XG4gICAgICBjb25zdCBkZWxpY2F0ZUJvbnVzID0gc2N1bHB0dXJlLnNwZWMuZGVsaWNhdGUgPyA2MCA6IDA7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMCArIGRlcHRoQm9udXMgKyBkZWxpY2F0ZUJvbnVzO1xuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlWYWxpZFBsYWNlKENIQU1CRVJfUlVMRVNbY2hhbWJlcklkXS5kZXB0aCk7XG4gICAgICB0aGlzLnNwYXduRHVzdEJ1cnN0KHNsb3QueCwgc2xvdC55LCAnI2UzYjg1NycsIDE2KTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgYCR7c2N1bHB0dXJlLnNwZWMubmFtZX0gQ3VyYXRlZCFgLFxuICAgICAgICBgRGVlcGVzdCBjaGFtYmVyOiAke0NIQU1CRVJfUlVMRVNbY2hhbWJlcklkXS5uYW1lfWAsXG4gICAgICAgICdzdWNjZXNzJyxcbiAgICAgICAgMi4xXG4gICAgICApO1xuXG4gICAgICBpZiAodGhpcy5nZXRQbGFjZWRDb3VudCgpID49IHRoaXMuZ2V0VG90YWxTaGFwZXMoKSkge1xuICAgICAgICB0aGlzLmhhbmRsZVdpbigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yb2xsR3VhcmRzKHRydWUpO1xuICAgICAgICB0aGlzLmNoZWNrT3V0T2ZNb3ZlcygpO1xuICAgICAgfVxuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgcmV0dXJuICdwbGFjZWQnO1xuICAgIH1cblxuICAgIC8vIEJvdW5jZSBiYWNrIHRvIG1hcmJsZSBwZWRlc3RhbFxuICAgIHNjdWxwdHVyZS50YXJnZXRYID0gc2N1bHB0dXJlLmhvbWVYO1xuICAgIHNjdWxwdHVyZS50YXJnZXRZID0gc2N1bHB0dXJlLmhvbWVZO1xuICAgIHNjdWxwdHVyZS5zaGFrZVRpbWVyID0gMC4zNTtcblxuICAgIGlmIChldmFsUmVzLnZhbGlkICYmICFldmFsUmVzLmlzRGVlcGVzdCkge1xuICAgICAgLy8gVmFsaWQgb3V0ZXIgY2hhbWJlciwgYnV0IGNhbiBnbyBkZWVwZXIhIERvZXMgbm90IGNyYWNrIGRlbGljYXRlIGFydGlmYWN0cy5cbiAgICAgIHRoaXMuYXVkaW8ucGxheURlZXBlckhpbnQoKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ0NhbiBHbyBEZWVwZXIhJyxcbiAgICAgICAgZXZhbFJlcy5kZWVwZXN0SGludCxcbiAgICAgICAgJ3dhcm4nLFxuICAgICAgICAzLjBcbiAgICAgICk7XG4gICAgICB0aGlzLnJvbGxHdWFyZHModHJ1ZSk7XG4gICAgICB0aGlzLmNoZWNrT3V0T2ZNb3ZlcygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgcmV0dXJuICdub3RfZGVlcGVzdCc7XG4gICAgfVxuXG4gICAgLy8gSW52YWxpZCBjaGFtYmVyIHBsYWNlbWVudFxuICAgIGNvbnN0IHJlYXNvbiA9IGV2YWxSZXMuZmFpbGluZ1JlYXNvbnNbMF0gPz8gJ0RvZXMgbm90IG1lZXQgY2hhbWJlciBydWxlcyc7XG4gICAgdGhpcy5zcGF3bkR1c3RCdXJzdChzY3VscHR1cmUueCwgc2N1bHB0dXJlLnksICcjZDY2NTRlJywgMTApO1xuXG4gICAgaWYgKHNjdWxwdHVyZS5zcGVjLmRlbGljYXRlKSB7XG4gICAgICBzY3VscHR1cmUuY3JhY2tzICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDcmFjaygpO1xuICAgICAgaWYgKHNjdWxwdHVyZS5jcmFja3MgPj0gMikge1xuICAgICAgICBzY3VscHR1cmUuc2hhdHRlcmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlMb3NlRGltKCk7XG4gICAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgICAnRGVsaWNhdGUgQXJ0aWZhY3QgU2hhdHRlcmVkIScsXG4gICAgICAgICAgcmVhc29uLFxuICAgICAgICAgICdlcnJvcicsXG4gICAgICAgICAgMy41XG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Mb3NlKFxuICAgICAgICAgIGBUaGUgZGVsaWNhdGUgJHtzY3VscHR1cmUuc3BlYy5uYW1lfSBzaGF0dGVyZWQgYWZ0ZXIgdHdvIGludmFsaWQgcGxhY2VtZW50cyAoJHtyZWFzb259KS5gXG4gICAgICAgICk7XG4gICAgICAgIHJldHVybiAnc2hhdHRlcmVkJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgICBgSW52YWxpZDogJHtyZWFzb259YCxcbiAgICAgICAgICAnRGVsaWNhdGUgYXJ0aWZhY3QgY3JhY2tlZCAoMS8yKSBcdTIwMTQgb25lIG1vcmUgbWlzdGFrZSB3aWxsIHNoYXR0ZXIgaXQhJyxcbiAgICAgICAgICAnZXJyb3InLFxuICAgICAgICAgIDMuNFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCb3VuY2VJbnZhbGlkKCk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgIGBJbnZhbGlkIGZvciAke0NIQU1CRVJfUlVMRVNbY2hhbWJlcklkXS5uYW1lfWAsXG4gICAgICAgIHJlYXNvbixcbiAgICAgICAgJ2Vycm9yJyxcbiAgICAgICAgMy4wXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMucm9sbEd1YXJkcyh0cnVlKTtcbiAgICB0aGlzLmNoZWNrT3V0T2ZNb3ZlcygpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICByZXR1cm4gJ2ludmFsaWQnO1xuICB9XG5cbiAgcHVibGljIHBsYWNlU2hhcGVCeUlkKHNoYXBlSWQ6IHN0cmluZywgY2hhbWJlcklkOiBDaGFtYmVySWQpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNjID0gdGhpcy5zY3VscHR1cmVzLmZpbmQoKHMpID0+IHMuc3BlYy5pZCA9PT0gc2hhcGVJZCk7XG4gICAgaWYgKCFzYykgcmV0dXJuICdub3RfZm91bmQnO1xuICAgIHJldHVybiB0aGlzLmF0dGVtcHRQbGFjZW1lbnQoc2MsIGNoYW1iZXJJZCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrT3V0T2ZNb3ZlcygpOiB2b2lkIHtcbiAgICBpZiAoXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICB0aGlzLm1vdmVzTGVmdCA8PSAwICYmXG4gICAgICB0aGlzLmdldFBsYWNlZENvdW50KCkgPCB0aGlzLmdldFRvdGFsU2hhcGVzKClcbiAgICApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheUxvc2VEaW0oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVDaGFuZ2UoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTG9zZShcbiAgICAgICAgJ1RoZSBnYWxsZXJ5IGxpZ2h0cyBkaW1tZWQgb3V0IGJlZm9yZSBhbGwgc2N1bHB0dXJlcyByZWFjaGVkIHRoZWlyIGNoYW1iZXJzLidcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXaW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnd2luJztcbiAgICB0aGlzLmxvY2tlZENoYW1iZXJzID0gW107XG4gICAgdGhpcy5hY3RpdmVTY3VscHR1cmUgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuXG4gICAgY29uc3QgbW92ZXNVc2VkID0gdGhpcy5tYXhNb3ZlcyAtIHRoaXMubW92ZXNMZWZ0O1xuICAgIGNvbnN0IHBlcmZlY3RNb3ZlcyA9IHRoaXMuZ2V0VG90YWxTaGFwZXMoKTtcbiAgICBjb25zdCBhbnlDcmFja3MgPSB0aGlzLnNjdWxwdHVyZXMuc29tZSgocykgPT4gcy5jcmFja3MgPiAwKTtcbiAgICBsZXQgc3RhcnMgPSAxO1xuICAgIGlmIChtb3Zlc1VzZWQgPD0gcGVyZmVjdE1vdmVzICsgMSAmJiAhYW55Q3JhY2tzKSBzdGFycyA9IDM7XG4gICAgZWxzZSBpZiAobW92ZXNVc2VkIDw9IHBlcmZlY3RNb3ZlcyArIDMpIHN0YXJzID0gMjtcblxuICAgIGNvbnN0IGVmZmljaWVuY3lCb251cyA9IHRoaXMubW92ZXNMZWZ0ICogMzU7XG4gICAgdGhpcy5zY29yZSArPSBlZmZpY2llbmN5Qm9udXM7XG5cbiAgICBjb25zdCBsdmxJZCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCkuaWQ7XG4gICAgY29uc3QgcHJldlN0YXJzID0gdGhpcy5wcm9ncmVzcy5jb21wbGV0ZWRTdGFyc1tsdmxJZF0gPz8gMDtcbiAgICB0aGlzLnByb2dyZXNzLmNvbXBsZXRlZFN0YXJzW2x2bElkXSA9IE1hdGgubWF4KHByZXZTdGFycywgc3RhcnMpO1xuICAgIHRoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5wcm9ncmVzcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMucHJvZ3Jlc3MuaGlnaGVzdFVubG9ja2VkID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLnByb2dyZXNzLmhpZ2hlc3RVbmxvY2tlZCxcbiAgICAgIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLmxldmVsSW5kZXggKyAxKVxuICAgICk7XG4gICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVdpbkJyYXNzKCk7XG4gICAgdGhpcy5zcGF3bkNlbGVicmF0aW9uQ29uZmV0dGkoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRlQ2hhbmdlKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25XaW4oXG4gICAgICBzdGFycyxcbiAgICAgIG1vdmVzVXNlZCxcbiAgICAgIHRoaXMubWF4TW92ZXMsXG4gICAgICB0aGlzLnNjb3JlLFxuICAgICAgdGhpcy5sZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aCAtIDFcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBzdWJ0ZXh0OiBzdHJpbmcgfCB1bmRlZmluZWQsXG4gICAgdG9uZTogRmVlZGJhY2tCYW5uZXJbJ3RvbmUnXSxcbiAgICBkdXJhdGlvbjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyID0geyB0ZXh0LCBzdWJ0ZXh0LCB0b25lLCB0aW1lcjogZHVyYXRpb24sIG1heFRpbWVyOiBkdXJhdGlvbiB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkR1c3RCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSA0MCArIE1hdGgucmFuZG9tKCkgKiAxMTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICByYWRpdXM6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDAuOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DZWxlYnJhdGlvbkNvbmZldHRpKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsnI2U2Yjg1YycsICcjMmI3YTc4JywgJyNkOTdiNTQnLCAnIzljNmZhOCcsICcjNGM4Y2I1JywgJyNmZmY4ZTgnXTtcbiAgICBjb25zdCBraW5kczogQ29uZmV0dGlQaWVjZVsna2luZCddW10gPSBbJ3NxdWFyZScsICdyaG9tYnVzJywgJ3JlY3QnXTtcbiAgICBjb25zdCBjeCA9IHRoaXMubGF5b3V0LnZlbm4ueCArIHRoaXMubGF5b3V0LnZlbm4udyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMubGF5b3V0LnZlbm4ueSArIHRoaXMubGF5b3V0LnZlbm4uaCAqIDAuMzI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IC1NYXRoLlBJICogMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogTWF0aC5QSSAqIDEuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDEyMCArIE1hdGgucmFuZG9tKCkgKiAyNjA7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0MCxcbiAgICAgICAgeTogY3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2MCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNjAsXG4gICAgICAgIHNpemU6IDYgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdkFuZ2xlOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAga2luZDoga2luZHNbaSAlIGtpbmRzLmxlbmd0aF0sXG4gICAgICAgIGxpZmU6IDIuNiArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFBvaW50ZXIsIFRvdWNoLCBLZXlib2FyZCAmIEdhbWVwYWQgQ29udHJvbHMgLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgYmluZElucHV0KCk6IHZvaWQge1xuICAgIGNvbnN0IGdldENhbnZhc1BvcyA9IChlOiBQb2ludGVyRXZlbnQpOiBWZWMyID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGUuY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgICAgeTogZS5jbGllbnRZIC0gcmVjdC50b3AsXG4gICAgICB9O1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBjb25zdCBwb3MgPSBnZXRDYW52YXNQb3MoZSk7XG4gICAgICB0aGlzLnBvaW50ZXIgPSBwb3M7XG5cbiAgICAgIC8vIDEuIENoZWNrIGlmIGdyYWJiaW5nIGFuIHVucGxhY2VkIHNjdWxwdHVyZVxuICAgICAgY29uc3QgaGl0ID0gdGhpcy5oaXRUZXN0U2N1bHB0dXJlKHBvcy54LCBwb3MueSk7XG4gICAgICBpZiAoaGl0KSB7XG4gICAgICAgIHRoaXMuYWN0aXZlU2N1bHB0dXJlID0gaGl0O1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLmhvdmVyZWRDaGFtYmVyID0gaGl0VGVzdENoYW1iZXIocG9zLngsIHBvcy55LCB0aGlzLmxheW91dCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMuY2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIHN5bnRoZXRpYyBwb2ludGVyIGV2ZW50c1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMi4gVGFwLXRvLXBsYWNlIHN1cHBvcnQ6IGlmIGEgc2N1bHB0dXJlIGlzIGFscmVhZHkgc2VsZWN0ZWQsIHRhcHBpbmcgYSBjaGFtYmVyIHBsYWNlcyBpdCFcbiAgICAgIGlmICh0aGlzLmFjdGl2ZVNjdWxwdHVyZSAmJiAhdGhpcy5pc0RyYWdnaW5nKSB7XG4gICAgICAgIGNvbnN0IGNoID0gaGl0VGVzdENoYW1iZXIocG9zLngsIHBvcy55LCB0aGlzLmxheW91dCk7XG4gICAgICAgIGlmIChjaCkge1xuICAgICAgICAgIGNvbnN0IHNjID0gdGhpcy5hY3RpdmVTY3VscHR1cmU7XG4gICAgICAgICAgdGhpcy5hY3RpdmVTY3VscHR1cmUgPSBudWxsO1xuICAgICAgICAgIHRoaXMuaG92ZXJlZENoYW1iZXIgPSBudWxsO1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlbWVudChzYywgY2gpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuYWN0aXZlU2N1bHB0dXJlID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRDaGFtYmVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgY29uc3QgcG9zID0gZ2V0Q2FudmFzUG9zKGUpO1xuICAgICAgdGhpcy5wb2ludGVyID0gcG9zO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgY29uc3QgY2ggPSBoaXRUZXN0Q2hhbWJlcihwb3MueCwgcG9zLnksIHRoaXMubGF5b3V0KTtcbiAgICAgIHRoaXMuaG92ZXJlZENoYW1iZXIgPSBjaDtcblxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZyAmJiB0aGlzLmFjdGl2ZVNjdWxwdHVyZSAmJiBjaCAhPT0gdGhpcy5sYXN0SG92ZXJlZENoYW1iZXIpIHtcbiAgICAgICAgdGhpcy5sYXN0SG92ZXJlZENoYW1iZXIgPSBjaDtcbiAgICAgICAgaWYgKGNoKSB7XG4gICAgICAgICAgY29uc3QgZXYgPSBldmFsdWF0ZVBsYWNlbWVudCh0aGlzLmFjdGl2ZVNjdWxwdHVyZS5zcGVjLCBjaCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5R2F0ZVRpY2soZXYudmFsaWQgJiYgIXRoaXMubG9ja2VkQ2hhbWJlcnMuaW5jbHVkZXMoY2gpKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDdXJzb3IgYWZmb3JkYW5jZVxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZykge1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZ3JhYmJpbmcnO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmhpdFRlc3RTY3VscHR1cmUocG9zLngsIHBvcy55KSkge1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZ3JhYic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCByZWxlYXNlUG9pbnRlciA9IChlOiBQb2ludGVyRXZlbnQpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nIHx8ICF0aGlzLmFjdGl2ZVNjdWxwdHVyZSkgcmV0dXJuO1xuICAgICAgY29uc3QgcG9zID0gZ2V0Q2FudmFzUG9zKGUpO1xuICAgICAgdGhpcy5wb2ludGVyID0gcG9zO1xuICAgICAgY29uc3Qgc2MgPSB0aGlzLmFjdGl2ZVNjdWxwdHVyZTtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2RlZmF1bHQnO1xuXG4gICAgICBjb25zdCBjaCA9IGhpdFRlc3RDaGFtYmVyKHBvcy54LCBwb3MueSwgdGhpcy5sYXlvdXQpO1xuICAgICAgaWYgKGNoKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlU2N1bHB0dXJlID0gbnVsbDtcbiAgICAgICAgdGhpcy5ob3ZlcmVkQ2hhbWJlciA9IG51bGw7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlbWVudChzYywgY2gpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gS2VlcCBzZWxlY3RlZCBpZiBiYXJlbHkgZHJhZ2dlZCAodGFwLXRvLXNlbGVjdCksIG90aGVyd2lzZSByZXR1cm4gaG9tZVxuICAgICAgICBjb25zdCBkaXN0RnJvbUhvbWUgPSBNYXRoLmh5cG90KHBvcy54IC0gc2MuaG9tZVgsIHBvcy55IC0gc2MuaG9tZVkpO1xuICAgICAgICBzYy50YXJnZXRYID0gc2MuaG9tZVg7XG4gICAgICAgIHNjLnRhcmdldFkgPSBzYy5ob21lWTtcbiAgICAgICAgaWYgKGRpc3RGcm9tSG9tZSA+IDM4KSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVTY3VscHR1cmUgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHJlbGVhc2VQb2ludGVyKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgcmVsZWFzZVBvaW50ZXIpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAncicgfHwgZS5rZXkgPT09ICdSJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIHRoaXMucmVzdGFydExldmVsKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdUYWInICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmN5Y2xlU2VsZWN0ZWRTY3VscHR1cmUoZS5zaGlmdEtleSA/IC0xIDogMSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgICAgICBpZiAobHZsLmd1YXJkQ291bnQgPiAwKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2hpZnRHdWFyZHNBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZVNlbGVjdGVkU2N1bHB0dXJlKGRpcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdW5wbGFjZWQgPSB0aGlzLnNjdWxwdHVyZXMuZmlsdGVyKChzKSA9PiBzLnBsYWNlZENoYW1iZXIgPT09IG51bGwpO1xuICAgIGlmICh1bnBsYWNlZC5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBpZHggPSB0aGlzLmFjdGl2ZVNjdWxwdHVyZSA/IHVucGxhY2VkLmluZGV4T2YodGhpcy5hY3RpdmVTY3VscHR1cmUpIDogLTE7XG4gICAgY29uc3QgbmV4dElkeCA9IChpZHggKyBkaXIgKyB1bnBsYWNlZC5sZW5ndGgpICUgdW5wbGFjZWQubGVuZ3RoO1xuICAgIHRoaXMuYWN0aXZlU2N1bHB0dXJlID0gdW5wbGFjZWRbbmV4dElkeF07XG4gICAgdGhpcy5hdWRpby5wbGF5UGlja3VwKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0eXBlb2YgbmF2aWdhdG9yID09PSAndW5kZWZpbmVkJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IGdwID0gcGFkcz8uWzBdO1xuICAgIGlmICghZ3ApIHJldHVybjtcblxuICAgIGNvbnN0IGF4ID0gTWF0aC5hYnMoZ3AuYXhlc1swXSA/PyAwKSA+IDAuMiA/IGdwLmF4ZXNbMF0gOiAwO1xuICAgIGNvbnN0IGF5ID0gTWF0aC5hYnMoZ3AuYXhlc1sxXSA/PyAwKSA+IDAuMiA/IGdwLmF4ZXNbMV0gOiAwO1xuICAgIGlmIChheCAhPT0gMCB8fCBheSAhPT0gMCkge1xuICAgICAgdGhpcy5wb2ludGVyLnggPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLmxheW91dC53aWR0aCwgdGhpcy5wb2ludGVyLnggKyBheCAqIDQyMCAqIGR0KSk7XG4gICAgICB0aGlzLnBvaW50ZXIueSA9IE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMubGF5b3V0LmhlaWdodCwgdGhpcy5wb2ludGVyLnkgKyBheSAqIDQyMCAqIGR0KSk7XG4gICAgICB0aGlzLmhvdmVyZWRDaGFtYmVyID0gaGl0VGVzdENoYW1iZXIodGhpcy5wb2ludGVyLngsIHRoaXMucG9pbnRlci55LCB0aGlzLmxheW91dCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgIGlmIChncC5idXR0b25zWzRdPy5wcmVzc2VkIHx8IGdwLmJ1dHRvbnNbNV0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5jeWNsZVNlbGVjdGVkU2N1bHB0dXJlKGdwLmJ1dHRvbnNbNV0/LnByZXNzZWQgPyAxIDogLTEpO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbMF0/LnByZXNzZWQgJiYgdGhpcy5hY3RpdmVTY3VscHR1cmUgJiYgdGhpcy5ob3ZlcmVkQ2hhbWJlcikge1xuICAgICAgICBjb25zdCBzYyA9IHRoaXMuYWN0aXZlU2N1bHB0dXJlO1xuICAgICAgICB0aGlzLmFjdGl2ZVNjdWxwdHVyZSA9IG51bGw7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlbWVudChzYywgdGhpcy5ob3ZlcmVkQ2hhbWJlcik7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGl0VGVzdFNjdWxwdHVyZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IFNjdWxwdHVyZUVudGl0eSB8IG51bGwge1xuICAgIGNvbnN0IGhpdFIgPSBNYXRoLm1heCh0aGlzLmxheW91dC5zaGFwZVJhZGl1cyAqIDEuMzUsIDMyKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zY3VscHR1cmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzYyA9IHRoaXMuc2N1bHB0dXJlc1tpXTtcbiAgICAgIGlmIChzYy5wbGFjZWRDaGFtYmVyICE9PSBudWxsKSBjb250aW51ZTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHggLSBzYy54LCB5IC0gc2MueSkgPD0gaGl0Uikge1xuICAgICAgICByZXR1cm4gc2M7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHVibGljIGdldFBvaW50ZXIoKTogVmVjMiB7XG4gICAgcmV0dXJuIHRoaXMucG9pbnRlcjtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR2FsbGVyeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBWZW5uR2FsbGVyeUdhbWUgfSBmcm9tICcuL2dhbWUnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgd2l0aCBmYWxsYmFjayBmb250IGlmIGZvbnQgbG9hZGluZyBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgaWYgKCFjYW52YXMpIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZ2FtZS1jYW52YXMnKTtcblxuICBjb25zdCBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIGNvbnN0IHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBjb25zdCB3aW5nc092ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luZ3Mtb3ZlcmxheScpITtcbiAgY29uc3Qgd2luT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tb3ZlcmxheScpITtcbiAgY29uc3QgbG9zZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbG9zZS1vdmVybGF5JykhO1xuXG4gIGNvbnN0IGh1ZExldmVsTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLWxhYmVsJykhO1xuICBjb25zdCBodWRMZXZlbE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLW5hbWUnKSE7XG4gIGNvbnN0IGh1ZFBsYWNlZENvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wbGFjZWQtY291bnQnKSE7XG4gIGNvbnN0IGh1ZE1vdmVzTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1vdmVzLWxhYmVsJykhO1xuICBjb25zdCBodWRMaWdodEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpZ2h0LWZpbGwnKSE7XG5cbiAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICBjb25zdCBidG5PcGVuV2luZ3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9wZW4td2luZ3MnKSE7XG4gIGNvbnN0IGJ0bkNsb3NlV2luZ3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXdpbmdzJykhO1xuICBjb25zdCBidG5XaW5ncyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td2luZ3MnKSE7XG4gIGNvbnN0IGJ0blNoaWZ0R3VhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNoaWZ0LWd1YXJkJykhO1xuICBjb25zdCBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykhO1xuICBjb25zdCBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBjb25zdCBidG5OZXh0TGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSE7XG4gIGNvbnN0IGJ0bldpblJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4td2luLXJlcGxheScpITtcbiAgY29uc3QgYnRuTG9zZVJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb3NlLXJldHJ5JykhO1xuICBjb25zdCBidG5Mb3NlV2luZ3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxvc2Utd2luZ3MnKSE7XG4gIGNvbnN0IHdpbmdzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW5ncy1ncmlkJykhO1xuXG4gIGNvbnN0IHdpblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi10aXRsZScpITtcbiAgY29uc3Qgd2luU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLXN0YXJzJykhO1xuICBjb25zdCB3aW5TdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW4tc3VidGl0bGUnKSE7XG4gIGNvbnN0IHdpbk1vdmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbi1tb3ZlcycpITtcbiAgY29uc3Qgd2luU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2luLXNjb3JlJykhO1xuICBjb25zdCBsb3NlUmVhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvc2UtcmVhc29uJykhO1xuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbGxlcnlBdWRpbygpO1xuICBsZXQgcmV0dXJuVG9UaXRsZUZyb21XaW5ncyA9IHRydWU7XG5cbiAgY29uc3QgdXBkYXRlTXV0ZUxhYmVsID0gKCkgPT4ge1xuICAgIGJ0bk11dGUudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFZlbm5HYWxsZXJ5R2FtZShjYW52YXMsIGF1ZGlvLCB7XG4gICAgb25TdGF0ZUNoYW5nZTogKCkgPT4gc3luY0h1ZCgpLFxuICAgIG9uV2luOiAoc3RhcnMsIG1vdmVzVXNlZCwgbWF4TW92ZXMsIHNjb3JlLCBoYXNOZXh0KSA9PiB7XG4gICAgICBjb25zdCBsdmwgPSBnYW1lLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgICAgd2luVGl0bGUudGV4dENvbnRlbnQgPSBgV2luZyAke2x2bC5pZH0gQ3VyYXRlZCFgO1xuICAgICAgd2luU3RhcnMuaW5uZXJIVE1MID1cbiAgICAgICAgJ1x1MjYwNScucmVwZWF0KHN0YXJzKSArIGA8c3BhbiBjbGFzcz1cInN0YXItZGltXCI+JHsnXHUyNjA1Jy5yZXBlYXQoMyAtIHN0YXJzKX08L3NwYW4+YDtcbiAgICAgIHdpblN1YnRpdGxlLnRleHRDb250ZW50ID0gaGFzTmV4dFxuICAgICAgICA/ICdHb2xkZW4gc3BvdGxpZ2h0cyBpbGx1bWluYXRlIHlvdXIgbWF0aGVtYXRpY2FsbHkgc291bmQgZ2FsbGVyeS4nXG4gICAgICAgIDogJ01hc3RlciBBcmNoaXRlY3QhIFlvdSBjdXJhdGVkIGV2ZXJ5IHdpbmcgb2YgdGhlIEdyYW5kIEdlb21ldHJ5IE11c2V1bS4nO1xuICAgICAgd2luTW92ZXMudGV4dENvbnRlbnQgPSBgJHttb3Zlc1VzZWR9LyR7bWF4TW92ZXN9YDtcbiAgICAgIHdpblNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgICAgIGJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9IGhhc05leHQgPyAnTmV4dCBXaW5nJyA6ICdSZXBsYXkgQ2FtcGFpZ24nO1xuICAgICAgd2luT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9LFxuICAgIG9uTG9zZTogKHJlYXNvbikgPT4ge1xuICAgICAgbG9zZVJlYXNvbi50ZXh0Q29udGVudCA9IHJlYXNvbjtcbiAgICAgIGxvc2VPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGZ1bmN0aW9uIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gZ2FtZS5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBodWRMZXZlbExhYmVsLnRleHRDb250ZW50ID0gYFdpbmcgJHtsdmwuaWR9LyR7TEVWRUxTLmxlbmd0aH1gO1xuICAgIGh1ZExldmVsTmFtZS50ZXh0Q29udGVudCA9IGx2bC50aXRsZTtcbiAgICBodWRQbGFjZWRDb3VudC50ZXh0Q29udGVudCA9IGAke2dhbWUuZ2V0UGxhY2VkQ291bnQoKX0vJHtnYW1lLmdldFRvdGFsU2hhcGVzKCl9YDtcbiAgICBodWRNb3Zlc0xhYmVsLmlubmVySFRNTCA9IGBNb3ZlczogPHN0cm9uZz4ke2dhbWUubW92ZXNMZWZ0fS8ke2dhbWUubWF4TW92ZXN9PC9zdHJvbmc+YDtcblxuICAgIGNvbnN0IHBjdCA9IGdhbWUubWF4TW92ZXMgPiAwID8gTWF0aC5yb3VuZCgoZ2FtZS5tb3Zlc0xlZnQgLyBnYW1lLm1heE1vdmVzKSAqIDEwMCkgOiAwO1xuICAgIGh1ZExpZ2h0RmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICBodWRMaWdodEZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgcGN0IDw9IDMwKTtcblxuICAgIGJ0blNoaWZ0R3VhcmQuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdoaWRkZW4nLFxuICAgICAgbHZsLmd1YXJkQ291bnQgPD0gMCB8fCBnYW1lLnNjcmVlbiAhPT0gJ3BsYXlpbmcnXG4gICAgKTtcblxuICAgIGNvbnN0IHNob3dIdWQgPSBnYW1lLnNjcmVlbiAhPT0gJ3RpdGxlJztcbiAgICBodWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG4gICAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGdhbWUuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICBpZiAoZ2FtZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgd2luT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGxvc2VPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgICB1cGRhdGVNdXRlTGFiZWwoKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHJlbmRlcldpbmdzR3JpZCgpOiB2b2lkIHtcbiAgICB3aW5nc0dyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzdGFycyA9IGdhbWUucHJvZ3Jlc3MuY29tcGxldGVkU3RhcnNbbHZsLmlkXSA/PyAwO1xuICAgICAgY29uc3QgdGlsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgdGlsZS5jbGFzc05hbWUgPSBgbGV2ZWwtdGlsZSR7aWR4ID09PSBnYW1lLmxldmVsSW5kZXggPyAnIGN1cnJlbnQnIDogJyd9YDtcbiAgICAgIHRpbGUuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtdGlsZS1udW1cIj5XaW5nICR7bHZsLmlkfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtdGlsZS1uYW1lXCI+JHtsdmwuc3VidGl0bGV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC10aWxlLXN0YXJzXCI+JHsnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpfSR7J1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyl9PC9kaXY+XG4gICAgICBgO1xuICAgICAgdGlsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgd2luZ3NPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICBnYW1lLnN0YXJ0R2FtZShpZHgpO1xuICAgICAgfSk7XG4gICAgICB3aW5nc0dyaWQuYXBwZW5kQ2hpbGQodGlsZSk7XG4gICAgfSk7XG4gIH1cblxuICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBnYW1lLnN0YXJ0R2FtZShnYW1lLmxldmVsSW5kZXgpO1xuICB9KTtcblxuICBidG5PcGVuV2luZ3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgcmV0dXJuVG9UaXRsZUZyb21XaW5ncyA9IHRydWU7XG4gICAgcmVuZGVyV2luZ3NHcmlkKCk7XG4gICAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHdpbmdzT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfSk7XG5cbiAgYnRuV2luZ3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgcmV0dXJuVG9UaXRsZUZyb21XaW5ncyA9IGZhbHNlO1xuICAgIHJlbmRlcldpbmdzR3JpZCgpO1xuICAgIHdpbmdzT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfSk7XG5cbiAgYnRuQ2xvc2VXaW5ncy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICB3aW5nc092ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHJldHVyblRvVGl0bGVGcm9tV2luZ3MgJiYgZ2FtZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG4gIH0pO1xuXG4gIGJ0blNoaWZ0R3VhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgZ2FtZS5zaGlmdEd1YXJkc0FjdGlvbigpO1xuICB9KTtcblxuICBidG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGdhbWUucmVzdGFydExldmVsKCk7XG4gIH0pO1xuXG4gIGJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB1cGRhdGVNdXRlTGFiZWwoKTtcbiAgfSk7XG5cbiAgYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHdpbk92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgZ2FtZS5uZXh0TGV2ZWwoKTtcbiAgfSk7XG5cbiAgYnRuV2luUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHdpbk92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgZ2FtZS5yZXN0YXJ0TGV2ZWwoKTtcbiAgfSk7XG5cbiAgYnRuTG9zZVJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGxvc2VPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGdhbWUucmVzdGFydExldmVsKCk7XG4gIH0pO1xuXG4gIGJ0bkxvc2VXaW5ncy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBsb3NlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICByZXR1cm5Ub1RpdGxlRnJvbVdpbmdzID0gZmFsc2U7XG4gICAgcmVuZGVyV2luZ3NHcmlkKCk7XG4gICAgd2luZ3NPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9KTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gZ2FtZS5yZXNpemUoKSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICBhdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB1cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGRlYnVnICYgcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHAgPSBnYW1lLmdldFBvaW50ZXIoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogZ2FtZS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBnYW1lLnNjb3JlLFxuICAgICAgICBsaXZlczogZ2FtZS5nZXRMaXZlcygpLFxuICAgICAgICBsZXZlbDogZ2FtZS5sZXZlbEluZGV4ICsgMSxcbiAgICAgICAgbW92ZXNMZWZ0OiBnYW1lLm1vdmVzTGVmdCxcbiAgICAgICAgbWF4TW92ZXM6IGdhbWUubWF4TW92ZXMsXG4gICAgICAgIHBsYWNlZENvdW50OiBnYW1lLmdldFBsYWNlZENvdW50KCksXG4gICAgICAgIHRvdGFsU2hhcGVzOiBnYW1lLmdldFRvdGFsU2hhcGVzKCksXG4gICAgICAgIGxvY2tlZENoYW1iZXJzOiBbLi4uZ2FtZS5sb2NrZWRDaGFtYmVyc10sXG4gICAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHAueCksIHk6IE1hdGgucm91bmQocC55KSB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGdhbWUuc2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnJlc3VtZSgpO1xuICAgIH0sXG4gICAgc3RhcnRMZXZlbChsZXZlbEluZGV4OiBudW1iZXIpIHtcbiAgICAgIGdhbWUuc3RhcnRHYW1lKGxldmVsSW5kZXgpO1xuICAgIH0sXG4gICAgcGxhY2VTaGFwZUJ5SWQoc2hhcGVJZDogc3RyaW5nLCBjaGFtYmVySWQpIHtcbiAgICAgIHJldHVybiBnYW1lLnBsYWNlU2hhcGVCeUlkKHNoYXBlSWQsIGNoYW1iZXJJZCk7XG4gICAgfSxcbiAgfTtcblxuICBzeW5jSHVkKCk7XG4gIGdhbWUuc3RhcnRMb29wKCk7XG59XG5cbmJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUE0REEsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtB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
