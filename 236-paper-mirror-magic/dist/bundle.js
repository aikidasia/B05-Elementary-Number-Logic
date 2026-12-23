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
  var FestivalAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "paper_mirror_magic_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      try {
        const res = await this.mgr.load({
          bgm: "assets/audio/festival_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.38, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
    getCtxAndOut() {
      if (this.mgr.isMuted()) return null;
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || ctx.state === "suspended") return null;
      return { ctx, out };
    }
    /** Crisp brass scissors snip / axis lock */
    playSnip() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2800, now);
      filter.Q.setValueAtTime(1.8, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      noise.connect(filter);
      filter.connect(g);
      g.connect(out);
      noise.start(now);
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.16, now);
      og.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc.connect(og);
      og.connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
    }
    /** Soft ink brush tap/stroke */
    playBrush(paintOn) {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      const baseFreq = paintOn ? 520 : 370;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(paintOn ? 680 : 280, now + 0.075);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.085);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    /** Gentle red shimmer warning when axis is asymmetrical */
    playMismatch() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.22);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.25);
    }
    /** Golden pentatonic chime + sparkle burst on symmetry match */
    playMatch(fullClear = false) {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const notes = fullClear ? [587.33, 659.25, 739.99, 880, 987.77, 1174.66] : [587.33, 739.99, 880, 1174.66];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.065;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        const overtone = ctx.createOscillator();
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.015);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.05, t);
        og.gain.exponentialRampToValueAtTime(1e-3, t + 0.3);
        osc.connect(g);
        overtone.connect(og);
        g.connect(out);
        og.connect(out);
        osc.start(t);
        overtone.start(t);
        osc.stop(t + 0.58);
        overtone.stop(t + 0.32);
      });
    }
    /** Warm airy lantern lift whoosh */
    playLanternLaunch() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.55);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 0.45);
      filter.Q.setValueAtTime(2.5, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(1e-3, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.14);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.55);
      noise.connect(filter);
      filter.connect(g);
      g.connect(out);
      noise.start(now);
    }
    /** Soft ember crackle tick when fuse is low */
    playFuseTick() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    /** Gentle descending cue when fuse burns out */
    playFuseOut() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const notes = [440, 392, 329.63, 293.66];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.13;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.35);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
    /** Light paper-tap UI click */
    playClick() {
      const audio = this.getCtxAndOut();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.045);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  };

  // src/levels.ts
  function makeSymmetricVertical(rightHalfTopToBottom) {
    const pts = [...rightHalfTopToBottom];
    for (let i = rightHalfTopToBottom.length - 2; i >= 1; i--) {
      const p = rightHalfTopToBottom[i];
      pts.push({ x: -p.x, y: p.y });
    }
    return pts;
  }
  function makeStarPolygon(points, rOuterEven, rOuterOdd, rInner) {
    const verts = [];
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const angle = i * Math.PI * 2 / total;
      const isOuter = i % 2 === 0;
      const outerIdx = i / 2;
      const r = isOuter ? outerIdx % 2 === 0 ? rOuterEven : rOuterOdd : rInner;
      verts.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r
      });
    }
    return verts;
  }
  function makeDualSymmetricPlaque() {
    const q1 = [
      { x: 0, y: -0.64 },
      { x: 0.24, y: -0.52 },
      { x: 0.48, y: -0.6 },
      { x: 0.68, y: -0.44 },
      { x: 0.74, y: -0.24 },
      { x: 0.9, y: -0.12 },
      { x: 0.9, y: 0 }
    ];
    const pts = [...q1];
    for (let i = q1.length - 2; i >= 0; i--) {
      pts.push({ x: q1[i].x, y: -q1[i].y });
    }
    const rightCount = pts.length;
    for (let i = rightCount - 2; i >= 1; i--) {
      pts.push({ x: -pts[i].x, y: pts[i].y });
    }
    return pts;
  }
  function makeDiagonalKite() {
    return [
      { x: -0.72, y: -0.72 },
      { x: -0.22, y: -0.78 },
      { x: 0.12, y: -0.52 },
      { x: 0.46, y: -0.54 },
      { x: 0.34, y: -0.06 },
      { x: 0.66, y: 0.3 },
      { x: 0.86, y: 0.86 },
      // Mirror across y = x: swap (x, y) of preceding points in reverse
      { x: 0.3, y: 0.66 },
      { x: -0.06, y: 0.34 },
      { x: -0.54, y: 0.46 },
      { x: -0.52, y: 0.12 },
      { x: -0.78, y: -0.22 }
    ];
  }
  function makeLanternCrest() {
    return makeSymmetricVertical([
      { x: 0, y: -0.88 },
      { x: 0.16, y: -0.68 },
      { x: 0.46, y: -0.64 },
      { x: 0.36, y: -0.44 },
      { x: 0.74, y: -0.24 },
      { x: 0.82, y: 0.1 },
      { x: 0.64, y: 0.42 },
      { x: 0.34, y: 0.56 },
      { x: 0.42, y: 0.78 },
      { x: 0.14, y: 0.68 },
      { x: 0, y: 0.86 }
    ]);
  }
  function makeDiamondCutout(cx, cy, rx, ry) {
    return [
      { x: cx, y: cy - ry },
      { x: cx + rx, y: cy },
      { x: cx, y: cy + ry },
      { x: cx - rx, y: cy }
    ];
  }
  var LEVELS = [
    // Level 1: Axis Placement — 1 Vertical Line of Symmetry
    {
      id: 1,
      mode: "axis",
      name: "Lantern Crest",
      subtitle: "Drag the gold mirror axis to find 1 vertical line of symmetry.",
      fuseSeconds: 60,
      polygon: makeLanternCrest(),
      cutouts: [
        makeDiamondCutout(0, -0.18, 0.16, 0.22),
        makeDiamondCutout(-0.42, 0.04, 0.11, 0.14),
        makeDiamondCutout(0.42, 0.04, 0.11, 0.14)
      ],
      validAngles: [90],
      startAngle: 25,
      paperColor: "#F7EFE2",
      accentColor: "#D9381E"
    },
    // Level 2: Grid Painting — Vertical Mirror (6x6)
    {
      id: 2,
      mode: "grid",
      name: "Crimson Blossom",
      subtitle: "Paint the right half so it mirrors the left lotus pattern.",
      fuseSeconds: 65,
      gridSize: 6,
      mirrorType: "vertical",
      targetGrid: [
        [0, 0, 1, 1, 0, 0],
        [0, 1, 1, 1, 1, 0],
        [1, 1, 0, 0, 1, 1],
        [1, 0, 1, 1, 0, 1],
        [0, 1, 1, 1, 1, 0],
        [0, 0, 1, 1, 0, 0]
      ],
      initialErrors: [[2, 3], [5, 5]]
    },
    // Level 3: Axis Placement — 1 Diagonal Line of Symmetry (45°)
    {
      id: 3,
      mode: "axis",
      name: "Festival Kite",
      subtitle: "Rotate the mirror axis to find 1 diagonal line of symmetry.",
      fuseSeconds: 60,
      polygon: makeDiagonalKite(),
      cutouts: [
        makeDiamondCutout(-0.22, -0.22, 0.14, 0.14),
        makeDiamondCutout(0.24, 0.24, 0.12, 0.12)
      ],
      validAngles: [45],
      startAngle: 120,
      paperColor: "#F7EFE2",
      accentColor: "#D9381E"
    },
    // Level 4: Grid Painting — Horizontal Mirror (6x6)
    {
      id: 4,
      mode: "grid",
      name: "Bridge Reflection",
      subtitle: "Reflect the arched lantern bridge across the horizontal water line.",
      fuseSeconds: 65,
      gridSize: 6,
      mirrorType: "horizontal",
      targetGrid: [
        [0, 1, 1, 1, 1, 0],
        [1, 1, 0, 0, 1, 1],
        [1, 0, 1, 1, 0, 1],
        [1, 0, 1, 1, 0, 1],
        [1, 1, 0, 0, 1, 1],
        [0, 1, 1, 1, 1, 0]
      ],
      initialErrors: [[4, 2], [5, 0]]
    },
    // Level 5: Axis Placement — 2 Lines of Symmetry (0° & 90°)
    {
      id: 5,
      mode: "axis",
      name: "Twin-Crest Plaque",
      subtitle: "Find both lines of symmetry (horizontal and vertical).",
      fuseSeconds: 70,
      polygon: makeDualSymmetricPlaque(),
      cutouts: [
        makeDiamondCutout(0, 0, 0.22, 0.15),
        makeDiamondCutout(-0.54, 0, 0.12, 0.1),
        makeDiamondCutout(0.54, 0, 0.12, 0.1)
      ],
      validAngles: [0, 90],
      startAngle: 45,
      paperColor: "#F7EFE2",
      accentColor: "#D9381E"
    },
    // Level 6: Grid Painting — Diagonal Mirror (6x6, \)
    {
      id: 6,
      mode: "grid",
      name: "Diagonal Fan",
      subtitle: "Paint the lower-left triangle to mirror across the diagonal fold.",
      fuseSeconds: 75,
      gridSize: 6,
      mirrorType: "diag_main",
      targetGrid: [
        [1, 1, 1, 0, 0, 0],
        [1, 1, 0, 1, 0, 0],
        [1, 0, 1, 1, 1, 0],
        [0, 1, 1, 1, 0, 1],
        [0, 0, 1, 0, 1, 1],
        [0, 0, 0, 1, 1, 1]
      ],
      initialErrors: [[4, 0], [5, 2]]
    },
    // Level 7: Axis Placement — 4 Lines of Symmetry (0°, 45°, 90°, 135°)
    {
      id: 7,
      mode: "axis",
      name: "Star Medallion",
      subtitle: "Discover all 4 lines of symmetry on this imperial festival star.",
      fuseSeconds: 80,
      polygon: makeStarPolygon(8, 0.88, 0.76, 0.44),
      cutouts: [
        makeStarPolygon(4, 0.24, 0.24, 0.14)
      ],
      validAngles: [0, 45, 90, 135],
      startAngle: 20,
      paperColor: "#F7EFE2",
      accentColor: "#D9381E"
    },
    // Level 8: Grid Painting — Dual 4-Way Kaleidoscope (8x8)
    {
      id: 8,
      mode: "grid",
      name: "Grand Kaleidoscope",
      subtitle: "Complete the 4-way mirror medallion across both axes!",
      fuseSeconds: 95,
      gridSize: 8,
      mirrorType: "both",
      targetGrid: [
        [0, 0, 1, 1, 1, 1, 0, 0],
        [0, 1, 0, 1, 1, 0, 1, 0],
        [1, 0, 1, 0, 0, 1, 0, 1],
        [1, 1, 0, 1, 1, 0, 1, 1],
        [1, 1, 0, 1, 1, 0, 1, 1],
        [1, 0, 1, 0, 0, 1, 0, 1],
        [0, 1, 0, 1, 1, 0, 1, 0],
        [0, 0, 1, 1, 1, 1, 0, 0]
      ],
      initialErrors: [[0, 7], [5, 3], [7, 1]]
    }
  ];

  // src/symmetry.ts
  function normalizeAxisAngle(deg) {
    let a = deg % 180;
    if (a < 0) a += 180;
    if (a >= 179.999) a = 0;
    return a;
  }
  function axisAngleDiff(aDeg, bDeg) {
    const a = normalizeAxisAngle(aDeg);
    const b = normalizeAxisAngle(bDeg);
    const diff = Math.abs(a - b);
    return Math.min(diff, 180 - diff);
  }
  function snapAxisAngle(deg, snapThresholdDeg = 4.5) {
    const norm = normalizeAxisAngle(deg);
    const step = 15;
    const nearest = Math.round(norm / step) * step;
    if (Math.abs(norm - nearest) <= snapThresholdDeg) {
      return normalizeAxisAngle(nearest);
    }
    return norm;
  }
  function matchValidAxis(angleDeg, validAngles, toleranceDeg = 5.5) {
    for (const valid of validAngles) {
      if (axisAngleDiff(angleDeg, valid) <= toleranceDeg) {
        return normalizeAxisAngle(valid);
      }
    }
    return null;
  }
  var SymmetryMaskHelper = class {
    canvas;
    ctx;
    size;
    constructor(size = 256) {
      this.size = size;
      this.canvas = document.createElement("canvas");
      this.canvas.width = size;
      this.canvas.height = size;
      const ctx = this.canvas.getContext("2d");
      if (!ctx) throw new Error("Failed to create offscreen 2D context");
      this.ctx = ctx;
    }
    traceShape(ctx, polygon, cutouts, radius) {
      ctx.beginPath();
      for (let i = 0; i < polygon.length; i++) {
        const px = polygon[i].x * radius;
        const py = polygon[i].y * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (cutouts) {
        for (const hole of cutouts) {
          for (let i = 0; i < hole.length; i++) {
            const px = hole[i].x * radius;
            const py = hole[i].y * radius;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
      }
    }
    /**
     * Rebuilds the red mismatch canvas for the given level and axis angle.
     * Returns the offscreen canvas ready to draw centered on the medallion.
     */
    renderMismatchCanvas(level, angleDeg, pulseAlpha) {
      const ctx = this.ctx;
      const s = this.size;
      const half = s / 2;
      const radius = half * 0.92;
      const rad = angleDeg * Math.PI / 180;
      ctx.clearRect(0, 0, s, s);
      ctx.save();
      ctx.translate(half, half);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#FFFFFF";
      this.traceShape(ctx, level.polygon, level.cutouts, radius);
      ctx.fill("evenodd");
      ctx.globalCompositeOperation = "xor";
      ctx.rotate(rad);
      ctx.scale(1, -1);
      ctx.rotate(-rad);
      this.traceShape(ctx, level.polygon, level.cutouts, radius);
      ctx.fill("evenodd");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = `rgba(255, 46, 59, ${pulseAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, s, s);
      ctx.restore();
      return this.canvas;
    }
  };
  function isCellLocked(r, c, gridSize, mirrorType) {
    const half = gridSize / 2;
    switch (mirrorType) {
      case "vertical":
        return c < half;
      case "horizontal":
        return r < half;
      case "diag_main":
        return c >= r;
      case "diag_anti":
        return r + c <= gridSize - 1;
      case "both":
        return r < half && c < half;
    }
  }
  function getMirrorPartner(r, c, gridSize, mirrorType) {
    const last = gridSize - 1;
    switch (mirrorType) {
      case "vertical":
        return [r, last - c];
      case "horizontal":
        return [last - r, c];
      case "diag_main":
        return [c, r];
      case "diag_anti":
        return [last - c, last - r];
      case "both": {
        const half = gridSize / 2;
        const pr = r < half ? r : last - r;
        const pc = c < half ? c : last - c;
        return [pr, pc];
      }
    }
  }
  function evaluateGrid(level, grid) {
    const n = level.gridSize;
    const mismatched = Array.from({ length: n }, () => Array(n).fill(false));
    let mismatchCount = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (isCellLocked(r, c, n, level.mirrorType)) continue;
        const [pr, pc] = getMirrorPartner(r, c, n, level.mirrorType);
        const expected = grid[pr][pc];
        if (grid[r][c] !== expected) {
          mismatched[r][c] = true;
          mismatchCount++;
        }
      }
    }
    return {
      mismatched,
      mismatchCount,
      solved: mismatchCount === 0
    };
  }

  // src/renderer.ts
  var FestivalRenderer = class {
    maskHelper;
    stars = [];
    constructor() {
      this.maskHelper = new SymmetryMaskHelper(320);
      for (let i = 0; i < 42; i++) {
        const seed = (i + 1) * 9301 + 49297;
        const rx = seed * 37 % 1e3 / 1e3;
        const ry = seed * 73 % 720 / 1e3;
        this.stars.push({
          x: rx,
          y: ry,
          r: 1 + i % 3 * 0.65,
          phase: i * 1.7 % (Math.PI * 2),
          speed: 1.2 + i % 4 * 0.45
        });
      }
    }
    computeBoardMetrics(width, height, level) {
      const topSafe = height < 480 ? 64 : 84;
      const bottomSafe = height < 480 ? 68 : 92;
      const sideSafe = 28;
      const availW = Math.max(180, width - sideSafe * 2);
      const availH = Math.max(180, height - topSafe - bottomSafe);
      const cx = width * 0.5;
      const cy = topSafe + availH * 0.5;
      const maxRadius = Math.min(availW, availH) * 0.47;
      const radius = Math.min(maxRadius, 240);
      const gridSizePx = Math.min(availW, availH) * 0.88;
      const clampedGrid = Math.min(gridSizePx, 440);
      const n = level.mode === "grid" ? level.gridSize : 6;
      const cellPx = clampedGrid / n;
      const actualGridPx = cellPx * n;
      return {
        cx,
        cy,
        radius,
        gridLeft: cx - actualGridPx * 0.5,
        gridTop: cy - actualGridPx * 0.5,
        gridSizePx: actualGridPx,
        cellPx
      };
    }
    render(ctx, assets, state) {
      const { width, height, time } = state;
      const metrics = this.computeBoardMetrics(width, height, state.level);
      this.drawBackground(ctx, assets.bgSky, width, height, time);
      this.drawLanterns(ctx, assets, state.lanterns, false, time);
      if (state.screen === "playing" || state.screen === "level_clear" || state.screen === "gameover") {
        if (state.level.mode === "axis") {
          this.drawAxisPuzzle(ctx, state.level, metrics, state);
        } else {
          this.drawGridPuzzle(ctx, state.level, metrics, state);
        }
      } else {
        this.drawTitleShowcase(ctx, metrics, time);
      }
      this.drawLanterns(ctx, assets, state.lanterns, true, time);
      this.drawParticles(ctx, state.particles);
      return metrics;
    }
    drawBackground(ctx, bg, width, height, time) {
      if (bg.complete && bg.naturalWidth > 0) {
        const imgAspect = bg.naturalWidth / bg.naturalHeight;
        const viewAspect = width / height;
        let drawW = width;
        let drawH = height;
        let ox = 0;
        let oy = 0;
        if (viewAspect > imgAspect) {
          drawH = width / imgAspect;
          oy = (height - drawH) * 0.5;
        } else {
          drawW = height * imgAspect;
          ox = (width - drawW) * 0.5;
        }
        ctx.drawImage(bg, ox, oy, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, "#131836");
        grad.addColorStop(1, "#1E2749");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.save();
      for (const s of this.stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 224, 130, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawLanterns(ctx, assets, lanterns, celebrationOnly, time) {
      for (const l of lanterns) {
        if (l.isCelebration !== celebrationOnly) continue;
        const img = l.variant === "vermilion" ? assets.lanternVermilion : assets.lanternGold;
        const swayX = Math.sin(time * l.swaySpeed + l.swayPhase) * l.swayAmp;
        const x = l.x + swayX;
        const y = l.y;
        const size = 96 * l.scale;
        ctx.save();
        ctx.globalAlpha = l.alpha;
        const halo = ctx.createRadialGradient(x, y - size * 0.08, size * 0.08, x, y - size * 0.08, size * 0.85);
        halo.addColorStop(0, l.variant === "vermilion" ? "rgba(255, 160, 70, 0.45)" : "rgba(255, 224, 120, 0.45)");
        halo.addColorStop(1, "rgba(255, 160, 70, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y - size * 0.08, size * 0.85, 0, Math.PI * 2);
        ctx.fill();
        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, x - size * 0.5, y - size * 0.5, size, size);
        }
        ctx.restore();
      }
    }
    drawTitleShowcase(ctx, metrics, time) {
      const { cx, cy, radius } = metrics;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.08);
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = "#F4C430";
      ctx.lineWidth = 1.5;
      for (let ring = 0; ring < 3; ring++) {
        const r = radius * (0.55 + ring * 0.25);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.25);
        ctx.lineTo(Math.cos(a) * radius * 1.08, Math.sin(a) * radius * 1.08);
        ctx.stroke();
      }
      ctx.restore();
    }
    tracePolygon(ctx, polygon, cutouts, scale) {
      ctx.beginPath();
      for (let i = 0; i < polygon.length; i++) {
        const x = polygon[i].x * scale;
        const y = polygon[i].y * scale;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (cutouts) {
        for (const hole of cutouts) {
          for (let i = 0; i < hole.length; i++) {
            const x = hole[i].x * scale;
            const y = hole[i].y * scale;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
        }
      }
    }
    drawAxisPuzzle(ctx, level, metrics, state) {
      const { cx, cy, radius } = metrics;
      const polyRadius = radius * 0.8;
      const matRadius = radius * 1.03;
      ctx.save();
      ctx.translate(cx, cy);
      const matGrad = ctx.createRadialGradient(0, 0, matRadius * 0.1, 0, 0, matRadius);
      matGrad.addColorStop(0, "#232F5C");
      matGrad.addColorStop(0.78, "#172042");
      matGrad.addColorStop(1, "#0F1530");
      ctx.fillStyle = matGrad;
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.beginPath();
      ctx.arc(0, 0, matRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "rgba(244, 196, 48, 0.65)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, matRadius - 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(244, 196, 48, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, matRadius - 12, 0, Math.PI * 2);
      ctx.stroke();
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = deg * Math.PI / 180;
        const isMajor = deg % 45 === 0;
        const rIn = matRadius - (isMajor ? 18 : 13);
        const rOut = matRadius - 6;
        ctx.strokeStyle = isMajor ? "rgba(255, 215, 0, 0.72)" : "rgba(244, 196, 48, 0.28)";
        ctx.lineWidth = isMajor ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * rIn, Math.sin(rad) * rIn);
        ctx.lineTo(Math.cos(rad) * rOut, Math.sin(rad) * rOut);
        ctx.stroke();
      }
      ctx.save();
      ctx.shadowColor = "rgba(8, 10, 24, 0.65)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 7;
      ctx.fillStyle = level.accentColor;
      this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius * 1.035);
      ctx.fill("evenodd");
      ctx.restore();
      const paperGrad = ctx.createLinearGradient(-polyRadius, -polyRadius, polyRadius, polyRadius);
      paperGrad.addColorStop(0, "#FFF9EE");
      paperGrad.addColorStop(0.5, level.paperColor);
      paperGrad.addColorStop(1, "#EADBC2");
      ctx.fillStyle = paperGrad;
      this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius);
      ctx.fill("evenodd");
      ctx.strokeStyle = "#D9381E";
      ctx.lineWidth = 2.2;
      this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius * 0.94);
      ctx.stroke();
      ctx.strokeStyle = state.celebrationGlow > 0 ? "#FFD700" : "#D9A726";
      ctx.lineWidth = 2.5;
      this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius);
      ctx.stroke();
      const activeRad = state.axisAngleDeg * Math.PI / 180;
      if (state.foldPreviewProgress > 0.01) {
        const foldCos = Math.cos(state.foldPreviewProgress * Math.PI);
        ctx.save();
        ctx.rotate(activeRad);
        ctx.scale(1, foldCos);
        ctx.rotate(-activeRad);
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = "#F4C430";
        this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius);
        ctx.fill("evenodd");
        ctx.strokeStyle = "#FFD700";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      const matchedAngle = matchValidAxis(state.axisAngleDeg, level.validAngles, 4);
      const isCurrentlyValid = matchedAngle !== null;
      if (!isCurrentlyValid && state.foundAxes.length < level.validAngles.length) {
        const basePulse = 0.24 + 0.14 * (0.5 + 0.5 * Math.sin(state.time * 6.5));
        const flashBoost = state.mismatchFlash * 0.35;
        const alpha = Math.min(0.72, basePulse + flashBoost);
        const maskCanvas = this.maskHelper.renderMismatchCanvas(level, state.axisAngleDeg, alpha);
        const drawDim = polyRadius / 0.92 * 2;
        ctx.drawImage(maskCanvas, -drawDim * 0.5, -drawDim * 0.5, drawDim, drawDim);
      } else if (isCurrentlyValid && state.foundAxes.length < level.validAngles.length) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 215, 0, 0.85)";
        ctx.lineWidth = 4;
        ctx.shadowColor = "#FFD700";
        ctx.shadowBlur = 16;
        this.tracePolygon(ctx, level.polygon, void 0, polyRadius);
        ctx.stroke();
        ctx.restore();
      }
      for (const foundDeg of state.foundAxes) {
        const fr = foundDeg * Math.PI / 180;
        const len = polyRadius * 1.08;
        ctx.save();
        ctx.strokeStyle = "#FFD700";
        ctx.lineWidth = 3;
        ctx.shadowColor = "rgba(255, 215, 0, 0.75)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(fr) * len, -Math.sin(fr) * len);
        ctx.lineTo(Math.cos(fr) * len, Math.sin(fr) * len);
        ctx.stroke();
        for (const sign of [-1, 1]) {
          const px = Math.cos(fr) * len * sign;
          const py = Math.sin(fr) * len * sign;
          ctx.fillStyle = "#FFF3B0";
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (state.foundAxes.length < level.validAngles.length) {
        const axisLen = matRadius * 0.98;
        const dx = Math.cos(activeRad) * axisLen;
        const dy = Math.sin(activeRad) * axisLen;
        ctx.save();
        ctx.strokeStyle = isCurrentlyValid ? "#FFE87C" : "#F4C430";
        ctx.lineWidth = isCurrentlyValid ? 4 : 3;
        ctx.shadowColor = isCurrentlyValid ? "#FFD700" : "rgba(244, 196, 48, 0.65)";
        ctx.shadowBlur = isCurrentlyValid ? 16 : 8;
        ctx.setLineDash(isCurrentlyValid ? [] : [10, 6]);
        ctx.beginPath();
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.setLineDash([]);
        for (const sign of [-1, 1]) {
          const hx = dx * sign;
          const hy = dy * sign;
          const handleR = state.isDraggingAxis ? 16 : 14;
          ctx.fillStyle = isCurrentlyValid ? "#FFD700" : "#D9381E";
          ctx.strokeStyle = "#FFF3B0";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(hx, hy, handleR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#FFF9E6";
          ctx.beginPath();
          ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        const roundedDeg = Math.round(state.axisAngleDeg);
        const along = matRadius * 0.72;
        const perp = -28;
        const lx = Math.cos(activeRad) * along - Math.sin(activeRad) * perp;
        const ly = Math.sin(activeRad) * along + Math.cos(activeRad) * perp;
        ctx.shadowBlur = 0;
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(19, 24, 54, 0.94)";
        ctx.strokeStyle = isCurrentlyValid ? "#FFD700" : "rgba(244, 196, 48, 0.65)";
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, lx - 24, ly - 12, 48, 24, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isCurrentlyValid ? "#FFE87C" : "#F7EFE2";
        ctx.font = "700 13px Spectral, Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${roundedDeg}\xB0`, lx, ly + 1);
        ctx.restore();
      }
      if (level.validAngles.length > 1) {
        const badgeY = -matRadius - 2;
        ctx.save();
        ctx.fillStyle = "rgba(19, 24, 54, 0.92)";
        ctx.strokeStyle = "#F4C430";
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, -72, badgeY - 14, 144, 28, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFD700";
        ctx.font = "700 13px Spectral, Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`Mirrors: ${state.foundAxes.length} / ${level.validAngles.length}`, 0, badgeY + 1);
        ctx.restore();
      }
      ctx.restore();
    }
    drawGridPuzzle(ctx, level, metrics, state) {
      const { gridLeft, gridTop, gridSizePx, cellPx } = metrics;
      const n = level.gridSize;
      const pad = 14;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.58)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#182145";
      this.roundRect(ctx, gridLeft - pad, gridTop - pad, gridSizePx + pad * 2, gridSizePx + pad * 2, 16);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = state.celebrationGlow > 0 ? "#FFD700" : "rgba(244, 196, 48, 0.72)";
      ctx.lineWidth = 2.5;
      this.roundRect(ctx, gridLeft - pad, gridTop - pad, gridSizePx + pad * 2, gridSizePx + pad * 2, 16);
      ctx.stroke();
      const shimmerPulse = 0.5 + 0.5 * Math.sin(state.time * 6.5);
      const evalRes = state.gridEval;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = gridLeft + c * cellPx;
          const y = gridTop + r * cellPx;
          const inset = Math.max(2, cellPx * 0.05);
          const w = cellPx - inset * 2;
          const h = cellPx - inset * 2;
          const locked = isCellLocked(r, c, n, level.mirrorType);
          const painted = state.grid[r]?.[c] === 1;
          const isMismatch = evalRes ? evalRes.mismatched[r][c] : false;
          const isHover = state.hoverCell && state.hoverCell[0] === r && state.hoverCell[1] === c;
          const isHint = state.hintTimer > 0 && state.hintCell && state.hintCell[0] === r && state.hintCell[1] === c;
          if (painted) {
            const tileGrad = ctx.createLinearGradient(x, y, x + cellPx, y + cellPx);
            tileGrad.addColorStop(0, "#E64833");
            tileGrad.addColorStop(1, "#B82514");
            ctx.fillStyle = tileGrad;
          } else {
            ctx.fillStyle = locked ? "#EFE4D0" : "#F7EFE2";
          }
          this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
          ctx.fill();
          ctx.strokeStyle = painted ? "rgba(255, 215, 0, 0.5)" : "rgba(30, 39, 73, 0.18)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          if (painted && !isMismatch) {
            const mx = x + cellPx * 0.5;
            const my = y + cellPx * 0.5;
            const dr = cellPx * 0.2;
            ctx.strokeStyle = "rgba(255, 224, 120, 0.72)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(mx, my - dr);
            ctx.lineTo(mx + dr, my);
            ctx.lineTo(mx, my + dr);
            ctx.lineTo(mx - dr, my);
            ctx.closePath();
            ctx.stroke();
          }
          if (locked) {
            ctx.fillStyle = painted ? "rgba(255, 224, 120, 0.85)" : "rgba(180, 145, 70, 0.42)";
            ctx.beginPath();
            ctx.arc(x + inset + 5, y + inset + 5, 2.3, 0, Math.PI * 2);
            ctx.fill();
          }
          if (isMismatch) {
            ctx.fillStyle = `rgba(255, 42, 56, ${(0.18 + 0.24 * shimmerPulse).toFixed(3)})`;
            this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
            ctx.fill();
            ctx.save();
            ctx.strokeStyle = `rgba(255, 76, 88, ${(0.72 + 0.28 * shimmerPulse).toFixed(3)})`;
            ctx.lineWidth = 2.4;
            ctx.setLineDash([5, 4]);
            this.roundRect(ctx, x + inset + 1, y + inset + 1, w - 2, h - 2, Math.max(4, cellPx * 0.12));
            ctx.stroke();
            ctx.setLineDash([]);
            if (painted) {
              const mx = x + cellPx * 0.5;
              const my = y + cellPx * 0.5;
              const xr = cellPx * 0.17;
              ctx.strokeStyle = `rgba(255, 235, 230, ${(0.7 + 0.3 * shimmerPulse).toFixed(3)})`;
              ctx.lineWidth = 2.6;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(mx - xr, my - xr);
              ctx.lineTo(mx + xr, my + xr);
              ctx.moveTo(mx + xr, my - xr);
              ctx.lineTo(mx - xr, my + xr);
              ctx.stroke();
            }
            ctx.restore();
          }
          if (isHint) {
            ctx.save();
            ctx.strokeStyle = "#FFD700";
            ctx.lineWidth = 3.5;
            ctx.shadowColor = "#FFD700";
            ctx.shadowBlur = 12;
            this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
            ctx.stroke();
            ctx.restore();
          } else if (isHover && !locked) {
            ctx.strokeStyle = "rgba(244, 196, 48, 0.85)";
            ctx.lineWidth = 2;
            this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
            ctx.stroke();
          }
        }
      }
      if (state.foldPreviewProgress > 0.01) {
        const foldCos = Math.cos(state.foldPreviewProgress * Math.PI);
        const cx = gridLeft + gridSizePx * 0.5;
        const cy = gridTop + gridSizePx * 0.5;
        ctx.save();
        ctx.translate(cx, cy);
        if (level.mirrorType === "vertical" || level.mirrorType === "both") {
          ctx.scale(foldCos, 1);
        } else if (level.mirrorType === "horizontal") {
          ctx.scale(1, foldCos);
        } else if (level.mirrorType === "diag_main") {
          ctx.rotate(Math.PI / 4);
          ctx.scale(1, foldCos);
          ctx.rotate(-Math.PI / 4);
        }
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = "#FFD700";
        ctx.fillRect(-gridSizePx * 0.5, -gridSizePx * 0.5, gridSizePx, gridSizePx);
        ctx.restore();
      }
      this.drawGridMirrorAxis(ctx, level, metrics, state.time);
      const mismatchCount = evalRes ? evalRes.mismatchCount : 0;
      const pillText = mismatchCount === 0 ? "Perfect Balance!" : `${mismatchCount} to Mirror`;
      const pillW = 136;
      const pillX = gridLeft + gridSizePx * 0.5 - pillW * 0.5;
      const pillY = gridTop - pad - 24;
      ctx.fillStyle = "rgba(19, 24, 54, 0.94)";
      ctx.strokeStyle = mismatchCount === 0 ? "#FFD700" : "#FF5B4D";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, pillX, pillY, pillW, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = mismatchCount === 0 ? "#FFE87C" : "#FFD2CC";
      ctx.font = "700 13px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pillText, gridLeft + gridSizePx * 0.5, pillY + 13);
      ctx.restore();
    }
    drawGridMirrorAxis(ctx, level, metrics, time) {
      const { gridLeft, gridTop, gridSizePx } = metrics;
      const ext = 10;
      const glow = 10 + 5 * Math.sin(time * 4);
      const drawGoldLine = (x1, y1, x2, y2) => {
        ctx.save();
        ctx.strokeStyle = "#FFD700";
        ctx.lineWidth = 4;
        ctx.shadowColor = "rgba(255, 215, 0, 0.9)";
        ctx.shadowBlur = glow;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.strokeStyle = "#FFF9D6";
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        for (const [bx, by] of [[x1, y1], [x2, y2]]) {
          ctx.fillStyle = "#FFD700";
          ctx.strokeStyle = "#131836";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      };
      const midX = gridLeft + gridSizePx * 0.5;
      const midY = gridTop + gridSizePx * 0.5;
      if (level.mirrorType === "vertical" || level.mirrorType === "both") {
        drawGoldLine(midX, gridTop - ext, midX, gridTop + gridSizePx + ext);
      }
      if (level.mirrorType === "horizontal" || level.mirrorType === "both") {
        drawGoldLine(gridLeft - ext, midY, gridLeft + gridSizePx + ext, midY);
      }
      if (level.mirrorType === "diag_main") {
        drawGoldLine(gridLeft - ext * 0.7, gridTop - ext * 0.7, gridLeft + gridSizePx + ext * 0.7, gridTop + gridSizePx + ext * 0.7);
      }
      if (level.mirrorType === "diag_anti") {
        drawGoldLine(gridLeft + gridSizePx + ext * 0.7, gridTop - ext * 0.7, gridLeft - ext * 0.7, gridTop + gridSizePx + ext * 0.7);
      }
    }
    drawParticles(ctx, particles) {
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.kind === "sparkle") {
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
          ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
          ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
          ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === "confetti") {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  };

  // src/game.ts
  var BEST_SCORE_KEY = "paper_mirror_magic_best_score";
  var PaperMirrorGame = class {
    canvas;
    ctx;
    assets;
    audio;
    renderer;
    hud;
    width = 1280;
    height = 720;
    dpr = 1;
    metrics;
    screen = "title";
    paused = false;
    time = 0;
    levelIndex = 0;
    score = 0;
    bestScore = 0;
    fuseRemaining = 60;
    fuseMax = 60;
    lastFuseTickSec = -1;
    // Axis mode state
    axisAngleDeg = 25;
    foundAxes = [];
    isDraggingAxis = false;
    mismatchFlash = 0;
    // Grid mode state
    grid = [];
    gridEval = null;
    isPaintingGrid = false;
    paintValue = 1;
    hoverCell = null;
    hintCell = null;
    hintTimer = 0;
    // Animations & VFX
    foldPreviewActive = false;
    foldPreviewProgress = 0;
    celebrationGlow = 0;
    particles = [];
    lanterns = [];
    toastTimer = 0;
    levelClearDelay = 0;
    pendingClearStats = null;
    pointerPos = { x: 0, y: 0 };
    constructor(canvas, assets, audio, hud) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.assets = assets;
      this.audio = audio;
      this.hud = hud;
      this.renderer = new FestivalRenderer();
      this.resize();
      this.metrics = this.renderer.computeBoardMetrics(this.width, this.height, LEVELS[0]);
      this.initAmbientLanterns();
      this.bindInputs();
      this.hydrateBestScore();
      this.syncHudVisibility();
      this.registerWindowHandle();
    }
    async hydrateBestScore() {
      try {
        const saved = await loadState(BEST_SCORE_KEY, 0);
        if (Number.isFinite(saved) && saved > 0) {
          this.bestScore = Math.floor(saved);
          this.hud.titleBestScore.textContent = `Best Festival Score: ${this.bestScore}`;
        }
      } catch {
      }
    }
    async persistBestScore() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.hud.titleBestScore.textContent = `Best Festival Score: ${this.bestScore}`;
        try {
          await saveState(BEST_SCORE_KEY, this.bestScore);
        } catch {
        }
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(320, window.innerHeight);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.metrics = this.renderer.computeBoardMetrics(this.width, this.height, this.currentLevel);
    }
    get currentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    initAmbientLanterns() {
      this.lanterns = [];
      for (let i = 0; i < 7; i++) {
        this.lanterns.push({
          x: (i + 0.5) / 7 * this.width,
          y: Math.random() * this.height,
          vy: -(12 + Math.random() * 14),
          swayAmp: 10 + Math.random() * 14,
          swaySpeed: 0.6 + Math.random() * 0.6,
          swayPhase: Math.random() * Math.PI * 2,
          scale: 0.42 + Math.random() * 0.35,
          variant: i % 2 === 0 ? "vermilion" : "gold",
          alpha: 0.48 + Math.random() * 0.25,
          isCelebration: false
        });
      }
    }
    startNewGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.score = 0;
      this.loadLevel(0);
    }
    loadLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.currentLevel;
      this.screen = "playing";
      this.fuseMax = lvl.fuseSeconds;
      this.fuseRemaining = lvl.fuseSeconds;
      this.lastFuseTickSec = -1;
      this.foldPreviewActive = false;
      this.foldPreviewProgress = 0;
      this.celebrationGlow = 0;
      this.mismatchFlash = 0;
      this.levelClearDelay = 0;
      this.pendingClearStats = null;
      this.hintCell = null;
      this.hintTimer = 0;
      if (lvl.mode === "axis") {
        this.axisAngleDeg = normalizeAxisAngle(lvl.startAngle);
        this.foundAxes = [];
        this.isDraggingAxis = false;
        this.grid = [];
        this.gridEval = null;
        this.hud.toolIcon.src = "assets/sprites/brass_scissors.png";
        this.hud.btnAction.textContent = "Cut & Check";
      } else {
        this.foundAxes = [];
        this.isPaintingGrid = false;
        this.grid = Array.from(
          { length: lvl.gridSize },
          (_, r) => Array.from(
            { length: lvl.gridSize },
            (_2, c) => isCellLocked(r, c, lvl.gridSize, lvl.mirrorType) ? lvl.targetGrid[r][c] : 0
          )
        );
        if (lvl.initialErrors) {
          for (const [er, ec] of lvl.initialErrors) {
            if (!isCellLocked(er, ec, lvl.gridSize, lvl.mirrorType)) {
              this.grid[er][ec] = 1 - lvl.targetGrid[er][ec];
            }
          }
        }
        this.gridEval = evaluateGrid(lvl, this.grid);
        this.hud.toolIcon.src = "assets/sprites/ink_brush.png";
        this.hud.btnAction.textContent = "Hint";
      }
      this.hud.levelTitleText.textContent = `${lvl.id}. ${lvl.name}`;
      this.hud.objectiveHintText.textContent = lvl.subtitle;
      this.metrics = this.renderer.computeBoardMetrics(this.width, this.height, lvl);
      this.syncHudVisibility();
      this.updateHudCounters();
    }
    retryLevel() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.loadLevel(this.levelIndex);
    }
    nextLevel() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      if (this.levelIndex + 1 < LEVELS.length) {
        this.loadLevel(this.levelIndex + 1);
      } else {
        this.screen = "victory";
        this.persistBestScore();
        this.hud.victoryScore.textContent = `${this.score}`;
        this.hud.victoryBest.textContent = `${Math.max(this.bestScore, this.score)}`;
        this.spawnCelebrationLanterns(10);
        this.syncHudVisibility();
      }
    }
    triggerFoldPreview() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.foldPreviewActive = true;
      this.foldPreviewProgress = 0;
    }
    triggerPrimaryAction() {
      this.audio.unlockAndStartBgm();
      if (this.screen !== "playing" || this.levelClearDelay > 0) return;
      const lvl = this.currentLevel;
      if (lvl.mode === "axis") {
        this.attemptLockAxis();
      } else {
        this.showGridHint();
      }
    }
    showGridHint() {
      const lvl = this.currentLevel;
      if (lvl.mode !== "grid" || !this.gridEval) return;
      for (let r = 0; r < lvl.gridSize; r++) {
        for (let c = 0; c < lvl.gridSize; c++) {
          if (this.gridEval.mismatched[r][c]) {
            this.hintCell = [r, c];
            this.hintTimer = 2.4;
            this.audio.playClick();
            const shouldPaint = lvl.targetGrid[r][c] === 1;
            this.showToast(
              shouldPaint ? "Paint the highlighted golden cell!" : "Erase the highlighted extra ink cell!",
              "info"
            );
            return;
          }
        }
      }
    }
    attemptLockAxis() {
      const lvl = this.currentLevel;
      if (lvl.mode !== "axis") return;
      const matched = matchValidAxis(this.axisAngleDeg, lvl.validAngles, 5.5);
      if (matched === null) {
        this.mismatchFlash = 1;
        this.audio.playMismatch();
        this.showToast("Not symmetric! Watch the red shimmering edges.", "error");
        return;
      }
      const alreadyFound = this.foundAxes.some((a) => axisAngleDiff(a, matched) < 2);
      if (alreadyFound) {
        this.audio.playClick();
        this.showToast("Already found that line! Rotate to find another.", "info");
        return;
      }
      this.foundAxes.push(matched);
      this.axisAngleDeg = matched;
      this.audio.playSnip();
      this.spawnGoldenSparkles(this.metrics.cx, this.metrics.cy, 26);
      if (this.foundAxes.length >= lvl.validAngles.length) {
        this.completeCurrentLevel();
      } else {
        this.audio.playMatch(false);
        const remaining = lvl.validAngles.length - this.foundAxes.length;
        this.showToast(
          `Mirror line locked! ${remaining} more ${remaining === 1 ? "axis" : "axes"} to find.`,
          "success"
        );
        this.axisAngleDeg = normalizeAxisAngle(matched + 30);
      }
    }
    completeCurrentLevel() {
      if (this.levelClearDelay > 0) return;
      const lvl = this.currentLevel;
      const base = 300;
      const timeBonus = Math.round(this.fuseRemaining * 10);
      const lanternCount = 5 + this.levelIndex % 3;
      const lanternBonus = lanternCount * 40;
      this.score += base + timeBonus + lanternBonus;
      this.persistBestScore();
      this.celebrationGlow = 1;
      this.pendingClearStats = { base, timeBonus, lanternBonus };
      this.levelClearDelay = 1.45;
      this.audio.playMatch(true);
      this.audio.playLanternLaunch();
      this.spawnGoldenSparkles(this.metrics.cx, this.metrics.cy, 48);
      this.spawnCelebrationLanterns(lanternCount);
      this.showToast(`Perfect Symmetry! +${base + timeBonus + lanternBonus}`, "success");
      this.updateHudCounters();
    }
    solveCurrentLevel() {
      if (this.screen !== "playing") return;
      const lvl = this.currentLevel;
      if (lvl.mode === "axis") {
        this.foundAxes = [...lvl.validAngles];
        this.axisAngleDeg = lvl.validAngles[0];
      } else {
        this.grid = lvl.targetGrid.map((row) => [...row]);
        this.gridEval = evaluateGrid(lvl, this.grid);
      }
      this.completeCurrentLevel();
    }
    spawnGoldenSparkles(x, y, count) {
      const colors = ["#FFD700", "#FFF3B0", "#F4C430", "#FF9F43"];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 210;
        const maxLife = 0.65 + Math.random() * 0.7;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 30,
          y: y + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 5 + Math.random() * 8,
          alpha: 1,
          life: maxLife,
          maxLife,
          color: colors[i % colors.length],
          kind: i % 3 === 0 ? "confetti" : "sparkle",
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 6
        });
      }
    }
    spawnCelebrationLanterns(count) {
      for (let i = 0; i < count; i++) {
        const spread = Math.min(this.width * 0.7, 560);
        const lx = this.metrics.cx + (Math.random() - 0.5) * spread;
        const ly = this.height * 0.72 + Math.random() * 140;
        this.lanterns.push({
          x: lx,
          y: ly,
          vy: -(55 + Math.random() * 45),
          swayAmp: 14 + Math.random() * 18,
          swaySpeed: 1.1 + Math.random() * 0.8,
          swayPhase: Math.random() * Math.PI * 2,
          scale: 0.75 + Math.random() * 0.45,
          variant: i % 2 === 0 ? "vermilion" : "gold",
          alpha: 0.96,
          isCelebration: true
        });
      }
    }
    showToast(message, kind) {
      const el = this.hud.feedbackToast;
      el.textContent = message;
      el.className = `show ${kind === "info" ? "" : kind}`.trim();
      this.toastTimer = 2.2;
    }
    syncHudVisibility() {
      const isPlaying = this.screen === "playing";
      const showHud = isPlaying || this.screen === "level_clear";
      this.hud.hudBar.classList.toggle("visible", showHud);
      this.hud.bottomBar.classList.toggle("visible", isPlaying);
      this.hud.titleScreen.classList.toggle("visible", this.screen === "title");
      this.hud.levelClearScreen.classList.toggle("visible", this.screen === "level_clear");
      this.hud.gameoverScreen.classList.toggle("visible", this.screen === "gameover");
      this.hud.victoryScreen.classList.toggle("visible", this.screen === "victory");
    }
    updateHudCounters() {
      this.hud.hudLevel.textContent = `${this.levelIndex + 1} / ${LEVELS.length}`;
      this.hud.hudScore.textContent = `${this.score}`;
      const sec = Math.max(0, Math.ceil(this.fuseRemaining));
      this.hud.fuseTimeText.textContent = `${sec}s`;
      this.hud.fuseTimeText.classList.toggle("urgent", sec <= 10);
      const pct = Math.max(0, Math.min(100, this.fuseRemaining / this.fuseMax * 100));
      this.hud.fuseFill.style.width = `${pct.toFixed(1)}%`;
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(dt, 0.1);
      this.time += clampedDt;
      if (this.toastTimer > 0) {
        this.toastTimer -= clampedDt;
        if (this.toastTimer <= 0) {
          this.hud.feedbackToast.classList.remove("show");
        }
      }
      if (this.hintTimer > 0) {
        this.hintTimer = Math.max(0, this.hintTimer - clampedDt);
      }
      if (this.mismatchFlash > 0) {
        this.mismatchFlash = Math.max(0, this.mismatchFlash - clampedDt * 2.2);
      }
      if (this.foldPreviewActive) {
        this.foldPreviewProgress += clampedDt * 1.15;
        if (this.foldPreviewProgress >= 1) {
          this.foldPreviewProgress = 0;
          this.foldPreviewActive = false;
        }
      }
      if (this.screen === "playing" && this.levelClearDelay <= 0) {
        this.fuseRemaining = Math.max(0, this.fuseRemaining - clampedDt);
        this.updateHudCounters();
        const sec = Math.ceil(this.fuseRemaining);
        if (sec <= 8 && sec > 0 && sec !== this.lastFuseTickSec) {
          this.lastFuseTickSec = sec;
          this.audio.playFuseTick();
        }
        if (this.fuseRemaining <= 0) {
          this.screen = "gameover";
          this.audio.playFuseOut();
          this.hud.overLevel.textContent = `${this.levelIndex + 1} / ${LEVELS.length}`;
          this.hud.overScore.textContent = `${this.score}`;
          this.hud.overBest.textContent = `${Math.max(this.bestScore, this.score)}`;
          this.syncHudVisibility();
        }
      }
      if (this.levelClearDelay > 0) {
        this.levelClearDelay -= clampedDt;
        if (this.levelClearDelay <= 0 && this.pendingClearStats) {
          const stats = this.pendingClearStats;
          this.pendingClearStats = null;
          this.screen = "level_clear";
          this.hud.clearTitle.innerHTML = `${this.currentLevel.name} <span>Complete!</span>`;
          this.hud.clearSubtitle.textContent = this.levelIndex + 1 < LEVELS.length ? "Glowing lanterns lift into the indigo night sky!" : "All 8 festival medallions are complete!";
          this.hud.clearBase.textContent = `+${stats.base}`;
          this.hud.clearTime.textContent = `+${stats.timeBonus}`;
          this.hud.clearLanterns.textContent = `+${stats.lanternBonus}`;
          this.hud.btnNextLevel.textContent = this.levelIndex + 1 < LEVELS.length ? "Next Medallion" : "See Festival Finale";
          this.syncHudVisibility();
        }
      }
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.y += l.vy * clampedDt;
        if (l.y < -120) {
          if (l.isCelebration) {
            this.lanterns.splice(i, 1);
          } else {
            l.y = this.height + 90;
            l.x = Math.random() * this.width;
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= clampedDt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vy += 95 * clampedDt;
        p.vx *= 0.98;
        p.rotation += p.vRot * clampedDt;
        p.alpha = p.life / p.maxLife;
      }
    }
    draw() {
      this.metrics = this.renderer.render(this.ctx, this.assets, {
        width: this.width,
        height: this.height,
        time: this.time,
        screen: this.screen,
        level: this.currentLevel,
        axisAngleDeg: this.axisAngleDeg,
        foundAxes: this.foundAxes,
        isDraggingAxis: this.isDraggingAxis,
        mismatchFlash: this.mismatchFlash,
        grid: this.grid,
        gridEval: this.gridEval,
        hoverCell: this.hoverCell,
        hintCell: this.hintCell,
        hintTimer: this.hintTimer,
        foldPreviewProgress: this.foldPreviewProgress,
        celebrationGlow: this.celebrationGlow,
        particles: this.particles,
        lanterns: this.lanterns
      });
    }
    getCanvasPoint(ev) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top
      };
    }
    getGridCellAt(x, y) {
      const lvl = this.currentLevel;
      if (lvl.mode !== "grid") return null;
      const { gridLeft, gridTop, cellPx } = this.metrics;
      const c = Math.floor((x - gridLeft) / cellPx);
      const r = Math.floor((y - gridTop) / cellPx);
      if (r >= 0 && r < lvl.gridSize && c >= 0 && c < lvl.gridSize) {
        return [r, c];
      }
      return null;
    }
    updateAxisFromPointer(x, y) {
      const dx = x - this.metrics.cx;
      const dy = y - this.metrics.cy;
      if (Math.hypot(dx, dy) < 12) return;
      const deg = Math.atan2(dy, dx) * 180 / Math.PI;
      this.axisAngleDeg = snapAxisAngle(deg, 4.5);
    }
    paintCell(r, c, val) {
      const lvl = this.currentLevel;
      if (lvl.mode !== "grid") return;
      if (isCellLocked(r, c, lvl.gridSize, lvl.mirrorType)) return;
      if (this.grid[r][c] === val) return;
      this.grid[r][c] = val;
      this.audio.playBrush(val === 1);
      this.gridEval = evaluateGrid(lvl, this.grid);
      const cx = this.metrics.gridLeft + (c + 0.5) * this.metrics.cellPx;
      const cy = this.metrics.gridTop + (r + 0.5) * this.metrics.cellPx;
      if (!this.gridEval.mismatched[r][c]) {
        this.spawnGoldenSparkles(cx, cy, 6);
      }
      if (this.gridEval.solved) {
        this.isPaintingGrid = false;
        this.completeCurrentLevel();
      }
    }
    bindInputs() {
      this.canvas.addEventListener("pointerdown", (ev) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing" || this.levelClearDelay > 0) return;
        const pt = this.getCanvasPoint(ev);
        this.pointerPos = pt;
        const lvl = this.currentLevel;
        if (lvl.mode === "axis") {
          const dist = Math.hypot(pt.x - this.metrics.cx, pt.y - this.metrics.cy);
          if (dist <= this.metrics.radius * 1.25) {
            this.isDraggingAxis = true;
            this.canvas.setPointerCapture(ev.pointerId);
            this.updateAxisFromPointer(pt.x, pt.y);
          }
        } else {
          const cell = this.getGridCellAt(pt.x, pt.y);
          if (cell) {
            const [r, c] = cell;
            if (!isCellLocked(r, c, lvl.gridSize, lvl.mirrorType)) {
              this.isPaintingGrid = true;
              this.paintValue = this.grid[r][c] === 1 ? 0 : 1;
              this.canvas.setPointerCapture(ev.pointerId);
              this.paintCell(r, c, this.paintValue);
            } else {
              this.showToast("Gold-studded tiles are the fixed pattern. Paint the mirror side!", "info");
            }
          }
        }
      });
      this.canvas.addEventListener("pointermove", (ev) => {
        const pt = this.getCanvasPoint(ev);
        this.pointerPos = pt;
        if (this.screen !== "playing" || this.levelClearDelay > 0) return;
        const lvl = this.currentLevel;
        if (lvl.mode === "axis") {
          if (this.isDraggingAxis) {
            this.updateAxisFromPointer(pt.x, pt.y);
          }
        } else {
          const cell = this.getGridCellAt(pt.x, pt.y);
          this.hoverCell = cell;
          if (this.isPaintingGrid && cell) {
            this.paintCell(cell[0], cell[1], this.paintValue);
          }
        }
      });
      const endPointer = () => {
        if (this.isDraggingAxis) {
          this.isDraggingAxis = false;
          const lvl = this.currentLevel;
          if (lvl.mode === "axis") {
            const matched = matchValidAxis(this.axisAngleDeg, lvl.validAngles, 4.5);
            if (matched !== null && !this.foundAxes.some((a) => axisAngleDiff(a, matched) < 2)) {
              this.attemptLockAxis();
            }
          }
        }
        this.isPaintingGrid = false;
      };
      this.canvas.addEventListener("pointerup", endPointer);
      this.canvas.addEventListener("pointercancel", endPointer);
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "m" || ev.key === "M") {
          const muted = this.audio.toggleMute();
          this.hud.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
          return;
        }
        if (this.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.startNewGame();
          return;
        }
        if (this.screen === "level_clear" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.nextLevel();
          return;
        }
        if (this.screen === "gameover" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.retryLevel();
          return;
        }
        if (this.screen === "victory" && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          this.startNewGame();
          return;
        }
        if (this.screen !== "playing" || this.levelClearDelay > 0) return;
        if (this.currentLevel.mode === "axis") {
          if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
            ev.preventDefault();
            this.axisAngleDeg = normalizeAxisAngle(this.axisAngleDeg - 5);
          } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
            ev.preventDefault();
            this.axisAngleDeg = normalizeAxisAngle(this.axisAngleDeg + 5);
          } else if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            this.attemptLockAxis();
          }
        }
        if (ev.key === "f" || ev.key === "F") {
          this.triggerFoldPreview();
        } else if (ev.key === "r" || ev.key === "R") {
          this.retryLevel();
        }
      });
    }
    getStateSnapshot() {
      const lvl = this.currentLevel;
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: this.screen === "gameover" ? 0 : 1,
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        levelName: lvl.name,
        mode: lvl.mode,
        fuseRemaining: Math.round(this.fuseRemaining * 10) / 10,
        fuseMax: this.fuseMax,
        mismatchedCount: this.gridEval ? this.gridEval.mismatchCount : 0,
        foundAxesCount: this.foundAxes.length,
        requiredAxesCount: lvl.mode === "axis" ? lvl.validAngles.length : 0,
        currentAngleDeg: Math.round(this.axisAngleDeg),
        player: {
          x: Math.round(this.pointerPos.x),
          y: Math.round(this.pointerPos.y),
          mode: lvl.mode
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      const handle = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const stepSize = 1 / 60;
          let remaining = Math.max(0, seconds);
          while (remaining > 0) {
            const dt = Math.min(stepSize, remaining);
            self.step(dt);
            remaining -= dt;
          }
          self.draw();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startNewGame();
          self.draw();
        },
        loadLevel(index) {
          self.loadLevel(index);
          self.draw();
        },
        solveCurrentLevel() {
          self.solveCurrentLevel();
          self.draw();
        }
      };
      window.game = handle;
    }
  };

  // src/main.ts
  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(img);
      img.src = src;
    });
  }
  function getEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element #${id}`);
    return el;
  }
  async function bootstrap() {
    const audio = new FestivalAudio();
    const [bgSky, lanternVermilion, lanternGold, brassScissors, inkBrush] = await Promise.all([
      loadImage("assets/backgrounds/festival_sky.png"),
      loadImage("assets/sprites/lantern_vermilion.png"),
      loadImage("assets/sprites/lantern_gold.png"),
      loadImage("assets/sprites/brass_scissors.png"),
      loadImage("assets/sprites/ink_brush.png"),
      audio.preload(),
      document.fonts ? document.fonts.ready : Promise.resolve()
    ]);
    const assets = {
      bgSky,
      lanternVermilion,
      lanternGold,
      brassScissors,
      inkBrush
    };
    const canvas = getEl("game-canvas");
    const hud = {
      hudBar: getEl("hud-bar"),
      bottomBar: getEl("bottom-bar"),
      hudLevel: getEl("hud-level"),
      hudScore: getEl("hud-score"),
      fuseTimeText: getEl("fuse-time-text"),
      fuseFill: getEl("fuse-fill"),
      toolIcon: getEl("tool-icon"),
      levelTitleText: getEl("level-title-text"),
      objectiveHintText: getEl("objective-hint-text"),
      btnAction: getEl("btn-action"),
      btnFold: getEl("btn-fold"),
      btnReset: getEl("btn-reset"),
      btnMute: getEl("btn-mute"),
      feedbackToast: getEl("feedback-toast"),
      titleScreen: getEl("title-screen"),
      titleBestScore: getEl("title-best-score"),
      levelClearScreen: getEl("level-clear-screen"),
      clearTitle: getEl("clear-title"),
      clearSubtitle: getEl("clear-subtitle"),
      clearBase: getEl("clear-base"),
      clearTime: getEl("clear-time"),
      clearLanterns: getEl("clear-lanterns"),
      btnNextLevel: getEl("btn-next-level"),
      gameoverScreen: getEl("gameover-screen"),
      overLevel: getEl("over-level"),
      overScore: getEl("over-score"),
      overBest: getEl("over-best"),
      victoryScreen: getEl("victory-screen"),
      victoryScore: getEl("victory-score"),
      victoryBest: getEl("victory-best")
    };
    hud.btnMute.textContent = audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    const game = new PaperMirrorGame(canvas, assets, audio, hud);
    getEl("btn-start").addEventListener("click", () => game.startNewGame());
    hud.btnAction.addEventListener("click", () => game.triggerPrimaryAction());
    hud.btnFold.addEventListener("click", () => game.triggerFoldPreview());
    hud.btnReset.addEventListener("click", () => game.retryLevel());
    hud.btnNextLevel.addEventListener("click", () => game.nextLevel());
    getEl("btn-retry-level").addEventListener("click", () => game.retryLevel());
    getEl("btn-restart-all").addEventListener("click", () => game.startNewGame());
    getEl("btn-play-again").addEventListener("click", () => game.startNewGame());
    hud.btnMute.addEventListener("click", () => {
      const muted = audio.toggleMute();
      hud.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    });
    window.addEventListener("resize", () => {
      game.resize();
      game.draw();
    });
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = (now - lastTime) / 1e3;
      lastTime = now;
      game.step(dt);
      game.draw();
      requestAnimationFrame(loop);
    };
    game.draw();
    requestAnimationFrame(loop);
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9zeW1tZXRyeS50cyIsICIuLi9zcmMvcmVuZGVyZXIudHMiLCAiLi4vc3JjL2dhbWUudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEZlc3RpdmFsQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zOCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGFwZXJfbWlycm9yX21hZ2ljX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9mZXN0aXZhbF9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzgsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdHhBbmRPdXQoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWdyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBicmFzcyBzY2lzc29ycyBzbmlwIC8gYXhpcyBsb2NrICovXG4gIHB1YmxpYyBwbGF5U25pcCgpOiB2b2lkIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGF1ZGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFNob3J0IGZpbHRlcmVkIG5vaXNlIGJ1cnN0IGZvciBwYXBlciBzbmlwXG4gICAgY29uc3QgbGVuID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMDgpO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChsZW4gKiAwLjI1KSk7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAwLCBub3cpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDEuOCwgbm93KTtcblxuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjM1LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuXG4gICAgLy8gTWV0YWxsaWMgYnJhc3MgcmluZ1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQ4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIwLCBub3cgKyAwLjA5KTtcbiAgICBjb25zdCBvZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb2cuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgIG9nLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xKTtcbiAgICBvc2MuY29ubmVjdChvZyk7XG4gICAgb2cuY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMSk7XG4gIH1cblxuICAvKiogU29mdCBpbmsgYnJ1c2ggdGFwL3N0cm9rZSAqL1xuICBwdWJsaWMgcGxheUJydXNoKHBhaW50T246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGF1ZGlvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgY29uc3QgYmFzZUZyZXEgPSBwYWludE9uID8gNTIwIDogMzcwO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKHBhaW50T24gPyA2ODAgOiAyODAsIG5vdyArIDAuMDc1KTtcblxuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4NSk7XG5cbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA5KTtcbiAgfVxuXG4gIC8qKiBHZW50bGUgcmVkIHNoaW1tZXIgd2FybmluZyB3aGVuIGF4aXMgaXMgYXN5bW1ldHJpY2FsICovXG4gIHB1YmxpYyBwbGF5TWlzbWF0Y2goKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDE3NSwgbm93ICsgMC4yMik7XG5cbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNCk7XG5cbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI1KTtcbiAgfVxuXG4gIC8qKiBHb2xkZW4gcGVudGF0b25pYyBjaGltZSArIHNwYXJrbGUgYnVyc3Qgb24gc3ltbWV0cnkgbWF0Y2ggKi9cbiAgcHVibGljIHBsYXlNYXRjaChmdWxsQ2xlYXIgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gRCBtYWpvciBwZW50YXRvbmljIG5vdGVzOiBENSwgRTUsIEYjNSwgQTUsIEI1LCBENlxuICAgIGNvbnN0IG5vdGVzID0gZnVsbENsZWFyXG4gICAgICA/IFs1ODcuMzMsIDY1OS4yNSwgNzM5Ljk5LCA4ODAuMCwgOTg3Ljc3LCAxMTc0LjY2XVxuICAgICAgOiBbNTg3LjMzLCA3MzkuOTksIDg4MC4wLCAxMTc0LjY2XTtcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDY1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcblxuICAgICAgY29uc3Qgb3ZlcnRvbmUgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgb3ZlcnRvbmUudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvdmVydG9uZS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqIDIsIHQpO1xuXG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yLCB0ICsgMC4wMTUpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjU1KTtcblxuICAgICAgY29uc3Qgb2cgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb2cuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjA1LCB0KTtcbiAgICAgIG9nLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMyk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgb3ZlcnRvbmUuY29ubmVjdChvZyk7XG4gICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9nLmNvbm5lY3Qob3V0KTtcblxuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3ZlcnRvbmUuc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41OCk7XG4gICAgICBvdmVydG9uZS5zdG9wKHQgKyAwLjMyKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBXYXJtIGFpcnkgbGFudGVybiBsaWZ0IHdob29zaCAqL1xuICBwdWJsaWMgcGxheUxhbnRlcm5MYXVuY2goKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBsZW4gPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC41NSk7XG4gICAgY29uc3QgYnVmID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBsZW4sIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSBNYXRoLnJhbmRvbSgpICogMiAtIDE7XG4gICAgfVxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzMjAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExMDAsIG5vdyArIDAuNDUpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDIuNSwgbm93KTtcblxuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgbm93ICsgMC4xNCk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNTUpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gIH1cblxuICAvKiogU29mdCBlbWJlciBjcmFja2xlIHRpY2sgd2hlbiBmdXNlIGlzIGxvdyAqL1xuICBwdWJsaWMgcGxheUZ1c2VUaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjA0NSk7XG5cbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOSwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNSk7XG5cbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1NSk7XG4gIH1cblxuICAvKiogR2VudGxlIGRlc2NlbmRpbmcgY3VlIHdoZW4gZnVzZSBidXJucyBvdXQgKi9cbiAgcHVibGljIHBsYXlGdXNlT3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgbm90ZXMgPSBbNDQwLCAzOTIsIDMyOS42MywgMjkzLjY2XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjEzO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcblxuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgdCk7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzUpO1xuXG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzYpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIExpZ2h0IHBhcGVyLXRhcCBVSSBjbGljayAqL1xuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDc2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTIwLCBub3cgKyAwLjA0KTtcblxuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA0NSk7XG5cbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsQ29uZmlnLCBWZWMyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIG1ha2VTeW1tZXRyaWNWZXJ0aWNhbChyaWdodEhhbGZUb3BUb0JvdHRvbTogVmVjMltdKTogVmVjMltdIHtcbiAgLy8gUmlnaHQgaGFsZiBpbmNsdWRlcyB4ID49IDAgcG9pbnRzIGZyb20gdG9wICgwLCB5VG9wKSBkb3duIHRvIGJvdHRvbSAoMCwgeUJvdClcbiAgY29uc3QgcHRzOiBWZWMyW10gPSBbLi4ucmlnaHRIYWxmVG9wVG9Cb3R0b21dO1xuICBmb3IgKGxldCBpID0gcmlnaHRIYWxmVG9wVG9Cb3R0b20ubGVuZ3RoIC0gMjsgaSA+PSAxOyBpLS0pIHtcbiAgICBjb25zdCBwID0gcmlnaHRIYWxmVG9wVG9Cb3R0b21baV07XG4gICAgcHRzLnB1c2goeyB4OiAtcC54LCB5OiBwLnkgfSk7XG4gIH1cbiAgcmV0dXJuIHB0cztcbn1cblxuZnVuY3Rpb24gbWFrZVN0YXJQb2x5Z29uKHBvaW50czogbnVtYmVyLCByT3V0ZXJFdmVuOiBudW1iZXIsIHJPdXRlck9kZDogbnVtYmVyLCBySW5uZXI6IG51bWJlcik6IFZlYzJbXSB7XG4gIGNvbnN0IHZlcnRzOiBWZWMyW10gPSBbXTtcbiAgY29uc3QgdG90YWwgPSBwb2ludHMgKiAyO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHRvdGFsOyBpKyspIHtcbiAgICBjb25zdCBhbmdsZSA9IChpICogTWF0aC5QSSAqIDIpIC8gdG90YWw7XG4gICAgY29uc3QgaXNPdXRlciA9IGkgJSAyID09PSAwO1xuICAgIGNvbnN0IG91dGVySWR4ID0gaSAvIDI7XG4gICAgY29uc3QgciA9IGlzT3V0ZXIgPyAob3V0ZXJJZHggJSAyID09PSAwID8gck91dGVyRXZlbiA6IHJPdXRlck9kZCkgOiBySW5uZXI7XG4gICAgdmVydHMucHVzaCh7XG4gICAgICB4OiBNYXRoLmNvcyhhbmdsZSkgKiByLFxuICAgICAgeTogTWF0aC5zaW4oYW5nbGUpICogcixcbiAgICB9KTtcbiAgfVxuICByZXR1cm4gdmVydHM7XG59XG5cbmZ1bmN0aW9uIG1ha2VEdWFsU3ltbWV0cmljUGxhcXVlKCk6IFZlYzJbXSB7XG4gIC8vIFN5bW1ldHJpYyBhY3Jvc3MgeD0wICg5MFx1MDBCMCkgYW5kIHk9MCAoMFx1MDBCMCksIHdpZGVyIHRoYW4gdGFsbCBzbyBOT1Qgc3ltbWV0cmljIGFjcm9zcyA0NVx1MDBCMC8xMzVcdTAwQjBcbiAgY29uc3QgcTE6IFZlYzJbXSA9IFtcbiAgICB7IHg6IDAuMCwgeTogLTAuNjQgfSxcbiAgICB7IHg6IDAuMjQsIHk6IC0wLjUyIH0sXG4gICAgeyB4OiAwLjQ4LCB5OiAtMC42MCB9LFxuICAgIHsgeDogMC42OCwgeTogLTAuNDQgfSxcbiAgICB7IHg6IDAuNzQsIHk6IC0wLjI0IH0sXG4gICAgeyB4OiAwLjkwLCB5OiAtMC4xMiB9LFxuICAgIHsgeDogMC45MCwgeTogMC4wIH0sXG4gIF07XG4gIGNvbnN0IHB0czogVmVjMltdID0gWy4uLnExXTtcbiAgLy8gTWlycm9yIGFjcm9zcyB5PTAgKHgsIC15KSBmb3IgUTRcbiAgZm9yIChsZXQgaSA9IHExLmxlbmd0aCAtIDI7IGkgPj0gMDsgaS0tKSB7XG4gICAgcHRzLnB1c2goeyB4OiBxMVtpXS54LCB5OiAtcTFbaV0ueSB9KTtcbiAgfVxuICAvLyBNaXJyb3IgYWNyb3NzIHg9MCAoLXgsIHkpIGZvciBRMyAmIFEyXG4gIGNvbnN0IHJpZ2h0Q291bnQgPSBwdHMubGVuZ3RoO1xuICBmb3IgKGxldCBpID0gcmlnaHRDb3VudCAtIDI7IGkgPj0gMTsgaS0tKSB7XG4gICAgcHRzLnB1c2goeyB4OiAtcHRzW2ldLngsIHk6IHB0c1tpXS55IH0pO1xuICB9XG4gIHJldHVybiBwdHM7XG59XG5cbmZ1bmN0aW9uIG1ha2VEaWFnb25hbEtpdGUoKTogVmVjMltdIHtcbiAgLy8gU3ltbWV0cmljIE9OTFkgYWNyb3NzIDQ1XHUwMEIwIGxpbmUgKHkgPSB4KTogcmVmbGVjdGlvbiBzd2FwcyAoeCwgeSkgPC0+ICh5LCB4KVxuICAvLyBUb3AtbGVmdCBjcm93biBhdCAoLTAuNzIsIC0wLjcyKSwgbG9uZyBib3R0b20tcmlnaHQgdGFpbCBhdCAoMC44NiwgMC44NilcbiAgcmV0dXJuIFtcbiAgICB7IHg6IC0wLjcyLCB5OiAtMC43MiB9LFxuICAgIHsgeDogLTAuMjIsIHk6IC0wLjc4IH0sXG4gICAgeyB4OiAwLjEyLCB5OiAtMC41MiB9LFxuICAgIHsgeDogMC40NiwgeTogLTAuNTQgfSxcbiAgICB7IHg6IDAuMzQsIHk6IC0wLjA2IH0sXG4gICAgeyB4OiAwLjY2LCB5OiAwLjMwIH0sXG4gICAgeyB4OiAwLjg2LCB5OiAwLjg2IH0sXG4gICAgLy8gTWlycm9yIGFjcm9zcyB5ID0geDogc3dhcCAoeCwgeSkgb2YgcHJlY2VkaW5nIHBvaW50cyBpbiByZXZlcnNlXG4gICAgeyB4OiAwLjMwLCB5OiAwLjY2IH0sXG4gICAgeyB4OiAtMC4wNiwgeTogMC4zNCB9LFxuICAgIHsgeDogLTAuNTQsIHk6IDAuNDYgfSxcbiAgICB7IHg6IC0wLjUyLCB5OiAwLjEyIH0sXG4gICAgeyB4OiAtMC43OCwgeTogLTAuMjIgfSxcbiAgXTtcbn1cblxuZnVuY3Rpb24gbWFrZUxhbnRlcm5DcmVzdCgpOiBWZWMyW10ge1xuICAvLyBTeW1tZXRyaWMgT05MWSBhY3Jvc3MgdmVydGljYWwgYXhpcyB4ID0gMCAoOTBcdTAwQjApXG4gIHJldHVybiBtYWtlU3ltbWV0cmljVmVydGljYWwoW1xuICAgIHsgeDogMC4wLCB5OiAtMC44OCB9LFxuICAgIHsgeDogMC4xNiwgeTogLTAuNjggfSxcbiAgICB7IHg6IDAuNDYsIHk6IC0wLjY0IH0sXG4gICAgeyB4OiAwLjM2LCB5OiAtMC40NCB9LFxuICAgIHsgeDogMC43NCwgeTogLTAuMjQgfSxcbiAgICB7IHg6IDAuODIsIHk6IDAuMTAgfSxcbiAgICB7IHg6IDAuNjQsIHk6IDAuNDIgfSxcbiAgICB7IHg6IDAuMzQsIHk6IDAuNTYgfSxcbiAgICB7IHg6IDAuNDIsIHk6IDAuNzggfSxcbiAgICB7IHg6IDAuMTQsIHk6IDAuNjggfSxcbiAgICB7IHg6IDAuMCwgeTogMC44NiB9LFxuICBdKTtcbn1cblxuZnVuY3Rpb24gbWFrZURpYW1vbmRDdXRvdXQoY3g6IG51bWJlciwgY3k6IG51bWJlciwgcng6IG51bWJlciwgcnk6IG51bWJlcik6IFZlYzJbXSB7XG4gIHJldHVybiBbXG4gICAgeyB4OiBjeCwgeTogY3kgLSByeSB9LFxuICAgIHsgeDogY3ggKyByeCwgeTogY3kgfSxcbiAgICB7IHg6IGN4LCB5OiBjeSArIHJ5IH0sXG4gICAgeyB4OiBjeCAtIHJ4LCB5OiBjeSB9LFxuICBdO1xufVxuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICAvLyBMZXZlbCAxOiBBeGlzIFBsYWNlbWVudCBcdTIwMTQgMSBWZXJ0aWNhbCBMaW5lIG9mIFN5bW1ldHJ5XG4gIHtcbiAgICBpZDogMSxcbiAgICBtb2RlOiAnYXhpcycsXG4gICAgbmFtZTogJ0xhbnRlcm4gQ3Jlc3QnLFxuICAgIHN1YnRpdGxlOiAnRHJhZyB0aGUgZ29sZCBtaXJyb3IgYXhpcyB0byBmaW5kIDEgdmVydGljYWwgbGluZSBvZiBzeW1tZXRyeS4nLFxuICAgIGZ1c2VTZWNvbmRzOiA2MCxcbiAgICBwb2x5Z29uOiBtYWtlTGFudGVybkNyZXN0KCksXG4gICAgY3V0b3V0czogW1xuICAgICAgbWFrZURpYW1vbmRDdXRvdXQoMCwgLTAuMTgsIDAuMTYsIDAuMjIpLFxuICAgICAgbWFrZURpYW1vbmRDdXRvdXQoLTAuNDIsIDAuMDQsIDAuMTEsIDAuMTQpLFxuICAgICAgbWFrZURpYW1vbmRDdXRvdXQoMC40MiwgMC4wNCwgMC4xMSwgMC4xNCksXG4gICAgXSxcbiAgICB2YWxpZEFuZ2xlczogWzkwXSxcbiAgICBzdGFydEFuZ2xlOiAyNSxcbiAgICBwYXBlckNvbG9yOiAnI0Y3RUZFMicsXG4gICAgYWNjZW50Q29sb3I6ICcjRDkzODFFJyxcbiAgfSxcblxuICAvLyBMZXZlbCAyOiBHcmlkIFBhaW50aW5nIFx1MjAxNCBWZXJ0aWNhbCBNaXJyb3IgKDZ4NilcbiAge1xuICAgIGlkOiAyLFxuICAgIG1vZGU6ICdncmlkJyxcbiAgICBuYW1lOiAnQ3JpbXNvbiBCbG9zc29tJyxcbiAgICBzdWJ0aXRsZTogJ1BhaW50IHRoZSByaWdodCBoYWxmIHNvIGl0IG1pcnJvcnMgdGhlIGxlZnQgbG90dXMgcGF0dGVybi4nLFxuICAgIGZ1c2VTZWNvbmRzOiA2NSxcbiAgICBncmlkU2l6ZTogNixcbiAgICBtaXJyb3JUeXBlOiAndmVydGljYWwnLFxuICAgIHRhcmdldEdyaWQ6IFtcbiAgICAgIFswLCAwLCAxLCAxLCAwLCAwXSxcbiAgICAgIFswLCAxLCAxLCAxLCAxLCAwXSxcbiAgICAgIFsxLCAxLCAwLCAwLCAxLCAxXSxcbiAgICAgIFsxLCAwLCAxLCAxLCAwLCAxXSxcbiAgICAgIFswLCAxLCAxLCAxLCAxLCAwXSxcbiAgICAgIFswLCAwLCAxLCAxLCAwLCAwXSxcbiAgICBdLFxuICAgIGluaXRpYWxFcnJvcnM6IFtbMiwgM10sIFs1LCA1XV0sXG4gIH0sXG5cbiAgLy8gTGV2ZWwgMzogQXhpcyBQbGFjZW1lbnQgXHUyMDE0IDEgRGlhZ29uYWwgTGluZSBvZiBTeW1tZXRyeSAoNDVcdTAwQjApXG4gIHtcbiAgICBpZDogMyxcbiAgICBtb2RlOiAnYXhpcycsXG4gICAgbmFtZTogJ0Zlc3RpdmFsIEtpdGUnLFxuICAgIHN1YnRpdGxlOiAnUm90YXRlIHRoZSBtaXJyb3IgYXhpcyB0byBmaW5kIDEgZGlhZ29uYWwgbGluZSBvZiBzeW1tZXRyeS4nLFxuICAgIGZ1c2VTZWNvbmRzOiA2MCxcbiAgICBwb2x5Z29uOiBtYWtlRGlhZ29uYWxLaXRlKCksXG4gICAgY3V0b3V0czogW1xuICAgICAgbWFrZURpYW1vbmRDdXRvdXQoLTAuMjIsIC0wLjIyLCAwLjE0LCAwLjE0KSxcbiAgICAgIG1ha2VEaWFtb25kQ3V0b3V0KDAuMjQsIDAuMjQsIDAuMTIsIDAuMTIpLFxuICAgIF0sXG4gICAgdmFsaWRBbmdsZXM6IFs0NV0sXG4gICAgc3RhcnRBbmdsZTogMTIwLFxuICAgIHBhcGVyQ29sb3I6ICcjRjdFRkUyJyxcbiAgICBhY2NlbnRDb2xvcjogJyNEOTM4MUUnLFxuICB9LFxuXG4gIC8vIExldmVsIDQ6IEdyaWQgUGFpbnRpbmcgXHUyMDE0IEhvcml6b250YWwgTWlycm9yICg2eDYpXG4gIHtcbiAgICBpZDogNCxcbiAgICBtb2RlOiAnZ3JpZCcsXG4gICAgbmFtZTogJ0JyaWRnZSBSZWZsZWN0aW9uJyxcbiAgICBzdWJ0aXRsZTogJ1JlZmxlY3QgdGhlIGFyY2hlZCBsYW50ZXJuIGJyaWRnZSBhY3Jvc3MgdGhlIGhvcml6b250YWwgd2F0ZXIgbGluZS4nLFxuICAgIGZ1c2VTZWNvbmRzOiA2NSxcbiAgICBncmlkU2l6ZTogNixcbiAgICBtaXJyb3JUeXBlOiAnaG9yaXpvbnRhbCcsXG4gICAgdGFyZ2V0R3JpZDogW1xuICAgICAgWzAsIDEsIDEsIDEsIDEsIDBdLFxuICAgICAgWzEsIDEsIDAsIDAsIDEsIDFdLFxuICAgICAgWzEsIDAsIDEsIDEsIDAsIDFdLFxuICAgICAgWzEsIDAsIDEsIDEsIDAsIDFdLFxuICAgICAgWzEsIDEsIDAsIDAsIDEsIDFdLFxuICAgICAgWzAsIDEsIDEsIDEsIDEsIDBdLFxuICAgIF0sXG4gICAgaW5pdGlhbEVycm9yczogW1s0LCAyXSwgWzUsIDBdXSxcbiAgfSxcblxuICAvLyBMZXZlbCA1OiBBeGlzIFBsYWNlbWVudCBcdTIwMTQgMiBMaW5lcyBvZiBTeW1tZXRyeSAoMFx1MDBCMCAmIDkwXHUwMEIwKVxuICB7XG4gICAgaWQ6IDUsXG4gICAgbW9kZTogJ2F4aXMnLFxuICAgIG5hbWU6ICdUd2luLUNyZXN0IFBsYXF1ZScsXG4gICAgc3VidGl0bGU6ICdGaW5kIGJvdGggbGluZXMgb2Ygc3ltbWV0cnkgKGhvcml6b250YWwgYW5kIHZlcnRpY2FsKS4nLFxuICAgIGZ1c2VTZWNvbmRzOiA3MCxcbiAgICBwb2x5Z29uOiBtYWtlRHVhbFN5bW1ldHJpY1BsYXF1ZSgpLFxuICAgIGN1dG91dHM6IFtcbiAgICAgIG1ha2VEaWFtb25kQ3V0b3V0KDAsIDAsIDAuMjIsIDAuMTUpLFxuICAgICAgbWFrZURpYW1vbmRDdXRvdXQoLTAuNTQsIDAsIDAuMTIsIDAuMTApLFxuICAgICAgbWFrZURpYW1vbmRDdXRvdXQoMC41NCwgMCwgMC4xMiwgMC4xMCksXG4gICAgXSxcbiAgICB2YWxpZEFuZ2xlczogWzAsIDkwXSxcbiAgICBzdGFydEFuZ2xlOiA0NSxcbiAgICBwYXBlckNvbG9yOiAnI0Y3RUZFMicsXG4gICAgYWNjZW50Q29sb3I6ICcjRDkzODFFJyxcbiAgfSxcblxuICAvLyBMZXZlbCA2OiBHcmlkIFBhaW50aW5nIFx1MjAxNCBEaWFnb25hbCBNaXJyb3IgKDZ4NiwgXFwpXG4gIHtcbiAgICBpZDogNixcbiAgICBtb2RlOiAnZ3JpZCcsXG4gICAgbmFtZTogJ0RpYWdvbmFsIEZhbicsXG4gICAgc3VidGl0bGU6ICdQYWludCB0aGUgbG93ZXItbGVmdCB0cmlhbmdsZSB0byBtaXJyb3IgYWNyb3NzIHRoZSBkaWFnb25hbCBmb2xkLicsXG4gICAgZnVzZVNlY29uZHM6IDc1LFxuICAgIGdyaWRTaXplOiA2LFxuICAgIG1pcnJvclR5cGU6ICdkaWFnX21haW4nLFxuICAgIHRhcmdldEdyaWQ6IFtcbiAgICAgIFsxLCAxLCAxLCAwLCAwLCAwXSxcbiAgICAgIFsxLCAxLCAwLCAxLCAwLCAwXSxcbiAgICAgIFsxLCAwLCAxLCAxLCAxLCAwXSxcbiAgICAgIFswLCAxLCAxLCAxLCAwLCAxXSxcbiAgICAgIFswLCAwLCAxLCAwLCAxLCAxXSxcbiAgICAgIFswLCAwLCAwLCAxLCAxLCAxXSxcbiAgICBdLFxuICAgIGluaXRpYWxFcnJvcnM6IFtbNCwgMF0sIFs1LCAyXV0sXG4gIH0sXG5cbiAgLy8gTGV2ZWwgNzogQXhpcyBQbGFjZW1lbnQgXHUyMDE0IDQgTGluZXMgb2YgU3ltbWV0cnkgKDBcdTAwQjAsIDQ1XHUwMEIwLCA5MFx1MDBCMCwgMTM1XHUwMEIwKVxuICB7XG4gICAgaWQ6IDcsXG4gICAgbW9kZTogJ2F4aXMnLFxuICAgIG5hbWU6ICdTdGFyIE1lZGFsbGlvbicsXG4gICAgc3VidGl0bGU6ICdEaXNjb3ZlciBhbGwgNCBsaW5lcyBvZiBzeW1tZXRyeSBvbiB0aGlzIGltcGVyaWFsIGZlc3RpdmFsIHN0YXIuJyxcbiAgICBmdXNlU2Vjb25kczogODAsXG4gICAgcG9seWdvbjogbWFrZVN0YXJQb2x5Z29uKDgsIDAuODgsIDAuNzYsIDAuNDQpLFxuICAgIGN1dG91dHM6IFtcbiAgICAgIG1ha2VTdGFyUG9seWdvbig0LCAwLjI0LCAwLjI0LCAwLjE0KSxcbiAgICBdLFxuICAgIHZhbGlkQW5nbGVzOiBbMCwgNDUsIDkwLCAxMzVdLFxuICAgIHN0YXJ0QW5nbGU6IDIwLFxuICAgIHBhcGVyQ29sb3I6ICcjRjdFRkUyJyxcbiAgICBhY2NlbnRDb2xvcjogJyNEOTM4MUUnLFxuICB9LFxuXG4gIC8vIExldmVsIDg6IEdyaWQgUGFpbnRpbmcgXHUyMDE0IER1YWwgNC1XYXkgS2FsZWlkb3Njb3BlICg4eDgpXG4gIHtcbiAgICBpZDogOCxcbiAgICBtb2RlOiAnZ3JpZCcsXG4gICAgbmFtZTogJ0dyYW5kIEthbGVpZG9zY29wZScsXG4gICAgc3VidGl0bGU6ICdDb21wbGV0ZSB0aGUgNC13YXkgbWlycm9yIG1lZGFsbGlvbiBhY3Jvc3MgYm90aCBheGVzIScsXG4gICAgZnVzZVNlY29uZHM6IDk1LFxuICAgIGdyaWRTaXplOiA4LFxuICAgIG1pcnJvclR5cGU6ICdib3RoJyxcbiAgICB0YXJnZXRHcmlkOiBbXG4gICAgICBbMCwgMCwgMSwgMSwgMSwgMSwgMCwgMF0sXG4gICAgICBbMCwgMSwgMCwgMSwgMSwgMCwgMSwgMF0sXG4gICAgICBbMSwgMCwgMSwgMCwgMCwgMSwgMCwgMV0sXG4gICAgICBbMSwgMSwgMCwgMSwgMSwgMCwgMSwgMV0sXG4gICAgICBbMSwgMSwgMCwgMSwgMSwgMCwgMSwgMV0sXG4gICAgICBbMSwgMCwgMSwgMCwgMCwgMSwgMCwgMV0sXG4gICAgICBbMCwgMSwgMCwgMSwgMSwgMCwgMSwgMF0sXG4gICAgICBbMCwgMCwgMSwgMSwgMSwgMSwgMCwgMF0sXG4gICAgXSxcbiAgICBpbml0aWFsRXJyb3JzOiBbWzAsIDddLCBbNSwgM10sIFs3LCAxXV0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEF4aXNMZXZlbENvbmZpZywgR3JpZExldmVsQ29uZmlnLCBHcmlkTWlycm9yVHlwZSwgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKiogTm9ybWFsaXplIGFueSBhbmdsZSBpbiBkZWdyZWVzIGludG8gWzAsIDE4MCkgc2luY2UgYSByZWZsZWN0aW9uIGF4aXMgaXMgdW5kaXJlY3RlZC4gKi9cbmV4cG9ydCBmdW5jdGlvbiBub3JtYWxpemVBeGlzQW5nbGUoZGVnOiBudW1iZXIpOiBudW1iZXIge1xuICBsZXQgYSA9IGRlZyAlIDE4MDtcbiAgaWYgKGEgPCAwKSBhICs9IDE4MDtcbiAgaWYgKGEgPj0gMTc5Ljk5OSkgYSA9IDA7XG4gIHJldHVybiBhO1xufVxuXG4vKiogU21hbGxlc3QgYW5ndWxhciBkaWZmZXJlbmNlIGJldHdlZW4gdHdvIHVuZGlyZWN0ZWQgYXhpcyBhbmdsZXMgaW4gWzAsIDkwXS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBheGlzQW5nbGVEaWZmKGFEZWc6IG51bWJlciwgYkRlZzogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgYSA9IG5vcm1hbGl6ZUF4aXNBbmdsZShhRGVnKTtcbiAgY29uc3QgYiA9IG5vcm1hbGl6ZUF4aXNBbmdsZShiRGVnKTtcbiAgY29uc3QgZGlmZiA9IE1hdGguYWJzKGEgLSBiKTtcbiAgcmV0dXJuIE1hdGgubWluKGRpZmYsIDE4MCAtIGRpZmYpO1xufVxuXG4vKiogR2VudGx5IHNuYXAgYXhpcyBhbmdsZSB0b3dhcmQgY2xlYW4gMTUtZGVncmVlIGNyYWZ0IG5vdGNoZXMgd2hlbiBjbG9zZS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzbmFwQXhpc0FuZ2xlKGRlZzogbnVtYmVyLCBzbmFwVGhyZXNob2xkRGVnID0gNC41KTogbnVtYmVyIHtcbiAgY29uc3Qgbm9ybSA9IG5vcm1hbGl6ZUF4aXNBbmdsZShkZWcpO1xuICBjb25zdCBzdGVwID0gMTU7XG4gIGNvbnN0IG5lYXJlc3QgPSBNYXRoLnJvdW5kKG5vcm0gLyBzdGVwKSAqIHN0ZXA7XG4gIGlmIChNYXRoLmFicyhub3JtIC0gbmVhcmVzdCkgPD0gc25hcFRocmVzaG9sZERlZykge1xuICAgIHJldHVybiBub3JtYWxpemVBeGlzQW5nbGUobmVhcmVzdCk7XG4gIH1cbiAgcmV0dXJuIG5vcm07XG59XG5cbi8qKiBDaGVjayBpZiBhbiBhbmdsZSBtYXRjaGVzIG9uZSBvZiB0aGUgbGV2ZWwncyB2YWxpZCBzeW1tZXRyeSBheGVzIHdpdGhpbiB0b2xlcmFuY2UuICovXG5leHBvcnQgZnVuY3Rpb24gbWF0Y2hWYWxpZEF4aXMoXG4gIGFuZ2xlRGVnOiBudW1iZXIsXG4gIHZhbGlkQW5nbGVzOiBudW1iZXJbXSxcbiAgdG9sZXJhbmNlRGVnID0gNS41LFxuKTogbnVtYmVyIHwgbnVsbCB7XG4gIGZvciAoY29uc3QgdmFsaWQgb2YgdmFsaWRBbmdsZXMpIHtcbiAgICBpZiAoYXhpc0FuZ2xlRGlmZihhbmdsZURlZywgdmFsaWQpIDw9IHRvbGVyYW5jZURlZykge1xuICAgICAgcmV0dXJuIG5vcm1hbGl6ZUF4aXNBbmdsZSh2YWxpZCk7XG4gICAgfVxuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG4vKipcbiAqIE9mZnNjcmVlbiBYT1ItYmFzZWQgcGl4ZWwtZXhhY3Qgc3ltbWV0cmljIGRpZmZlcmVuY2UgbWFzayBmb3IgQXhpcyBQbGFjZW1lbnQgbW9kZS5cbiAqIERyYXdzIHRoZSBvcmlnaW5hbCBwb2x5Z29uICYgY3V0b3V0cywgWE9ScyB3aXRoIGl0cyByZWZsZWN0aW9uIGFjcm9zcyBgYW5nbGVEZWdgLFxuICogYW5kIHRpbnRzIHRoZSByZW1haW5pbmcgbWlzbWF0Y2hlZCByZWdpb25zIGNyaW1zb24gcmVkLlxuICovXG5leHBvcnQgY2xhc3MgU3ltbWV0cnlNYXNrSGVscGVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHNpemU6IG51bWJlcjtcblxuICBjb25zdHJ1Y3RvcihzaXplID0gMjU2KSB7XG4gICAgdGhpcy5zaXplID0gc2l6ZTtcbiAgICB0aGlzLmNhbnZhcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gc2l6ZTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBzaXplO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignRmFpbGVkIHRvIGNyZWF0ZSBvZmZzY3JlZW4gMkQgY29udGV4dCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcHJpdmF0ZSB0cmFjZVNoYXBlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBwb2x5Z29uOiBWZWMyW10sIGN1dG91dHM6IFZlYzJbXVtdIHwgdW5kZWZpbmVkLCByYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBvbHlnb24ubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHB4ID0gcG9seWdvbltpXS54ICogcmFkaXVzO1xuICAgICAgY29uc3QgcHkgPSBwb2x5Z29uW2ldLnkgKiByYWRpdXM7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgIGlmIChjdXRvdXRzKSB7XG4gICAgICBmb3IgKGNvbnN0IGhvbGUgb2YgY3V0b3V0cykge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGhvbGUubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBweCA9IGhvbGVbaV0ueCAqIHJhZGl1cztcbiAgICAgICAgICBjb25zdCBweSA9IGhvbGVbaV0ueSAqIHJhZGl1cztcbiAgICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogUmVidWlsZHMgdGhlIHJlZCBtaXNtYXRjaCBjYW52YXMgZm9yIHRoZSBnaXZlbiBsZXZlbCBhbmQgYXhpcyBhbmdsZS5cbiAgICogUmV0dXJucyB0aGUgb2Zmc2NyZWVuIGNhbnZhcyByZWFkeSB0byBkcmF3IGNlbnRlcmVkIG9uIHRoZSBtZWRhbGxpb24uXG4gICAqL1xuICBwdWJsaWMgcmVuZGVyTWlzbWF0Y2hDYW52YXMoXG4gICAgbGV2ZWw6IEF4aXNMZXZlbENvbmZpZyxcbiAgICBhbmdsZURlZzogbnVtYmVyLFxuICAgIHB1bHNlQWxwaGE6IG51bWJlcixcbiAgKTogSFRNTENhbnZhc0VsZW1lbnQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpemU7XG4gICAgY29uc3QgaGFsZiA9IHMgLyAyO1xuICAgIGNvbnN0IHJhZGl1cyA9IGhhbGYgKiAwLjkyO1xuICAgIGNvbnN0IHJhZCA9IChhbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBzLCBzKTtcblxuICAgIC8vIDEuIERyYXcgb3JpZ2luYWwgcG9seWdvblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShoYWxmLCBoYWxmKTtcbiAgICBjdHguZ2xvYmFsQ29tcG9zaXRlT3BlcmF0aW9uID0gJ3NvdXJjZS1vdmVyJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZGRkYnO1xuICAgIHRoaXMudHJhY2VTaGFwZShjdHgsIGxldmVsLnBvbHlnb24sIGxldmVsLmN1dG91dHMsIHJhZGl1cyk7XG4gICAgY3R4LmZpbGwoJ2V2ZW5vZGQnKTtcblxuICAgIC8vIDIuIFhPUiB3aXRoIHJlZmxlY3RlZCBwb2x5Z29uIGFjcm9zcyBsaW5lIGF0IGFuZ2xlIGByYWRgXG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICd4b3InO1xuICAgIGN0eC5yb3RhdGUocmFkKTtcbiAgICBjdHguc2NhbGUoMSwgLTEpO1xuICAgIGN0eC5yb3RhdGUoLXJhZCk7XG4gICAgdGhpcy50cmFjZVNoYXBlKGN0eCwgbGV2ZWwucG9seWdvbiwgbGV2ZWwuY3V0b3V0cywgcmFkaXVzKTtcbiAgICBjdHguZmlsbCgnZXZlbm9kZCcpO1xuXG4gICAgLy8gMy4gVGludCByZW1haW5pbmcgc3ltbWV0cmljLWRpZmZlcmVuY2UgcGl4ZWxzIHB1bHNpbmcgY3JpbXNvbiByZWRcbiAgICBjdHguc2V0VHJhbnNmb3JtKDEsIDAsIDAsIDEsIDAsIDApO1xuICAgIGN0eC5nbG9iYWxDb21wb3NpdGVPcGVyYXRpb24gPSAnc291cmNlLWluJztcbiAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCA0NiwgNTksICR7cHVsc2VBbHBoYS50b0ZpeGVkKDMpfSlgO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBzLCBzKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgcmV0dXJuIHRoaXMuY2FudmFzO1xuICB9XG59XG5cbi8qKiBEZXRlcm1pbmUgd2hldGhlciBjZWxsIChyLCBjKSBpcyBvbiB0aGUgbG9ja2VkIHBhdHRlcm4gc2lkZSBvZiBhIGdyaWQgbGV2ZWwuICovXG5leHBvcnQgZnVuY3Rpb24gaXNDZWxsTG9ja2VkKHI6IG51bWJlciwgYzogbnVtYmVyLCBncmlkU2l6ZTogbnVtYmVyLCBtaXJyb3JUeXBlOiBHcmlkTWlycm9yVHlwZSk6IGJvb2xlYW4ge1xuICBjb25zdCBoYWxmID0gZ3JpZFNpemUgLyAyO1xuICBzd2l0Y2ggKG1pcnJvclR5cGUpIHtcbiAgICBjYXNlICd2ZXJ0aWNhbCc6XG4gICAgICByZXR1cm4gYyA8IGhhbGY7XG4gICAgY2FzZSAnaG9yaXpvbnRhbCc6XG4gICAgICByZXR1cm4gciA8IGhhbGY7XG4gICAgY2FzZSAnZGlhZ19tYWluJzpcbiAgICAgIC8vIFVwcGVyLXJpZ2h0IHRyaWFuZ2xlICsgZGlhZ29uYWwgc3BpbmUgbG9ja2VkOyBsb3dlci1sZWZ0IChyID4gYykgaXMgZWRpdGFibGVcbiAgICAgIHJldHVybiBjID49IHI7XG4gICAgY2FzZSAnZGlhZ19hbnRpJzpcbiAgICAgIHJldHVybiByICsgYyA8PSBncmlkU2l6ZSAtIDE7XG4gICAgY2FzZSAnYm90aCc6XG4gICAgICAvLyBUb3AtbGVmdCBxdWFkcmFudCBsb2NrZWQ7IG90aGVyIDMgcXVhZHJhbnRzIGVkaXRhYmxlXG4gICAgICByZXR1cm4gciA8IGhhbGYgJiYgYyA8IGhhbGY7XG4gIH1cbn1cblxuLyoqIFJldHVybiB0aGUgY2Fub25pY2FsIG1pcnJvciBwYXJ0bmVyIGNvb3JkaW5hdGVzIG9uIHRoZSBsb2NrZWQgcGF0dGVybiBzaWRlIGZvciAociwgYykuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0TWlycm9yUGFydG5lcihcbiAgcjogbnVtYmVyLFxuICBjOiBudW1iZXIsXG4gIGdyaWRTaXplOiBudW1iZXIsXG4gIG1pcnJvclR5cGU6IEdyaWRNaXJyb3JUeXBlLFxuKTogW251bWJlciwgbnVtYmVyXSB7XG4gIGNvbnN0IGxhc3QgPSBncmlkU2l6ZSAtIDE7XG4gIHN3aXRjaCAobWlycm9yVHlwZSkge1xuICAgIGNhc2UgJ3ZlcnRpY2FsJzpcbiAgICAgIHJldHVybiBbciwgbGFzdCAtIGNdO1xuICAgIGNhc2UgJ2hvcml6b250YWwnOlxuICAgICAgcmV0dXJuIFtsYXN0IC0gciwgY107XG4gICAgY2FzZSAnZGlhZ19tYWluJzpcbiAgICAgIHJldHVybiBbYywgcl07XG4gICAgY2FzZSAnZGlhZ19hbnRpJzpcbiAgICAgIHJldHVybiBbbGFzdCAtIGMsIGxhc3QgLSByXTtcbiAgICBjYXNlICdib3RoJzoge1xuICAgICAgY29uc3QgaGFsZiA9IGdyaWRTaXplIC8gMjtcbiAgICAgIGNvbnN0IHByID0gciA8IGhhbGYgPyByIDogbGFzdCAtIHI7XG4gICAgICBjb25zdCBwYyA9IGMgPCBoYWxmID8gYyA6IGxhc3QgLSBjO1xuICAgICAgcmV0dXJuIFtwciwgcGNdO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdyaWRFdmFsUmVzdWx0IHtcbiAgbWlzbWF0Y2hlZDogYm9vbGVhbltdW107XG4gIG1pc21hdGNoQ291bnQ6IG51bWJlcjtcbiAgc29sdmVkOiBib29sZWFuO1xufVxuXG4vKiogRXZhbHVhdGUgc3ltbWV0cnkgb2YgZXZlcnkgY2VsbCBvbiB0aGUgZ3JpZCBhZ2FpbnN0IGl0cyBsb2NrZWQgbWlycm9yIHBhcnRuZXIuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVHcmlkKGxldmVsOiBHcmlkTGV2ZWxDb25maWcsIGdyaWQ6IG51bWJlcltdW10pOiBHcmlkRXZhbFJlc3VsdCB7XG4gIGNvbnN0IG4gPSBsZXZlbC5ncmlkU2l6ZTtcbiAgY29uc3QgbWlzbWF0Y2hlZDogYm9vbGVhbltdW10gPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBuIH0sICgpID0+IEFycmF5KG4pLmZpbGwoZmFsc2UpKTtcbiAgbGV0IG1pc21hdGNoQ291bnQgPSAwO1xuXG4gIGZvciAobGV0IHIgPSAwOyByIDwgbjsgcisrKSB7XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBuOyBjKyspIHtcbiAgICAgIGlmIChpc0NlbGxMb2NrZWQociwgYywgbiwgbGV2ZWwubWlycm9yVHlwZSkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgW3ByLCBwY10gPSBnZXRNaXJyb3JQYXJ0bmVyKHIsIGMsIG4sIGxldmVsLm1pcnJvclR5cGUpO1xuICAgICAgY29uc3QgZXhwZWN0ZWQgPSBncmlkW3ByXVtwY107XG4gICAgICBpZiAoZ3JpZFtyXVtjXSAhPT0gZXhwZWN0ZWQpIHtcbiAgICAgICAgbWlzbWF0Y2hlZFtyXVtjXSA9IHRydWU7XG4gICAgICAgIG1pc21hdGNoQ291bnQrKztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG1pc21hdGNoZWQsXG4gICAgbWlzbWF0Y2hDb3VudCxcbiAgICBzb2x2ZWQ6IG1pc21hdGNoQ291bnQgPT09IDAsXG4gIH07XG59XG4iLCAiaW1wb3J0IHtcbiAgQXhpc0xldmVsQ29uZmlnLFxuICBGbG9hdGluZ0xhbnRlcm4sXG4gIEdyaWRMZXZlbENvbmZpZyxcbiAgTGV2ZWxDb25maWcsXG4gIExvYWRlZEFzc2V0cyxcbiAgUGFydGljbGUsXG4gIFZlYzIsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgR3JpZEV2YWxSZXN1bHQsXG4gIFN5bW1ldHJ5TWFza0hlbHBlcixcbiAgaXNDZWxsTG9ja2VkLFxuICBtYXRjaFZhbGlkQXhpcyxcbn0gZnJvbSAnLi9zeW1tZXRyeSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQm9hcmRNZXRyaWNzIHtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGdyaWRMZWZ0OiBudW1iZXI7XG4gIGdyaWRUb3A6IG51bWJlcjtcbiAgZ3JpZFNpemVQeDogbnVtYmVyO1xuICBjZWxsUHg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBSZW5kZXJDb250ZXh0U3RhdGUge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgdGltZTogbnVtYmVyO1xuICBzY3JlZW46IHN0cmluZztcbiAgbGV2ZWw6IExldmVsQ29uZmlnO1xuICAvLyBBeGlzIG1vZGUgc3RhdGVcbiAgYXhpc0FuZ2xlRGVnOiBudW1iZXI7XG4gIGZvdW5kQXhlczogbnVtYmVyW107XG4gIGlzRHJhZ2dpbmdBeGlzOiBib29sZWFuO1xuICBtaXNtYXRjaEZsYXNoOiBudW1iZXI7XG4gIC8vIEdyaWQgbW9kZSBzdGF0ZVxuICBncmlkOiBudW1iZXJbXVtdO1xuICBncmlkRXZhbDogR3JpZEV2YWxSZXN1bHQgfCBudWxsO1xuICBob3ZlckNlbGw6IFtudW1iZXIsIG51bWJlcl0gfCBudWxsO1xuICBoaW50Q2VsbDogW251bWJlciwgbnVtYmVyXSB8IG51bGw7XG4gIGhpbnRUaW1lcjogbnVtYmVyO1xuICAvLyBTaGFyZWQgYW5pbWF0aW9uXG4gIGZvbGRQcmV2aWV3UHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMVxuICBjZWxlYnJhdGlvbkdsb3c6IG51bWJlcjsgLy8gMC4uMVxuICBwYXJ0aWNsZXM6IFBhcnRpY2xlW107XG4gIGxhbnRlcm5zOiBGbG9hdGluZ0xhbnRlcm5bXTtcbn1cblxuZXhwb3J0IGNsYXNzIEZlc3RpdmFsUmVuZGVyZXIge1xuICBwcml2YXRlIG1hc2tIZWxwZXI6IFN5bW1ldHJ5TWFza0hlbHBlcjtcbiAgcHJpdmF0ZSBzdGFyczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyOyBwaGFzZTogbnVtYmVyOyBzcGVlZDogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFza0hlbHBlciA9IG5ldyBTeW1tZXRyeU1hc2tIZWxwZXIoMzIwKTtcbiAgICAvLyBEZXRlcm1pbmlzdGljIGRlY29yYXRpdmUgc2t5IHN0YXJzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBzZWVkID0gKGkgKyAxKSAqIDkzMDEgKyA0OTI5NztcbiAgICAgIGNvbnN0IHJ4ID0gKChzZWVkICogMzcpICUgMTAwMCkgLyAxMDAwO1xuICAgICAgY29uc3QgcnkgPSAoKHNlZWQgKiA3MykgJSA3MjApIC8gMTAwMDtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIHg6IHJ4LFxuICAgICAgICB5OiByeSxcbiAgICAgICAgcjogMSArIChpICUgMykgKiAwLjY1LFxuICAgICAgICBwaGFzZTogKGkgKiAxLjcpICUgKE1hdGguUEkgKiAyKSxcbiAgICAgICAgc3BlZWQ6IDEuMiArIChpICUgNCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNvbXB1dGVCb2FyZE1ldHJpY3Mod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIsIGxldmVsOiBMZXZlbENvbmZpZyk6IEJvYXJkTWV0cmljcyB7XG4gICAgY29uc3QgdG9wU2FmZSA9IGhlaWdodCA8IDQ4MCA/IDY0IDogODQ7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGhlaWdodCA8IDQ4MCA/IDY4IDogOTI7XG4gICAgY29uc3Qgc2lkZVNhZmUgPSAyODtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgxODAsIHdpZHRoIC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdG9wU2FmZSArIGF2YWlsSCAqIDAuNTtcbiAgICBjb25zdCBtYXhSYWRpdXMgPSBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCkgKiAwLjQ3O1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWluKG1heFJhZGl1cywgMjQwKTtcblxuICAgIGNvbnN0IGdyaWRTaXplUHggPSBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCkgKiAwLjg4O1xuICAgIGNvbnN0IGNsYW1wZWRHcmlkID0gTWF0aC5taW4oZ3JpZFNpemVQeCwgNDQwKTtcbiAgICBjb25zdCBuID0gbGV2ZWwubW9kZSA9PT0gJ2dyaWQnID8gbGV2ZWwuZ3JpZFNpemUgOiA2O1xuICAgIGNvbnN0IGNlbGxQeCA9IGNsYW1wZWRHcmlkIC8gbjtcbiAgICBjb25zdCBhY3R1YWxHcmlkUHggPSBjZWxsUHggKiBuO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGN4LFxuICAgICAgY3ksXG4gICAgICByYWRpdXMsXG4gICAgICBncmlkTGVmdDogY3ggLSBhY3R1YWxHcmlkUHggKiAwLjUsXG4gICAgICBncmlkVG9wOiBjeSAtIGFjdHVhbEdyaWRQeCAqIDAuNSxcbiAgICAgIGdyaWRTaXplUHg6IGFjdHVhbEdyaWRQeCxcbiAgICAgIGNlbGxQeCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBhc3NldHM6IExvYWRlZEFzc2V0cyxcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICApOiBCb2FyZE1ldHJpY3Mge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgdGltZSB9ID0gc3RhdGU7XG4gICAgY29uc3QgbWV0cmljcyA9IHRoaXMuY29tcHV0ZUJvYXJkTWV0cmljcyh3aWR0aCwgaGVpZ2h0LCBzdGF0ZS5sZXZlbCk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIHNreSBpbWFnZSAoY292ZXIpXG4gICAgdGhpcy5kcmF3QmFja2dyb3VuZChjdHgsIGFzc2V0cy5iZ1NreSwgd2lkdGgsIGhlaWdodCwgdGltZSk7XG5cbiAgICAvLyAyLiBBbWJpZW50IGJhY2tncm91bmQgbGFudGVybnMgKGJlaGluZCB0aGUgY3JhZnQgbWF0KVxuICAgIHRoaXMuZHJhd0xhbnRlcm5zKGN0eCwgYXNzZXRzLCBzdGF0ZS5sYW50ZXJucywgZmFsc2UsIHRpbWUpO1xuXG4gICAgLy8gMy4gQWN0aXZlIHB1enpsZSBib2FyZCAodmlzaWJsZSBkdXJpbmcgcGxheWluZyAvIGxldmVsX2NsZWFyIC8gZ2FtZW92ZXIsIGRpbW1lZCBzdWJ0bHkgYmVoaW5kIHRpdGxlKVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5zY3JlZW4gPT09ICdsZXZlbF9jbGVhcicgfHwgc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBpZiAoc3RhdGUubGV2ZWwubW9kZSA9PT0gJ2F4aXMnKSB7XG4gICAgICAgIHRoaXMuZHJhd0F4aXNQdXp6bGUoY3R4LCBzdGF0ZS5sZXZlbCwgbWV0cmljcywgc3RhdGUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmF3R3JpZFB1enpsZShjdHgsIHN0YXRlLmxldmVsLCBtZXRyaWNzLCBzdGF0ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERlY29yYXRpdmUgc2hvd2Nhc2UgbWVkYWxsaW9uIGdlbnRseSByb3RhdGluZyBvbiB0aXRsZSAvIHZpY3Rvcnkgc2NyZWVuc1xuICAgICAgdGhpcy5kcmF3VGl0bGVTaG93Y2FzZShjdHgsIG1ldHJpY3MsIHRpbWUpO1xuICAgIH1cblxuICAgIC8vIDQuIENlbGVicmF0b3J5IGxhbnRlcm5zIGxpZnRpbmcgaW4gZm9yZWdyb3VuZFxuICAgIHRoaXMuZHJhd0xhbnRlcm5zKGN0eCwgYXNzZXRzLCBzdGF0ZS5sYW50ZXJucywgdHJ1ZSwgdGltZSk7XG5cbiAgICAvLyA1LiBHb2xkZW4gc3BhcmtsZSBkdXN0ICYgZW1iZXIgcGFydGljbGVzXG4gICAgdGhpcy5kcmF3UGFydGljbGVzKGN0eCwgc3RhdGUucGFydGljbGVzKTtcblxuICAgIHJldHVybiBtZXRyaWNzO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFja2dyb3VuZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBiZzogSFRNTEltYWdlRWxlbWVudCxcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIHRpbWU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgaWYgKGJnLmNvbXBsZXRlICYmIGJnLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IGJnLm5hdHVyYWxXaWR0aCAvIGJnLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gd2lkdGggLyBoZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB3aWR0aDtcbiAgICAgIGxldCBkcmF3SCA9IGhlaWdodDtcbiAgICAgIGxldCBveCA9IDA7XG4gICAgICBsZXQgb3kgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHJhd0ggPSB3aWR0aCAvIGltZ0FzcGVjdDtcbiAgICAgICAgb3kgPSAoaGVpZ2h0IC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSBoZWlnaHQgKiBpbWdBc3BlY3Q7XG4gICAgICAgIG94ID0gKHdpZHRoIC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LmRyYXdJbWFnZShiZywgb3gsIG95LCBkcmF3VywgZHJhd0gpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGhlaWdodCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzEzMTgzNicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyMxRTI3NDknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuICAgIH1cblxuICAgIC8vIFR3aW5rbGluZyBnb2xkLWZvaWwgc3RhcnNcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMjUgKyAwLjU1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRpbWUgKiBzLnNwZWVkICsgcy5waGFzZSkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjI0LCAxMzAsICR7YWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54ICogd2lkdGgsIHMueSAqIGhlaWdodCwgcy5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGFudGVybnMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYXNzZXRzOiBMb2FkZWRBc3NldHMsXG4gICAgbGFudGVybnM6IEZsb2F0aW5nTGFudGVybltdLFxuICAgIGNlbGVicmF0aW9uT25seTogYm9vbGVhbixcbiAgICB0aW1lOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbCBvZiBsYW50ZXJucykge1xuICAgICAgaWYgKGwuaXNDZWxlYnJhdGlvbiAhPT0gY2VsZWJyYXRpb25Pbmx5KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGltZyA9IGwudmFyaWFudCA9PT0gJ3Zlcm1pbGlvbicgPyBhc3NldHMubGFudGVyblZlcm1pbGlvbiA6IGFzc2V0cy5sYW50ZXJuR29sZDtcbiAgICAgIGNvbnN0IHN3YXlYID0gTWF0aC5zaW4odGltZSAqIGwuc3dheVNwZWVkICsgbC5zd2F5UGhhc2UpICogbC5zd2F5QW1wO1xuICAgICAgY29uc3QgeCA9IGwueCArIHN3YXlYO1xuICAgICAgY29uc3QgeSA9IGwueTtcbiAgICAgIGNvbnN0IHNpemUgPSA5NiAqIGwuc2NhbGU7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBsLmFscGhhO1xuXG4gICAgICAvLyBXYXJtIGxhbnRlcm4gaGFsb1xuICAgICAgY29uc3QgaGFsbyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh4LCB5IC0gc2l6ZSAqIDAuMDgsIHNpemUgKiAwLjA4LCB4LCB5IC0gc2l6ZSAqIDAuMDgsIHNpemUgKiAwLjg1KTtcbiAgICAgIGhhbG8uYWRkQ29sb3JTdG9wKDAsIGwudmFyaWFudCA9PT0gJ3Zlcm1pbGlvbicgPyAncmdiYSgyNTUsIDE2MCwgNzAsIDAuNDUpJyA6ICdyZ2JhKDI1NSwgMjI0LCAxMjAsIDAuNDUpJyk7XG4gICAgICBoYWxvLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDE2MCwgNzAsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaGFsbztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSAtIHNpemUgKiAwLjA4LCBzaXplICogMC44NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgaWYgKGltZy5jb21wbGV0ZSAmJiBpbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICBjdHguZHJhd0ltYWdlKGltZywgeCAtIHNpemUgKiAwLjUsIHkgLSBzaXplICogMC41LCBzaXplLCBzaXplKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGl0bGVTaG93Y2FzZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgbWV0cmljczogQm9hcmRNZXRyaWNzLCB0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSBtZXRyaWNzO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgIGN0eC5yb3RhdGUodGltZSAqIDAuMDgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjI7XG5cbiAgICAvLyBEZWxpY2F0ZSByb3RhdGluZyBnb2xkLWZvaWwgbWFuZGFsYSBiZWhpbmQgdGl0bGUgb3ZlcmxheVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjRDNDMwJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGZvciAobGV0IHJpbmcgPSAwOyByaW5nIDwgMzsgcmluZysrKSB7XG4gICAgICBjb25zdCByID0gcmFkaXVzICogKDAuNTUgKyByaW5nICogMC4yNSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiByYWRpdXMgKiAwLjI1LCBNYXRoLnNpbihhKSAqIHJhZGl1cyAqIDAuMjUpO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIHJhZGl1cyAqIDEuMDgsIE1hdGguc2luKGEpICogcmFkaXVzICogMS4wOCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyYWNlUG9seWdvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwb2x5Z29uOiBWZWMyW10sXG4gICAgY3V0b3V0czogVmVjMltdW10gfCB1bmRlZmluZWQsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcG9seWdvbi5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgeCA9IHBvbHlnb25baV0ueCAqIHNjYWxlO1xuICAgICAgY29uc3QgeSA9IHBvbHlnb25baV0ueSAqIHNjYWxlO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgIGlmIChjdXRvdXRzKSB7XG4gICAgICBmb3IgKGNvbnN0IGhvbGUgb2YgY3V0b3V0cykge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGhvbGUubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBjb25zdCB4ID0gaG9sZVtpXS54ICogc2NhbGU7XG4gICAgICAgICAgY29uc3QgeSA9IGhvbGVbaV0ueSAqIHNjYWxlO1xuICAgICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgICAgfVxuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXhpc1B1enpsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBsZXZlbDogQXhpc0xldmVsQ29uZmlnLFxuICAgIG1ldHJpY3M6IEJvYXJkTWV0cmljcyxcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgcmFkaXVzIH0gPSBtZXRyaWNzO1xuICAgIGNvbnN0IHBvbHlSYWRpdXMgPSByYWRpdXMgKiAwLjgwO1xuICAgIGNvbnN0IG1hdFJhZGl1cyA9IHJhZGl1cyAqIDEuMDM7XG5cbiAgICAvLyAxLiBPcm5hdGUgSW5kaWdvICYgR29sZCBDcmFmdCBNYXRcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcblxuICAgIGNvbnN0IG1hdEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMCwgMCwgbWF0UmFkaXVzICogMC4xLCAwLCAwLCBtYXRSYWRpdXMpO1xuICAgIG1hdEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjMjMyRjVDJyk7XG4gICAgbWF0R3JhZC5hZGRDb2xvclN0b3AoMC43OCwgJyMxNzIwNDInKTtcbiAgICBtYXRHcmFkLmFkZENvbG9yU3RvcCgxLCAnIzBGMTUzMCcpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBtYXRHcmFkO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuNTUpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDI0O1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gODtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBtYXRSYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICd0cmFuc3BhcmVudCc7XG5cbiAgICAvLyBEb3VibGUgZ29sZC1mb2lsIG1hdCBib3JkZXJcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDE5NiwgNDgsIDAuNjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDAsIDAsIG1hdFJhZGl1cyAtIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDQsIDE5NiwgNDgsIDAuMjUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBtYXRSYWRpdXMgLSAxMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDI0IGNvbXBhc3Mgc25hcCB0aWNrcyBhcm91bmQgbWF0IHJpbSAoZXZlcnkgMTUgZGVncmVlcylcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAxNSkge1xuICAgICAgY29uc3QgcmFkID0gKGRlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgY29uc3QgaXNNYWpvciA9IGRlZyAlIDQ1ID09PSAwO1xuICAgICAgY29uc3QgckluID0gbWF0UmFkaXVzIC0gKGlzTWFqb3IgPyAxOCA6IDEzKTtcbiAgICAgIGNvbnN0IHJPdXQgPSBtYXRSYWRpdXMgLSA2O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNNYWpvciA/ICdyZ2JhKDI1NSwgMjE1LCAwLCAwLjcyKScgOiAncmdiYSgyNDQsIDE5NiwgNDgsIDAuMjgpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpc01ham9yID8gMiA6IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKE1hdGguY29zKHJhZCkgKiBySW4sIE1hdGguc2luKHJhZCkgKiBySW4pO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhyYWQpICogck91dCwgTWF0aC5zaW4ocmFkKSAqIHJPdXQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIDIuIExheWVyZWQgUGFwZXItQ3V0IE1lZGFsbGlvblxuICAgIC8vIEJvdHRvbSB2ZXJtaWxpb24gcGFwZXIgc2hhZG93L2JhY2tpbmcgbGF5ZXIgKG9mZnNldCBzbGlnaHRseSBmb3IgcGFwZXItY3V0IGRlcHRoKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoOCwgMTAsIDI0LCAwLjY1KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGxldmVsLmFjY2VudENvbG9yO1xuICAgIHRoaXMudHJhY2VQb2x5Z29uKGN0eCwgbGV2ZWwucG9seWdvbiwgbGV2ZWwuY3V0b3V0cywgcG9seVJhZGl1cyAqIDEuMDM1KTtcbiAgICBjdHguZmlsbCgnZXZlbm9kZCcpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBNYWluIHdhcm0gY3JlYW0gcGFyY2htZW50IHBhcGVyIG1lZGFsbGlvblxuICAgIGNvbnN0IHBhcGVyR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgtcG9seVJhZGl1cywgLXBvbHlSYWRpdXMsIHBvbHlSYWRpdXMsIHBvbHlSYWRpdXMpO1xuICAgIHBhcGVyR3JhZC5hZGRDb2xvclN0b3AoMCwgJyNGRkY5RUUnKTtcbiAgICBwYXBlckdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgbGV2ZWwucGFwZXJDb2xvcik7XG4gICAgcGFwZXJHcmFkLmFkZENvbG9yU3RvcCgxLCAnI0VBREJDMicpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBwYXBlckdyYWQ7XG4gICAgdGhpcy50cmFjZVBvbHlnb24oY3R4LCBsZXZlbC5wb2x5Z29uLCBsZXZlbC5jdXRvdXRzLCBwb2x5UmFkaXVzKTtcbiAgICBjdHguZmlsbCgnZXZlbm9kZCcpO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBpbm5lciB2ZXJtaWxpb24gZmlsaWdyZWUgc3Ryb2tlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNEOTM4MUUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgdGhpcy50cmFjZVBvbHlnb24oY3R4LCBsZXZlbC5wb2x5Z29uLCBsZXZlbC5jdXRvdXRzLCBwb2x5UmFkaXVzICogMC45NCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQ3Jpc3AgZ29sZC1mb2lsIG91dGVyIHJpbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlLmNlbGVicmF0aW9uR2xvdyA+IDAgPyAnI0ZGRDcwMCcgOiAnI0Q5QTcyNic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICB0aGlzLnRyYWNlUG9seWdvbihjdHgsIGxldmVsLnBvbHlnb24sIGxldmVsLmN1dG91dHMsIHBvbHlSYWRpdXMpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDMuIExpdmUgRm9sZCBQcmV2aWV3IEFuaW1hdGlvbiAod2hlbiBhY3RpdmUpXG4gICAgY29uc3QgYWN0aXZlUmFkID0gKHN0YXRlLmF4aXNBbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgIGlmIChzdGF0ZS5mb2xkUHJldmlld1Byb2dyZXNzID4gMC4wMSkge1xuICAgICAgY29uc3QgZm9sZENvcyA9IE1hdGguY29zKHN0YXRlLmZvbGRQcmV2aWV3UHJvZ3Jlc3MgKiBNYXRoLlBJKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgucm90YXRlKGFjdGl2ZVJhZCk7XG4gICAgICAvLyBDbGlwIHRvIG9uZSBoYWxmLXBsYW5lICh5ID49IDApIGFuZCBmb2xkIGl0IGFjcm9zcyB5ID0gMCBvbnRvIHRoZSBvdGhlciBoYWxmXG4gICAgICBjdHguc2NhbGUoMSwgZm9sZENvcyk7XG4gICAgICBjdHgucm90YXRlKC1hY3RpdmVSYWQpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC40NTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y0QzQzMCc7XG4gICAgICB0aGlzLnRyYWNlUG9seWdvbihjdHgsIGxldmVsLnBvbHlnb24sIGxldmVsLmN1dG91dHMsIHBvbHlSYWRpdXMpO1xuICAgICAgY3R4LmZpbGwoJ2V2ZW5vZGQnKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZENzAwJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBMaXZlIFhPUiBNaXNtYXRjaCBDcmltc29uIFNoaW1tZXIgKHdoZW4gYXhpcyBpcyBOT1Qgb24gYSB0cnVlIGxpbmUgb2Ygc3ltbWV0cnkpXG4gICAgY29uc3QgbWF0Y2hlZEFuZ2xlID0gbWF0Y2hWYWxpZEF4aXMoc3RhdGUuYXhpc0FuZ2xlRGVnLCBsZXZlbC52YWxpZEFuZ2xlcywgNC4wKTtcbiAgICBjb25zdCBpc0N1cnJlbnRseVZhbGlkID0gbWF0Y2hlZEFuZ2xlICE9PSBudWxsO1xuXG4gICAgaWYgKCFpc0N1cnJlbnRseVZhbGlkICYmIHN0YXRlLmZvdW5kQXhlcy5sZW5ndGggPCBsZXZlbC52YWxpZEFuZ2xlcy5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGJhc2VQdWxzZSA9IDAuMjQgKyAwLjE0ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHN0YXRlLnRpbWUgKiA2LjUpKTtcbiAgICAgIGNvbnN0IGZsYXNoQm9vc3QgPSBzdGF0ZS5taXNtYXRjaEZsYXNoICogMC4zNTtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMC43MiwgYmFzZVB1bHNlICsgZmxhc2hCb29zdCk7XG4gICAgICBjb25zdCBtYXNrQ2FudmFzID0gdGhpcy5tYXNrSGVscGVyLnJlbmRlck1pc21hdGNoQ2FudmFzKGxldmVsLCBzdGF0ZS5heGlzQW5nbGVEZWcsIGFscGhhKTtcbiAgICAgIGNvbnN0IGRyYXdEaW0gPSAocG9seVJhZGl1cyAvIDAuOTIpICogMjtcbiAgICAgIGN0eC5kcmF3SW1hZ2UobWFza0NhbnZhcywgLWRyYXdEaW0gKiAwLjUsIC1kcmF3RGltICogMC41LCBkcmF3RGltLCBkcmF3RGltKTtcbiAgICB9IGVsc2UgaWYgKGlzQ3VycmVudGx5VmFsaWQgJiYgc3RhdGUuZm91bmRBeGVzLmxlbmd0aCA8IGxldmVsLnZhbGlkQW5nbGVzLmxlbmd0aCkge1xuICAgICAgLy8gU3VidGxlIGdvbGRlbiByZXNvbmFuY2UgZ2xvdyB3aGVuIGFsaWduZWQgb24gYSB2YWxpZCBheGlzIVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjE1LCAwLCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICcjRkZENzAwJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgICB0aGlzLnRyYWNlUG9seWdvbihjdHgsIGxldmVsLnBvbHlnb24sIHVuZGVmaW5lZCwgcG9seVJhZGl1cyk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDUuIEFscmVhZHktRm91bmQgR29sZC1Gb2lsIFN5bW1ldHJ5IENyZWFzZXNcbiAgICBmb3IgKGNvbnN0IGZvdW5kRGVnIG9mIHN0YXRlLmZvdW5kQXhlcykge1xuICAgICAgY29uc3QgZnIgPSAoZm91bmREZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IGxlbiA9IHBvbHlSYWRpdXMgKiAxLjA4O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZENzAwJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjU1LCAyMTUsIDAsIDAuNzUpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1NYXRoLmNvcyhmcikgKiBsZW4sIC1NYXRoLnNpbihmcikgKiBsZW4pO1xuICAgICAgY3R4LmxpbmVUbyhNYXRoLmNvcyhmcikgKiBsZW4sIE1hdGguc2luKGZyKSAqIGxlbik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFRpbnkgZ29sZCBkaWFtb25kIHBpbnMgYXQgZW5kc1xuICAgICAgZm9yIChjb25zdCBzaWduIG9mIFstMSwgMV0pIHtcbiAgICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhmcikgKiBsZW4gKiBzaWduO1xuICAgICAgICBjb25zdCBweSA9IE1hdGguc2luKGZyKSAqIGxlbiAqIHNpZ247XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRjNCMCc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNi4gQWN0aXZlIERyYWdnYWJsZSBNaXJyb3IgQXhpcyAoaWYgbW9yZSBheGVzIHJlbWFpbiB0byBiZSBmb3VuZClcbiAgICBpZiAoc3RhdGUuZm91bmRBeGVzLmxlbmd0aCA8IGxldmVsLnZhbGlkQW5nbGVzLmxlbmd0aCkge1xuICAgICAgY29uc3QgYXhpc0xlbiA9IG1hdFJhZGl1cyAqIDAuOTg7XG4gICAgICBjb25zdCBkeCA9IE1hdGguY29zKGFjdGl2ZVJhZCkgKiBheGlzTGVuO1xuICAgICAgY29uc3QgZHkgPSBNYXRoLnNpbihhY3RpdmVSYWQpICogYXhpc0xlbjtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIC8vIERhc2hlZCBnb2xkZW4gcmVmbGVjdGlvbiBndWlkZSBsaW5lXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0N1cnJlbnRseVZhbGlkID8gJyNGRkU4N0MnIDogJyNGNEM0MzAnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzQ3VycmVudGx5VmFsaWQgPyA0IDogMztcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGlzQ3VycmVudGx5VmFsaWQgPyAnI0ZGRDcwMCcgOiAncmdiYSgyNDQsIDE5NiwgNDgsIDAuNjUpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gaXNDdXJyZW50bHlWYWxpZCA/IDE2IDogODtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChpc0N1cnJlbnRseVZhbGlkID8gW10gOiBbMTAsIDZdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLWR4LCAtZHkpO1xuICAgICAgY3R4LmxpbmVUbyhkeCwgZHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgLy8gT3JuYXRlIGRyYWdnYWJsZSBnb2xkIGhhbmRsZXMgYXQgYm90aCBlbmRzXG4gICAgICBmb3IgKGNvbnN0IHNpZ24gb2YgWy0xLCAxXSkge1xuICAgICAgICBjb25zdCBoeCA9IGR4ICogc2lnbjtcbiAgICAgICAgY29uc3QgaHkgPSBkeSAqIHNpZ247XG4gICAgICAgIGNvbnN0IGhhbmRsZVIgPSBzdGF0ZS5pc0RyYWdnaW5nQXhpcyA/IDE2IDogMTQ7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGlzQ3VycmVudGx5VmFsaWQgPyAnI0ZGRDcwMCcgOiAnI0Q5MzgxRSc7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZGM0IwJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGh4LCBoeSwgaGFuZGxlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgLy8gSW5uZXIgZ29sZCBkb3RcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGOUU2JztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGh4LCBoeSwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFuZ2xlIHJlYWRvdXQgcGlsbCBvZmZzZXQgcGVycGVuZGljdWxhcmx5IGZyb20gdGhlIGF4aXMgbGluZSBzbyBpdCBuZXZlciBvdmVybGFwcyB0aGUgbGluZVxuICAgICAgY29uc3Qgcm91bmRlZERlZyA9IE1hdGgucm91bmQoc3RhdGUuYXhpc0FuZ2xlRGVnKTtcbiAgICAgIGNvbnN0IGFsb25nID0gbWF0UmFkaXVzICogMC43MjtcbiAgICAgIGNvbnN0IHBlcnAgPSAtMjg7XG4gICAgICBjb25zdCBseCA9IE1hdGguY29zKGFjdGl2ZVJhZCkgKiBhbG9uZyAtIE1hdGguc2luKGFjdGl2ZVJhZCkgKiBwZXJwO1xuICAgICAgY29uc3QgbHkgPSBNYXRoLnNpbihhY3RpdmVSYWQpICogYWxvbmcgKyBNYXRoLmNvcyhhY3RpdmVSYWQpICogcGVycDtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICd0cmFuc3BhcmVudCc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTksIDI0LCA1NCwgMC45NCknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNDdXJyZW50bHlWYWxpZCA/ICcjRkZENzAwJyA6ICdyZ2JhKDI0NCwgMTk2LCA0OCwgMC42NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgbHggLSAyNCwgbHkgLSAxMiwgNDgsIDI0LCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0N1cnJlbnRseVZhbGlkID8gJyNGRkU4N0MnIDogJyNGN0VGRTInO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChgJHtyb3VuZGVkRGVnfVx1MDBCMGAsIGx4LCBseSArIDEpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBQcm9ncmVzcyBiYWRnZSBvbiB0b3AgcmltIG9mIGNyYWZ0IG1hdCB3aGVuIG11bHRpcGxlIGF4ZXMgZXhpc3RcbiAgICBpZiAobGV2ZWwudmFsaWRBbmdsZXMubGVuZ3RoID4gMSkge1xuICAgICAgY29uc3QgYmFkZ2VZID0gLW1hdFJhZGl1cyAtIDI7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE5LCAyNCwgNTQsIDAuOTIpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRjRDNDMwJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC03MiwgYmFkZ2VZIC0gMTQsIDE0NCwgMjgsIDE0KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkQ3MDAnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChgTWlycm9yczogJHtzdGF0ZS5mb3VuZEF4ZXMubGVuZ3RofSAvICR7bGV2ZWwudmFsaWRBbmdsZXMubGVuZ3RofWAsIDAsIGJhZGdlWSArIDEpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZFB1enpsZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBsZXZlbDogR3JpZExldmVsQ29uZmlnLFxuICAgIG1ldHJpY3M6IEJvYXJkTWV0cmljcyxcbiAgICBzdGF0ZTogUmVuZGVyQ29udGV4dFN0YXRlLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IGdyaWRMZWZ0LCBncmlkVG9wLCBncmlkU2l6ZVB4LCBjZWxsUHggfSA9IG1ldHJpY3M7XG4gICAgY29uc3QgbiA9IGxldmVsLmdyaWRTaXplO1xuICAgIGNvbnN0IHBhZCA9IDE0O1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIDEuIE9ybmF0ZSBGcmFtZSBCYWNraW5nXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMCwgMCwgMCwgMC41OCknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMjQ7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSA4O1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzE4MjE0NSc7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBncmlkTGVmdCAtIHBhZCwgZ3JpZFRvcCAtIHBhZCwgZ3JpZFNpemVQeCArIHBhZCAqIDIsIGdyaWRTaXplUHggKyBwYWQgKiAyLCAxNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAndHJhbnNwYXJlbnQnO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3RhdGUuY2VsZWJyYXRpb25HbG93ID4gMCA/ICcjRkZENzAwJyA6ICdyZ2JhKDI0NCwgMTk2LCA0OCwgMC43MiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBncmlkTGVmdCAtIHBhZCwgZ3JpZFRvcCAtIHBhZCwgZ3JpZFNpemVQeCArIHBhZCAqIDIsIGdyaWRTaXplUHggKyBwYWQgKiAyLCAxNik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gMi4gRHJhdyBHcmlkIENlbGxzXG4gICAgY29uc3Qgc2hpbW1lclB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4oc3RhdGUudGltZSAqIDYuNSk7XG4gICAgY29uc3QgZXZhbFJlcyA9IHN0YXRlLmdyaWRFdmFsO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBuOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbjsgYysrKSB7XG4gICAgICAgIGNvbnN0IHggPSBncmlkTGVmdCArIGMgKiBjZWxsUHg7XG4gICAgICAgIGNvbnN0IHkgPSBncmlkVG9wICsgciAqIGNlbGxQeDtcbiAgICAgICAgY29uc3QgaW5zZXQgPSBNYXRoLm1heCgyLCBjZWxsUHggKiAwLjA1KTtcbiAgICAgICAgY29uc3QgdyA9IGNlbGxQeCAtIGluc2V0ICogMjtcbiAgICAgICAgY29uc3QgaCA9IGNlbGxQeCAtIGluc2V0ICogMjtcblxuICAgICAgICBjb25zdCBsb2NrZWQgPSBpc0NlbGxMb2NrZWQociwgYywgbiwgbGV2ZWwubWlycm9yVHlwZSk7XG4gICAgICAgIGNvbnN0IHBhaW50ZWQgPSBzdGF0ZS5ncmlkW3JdPy5bY10gPT09IDE7XG4gICAgICAgIGNvbnN0IGlzTWlzbWF0Y2ggPSBldmFsUmVzID8gZXZhbFJlcy5taXNtYXRjaGVkW3JdW2NdIDogZmFsc2U7XG4gICAgICAgIGNvbnN0IGlzSG92ZXIgPSBzdGF0ZS5ob3ZlckNlbGwgJiYgc3RhdGUuaG92ZXJDZWxsWzBdID09PSByICYmIHN0YXRlLmhvdmVyQ2VsbFsxXSA9PT0gYztcbiAgICAgICAgY29uc3QgaXNIaW50ID0gc3RhdGUuaGludFRpbWVyID4gMCAmJiBzdGF0ZS5oaW50Q2VsbCAmJiBzdGF0ZS5oaW50Q2VsbFswXSA9PT0gciAmJiBzdGF0ZS5oaW50Q2VsbFsxXSA9PT0gYztcblxuICAgICAgICAvLyBCYXNlIHBhcmNobWVudCB0aWxlXG4gICAgICAgIGlmIChwYWludGVkKSB7XG4gICAgICAgICAgY29uc3QgdGlsZUdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoeCwgeSwgeCArIGNlbGxQeCwgeSArIGNlbGxQeCk7XG4gICAgICAgICAgdGlsZUdyYWQuYWRkQ29sb3JTdG9wKDAsICcjRTY0ODMzJyk7XG4gICAgICAgICAgdGlsZUdyYWQuYWRkQ29sb3JTdG9wKDEsICcjQjgyNTE0Jyk7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHRpbGVHcmFkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBsb2NrZWQgPyAnI0VGRTREMCcgOiAnI0Y3RUZFMic7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggKyBpbnNldCwgeSArIGluc2V0LCB3LCBoLCBNYXRoLm1heCg0LCBjZWxsUHggKiAwLjEyKSk7XG4gICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgLy8gU3VidGxlIHBhcGVyLWN1dCBiZXZlbCBib3JkZXJcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcGFpbnRlZCA/ICdyZ2JhKDI1NSwgMjE1LCAwLCAwLjUpJyA6ICdyZ2JhKDMwLCAzOSwgNzMsIDAuMTgpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIERlY29yYXRpdmUgZ29sZC1mb2lsIGRpYW1vbmQgbW90aWYgb24gcGFpbnRlZCB0aWxlcyAod2hlbiBtYXRjaGVkIG9yIGxvY2tlZClcbiAgICAgICAgaWYgKHBhaW50ZWQgJiYgIWlzTWlzbWF0Y2gpIHtcbiAgICAgICAgICBjb25zdCBteCA9IHggKyBjZWxsUHggKiAwLjU7XG4gICAgICAgICAgY29uc3QgbXkgPSB5ICsgY2VsbFB4ICogMC41O1xuICAgICAgICAgIGNvbnN0IGRyID0gY2VsbFB4ICogMC4yO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMjI0LCAxMjAsIDAuNzIpJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKG14LCBteSAtIGRyKTtcbiAgICAgICAgICBjdHgubGluZVRvKG14ICsgZHIsIG15KTtcbiAgICAgICAgICBjdHgubGluZVRvKG14LCBteSArIGRyKTtcbiAgICAgICAgICBjdHgubGluZVRvKG14IC0gZHIsIG15KTtcbiAgICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gR29sZCBjb3JuZXIgc3R1ZCBvbiBsb2NrZWQgcGF0dGVybiBjZWxscyBzbyBwbGF5ZXIga25vd3Mgd2hpY2ggc2lkZSBpcyBmaXhlZFxuICAgICAgICBpZiAobG9ja2VkKSB7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhaW50ZWQgPyAncmdiYSgyNTUsIDIyNCwgMTIwLCAwLjg1KScgOiAncmdiYSgxODAsIDE0NSwgNzAsIDAuNDIpJztcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyh4ICsgaW5zZXQgKyA1LCB5ICsgaW5zZXQgKyA1LCAyLjMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVkIGFzeW1tZXRyaWNhbCBzaGltbWVyIGhpZ2hsaWdodFxuICAgICAgICBpZiAoaXNNaXNtYXRjaCkge1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDQyLCA1NiwgJHsoMC4xOCArIDAuMjQgKiBzaGltbWVyUHVsc2UpLnRvRml4ZWQoMyl9KWA7XG4gICAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4ICsgaW5zZXQsIHkgKyBpbnNldCwgdywgaCwgTWF0aC5tYXgoNCwgY2VsbFB4ICogMC4xMikpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgNzYsIDg4LCAkeygwLjcyICsgMC4yOCAqIHNoaW1tZXJQdWxzZSkudG9GaXhlZCgzKX0pYDtcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNF0pO1xuICAgICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgeCArIGluc2V0ICsgMSwgeSArIGluc2V0ICsgMSwgdyAtIDIsIGggLSAyLCBNYXRoLm1heCg0LCBjZWxsUHggKiAwLjEyKSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgICAgICAvLyBJZiBwYWludGVkIGluIGVycm9yLCBzaG93IGEgY3Jpc3AgbGlnaHQgWCBzbyBwbGF5ZXJzIGtub3cgdG8gY2xpY2svZXJhc2UgaXRcbiAgICAgICAgICBpZiAocGFpbnRlZCkge1xuICAgICAgICAgICAgY29uc3QgbXggPSB4ICsgY2VsbFB4ICogMC41O1xuICAgICAgICAgICAgY29uc3QgbXkgPSB5ICsgY2VsbFB4ICogMC41O1xuICAgICAgICAgICAgY29uc3QgeHIgPSBjZWxsUHggKiAwLjE3O1xuICAgICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjU1LCAyMzUsIDIzMCwgJHsoMC43ICsgMC4zICogc2hpbW1lclB1bHNlKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNjtcbiAgICAgICAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIGN0eC5tb3ZlVG8obXggLSB4ciwgbXkgLSB4cik7XG4gICAgICAgICAgICBjdHgubGluZVRvKG14ICsgeHIsIG15ICsgeHIpO1xuICAgICAgICAgICAgY3R4Lm1vdmVUbyhteCArIHhyLCBteSAtIHhyKTtcbiAgICAgICAgICAgIGN0eC5saW5lVG8obXggLSB4ciwgbXkgKyB4cik7XG4gICAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBIaW50IHB1bHNlIGhpZ2hsaWdodFxuICAgICAgICBpZiAoaXNIaW50KSB7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI0ZGRDcwMCc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAnI0ZGRDcwMCc7XG4gICAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICAgICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHggKyBpbnNldCwgeSArIGluc2V0LCB3LCBoLCBNYXRoLm1heCg0LCBjZWxsUHggKiAwLjEyKSk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoaXNIb3ZlciAmJiAhbG9ja2VkKSB7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ0LCAxOTYsIDQ4LCAwLjg1KSc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4ICsgaW5zZXQsIHkgKyBpbnNldCwgdywgaCwgTWF0aC5tYXgoNCwgY2VsbFB4ICogMC4xMikpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIExpdmUgRm9sZCBQcmV2aWV3IFN3ZWVwICh3aGVuIEZvbGQgUHJldmlldyBidXR0b24gaXMgcHJlc3NlZClcbiAgICBpZiAoc3RhdGUuZm9sZFByZXZpZXdQcm9ncmVzcyA+IDAuMDEpIHtcbiAgICAgIGNvbnN0IGZvbGRDb3MgPSBNYXRoLmNvcyhzdGF0ZS5mb2xkUHJldmlld1Byb2dyZXNzICogTWF0aC5QSSk7XG4gICAgICBjb25zdCBjeCA9IGdyaWRMZWZ0ICsgZ3JpZFNpemVQeCAqIDAuNTtcbiAgICAgIGNvbnN0IGN5ID0gZ3JpZFRvcCArIGdyaWRTaXplUHggKiAwLjU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgaWYgKGxldmVsLm1pcnJvclR5cGUgPT09ICd2ZXJ0aWNhbCcgfHwgbGV2ZWwubWlycm9yVHlwZSA9PT0gJ2JvdGgnKSB7XG4gICAgICAgIGN0eC5zY2FsZShmb2xkQ29zLCAxKTtcbiAgICAgIH0gZWxzZSBpZiAobGV2ZWwubWlycm9yVHlwZSA9PT0gJ2hvcml6b250YWwnKSB7XG4gICAgICAgIGN0eC5zY2FsZSgxLCBmb2xkQ29zKTtcbiAgICAgIH0gZWxzZSBpZiAobGV2ZWwubWlycm9yVHlwZSA9PT0gJ2RpYWdfbWFpbicpIHtcbiAgICAgICAgY3R4LnJvdGF0ZShNYXRoLlBJIC8gNCk7XG4gICAgICAgIGN0eC5zY2FsZSgxLCBmb2xkQ29zKTtcbiAgICAgICAgY3R4LnJvdGF0ZSgtTWF0aC5QSSAvIDQpO1xuICAgICAgfVxuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4yODtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRDcwMCc7XG4gICAgICBjdHguZmlsbFJlY3QoLWdyaWRTaXplUHggKiAwLjUsIC1ncmlkU2l6ZVB4ICogMC41LCBncmlkU2l6ZVB4LCBncmlkU2l6ZVB4KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNC4gR2xlYW1pbmcgR29sZC1Gb2lsIE1pcnJvciBBeGlzIExpbmUocylcbiAgICB0aGlzLmRyYXdHcmlkTWlycm9yQXhpcyhjdHgsIGxldmVsLCBtZXRyaWNzLCBzdGF0ZS50aW1lKTtcblxuICAgIC8vIDUuIFJlbWFpbmluZyBBc3ltbWV0cmljIENlbGwgQ291bnRlciBQaWxsIHBvc2l0aW9uZWQgY2xlYW5seSBhYm92ZSB0b3AgbWlycm9yIGJlYWRcbiAgICBjb25zdCBtaXNtYXRjaENvdW50ID0gZXZhbFJlcyA/IGV2YWxSZXMubWlzbWF0Y2hDb3VudCA6IDA7XG4gICAgY29uc3QgcGlsbFRleHQgPSBtaXNtYXRjaENvdW50ID09PSAwID8gJ1BlcmZlY3QgQmFsYW5jZSEnIDogYCR7bWlzbWF0Y2hDb3VudH0gdG8gTWlycm9yYDtcbiAgICBjb25zdCBwaWxsVyA9IDEzNjtcbiAgICBjb25zdCBwaWxsWCA9IGdyaWRMZWZ0ICsgZ3JpZFNpemVQeCAqIDAuNSAtIHBpbGxXICogMC41O1xuICAgIGNvbnN0IHBpbGxZID0gZ3JpZFRvcCAtIHBhZCAtIDI0O1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxOSwgMjQsIDU0LCAwLjk0KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbWlzbWF0Y2hDb3VudCA9PT0gMCA/ICcjRkZENzAwJyA6ICcjRkY1QjREJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgcGlsbFgsIHBpbGxZLCBwaWxsVywgMjQsIDEyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBtaXNtYXRjaENvdW50ID09PSAwID8gJyNGRkU4N0MnIDogJyNGRkQyQ0MnO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFNwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQocGlsbFRleHQsIGdyaWRMZWZ0ICsgZ3JpZFNpemVQeCAqIDAuNSwgcGlsbFkgKyAxMyk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZE1pcnJvckF4aXMoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgbGV2ZWw6IEdyaWRMZXZlbENvbmZpZyxcbiAgICBtZXRyaWNzOiBCb2FyZE1ldHJpY3MsXG4gICAgdGltZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IGdyaWRMZWZ0LCBncmlkVG9wLCBncmlkU2l6ZVB4IH0gPSBtZXRyaWNzO1xuICAgIGNvbnN0IGV4dCA9IDEwO1xuICAgIGNvbnN0IGdsb3cgPSAxMCArIDUgKiBNYXRoLnNpbih0aW1lICogNCk7XG5cbiAgICBjb25zdCBkcmF3R29sZExpbmUgPSAoeDE6IG51bWJlciwgeTE6IG51bWJlciwgeDI6IG51bWJlciwgeTI6IG51bWJlcikgPT4ge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZENzAwJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMjU1LCAyMTUsIDAsIDAuOSknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSBnbG93O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4MSwgeTEpO1xuICAgICAgY3R4LmxpbmVUbyh4MiwgeTIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBXaGl0ZS1nb2xkIGNvcmUgc2hlZW5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZGOUQ2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgxLCB5MSk7XG4gICAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIE9ybmF0ZSBlbmQgYmVhZHNcbiAgICAgIGZvciAoY29uc3QgW2J4LCBieV0gb2YgW1t4MSwgeTFdLCBbeDIsIHkyXV0pIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZENzAwJztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxMzE4MzYnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoYngsIGJ5LCA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9O1xuXG4gICAgY29uc3QgbWlkWCA9IGdyaWRMZWZ0ICsgZ3JpZFNpemVQeCAqIDAuNTtcbiAgICBjb25zdCBtaWRZID0gZ3JpZFRvcCArIGdyaWRTaXplUHggKiAwLjU7XG5cbiAgICBpZiAobGV2ZWwubWlycm9yVHlwZSA9PT0gJ3ZlcnRpY2FsJyB8fCBsZXZlbC5taXJyb3JUeXBlID09PSAnYm90aCcpIHtcbiAgICAgIGRyYXdHb2xkTGluZShtaWRYLCBncmlkVG9wIC0gZXh0LCBtaWRYLCBncmlkVG9wICsgZ3JpZFNpemVQeCArIGV4dCk7XG4gICAgfVxuICAgIGlmIChsZXZlbC5taXJyb3JUeXBlID09PSAnaG9yaXpvbnRhbCcgfHwgbGV2ZWwubWlycm9yVHlwZSA9PT0gJ2JvdGgnKSB7XG4gICAgICBkcmF3R29sZExpbmUoZ3JpZExlZnQgLSBleHQsIG1pZFksIGdyaWRMZWZ0ICsgZ3JpZFNpemVQeCArIGV4dCwgbWlkWSk7XG4gICAgfVxuICAgIGlmIChsZXZlbC5taXJyb3JUeXBlID09PSAnZGlhZ19tYWluJykge1xuICAgICAgZHJhd0dvbGRMaW5lKGdyaWRMZWZ0IC0gZXh0ICogMC43LCBncmlkVG9wIC0gZXh0ICogMC43LCBncmlkTGVmdCArIGdyaWRTaXplUHggKyBleHQgKiAwLjcsIGdyaWRUb3AgKyBncmlkU2l6ZVB4ICsgZXh0ICogMC43KTtcbiAgICB9XG4gICAgaWYgKGxldmVsLm1pcnJvclR5cGUgPT09ICdkaWFnX2FudGknKSB7XG4gICAgICBkcmF3R29sZExpbmUoZ3JpZExlZnQgKyBncmlkU2l6ZVB4ICsgZXh0ICogMC43LCBncmlkVG9wIC0gZXh0ICogMC43LCBncmlkTGVmdCAtIGV4dCAqIDAuNywgZ3JpZFRvcCArIGdyaWRTaXplUHggKyBleHQgKiAwLjcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcGFydGljbGVzOiBQYXJ0aWNsZVtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHBhcnRpY2xlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHAuYWxwaGEpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90YXRpb24pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG5cbiAgICAgIGlmIChwLmtpbmQgPT09ICdzcGFya2xlJykge1xuICAgICAgICAvLyA0LXBvaW50IGdvbGRlbiBzdGFyXG4gICAgICAgIGNvbnN0IHMgPSBwLnNpemU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygwLCAtcyk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHMgKiAwLjE4LCAtcyAqIDAuMTgsIHMsIDApO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhzICogMC4xOCwgcyAqIDAuMTgsIDAsIHMpO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygtcyAqIDAuMTgsIHMgKiAwLjE4LCAtcywgMCk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC1zICogMC4xOCwgLXMgKiAwLjE4LCAwLCAtcyk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAnY29uZmV0dGknKSB7XG4gICAgICAgIGN0eC5maWxsUmVjdCgtcC5zaXplICogMC42LCAtcC5zaXplICogMC4zNSwgcC5zaXplICogMS4yLCBwLnNpemUgKiAwLjcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIHAuc2l6ZSAqIDAuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcm91bmRSZWN0KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHgubGluZVRvKHggKyB3IC0gciwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcik7XG4gICAgY3R4LmxpbmVUbyh4ICsgdywgeSArIGggLSByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgdywgeSArIGgsIHggKyB3IC0gciwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHIsIHkgKyBoKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5ICsgaCwgeCwgeSArIGggLSByKTtcbiAgICBjdHgubGluZVRvKHgsIHkgKyByKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgciwgeSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEZlc3RpdmFsQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IEJvYXJkTWV0cmljcywgRmVzdGl2YWxSZW5kZXJlciB9IGZyb20gJy4vcmVuZGVyZXInO1xuaW1wb3J0IHtcbiAgR3JpZEV2YWxSZXN1bHQsXG4gIGF4aXNBbmdsZURpZmYsXG4gIGV2YWx1YXRlR3JpZCxcbiAgaXNDZWxsTG9ja2VkLFxuICBtYXRjaFZhbGlkQXhpcyxcbiAgbm9ybWFsaXplQXhpc0FuZ2xlLFxuICBzbmFwQXhpc0FuZ2xlLFxufSBmcm9tICcuL3N5bW1ldHJ5JztcbmltcG9ydCB7XG4gIEZsb2F0aW5nTGFudGVybixcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsQ29uZmlnLFxuICBMb2FkZWRBc3NldHMsXG4gIFBhcnRpY2xlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgQkVTVF9TQ09SRV9LRVkgPSAncGFwZXJfbWlycm9yX21hZ2ljX2Jlc3Rfc2NvcmUnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZEVsZW1lbnRzIHtcbiAgaHVkQmFyOiBIVE1MRWxlbWVudDtcbiAgYm90dG9tQmFyOiBIVE1MRWxlbWVudDtcbiAgaHVkTGV2ZWw6IEhUTUxFbGVtZW50O1xuICBodWRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIGZ1c2VUaW1lVGV4dDogSFRNTEVsZW1lbnQ7XG4gIGZ1c2VGaWxsOiBIVE1MRWxlbWVudDtcbiAgdG9vbEljb246IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIGxldmVsVGl0bGVUZXh0OiBIVE1MRWxlbWVudDtcbiAgb2JqZWN0aXZlSGludFRleHQ6IEhUTUxFbGVtZW50O1xuICBidG5BY3Rpb246IEhUTUxCdXR0b25FbGVtZW50O1xuICBidG5Gb2xkOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgYnRuUmVzZXQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgZmVlZGJhY2tUb2FzdDogSFRNTEVsZW1lbnQ7XG4gIHRpdGxlU2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgdGl0bGVCZXN0U2NvcmU6IEhUTUxFbGVtZW50O1xuICBsZXZlbENsZWFyU2NyZWVuOiBIVE1MRWxlbWVudDtcbiAgY2xlYXJUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIGNsZWFyU3VidGl0bGU6IEhUTUxFbGVtZW50O1xuICBjbGVhckJhc2U6IEhUTUxFbGVtZW50O1xuICBjbGVhclRpbWU6IEhUTUxFbGVtZW50O1xuICBjbGVhckxhbnRlcm5zOiBIVE1MRWxlbWVudDtcbiAgYnRuTmV4dExldmVsOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgZ2FtZW92ZXJTY3JlZW46IEhUTUxFbGVtZW50O1xuICBvdmVyTGV2ZWw6IEhUTUxFbGVtZW50O1xuICBvdmVyU2NvcmU6IEhUTUxFbGVtZW50O1xuICBvdmVyQmVzdDogSFRNTEVsZW1lbnQ7XG4gIHZpY3RvcnlTY3JlZW46IEhUTUxFbGVtZW50O1xuICB2aWN0b3J5U2NvcmU6IEhUTUxFbGVtZW50O1xuICB2aWN0b3J5QmVzdDogSFRNTEVsZW1lbnQ7XG59XG5cbmV4cG9ydCBjbGFzcyBQYXBlck1pcnJvckdhbWUge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYXNzZXRzOiBMb2FkZWRBc3NldHM7XG4gIHByaXZhdGUgYXVkaW86IEZlc3RpdmFsQXVkaW87XG4gIHByaXZhdGUgcmVuZGVyZXI6IEZlc3RpdmFsUmVuZGVyZXI7XG4gIHByaXZhdGUgaHVkOiBIdWRFbGVtZW50cztcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBtZXRyaWNzOiBCb2FyZE1ldHJpY3M7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuXG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgZnVzZVJlbWFpbmluZyA9IDYwO1xuICBwcml2YXRlIGZ1c2VNYXggPSA2MDtcbiAgcHJpdmF0ZSBsYXN0RnVzZVRpY2tTZWMgPSAtMTtcblxuICAvLyBBeGlzIG1vZGUgc3RhdGVcbiAgcHJpdmF0ZSBheGlzQW5nbGVEZWcgPSAyNTtcbiAgcHJpdmF0ZSBmb3VuZEF4ZXM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgaXNEcmFnZ2luZ0F4aXMgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtaXNtYXRjaEZsYXNoID0gMDtcblxuICAvLyBHcmlkIG1vZGUgc3RhdGVcbiAgcHJpdmF0ZSBncmlkOiBudW1iZXJbXVtdID0gW107XG4gIHByaXZhdGUgZ3JpZEV2YWw6IEdyaWRFdmFsUmVzdWx0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNQYWludGluZ0dyaWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYWludFZhbHVlID0gMTtcbiAgcHJpdmF0ZSBob3ZlckNlbGw6IFtudW1iZXIsIG51bWJlcl0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaW50Q2VsbDogW251bWJlciwgbnVtYmVyXSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhpbnRUaW1lciA9IDA7XG5cbiAgLy8gQW5pbWF0aW9ucyAmIFZGWFxuICBwcml2YXRlIGZvbGRQcmV2aWV3QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZm9sZFByZXZpZXdQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgY2VsZWJyYXRpb25HbG93ID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBsYW50ZXJuczogRmxvYXRpbmdMYW50ZXJuW10gPSBbXTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsZXZlbENsZWFyRGVsYXkgPSAwO1xuICBwcml2YXRlIHBlbmRpbmdDbGVhclN0YXRzOiB7IGJhc2U6IG51bWJlcjsgdGltZUJvbnVzOiBudW1iZXI7IGxhbnRlcm5Cb251czogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHBvaW50ZXJQb3MgPSB7IHg6IDAsIHk6IDAgfTtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LFxuICAgIGFzc2V0czogTG9hZGVkQXNzZXRzLFxuICAgIGF1ZGlvOiBGZXN0aXZhbEF1ZGlvLFxuICAgIGh1ZDogSHVkRWxlbWVudHMsXG4gICkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmFzc2V0cyA9IGFzc2V0cztcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5odWQgPSBodWQ7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBGZXN0aXZhbFJlbmRlcmVyKCk7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHRoaXMubWV0cmljcyA9IHRoaXMucmVuZGVyZXIuY29tcHV0ZUJvYXJkTWV0cmljcyh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCwgTEVWRUxTWzBdKTtcbiAgICB0aGlzLmluaXRBbWJpZW50TGFudGVybnMoKTtcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLmh5ZHJhdGVCZXN0U2NvcmUoKTtcbiAgICB0aGlzLnN5bmNIdWRWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlQmVzdFNjb3JlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KEJFU1RfU0NPUkVfS0VZLCAwKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoc2F2ZWQpICYmIHNhdmVkID4gMCkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGguZmxvb3Ioc2F2ZWQpO1xuICAgICAgICB0aGlzLmh1ZC50aXRsZUJlc3RTY29yZS50ZXh0Q29udGVudCA9IGBCZXN0IEZlc3RpdmFsIFNjb3JlOiAke3RoaXMuYmVzdFNjb3JlfWA7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHBlcnNpc3RCZXN0U2NvcmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdGhpcy5odWQudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSBgQmVzdCBGZXN0aXZhbCBTY29yZTogJHt0aGlzLmJlc3RTY29yZX1gO1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgc2F2ZVN0YXRlKEJFU1RfU0NPUkVfS0VZLCB0aGlzLmJlc3RTY29yZSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDMyMCwgd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICAgIHRoaXMubWV0cmljcyA9IHRoaXMucmVuZGVyZXIuY29tcHV0ZUJvYXJkTWV0cmljcyh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCwgdGhpcy5jdXJyZW50TGV2ZWwpO1xuICB9XG5cbiAgcHVibGljIGdldCBjdXJyZW50TGV2ZWwoKTogTGV2ZWxDb25maWcge1xuICAgIHJldHVybiBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XSA/PyBMRVZFTFNbMF07XG4gIH1cblxuICBwcml2YXRlIGluaXRBbWJpZW50TGFudGVybnMoKTogdm9pZCB7XG4gICAgdGhpcy5sYW50ZXJucyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzsgaSsrKSB7XG4gICAgICB0aGlzLmxhbnRlcm5zLnB1c2goe1xuICAgICAgICB4OiAoKGkgKyAwLjUpIC8gNykgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHZ5OiAtKDEyICsgTWF0aC5yYW5kb20oKSAqIDE0KSxcbiAgICAgICAgc3dheUFtcDogMTAgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHN3YXlTcGVlZDogMC42ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgc3dheVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNjYWxlOiAwLjQyICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHZhcmlhbnQ6IGkgJSAyID09PSAwID8gJ3Zlcm1pbGlvbicgOiAnZ29sZCcsXG4gICAgICAgIGFscGhhOiAwLjQ4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIGlzQ2VsZWJyYXRpb246IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxvYWRMZXZlbCgwKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5mdXNlTWF4ID0gbHZsLmZ1c2VTZWNvbmRzO1xuICAgIHRoaXMuZnVzZVJlbWFpbmluZyA9IGx2bC5mdXNlU2Vjb25kcztcbiAgICB0aGlzLmxhc3RGdXNlVGlja1NlYyA9IC0xO1xuICAgIHRoaXMuZm9sZFByZXZpZXdBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmZvbGRQcmV2aWV3UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuY2VsZWJyYXRpb25HbG93ID0gMDtcbiAgICB0aGlzLm1pc21hdGNoRmxhc2ggPSAwO1xuICAgIHRoaXMubGV2ZWxDbGVhckRlbGF5ID0gMDtcbiAgICB0aGlzLnBlbmRpbmdDbGVhclN0YXRzID0gbnVsbDtcbiAgICB0aGlzLmhpbnRDZWxsID0gbnVsbDtcbiAgICB0aGlzLmhpbnRUaW1lciA9IDA7XG5cbiAgICBpZiAobHZsLm1vZGUgPT09ICdheGlzJykge1xuICAgICAgdGhpcy5heGlzQW5nbGVEZWcgPSBub3JtYWxpemVBeGlzQW5nbGUobHZsLnN0YXJ0QW5nbGUpO1xuICAgICAgdGhpcy5mb3VuZEF4ZXMgPSBbXTtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0F4aXMgPSBmYWxzZTtcbiAgICAgIHRoaXMuZ3JpZCA9IFtdO1xuICAgICAgdGhpcy5ncmlkRXZhbCA9IG51bGw7XG4gICAgICB0aGlzLmh1ZC50b29sSWNvbi5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvYnJhc3Nfc2Npc3NvcnMucG5nJztcbiAgICAgIHRoaXMuaHVkLmJ0bkFjdGlvbi50ZXh0Q29udGVudCA9ICdDdXQgJiBDaGVjayc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZm91bmRBeGVzID0gW107XG4gICAgICB0aGlzLmlzUGFpbnRpbmdHcmlkID0gZmFsc2U7XG4gICAgICB0aGlzLmdyaWQgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBsdmwuZ3JpZFNpemUgfSwgKF8sIHIpID0+XG4gICAgICAgIEFycmF5LmZyb20oeyBsZW5ndGg6IGx2bC5ncmlkU2l6ZSB9LCAoXywgYykgPT5cbiAgICAgICAgICBpc0NlbGxMb2NrZWQociwgYywgbHZsLmdyaWRTaXplLCBsdmwubWlycm9yVHlwZSkgPyBsdmwudGFyZ2V0R3JpZFtyXVtjXSA6IDAsXG4gICAgICAgICksXG4gICAgICApO1xuICAgICAgaWYgKGx2bC5pbml0aWFsRXJyb3JzKSB7XG4gICAgICAgIGZvciAoY29uc3QgW2VyLCBlY10gb2YgbHZsLmluaXRpYWxFcnJvcnMpIHtcbiAgICAgICAgICBpZiAoIWlzQ2VsbExvY2tlZChlciwgZWMsIGx2bC5ncmlkU2l6ZSwgbHZsLm1pcnJvclR5cGUpKSB7XG4gICAgICAgICAgICB0aGlzLmdyaWRbZXJdW2VjXSA9IDEgLSBsdmwudGFyZ2V0R3JpZFtlcl1bZWNdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5ncmlkRXZhbCA9IGV2YWx1YXRlR3JpZChsdmwsIHRoaXMuZ3JpZCk7XG4gICAgICB0aGlzLmh1ZC50b29sSWNvbi5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvaW5rX2JydXNoLnBuZyc7XG4gICAgICB0aGlzLmh1ZC5idG5BY3Rpb24udGV4dENvbnRlbnQgPSAnSGludCc7XG4gICAgfVxuXG4gICAgdGhpcy5odWQubGV2ZWxUaXRsZVRleHQudGV4dENvbnRlbnQgPSBgJHtsdmwuaWR9LiAke2x2bC5uYW1lfWA7XG4gICAgdGhpcy5odWQub2JqZWN0aXZlSGludFRleHQudGV4dENvbnRlbnQgPSBsdmwuc3VidGl0bGU7XG4gICAgdGhpcy5tZXRyaWNzID0gdGhpcy5yZW5kZXJlci5jb21wdXRlQm9hcmRNZXRyaWNzKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0LCBsdmwpO1xuICAgIHRoaXMuc3luY0h1ZFZpc2liaWxpdHkoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZENvdW50ZXJzKCk7XG4gIH1cblxuICBwdWJsaWMgcmV0cnlMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICB9XG5cbiAgcHVibGljIG5leHRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMucGVyc2lzdEJlc3RTY29yZSgpO1xuICAgICAgdGhpcy5odWQudmljdG9yeVNjb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuICAgICAgdGhpcy5odWQudmljdG9yeUJlc3QudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5zY29yZSl9YDtcbiAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkxhbnRlcm5zKDEwKTtcbiAgICAgIHRoaXMuc3luY0h1ZFZpc2liaWxpdHkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckZvbGRQcmV2aWV3KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuZm9sZFByZXZpZXdBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuZm9sZFByZXZpZXdQcm9ncmVzcyA9IDA7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclByaW1hcnlBY3Rpb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubGV2ZWxDbGVhckRlbGF5ID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmIChsdmwubW9kZSA9PT0gJ2F4aXMnKSB7XG4gICAgICB0aGlzLmF0dGVtcHRMb2NrQXhpcygpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dHcmlkSGludCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dyaWRIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmIChsdmwubW9kZSAhPT0gJ2dyaWQnIHx8ICF0aGlzLmdyaWRFdmFsKSByZXR1cm47XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBsdmwuZ3JpZFNpemU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBsdmwuZ3JpZFNpemU7IGMrKykge1xuICAgICAgICBpZiAodGhpcy5ncmlkRXZhbC5taXNtYXRjaGVkW3JdW2NdKSB7XG4gICAgICAgICAgdGhpcy5oaW50Q2VsbCA9IFtyLCBjXTtcbiAgICAgICAgICB0aGlzLmhpbnRUaW1lciA9IDIuNDtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIGNvbnN0IHNob3VsZFBhaW50ID0gbHZsLnRhcmdldEdyaWRbcl1bY10gPT09IDE7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgICAgICBzaG91bGRQYWludCA/ICdQYWludCB0aGUgaGlnaGxpZ2h0ZWQgZ29sZGVuIGNlbGwhJyA6ICdFcmFzZSB0aGUgaGlnaGxpZ2h0ZWQgZXh0cmEgaW5rIGNlbGwhJyxcbiAgICAgICAgICAgICdpbmZvJyxcbiAgICAgICAgICApO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXR0ZW1wdExvY2tBeGlzKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmIChsdmwubW9kZSAhPT0gJ2F4aXMnKSByZXR1cm47XG5cbiAgICBjb25zdCBtYXRjaGVkID0gbWF0Y2hWYWxpZEF4aXModGhpcy5heGlzQW5nbGVEZWcsIGx2bC52YWxpZEFuZ2xlcywgNS41KTtcbiAgICBpZiAobWF0Y2hlZCA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5taXNtYXRjaEZsYXNoID0gMS4wO1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWlzbWF0Y2goKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdOb3Qgc3ltbWV0cmljISBXYXRjaCB0aGUgcmVkIHNoaW1tZXJpbmcgZWRnZXMuJywgJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgYWxyZWFkeUZvdW5kID0gdGhpcy5mb3VuZEF4ZXMuc29tZSgoYSkgPT4gYXhpc0FuZ2xlRGlmZihhLCBtYXRjaGVkKSA8IDIpO1xuICAgIGlmIChhbHJlYWR5Rm91bmQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnQWxyZWFkeSBmb3VuZCB0aGF0IGxpbmUhIFJvdGF0ZSB0byBmaW5kIGFub3RoZXIuJywgJ2luZm8nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmZvdW5kQXhlcy5wdXNoKG1hdGNoZWQpO1xuICAgIHRoaXMuYXhpc0FuZ2xlRGVnID0gbWF0Y2hlZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTbmlwKCk7XG4gICAgdGhpcy5zcGF3bkdvbGRlblNwYXJrbGVzKHRoaXMubWV0cmljcy5jeCwgdGhpcy5tZXRyaWNzLmN5LCAyNik7XG5cbiAgICBpZiAodGhpcy5mb3VuZEF4ZXMubGVuZ3RoID49IGx2bC52YWxpZEFuZ2xlcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuY29tcGxldGVDdXJyZW50TGV2ZWwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWF0Y2goZmFsc2UpO1xuICAgICAgY29uc3QgcmVtYWluaW5nID0gbHZsLnZhbGlkQW5nbGVzLmxlbmd0aCAtIHRoaXMuZm91bmRBeGVzLmxlbmd0aDtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgTWlycm9yIGxpbmUgbG9ja2VkISAke3JlbWFpbmluZ30gbW9yZSAke3JlbWFpbmluZyA9PT0gMSA/ICdheGlzJyA6ICdheGVzJ30gdG8gZmluZC5gLFxuICAgICAgICAnc3VjY2VzcycsXG4gICAgICApO1xuICAgICAgLy8gTnVkZ2UgYWN0aXZlIGhhbmRsZSBzbGlnaHRseSBzbyBwbGF5ZXIgc2VlcyB0aGV5IGNhbiByb3RhdGUgZm9yIHRoZSBuZXh0IGF4aXNcbiAgICAgIHRoaXMuYXhpc0FuZ2xlRGVnID0gbm9ybWFsaXplQXhpc0FuZ2xlKG1hdGNoZWQgKyAzMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUN1cnJlbnRMZXZlbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZXZlbENsZWFyRGVsYXkgPiAwKSByZXR1cm47XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWw7XG4gICAgY29uc3QgYmFzZSA9IDMwMDtcbiAgICBjb25zdCB0aW1lQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuZnVzZVJlbWFpbmluZyAqIDEwKTtcbiAgICBjb25zdCBsYW50ZXJuQ291bnQgPSA1ICsgKHRoaXMubGV2ZWxJbmRleCAlIDMpO1xuICAgIGNvbnN0IGxhbnRlcm5Cb251cyA9IGxhbnRlcm5Db3VudCAqIDQwO1xuXG4gICAgdGhpcy5zY29yZSArPSBiYXNlICsgdGltZUJvbnVzICsgbGFudGVybkJvbnVzO1xuICAgIHRoaXMucGVyc2lzdEJlc3RTY29yZSgpO1xuICAgIHRoaXMuY2VsZWJyYXRpb25HbG93ID0gMS4wO1xuICAgIHRoaXMucGVuZGluZ0NsZWFyU3RhdHMgPSB7IGJhc2UsIHRpbWVCb251cywgbGFudGVybkJvbnVzIH07XG4gICAgdGhpcy5sZXZlbENsZWFyRGVsYXkgPSAxLjQ1O1xuXG4gICAgdGhpcy5hdWRpby5wbGF5TWF0Y2godHJ1ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5TGFudGVybkxhdW5jaCgpO1xuICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya2xlcyh0aGlzLm1ldHJpY3MuY3gsIHRoaXMubWV0cmljcy5jeSwgNDgpO1xuICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkxhbnRlcm5zKGxhbnRlcm5Db3VudCk7XG4gICAgdGhpcy5zaG93VG9hc3QoYFBlcmZlY3QgU3ltbWV0cnkhICske2Jhc2UgKyB0aW1lQm9udXMgKyBsYW50ZXJuQm9udXN9YCwgJ3N1Y2Nlc3MnKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZENvdW50ZXJzKCk7XG4gIH1cblxuICBwdWJsaWMgc29sdmVDdXJyZW50TGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICBpZiAobHZsLm1vZGUgPT09ICdheGlzJykge1xuICAgICAgdGhpcy5mb3VuZEF4ZXMgPSBbLi4ubHZsLnZhbGlkQW5nbGVzXTtcbiAgICAgIHRoaXMuYXhpc0FuZ2xlRGVnID0gbHZsLnZhbGlkQW5nbGVzWzBdO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmdyaWQgPSBsdmwudGFyZ2V0R3JpZC5tYXAoKHJvdykgPT4gWy4uLnJvd10pO1xuICAgICAgdGhpcy5ncmlkRXZhbCA9IGV2YWx1YXRlR3JpZChsdmwsIHRoaXMuZ3JpZCk7XG4gICAgfVxuICAgIHRoaXMuY29tcGxldGVDdXJyZW50TGV2ZWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Hb2xkZW5TcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsnI0ZGRDcwMCcsICcjRkZGM0IwJywgJyNGNEM0MzAnLCAnI0ZGOUY0MyddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDYwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuNztcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzAsXG4gICAgICAgIHk6IHkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzNSxcbiAgICAgICAgc2l6ZTogNSArIE1hdGgucmFuZG9tKCkgKiA4LFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIGtpbmQ6IGkgJSAzID09PSAwID8gJ2NvbmZldHRpJyA6ICdzcGFya2xlJyxcbiAgICAgICAgcm90YXRpb246IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdlJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DZWxlYnJhdGlvbkxhbnRlcm5zKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjcsIDU2MCk7XG4gICAgICBjb25zdCBseCA9IHRoaXMubWV0cmljcy5jeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNwcmVhZDtcbiAgICAgIGNvbnN0IGx5ID0gdGhpcy5oZWlnaHQgKiAwLjcyICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMubGFudGVybnMucHVzaCh7XG4gICAgICAgIHg6IGx4LFxuICAgICAgICB5OiBseSxcbiAgICAgICAgdnk6IC0oNTUgKyBNYXRoLnJhbmRvbSgpICogNDUpLFxuICAgICAgICBzd2F5QW1wOiAxNCArIE1hdGgucmFuZG9tKCkgKiAxOCxcbiAgICAgICAgc3dheVNwZWVkOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMC44LFxuICAgICAgICBzd2F5UGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc2NhbGU6IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgdmFyaWFudDogaSAlIDIgPT09IDAgPyAndmVybWlsaW9uJyA6ICdnb2xkJyxcbiAgICAgICAgYWxwaGE6IDAuOTYsXG4gICAgICAgIGlzQ2VsZWJyYXRpb246IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGtpbmQ6ICdpbmZvJyB8ICdlcnJvcicgfCAnc3VjY2VzcycpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IHRoaXMuaHVkLmZlZWRiYWNrVG9hc3Q7XG4gICAgZWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIGVsLmNsYXNzTmFtZSA9IGBzaG93ICR7a2luZCA9PT0gJ2luZm8nID8gJycgOiBraW5kfWAudHJpbSgpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDIuMjtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZFZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBzaG93SHVkID0gaXNQbGF5aW5nIHx8IHRoaXMuc2NyZWVuID09PSAnbGV2ZWxfY2xlYXInO1xuICAgIHRoaXMuaHVkLmh1ZEJhci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc2hvd0h1ZCk7XG4gICAgdGhpcy5odWQuYm90dG9tQmFyLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBpc1BsYXlpbmcpO1xuXG4gICAgdGhpcy5odWQudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZC5sZXZlbENsZWFyU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCB0aGlzLnNjcmVlbiA9PT0gJ2xldmVsX2NsZWFyJyk7XG4gICAgdGhpcy5odWQuZ2FtZW92ZXJTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLmh1ZC52aWN0b3J5U2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkQ291bnRlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5odWQuaHVkTGV2ZWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLmxldmVsSW5kZXggKyAxfSAvICR7TEVWRUxTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuXG4gICAgY29uc3Qgc2VjID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMuZnVzZVJlbWFpbmluZykpO1xuICAgIHRoaXMuaHVkLmZ1c2VUaW1lVGV4dC50ZXh0Q29udGVudCA9IGAke3NlY31zYDtcbiAgICB0aGlzLmh1ZC5mdXNlVGltZVRleHQuY2xhc3NMaXN0LnRvZ2dsZSgndXJnZW50Jywgc2VjIDw9IDEwKTtcblxuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHRoaXMuZnVzZVJlbWFpbmluZyAvIHRoaXMuZnVzZU1heCkgKiAxMDApKTtcbiAgICB0aGlzLmh1ZC5mdXNlRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdC50b0ZpeGVkKDEpfSVgO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBUb2FzdCB0aW1lb3V0XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5odWQuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGludCB0aW1lclxuICAgIGlmICh0aGlzLmhpbnRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaGludFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5oaW50VGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIE1pc21hdGNoIGZsYXNoIGRlY2F5XG4gICAgaWYgKHRoaXMubWlzbWF0Y2hGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMubWlzbWF0Y2hGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMubWlzbWF0Y2hGbGFzaCAtIGNsYW1wZWREdCAqIDIuMik7XG4gICAgfVxuXG4gICAgLy8gRm9sZCBwcmV2aWV3IGFuaW1hdGlvblxuICAgIGlmICh0aGlzLmZvbGRQcmV2aWV3QWN0aXZlKSB7XG4gICAgICB0aGlzLmZvbGRQcmV2aWV3UHJvZ3Jlc3MgKz0gY2xhbXBlZER0ICogMS4xNTtcbiAgICAgIGlmICh0aGlzLmZvbGRQcmV2aWV3UHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLmZvbGRQcmV2aWV3UHJvZ3Jlc3MgPSAwO1xuICAgICAgICB0aGlzLmZvbGRQcmV2aWV3QWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRnVzZSB0aW1lciBkdXJpbmcgYWN0aXZlIHBsYXkgKHBhdXNlZCBvbmNlIG1lZGFsbGlvbiBpcyBjb21wbGV0ZWQpXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5sZXZlbENsZWFyRGVsYXkgPD0gMCkge1xuICAgICAgdGhpcy5mdXNlUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5mdXNlUmVtYWluaW5nIC0gY2xhbXBlZER0KTtcbiAgICAgIHRoaXMudXBkYXRlSHVkQ291bnRlcnMoKTtcblxuICAgICAgY29uc3Qgc2VjID0gTWF0aC5jZWlsKHRoaXMuZnVzZVJlbWFpbmluZyk7XG4gICAgICBpZiAoc2VjIDw9IDggJiYgc2VjID4gMCAmJiBzZWMgIT09IHRoaXMubGFzdEZ1c2VUaWNrU2VjKSB7XG4gICAgICAgIHRoaXMubGFzdEZ1c2VUaWNrU2VjID0gc2VjO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlGdXNlVGljaygpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5mdXNlUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlGdXNlT3V0KCk7XG4gICAgICAgIHRoaXMuaHVkLm92ZXJMZXZlbC50ZXh0Q29udGVudCA9IGAke3RoaXMubGV2ZWxJbmRleCArIDF9IC8gJHtMRVZFTFMubGVuZ3RofWA7XG4gICAgICAgIHRoaXMuaHVkLm92ZXJTY29yZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc2NvcmV9YDtcbiAgICAgICAgdGhpcy5odWQub3ZlckJlc3QudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCh0aGlzLmJlc3RTY29yZSwgdGhpcy5zY29yZSl9YDtcbiAgICAgICAgdGhpcy5zeW5jSHVkVmlzaWJpbGl0eSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERlbGF5ZWQgdHJhbnNpdGlvbiB0byBMZXZlbCBDbGVhciBtb2RhbCBzbyBwbGF5ZXIgZW5qb3lzIHRoZSBsYW50ZXJuIGxpZnRcbiAgICBpZiAodGhpcy5sZXZlbENsZWFyRGVsYXkgPiAwKSB7XG4gICAgICB0aGlzLmxldmVsQ2xlYXJEZWxheSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5sZXZlbENsZWFyRGVsYXkgPD0gMCAmJiB0aGlzLnBlbmRpbmdDbGVhclN0YXRzKSB7XG4gICAgICAgIGNvbnN0IHN0YXRzID0gdGhpcy5wZW5kaW5nQ2xlYXJTdGF0cztcbiAgICAgICAgdGhpcy5wZW5kaW5nQ2xlYXJTdGF0cyA9IG51bGw7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2xldmVsX2NsZWFyJztcbiAgICAgICAgdGhpcy5odWQuY2xlYXJUaXRsZS5pbm5lckhUTUwgPSBgJHt0aGlzLmN1cnJlbnRMZXZlbC5uYW1lfSA8c3Bhbj5Db21wbGV0ZSE8L3NwYW4+YDtcbiAgICAgICAgdGhpcy5odWQuY2xlYXJTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgICAgdGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGhcbiAgICAgICAgICAgID8gJ0dsb3dpbmcgbGFudGVybnMgbGlmdCBpbnRvIHRoZSBpbmRpZ28gbmlnaHQgc2t5ISdcbiAgICAgICAgICAgIDogJ0FsbCA4IGZlc3RpdmFsIG1lZGFsbGlvbnMgYXJlIGNvbXBsZXRlISc7XG4gICAgICAgIHRoaXMuaHVkLmNsZWFyQmFzZS50ZXh0Q29udGVudCA9IGArJHtzdGF0cy5iYXNlfWA7XG4gICAgICAgIHRoaXMuaHVkLmNsZWFyVGltZS50ZXh0Q29udGVudCA9IGArJHtzdGF0cy50aW1lQm9udXN9YDtcbiAgICAgICAgdGhpcy5odWQuY2xlYXJMYW50ZXJucy50ZXh0Q29udGVudCA9IGArJHtzdGF0cy5sYW50ZXJuQm9udXN9YDtcbiAgICAgICAgdGhpcy5odWQuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID1cbiAgICAgICAgICB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aCA/ICdOZXh0IE1lZGFsbGlvbicgOiAnU2VlIEZlc3RpdmFsIEZpbmFsZSc7XG4gICAgICAgIHRoaXMuc3luY0h1ZFZpc2liaWxpdHkoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgbGFudGVybnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5sYW50ZXJucy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbCA9IHRoaXMubGFudGVybnNbaV07XG4gICAgICBsLnkgKz0gbC52eSAqIGNsYW1wZWREdDtcbiAgICAgIGlmIChsLnkgPCAtMTIwKSB7XG4gICAgICAgIGlmIChsLmlzQ2VsZWJyYXRpb24pIHtcbiAgICAgICAgICB0aGlzLmxhbnRlcm5zLnNwbGljZShpLCAxKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBsLnkgPSB0aGlzLmhlaWdodCArIDkwO1xuICAgICAgICAgIGwueCA9IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGNsYW1wZWREdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgIHAudnkgKz0gOTUgKiBjbGFtcGVkRHQ7XG4gICAgICBwLnZ4ICo9IDAuOTg7XG4gICAgICBwLnJvdGF0aW9uICs9IHAudlJvdCAqIGNsYW1wZWREdDtcbiAgICAgIHAuYWxwaGEgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRyYXcoKTogdm9pZCB7XG4gICAgdGhpcy5tZXRyaWNzID0gdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5jdHgsIHRoaXMuYXNzZXRzLCB7XG4gICAgICB3aWR0aDogdGhpcy53aWR0aCxcbiAgICAgIGhlaWdodDogdGhpcy5oZWlnaHQsXG4gICAgICB0aW1lOiB0aGlzLnRpbWUsXG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbGV2ZWw6IHRoaXMuY3VycmVudExldmVsLFxuICAgICAgYXhpc0FuZ2xlRGVnOiB0aGlzLmF4aXNBbmdsZURlZyxcbiAgICAgIGZvdW5kQXhlczogdGhpcy5mb3VuZEF4ZXMsXG4gICAgICBpc0RyYWdnaW5nQXhpczogdGhpcy5pc0RyYWdnaW5nQXhpcyxcbiAgICAgIG1pc21hdGNoRmxhc2g6IHRoaXMubWlzbWF0Y2hGbGFzaCxcbiAgICAgIGdyaWQ6IHRoaXMuZ3JpZCxcbiAgICAgIGdyaWRFdmFsOiB0aGlzLmdyaWRFdmFsLFxuICAgICAgaG92ZXJDZWxsOiB0aGlzLmhvdmVyQ2VsbCxcbiAgICAgIGhpbnRDZWxsOiB0aGlzLmhpbnRDZWxsLFxuICAgICAgaGludFRpbWVyOiB0aGlzLmhpbnRUaW1lcixcbiAgICAgIGZvbGRQcmV2aWV3UHJvZ3Jlc3M6IHRoaXMuZm9sZFByZXZpZXdQcm9ncmVzcyxcbiAgICAgIGNlbGVicmF0aW9uR2xvdzogdGhpcy5jZWxlYnJhdGlvbkdsb3csXG4gICAgICBwYXJ0aWNsZXM6IHRoaXMucGFydGljbGVzLFxuICAgICAgbGFudGVybnM6IHRoaXMubGFudGVybnMsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldENhbnZhc1BvaW50KGV2OiBQb2ludGVyRXZlbnQpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogZXYuY2xpZW50WCAtIHJlY3QubGVmdCxcbiAgICAgIHk6IGV2LmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRHcmlkQ2VsbEF0KHg6IG51bWJlciwgeTogbnVtYmVyKTogW251bWJlciwgbnVtYmVyXSB8IG51bGwge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmIChsdmwubW9kZSAhPT0gJ2dyaWQnKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCB7IGdyaWRMZWZ0LCBncmlkVG9wLCBjZWxsUHggfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCBjID0gTWF0aC5mbG9vcigoeCAtIGdyaWRMZWZ0KSAvIGNlbGxQeCk7XG4gICAgY29uc3QgciA9IE1hdGguZmxvb3IoKHkgLSBncmlkVG9wKSAvIGNlbGxQeCk7XG4gICAgaWYgKHIgPj0gMCAmJiByIDwgbHZsLmdyaWRTaXplICYmIGMgPj0gMCAmJiBjIDwgbHZsLmdyaWRTaXplKSB7XG4gICAgICByZXR1cm4gW3IsIGNdO1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQXhpc0Zyb21Qb2ludGVyKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSB4IC0gdGhpcy5tZXRyaWNzLmN4O1xuICAgIGNvbnN0IGR5ID0geSAtIHRoaXMubWV0cmljcy5jeTtcbiAgICBpZiAoTWF0aC5oeXBvdChkeCwgZHkpIDwgMTIpIHJldHVybjtcbiAgICBjb25zdCBkZWcgPSAoTWF0aC5hdGFuMihkeSwgZHgpICogMTgwKSAvIE1hdGguUEk7XG4gICAgdGhpcy5heGlzQW5nbGVEZWcgPSBzbmFwQXhpc0FuZ2xlKGRlZywgNC41KTtcbiAgfVxuXG4gIHByaXZhdGUgcGFpbnRDZWxsKHI6IG51bWJlciwgYzogbnVtYmVyLCB2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmIChsdmwubW9kZSAhPT0gJ2dyaWQnKSByZXR1cm47XG4gICAgaWYgKGlzQ2VsbExvY2tlZChyLCBjLCBsdmwuZ3JpZFNpemUsIGx2bC5taXJyb3JUeXBlKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmdyaWRbcl1bY10gPT09IHZhbCkgcmV0dXJuO1xuXG4gICAgdGhpcy5ncmlkW3JdW2NdID0gdmFsO1xuICAgIHRoaXMuYXVkaW8ucGxheUJydXNoKHZhbCA9PT0gMSk7XG4gICAgdGhpcy5ncmlkRXZhbCA9IGV2YWx1YXRlR3JpZChsdmwsIHRoaXMuZ3JpZCk7XG5cbiAgICBjb25zdCBjeCA9IHRoaXMubWV0cmljcy5ncmlkTGVmdCArIChjICsgMC41KSAqIHRoaXMubWV0cmljcy5jZWxsUHg7XG4gICAgY29uc3QgY3kgPSB0aGlzLm1ldHJpY3MuZ3JpZFRvcCArIChyICsgMC41KSAqIHRoaXMubWV0cmljcy5jZWxsUHg7XG4gICAgaWYgKCF0aGlzLmdyaWRFdmFsLm1pc21hdGNoZWRbcl1bY10pIHtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya2xlcyhjeCwgY3ksIDYpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmdyaWRFdmFsLnNvbHZlZCkge1xuICAgICAgdGhpcy5pc1BhaW50aW5nR3JpZCA9IGZhbHNlO1xuICAgICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRMZXZlbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChldikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5sZXZlbENsZWFyRGVsYXkgPiAwKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRDYW52YXNQb2ludChldik7XG4gICAgICB0aGlzLnBvaW50ZXJQb3MgPSBwdDtcbiAgICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuXG4gICAgICBpZiAobHZsLm1vZGUgPT09ICdheGlzJykge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChwdC54IC0gdGhpcy5tZXRyaWNzLmN4LCBwdC55IC0gdGhpcy5tZXRyaWNzLmN5KTtcbiAgICAgICAgaWYgKGRpc3QgPD0gdGhpcy5tZXRyaWNzLnJhZGl1cyAqIDEuMjUpIHtcbiAgICAgICAgICB0aGlzLmlzRHJhZ2dpbmdBeGlzID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShldi5wb2ludGVySWQpO1xuICAgICAgICAgIHRoaXMudXBkYXRlQXhpc0Zyb21Qb2ludGVyKHB0LngsIHB0LnkpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5nZXRHcmlkQ2VsbEF0KHB0LngsIHB0LnkpO1xuICAgICAgICBpZiAoY2VsbCkge1xuICAgICAgICAgIGNvbnN0IFtyLCBjXSA9IGNlbGw7XG4gICAgICAgICAgaWYgKCFpc0NlbGxMb2NrZWQociwgYywgbHZsLmdyaWRTaXplLCBsdmwubWlycm9yVHlwZSkpIHtcbiAgICAgICAgICAgIHRoaXMuaXNQYWludGluZ0dyaWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5wYWludFZhbHVlID0gdGhpcy5ncmlkW3JdW2NdID09PSAxID8gMCA6IDE7XG4gICAgICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShldi5wb2ludGVySWQpO1xuICAgICAgICAgICAgdGhpcy5wYWludENlbGwociwgYywgdGhpcy5wYWludFZhbHVlKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zaG93VG9hc3QoJ0dvbGQtc3R1ZGRlZCB0aWxlcyBhcmUgdGhlIGZpeGVkIHBhdHRlcm4uIFBhaW50IHRoZSBtaXJyb3Igc2lkZSEnLCAnaW5mbycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZXYpID0+IHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRDYW52YXNQb2ludChldik7XG4gICAgICB0aGlzLnBvaW50ZXJQb3MgPSBwdDtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubGV2ZWxDbGVhckRlbGF5ID4gMCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICAgIGlmIChsdmwubW9kZSA9PT0gJ2F4aXMnKSB7XG4gICAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdBeGlzKSB7XG4gICAgICAgICAgdGhpcy51cGRhdGVBeGlzRnJvbVBvaW50ZXIocHQueCwgcHQueSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdldEdyaWRDZWxsQXQocHQueCwgcHQueSk7XG4gICAgICAgIHRoaXMuaG92ZXJDZWxsID0gY2VsbDtcbiAgICAgICAgaWYgKHRoaXMuaXNQYWludGluZ0dyaWQgJiYgY2VsbCkge1xuICAgICAgICAgIHRoaXMucGFpbnRDZWxsKGNlbGxbMF0sIGNlbGxbMV0sIHRoaXMucGFpbnRWYWx1ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGVuZFBvaW50ZXIgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nQXhpcykge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdBeGlzID0gZmFsc2U7XG4gICAgICAgIC8vIEF1dG8tbG9jayB3aGVuIHJlbGVhc2VkIHJpZ2h0IG9uIGFuIHVuZGlzY292ZXJlZCB2YWxpZCBzeW1tZXRyeSBsaW5lIVxuICAgICAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICAgICAgaWYgKGx2bC5tb2RlID09PSAnYXhpcycpIHtcbiAgICAgICAgICBjb25zdCBtYXRjaGVkID0gbWF0Y2hWYWxpZEF4aXModGhpcy5heGlzQW5nbGVEZWcsIGx2bC52YWxpZEFuZ2xlcywgNC41KTtcbiAgICAgICAgICBpZiAobWF0Y2hlZCAhPT0gbnVsbCAmJiAhdGhpcy5mb3VuZEF4ZXMuc29tZSgoYSkgPT4gYXhpc0FuZ2xlRGlmZihhLCBtYXRjaGVkKSA8IDIpKSB7XG4gICAgICAgICAgICB0aGlzLmF0dGVtcHRMb2NrQXhpcygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5pc1BhaW50aW5nR3JpZCA9IGZhbHNlO1xuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRQb2ludGVyKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kUG9pbnRlcik7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYua2V5ID09PSAnbScgfHwgZXYua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5odWQuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnbGV2ZWxfY2xlYXInICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMubmV4dExldmVsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnJldHJ5TGV2ZWwoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxldmVsQ2xlYXJEZWxheSA+IDApIHJldHVybjtcblxuICAgICAgaWYgKHRoaXMuY3VycmVudExldmVsLm1vZGUgPT09ICdheGlzJykge1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBldi5rZXkgPT09ICdhJyB8fCBldi5rZXkgPT09ICdBJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5heGlzQW5nbGVEZWcgPSBub3JtYWxpemVBeGlzQW5nbGUodGhpcy5heGlzQW5nbGVEZWcgLSA1KTtcbiAgICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBldi5rZXkgPT09ICdkJyB8fCBldi5rZXkgPT09ICdEJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5heGlzQW5nbGVEZWcgPSBub3JtYWxpemVBeGlzQW5nbGUodGhpcy5heGlzQW5nbGVEZWcgKyA1KTtcbiAgICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdExvY2tBeGlzKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGV2LmtleSA9PT0gJ2YnIHx8IGV2LmtleSA9PT0gJ0YnKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckZvbGRQcmV2aWV3KCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ3InIHx8IGV2LmtleSA9PT0gJ1InKSB7XG4gICAgICAgIHRoaXMucmV0cnlMZXZlbCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbDtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxDb3VudDogTEVWRUxTLmxlbmd0aCxcbiAgICAgIGxldmVsTmFtZTogbHZsLm5hbWUsXG4gICAgICBtb2RlOiBsdmwubW9kZSxcbiAgICAgIGZ1c2VSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy5mdXNlUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICBmdXNlTWF4OiB0aGlzLmZ1c2VNYXgsXG4gICAgICBtaXNtYXRjaGVkQ291bnQ6IHRoaXMuZ3JpZEV2YWwgPyB0aGlzLmdyaWRFdmFsLm1pc21hdGNoQ291bnQgOiAwLFxuICAgICAgZm91bmRBeGVzQ291bnQ6IHRoaXMuZm91bmRBeGVzLmxlbmd0aCxcbiAgICAgIHJlcXVpcmVkQXhlc0NvdW50OiBsdmwubW9kZSA9PT0gJ2F4aXMnID8gbHZsLnZhbGlkQW5nbGVzLmxlbmd0aCA6IDAsXG4gICAgICBjdXJyZW50QW5nbGVEZWc6IE1hdGgucm91bmQodGhpcy5heGlzQW5nbGVEZWcpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wb2ludGVyUG9zLngpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucG9pbnRlclBvcy55KSxcbiAgICAgICAgbW9kZTogbHZsLm1vZGUsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcFNpemUgPSAxIC8gNjA7XG4gICAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgICAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXBTaXplLCByZW1haW5pbmcpO1xuICAgICAgICAgIHNlbGYuc3RlcChkdCk7XG4gICAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgICB9XG4gICAgICAgIHNlbGYuZHJhdygpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgICAgc2VsZi5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgc2VsZi5kcmF3KCk7XG4gICAgICB9LFxuICAgICAgbG9hZExldmVsKGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5sb2FkTGV2ZWwoaW5kZXgpO1xuICAgICAgICBzZWxmLmRyYXcoKTtcbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnRMZXZlbCgpIHtcbiAgICAgICAgc2VsZi5zb2x2ZUN1cnJlbnRMZXZlbCgpO1xuICAgICAgICBzZWxmLmRyYXcoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEZlc3RpdmFsQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZEVsZW1lbnRzLCBQYXBlck1pcnJvckdhbWUgfSBmcm9tICcuL2dhbWUnO1xuaW1wb3J0IHsgTG9hZGVkQXNzZXRzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGxvYWRJbWFnZShzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudD4ge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICBpbWcub25sb2FkID0gKCkgPT4gcmVzb2x2ZShpbWcpO1xuICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVzb2x2ZShpbWcpO1xuICAgIGltZy5zcmMgPSBzcmM7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiBnZXRFbDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUIHtcbiAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgcmV0dXJuIGVsIGFzIFQ7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgYXVkaW8gPSBuZXcgRmVzdGl2YWxBdWRpbygpO1xuXG4gIGNvbnN0IFtiZ1NreSwgbGFudGVyblZlcm1pbGlvbiwgbGFudGVybkdvbGQsIGJyYXNzU2Npc3NvcnMsIGlua0JydXNoXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9mZXN0aXZhbF9za3kucG5nJyksXG4gICAgbG9hZEltYWdlKCdhc3NldHMvc3ByaXRlcy9sYW50ZXJuX3Zlcm1pbGlvbi5wbmcnKSxcbiAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL2xhbnRlcm5fZ29sZC5wbmcnKSxcbiAgICBsb2FkSW1hZ2UoJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX3NjaXNzb3JzLnBuZycpLFxuICAgIGxvYWRJbWFnZSgnYXNzZXRzL3Nwcml0ZXMvaW5rX2JydXNoLnBuZycpLFxuICAgIGF1ZGlvLnByZWxvYWQoKSxcbiAgICBkb2N1bWVudC5mb250cyA/IGRvY3VtZW50LmZvbnRzLnJlYWR5IDogUHJvbWlzZS5yZXNvbHZlKCksXG4gIF0pO1xuXG4gIGNvbnN0IGFzc2V0czogTG9hZGVkQXNzZXRzID0ge1xuICAgIGJnU2t5LFxuICAgIGxhbnRlcm5WZXJtaWxpb24sXG4gICAgbGFudGVybkdvbGQsXG4gICAgYnJhc3NTY2lzc29ycyxcbiAgICBpbmtCcnVzaCxcbiAgfTtcblxuICBjb25zdCBjYW52YXMgPSBnZXRFbDxIVE1MQ2FudmFzRWxlbWVudD4oJ2dhbWUtY2FudmFzJyk7XG4gIGNvbnN0IGh1ZDogSHVkRWxlbWVudHMgPSB7XG4gICAgaHVkQmFyOiBnZXRFbCgnaHVkLWJhcicpLFxuICAgIGJvdHRvbUJhcjogZ2V0RWwoJ2JvdHRvbS1iYXInKSxcbiAgICBodWRMZXZlbDogZ2V0RWwoJ2h1ZC1sZXZlbCcpLFxuICAgIGh1ZFNjb3JlOiBnZXRFbCgnaHVkLXNjb3JlJyksXG4gICAgZnVzZVRpbWVUZXh0OiBnZXRFbCgnZnVzZS10aW1lLXRleHQnKSxcbiAgICBmdXNlRmlsbDogZ2V0RWwoJ2Z1c2UtZmlsbCcpLFxuICAgIHRvb2xJY29uOiBnZXRFbDxIVE1MSW1hZ2VFbGVtZW50PigndG9vbC1pY29uJyksXG4gICAgbGV2ZWxUaXRsZVRleHQ6IGdldEVsKCdsZXZlbC10aXRsZS10ZXh0JyksXG4gICAgb2JqZWN0aXZlSGludFRleHQ6IGdldEVsKCdvYmplY3RpdmUtaGludC10ZXh0JyksXG4gICAgYnRuQWN0aW9uOiBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1hY3Rpb24nKSxcbiAgICBidG5Gb2xkOiBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1mb2xkJyksXG4gICAgYnRuUmVzZXQ6IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlc2V0JyksXG4gICAgYnRuTXV0ZTogZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpLFxuICAgIGZlZWRiYWNrVG9hc3Q6IGdldEVsKCdmZWVkYmFjay10b2FzdCcpLFxuICAgIHRpdGxlU2NyZWVuOiBnZXRFbCgndGl0bGUtc2NyZWVuJyksXG4gICAgdGl0bGVCZXN0U2NvcmU6IGdldEVsKCd0aXRsZS1iZXN0LXNjb3JlJyksXG4gICAgbGV2ZWxDbGVhclNjcmVlbjogZ2V0RWwoJ2xldmVsLWNsZWFyLXNjcmVlbicpLFxuICAgIGNsZWFyVGl0bGU6IGdldEVsKCdjbGVhci10aXRsZScpLFxuICAgIGNsZWFyU3VidGl0bGU6IGdldEVsKCdjbGVhci1zdWJ0aXRsZScpLFxuICAgIGNsZWFyQmFzZTogZ2V0RWwoJ2NsZWFyLWJhc2UnKSxcbiAgICBjbGVhclRpbWU6IGdldEVsKCdjbGVhci10aW1lJyksXG4gICAgY2xlYXJMYW50ZXJuczogZ2V0RWwoJ2NsZWFyLWxhbnRlcm5zJyksXG4gICAgYnRuTmV4dExldmVsOiBnZXRFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1uZXh0LWxldmVsJyksXG4gICAgZ2FtZW92ZXJTY3JlZW46IGdldEVsKCdnYW1lb3Zlci1zY3JlZW4nKSxcbiAgICBvdmVyTGV2ZWw6IGdldEVsKCdvdmVyLWxldmVsJyksXG4gICAgb3ZlclNjb3JlOiBnZXRFbCgnb3Zlci1zY29yZScpLFxuICAgIG92ZXJCZXN0OiBnZXRFbCgnb3Zlci1iZXN0JyksXG4gICAgdmljdG9yeVNjcmVlbjogZ2V0RWwoJ3ZpY3Rvcnktc2NyZWVuJyksXG4gICAgdmljdG9yeVNjb3JlOiBnZXRFbCgndmljdG9yeS1zY29yZScpLFxuICAgIHZpY3RvcnlCZXN0OiBnZXRFbCgndmljdG9yeS1iZXN0JyksXG4gIH07XG5cbiAgaHVkLmJ0bk11dGUudGV4dENvbnRlbnQgPSBhdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGFwZXJNaXJyb3JHYW1lKGNhbnZhcywgYXNzZXRzLCBhdWRpbywgaHVkKTtcblxuICAvLyBXaXJlIFVJIGJ1dHRvbnNcbiAgZ2V0RWwoJ2J0bi1zdGFydCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS5zdGFydE5ld0dhbWUoKSk7XG4gIGh1ZC5idG5BY3Rpb24uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnRyaWdnZXJQcmltYXJ5QWN0aW9uKCkpO1xuICBodWQuYnRuRm9sZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWUudHJpZ2dlckZvbGRQcmV2aWV3KCkpO1xuICBodWQuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnJldHJ5TGV2ZWwoKSk7XG4gIGh1ZC5idG5OZXh0TGV2ZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLm5leHRMZXZlbCgpKTtcbiAgZ2V0RWwoJ2J0bi1yZXRyeS1sZXZlbCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZS5yZXRyeUxldmVsKCkpO1xuICBnZXRFbCgnYnRuLXJlc3RhcnQtYWxsJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnN0YXJ0TmV3R2FtZSgpKTtcbiAgZ2V0RWwoJ2J0bi1wbGF5LWFnYWluJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lLnN0YXJ0TmV3R2FtZSgpKTtcblxuICBodWQuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBodWQuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgfSk7XG5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICBnYW1lLnJlc2l6ZSgpO1xuICAgIGdhbWUuZHJhdygpO1xuICB9KTtcblxuICAvLyBNYWluIGFuaW1hdGlvbiBsb29wXG4gIGxldCBsYXN0VGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBjb25zdCBsb29wID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSAobm93IC0gbGFzdFRpbWUpIC8gMTAwMDtcbiAgICBsYXN0VGltZSA9IG5vdztcbiAgICBnYW1lLnN0ZXAoZHQpO1xuICAgIGdhbWUuZHJhdygpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbiAgfTtcbiAgZ2FtZS5kcmF3KCk7XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShsb29wKTtcbn1cblxuYm9vdHN0cmFwKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxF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
