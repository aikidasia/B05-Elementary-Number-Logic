// src/main.ts
import * as THREE3 from "three";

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
function readLocalStorage(key2, defaultValue) {
  try {
    const raw = globalThis.localStorage?.getItem(key2);
    if (raw === null || raw === void 0) return defaultValue;
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}
function writeLocalStorage(key2, value) {
  try {
    if (value === void 0) {
      globalThis.localStorage?.removeItem(key2);
      return;
    }
    const serialized = JSON.stringify(value);
    if (serialized !== void 0) {
      globalThis.localStorage?.setItem(key2, serialized);
    }
  } catch {
  }
}
async function loadState(key2, defaultValue) {
  const storage = getPillowfort()?.storage;
  if (storage?.get) {
    try {
      const value = await callHostStorage(
        storage,
        () => storage.get(key2, defaultValue)
      );
      return value === null || value === void 0 ? defaultValue : value;
    } catch {
    }
  }
  return readLocalStorage(key2, defaultValue);
}
async function saveState(key2, value) {
  const storage = getPillowfort()?.storage;
  if (storage?.set) {
    try {
      return await callHostStorage(storage, () => storage.set(key2, value));
    } catch {
    }
  }
  writeLocalStorage(key2, value);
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
async function readSavedMute(key2) {
  const val = await loadState(key2, null);
  return typeof val === "boolean" ? val : null;
}
function writeSavedMute(key2, muted) {
  void saveState(key2, muted);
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
  function startBgmNow(key2, opts, gen) {
    loadingBgmKey = key2;
    void resolveBuffer(key2).then((buffer) => {
      if (gen === bgmGeneration && loadingBgmKey === key2) {
        loadingBgmKey = null;
      }
      if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
        return;
      }
      if (ctx.state === "suspended") {
        pendingBgm = { key: key2, opts };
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
      currentBgm = { key: key2, source, gain };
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
        const { key: key2, opts } = pendingBgm;
        pendingBgm = null;
        startBgmNow(key2, opts, bgmGeneration);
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
        Object.entries(tracks).map(([key2, url]) => {
          registeredKeys.add(key2);
          const task = (async () => {
            const bytes = await fetchBytes(url);
            if (!bytes || disposed) {
              failed.push(key2);
              return;
            }
            if (ctx) {
              try {
                const buf = await ctx.decodeAudioData(bytes.slice(0));
                if (disposed) {
                  failed.push(key2);
                  return;
                }
                decoded.set(key2, buf);
                loaded.push(key2);
                return;
              } catch {
                failed.push(key2);
                return;
              }
            }
            rawBytes.set(key2, bytes);
            loaded.push(key2);
          })();
          const tracked = task.finally(() => {
            if (pendingLoads.get(key2) === tracked) {
              pendingLoads.delete(key2);
            }
          });
          pendingLoads.set(key2, tracked);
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

// src/contracts.ts
var DEFAULT_SAVE = {
  schemaVersion: 1,
  credits: 0,
  currentContractIdx: 0,
  completedContracts: {},
  upgrades: {
    boomTier: 0,
    winchTier: 0,
    hullBayTier: 0
  },
  muted: false
};
var UPGRADE_DEFS = [
  {
    key: "boomTier",
    name: "Extended Gantry Boom",
    maxTier: 2,
    costs: [180, 340],
    descriptions: [
      "Unlocks +1 Base Length & Width clearance",
      "Unlocks +2 Base Length & Width clearance"
    ]
  },
  {
    key: "winchTier",
    name: "High-Lift Winch",
    maxTier: 2,
    costs: [160, 320],
    descriptions: [
      "Unlocks +1 Container Layer height limit",
      "Unlocks +2 Container Layer height limit"
    ]
  },
  {
    key: "hullBayTier",
    name: "Modular Hull Bay",
    maxTier: 2,
    costs: [200, 380],
    descriptions: [
      "+25% Contract Credits & golden hull trim",
      "+50% Contract Credits & flagship crane beacon"
    ]
  }
];
var CONTRACTS = [
  {
    id: 1,
    code: "C-01",
    title: "Coastal Shuttle",
    mode: "single",
    targetVolume: 12,
    maxL: 4,
    maxW: 3,
    maxH: 3,
    rewardCredits: 120,
    brief: "Pack 12 cubic units into the hold. Multiply Base (L \xD7 W) by Height (H)."
  },
  {
    id: 2,
    code: "C-02",
    title: "Harbor Feeder",
    mode: "single",
    targetVolume: 24,
    maxL: 4,
    maxW: 4,
    maxH: 3,
    rewardCredits: 150,
    brief: "Build a 24 u\xB3 container block within the 4 \xD7 4 \xD7 3 hull limits."
  },
  {
    id: 3,
    code: "C-03",
    title: "Base-Locked Barge",
    mode: "single",
    targetVolume: 36,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 180,
    brief: "Use V = B \xD7 H: set Base Area B = 12 u\xB2, then extrude upward to reach 36 u\xB3.",
    specialConstraint: {
      type: "exactBase",
      value: 12,
      label: "Base B = 12 u\xB2"
    }
  },
  {
    id: 4,
    code: "C-04",
    title: "Channel Freighter",
    mode: "single",
    targetVolume: 48,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 210,
    brief: "Pack exactly 48 cubic units with zero overflow or air pockets."
  },
  {
    id: 5,
    code: "C-05",
    title: "L-Bay Dockmaster",
    mode: "composite",
    targetVolume: 32,
    maxL: 5,
    maxW: 4,
    maxH: 3,
    rewardCredits: 240,
    brief: "Decompose the L-shaped hold into Prism A + Prism B with zero overlap to pack 32 u\xB3.",
    composite: {
      outerL: 5,
      outerW: 4,
      cutL: 2,
      cutW: 2,
      heightA: 2,
      heightB: 2,
      stepped: false
    }
  },
  {
    id: 6,
    code: "C-06",
    title: "Tall-Stack Carrier",
    mode: "single",
    targetVolume: 60,
    maxL: 6,
    maxW: 5,
    maxH: 4,
    rewardCredits: 250,
    brief: "Stack exactly 4 layers high (H = 4) to reach 60 cubic units.",
    specialConstraint: {
      type: "exactHeight",
      value: 4,
      label: "Height H = 4"
    }
  },
  {
    id: 7,
    code: "C-07",
    title: "Corner Bulkhead",
    mode: "composite",
    targetVolume: 54,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 280,
    brief: "Slice the 6 \xD7 4 L-hull (3 \xD7 2 cutout) into two prisms, 3 layers tall, for 54 u\xB3.",
    composite: {
      outerL: 6,
      outerW: 4,
      cutL: 3,
      cutW: 2,
      heightA: 3,
      heightB: 3,
      stepped: false
    }
  },
  {
    id: 8,
    code: "C-08",
    title: "Deep-Sea Panamax",
    mode: "single",
    targetVolume: 72,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 300,
    brief: "Fill the heavy Panamax cargo bay with exactly 72 cubic units."
  },
  {
    id: 9,
    code: "C-09",
    title: "Stepped Twin-Wing",
    mode: "composite",
    targetVolume: 44,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 330,
    brief: "Stepped composite hold! Main bay is 3 layers high and side wing is 2 layers high (44 u\xB3).",
    composite: {
      outerL: 6,
      outerW: 4,
      cutL: 2,
      cutW: 2,
      heightA: 3,
      heightB: 2,
      stepped: true
    }
  },
  {
    id: 10,
    code: "C-10",
    title: "Megaship Leviathan",
    mode: "composite",
    targetVolume: 84,
    maxL: 6,
    maxW: 5,
    maxH: 4,
    rewardCredits: 400,
    brief: "Flagship composite contract! Combine the 3-layer main hull and 4-layer aft tower for 84 u\xB3.",
    composite: {
      outerL: 6,
      outerW: 5,
      cutL: 3,
      cutW: 2,
      heightA: 3,
      heightB: 4,
      stepped: true
    }
  }
];
function getCompositeSolution(contract, split) {
  const c = contract.composite;
  const remL = c.outerL - c.cutL;
  const remW = c.outerW - c.cutW;
  if (c.stepped) {
    if (split === "vertical") {
      return {
        originA: { x: 0, z: 0 },
        originB: { x: remL, z: 0 },
        targetA: { L: remL, W: c.outerW, H: c.heightA },
        targetB: { L: c.cutL, W: remW, H: c.heightB }
      };
    }
    return {
      originA: { x: 0, z: 0 },
      originB: { x: 0, z: remW },
      targetA: { L: c.outerL, W: remW, H: c.heightA },
      targetB: { L: remL, W: c.cutW, H: c.heightB }
    };
  }
  if (split === "horizontal") {
    return {
      originA: { x: 0, z: 0 },
      originB: { x: 0, z: remW },
      targetA: { L: c.outerL, W: remW, H: c.heightA },
      targetB: { L: remL, W: c.cutW, H: c.heightB }
    };
  }
  return {
    originA: { x: 0, z: 0 },
    originB: { x: remL, z: 0 },
    targetA: { L: remL, W: c.outerW, H: c.heightA },
    targetB: { L: c.cutL, W: remW, H: c.heightB }
  };
}
for (const ct of CONTRACTS) {
  if (ct.mode === "composite" && ct.composite) {
    const sol = getCompositeSolution(ct, "vertical");
    const exactVol = sol.targetA.L * sol.targetA.W * sol.targetA.H + sol.targetB.L * sol.targetB.W * sol.targetB.H;
    ct.targetVolume = exactVol;
    if (ct.id === 9) {
      ct.brief = `Stepped composite hold! Main bay (4\xD74\xD73 = 48) + side wing (2\xD72\xD72 = 8) = ${exactVol} u\xB3.`;
    } else if (ct.id === 10) {
      ct.brief = `Flagship composite! Main hull (3\xD75\xD73 = 45) + tall wing (3\xD73\xD74 = 36) = ${exactVol} u\xB3.`;
    }
  }
}
function getEffectiveLimits(contract, upgrades) {
  if (contract.mode === "composite" && contract.composite) {
    return {
      maxL: contract.composite.outerL,
      maxW: contract.composite.outerW,
      maxH: Math.max(contract.maxH, contract.composite.heightA, contract.composite.heightB)
    };
  }
  return {
    maxL: Math.min(8, contract.maxL + upgrades.boomTier),
    maxW: Math.min(6, contract.maxW + upgrades.boomTier),
    maxH: Math.min(6, contract.maxH + upgrades.winchTier)
  };
}
function getPayoutMultiplier(upgrades) {
  if (upgrades.hullBayTier >= 2) return 1.5;
  if (upgrades.hullBayTier === 1) return 1.25;
  return 1;
}

// src/hud.ts
var HudController = class {
  cbs;
  // DOM references
  titleOverlay;
  startBtn;
  hudRoot;
  contractSelect;
  targetBadge;
  creditsEl;
  upgradesBtn;
  upgradesBadge;
  muteBtn;
  resetViewBtn;
  briefEl;
  constraintTag;
  formulaPanel;
  controlsBody;
  loadBtn;
  controlHintEl;
  feedbackBanner;
  feedbackTitle;
  feedbackDetail;
  completeModal;
  completeSummary;
  completeReward;
  completeStars;
  nextContractBtn;
  upgradesModal;
  upgradesList;
  upgradesCloseBtn;
  feedbackTimer = 0;
  constructor(callbacks) {
    this.cbs = callbacks;
    this.titleOverlay = document.getElementById("title-overlay");
    this.startBtn = document.getElementById("btn-start");
    this.hudRoot = document.getElementById("hud-root");
    this.contractSelect = document.getElementById("contract-select");
    this.targetBadge = document.getElementById("target-badge");
    this.creditsEl = document.getElementById("credits-value");
    this.upgradesBtn = document.getElementById("btn-upgrades");
    this.upgradesBadge = document.getElementById("upgrades-badge");
    this.muteBtn = document.getElementById("btn-mute");
    this.resetViewBtn = document.getElementById("btn-reset-view");
    this.briefEl = document.getElementById("contract-brief");
    this.constraintTag = document.getElementById("constraint-tag");
    this.formulaPanel = document.getElementById("formula-panel");
    this.controlsBody = document.getElementById("controls-body");
    this.loadBtn = document.getElementById("btn-load-cargo");
    this.controlHintEl = document.getElementById("control-hint");
    this.feedbackBanner = document.getElementById("feedback-banner");
    this.feedbackTitle = document.getElementById("feedback-title");
    this.feedbackDetail = document.getElementById("feedback-detail");
    this.completeModal = document.getElementById("complete-modal");
    this.completeSummary = document.getElementById("complete-summary");
    this.completeReward = document.getElementById("complete-reward");
    this.completeStars = document.getElementById("complete-stars");
    this.nextContractBtn = document.getElementById("btn-next-contract");
    this.upgradesModal = document.getElementById("upgrades-modal");
    this.upgradesList = document.getElementById("upgrades-list");
    this.upgradesCloseBtn = document.getElementById("btn-upgrades-close");
    this.bindEvents();
    this.updateDeviceHint();
  }
  bindEvents() {
    this.startBtn.addEventListener("click", () => this.cbs.onStart());
    this.titleOverlay.addEventListener("click", (e) => {
      if (e.target === this.titleOverlay && this.startBtn.dataset.gate === "ready") {
        this.cbs.onStart();
      }
    });
    this.contractSelect.addEventListener("change", () => {
      this.cbs.onSelectContract(Number(this.contractSelect.value));
    });
    this.loadBtn.addEventListener("click", () => this.cbs.onSubmitCargo());
    this.resetViewBtn.addEventListener("click", () => this.cbs.onResetView());
    this.muteBtn.addEventListener("click", () => this.cbs.onToggleMute());
    this.upgradesBtn.addEventListener("click", () => this.toggleUpgradesModal(true));
    this.upgradesCloseBtn.addEventListener("click", () => this.toggleUpgradesModal(false));
    this.upgradesModal.addEventListener("click", (e) => {
      if (e.target === this.upgradesModal) this.toggleUpgradesModal(false);
    });
    this.nextContractBtn.addEventListener("click", () => {
      this.completeModal.classList.add("hidden");
      this.cbs.onNextContract();
    });
  }
  updateDeviceHint() {
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    this.controlHintEl.textContent = isCoarse ? "Drag to orbit \xB7 Pinch to zoom \xB7 Tap deck tiles or use steppers" : "Drag or Q/E to orbit \xB7 Scroll to zoom \xB7 Click deck tiles \xB7 R reset view";
  }
  setReady() {
    this.startBtn.disabled = false;
    this.startBtn.dataset.gate = "ready";
    this.startBtn.textContent = "LAUNCH SHIPYARD";
  }
  showGameplay() {
    this.titleOverlay.classList.add("hidden");
    this.hudRoot.classList.remove("hidden");
  }
  setMuted(muted) {
    this.muteBtn.textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
    this.muteBtn.classList.toggle("is-muted", muted);
  }
  setCraneBusy(busy) {
    this.loadBtn.disabled = busy;
    this.loadBtn.textContent = busy ? "LOWERING CRANE..." : "LOAD CARGO";
  }
  renderContractOptions(save) {
    const cur = save.currentContractIdx;
    this.contractSelect.innerHTML = "";
    CONTRACTS.forEach((ct, i) => {
      const opt = document.createElement("option");
      const stars = save.completedContracts[ct.id] || 0;
      const badge = stars > 0 ? ` [${"\u2605".repeat(stars)}]` : "";
      const tag = ct.mode === "composite" ? "L-HULL" : "PRISM";
      opt.value = String(i);
      opt.textContent = `${ct.code} \xB7 ${ct.title} (${tag})${badge}`;
      if (i === cur) opt.selected = true;
      this.contractSelect.appendChild(opt);
    });
  }
  updateHud(contract, save, dimsA, dimsB, split) {
    const limits = getEffectiveLimits(contract, save.upgrades);
    this.creditsEl.textContent = `${save.credits} CR`;
    this.targetBadge.textContent = `TARGET: ${contract.targetVolume} u\xB3`;
    this.briefEl.textContent = contract.brief;
    if (contract.specialConstraint) {
      this.constraintTag.textContent = `REQ: ${contract.specialConstraint.label}`;
      this.constraintTag.classList.remove("hidden");
    } else if (contract.mode === "composite") {
      this.constraintTag.textContent = "COMPOSITE: V = V\u2081 + V\u2082 (NO OVERLAP)";
      this.constraintTag.classList.remove("hidden");
    } else {
      this.constraintTag.classList.add("hidden");
    }
    const canAffordAny = UPGRADE_DEFS.some((u) => {
      const tier = save.upgrades[u.key];
      return tier < u.maxTier && save.credits >= u.costs[tier];
    });
    this.upgradesBadge.classList.toggle("hidden", !canAffordAny);
    if (contract.mode === "single") {
      const base = dimsA.L * dimsA.W;
      const vol = base * dimsA.H;
      const diff = vol - contract.targetVolume;
      const statusCls = diff === 0 ? "match" : diff > 0 ? "over" : "under";
      const diffText = diff === 0 ? "EXACT MATCH" : diff > 0 ? `+${diff} u\xB3 OVER` : `${diff} u\xB3 SHORT`;
      this.formulaPanel.innerHTML = `
        <div class="formula-row">
          <span class="f-label">Base Area (B)</span>
          <span class="f-val mono">${dimsA.L} \xD7 ${dimsA.W} = <strong>${base} u\xB2</strong></span>
        </div>
        <div class="formula-row">
          <span class="f-label">Volume (B \xD7 H)</span>
          <span class="f-val mono">${base} \xD7 ${dimsA.H} = <strong>${vol} u\xB3</strong></span>
        </div>
        <div class="formula-status ${statusCls} mono">${vol} / ${contract.targetVolume} u\xB3 \xB7 ${diffText}</div>
      `;
      this.controlsBody.innerHTML = "";
      this.controlsBody.appendChild(
        this.makeDimRow("Length (L)", "A", "L", dimsA.L, limits.maxL, "#22d3ee")
      );
      this.controlsBody.appendChild(
        this.makeDimRow("Width (W)", "A", "W", dimsA.W, limits.maxW, "#38bdf8")
      );
      this.controlsBody.appendChild(
        this.makeDimRow("Height (H)", "A", "H", dimsA.H, limits.maxH, "#34d399")
      );
    } else {
      const volA = dimsA.L * dimsA.W * dimsA.H;
      const volB = dimsB.L * dimsB.W * dimsB.H;
      const total = volA + volB;
      const diff = total - contract.targetVolume;
      const statusCls = diff === 0 ? "match" : diff > 0 ? "over" : "under";
      const diffText = diff === 0 ? "VOLUME MATCH" : diff > 0 ? `+${diff} u\xB3 OVER` : `${diff} u\xB3 SHORT`;
      this.formulaPanel.innerHTML = `
        <div class="formula-row">
          <span class="f-label"><span class="dot dot-a"></span>Prism A (V\u2081)</span>
          <span class="f-val mono">${dimsA.L}\xD7${dimsA.W}\xD7${dimsA.H} = <strong>${volA} u\xB3</strong></span>
        </div>
        <div class="formula-row">
          <span class="f-label"><span class="dot dot-b"></span>Prism B (V\u2082)</span>
          <span class="f-val mono">${dimsB.L}\xD7${dimsB.W}\xD7${dimsB.H} = <strong>${volB} u\xB3</strong></span>
        </div>
        <div class="formula-status ${statusCls} mono">V\u2081 + V\u2082 = ${total} / ${contract.targetVolume} u\xB3 \xB7 ${diffText}</div>
      `;
      this.controlsBody.innerHTML = "";
      if (!contract.composite?.stepped) {
        const splitRow = document.createElement("div");
        splitRow.className = "split-toggle";
        const btnH = document.createElement("button");
        btnH.type = "button";
        btnH.className = `split-btn ${split === "horizontal" ? "active" : ""}`;
        btnH.textContent = "Horizontal Slice";
        btnH.addEventListener("click", () => this.cbs.onChangeSplit("horizontal"));
        const btnV = document.createElement("button");
        btnV.type = "button";
        btnV.className = `split-btn ${split === "vertical" ? "active" : ""}`;
        btnV.textContent = "Vertical Slice";
        btnV.addEventListener("click", () => this.cbs.onChangeSplit("vertical"));
        splitRow.append(btnH, btnV);
        this.controlsBody.appendChild(splitRow);
      }
      const secA = document.createElement("div");
      secA.className = "prism-group prism-a";
      secA.innerHTML = '<div class="prism-hdr"><span class="dot dot-a"></span>PRISM A (CYAN)</div>';
      secA.appendChild(this.makeCompactTriple("A", dimsA, limits));
      this.controlsBody.appendChild(secA);
      const secB = document.createElement("div");
      secB.className = "prism-group prism-b";
      secB.innerHTML = '<div class="prism-hdr"><span class="dot dot-b"></span>PRISM B (AMBER)</div>';
      secB.appendChild(this.makeCompactTriple("B", dimsB, limits));
      this.controlsBody.appendChild(secB);
    }
    this.renderUpgradesList(save);
  }
  makeDimRow(label, which, axis, val, max, accent) {
    const row = document.createElement("div");
    row.className = "dim-row";
    const hdr = document.createElement("div");
    hdr.className = "dim-hdr";
    hdr.innerHTML = `<span style="color:${accent}">${label}</span><span class="mono">${val} / ${max}</span>`;
    const ctrl = document.createElement("div");
    ctrl.className = "dim-ctrl";
    const dec = document.createElement("button");
    dec.type = "button";
    dec.className = "step-btn";
    dec.textContent = "\u2212";
    dec.disabled = val <= 1;
    dec.addEventListener("click", () => this.cbs.onChangeDim(which, axis, Math.max(1, val - 1)));
    const slider = document.createElement("input");
    slider.type = "range";
    slider.className = "dim-slider";
    slider.min = "1";
    slider.max = String(max);
    slider.value = String(val);
    slider.addEventListener("input", () => {
      this.cbs.onChangeDim(which, axis, Number(slider.value));
    });
    const inc = document.createElement("button");
    inc.type = "button";
    inc.className = "step-btn";
    inc.textContent = "+";
    inc.disabled = val >= max;
    inc.addEventListener("click", () => this.cbs.onChangeDim(which, axis, Math.min(max, val + 1)));
    ctrl.append(dec, slider, inc);
    row.append(hdr, ctrl);
    return row;
  }
  makeCompactTriple(which, dims, limits) {
    const wrap = document.createElement("div");
    wrap.className = "triple-grid";
    const axes = [
      { k: "L", max: limits.maxL },
      { k: "W", max: limits.maxW },
      { k: "H", max: limits.maxH }
    ];
    for (const ax of axes) {
      const cell = document.createElement("div");
      cell.className = "mini-step";
      const lbl = document.createElement("span");
      lbl.className = "mini-lbl";
      lbl.textContent = ax.k;
      const dec = document.createElement("button");
      dec.type = "button";
      dec.className = "mini-btn";
      dec.textContent = "\u2212";
      dec.disabled = dims[ax.k] <= 1;
      dec.addEventListener(
        "click",
        () => this.cbs.onChangeDim(which, ax.k, Math.max(1, dims[ax.k] - 1))
      );
      const num = document.createElement("span");
      num.className = "mini-val mono";
      num.textContent = String(dims[ax.k]);
      const inc = document.createElement("button");
      inc.type = "button";
      inc.className = "mini-btn";
      inc.textContent = "+";
      inc.disabled = dims[ax.k] >= ax.max;
      inc.addEventListener(
        "click",
        () => this.cbs.onChangeDim(which, ax.k, Math.min(ax.max, dims[ax.k] + 1))
      );
      cell.append(lbl, dec, num, inc);
      wrap.appendChild(cell);
    }
    return wrap;
  }
  showFeedback(result) {
    this.feedbackTitle.textContent = result.message;
    this.feedbackDetail.textContent = result.detail;
    this.feedbackBanner.classList.remove("hidden", "is-ok", "is-err");
    this.feedbackBanner.classList.add(result.status === "exact" ? "is-ok" : "is-err");
    this.feedbackTimer = result.status === "exact" ? 3.5 : 5.5;
  }
  hideFeedback() {
    this.feedbackBanner.classList.add("hidden");
    this.feedbackTimer = 0;
  }
  showContractComplete(contract, result, earnedCredits, stars, hasNext) {
    this.completeSummary.textContent = `${contract.code} \xB7 ${contract.title} \u2014 ${result.detail}`;
    this.completeReward.textContent = `+${earnedCredits} CR EARNED`;
    this.completeStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
    this.nextContractBtn.textContent = hasNext ? "NEXT CONTRACT \u2192" : "REPLAY CONTRACTS";
    this.completeModal.classList.remove("hidden");
  }
  toggleUpgradesModal(open) {
    const shouldOpen = open ?? this.upgradesModal.classList.contains("hidden");
    this.upgradesModal.classList.toggle("hidden", !shouldOpen);
  }
  renderUpgradesList(save) {
    this.upgradesList.innerHTML = "";
    const mult = getPayoutMultiplier(save.upgrades);
    for (const def of UPGRADE_DEFS) {
      const tier = save.upgrades[def.key];
      const maxed = tier >= def.maxTier;
      const cost = maxed ? 0 : def.costs[tier];
      const canBuy = !maxed && save.credits >= cost;
      const card = document.createElement("div");
      card.className = "upgrade-card";
      card.innerHTML = `
        <div class="upg-info">
          <div class="upg-name">${def.name} <span class="upg-tier mono">LVL ${tier}/${def.maxTier}</span></div>
          <div class="upg-desc">${maxed ? "Maximum shipyard specification unlocked." : def.descriptions[tier]}</div>
        </div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "upg-buy-btn mono";
      btn.disabled = maxed || !canBuy;
      btn.textContent = maxed ? "MAXED" : `${cost} CR`;
      btn.addEventListener("click", () => this.cbs.onBuyUpgrade(def.key));
      card.appendChild(btn);
      this.upgradesList.appendChild(card);
    }
    const footerNote = document.createElement("div");
    footerNote.className = "upg-note mono";
    footerNote.textContent = `Current Contract Payout Multiplier: ${Math.round(mult * 100)}%`;
    this.upgradesList.appendChild(footerNote);
  }
  tick(dt) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        this.hideFeedback();
      }
    }
  }
};

// src/shipyardScene.ts
import * as THREE2 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// src/validation.ts
function key(x, y, z) {
  return `${x},${y},${z}`;
}
function analyzeCompositeVoxels(contract, dimsA, dimsB, split) {
  const c = contract.composite;
  const sol = getCompositeSolution(contract, split);
  const targetMap = /* @__PURE__ */ new Map();
  const canonical = getCompositeSolution(contract, "vertical");
  for (let x = 0; x < canonical.targetA.L; x++) {
    for (let z = 0; z < canonical.targetA.W; z++) {
      for (let y = 0; y < canonical.targetA.H; y++) {
        const vx = canonical.originA.x + x;
        const vz = canonical.originA.z + z;
        targetMap.set(key(vx, y, vz), { x: vx, y, z: vz });
      }
    }
  }
  for (let x = 0; x < canonical.targetB.L; x++) {
    for (let z = 0; z < canonical.targetB.W; z++) {
      for (let y = 0; y < canonical.targetB.H; y++) {
        const vx = canonical.originB.x + x;
        const vz = canonical.originB.z + z;
        targetMap.set(key(vx, y, vz), { x: vx, y, z: vz });
      }
    }
  }
  const mapA = /* @__PURE__ */ new Map();
  const mapB = /* @__PURE__ */ new Map();
  const voxelsA = [];
  const voxelsB = [];
  for (let x = 0; x < dimsA.L; x++) {
    for (let z = 0; z < dimsA.W; z++) {
      for (let y = 0; y < dimsA.H; y++) {
        const coord = { x: sol.originA.x + x, y, z: sol.originA.z + z };
        mapA.set(key(coord.x, coord.y, coord.z), coord);
        voxelsA.push(coord);
      }
    }
  }
  for (let x = 0; x < dimsB.L; x++) {
    for (let z = 0; z < dimsB.W; z++) {
      for (let y = 0; y < dimsB.H; y++) {
        const coord = { x: sol.originB.x + x, y, z: sol.originB.z + z };
        mapB.set(key(coord.x, coord.y, coord.z), coord);
        voxelsB.push(coord);
      }
    }
  }
  const overlapVoxels = [];
  for (const [k, v] of mapB.entries()) {
    if (mapA.has(k)) overlapVoxels.push(v);
  }
  const overflowVoxels = [];
  const unionSet = /* @__PURE__ */ new Set([...mapA.keys(), ...mapB.keys()]);
  for (const k of unionSet) {
    if (!targetMap.has(k)) {
      const v = mapA.get(k) ?? mapB.get(k);
      overflowVoxels.push(v);
    }
  }
  const airPocketVoxels = [];
  for (const [k, v] of targetMap.entries()) {
    if (!unionSet.has(k)) {
      airPocketVoxels.push(v);
    }
  }
  void c;
  return {
    voxelsA,
    voxelsB,
    overlapVoxels,
    airPocketVoxels,
    overflowVoxels,
    targetVoxels: Array.from(targetMap.values())
  };
}
function validateContract(contract, dimsA, dimsB, split) {
  if (contract.mode === "single") {
    const base = dimsA.L * dimsA.W;
    const built2 = base * dimsA.H;
    const target2 = contract.targetVolume;
    const diff2 = built2 - target2;
    if (contract.specialConstraint) {
      const sc = contract.specialConstraint;
      if (sc.type === "exactBase" && base !== sc.value) {
        return {
          status: "constraint_mismatch",
          builtVolume: built2,
          targetVolume: target2,
          diff: diff2,
          overlapCount: 0,
          airPocketCount: diff2 < 0 ? Math.abs(diff2) : 0,
          overflowCount: diff2 > 0 ? diff2 : 0,
          message: `BASE AREA REQUIRED: ${sc.value} u\xB2`,
          detail: `Current Base B = ${dimsA.L} \xD7 ${dimsA.W} = ${base} u\xB2. Adjust L and W so B = ${sc.value} u\xB2, then set H.`
        };
      }
      if (sc.type === "exactHeight" && dimsA.H !== sc.value) {
        return {
          status: "constraint_mismatch",
          builtVolume: built2,
          targetVolume: target2,
          diff: diff2,
          overlapCount: 0,
          airPocketCount: diff2 < 0 ? Math.abs(diff2) : 0,
          overflowCount: diff2 > 0 ? diff2 : 0,
          message: `STACK HEIGHT REQUIRED: H = ${sc.value}`,
          detail: `Current Height H = ${dimsA.H}. Extrude to exactly ${sc.value} layers high.`
        };
      }
    }
    if (diff2 === 0) {
      return {
        status: "exact",
        builtVolume: built2,
        targetVolume: target2,
        diff: 0,
        overlapCount: 0,
        airPocketCount: 0,
        overflowCount: 0,
        message: "CARGO LOCKED \u2014 EXACT VOLUME!",
        detail: `V = (${dimsA.L} \xD7 ${dimsA.W}) \xD7 ${dimsA.H} = ${base} \xD7 ${dimsA.H} = ${built2} u\xB3.`
      };
    }
    if (diff2 > 0) {
      return {
        status: "overflow",
        builtVolume: built2,
        targetVolume: target2,
        diff: diff2,
        overlapCount: 0,
        airPocketCount: 0,
        overflowCount: diff2,
        message: `DECK OVERFLOW! +${diff2} u\xB3 OVER`,
        detail: `Built ${built2} u\xB3 (${dimsA.L}\xD7${dimsA.W}\xD7${dimsA.H}) vs target ${target2} u\xB3. Reduce L, W, or H by ${diff2} u\xB3.`
      };
    }
    const short = Math.abs(diff2);
    return {
      status: "air_pocket",
      builtVolume: built2,
      targetVolume: target2,
      diff: diff2,
      overlapCount: 0,
      airPocketCount: short,
      overflowCount: 0,
      message: `AIR POCKETS! ${short} u\xB3 SHORT`,
      detail: `Built ${built2} u\xB3 (${dimsA.L}\xD7${dimsA.W}\xD7${dimsA.H}) vs target ${target2} u\xB3. Add ${short} more cubic units.`
    };
  }
  const analysis = analyzeCompositeVoxels(contract, dimsA, dimsB, split);
  const volA = dimsA.L * dimsA.W * dimsA.H;
  const volB = dimsB.L * dimsB.W * dimsB.H;
  const built = volA + volB;
  const target = contract.targetVolume;
  const diff = built - target;
  if (analysis.overlapVoxels.length > 0) {
    return {
      status: "overlap",
      builtVolume: built,
      targetVolume: target,
      diff,
      overlapCount: analysis.overlapVoxels.length,
      airPocketCount: analysis.airPocketVoxels.length,
      overflowCount: analysis.overflowVoxels.length,
      message: `PRISM OVERLAP! ${analysis.overlapVoxels.length} u\xB3 COLLISION`,
      detail: `Prism A and Prism B share ${analysis.overlapVoxels.length} voxels. Resize them into non-overlapping blocks.`
    };
  }
  if (analysis.overflowVoxels.length > 0) {
    return {
      status: "overflow",
      builtVolume: built,
      targetVolume: target,
      diff,
      overlapCount: 0,
      airPocketCount: analysis.airPocketVoxels.length,
      overflowCount: analysis.overflowVoxels.length,
      message: `DECK OVERFLOW! ${analysis.overflowVoxels.length} u\xB3 OUTSIDE HULL`,
      detail: `V\u2081 (${volA}) + V\u2082 (${volB}) = ${built} u\xB3 extends outside the L-shaped blueprint.`
    };
  }
  if (analysis.airPocketVoxels.length > 0) {
    return {
      status: "air_pocket",
      builtVolume: built,
      targetVolume: target,
      diff,
      overlapCount: 0,
      airPocketCount: analysis.airPocketVoxels.length,
      overflowCount: 0,
      message: `AIR POCKETS! ${analysis.airPocketVoxels.length} u\xB3 UNFILLED`,
      detail: `V\u2081 (${volA}) + V\u2082 (${volB}) = ${built} u\xB3. Fill the remaining ${analysis.airPocketVoxels.length} glowing spaces.`
    };
  }
  return {
    status: "exact",
    builtVolume: built,
    targetVolume: target,
    diff: 0,
    overlapCount: 0,
    airPocketCount: 0,
    overflowCount: 0,
    message: "COMPOSITE HULL LOCKED!",
    detail: `V = V\u2081 + V\u2082 = ${volA} + ${volB} = ${built} u\xB3 with zero overlap!`
  };
}

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/shipyardScene.ts
var LAYER_COLORS = [
  2282478,
  // Layer 1: Cyan
  16498468,
  // Layer 2: Amber-Gold
  3462041,
  // Layer 3: Emerald
  16478597,
  // Layer 4: Coral
  10980346,
  // Layer 5: Violet
  6333946
  // Layer 6: Sky Blue
];
var PRISM_A_COLORS = [440020, 2282478, 6809849, 3718648, 959977, 8246268];
var PRISM_B_COLORS = [16096779, 16498468, 16569165, 16347926, 16486972, 16628340];
var MAX_INSTANCES = 360;
var VOXEL_GAP = 0.94;
var ShipyardScene = class {
  renderer;
  scene;
  camera;
  controls;
  canvas;
  gltfLoader = new GLTFLoader();
  texLoader = new THREE2.TextureLoader();
  // Environment & models
  shipGroup = new THREE2.Group();
  craneGroup = new THREE2.Group();
  trolleyGroup = new THREE2.Group();
  craneCables = [];
  cranePayloadMesh;
  dockGroup = new THREE2.Group();
  waterMat;
  // Voxel hold container
  holdRoot = new THREE2.Group();
  voxelInstanced;
  voxelEdgeMesh;
  wireframeGroup = new THREE2.Group();
  airPocketInstanced;
  overlapInstanced;
  deckPickPlane;
  // Dynamic VFX
  overflowCubes = [];
  overflowGeo = new THREE2.BoxGeometry(0.92, 0.92, 0.92);
  overflowMat = new THREE2.MeshStandardMaterial({
    color: 15680580,
    emissive: 10033947,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.25
  });
  burstPoints;
  burstGeo;
  burstParticles = [];
  // Raycasting for direct deck clicks
  raycaster = new THREE2.Raycaster();
  pointerDownPos = new THREE2.Vector2();
  onDeckClick;
  // State
  elapsed = 0;
  titleOrbitMode = true;
  defaultCamPos = new THREE2.Vector3(16.2, 14.2, -16.2);
  defaultTarget = new THREE2.Vector3(0.4, 2, 0.8);
  // Hold layout
  currentContract;
  currentLimits = { maxL: 4, maxW: 3, maxH: 3 };
  currentDimsA = { L: 2, W: 2, H: 1 };
  currentDimsB = { L: 2, W: 2, H: 1 };
  currentSplit = "horizontal";
  showValidationFX = "none";
  lockFlashTimer = 0;
  // Crane animation state
  craneAnim = null;
  // Reusable math temporaries
  dummy = new THREE2.Object3D();
  tmpColor = new THREE2.Color();
  constructor(canvas, onDeckClick) {
    this.canvas = canvas;
    this.onDeckClick = onDeckClick;
    this.renderer = new THREE2.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color(663091);
    this.scene.fog = new THREE2.FogExp2(729657, 0.0115);
    this.camera = new THREE2.PerspectiveCamera(34, 16 / 9, 0.5, 160);
    this.camera.position.copy(this.defaultCamPos);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.copy(this.defaultTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 36;
    this.controls.minPolarAngle = 0.38;
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.update();
    this.setupLighting();
    this.setupWater();
    this.setupVoxelRenderers();
    this.setupBurstParticles();
    this.setupPointerEvents();
    this.setupContextLostHandler();
    this.scene.add(this.shipGroup);
    this.scene.add(this.dockGroup);
    this.scene.add(this.craneGroup);
    this.scene.add(this.trolleyGroup);
    this.scene.add(this.holdRoot);
    this.resize();
  }
  setupLighting() {
    const hemi = new THREE2.HemisphereLight(13428991, 2839413, 2.05);
    this.scene.add(hemi);
    const sun = new THREE2.DirectionalLight(16775403, 2.75);
    sun.position.set(16, 24, -14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 55;
    sun.shadow.bias = -8e-4;
    this.scene.add(sun);
    const rim = new THREE2.DirectionalLight(8246268, 1.15);
    rim.position.set(-14, 14, 14);
    this.scene.add(rim);
  }
  setupWater() {
    const waterGeo = new THREE2.PlaneGeometry(180, 180, 64, 64);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterMat = new THREE2.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE2.Color(468546) },
        uShallowColor: { value: new THREE2.Color(945052) },
        uGridColor: { value: new THREE2.Color(3718648) }
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWave;
        void main() {
          vec3 pos = position;
          float w1 = sin(pos.x * 0.35 + uTime * 1.1) * cos(pos.z * 0.28 + uTime * 0.8) * 0.10;
          float w2 = sin(pos.x * 0.72 - uTime * 1.5 + pos.z * 0.5) * 0.04;
          pos.y += w1 + w2;
          vWave = w1 + w2;
          vec4 wp = modelMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uGridColor;
        varying vec3 vWorldPos;
        varying float vWave;

        void main() {
          float dist = length(vWorldPos.xz);
          float radial = smoothstep(48.0, 6.0, dist);
          vec3 col = mix(uDeepColor, uShallowColor, radial * 0.72 + vWave * 1.8);

          // Subtle architectural blueprint water grid
          vec2 g = abs(fract(vWorldPos.xz * 0.5 - 0.5) - 0.5) / fwidth(vWorldPos.xz * 0.5);
          float line = 1.0 - min(min(g.x, g.y), 1.0);
          float gridFade = smoothstep(42.0, 8.0, dist);
          col = mix(col, uGridColor, line * 0.16 * gridFade);

          // Gentle caustic shimmer near hull
          float caustic = pow(max(0.0, sin(vWorldPos.x * 1.4 + uTime * 1.6) * cos(vWorldPos.z * 1.3 - uTime * 1.2)), 4.0);
          col += vec3(0.18, 0.55, 0.75) * caustic * 0.18 * gridFade;

          float alpha = mix(0.95, 0.80, radial);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const water = new THREE2.Mesh(waterGeo, this.waterMat);
    water.position.y = -1.28;
    water.receiveShadow = true;
    this.scene.add(water);
    const seabed = new THREE2.Mesh(
      new THREE2.PlaneGeometry(180, 180),
      new THREE2.MeshBasicMaterial({ color: 267558 })
    );
    seabed.rotation.x = -Math.PI / 2;
    seabed.position.y = -3.8;
    this.scene.add(seabed);
  }
  setupVoxelRenderers() {
    const containerTex = this.texLoader.load("assets/textures/container_corrugated.jpg");
    containerTex.colorSpace = THREE2.SRGBColorSpace;
    containerTex.wrapS = THREE2.RepeatWrapping;
    containerTex.wrapT = THREE2.RepeatWrapping;
    const cubeGeo = new THREE2.BoxGeometry(VOXEL_GAP, VOXEL_GAP, VOXEL_GAP);
    const cubeMat = new THREE2.MeshStandardMaterial({
      color: 16777215,
      map: containerTex,
      roughness: 0.38,
      metalness: 0.24
    });
    this.voxelInstanced = new THREE2.InstancedMesh(cubeGeo, cubeMat, MAX_INSTANCES);
    this.voxelInstanced.castShadow = true;
    this.voxelInstanced.receiveShadow = true;
    this.voxelInstanced.count = 0;
    for (let i = 0; i < MAX_INSTANCES; i++) {
      this.voxelInstanced.setColorAt(i, this.tmpColor.setHex(2282478));
    }
    if (this.voxelInstanced.instanceColor) {
      this.voxelInstanced.instanceColor.needsUpdate = true;
    }
    this.holdRoot.add(this.voxelInstanced);
    const airGeo = new THREE2.BoxGeometry(0.86, 0.86, 0.86);
    const airMat = new THREE2.MeshStandardMaterial({
      color: 16347926,
      emissive: 15680580,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.42,
      roughness: 0.2
    });
    this.airPocketInstanced = new THREE2.InstancedMesh(airGeo, airMat, MAX_INSTANCES);
    this.airPocketInstanced.count = 0;
    this.holdRoot.add(this.airPocketInstanced);
    const overlapGeo = new THREE2.BoxGeometry(0.98, 0.98, 0.98);
    const overlapMat = new THREE2.MeshStandardMaterial({
      color: 16007006,
      emissive: 14753096,
      emissiveIntensity: 1.15,
      transparent: true,
      opacity: 0.72,
      roughness: 0.2
    });
    this.overlapInstanced = new THREE2.InstancedMesh(overlapGeo, overlapMat, MAX_INSTANCES);
    this.overlapInstanced.count = 0;
    this.holdRoot.add(this.overlapInstanced);
    this.voxelEdgeMesh = new THREE2.LineSegments(
      new THREE2.BufferGeometry(),
      new THREE2.LineBasicMaterial({ color: 14743551, transparent: true, opacity: 0.52 })
    );
    this.holdRoot.add(this.voxelEdgeMesh);
    this.holdRoot.add(this.wireframeGroup);
    this.deckPickPlane = new THREE2.Mesh(
      new THREE2.PlaneGeometry(8, 6),
      new THREE2.MeshBasicMaterial({ visible: false })
    );
    this.deckPickPlane.rotation.x = -Math.PI / 2;
    this.deckPickPlane.position.y = 0.02;
    this.holdRoot.add(this.deckPickPlane);
  }
  setupBurstParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    this.burstGeo = new THREE2.BufferGeometry();
    this.burstGeo.setAttribute("position", new THREE2.BufferAttribute(positions, 3));
    const mat = new THREE2.PointsMaterial({
      color: 3718648,
      size: 0.26,
      transparent: true,
      opacity: 0,
      blending: THREE2.AdditiveBlending,
      depthWrite: false
    });
    this.burstPoints = new THREE2.Points(this.burstGeo, mat);
    this.scene.add(this.burstPoints);
  }
  setupPointerEvents() {
    this.canvas.addEventListener("pointerdown", (ev) => {
      this.pointerDownPos.set(ev.clientX, ev.clientY);
    });
    this.canvas.addEventListener("pointerup", (ev) => {
      if (this.titleOrbitMode || this.craneAnim?.active || !this.onDeckClick) return;
      const dx = ev.clientX - this.pointerDownPos.x;
      const dy = ev.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return;
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE2.Vector2(
        (ev.clientX - rect.left) / rect.width * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObject(this.deckPickPlane, false);
      if (hits.length > 0) {
        const localPt = this.holdRoot.worldToLocal(hits[0].point.clone());
        const offsetX = -this.currentLimits.maxL / 2;
        const offsetZ = -this.currentLimits.maxW / 2;
        const gx = Math.floor(localPt.x - offsetX) + 1;
        const gz = Math.floor(localPt.z - offsetZ) + 1;
        if (gx >= 1 && gx <= this.currentLimits.maxL && gz >= 1 && gz <= this.currentLimits.maxW) {
          this.onDeckClick(gx, gz);
        }
      }
    });
  }
  setupContextLostHandler() {
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  async loadAssets() {
    const [shipGltf, pierGltf, craneGltf, trolleyGltf] = await Promise.all([
      this.gltfLoader.loadAsync("assets/models/cargo_ship.glb"),
      this.gltfLoader.loadAsync("assets/models/dock_pier.glb"),
      this.gltfLoader.loadAsync("assets/models/gantry_crane.glb"),
      this.gltfLoader.loadAsync("assets/models/crane_trolley.glb")
    ]);
    const enableShadows = (root) => {
      root.traverse((obj) => {
        if (obj instanceof THREE2.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
    };
    enableShadows(shipGltf.scene);
    shipGltf.scene.position.set(0, -1.88, 0);
    this.shipGroup.add(shipGltf.scene);
    enableShadows(pierGltf.scene);
    pierGltf.scene.position.set(0, -1.88, 8.3);
    this.dockGroup.add(pierGltf.scene);
    enableShadows(craneGltf.scene);
    this.craneGroup.add(craneGltf.scene);
    this.craneGroup.position.set(0.2, 0.54, 7.8);
    enableShadows(trolleyGltf.scene);
    this.trolleyGroup.add(trolleyGltf.scene);
    this.trolleyGroup.position.set(0.2, 7.5, 0);
    const cableGeo = new THREE2.CylinderGeometry(0.035, 0.035, 1, 6);
    const cableMat = new THREE2.MeshStandardMaterial({ color: 9741240, metalness: 0.7, roughness: 0.3 });
    for (const sx of [-0.85, 0.85]) {
      const cable = new THREE2.Mesh(cableGeo, cableMat);
      cable.position.set(sx, 1.2, 0);
      this.trolleyGroup.add(cable);
      this.craneCables.push(cable);
    }
    const liftGeo = new THREE2.BoxGeometry(2.1, 0.9, 1.4);
    const liftMat = new THREE2.MeshStandardMaterial({
      color: 3718648,
      emissive: 959977,
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.88,
      roughness: 0.25
    });
    this.cranePayloadMesh = new THREE2.Mesh(liftGeo, liftMat);
    this.cranePayloadMesh.position.set(0, -0.5, 0);
    this.cranePayloadMesh.visible = false;
    this.trolleyGroup.add(this.cranePayloadMesh);
    this.updateCraneCables();
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera
    });
  }
  setTitleMode(active) {
    this.titleOrbitMode = active;
    this.controls.enabled = !active;
    if (!active) {
      this.resetView();
    }
  }
  resetView() {
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
  }
  orbitBy(deltaAzimuth) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.applyAxisAngle(new THREE2.Vector3(0, 1, 0), deltaAzimuth);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }
  applyUpgradesVisual(upgrades) {
    const scaleX = 1 + upgrades.boomTier * 0.06;
    const scaleY = 1 + upgrades.winchTier * 0.05;
    this.craneGroup.scale.set(scaleX, scaleY, 1);
  }
  syncHold(contract, limits, dimsA, dimsB, split, validationFX = "none") {
    this.currentContract = contract;
    this.currentLimits = limits;
    this.currentDimsA = { ...dimsA };
    this.currentDimsB = { ...dimsB };
    this.currentSplit = split;
    this.showValidationFX = validationFX;
    this.holdRoot.position.set(0.2, 0.02, 0);
    this.deckPickPlane.scale.set(limits.maxL / 8, limits.maxW / 6, 1);
    this.rebuildBlueprintWireframes(contract, limits, split);
    this.rebuildVoxels(contract, limits, dimsA, dimsB, split);
  }
  rebuildBlueprintWireframes(contract, limits, split) {
    while (this.wireframeGroup.children.length > 0) {
      const child = this.wireframeGroup.children.pop();
      if (child instanceof THREE2.LineSegments || child instanceof THREE2.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }
    const ox = -limits.maxL / 2;
    const oz = -limits.maxW / 2;
    const gridVerts = [];
    for (let x = 0; x <= limits.maxL; x++) {
      gridVerts.push(ox + x, 0.01, oz, ox + x, 0.01, oz + limits.maxW);
    }
    for (let z = 0; z <= limits.maxW; z++) {
      gridVerts.push(ox, 0.01, oz + z, ox + limits.maxL, 0.01, oz + z);
    }
    const gridGeo = new THREE2.BufferGeometry();
    gridGeo.setAttribute("position", new THREE2.Float32BufferAttribute(gridVerts, 3));
    const gridLines = new THREE2.LineSegments(
      gridGeo,
      new THREE2.LineBasicMaterial({ color: 3718648, transparent: true, opacity: 0.65 })
    );
    this.wireframeGroup.add(gridLines);
    const cageGeo = new THREE2.EdgesGeometry(new THREE2.BoxGeometry(limits.maxL, limits.maxH, limits.maxW));
    const cage = new THREE2.LineSegments(
      cageGeo,
      new THREE2.LineBasicMaterial({ color: 959977, transparent: true, opacity: 0.32 })
    );
    cage.position.set(0, limits.maxH / 2, 0);
    this.wireframeGroup.add(cage);
    if (contract.mode === "composite" && contract.composite) {
      const sol = getCompositeSolution(contract, split);
      const addZoneOutline = (origin, dims, colorHex) => {
        const box = new THREE2.EdgesGeometry(new THREE2.BoxGeometry(dims.L, dims.H, dims.W));
        const line = new THREE2.LineSegments(
          box,
          new THREE2.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
        );
        line.position.set(
          ox + origin.x + dims.L / 2,
          dims.H / 2,
          oz + origin.z + dims.W / 2
        );
        this.wireframeGroup.add(line);
        const pad = new THREE2.Mesh(
          new THREE2.PlaneGeometry(dims.L - 0.06, dims.W - 0.06),
          new THREE2.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.16,
            side: THREE2.DoubleSide
          })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(ox + origin.x + dims.L / 2, 0.02, oz + origin.z + dims.W / 2);
        this.wireframeGroup.add(pad);
      };
      addZoneOutline(sol.originA, sol.targetA, 2282478);
      addZoneOutline(sol.originB, sol.targetB, 16498468);
    }
  }
  rebuildVoxels(contract, limits, dimsA, dimsB, split) {
    const ox = -limits.maxL / 2;
    const oz = -limits.maxW / 2;
    let idx = 0;
    const placed = [];
    let overlapVoxels = [];
    let airVoxels = [];
    if (contract.mode === "single") {
      for (let y = 0; y < dimsA.H; y++) {
        const colHex = LAYER_COLORS[y % LAYER_COLORS.length];
        this.tmpColor.setHex(colHex);
        for (let x = 0; x < dimsA.L; x++) {
          for (let z = 0; z < dimsA.W; z++) {
            if (idx >= MAX_INSTANCES) break;
            this.dummy.position.set(ox + x + 0.5, y + 0.5, oz + z + 0.5);
            this.dummy.scale.set(1, 1, 1);
            this.dummy.rotation.set(0, 0, 0);
            this.dummy.updateMatrix();
            this.voxelInstanced.setMatrixAt(idx, this.dummy.matrix);
            this.voxelInstanced.setColorAt(idx, this.tmpColor);
            placed.push({ x, y, z });
            idx++;
          }
        }
      }
      if (this.showValidationFX === "air_pocket") {
        const built = dimsA.L * dimsA.W * dimsA.H;
        const missing = Math.min(24, Math.max(0, contract.targetVolume - built));
        let added = 0;
        for (let y = 0; y < limits.maxH && added < missing; y++) {
          for (let x = 0; x < limits.maxL && added < missing; x++) {
            for (let z = 0; z < limits.maxW && added < missing; z++) {
              if (x < dimsA.L && z < dimsA.W && y < dimsA.H) continue;
              airVoxels.push({ x, y, z });
              added++;
            }
          }
        }
      }
    } else {
      const analysis = analyzeCompositeVoxels(contract, dimsA, dimsB, split);
      overlapVoxels = analysis.overlapVoxels;
      if (this.showValidationFX === "air_pocket") {
        airVoxels = analysis.airPocketVoxels;
      }
      const overlapKeys = new Set(overlapVoxels.map((v) => `${v.x},${v.y},${v.z}`));
      for (const v of analysis.voxelsA) {
        if (idx >= MAX_INSTANCES) break;
        if (overlapKeys.has(`${v.x},${v.y},${v.z}`)) continue;
        this.tmpColor.setHex(PRISM_A_COLORS[v.y % PRISM_A_COLORS.length]);
        this.dummy.position.set(ox + v.x + 0.5, v.y + 0.5, oz + v.z + 0.5);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.updateMatrix();
        this.voxelInstanced.setMatrixAt(idx, this.dummy.matrix);
        this.voxelInstanced.setColorAt(idx, this.tmpColor);
        placed.push(v);
        idx++;
      }
      for (const v of analysis.voxelsB) {
        if (idx >= MAX_INSTANCES) break;
        if (overlapKeys.has(`${v.x},${v.y},${v.z}`)) continue;
        this.tmpColor.setHex(PRISM_B_COLORS[v.y % PRISM_B_COLORS.length]);
        this.dummy.position.set(ox + v.x + 0.5, v.y + 0.5, oz + v.z + 0.5);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.updateMatrix();
        this.voxelInstanced.setMatrixAt(idx, this.dummy.matrix);
        this.voxelInstanced.setColorAt(idx, this.tmpColor);
        placed.push(v);
        idx++;
      }
    }
    this.voxelInstanced.count = idx;
    this.voxelInstanced.instanceMatrix.needsUpdate = true;
    if (this.voxelInstanced.instanceColor) {
      this.voxelInstanced.instanceColor.needsUpdate = true;
    }
    let oIdx = 0;
    for (const v of overlapVoxels) {
      if (oIdx >= MAX_INSTANCES) break;
      this.dummy.position.set(ox + v.x + 0.5, v.y + 0.5, oz + v.z + 0.5);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();
      this.overlapInstanced.setMatrixAt(oIdx++, this.dummy.matrix);
    }
    this.overlapInstanced.count = oIdx;
    this.overlapInstanced.instanceMatrix.needsUpdate = true;
    let aIdx = 0;
    for (const v of airVoxels) {
      if (aIdx >= MAX_INSTANCES) break;
      this.dummy.position.set(ox + v.x + 0.5, v.y + 0.5, oz + v.z + 0.5);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();
      this.airPocketInstanced.setMatrixAt(aIdx++, this.dummy.matrix);
    }
    this.airPocketInstanced.count = aIdx;
    this.airPocketInstanced.instanceMatrix.needsUpdate = true;
    const edgeVerts = [];
    const half = VOXEL_GAP * 0.5;
    for (const v of placed) {
      const cx = ox + v.x + 0.5;
      const cy = v.y + 0.5;
      const cz = oz + v.z + 0.5;
      const x0 = cx - half, x1 = cx + half;
      const y0 = cy - half, y1 = cy + half;
      const z0 = cz - half, z1 = cz + half;
      edgeVerts.push(
        x0,
        y1,
        z0,
        x1,
        y1,
        z0,
        x1,
        y1,
        z0,
        x1,
        y1,
        z1,
        x1,
        y1,
        z1,
        x0,
        y1,
        z1,
        x0,
        y1,
        z1,
        x0,
        y1,
        z0,
        x0,
        y0,
        z0,
        x0,
        y1,
        z0,
        x1,
        y0,
        z0,
        x1,
        y1,
        z0,
        x1,
        y0,
        z1,
        x1,
        y1,
        z1,
        x0,
        y0,
        z1,
        x0,
        y1,
        z1
      );
    }
    this.voxelEdgeMesh.geometry.dispose();
    const newEdgeGeo = new THREE2.BufferGeometry();
    newEdgeGeo.setAttribute("position", new THREE2.Float32BufferAttribute(edgeVerts, 3));
    this.voxelEdgeMesh.geometry = newEdgeGeo;
  }
  /** Trigger animated 3D gantry crane lowering sequence and outcome VFX */
  playCraneLoad(result, callbacks) {
    if (this.craneAnim?.active) return;
    const topY = this.currentContract.mode === "single" ? this.currentDimsA.H : Math.max(this.currentDimsA.H, this.currentDimsB.H);
    this.cranePayloadMesh.visible = true;
    const mat = this.cranePayloadMesh.material;
    if (result.status === "exact") {
      mat.color.setHex(3462041);
      mat.emissive.setHex(1096065);
    } else {
      mat.color.setHex(16347926);
      mat.emissive.setHex(15680580);
    }
    this.craneAnim = {
      active: true,
      t: 0,
      duration: 1.55,
      impacted: false,
      result,
      callbacks,
      targetX: 0.2,
      targetZ: 0,
      dropY: Math.max(1.2, topY + 0.55)
    };
    callbacks.onCraneStart?.();
  }
  isCraneBusy() {
    return Boolean(this.craneAnim?.active);
  }
  spawnOverflowCubes(count) {
    const n = Math.min(12, Math.max(3, count));
    const topY = Math.max(2.2, this.currentDimsA.H + 0.6);
    for (let i = 0; i < n; i++) {
      const mesh = new THREE2.Mesh(this.overflowGeo, this.overflowMat);
      const angle = i / n * Math.PI * 2 + Math.random() * 0.4;
      mesh.position.set(
        0.2 + Math.cos(angle) * 1.4,
        topY + Math.random() * 1.1,
        Math.sin(angle) * 1.2
      );
      mesh.castShadow = true;
      this.scene.add(mesh);
      this.overflowCubes.push({
        mesh,
        vel: new THREE2.Vector3(
          Math.cos(angle) * (2.6 + Math.random() * 1.8),
          2.2 + Math.random() * 1.8,
          Math.sin(angle) * (2.6 + Math.random() * 1.8)
        ),
        rotVel: new THREE2.Vector3(
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 6
        ),
        life: 2.2
      });
    }
  }
  spawnSuccessBurst() {
    this.burstParticles = [];
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.8 + Math.random() * 2.6;
      this.burstParticles.push({
        pos: new THREE2.Vector3(0.2 + Math.cos(a) * r, 0.8 + Math.random() * 2.2, Math.sin(a) * r),
        vel: new THREE2.Vector3(Math.cos(a) * 1.8, 2.5 + Math.random() * 3, Math.sin(a) * 1.8),
        life: 1.35,
        maxLife: 1.35
      });
    }
    this.burstPoints.material.opacity = 0.95;
  }
  updateCraneCables() {
    const boomY = 9.28 * this.craneGroup.scale.y;
    const spreaderTopY = this.trolleyGroup.position.y + 0.65;
    const cableLen = Math.max(0.4, boomY - spreaderTopY);
    for (const cable of this.craneCables) {
      cable.scale.set(1, cableLen, 1);
      cable.position.y = 0.65 + cableLen / 2;
    }
  }
  update(dt) {
    this.elapsed += dt;
    this.waterMat.uniforms.uTime.value = this.elapsed;
    const bob = Math.sin(this.elapsed * 1.15) * 0.06;
    const roll = Math.sin(this.elapsed * 0.85) * 8e-3;
    this.shipGroup.position.y = bob;
    this.shipGroup.rotation.z = roll;
    this.holdRoot.position.y = 0.02 + bob;
    this.holdRoot.rotation.z = roll;
    if (this.titleOrbitMode) {
      const a = this.elapsed * 0.16;
      const rad = 20.5;
      this.camera.position.set(Math.cos(a) * rad, 13, Math.sin(a) * rad);
      this.camera.lookAt(this.defaultTarget);
    } else {
      this.controls.update();
    }
    const pulse = 0.45 + 0.35 * Math.sin(this.elapsed * 6);
    this.airPocketInstanced.material.opacity = 0.25 + pulse * 0.38;
    this.overlapInstanced.material.emissiveIntensity = 0.7 + pulse * 0.8;
    if (this.lockFlashTimer > 0) {
      this.lockFlashTimer = Math.max(0, this.lockFlashTimer - dt);
      const edgeMat = this.voxelEdgeMesh.material;
      edgeMat.opacity = 0.52 + this.lockFlashTimer / 0.6 * 0.48;
    }
    if (this.craneAnim?.active) {
      const anim = this.craneAnim;
      anim.t += dt;
      const p = Math.min(1, anim.t / anim.duration);
      const restY = 7.6;
      if (p < 0.55) {
        const k = p / 0.55;
        const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        this.trolleyGroup.position.y = THREE2.MathUtils.lerp(restY, anim.dropY, ease);
        this.trolleyGroup.position.z = THREE2.MathUtils.lerp(1.6, anim.targetZ, ease);
      } else {
        if (!anim.impacted) {
          anim.impacted = true;
          this.cranePayloadMesh.visible = false;
          if (anim.result.status === "exact") {
            this.lockFlashTimer = 0.6;
            this.spawnSuccessBurst();
          } else if (anim.result.status === "overflow") {
            this.spawnOverflowCubes(anim.result.overflowCount);
          } else if (anim.result.status === "air_pocket") {
            this.showValidationFX = "air_pocket";
            this.rebuildVoxels(
              this.currentContract,
              this.currentLimits,
              this.currentDimsA,
              this.currentDimsB,
              this.currentSplit
            );
          }
          anim.callbacks.onImpact?.(anim.result);
        }
        const k = (p - 0.55) / 0.45;
        const ease = 1 - Math.pow(1 - k, 3);
        this.trolleyGroup.position.y = THREE2.MathUtils.lerp(anim.dropY, restY, ease);
        this.trolleyGroup.position.z = THREE2.MathUtils.lerp(anim.targetZ, 1.6, ease);
      }
      this.updateCraneCables();
      if (p >= 1) {
        const res = anim.result;
        const cbs = anim.callbacks;
        this.craneAnim = null;
        cbs.onComplete?.(res);
      }
    } else {
      this.trolleyGroup.position.z = 1.6 + Math.sin(this.elapsed * 0.7) * 0.25;
      this.updateCraneCables();
    }
    for (let i = this.overflowCubes.length - 1; i >= 0; i--) {
      const c = this.overflowCubes[i];
      c.vel.y -= 13.5 * dt;
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.rotation.x += c.rotVel.x * dt;
      c.mesh.rotation.y += c.rotVel.y * dt;
      c.mesh.rotation.z += c.rotVel.z * dt;
      c.life -= dt;
      if (c.life <= 0 || c.mesh.position.y < -3.5) {
        this.scene.remove(c.mesh);
        this.overflowCubes.splice(i, 1);
      }
    }
    if (this.burstParticles.length > 0) {
      const posAttr = this.burstGeo.getAttribute("position");
      let alive = 0;
      let maxAlpha = 0;
      for (let i = 0; i < this.burstParticles.length; i++) {
        const pt = this.burstParticles[i];
        pt.life -= dt;
        if (pt.life > 0) {
          pt.vel.y -= 3.2 * dt;
          pt.pos.addScaledVector(pt.vel, dt);
          posAttr.setXYZ(i, pt.pos.x, pt.pos.y, pt.pos.z);
          maxAlpha = Math.max(maxAlpha, pt.life / pt.maxLife);
          alive++;
        } else {
          posAttr.setXYZ(i, 0, -50, 0);
        }
      }
      posAttr.needsUpdate = true;
      this.burstPoints.material.opacity = maxAlpha * 0.95;
      if (alive === 0) this.burstParticles = [];
    }
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1.2 ? 42 : 34;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
  dispose() {
    this.controls.dispose();
    this.renderer.dispose();
  }
};

// src/main.ts
var SAVE_KEY = "voxel_hull_save_v1";
var AUDIO_TRACKS = {
  bgm: "assets/audio/bgm_shipyard.mp3",
  snap: "assets/audio/sfx_voxel_snap.wav",
  up: "assets/audio/sfx_extrude_up.wav",
  down: "assets/audio/sfx_extrude_down.wav",
  crane: "assets/audio/sfx_crane_move.wav",
  lock: "assets/audio/sfx_lock_in.wav",
  complete: "assets/audio/sfx_contract_complete.wav",
  error: "assets/audio/sfx_error_overflow.wav",
  upgrade: "assets/audio/sfx_upgrade.wav",
  click: "assets/audio/sfx_ui_click.wav"
};
function hydrateSave(raw) {
  if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SAVE);
  const r = raw;
  const u = r.upgrades && typeof r.upgrades === "object" ? r.upgrades : {};
  const idx = Number.isFinite(r.currentContractIdx) ? Math.max(0, Math.min(CONTRACTS.length - 1, Math.floor(r.currentContractIdx))) : 0;
  return {
    schemaVersion: 1,
    credits: Number.isFinite(r.credits) && r.credits >= 0 ? Math.floor(r.credits) : 0,
    currentContractIdx: idx,
    completedContracts: r.completedContracts && typeof r.completedContracts === "object" ? { ...r.completedContracts } : {},
    upgrades: {
      boomTier: Number.isFinite(u.boomTier) ? Math.max(0, Math.min(2, Math.floor(u.boomTier))) : 0,
      winchTier: Number.isFinite(u.winchTier) ? Math.max(0, Math.min(2, Math.floor(u.winchTier))) : 0,
      hullBayTier: Number.isFinite(u.hullBayTier) ? Math.max(0, Math.min(2, Math.floor(u.hullBayTier))) : 0
    },
    muted: Boolean(r.muted)
  };
}
async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) throw new Error("Missing #game-canvas");
  try {
    await document.fonts.ready;
  } catch {
  }
  const audio = createAudio({ bgmVolume: 0.34, sfxVolume: 0.65 });
  const audioLoadPromise = audio.load(AUDIO_TRACKS);
  const savedRaw = await loadState(SAVE_KEY, DEFAULT_SAVE);
  const save = hydrateSave(savedRaw);
  if (save.muted) audio.setMuted(true);
  let screen = "title";
  let paused = false;
  let attemptsOnContract = 0;
  let dimsA = { L: 2, W: 2, H: 1 };
  let dimsB = { L: 2, W: 2, H: 1 };
  let splitMode = "horizontal";
  let bgmStarted = false;
  const pressedKeys = /* @__PURE__ */ new Set();
  let lastGamepadSubmit = false;
  let lastGamepadReset = false;
  const getContract = () => CONTRACTS[save.currentContractIdx] ?? CONTRACTS[0];
  const unlockAudioOnce = () => {
    audio.unlock();
    if (!bgmStarted && !save.muted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
    }
  };
  const resetContractInputs = () => {
    const ct = getContract();
    attemptsOnContract = 0;
    if (ct.mode === "single") {
      dimsA = { L: Math.min(2, ct.maxL), W: Math.min(2, ct.maxW), H: 1 };
      dimsB = { L: 1, W: 1, H: 1 };
    } else {
      splitMode = ct.composite?.stepped ? "vertical" : "horizontal";
      const sol = getCompositeSolution(ct, splitMode);
      dimsA = {
        L: Math.max(1, sol.targetA.L - 1),
        W: Math.max(1, sol.targetA.W),
        H: Math.max(1, sol.targetA.H - 1)
      };
      dimsB = {
        L: Math.max(1, sol.targetB.L),
        W: Math.max(1, sol.targetB.W - 1),
        H: Math.max(1, sol.targetB.H - 1)
      };
    }
  };
  const computeBuiltVolume = () => {
    const ct = getContract();
    if (ct.mode === "single") return dimsA.L * dimsA.W * dimsA.H;
    return dimsA.L * dimsA.W * dimsA.H + dimsB.L * dimsB.W * dimsB.H;
  };
  const gameState = {
    screen: "title",
    score: save.credits,
    lives: 3,
    player: { x: 0, y: 0, z: 0 },
    contractId: getContract().id,
    contractMode: getContract().mode,
    targetVolume: getContract().targetVolume,
    builtVolume: 4,
    credits: save.credits,
    craneBusy: false,
    dimsA: { ...dimsA },
    dimsB: { ...dimsB },
    splitMode
  };
  const syncStateSnapshot = () => {
    const ct = getContract();
    gameState.screen = screen;
    gameState.score = save.credits;
    gameState.credits = save.credits;
    gameState.contractId = ct.id;
    gameState.contractMode = ct.mode;
    gameState.targetVolume = ct.targetVolume;
    gameState.builtVolume = computeBuiltVolume();
    gameState.craneBusy = scene.isCraneBusy();
    gameState.dimsA = { ...dimsA };
    gameState.dimsB = { ...dimsB };
    gameState.splitMode = splitMode;
  };
  const persist = () => {
    void saveState(SAVE_KEY, save);
  };
  const refreshView = (fx = "none") => {
    const ct = getContract();
    const limits = getEffectiveLimits(ct, save.upgrades);
    scene.applyUpgradesVisual(save.upgrades);
    scene.syncHold(ct, limits, dimsA, dimsB, splitMode, fx);
    hud.updateHud(ct, save, dimsA, dimsB, splitMode);
    syncStateSnapshot();
  };
  const startGame = () => {
    unlockAudioOnce();
    if (screen !== "playing") {
      screen = "playing";
      scene.setTitleMode(false);
      hud.showGameplay();
      audio.playSfx("click");
      refreshView();
    }
  };
  const selectContract = (index) => {
    if (scene.isCraneBusy()) return;
    unlockAudioOnce();
    save.currentContractIdx = Math.max(0, Math.min(CONTRACTS.length - 1, index));
    resetContractInputs();
    hud.hideFeedback();
    hud.renderContractOptions(save);
    audio.playSfx("click");
    refreshView();
    persist();
  };
  const changeDim = (which, axis, value) => {
    if (scene.isCraneBusy()) return;
    unlockAudioOnce();
    const ct = getContract();
    const limits = getEffectiveLimits(ct, save.upgrades);
    const maxMap = { L: limits.maxL, W: limits.maxW, H: limits.maxH };
    const clamped = Math.max(1, Math.min(maxMap[axis], Math.round(value)));
    const target = which === "A" ? dimsA : dimsB;
    const prev = target[axis];
    if (prev === clamped) return;
    target[axis] = clamped;
    if (axis === "H") {
      audio.playSfx(clamped > prev ? "up" : "down", { jitter: 0.04 });
    } else {
      audio.playSfx("snap", { jitter: 0.05 });
    }
    hud.hideFeedback();
    refreshView("none");
  };
  const changeSplit = (mode) => {
    if (scene.isCraneBusy()) return;
    unlockAudioOnce();
    const ct = getContract();
    if (ct.composite?.stepped) return;
    splitMode = mode;
    audio.playSfx("click");
    hud.hideFeedback();
    refreshView("none");
  };
  const submitCargo = () => {
    if (screen !== "playing" || scene.isCraneBusy()) return;
    unlockAudioOnce();
    const ct = getContract();
    const result = validateContract(ct, dimsA, dimsB, splitMode);
    attemptsOnContract += 1;
    hud.setCraneBusy(true);
    hud.hideFeedback();
    syncStateSnapshot();
    scene.playCraneLoad(result, {
      onCraneStart: () => {
        audio.playSfx("crane", { volume: 0.55 });
      },
      onImpact: (res) => {
        hud.showFeedback(res);
        if (res.status === "exact") {
          audio.playSfx("lock");
        } else {
          audio.playSfx("error");
        }
      },
      onComplete: (res) => {
        hud.setCraneBusy(false);
        syncStateSnapshot();
        if (res.status === "exact") {
          audio.playSfx("complete");
          const stars = attemptsOnContract <= 1 ? 3 : attemptsOnContract === 2 ? 2 : 1;
          const prevStars = save.completedContracts[ct.id] || 0;
          save.completedContracts[ct.id] = Math.max(prevStars, stars);
          const mult = getPayoutMultiplier(save.upgrades);
          const earned = Math.round(ct.rewardCredits * mult * (prevStars > 0 ? 0.5 : 1));
          save.credits += earned;
          hud.renderContractOptions(save);
          hud.updateHud(ct, save, dimsA, dimsB, splitMode);
          syncStateSnapshot();
          persist();
          const hasNext = save.currentContractIdx < CONTRACTS.length - 1;
          hud.showContractComplete(ct, res, earned, stars, hasNext);
        }
      }
    });
  };
  const buyUpgrade = (key2) => {
    unlockAudioOnce();
    const def = UPGRADE_DEFS.find((u) => u.key === key2);
    if (!def) return;
    const tier = save.upgrades[key2];
    if (tier >= def.maxTier) return;
    const cost = def.costs[tier];
    if (save.credits < cost) return;
    save.credits -= cost;
    save.upgrades[key2] = tier + 1;
    audio.playSfx("upgrade");
    refreshView();
    persist();
  };
  const scene = new ShipyardScene(canvas, (gx, gz) => {
    if (screen !== "playing" || scene.isCraneBusy()) return;
    const ct = getContract();
    if (ct.mode === "single") {
      unlockAudioOnce();
      dimsA.L = gx;
      dimsA.W = gz;
      audio.playSfx("snap", { jitter: 0.05 });
      hud.hideFeedback();
      refreshView("none");
    }
  });
  const hud = new HudController({
    onStart: startGame,
    onSelectContract: selectContract,
    onChangeDim: changeDim,
    onChangeSplit: changeSplit,
    onSubmitCargo: submitCargo,
    onResetView: () => {
      unlockAudioOnce();
      audio.playSfx("click");
      scene.resetView();
    },
    onToggleMute: () => {
      audio.unlock();
      const nextMuted = !audio.isMuted();
      audio.setMuted(nextMuted);
      save.muted = nextMuted;
      hud.setMuted(nextMuted);
      if (!nextMuted && !bgmStarted) {
        bgmStarted = true;
        audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      persist();
    },
    onBuyUpgrade: buyUpgrade,
    onNextContract: () => {
      const nextIdx = (save.currentContractIdx + 1) % CONTRACTS.length;
      selectContract(nextIdx);
    }
  });
  hud.setMuted(save.muted);
  resetContractInputs();
  hud.renderContractOptions(save);
  await Promise.all([scene.loadAssets(), audioLoadPromise]);
  refreshView();
  hud.setReady();
  registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12e3 });
  const onResize = () => scene.resize();
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    const code = e.code;
    pressedKeys.add(code);
    if (screen === "title" && (code === "Enter" || code === "Space")) {
      e.preventDefault();
      startGame();
      return;
    }
    if (screen !== "playing") return;
    if (code === "KeyR") {
      scene.resetView();
    } else if (code === "Enter" || code === "Space") {
      e.preventDefault();
      submitCargo();
    }
  });
  window.addEventListener("keyup", (e) => {
    pressedKeys.delete(e.code);
  });
  const stepSim = (dt) => {
    if (screen === "playing") {
      if (pressedKeys.has("KeyQ") || pressedKeys.has("ArrowLeft")) {
        scene.orbitBy(1.35 * dt);
      }
      if (pressedKeys.has("KeyE") || pressedKeys.has("ArrowRight")) {
        scene.orbitBy(-1.35 * dt);
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const ax = pad.axes[0] || 0;
        if (Math.abs(ax) > 0.2) scene.orbitBy(-ax * 1.5 * dt);
        const submitPressed = Boolean(pad.buttons[0]?.pressed);
        if (submitPressed && !lastGamepadSubmit) submitCargo();
        lastGamepadSubmit = submitPressed;
        const resetPressed = Boolean(pad.buttons[3]?.pressed);
        if (resetPressed && !lastGamepadReset) scene.resetView();
        lastGamepadReset = resetPressed;
      }
    }
    scene.update(dt);
    hud.tick(dt);
    syncStateSnapshot();
  };
  window.game = {
    state: gameState,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) stepSim(dt);
      scene.render();
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    startGame,
    selectContract,
    setDims(L, W, H, which = "A") {
      const limits = getEffectiveLimits(getContract(), save.upgrades);
      const target = which === "A" ? dimsA : dimsB;
      target.L = Math.max(1, Math.min(limits.maxL, Math.round(L)));
      target.W = Math.max(1, Math.min(limits.maxW, Math.round(W)));
      target.H = Math.max(1, Math.min(limits.maxH, Math.round(H)));
      refreshView("none");
    },
    setSplitMode: changeSplit,
    submitCargo,
    resetView: () => scene.resetView(),
    toggleUpgrades: (open) => hud.toggleUpgradesModal(open)
  };
  const timer = new THREE3.Timer();
  const loop = (now) => {
    requestAnimationFrame(loop);
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.05);
    if (!paused) {
      stepSim(dt);
    }
    scene.render();
  };
  requestAnimationFrame(loop);
}
bootstrap().catch((err) => {
  console.error("Failed to boot Voxel Hull Architects:", err);
});
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9jb250cmFjdHMudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2hpcHlhcmRTY2VuZS50cyIsICIuLi9zcmMvdmFsaWRhdGlvbi50cyIsICIuLi9zcmMvc2hhZGVyV2FybXVwLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIENPTlRSQUNUUyxcbiAgREVGQVVMVF9TQVZFLFxuICBVUEdSQURFX0RFRlMsXG4gIGdldENvbXBvc2l0ZVNvbHV0aW9uLFxuICBnZXRFZmZlY3RpdmVMaW1pdHMsXG4gIGdldFBheW91dE11bHRpcGxpZXIsXG59IGZyb20gJy4vY29udHJhY3RzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBTaGlweWFyZFNjZW5lIH0gZnJvbSAnLi9zaGlweWFyZFNjZW5lJztcbmltcG9ydCB7IHZhbGlkYXRlQ29udHJhY3QgfSBmcm9tICcuL3ZhbGlkYXRpb24nO1xuaW1wb3J0IHR5cGUge1xuICBDb21wb3NpdGVTcGxpdCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFByaXNtRGltcyxcbiAgU2F2ZURhdGEsXG4gIFVwZ3JhZGVTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3ZveGVsX2h1bGxfc2F2ZV92MSc7XG5cbmNvbnN0IEFVRElPX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zaGlweWFyZC5tcDMnLFxuICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF92b3hlbF9zbmFwLndhdicsXG4gIHVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9leHRydWRlX3VwLndhdicsXG4gIGRvd246ICdhc3NldHMvYXVkaW8vc2Z4X2V4dHJ1ZGVfZG93bi53YXYnLFxuICBjcmFuZTogJ2Fzc2V0cy9hdWRpby9zZnhfY3JhbmVfbW92ZS53YXYnLFxuICBsb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9sb2NrX2luLndhdicsXG4gIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb250cmFjdF9jb21wbGV0ZS53YXYnLFxuICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Jfb3ZlcmZsb3cud2F2JyxcbiAgdXBncmFkZTogJ2Fzc2V0cy9hdWRpby9zZnhfdXBncmFkZS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2Jyxcbn07XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgY29uc3QgciA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3QgdSA9IChyLnVwZ3JhZGVzICYmIHR5cGVvZiByLnVwZ3JhZGVzID09PSAnb2JqZWN0JyA/IHIudXBncmFkZXMgOiB7fSkgYXMgUGFydGlhbDxVcGdyYWRlU3RhdGU+O1xuICBjb25zdCBpZHggPSBOdW1iZXIuaXNGaW5pdGUoci5jdXJyZW50Q29udHJhY3RJZHgpXG4gICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbihDT05UUkFDVFMubGVuZ3RoIC0gMSwgTWF0aC5mbG9vcihyLmN1cnJlbnRDb250cmFjdElkeCEpKSlcbiAgICA6IDA7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjcmVkaXRzOiBOdW1iZXIuaXNGaW5pdGUoci5jcmVkaXRzKSAmJiByLmNyZWRpdHMhID49IDAgPyBNYXRoLmZsb29yKHIuY3JlZGl0cyEpIDogMCxcbiAgICBjdXJyZW50Q29udHJhY3RJZHg6IGlkeCxcbiAgICBjb21wbGV0ZWRDb250cmFjdHM6XG4gICAgICByLmNvbXBsZXRlZENvbnRyYWN0cyAmJiB0eXBlb2Ygci5jb21wbGV0ZWRDb250cmFjdHMgPT09ICdvYmplY3QnXG4gICAgICAgID8geyAuLi5yLmNvbXBsZXRlZENvbnRyYWN0cyB9XG4gICAgICAgIDoge30sXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIGJvb21UaWVyOiBOdW1iZXIuaXNGaW5pdGUodS5ib29tVGllcikgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigyLCBNYXRoLmZsb29yKHUuYm9vbVRpZXIhKSkpIDogMCxcbiAgICAgIHdpbmNoVGllcjogTnVtYmVyLmlzRmluaXRlKHUud2luY2hUaWVyKSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDIsIE1hdGguZmxvb3IodS53aW5jaFRpZXIhKSkpIDogMCxcbiAgICAgIGh1bGxCYXlUaWVyOiBOdW1iZXIuaXNGaW5pdGUodS5odWxsQmF5VGllcilcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigyLCBNYXRoLmZsb29yKHUuaHVsbEJheVRpZXIhKSkpXG4gICAgICAgIDogMCxcbiAgICB9LFxuICAgIG11dGVkOiBCb29sZWFuKHIubXV0ZWQpLFxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBpZiAoIWNhbnZhcykgdGhyb3cgbmV3IEVycm9yKCdNaXNzaW5nICNnYW1lLWNhbnZhcycpO1xuXG4gIC8vIEVuc3VyZSBidW5kbGVkIG9mZmxpbmUgZm9udHMgYXJlIHJlYWR5XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vbi1mYXRhbFxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7IGJnbVZvbHVtZTogMC4zNCwgc2Z4Vm9sdW1lOiAwLjY1IH0pO1xuICBjb25zdCBhdWRpb0xvYWRQcm9taXNlID0gYXVkaW8ubG9hZChBVURJT19UUkFDS1MpO1xuXG4gIGNvbnN0IHNhdmVkUmF3ID0gYXdhaXQgbG9hZFN0YXRlKFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICBjb25zdCBzYXZlOiBTYXZlRGF0YSA9IGh5ZHJhdGVTYXZlKHNhdmVkUmF3KTtcbiAgaWYgKHNhdmUubXV0ZWQpIGF1ZGlvLnNldE11dGVkKHRydWUpO1xuXG4gIGxldCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgbGV0IHBhdXNlZCA9IGZhbHNlO1xuICBsZXQgYXR0ZW1wdHNPbkNvbnRyYWN0ID0gMDtcbiAgbGV0IGRpbXNBOiBQcmlzbURpbXMgPSB7IEw6IDIsIFc6IDIsIEg6IDEgfTtcbiAgbGV0IGRpbXNCOiBQcmlzbURpbXMgPSB7IEw6IDIsIFc6IDIsIEg6IDEgfTtcbiAgbGV0IHNwbGl0TW9kZTogQ29tcG9zaXRlU3BsaXQgPSAnaG9yaXpvbnRhbCc7XG4gIGxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3QgcHJlc3NlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgbGV0IGxhc3RHYW1lcGFkU3VibWl0ID0gZmFsc2U7XG4gIGxldCBsYXN0R2FtZXBhZFJlc2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgZ2V0Q29udHJhY3QgPSAoKSA9PiBDT05UUkFDVFNbc2F2ZS5jdXJyZW50Q29udHJhY3RJZHhdID8/IENPTlRSQUNUU1swXTtcblxuICBjb25zdCB1bmxvY2tBdWRpb09uY2UgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCFiZ21TdGFydGVkICYmICFzYXZlLm11dGVkKSB7XG4gICAgICBiZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgcmVzZXRDb250cmFjdElucHV0cyA9ICgpID0+IHtcbiAgICBjb25zdCBjdCA9IGdldENvbnRyYWN0KCk7XG4gICAgYXR0ZW1wdHNPbkNvbnRyYWN0ID0gMDtcbiAgICBpZiAoY3QubW9kZSA9PT0gJ3NpbmdsZScpIHtcbiAgICAgIGRpbXNBID0geyBMOiBNYXRoLm1pbigyLCBjdC5tYXhMKSwgVzogTWF0aC5taW4oMiwgY3QubWF4VyksIEg6IDEgfTtcbiAgICAgIGRpbXNCID0geyBMOiAxLCBXOiAxLCBIOiAxIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIHNwbGl0TW9kZSA9IGN0LmNvbXBvc2l0ZT8uc3RlcHBlZCA/ICd2ZXJ0aWNhbCcgOiAnaG9yaXpvbnRhbCc7XG4gICAgICBjb25zdCBzb2wgPSBnZXRDb21wb3NpdGVTb2x1dGlvbihjdCwgc3BsaXRNb2RlKTtcbiAgICAgIC8vIFN0YXJ0IHNsaWdodGx5IHVuZGVyc2l6ZWQgc28gdGhlIHBsYXllciBhY3RpdmVseSBidWlsZHMgJiB2ZXJpZmllcyB0aGUgY29tcG9zaXRlIHByaXNtc1xuICAgICAgZGltc0EgPSB7XG4gICAgICAgIEw6IE1hdGgubWF4KDEsIHNvbC50YXJnZXRBLkwgLSAxKSxcbiAgICAgICAgVzogTWF0aC5tYXgoMSwgc29sLnRhcmdldEEuVyksXG4gICAgICAgIEg6IE1hdGgubWF4KDEsIHNvbC50YXJnZXRBLkggLSAxKSxcbiAgICAgIH07XG4gICAgICBkaW1zQiA9IHtcbiAgICAgICAgTDogTWF0aC5tYXgoMSwgc29sLnRhcmdldEIuTCksXG4gICAgICAgIFc6IE1hdGgubWF4KDEsIHNvbC50YXJnZXRCLlcgLSAxKSxcbiAgICAgICAgSDogTWF0aC5tYXgoMSwgc29sLnRhcmdldEIuSCAtIDEpLFxuICAgICAgfTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgY29tcHV0ZUJ1aWx0Vm9sdW1lID0gKCkgPT4ge1xuICAgIGNvbnN0IGN0ID0gZ2V0Q29udHJhY3QoKTtcbiAgICBpZiAoY3QubW9kZSA9PT0gJ3NpbmdsZScpIHJldHVybiBkaW1zQS5MICogZGltc0EuVyAqIGRpbXNBLkg7XG4gICAgcmV0dXJuIGRpbXNBLkwgKiBkaW1zQS5XICogZGltc0EuSCArIGRpbXNCLkwgKiBkaW1zQi5XICogZGltc0IuSDtcbiAgfTtcblxuICBjb25zdCBnYW1lU3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90ID0ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogc2F2ZS5jcmVkaXRzLFxuICAgIGxpdmVzOiAzLFxuICAgIHBsYXllcjogeyB4OiAwLCB5OiAwLCB6OiAwIH0sXG4gICAgY29udHJhY3RJZDogZ2V0Q29udHJhY3QoKS5pZCxcbiAgICBjb250cmFjdE1vZGU6IGdldENvbnRyYWN0KCkubW9kZSxcbiAgICB0YXJnZXRWb2x1bWU6IGdldENvbnRyYWN0KCkudGFyZ2V0Vm9sdW1lLFxuICAgIGJ1aWx0Vm9sdW1lOiA0LFxuICAgIGNyZWRpdHM6IHNhdmUuY3JlZGl0cyxcbiAgICBjcmFuZUJ1c3k6IGZhbHNlLFxuICAgIGRpbXNBOiB7IC4uLmRpbXNBIH0sXG4gICAgZGltc0I6IHsgLi4uZGltc0IgfSxcbiAgICBzcGxpdE1vZGUsXG4gIH07XG5cbiAgY29uc3Qgc3luY1N0YXRlU25hcHNob3QgPSAoKSA9PiB7XG4gICAgY29uc3QgY3QgPSBnZXRDb250cmFjdCgpO1xuICAgIGdhbWVTdGF0ZS5zY3JlZW4gPSBzY3JlZW47XG4gICAgZ2FtZVN0YXRlLnNjb3JlID0gc2F2ZS5jcmVkaXRzO1xuICAgIGdhbWVTdGF0ZS5jcmVkaXRzID0gc2F2ZS5jcmVkaXRzO1xuICAgIGdhbWVTdGF0ZS5jb250cmFjdElkID0gY3QuaWQ7XG4gICAgZ2FtZVN0YXRlLmNvbnRyYWN0TW9kZSA9IGN0Lm1vZGU7XG4gICAgZ2FtZVN0YXRlLnRhcmdldFZvbHVtZSA9IGN0LnRhcmdldFZvbHVtZTtcbiAgICBnYW1lU3RhdGUuYnVpbHRWb2x1bWUgPSBjb21wdXRlQnVpbHRWb2x1bWUoKTtcbiAgICBnYW1lU3RhdGUuY3JhbmVCdXN5ID0gc2NlbmUuaXNDcmFuZUJ1c3koKTtcbiAgICBnYW1lU3RhdGUuZGltc0EgPSB7IC4uLmRpbXNBIH07XG4gICAgZ2FtZVN0YXRlLmRpbXNCID0geyAuLi5kaW1zQiB9O1xuICAgIGdhbWVTdGF0ZS5zcGxpdE1vZGUgPSBzcGxpdE1vZGU7XG4gIH07XG5cbiAgY29uc3QgcGVyc2lzdCA9ICgpID0+IHtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgc2F2ZSk7XG4gIH07XG5cbiAgY29uc3QgcmVmcmVzaFZpZXcgPSAoZng6ICdub25lJyB8ICdhaXJfcG9ja2V0JyB8ICdvdmVybGFwJyB8ICdvdmVyZmxvdycgfCAnZXhhY3QnID0gJ25vbmUnKSA9PiB7XG4gICAgY29uc3QgY3QgPSBnZXRDb250cmFjdCgpO1xuICAgIGNvbnN0IGxpbWl0cyA9IGdldEVmZmVjdGl2ZUxpbWl0cyhjdCwgc2F2ZS51cGdyYWRlcyk7XG4gICAgc2NlbmUuYXBwbHlVcGdyYWRlc1Zpc3VhbChzYXZlLnVwZ3JhZGVzKTtcbiAgICBzY2VuZS5zeW5jSG9sZChjdCwgbGltaXRzLCBkaW1zQSwgZGltc0IsIHNwbGl0TW9kZSwgZngpO1xuICAgIGh1ZC51cGRhdGVIdWQoY3QsIHNhdmUsIGRpbXNBLCBkaW1zQiwgc3BsaXRNb2RlKTtcbiAgICBzeW5jU3RhdGVTbmFwc2hvdCgpO1xuICB9O1xuXG4gIGNvbnN0IHN0YXJ0R2FtZSA9ICgpID0+IHtcbiAgICB1bmxvY2tBdWRpb09uY2UoKTtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHNjZW5lLnNldFRpdGxlTW9kZShmYWxzZSk7XG4gICAgICBodWQuc2hvd0dhbWVwbGF5KCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgcmVmcmVzaFZpZXcoKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgc2VsZWN0Q29udHJhY3QgPSAoaW5kZXg6IG51bWJlcikgPT4ge1xuICAgIGlmIChzY2VuZS5pc0NyYW5lQnVzeSgpKSByZXR1cm47XG4gICAgdW5sb2NrQXVkaW9PbmNlKCk7XG4gICAgc2F2ZS5jdXJyZW50Q29udHJhY3RJZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihDT05UUkFDVFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICByZXNldENvbnRyYWN0SW5wdXRzKCk7XG4gICAgaHVkLmhpZGVGZWVkYmFjaygpO1xuICAgIGh1ZC5yZW5kZXJDb250cmFjdE9wdGlvbnMoc2F2ZSk7XG4gICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICByZWZyZXNoVmlldygpO1xuICAgIHBlcnNpc3QoKTtcbiAgfTtcblxuICBjb25zdCBjaGFuZ2VEaW0gPSAod2hpY2g6ICdBJyB8ICdCJywgYXhpczogJ0wnIHwgJ1cnIHwgJ0gnLCB2YWx1ZTogbnVtYmVyKSA9PiB7XG4gICAgaWYgKHNjZW5lLmlzQ3JhbmVCdXN5KCkpIHJldHVybjtcbiAgICB1bmxvY2tBdWRpb09uY2UoKTtcbiAgICBjb25zdCBjdCA9IGdldENvbnRyYWN0KCk7XG4gICAgY29uc3QgbGltaXRzID0gZ2V0RWZmZWN0aXZlTGltaXRzKGN0LCBzYXZlLnVwZ3JhZGVzKTtcbiAgICBjb25zdCBtYXhNYXAgPSB7IEw6IGxpbWl0cy5tYXhMLCBXOiBsaW1pdHMubWF4VywgSDogbGltaXRzLm1heEggfTtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMSwgTWF0aC5taW4obWF4TWFwW2F4aXNdLCBNYXRoLnJvdW5kKHZhbHVlKSkpO1xuICAgIGNvbnN0IHRhcmdldCA9IHdoaWNoID09PSAnQScgPyBkaW1zQSA6IGRpbXNCO1xuICAgIGNvbnN0IHByZXYgPSB0YXJnZXRbYXhpc107XG4gICAgaWYgKHByZXYgPT09IGNsYW1wZWQpIHJldHVybjtcbiAgICB0YXJnZXRbYXhpc10gPSBjbGFtcGVkO1xuXG4gICAgaWYgKGF4aXMgPT09ICdIJykge1xuICAgICAgYXVkaW8ucGxheVNmeChjbGFtcGVkID4gcHJldiA/ICd1cCcgOiAnZG93bicsIHsgaml0dGVyOiAwLjA0IH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdzbmFwJywgeyBqaXR0ZXI6IDAuMDUgfSk7XG4gICAgfVxuICAgIGh1ZC5oaWRlRmVlZGJhY2soKTtcbiAgICByZWZyZXNoVmlldygnbm9uZScpO1xuICB9O1xuXG4gIGNvbnN0IGNoYW5nZVNwbGl0ID0gKG1vZGU6IENvbXBvc2l0ZVNwbGl0KSA9PiB7XG4gICAgaWYgKHNjZW5lLmlzQ3JhbmVCdXN5KCkpIHJldHVybjtcbiAgICB1bmxvY2tBdWRpb09uY2UoKTtcbiAgICBjb25zdCBjdCA9IGdldENvbnRyYWN0KCk7XG4gICAgaWYgKGN0LmNvbXBvc2l0ZT8uc3RlcHBlZCkgcmV0dXJuO1xuICAgIHNwbGl0TW9kZSA9IG1vZGU7XG4gICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICBodWQuaGlkZUZlZWRiYWNrKCk7XG4gICAgcmVmcmVzaFZpZXcoJ25vbmUnKTtcbiAgfTtcblxuICBjb25zdCBzdWJtaXRDYXJnbyA9ICgpID0+IHtcbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycgfHwgc2NlbmUuaXNDcmFuZUJ1c3koKSkgcmV0dXJuO1xuICAgIHVubG9ja0F1ZGlvT25jZSgpO1xuICAgIGNvbnN0IGN0ID0gZ2V0Q29udHJhY3QoKTtcbiAgICBjb25zdCByZXN1bHQgPSB2YWxpZGF0ZUNvbnRyYWN0KGN0LCBkaW1zQSwgZGltc0IsIHNwbGl0TW9kZSk7XG4gICAgYXR0ZW1wdHNPbkNvbnRyYWN0ICs9IDE7XG5cbiAgICBodWQuc2V0Q3JhbmVCdXN5KHRydWUpO1xuICAgIGh1ZC5oaWRlRmVlZGJhY2soKTtcbiAgICBzeW5jU3RhdGVTbmFwc2hvdCgpO1xuXG4gICAgc2NlbmUucGxheUNyYW5lTG9hZChyZXN1bHQsIHtcbiAgICAgIG9uQ3JhbmVTdGFydDogKCkgPT4ge1xuICAgICAgICBhdWRpby5wbGF5U2Z4KCdjcmFuZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgfSxcbiAgICAgIG9uSW1wYWN0OiAocmVzKSA9PiB7XG4gICAgICAgIGh1ZC5zaG93RmVlZGJhY2socmVzKTtcbiAgICAgICAgaWYgKHJlcy5zdGF0dXMgPT09ICdleGFjdCcpIHtcbiAgICAgICAgICBhdWRpby5wbGF5U2Z4KCdsb2NrJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYXVkaW8ucGxheVNmeCgnZXJyb3InKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6IChyZXMpID0+IHtcbiAgICAgICAgaHVkLnNldENyYW5lQnVzeShmYWxzZSk7XG4gICAgICAgIHN5bmNTdGF0ZVNuYXBzaG90KCk7XG4gICAgICAgIGlmIChyZXMuc3RhdHVzID09PSAnZXhhY3QnKSB7XG4gICAgICAgICAgYXVkaW8ucGxheVNmeCgnY29tcGxldGUnKTtcbiAgICAgICAgICBjb25zdCBzdGFycyA9IGF0dGVtcHRzT25Db250cmFjdCA8PSAxID8gMyA6IGF0dGVtcHRzT25Db250cmFjdCA9PT0gMiA/IDIgOiAxO1xuICAgICAgICAgIGNvbnN0IHByZXZTdGFycyA9IHNhdmUuY29tcGxldGVkQ29udHJhY3RzW2N0LmlkXSB8fCAwO1xuICAgICAgICAgIHNhdmUuY29tcGxldGVkQ29udHJhY3RzW2N0LmlkXSA9IE1hdGgubWF4KHByZXZTdGFycywgc3RhcnMpO1xuXG4gICAgICAgICAgY29uc3QgbXVsdCA9IGdldFBheW91dE11bHRpcGxpZXIoc2F2ZS51cGdyYWRlcyk7XG4gICAgICAgICAgY29uc3QgZWFybmVkID0gTWF0aC5yb3VuZChjdC5yZXdhcmRDcmVkaXRzICogbXVsdCAqIChwcmV2U3RhcnMgPiAwID8gMC41IDogMS4wKSk7XG4gICAgICAgICAgc2F2ZS5jcmVkaXRzICs9IGVhcm5lZDtcblxuICAgICAgICAgIGh1ZC5yZW5kZXJDb250cmFjdE9wdGlvbnMoc2F2ZSk7XG4gICAgICAgICAgaHVkLnVwZGF0ZUh1ZChjdCwgc2F2ZSwgZGltc0EsIGRpbXNCLCBzcGxpdE1vZGUpO1xuICAgICAgICAgIHN5bmNTdGF0ZVNuYXBzaG90KCk7XG4gICAgICAgICAgcGVyc2lzdCgpO1xuXG4gICAgICAgICAgY29uc3QgaGFzTmV4dCA9IHNhdmUuY3VycmVudENvbnRyYWN0SWR4IDwgQ09OVFJBQ1RTLmxlbmd0aCAtIDE7XG4gICAgICAgICAgaHVkLnNob3dDb250cmFjdENvbXBsZXRlKGN0LCByZXMsIGVhcm5lZCwgc3RhcnMsIGhhc05leHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuICB9O1xuXG4gIGNvbnN0IGJ1eVVwZ3JhZGUgPSAoa2V5OiBrZXlvZiBVcGdyYWRlU3RhdGUpID0+IHtcbiAgICB1bmxvY2tBdWRpb09uY2UoKTtcbiAgICBjb25zdCBkZWYgPSBVUEdSQURFX0RFRlMuZmluZCgodSkgPT4gdS5rZXkgPT09IGtleSk7XG4gICAgaWYgKCFkZWYpIHJldHVybjtcbiAgICBjb25zdCB0aWVyID0gc2F2ZS51cGdyYWRlc1trZXldO1xuICAgIGlmICh0aWVyID49IGRlZi5tYXhUaWVyKSByZXR1cm47XG4gICAgY29uc3QgY29zdCA9IGRlZi5jb3N0c1t0aWVyXTtcbiAgICBpZiAoc2F2ZS5jcmVkaXRzIDwgY29zdCkgcmV0dXJuO1xuXG4gICAgc2F2ZS5jcmVkaXRzIC09IGNvc3Q7XG4gICAgc2F2ZS51cGdyYWRlc1trZXldID0gdGllciArIDE7XG4gICAgYXVkaW8ucGxheVNmeCgndXBncmFkZScpO1xuICAgIHJlZnJlc2hWaWV3KCk7XG4gICAgcGVyc2lzdCgpO1xuICB9O1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IFNoaXB5YXJkU2NlbmUoY2FudmFzLCAoZ3gsIGd6KSA9PiB7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNjZW5lLmlzQ3JhbmVCdXN5KCkpIHJldHVybjtcbiAgICBjb25zdCBjdCA9IGdldENvbnRyYWN0KCk7XG4gICAgaWYgKGN0Lm1vZGUgPT09ICdzaW5nbGUnKSB7XG4gICAgICB1bmxvY2tBdWRpb09uY2UoKTtcbiAgICAgIGRpbXNBLkwgPSBneDtcbiAgICAgIGRpbXNBLlcgPSBnejtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ3NuYXAnLCB7IGppdHRlcjogMC4wNSB9KTtcbiAgICAgIGh1ZC5oaWRlRmVlZGJhY2soKTtcbiAgICAgIHJlZnJlc2hWaWV3KCdub25lJyk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydDogc3RhcnRHYW1lLFxuICAgIG9uU2VsZWN0Q29udHJhY3Q6IHNlbGVjdENvbnRyYWN0LFxuICAgIG9uQ2hhbmdlRGltOiBjaGFuZ2VEaW0sXG4gICAgb25DaGFuZ2VTcGxpdDogY2hhbmdlU3BsaXQsXG4gICAgb25TdWJtaXRDYXJnbzogc3VibWl0Q2FyZ28sXG4gICAgb25SZXNldFZpZXc6ICgpID0+IHtcbiAgICAgIHVubG9ja0F1ZGlvT25jZSgpO1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHNjZW5lLnJlc2V0VmlldygpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IG5leHRNdXRlZCA9ICFhdWRpby5pc011dGVkKCk7XG4gICAgICBhdWRpby5zZXRNdXRlZChuZXh0TXV0ZWQpO1xuICAgICAgc2F2ZS5tdXRlZCA9IG5leHRNdXRlZDtcbiAgICAgIGh1ZC5zZXRNdXRlZChuZXh0TXV0ZWQpO1xuICAgICAgaWYgKCFuZXh0TXV0ZWQgJiYgIWJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQwMCB9KTtcbiAgICAgIH1cbiAgICAgIHBlcnNpc3QoKTtcbiAgICB9LFxuICAgIG9uQnV5VXBncmFkZTogYnV5VXBncmFkZSxcbiAgICBvbk5leHRDb250cmFjdDogKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dElkeCA9IChzYXZlLmN1cnJlbnRDb250cmFjdElkeCArIDEpICUgQ09OVFJBQ1RTLmxlbmd0aDtcbiAgICAgIHNlbGVjdENvbnRyYWN0KG5leHRJZHgpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGh1ZC5zZXRNdXRlZChzYXZlLm11dGVkKTtcbiAgcmVzZXRDb250cmFjdElucHV0cygpO1xuICBodWQucmVuZGVyQ29udHJhY3RPcHRpb25zKHNhdmUpO1xuXG4gIC8vIExvYWQgM0QgR0xCIGFzc2V0cyArIHdhcm11cCBXZWJHTDIgc2hhZGVycyArIGF1ZGlvXG4gIGF3YWl0IFByb21pc2UuYWxsKFtzY2VuZS5sb2FkQXNzZXRzKCksIGF1ZGlvTG9hZFByb21pc2VdKTtcbiAgcmVmcmVzaFZpZXcoKTtcbiAgaHVkLnNldFJlYWR5KCk7XG5cbiAgLy8gQXV0by1zYXZlIG9uIHRhYiBjbG9zZSAvIHBlcmlvZGljXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogc2F2ZSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcblxuICAvLyBSZXNpemUgbGlzdGVuZXJcbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiBzY2VuZS5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLnRhcmdldCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgfHwgZS50YXJnZXQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGNvZGUgPSBlLmNvZGU7XG4gICAgcHJlc3NlZEtleXMuYWRkKGNvZGUpO1xuICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScgJiYgKGNvZGUgPT09ICdFbnRlcicgfHwgY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAoY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICBzY2VuZS5yZXNldFZpZXcoKTtcbiAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdFbnRlcicgfHwgY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3VibWl0Q2FyZ28oKTtcbiAgICB9XG4gIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5dXAnLCAoZSkgPT4ge1xuICAgIHByZXNzZWRLZXlzLmRlbGV0ZShlLmNvZGUpO1xuICB9KTtcblxuICAvLyBGaXhlZC1zdGVwIHNpbXVsYXRpb24gdGlja1xuICBjb25zdCBzdGVwU2ltID0gKGR0OiBudW1iZXIpID0+IHtcbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmIChwcmVzc2VkS2V5cy5oYXMoJ0tleVEnKSB8fCBwcmVzc2VkS2V5cy5oYXMoJ0Fycm93TGVmdCcpKSB7XG4gICAgICAgIHNjZW5lLm9yYml0QnkoMS4zNSAqIGR0KTtcbiAgICAgIH1cbiAgICAgIGlmIChwcmVzc2VkS2V5cy5oYXMoJ0tleUUnKSB8fCBwcmVzc2VkS2V5cy5oYXMoJ0Fycm93UmlnaHQnKSkge1xuICAgICAgICBzY2VuZS5vcmJpdEJ5KC0xLjM1ICogZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmdcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICAgIGlmIChwYWQpIHtcbiAgICAgICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSB8fCAwO1xuICAgICAgICBpZiAoTWF0aC5hYnMoYXgpID4gMC4yKSBzY2VuZS5vcmJpdEJ5KC1heCAqIDEuNSAqIGR0KTtcbiAgICAgICAgY29uc3Qgc3VibWl0UHJlc3NlZCA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgICAgICBpZiAoc3VibWl0UHJlc3NlZCAmJiAhbGFzdEdhbWVwYWRTdWJtaXQpIHN1Ym1pdENhcmdvKCk7XG4gICAgICAgIGxhc3RHYW1lcGFkU3VibWl0ID0gc3VibWl0UHJlc3NlZDtcblxuICAgICAgICBjb25zdCByZXNldFByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKTtcbiAgICAgICAgaWYgKHJlc2V0UHJlc3NlZCAmJiAhbGFzdEdhbWVwYWRSZXNldCkgc2NlbmUucmVzZXRWaWV3KCk7XG4gICAgICAgIGxhc3RHYW1lcGFkUmVzZXQgPSByZXNldFByZXNzZWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgc2NlbmUudXBkYXRlKGR0KTtcbiAgICBodWQudGljayhkdCk7XG4gICAgc3luY1N0YXRlU25hcHNob3QoKTtcbiAgfTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IGdhbWVTdGF0ZSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykgc3RlcFNpbShkdCk7XG4gICAgICBzY2VuZS5yZW5kZXIoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lLFxuICAgIHNlbGVjdENvbnRyYWN0LFxuICAgIHNldERpbXMoTDogbnVtYmVyLCBXOiBudW1iZXIsIEg6IG51bWJlciwgd2hpY2g6ICdBJyB8ICdCJyA9ICdBJykge1xuICAgICAgY29uc3QgbGltaXRzID0gZ2V0RWZmZWN0aXZlTGltaXRzKGdldENvbnRyYWN0KCksIHNhdmUudXBncmFkZXMpO1xuICAgICAgY29uc3QgdGFyZ2V0ID0gd2hpY2ggPT09ICdBJyA/IGRpbXNBIDogZGltc0I7XG4gICAgICB0YXJnZXQuTCA9IE1hdGgubWF4KDEsIE1hdGgubWluKGxpbWl0cy5tYXhMLCBNYXRoLnJvdW5kKEwpKSk7XG4gICAgICB0YXJnZXQuVyA9IE1hdGgubWF4KDEsIE1hdGgubWluKGxpbWl0cy5tYXhXLCBNYXRoLnJvdW5kKFcpKSk7XG4gICAgICB0YXJnZXQuSCA9IE1hdGgubWF4KDEsIE1hdGgubWluKGxpbWl0cy5tYXhILCBNYXRoLnJvdW5kKEgpKSk7XG4gICAgICByZWZyZXNoVmlldygnbm9uZScpO1xuICAgIH0sXG4gICAgc2V0U3BsaXRNb2RlOiBjaGFuZ2VTcGxpdCxcbiAgICBzdWJtaXRDYXJnbyxcbiAgICByZXNldFZpZXc6ICgpID0+IHNjZW5lLnJlc2V0VmlldygpLFxuICAgIHRvZ2dsZVVwZ3JhZGVzOiAob3Blbj86IGJvb2xlYW4pID0+IGh1ZC50b2dnbGVVcGdyYWRlc01vZGFsKG9wZW4pLFxuICB9O1xuXG4gIC8vIE1haW4gcmVuZGVyIGxvb3Agd2l0aCBUSFJFRS5UaW1lclxuICBjb25zdCB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuICBjb25zdCBsb29wID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuICAgIHRpbWVyLnVwZGF0ZShub3cpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4odGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG4gICAgaWYgKCFwYXVzZWQpIHtcbiAgICAgIHN0ZXBTaW0oZHQpO1xuICAgIH1cbiAgICBzY2VuZS5yZW5kZXIoKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxuXG5ib290c3RyYXAoKS5jYXRjaCgoZXJyKSA9PiB7XG4gIGNvbnNvbGUuZXJyb3IoJ0ZhaWxlZCB0byBib290IFZveGVsIEh1bGwgQXJjaGl0ZWN0czonLCBlcnIpO1xufSk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHsgQ29tcG9zaXRlU3BsaXQsIENvbnRyYWN0RGVmLCBQcmlzbURpbXMsIFNhdmVEYXRhLCBVcGdyYWRlU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNyZWRpdHM6IDAsXG4gIGN1cnJlbnRDb250cmFjdElkeDogMCxcbiAgY29tcGxldGVkQ29udHJhY3RzOiB7fSxcbiAgdXBncmFkZXM6IHtcbiAgICBib29tVGllcjogMCxcbiAgICB3aW5jaFRpZXI6IDAsXG4gICAgaHVsbEJheVRpZXI6IDAsXG4gIH0sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZURlZiB7XG4gIGtleToga2V5b2YgVXBncmFkZVN0YXRlO1xuICBuYW1lOiBzdHJpbmc7XG4gIG1heFRpZXI6IG51bWJlcjtcbiAgY29zdHM6IG51bWJlcltdO1xuICBkZXNjcmlwdGlvbnM6IHN0cmluZ1tdO1xufVxuXG5leHBvcnQgY29uc3QgVVBHUkFERV9ERUZTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBrZXk6ICdib29tVGllcicsXG4gICAgbmFtZTogJ0V4dGVuZGVkIEdhbnRyeSBCb29tJyxcbiAgICBtYXhUaWVyOiAyLFxuICAgIGNvc3RzOiBbMTgwLCAzNDBdLFxuICAgIGRlc2NyaXB0aW9uczogW1xuICAgICAgJ1VubG9ja3MgKzEgQmFzZSBMZW5ndGggJiBXaWR0aCBjbGVhcmFuY2UnLFxuICAgICAgJ1VubG9ja3MgKzIgQmFzZSBMZW5ndGggJiBXaWR0aCBjbGVhcmFuY2UnLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBrZXk6ICd3aW5jaFRpZXInLFxuICAgIG5hbWU6ICdIaWdoLUxpZnQgV2luY2gnLFxuICAgIG1heFRpZXI6IDIsXG4gICAgY29zdHM6IFsxNjAsIDMyMF0sXG4gICAgZGVzY3JpcHRpb25zOiBbXG4gICAgICAnVW5sb2NrcyArMSBDb250YWluZXIgTGF5ZXIgaGVpZ2h0IGxpbWl0JyxcbiAgICAgICdVbmxvY2tzICsyIENvbnRhaW5lciBMYXllciBoZWlnaHQgbGltaXQnLFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdodWxsQmF5VGllcicsXG4gICAgbmFtZTogJ01vZHVsYXIgSHVsbCBCYXknLFxuICAgIG1heFRpZXI6IDIsXG4gICAgY29zdHM6IFsyMDAsIDM4MF0sXG4gICAgZGVzY3JpcHRpb25zOiBbXG4gICAgICAnKzI1JSBDb250cmFjdCBDcmVkaXRzICYgZ29sZGVuIGh1bGwgdHJpbScsXG4gICAgICAnKzUwJSBDb250cmFjdCBDcmVkaXRzICYgZmxhZ3NoaXAgY3JhbmUgYmVhY29uJyxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPTlRSQUNUUzogQ29udHJhY3REZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNvZGU6ICdDLTAxJyxcbiAgICB0aXRsZTogJ0NvYXN0YWwgU2h1dHRsZScsXG4gICAgbW9kZTogJ3NpbmdsZScsXG4gICAgdGFyZ2V0Vm9sdW1lOiAxMixcbiAgICBtYXhMOiA0LFxuICAgIG1heFc6IDMsXG4gICAgbWF4SDogMyxcbiAgICByZXdhcmRDcmVkaXRzOiAxMjAsXG4gICAgYnJpZWY6ICdQYWNrIDEyIGN1YmljIHVuaXRzIGludG8gdGhlIGhvbGQuIE11bHRpcGx5IEJhc2UgKEwgXHUwMEQ3IFcpIGJ5IEhlaWdodCAoSCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIGNvZGU6ICdDLTAyJyxcbiAgICB0aXRsZTogJ0hhcmJvciBGZWVkZXInLFxuICAgIG1vZGU6ICdzaW5nbGUnLFxuICAgIHRhcmdldFZvbHVtZTogMjQsXG4gICAgbWF4TDogNCxcbiAgICBtYXhXOiA0LFxuICAgIG1heEg6IDMsXG4gICAgcmV3YXJkQ3JlZGl0czogMTUwLFxuICAgIGJyaWVmOiAnQnVpbGQgYSAyNCB1XHUwMEIzIGNvbnRhaW5lciBibG9jayB3aXRoaW4gdGhlIDQgXHUwMEQ3IDQgXHUwMEQ3IDMgaHVsbCBsaW1pdHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGNvZGU6ICdDLTAzJyxcbiAgICB0aXRsZTogJ0Jhc2UtTG9ja2VkIEJhcmdlJyxcbiAgICBtb2RlOiAnc2luZ2xlJyxcbiAgICB0YXJnZXRWb2x1bWU6IDM2LFxuICAgIG1heEw6IDYsXG4gICAgbWF4VzogNCxcbiAgICBtYXhIOiA0LFxuICAgIHJld2FyZENyZWRpdHM6IDE4MCxcbiAgICBicmllZjogJ1VzZSBWID0gQiBcdTAwRDcgSDogc2V0IEJhc2UgQXJlYSBCID0gMTIgdVx1MDBCMiwgdGhlbiBleHRydWRlIHVwd2FyZCB0byByZWFjaCAzNiB1XHUwMEIzLicsXG4gICAgc3BlY2lhbENvbnN0cmFpbnQ6IHtcbiAgICAgIHR5cGU6ICdleGFjdEJhc2UnLFxuICAgICAgdmFsdWU6IDEyLFxuICAgICAgbGFiZWw6ICdCYXNlIEIgPSAxMiB1XHUwMEIyJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ0MtMDQnLFxuICAgIHRpdGxlOiAnQ2hhbm5lbCBGcmVpZ2h0ZXInLFxuICAgIG1vZGU6ICdzaW5nbGUnLFxuICAgIHRhcmdldFZvbHVtZTogNDgsXG4gICAgbWF4TDogNixcbiAgICBtYXhXOiA0LFxuICAgIG1heEg6IDQsXG4gICAgcmV3YXJkQ3JlZGl0czogMjEwLFxuICAgIGJyaWVmOiAnUGFjayBleGFjdGx5IDQ4IGN1YmljIHVuaXRzIHdpdGggemVybyBvdmVyZmxvdyBvciBhaXIgcG9ja2V0cy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgY29kZTogJ0MtMDUnLFxuICAgIHRpdGxlOiAnTC1CYXkgRG9ja21hc3RlcicsXG4gICAgbW9kZTogJ2NvbXBvc2l0ZScsXG4gICAgdGFyZ2V0Vm9sdW1lOiAzMixcbiAgICBtYXhMOiA1LFxuICAgIG1heFc6IDQsXG4gICAgbWF4SDogMyxcbiAgICByZXdhcmRDcmVkaXRzOiAyNDAsXG4gICAgYnJpZWY6ICdEZWNvbXBvc2UgdGhlIEwtc2hhcGVkIGhvbGQgaW50byBQcmlzbSBBICsgUHJpc20gQiB3aXRoIHplcm8gb3ZlcmxhcCB0byBwYWNrIDMyIHVcdTAwQjMuJyxcbiAgICBjb21wb3NpdGU6IHtcbiAgICAgIG91dGVyTDogNSxcbiAgICAgIG91dGVyVzogNCxcbiAgICAgIGN1dEw6IDIsXG4gICAgICBjdXRXOiAyLFxuICAgICAgaGVpZ2h0QTogMixcbiAgICAgIGhlaWdodEI6IDIsXG4gICAgICBzdGVwcGVkOiBmYWxzZSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgY29kZTogJ0MtMDYnLFxuICAgIHRpdGxlOiAnVGFsbC1TdGFjayBDYXJyaWVyJyxcbiAgICBtb2RlOiAnc2luZ2xlJyxcbiAgICB0YXJnZXRWb2x1bWU6IDYwLFxuICAgIG1heEw6IDYsXG4gICAgbWF4VzogNSxcbiAgICBtYXhIOiA0LFxuICAgIHJld2FyZENyZWRpdHM6IDI1MCxcbiAgICBicmllZjogJ1N0YWNrIGV4YWN0bHkgNCBsYXllcnMgaGlnaCAoSCA9IDQpIHRvIHJlYWNoIDYwIGN1YmljIHVuaXRzLicsXG4gICAgc3BlY2lhbENvbnN0cmFpbnQ6IHtcbiAgICAgIHR5cGU6ICdleGFjdEhlaWdodCcsXG4gICAgICB2YWx1ZTogNCxcbiAgICAgIGxhYmVsOiAnSGVpZ2h0IEggPSA0JyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgY29kZTogJ0MtMDcnLFxuICAgIHRpdGxlOiAnQ29ybmVyIEJ1bGtoZWFkJyxcbiAgICBtb2RlOiAnY29tcG9zaXRlJyxcbiAgICB0YXJnZXRWb2x1bWU6IDU0LFxuICAgIG1heEw6IDYsXG4gICAgbWF4VzogNCxcbiAgICBtYXhIOiA0LFxuICAgIHJld2FyZENyZWRpdHM6IDI4MCxcbiAgICBicmllZjogJ1NsaWNlIHRoZSA2IFx1MDBENyA0IEwtaHVsbCAoMyBcdTAwRDcgMiBjdXRvdXQpIGludG8gdHdvIHByaXNtcywgMyBsYXllcnMgdGFsbCwgZm9yIDU0IHVcdTAwQjMuJyxcbiAgICBjb21wb3NpdGU6IHtcbiAgICAgIG91dGVyTDogNixcbiAgICAgIG91dGVyVzogNCxcbiAgICAgIGN1dEw6IDMsXG4gICAgICBjdXRXOiAyLFxuICAgICAgaGVpZ2h0QTogMyxcbiAgICAgIGhlaWdodEI6IDMsXG4gICAgICBzdGVwcGVkOiBmYWxzZSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgY29kZTogJ0MtMDgnLFxuICAgIHRpdGxlOiAnRGVlcC1TZWEgUGFuYW1heCcsXG4gICAgbW9kZTogJ3NpbmdsZScsXG4gICAgdGFyZ2V0Vm9sdW1lOiA3MixcbiAgICBtYXhMOiA2LFxuICAgIG1heFc6IDQsXG4gICAgbWF4SDogNCxcbiAgICByZXdhcmRDcmVkaXRzOiAzMDAsXG4gICAgYnJpZWY6ICdGaWxsIHRoZSBoZWF2eSBQYW5hbWF4IGNhcmdvIGJheSB3aXRoIGV4YWN0bHkgNzIgY3ViaWMgdW5pdHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA5LFxuICAgIGNvZGU6ICdDLTA5JyxcbiAgICB0aXRsZTogJ1N0ZXBwZWQgVHdpbi1XaW5nJyxcbiAgICBtb2RlOiAnY29tcG9zaXRlJyxcbiAgICB0YXJnZXRWb2x1bWU6IDQ0LFxuICAgIG1heEw6IDYsXG4gICAgbWF4VzogNCxcbiAgICBtYXhIOiA0LFxuICAgIHJld2FyZENyZWRpdHM6IDMzMCxcbiAgICBicmllZjogJ1N0ZXBwZWQgY29tcG9zaXRlIGhvbGQhIE1haW4gYmF5IGlzIDMgbGF5ZXJzIGhpZ2ggYW5kIHNpZGUgd2luZyBpcyAyIGxheWVycyBoaWdoICg0NCB1XHUwMEIzKS4nLFxuICAgIGNvbXBvc2l0ZToge1xuICAgICAgb3V0ZXJMOiA2LFxuICAgICAgb3V0ZXJXOiA0LFxuICAgICAgY3V0TDogMixcbiAgICAgIGN1dFc6IDIsXG4gICAgICBoZWlnaHRBOiAzLFxuICAgICAgaGVpZ2h0QjogMixcbiAgICAgIHN0ZXBwZWQ6IHRydWUsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAxMCxcbiAgICBjb2RlOiAnQy0xMCcsXG4gICAgdGl0bGU6ICdNZWdhc2hpcCBMZXZpYXRoYW4nLFxuICAgIG1vZGU6ICdjb21wb3NpdGUnLFxuICAgIHRhcmdldFZvbHVtZTogODQsXG4gICAgbWF4TDogNixcbiAgICBtYXhXOiA1LFxuICAgIG1heEg6IDQsXG4gICAgcmV3YXJkQ3JlZGl0czogNDAwLFxuICAgIGJyaWVmOiAnRmxhZ3NoaXAgY29tcG9zaXRlIGNvbnRyYWN0ISBDb21iaW5lIHRoZSAzLWxheWVyIG1haW4gaHVsbCBhbmQgNC1sYXllciBhZnQgdG93ZXIgZm9yIDg0IHVcdTAwQjMuJyxcbiAgICBjb21wb3NpdGU6IHtcbiAgICAgIG91dGVyTDogNixcbiAgICAgIG91dGVyVzogNSxcbiAgICAgIGN1dEw6IDMsXG4gICAgICBjdXRXOiAyLFxuICAgICAgaGVpZ2h0QTogMyxcbiAgICAgIGhlaWdodEI6IDQsXG4gICAgICBzdGVwcGVkOiB0cnVlLFxuICAgIH0sXG4gIH0sXG5dO1xuXG4vKipcbiAqIENvbXB1dGUgdGhlIGV4YWN0IG5vbi1vdmVybGFwcGluZyBQcmlzbSBBIGFuZCBQcmlzbSBCIGFuY2hvcnMgJiB0YXJnZXQgZGltZW5zaW9uc1xuICogZm9yIGEgY29tcG9zaXRlIEwtaHVsbCB1bmRlciBlaXRoZXIgJ2hvcml6b250YWwnIG9yICd2ZXJ0aWNhbCcgc3BsaXQuXG4gKlxuICogR3JpZCBjb29yZGluYXRlIHN5c3RlbSBpbnNpZGUgdGhlIGhvbGQ6XG4gKiAgIHggaW4gWzAsIG91dGVyTCAtIDFdLCB6IGluIFswLCBvdXRlclcgLSAxXSwgeSBpbiBbMCwgSCAtIDFdXG4gKiAgIFRoZSBjdXRvdXQgaXMgdGhlIGNvcm5lciByZWdpb246IHggPj0gKG91dGVyTCAtIGN1dEwpICYmIHogPj0gKG91dGVyVyAtIGN1dFcpXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQ29tcG9zaXRlUGxhY2VtZW50IHtcbiAgb3JpZ2luQTogeyB4OiBudW1iZXI7IHo6IG51bWJlciB9O1xuICBvcmlnaW5COiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH07XG4gIHRhcmdldEE6IFByaXNtRGltcztcbiAgdGFyZ2V0QjogUHJpc21EaW1zO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q29tcG9zaXRlU29sdXRpb24oXG4gIGNvbnRyYWN0OiBDb250cmFjdERlZixcbiAgc3BsaXQ6IENvbXBvc2l0ZVNwbGl0XG4pOiBDb21wb3NpdGVQbGFjZW1lbnQge1xuICBjb25zdCBjID0gY29udHJhY3QuY29tcG9zaXRlITtcbiAgY29uc3QgcmVtTCA9IGMub3V0ZXJMIC0gYy5jdXRMO1xuICBjb25zdCByZW1XID0gYy5vdXRlclcgLSBjLmN1dFc7XG5cbiAgLy8gRm9yIHN0ZXBwZWQgaHVsbHMsIFByaXNtIEEgaXMgdGhlIGxhcmdlciB2ZXJ0aWNhbC1zcGxpdCBtYWluIGJsb2NrIChyZW1MIHggb3V0ZXJXIHggaGVpZ2h0QSlcbiAgLy8gYW5kIFByaXNtIEIgaXMgdGhlIHN0ZXBwZWQgd2luZyAoY3V0TCB4IHJlbVcgeCBoZWlnaHRCKSBhdCAocmVtTCwgMCkuXG4gIGlmIChjLnN0ZXBwZWQpIHtcbiAgICAvLyBDaGVjayB0YXJnZXRWb2x1bWUgY29uc2lzdGVuY3k6XG4gICAgLy8gQ29udHJhY3QgOTogb3V0ZXJMPTYsIG91dGVyVz00LCBjdXRMPTIsIGN1dFc9MiAtPiByZW1MPTQsIHJlbVc9Mi5cbiAgICAvLyAgIEE6IDQqMz8gV2FpdDogaWYgQSBpcyA0eDR4MyA9IDQ4PyBMZXQncyBtYWtlIHN0ZXBwZWQgZXhhY3QhXG4gICAgLy8gICBJbiBDb250cmFjdCA5OiB0YXJnZXQ9NDQuIElmIEEgPSByZW1MKDQpIHggcmVtVygyKT8gTm8sIGxldCdzIGNoZWNrOlxuICAgIC8vICAgcmVtTCAqIG91dGVyVyAqIGhlaWdodEEgKyBjdXRMICogcmVtVyAqIGhlaWdodEJcbiAgICAvLyAgIFdhaXQ6IGZvciBDb250cmFjdCA5OiBvdXRlckw9Niwgb3V0ZXJXPTQsIGN1dEw9MiwgY3V0Vz0yOlxuICAgIC8vICAgICBWZXJ0aWNhbCBzcGxpdDogQSA9ICg0IHggNCkgPSAxNiAqIDMgPSA0OCwgQiA9ICgyIHggMikgPSA0ICogMiA9IDggLT4gNTYuXG4gICAgLy8gICAgIEhvcml6b250YWwgc3BsaXQ6IEEgPSAoNiB4IDIpID0gMTIgKiAzID0gMzYsIEIgPSAoNCB4IDIpID0gOCAqIDIgPSAxNiAtPiA1Mi5cbiAgICAvLyAgIExldCdzIGNvbXB1dGUgdGFyZ2V0Vm9sdW1lIGR5bmFtaWNhbGx5IG9yIG1hdGNoIGV4YWN0IG51bWJlcnMhXG4gICAgaWYgKHNwbGl0ID09PSAndmVydGljYWwnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvcmlnaW5BOiB7IHg6IDAsIHo6IDAgfSxcbiAgICAgICAgb3JpZ2luQjogeyB4OiByZW1MLCB6OiAwIH0sXG4gICAgICAgIHRhcmdldEE6IHsgTDogcmVtTCwgVzogYy5vdXRlclcsIEg6IGMuaGVpZ2h0QSB9LFxuICAgICAgICB0YXJnZXRCOiB7IEw6IGMuY3V0TCwgVzogcmVtVywgSDogYy5oZWlnaHRCIH0sXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgb3JpZ2luQTogeyB4OiAwLCB6OiAwIH0sXG4gICAgICBvcmlnaW5COiB7IHg6IDAsIHo6IHJlbVcgfSxcbiAgICAgIHRhcmdldEE6IHsgTDogYy5vdXRlckwsIFc6IHJlbVcsIEg6IGMuaGVpZ2h0QSB9LFxuICAgICAgdGFyZ2V0QjogeyBMOiByZW1MLCBXOiBjLmN1dFcsIEg6IGMuaGVpZ2h0QiB9LFxuICAgIH07XG4gIH1cblxuICBpZiAoc3BsaXQgPT09ICdob3Jpem9udGFsJykge1xuICAgIC8vIFByaXNtIEE6IGZ1bGwgbGVuZ3RoIHN0cmlwIGFsb25nIGJhY2sgKHogaW4gWzAsIHJlbVcpKSwgUHJpc20gQjogZnJvbnQtbGVmdCB3aW5nICh4IGluIFswLCByZW1MKSwgeiBpbiBbcmVtVywgb3V0ZXJXKSlcbiAgICByZXR1cm4ge1xuICAgICAgb3JpZ2luQTogeyB4OiAwLCB6OiAwIH0sXG4gICAgICBvcmlnaW5COiB7IHg6IDAsIHo6IHJlbVcgfSxcbiAgICAgIHRhcmdldEE6IHsgTDogYy5vdXRlckwsIFc6IHJlbVcsIEg6IGMuaGVpZ2h0QSB9LFxuICAgICAgdGFyZ2V0QjogeyBMOiByZW1MLCBXOiBjLmN1dFcsIEg6IGMuaGVpZ2h0QiB9LFxuICAgIH07XG4gIH1cbiAgLy8gVmVydGljYWwgc3BsaXQ6IFByaXNtIEE6IGZ1bGwgd2lkdGggc3RyaXAgb24gbGVmdCAoeCBpbiBbMCwgcmVtTCkpLCBQcmlzbSBCOiByaWdodCB3aW5nICh4IGluIFtyZW1MLCBvdXRlckwpLCB6IGluIFswLCByZW1XKSlcbiAgcmV0dXJuIHtcbiAgICBvcmlnaW5BOiB7IHg6IDAsIHo6IDAgfSxcbiAgICBvcmlnaW5COiB7IHg6IHJlbUwsIHo6IDAgfSxcbiAgICB0YXJnZXRBOiB7IEw6IHJlbUwsIFc6IGMub3V0ZXJXLCBIOiBjLmhlaWdodEEgfSxcbiAgICB0YXJnZXRCOiB7IEw6IGMuY3V0TCwgVzogcmVtVywgSDogYy5oZWlnaHRCIH0sXG4gIH07XG59XG5cbi8vIEtlZXAgc3RlcHBlZCBjb250cmFjdCB0YXJnZXRWb2x1bWUgMTAwJSBtYXRoZW1hdGljYWxseSBzeW5jZWQgd2l0aCB2ZXJ0aWNhbCBzcGxpdCFcbmZvciAoY29uc3QgY3Qgb2YgQ09OVFJBQ1RTKSB7XG4gIGlmIChjdC5tb2RlID09PSAnY29tcG9zaXRlJyAmJiBjdC5jb21wb3NpdGUpIHtcbiAgICBjb25zdCBzb2wgPSBnZXRDb21wb3NpdGVTb2x1dGlvbihjdCwgJ3ZlcnRpY2FsJyk7XG4gICAgY29uc3QgZXhhY3RWb2wgPVxuICAgICAgc29sLnRhcmdldEEuTCAqIHNvbC50YXJnZXRBLlcgKiBzb2wudGFyZ2V0QS5IICtcbiAgICAgIHNvbC50YXJnZXRCLkwgKiBzb2wudGFyZ2V0Qi5XICogc29sLnRhcmdldEIuSDtcbiAgICBjdC50YXJnZXRWb2x1bWUgPSBleGFjdFZvbDtcbiAgICBpZiAoY3QuaWQgPT09IDkpIHtcbiAgICAgIGN0LmJyaWVmID0gYFN0ZXBwZWQgY29tcG9zaXRlIGhvbGQhIE1haW4gYmF5ICg0XHUwMEQ3NFx1MDBENzMgPSA0OCkgKyBzaWRlIHdpbmcgKDJcdTAwRDcyXHUwMEQ3MiA9IDgpID0gJHtleGFjdFZvbH0gdVx1MDBCMy5gO1xuICAgIH0gZWxzZSBpZiAoY3QuaWQgPT09IDEwKSB7XG4gICAgICBjdC5icmllZiA9IGBGbGFnc2hpcCBjb21wb3NpdGUhIE1haW4gaHVsbCAoM1x1MDBENzVcdTAwRDczID0gNDUpICsgdGFsbCB3aW5nICgzXHUwMEQ3M1x1MDBENzQgPSAzNikgPSAke2V4YWN0Vm9sfSB1XHUwMEIzLmA7XG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFZmZlY3RpdmVMaW1pdHMoY29udHJhY3Q6IENvbnRyYWN0RGVmLCB1cGdyYWRlczogVXBncmFkZVN0YXRlKSB7XG4gIGlmIChjb250cmFjdC5tb2RlID09PSAnY29tcG9zaXRlJyAmJiBjb250cmFjdC5jb21wb3NpdGUpIHtcbiAgICByZXR1cm4ge1xuICAgICAgbWF4TDogY29udHJhY3QuY29tcG9zaXRlLm91dGVyTCxcbiAgICAgIG1heFc6IGNvbnRyYWN0LmNvbXBvc2l0ZS5vdXRlclcsXG4gICAgICBtYXhIOiBNYXRoLm1heChjb250cmFjdC5tYXhILCBjb250cmFjdC5jb21wb3NpdGUuaGVpZ2h0QSwgY29udHJhY3QuY29tcG9zaXRlLmhlaWdodEIpLFxuICAgIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBtYXhMOiBNYXRoLm1pbig4LCBjb250cmFjdC5tYXhMICsgdXBncmFkZXMuYm9vbVRpZXIpLFxuICAgIG1heFc6IE1hdGgubWluKDYsIGNvbnRyYWN0Lm1heFcgKyB1cGdyYWRlcy5ib29tVGllciksXG4gICAgbWF4SDogTWF0aC5taW4oNiwgY29udHJhY3QubWF4SCArIHVwZ3JhZGVzLndpbmNoVGllciksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQYXlvdXRNdWx0aXBsaWVyKHVwZ3JhZGVzOiBVcGdyYWRlU3RhdGUpOiBudW1iZXIge1xuICBpZiAodXBncmFkZXMuaHVsbEJheVRpZXIgPj0gMikgcmV0dXJuIDEuNTtcbiAgaWYgKHVwZ3JhZGVzLmh1bGxCYXlUaWVyID09PSAxKSByZXR1cm4gMS4yNTtcbiAgcmV0dXJuIDEuMDtcbn1cbiIsICJpbXBvcnQgeyBDT05UUkFDVFMsIFVQR1JBREVfREVGUywgZ2V0RWZmZWN0aXZlTGltaXRzLCBnZXRQYXlvdXRNdWx0aXBsaWVyIH0gZnJvbSAnLi9jb250cmFjdHMnO1xuaW1wb3J0IHR5cGUge1xuICBDb21wb3NpdGVTcGxpdCxcbiAgQ29udHJhY3REZWYsXG4gIFByaXNtRGltcyxcbiAgU2F2ZURhdGEsXG4gIFVwZ3JhZGVTdGF0ZSxcbiAgVmFsaWRhdGlvblJlc3VsdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RDb250cmFjdDogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQ2hhbmdlRGltOiAod2hpY2g6ICdBJyB8ICdCJywgYXhpczogJ0wnIHwgJ1cnIHwgJ0gnLCB2YWx1ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNoYW5nZVNwbGl0OiAoc3BsaXQ6IENvbXBvc2l0ZVNwbGl0KSA9PiB2b2lkO1xuICBvblN1Ym1pdENhcmdvOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0VmlldzogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkJ1eVVwZ3JhZGU6IChrZXk6IGtleW9mIFVwZ3JhZGVTdGF0ZSkgPT4gdm9pZDtcbiAgb25OZXh0Q29udHJhY3Q6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYnM6IEh1ZENhbGxiYWNrcztcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnRyYWN0U2VsZWN0OiBIVE1MU2VsZWN0RWxlbWVudDtcbiAgcHJpdmF0ZSB0YXJnZXRCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY3JlZGl0c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdyYWRlc0J0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdXBncmFkZXNCYWRnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzZXRWaWV3QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJyaWVmRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbnN0cmFpbnRUYWc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZvcm11bGFQYW5lbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbHNCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsb2FkQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjb250cm9sSGludEVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGZlZWRiYWNrQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0RldGFpbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZU1vZGFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVN1bW1hcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlUmV3YXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVN0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBuZXh0Q29udHJhY3RCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdXBncmFkZXNNb2RhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdXBncmFkZXNMaXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB1cGdyYWRlc0Nsb3NlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGZlZWRiYWNrVGltZXIgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYnMgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5odWRSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb290JykhO1xuICAgIHRoaXMuY29udHJhY3RTZWxlY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJhY3Qtc2VsZWN0JykgYXMgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gICAgdGhpcy50YXJnZXRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtYmFkZ2UnKSE7XG4gICAgdGhpcy5jcmVkaXRzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY3JlZGl0cy12YWx1ZScpITtcbiAgICB0aGlzLnVwZ3JhZGVzQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGdyYWRlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudXBncmFkZXNCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlcy1iYWRnZScpITtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnJlc2V0Vmlld0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQtdmlldycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5icmllZkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyYWN0LWJyaWVmJykhO1xuICAgIHRoaXMuY29uc3RyYWludFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zdHJhaW50LXRhZycpITtcbiAgICB0aGlzLmZvcm11bGFQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb3JtdWxhLXBhbmVsJykhO1xuICAgIHRoaXMuY29udHJvbHNCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2xzLWJvZHknKSE7XG4gICAgdGhpcy5sb2FkQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sb2FkLWNhcmdvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5jb250cm9sSGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtaGludCcpITtcblxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFubmVyJykhO1xuICAgIHRoaXMuZmVlZGJhY2tUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10aXRsZScpITtcbiAgICB0aGlzLmZlZWRiYWNrRGV0YWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWRldGFpbCcpITtcblxuICAgIHRoaXMuY29tcGxldGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1tb2RhbCcpITtcbiAgICB0aGlzLmNvbXBsZXRlU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zdW1tYXJ5JykhO1xuICAgIHRoaXMuY29tcGxldGVSZXdhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtcmV3YXJkJykhO1xuICAgIHRoaXMuY29tcGxldGVTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zdGFycycpITtcbiAgICB0aGlzLm5leHRDb250cmFjdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1jb250cmFjdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy51cGdyYWRlc01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGVzLW1vZGFsJykhO1xuICAgIHRoaXMudXBncmFkZXNMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGVzLWxpc3QnKSE7XG4gICAgdGhpcy51cGdyYWRlc0Nsb3NlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGdyYWRlcy1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VIaW50KCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2JzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSAmJiB0aGlzLnN0YXJ0QnRuLmRhdGFzZXQuZ2F0ZSA9PT0gJ3JlYWR5Jykge1xuICAgICAgICB0aGlzLmNicy5vblN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbnRyYWN0U2VsZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHtcbiAgICAgIHRoaXMuY2JzLm9uU2VsZWN0Q29udHJhY3QoTnVtYmVyKHRoaXMuY29udHJhY3RTZWxlY3QudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2JzLm9uU3VibWl0Q2FyZ28oKSk7XG4gICAgdGhpcy5yZXNldFZpZXdCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNicy5vblJlc2V0VmlldygpKTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNicy5vblRvZ2dsZU11dGUoKSk7XG5cbiAgICB0aGlzLnVwZ3JhZGVzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy50b2dnbGVVcGdyYWRlc01vZGFsKHRydWUpKTtcbiAgICB0aGlzLnVwZ3JhZGVzQ2xvc2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZVVwZ3JhZGVzTW9kYWwoZmFsc2UpKTtcbiAgICB0aGlzLnVwZ3JhZGVzTW9kYWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnVwZ3JhZGVzTW9kYWwpIHRoaXMudG9nZ2xlVXBncmFkZXNNb2RhbChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm5leHRDb250cmFjdEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY2JzLm9uTmV4dENvbnRyYWN0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURldmljZUhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuY29udHJvbEhpbnRFbC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICA/ICdEcmFnIHRvIG9yYml0IFx1MDBCNyBQaW5jaCB0byB6b29tIFx1MDBCNyBUYXAgZGVjayB0aWxlcyBvciB1c2Ugc3RlcHBlcnMnXG4gICAgICA6ICdEcmFnIG9yIFEvRSB0byBvcmJpdCBcdTAwQjcgU2Nyb2xsIHRvIHpvb20gXHUwMEI3IENsaWNrIGRlY2sgdGlsZXMgXHUwMEI3IFIgcmVzZXQgdmlldyc7XG4gIH1cblxuICBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFydEJ0bi5kYXRhc2V0LmdhdGUgPSAncmVhZHknO1xuICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnTEFVTkNIIFNISVBZQVJEJztcbiAgfVxuXG4gIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ0FVRElPOiBPRkYnIDogJ0FVRElPOiBPTic7XG4gICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW11dGVkJywgbXV0ZWQpO1xuICB9XG5cbiAgc2V0Q3JhbmVCdXN5KGJ1c3k6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxvYWRCdG4uZGlzYWJsZWQgPSBidXN5O1xuICAgIHRoaXMubG9hZEJ0bi50ZXh0Q29udGVudCA9IGJ1c3kgPyAnTE9XRVJJTkcgQ1JBTkUuLi4nIDogJ0xPQUQgQ0FSR08nO1xuICB9XG5cbiAgcmVuZGVyQ29udHJhY3RPcHRpb25zKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgY29uc3QgY3VyID0gc2F2ZS5jdXJyZW50Q29udHJhY3RJZHg7XG4gICAgdGhpcy5jb250cmFjdFNlbGVjdC5pbm5lckhUTUwgPSAnJztcbiAgICBDT05UUkFDVFMuZm9yRWFjaCgoY3QsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9wdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ29wdGlvbicpO1xuICAgICAgY29uc3Qgc3RhcnMgPSBzYXZlLmNvbXBsZXRlZENvbnRyYWN0c1tjdC5pZF0gfHwgMDtcbiAgICAgIGNvbnN0IGJhZGdlID0gc3RhcnMgPiAwID8gYCBbJHsnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpfV1gIDogJyc7XG4gICAgICBjb25zdCB0YWcgPSBjdC5tb2RlID09PSAnY29tcG9zaXRlJyA/ICdMLUhVTEwnIDogJ1BSSVNNJztcbiAgICAgIG9wdC52YWx1ZSA9IFN0cmluZyhpKTtcbiAgICAgIG9wdC50ZXh0Q29udGVudCA9IGAke2N0LmNvZGV9IFx1MDBCNyAke2N0LnRpdGxlfSAoJHt0YWd9KSR7YmFkZ2V9YDtcbiAgICAgIGlmIChpID09PSBjdXIpIG9wdC5zZWxlY3RlZCA9IHRydWU7XG4gICAgICB0aGlzLmNvbnRyYWN0U2VsZWN0LmFwcGVuZENoaWxkKG9wdCk7XG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGVIdWQoXG4gICAgY29udHJhY3Q6IENvbnRyYWN0RGVmLFxuICAgIHNhdmU6IFNhdmVEYXRhLFxuICAgIGRpbXNBOiBQcmlzbURpbXMsXG4gICAgZGltc0I6IFByaXNtRGltcyxcbiAgICBzcGxpdDogQ29tcG9zaXRlU3BsaXRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbGltaXRzID0gZ2V0RWZmZWN0aXZlTGltaXRzKGNvbnRyYWN0LCBzYXZlLnVwZ3JhZGVzKTtcbiAgICB0aGlzLmNyZWRpdHNFbC50ZXh0Q29udGVudCA9IGAke3NhdmUuY3JlZGl0c30gQ1JgO1xuICAgIHRoaXMudGFyZ2V0QmFkZ2UudGV4dENvbnRlbnQgPSBgVEFSR0VUOiAke2NvbnRyYWN0LnRhcmdldFZvbHVtZX0gdVx1MDBCM2A7XG4gICAgdGhpcy5icmllZkVsLnRleHRDb250ZW50ID0gY29udHJhY3QuYnJpZWY7XG5cbiAgICAvLyBTaG93IHNwZWNpYWwgY29uc3RyYWludCBwaWxsIGlmIHByZXNlbnRcbiAgICBpZiAoY29udHJhY3Quc3BlY2lhbENvbnN0cmFpbnQpIHtcbiAgICAgIHRoaXMuY29uc3RyYWludFRhZy50ZXh0Q29udGVudCA9IGBSRVE6ICR7Y29udHJhY3Quc3BlY2lhbENvbnN0cmFpbnQubGFiZWx9YDtcbiAgICAgIHRoaXMuY29uc3RyYWludFRhZy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKGNvbnRyYWN0Lm1vZGUgPT09ICdjb21wb3NpdGUnKSB7XG4gICAgICB0aGlzLmNvbnN0cmFpbnRUYWcudGV4dENvbnRlbnQgPSAnQ09NUE9TSVRFOiBWID0gVlx1MjA4MSArIFZcdTIwODIgKE5PIE9WRVJMQVApJztcbiAgICAgIHRoaXMuY29uc3RyYWludFRhZy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb25zdHJhaW50VGFnLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGFueSB1cGdyYWRlIGlzIGFmZm9yZGFibGVcbiAgICBjb25zdCBjYW5BZmZvcmRBbnkgPSBVUEdSQURFX0RFRlMuc29tZSgodSkgPT4ge1xuICAgICAgY29uc3QgdGllciA9IHNhdmUudXBncmFkZXNbdS5rZXldO1xuICAgICAgcmV0dXJuIHRpZXIgPCB1Lm1heFRpZXIgJiYgc2F2ZS5jcmVkaXRzID49IHUuY29zdHNbdGllcl07XG4gICAgfSk7XG4gICAgdGhpcy51cGdyYWRlc0JhZGdlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFjYW5BZmZvcmRBbnkpO1xuXG4gICAgLy8gRm9ybXVsYSByZWFkb3V0XG4gICAgaWYgKGNvbnRyYWN0Lm1vZGUgPT09ICdzaW5nbGUnKSB7XG4gICAgICBjb25zdCBiYXNlID0gZGltc0EuTCAqIGRpbXNBLlc7XG4gICAgICBjb25zdCB2b2wgPSBiYXNlICogZGltc0EuSDtcbiAgICAgIGNvbnN0IGRpZmYgPSB2b2wgLSBjb250cmFjdC50YXJnZXRWb2x1bWU7XG4gICAgICBjb25zdCBzdGF0dXNDbHMgPSBkaWZmID09PSAwID8gJ21hdGNoJyA6IGRpZmYgPiAwID8gJ292ZXInIDogJ3VuZGVyJztcbiAgICAgIGNvbnN0IGRpZmZUZXh0ID0gZGlmZiA9PT0gMCA/ICdFWEFDVCBNQVRDSCcgOiBkaWZmID4gMCA/IGArJHtkaWZmfSB1XHUwMEIzIE9WRVJgIDogYCR7ZGlmZn0gdVx1MDBCMyBTSE9SVGA7XG5cbiAgICAgIHRoaXMuZm9ybXVsYVBhbmVsLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImZvcm11bGEtcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJmLWxhYmVsXCI+QmFzZSBBcmVhIChCKTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImYtdmFsIG1vbm9cIj4ke2RpbXNBLkx9IFx1MDBENyAke2RpbXNBLld9ID0gPHN0cm9uZz4ke2Jhc2V9IHVcdTAwQjI8L3N0cm9uZz48L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZm9ybXVsYS1yb3dcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImYtbGFiZWxcIj5Wb2x1bWUgKEIgXHUwMEQ3IEgpPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZi12YWwgbW9ub1wiPiR7YmFzZX0gXHUwMEQ3ICR7ZGltc0EuSH0gPSA8c3Ryb25nPiR7dm9sfSB1XHUwMEIzPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZvcm11bGEtc3RhdHVzICR7c3RhdHVzQ2xzfSBtb25vXCI+JHt2b2x9IC8gJHtjb250cmFjdC50YXJnZXRWb2x1bWV9IHVcdTAwQjMgXHUwMEI3ICR7ZGlmZlRleHR9PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLmNvbnRyb2xzQm9keS5pbm5lckhUTUwgPSAnJztcbiAgICAgIHRoaXMuY29udHJvbHNCb2R5LmFwcGVuZENoaWxkKFxuICAgICAgICB0aGlzLm1ha2VEaW1Sb3coJ0xlbmd0aCAoTCknLCAnQScsICdMJywgZGltc0EuTCwgbGltaXRzLm1heEwsICcjMjJkM2VlJylcbiAgICAgICk7XG4gICAgICB0aGlzLmNvbnRyb2xzQm9keS5hcHBlbmRDaGlsZChcbiAgICAgICAgdGhpcy5tYWtlRGltUm93KCdXaWR0aCAoVyknLCAnQScsICdXJywgZGltc0EuVywgbGltaXRzLm1heFcsICcjMzhiZGY4JylcbiAgICAgICk7XG4gICAgICB0aGlzLmNvbnRyb2xzQm9keS5hcHBlbmRDaGlsZChcbiAgICAgICAgdGhpcy5tYWtlRGltUm93KCdIZWlnaHQgKEgpJywgJ0EnLCAnSCcsIGRpbXNBLkgsIGxpbWl0cy5tYXhILCAnIzM0ZDM5OScpXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB2b2xBID0gZGltc0EuTCAqIGRpbXNBLlcgKiBkaW1zQS5IO1xuICAgICAgY29uc3Qgdm9sQiA9IGRpbXNCLkwgKiBkaW1zQi5XICogZGltc0IuSDtcbiAgICAgIGNvbnN0IHRvdGFsID0gdm9sQSArIHZvbEI7XG4gICAgICBjb25zdCBkaWZmID0gdG90YWwgLSBjb250cmFjdC50YXJnZXRWb2x1bWU7XG4gICAgICBjb25zdCBzdGF0dXNDbHMgPSBkaWZmID09PSAwID8gJ21hdGNoJyA6IGRpZmYgPiAwID8gJ292ZXInIDogJ3VuZGVyJztcbiAgICAgIGNvbnN0IGRpZmZUZXh0ID0gZGlmZiA9PT0gMCA/ICdWT0xVTUUgTUFUQ0gnIDogZGlmZiA+IDAgPyBgKyR7ZGlmZn0gdVx1MDBCMyBPVkVSYCA6IGAke2RpZmZ9IHVcdTAwQjMgU0hPUlRgO1xuXG4gICAgICB0aGlzLmZvcm11bGFQYW5lbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJmb3JtdWxhLXJvd1wiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZi1sYWJlbFwiPjxzcGFuIGNsYXNzPVwiZG90IGRvdC1hXCI+PC9zcGFuPlByaXNtIEEgKFZcdTIwODEpPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZi12YWwgbW9ub1wiPiR7ZGltc0EuTH1cdTAwRDcke2RpbXNBLld9XHUwMEQ3JHtkaW1zQS5IfSA9IDxzdHJvbmc+JHt2b2xBfSB1XHUwMEIzPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZvcm11bGEtcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJmLWxhYmVsXCI+PHNwYW4gY2xhc3M9XCJkb3QgZG90LWJcIj48L3NwYW4+UHJpc20gQiAoVlx1MjA4Mik8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJmLXZhbCBtb25vXCI+JHtkaW1zQi5MfVx1MDBENyR7ZGltc0IuV31cdTAwRDcke2RpbXNCLkh9ID0gPHN0cm9uZz4ke3ZvbEJ9IHVcdTAwQjM8L3N0cm9uZz48L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZm9ybXVsYS1zdGF0dXMgJHtzdGF0dXNDbHN9IG1vbm9cIj5WXHUyMDgxICsgVlx1MjA4MiA9ICR7dG90YWx9IC8gJHtjb250cmFjdC50YXJnZXRWb2x1bWV9IHVcdTAwQjMgXHUwMEI3ICR7ZGlmZlRleHR9PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICB0aGlzLmNvbnRyb2xzQm9keS5pbm5lckhUTUwgPSAnJztcbiAgICAgIC8vIFNwbGl0IG9yaWVudGF0aW9uIHNlbGVjdG9yIChkaXNhYmxlZCB3aGVuIHN0ZXBwZWQgaHVsbCBmaXhlcyBvcmllbnRhdGlvbilcbiAgICAgIGlmICghY29udHJhY3QuY29tcG9zaXRlPy5zdGVwcGVkKSB7XG4gICAgICAgIGNvbnN0IHNwbGl0Um93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIHNwbGl0Um93LmNsYXNzTmFtZSA9ICdzcGxpdC10b2dnbGUnO1xuICAgICAgICBjb25zdCBidG5IID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bkgudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG5ILmNsYXNzTmFtZSA9IGBzcGxpdC1idG4gJHtzcGxpdCA9PT0gJ2hvcml6b250YWwnID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgICBidG5ILnRleHRDb250ZW50ID0gJ0hvcml6b250YWwgU2xpY2UnO1xuICAgICAgICBidG5ILmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYnMub25DaGFuZ2VTcGxpdCgnaG9yaXpvbnRhbCcpKTtcblxuICAgICAgICBjb25zdCBidG5WID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0blYudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG5WLmNsYXNzTmFtZSA9IGBzcGxpdC1idG4gJHtzcGxpdCA9PT0gJ3ZlcnRpY2FsJyA/ICdhY3RpdmUnIDogJyd9YDtcbiAgICAgICAgYnRuVi50ZXh0Q29udGVudCA9ICdWZXJ0aWNhbCBTbGljZSc7XG4gICAgICAgIGJ0blYuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNicy5vbkNoYW5nZVNwbGl0KCd2ZXJ0aWNhbCcpKTtcblxuICAgICAgICBzcGxpdFJvdy5hcHBlbmQoYnRuSCwgYnRuVik7XG4gICAgICAgIHRoaXMuY29udHJvbHNCb2R5LmFwcGVuZENoaWxkKHNwbGl0Um93KTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2VjQSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgc2VjQS5jbGFzc05hbWUgPSAncHJpc20tZ3JvdXAgcHJpc20tYSc7XG4gICAgICBzZWNBLmlubmVySFRNTCA9ICc8ZGl2IGNsYXNzPVwicHJpc20taGRyXCI+PHNwYW4gY2xhc3M9XCJkb3QgZG90LWFcIj48L3NwYW4+UFJJU00gQSAoQ1lBTik8L2Rpdj4nO1xuICAgICAgc2VjQS5hcHBlbmRDaGlsZCh0aGlzLm1ha2VDb21wYWN0VHJpcGxlKCdBJywgZGltc0EsIGxpbWl0cykpO1xuICAgICAgdGhpcy5jb250cm9sc0JvZHkuYXBwZW5kQ2hpbGQoc2VjQSk7XG5cbiAgICAgIGNvbnN0IHNlY0IgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHNlY0IuY2xhc3NOYW1lID0gJ3ByaXNtLWdyb3VwIHByaXNtLWInO1xuICAgICAgc2VjQi5pbm5lckhUTUwgPSAnPGRpdiBjbGFzcz1cInByaXNtLWhkclwiPjxzcGFuIGNsYXNzPVwiZG90IGRvdC1iXCI+PC9zcGFuPlBSSVNNIEIgKEFNQkVSKTwvZGl2Pic7XG4gICAgICBzZWNCLmFwcGVuZENoaWxkKHRoaXMubWFrZUNvbXBhY3RUcmlwbGUoJ0InLCBkaW1zQiwgbGltaXRzKSk7XG4gICAgICB0aGlzLmNvbnRyb2xzQm9keS5hcHBlbmRDaGlsZChzZWNCKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclVwZ3JhZGVzTGlzdChzYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZURpbVJvdyhcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIHdoaWNoOiAnQScgfCAnQicsXG4gICAgYXhpczogJ0wnIHwgJ1cnIHwgJ0gnLFxuICAgIHZhbDogbnVtYmVyLFxuICAgIG1heDogbnVtYmVyLFxuICAgIGFjY2VudDogc3RyaW5nXG4gICk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICByb3cuY2xhc3NOYW1lID0gJ2RpbS1yb3cnO1xuXG4gICAgY29uc3QgaGRyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaGRyLmNsYXNzTmFtZSA9ICdkaW0taGRyJztcbiAgICBoZHIuaW5uZXJIVE1MID0gYDxzcGFuIHN0eWxlPVwiY29sb3I6JHthY2NlbnR9XCI+JHtsYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJtb25vXCI+JHt2YWx9IC8gJHttYXh9PC9zcGFuPmA7XG5cbiAgICBjb25zdCBjdHJsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgY3RybC5jbGFzc05hbWUgPSAnZGltLWN0cmwnO1xuXG4gICAgY29uc3QgZGVjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgZGVjLnR5cGUgPSAnYnV0dG9uJztcbiAgICBkZWMuY2xhc3NOYW1lID0gJ3N0ZXAtYnRuJztcbiAgICBkZWMudGV4dENvbnRlbnQgPSAnXHUyMjEyJztcbiAgICBkZWMuZGlzYWJsZWQgPSB2YWwgPD0gMTtcbiAgICBkZWMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNicy5vbkNoYW5nZURpbSh3aGljaCwgYXhpcywgTWF0aC5tYXgoMSwgdmFsIC0gMSkpKTtcblxuICAgIGNvbnN0IHNsaWRlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2lucHV0Jyk7XG4gICAgc2xpZGVyLnR5cGUgPSAncmFuZ2UnO1xuICAgIHNsaWRlci5jbGFzc05hbWUgPSAnZGltLXNsaWRlcic7XG4gICAgc2xpZGVyLm1pbiA9ICcxJztcbiAgICBzbGlkZXIubWF4ID0gU3RyaW5nKG1heCk7XG4gICAgc2xpZGVyLnZhbHVlID0gU3RyaW5nKHZhbCk7XG4gICAgc2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5jYnMub25DaGFuZ2VEaW0od2hpY2gsIGF4aXMsIE51bWJlcihzbGlkZXIudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGluYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGluYy50eXBlID0gJ2J1dHRvbic7XG4gICAgaW5jLmNsYXNzTmFtZSA9ICdzdGVwLWJ0bic7XG4gICAgaW5jLnRleHRDb250ZW50ID0gJysnO1xuICAgIGluYy5kaXNhYmxlZCA9IHZhbCA+PSBtYXg7XG4gICAgaW5jLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYnMub25DaGFuZ2VEaW0od2hpY2gsIGF4aXMsIE1hdGgubWluKG1heCwgdmFsICsgMSkpKTtcblxuICAgIGN0cmwuYXBwZW5kKGRlYywgc2xpZGVyLCBpbmMpO1xuICAgIHJvdy5hcHBlbmQoaGRyLCBjdHJsKTtcbiAgICByZXR1cm4gcm93O1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlQ29tcGFjdFRyaXBsZShcbiAgICB3aGljaDogJ0EnIHwgJ0InLFxuICAgIGRpbXM6IFByaXNtRGltcyxcbiAgICBsaW1pdHM6IHsgbWF4TDogbnVtYmVyOyBtYXhXOiBudW1iZXI7IG1heEg6IG51bWJlciB9XG4gICk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCB3cmFwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgd3JhcC5jbGFzc05hbWUgPSAndHJpcGxlLWdyaWQnO1xuICAgIGNvbnN0IGF4ZXM6IEFycmF5PHsgazogJ0wnIHwgJ1cnIHwgJ0gnOyBtYXg6IG51bWJlciB9PiA9IFtcbiAgICAgIHsgazogJ0wnLCBtYXg6IGxpbWl0cy5tYXhMIH0sXG4gICAgICB7IGs6ICdXJywgbWF4OiBsaW1pdHMubWF4VyB9LFxuICAgICAgeyBrOiAnSCcsIG1heDogbGltaXRzLm1heEggfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgYXggb2YgYXhlcykge1xuICAgICAgY29uc3QgY2VsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2VsbC5jbGFzc05hbWUgPSAnbWluaS1zdGVwJztcbiAgICAgIGNvbnN0IGxibCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGxibC5jbGFzc05hbWUgPSAnbWluaS1sYmwnO1xuICAgICAgbGJsLnRleHRDb250ZW50ID0gYXguaztcblxuICAgICAgY29uc3QgZGVjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBkZWMudHlwZSA9ICdidXR0b24nO1xuICAgICAgZGVjLmNsYXNzTmFtZSA9ICdtaW5pLWJ0bic7XG4gICAgICBkZWMudGV4dENvbnRlbnQgPSAnXHUyMjEyJztcbiAgICAgIGRlYy5kaXNhYmxlZCA9IGRpbXNbYXgua10gPD0gMTtcbiAgICAgIGRlYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+XG4gICAgICAgIHRoaXMuY2JzLm9uQ2hhbmdlRGltKHdoaWNoLCBheC5rLCBNYXRoLm1heCgxLCBkaW1zW2F4LmtdIC0gMSkpXG4gICAgICApO1xuXG4gICAgICBjb25zdCBudW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBudW0uY2xhc3NOYW1lID0gJ21pbmktdmFsIG1vbm8nO1xuICAgICAgbnVtLnRleHRDb250ZW50ID0gU3RyaW5nKGRpbXNbYXgua10pO1xuXG4gICAgICBjb25zdCBpbmMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGluYy50eXBlID0gJ2J1dHRvbic7XG4gICAgICBpbmMuY2xhc3NOYW1lID0gJ21pbmktYnRuJztcbiAgICAgIGluYy50ZXh0Q29udGVudCA9ICcrJztcbiAgICAgIGluYy5kaXNhYmxlZCA9IGRpbXNbYXgua10gPj0gYXgubWF4O1xuICAgICAgaW5jLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT5cbiAgICAgICAgdGhpcy5jYnMub25DaGFuZ2VEaW0od2hpY2gsIGF4LmssIE1hdGgubWluKGF4Lm1heCwgZGltc1theC5rXSArIDEpKVxuICAgICAgKTtcblxuICAgICAgY2VsbC5hcHBlbmQobGJsLCBkZWMsIG51bSwgaW5jKTtcbiAgICAgIHdyYXAuYXBwZW5kQ2hpbGQoY2VsbCk7XG4gICAgfVxuICAgIHJldHVybiB3cmFwO1xuICB9XG5cbiAgc2hvd0ZlZWRiYWNrKHJlc3VsdDogVmFsaWRhdGlvblJlc3VsdCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUaXRsZS50ZXh0Q29udGVudCA9IHJlc3VsdC5tZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tEZXRhaWwudGV4dENvbnRlbnQgPSByZXN1bHQuZGV0YWlsO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2lzLW9rJywgJ2lzLWVycicpO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZChyZXN1bHQuc3RhdHVzID09PSAnZXhhY3QnID8gJ2lzLW9rJyA6ICdpcy1lcnInKTtcbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSByZXN1bHQuc3RhdHVzID09PSAnZXhhY3QnID8gMy41IDogNS41O1xuICB9XG5cbiAgaGlkZUZlZWRiYWNrKCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0gMDtcbiAgfVxuXG4gIHNob3dDb250cmFjdENvbXBsZXRlKFxuICAgIGNvbnRyYWN0OiBDb250cmFjdERlZixcbiAgICByZXN1bHQ6IFZhbGlkYXRpb25SZXN1bHQsXG4gICAgZWFybmVkQ3JlZGl0czogbnVtYmVyLFxuICAgIHN0YXJzOiBudW1iZXIsXG4gICAgaGFzTmV4dDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLmNvbXBsZXRlU3VtbWFyeS50ZXh0Q29udGVudCA9IGAke2NvbnRyYWN0LmNvZGV9IFx1MDBCNyAke2NvbnRyYWN0LnRpdGxlfSBcdTIwMTQgJHtyZXN1bHQuZGV0YWlsfWA7XG4gICAgdGhpcy5jb21wbGV0ZVJld2FyZC50ZXh0Q29udGVudCA9IGArJHtlYXJuZWRDcmVkaXRzfSBDUiBFQVJORURgO1xuICAgIHRoaXMuY29tcGxldGVTdGFycy50ZXh0Q29udGVudCA9ICdcdTI2MDUnLnJlcGVhdChzdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKTtcbiAgICB0aGlzLm5leHRDb250cmFjdEJ0bi50ZXh0Q29udGVudCA9IGhhc05leHQgPyAnTkVYVCBDT05UUkFDVCBcdTIxOTInIDogJ1JFUExBWSBDT05UUkFDVFMnO1xuICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHRvZ2dsZVVwZ3JhZGVzTW9kYWwob3Blbj86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzaG91bGRPcGVuID0gb3BlbiA/PyB0aGlzLnVwZ3JhZGVzTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVwZ3JhZGVzTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3VsZE9wZW4pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlc0xpc3Qoc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLnVwZ3JhZGVzTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBtdWx0ID0gZ2V0UGF5b3V0TXVsdGlwbGllcihzYXZlLnVwZ3JhZGVzKTtcblxuICAgIGZvciAoY29uc3QgZGVmIG9mIFVQR1JBREVfREVGUykge1xuICAgICAgY29uc3QgdGllciA9IHNhdmUudXBncmFkZXNbZGVmLmtleV07XG4gICAgICBjb25zdCBtYXhlZCA9IHRpZXIgPj0gZGVmLm1heFRpZXI7XG4gICAgICBjb25zdCBjb3N0ID0gbWF4ZWQgPyAwIDogZGVmLmNvc3RzW3RpZXJdO1xuICAgICAgY29uc3QgY2FuQnV5ID0gIW1heGVkICYmIHNhdmUuY3JlZGl0cyA+PSBjb3N0O1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICd1cGdyYWRlLWNhcmQnO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGctaW5mb1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGctbmFtZVwiPiR7ZGVmLm5hbWV9IDxzcGFuIGNsYXNzPVwidXBnLXRpZXIgbW9ub1wiPkxWTCAke3RpZXJ9LyR7ZGVmLm1heFRpZXJ9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGctZGVzY1wiPiR7bWF4ZWQgPyAnTWF4aW11bSBzaGlweWFyZCBzcGVjaWZpY2F0aW9uIHVubG9ja2VkLicgOiBkZWYuZGVzY3JpcHRpb25zW3RpZXJdfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndXBnLWJ1eS1idG4gbW9ubyc7XG4gICAgICBidG4uZGlzYWJsZWQgPSBtYXhlZCB8fCAhY2FuQnV5O1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYRUQnIDogYCR7Y29zdH0gQ1JgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYnMub25CdXlVcGdyYWRlKGRlZi5rZXkpKTtcblxuICAgICAgY2FyZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy51cGdyYWRlc0xpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuXG4gICAgY29uc3QgZm9vdGVyTm90ZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGZvb3Rlck5vdGUuY2xhc3NOYW1lID0gJ3VwZy1ub3RlIG1vbm8nO1xuICAgIGZvb3Rlck5vdGUudGV4dENvbnRlbnQgPSBgQ3VycmVudCBDb250cmFjdCBQYXlvdXQgTXVsdGlwbGllcjogJHtNYXRoLnJvdW5kKG11bHQgKiAxMDApfSVgO1xuICAgIHRoaXMudXBncmFkZXNMaXN0LmFwcGVuZENoaWxkKGZvb3Rlck5vdGUpO1xuICB9XG5cbiAgdGljayhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBnZXRDb21wb3NpdGVTb2x1dGlvbiB9IGZyb20gJy4vY29udHJhY3RzJztcbmltcG9ydCB7IGFuYWx5emVDb21wb3NpdGVWb3hlbHMsIHR5cGUgVm94ZWxDb29yZCB9IGZyb20gJy4vdmFsaWRhdGlvbic7XG5pbXBvcnQgeyB3YXJtdXBTaGFkZXJzIH0gZnJvbSAnLi9zaGFkZXJXYXJtdXAnO1xuaW1wb3J0IHR5cGUge1xuICBDb21wb3NpdGVTcGxpdCxcbiAgQ29udHJhY3REZWYsXG4gIFByaXNtRGltcyxcbiAgVXBncmFkZVN0YXRlLFxuICBWYWxpZGF0aW9uUmVzdWx0LFxufSBmcm9tICcuL3R5cGVzJztcblxuLy8gQ3Jpc3AgY29sb3ItY29kZWQgbGF5ZXIgcGFsZXR0ZSBmb3IgU2luZ2xlIFByaXNtIG1vZGUgKGluc3RhbnQgbGF5ZXItc2xpY2UgY291bnRpbmcpXG5jb25zdCBMQVlFUl9DT0xPUlMgPSBbXG4gIDB4MjJkM2VlLCAvLyBMYXllciAxOiBDeWFuXG4gIDB4ZmJiZjI0LCAvLyBMYXllciAyOiBBbWJlci1Hb2xkXG4gIDB4MzRkMzk5LCAvLyBMYXllciAzOiBFbWVyYWxkXG4gIDB4ZmI3MTg1LCAvLyBMYXllciA0OiBDb3JhbFxuICAweGE3OGJmYSwgLy8gTGF5ZXIgNTogVmlvbGV0XG4gIDB4NjBhNWZhLCAvLyBMYXllciA2OiBTa3kgQmx1ZVxuXTtcblxuLy8gRGlzdGluY3QgUHJpc20gQSAoQ3lhbi1CbHVlKSB2cyBQcmlzbSBCIChBbWJlci1PcmFuZ2UpIHBhbGV0dGVzIGZvciBDb21wb3NpdGUgbW9kZVxuY29uc3QgUFJJU01fQV9DT0xPUlMgPSBbMHgwNmI2ZDQsIDB4MjJkM2VlLCAweDY3ZThmOSwgMHgzOGJkZjgsIDB4MGVhNWU5LCAweDdkZDNmY107XG5jb25zdCBQUklTTV9CX0NPTE9SUyA9IFsweGY1OWUwYiwgMHhmYmJmMjQsIDB4ZmNkMzRkLCAweGY5NzMxNiwgMHhmYjkyM2MsIDB4ZmRiYTc0XTtcblxuY29uc3QgTUFYX0lOU1RBTkNFUyA9IDM2MDtcbmNvbnN0IFZPWEVMX1NJWkUgPSAxLjA7XG5jb25zdCBWT1hFTF9HQVAgPSAwLjk0OyAvLyBTdWJ0bGUgY3Jpc3Agc2VhbSBiZXR3ZWVuIGFkamFjZW50IHVuaXQgY3ViZXNcblxuaW50ZXJmYWNlIE92ZXJmbG93Q3ViZSB7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIHZlbDogVEhSRUUuVmVjdG9yMztcbiAgcm90VmVsOiBUSFJFRS5WZWN0b3IzO1xuICBsaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdXJzdFBhcnRpY2xlIHtcbiAgcG9zOiBUSFJFRS5WZWN0b3IzO1xuICB2ZWw6IFRIUkVFLlZlY3RvcjM7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENyYW5lQW5pbWF0aW9uQ2FsbGJhY2tzIHtcbiAgb25DcmFuZVN0YXJ0PzogKCkgPT4gdm9pZDtcbiAgb25JbXBhY3Q/OiAocmVzdWx0OiBWYWxpZGF0aW9uUmVzdWx0KSA9PiB2b2lkO1xuICBvbkNvbXBsZXRlPzogKHJlc3VsdDogVmFsaWRhdGlvblJlc3VsdCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEZWNrQ2xpY2tDYWxsYmFjayB7XG4gIChncmlkWDogbnVtYmVyLCBncmlkWjogbnVtYmVyKTogdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFNoaXB5YXJkU2NlbmUge1xuICByZWFkb25seSByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgcmVhZG9ubHkgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICByZWFkb25seSBjYW1lcmE6IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhO1xuICByZWFkb25seSBjb250cm9sczogT3JiaXRDb250cm9scztcblxuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZ2x0ZkxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG4gIHByaXZhdGUgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcblxuICAvLyBFbnZpcm9ubWVudCAmIG1vZGVsc1xuICBwcml2YXRlIHNoaXBHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBwcml2YXRlIGNyYW5lR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSB0cm9sbGV5R3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBjcmFuZUNhYmxlczogVEhSRUUuTWVzaFtdID0gW107XG4gIHByaXZhdGUgY3JhbmVQYXlsb2FkTWVzaCE6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgZG9ja0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgd2F0ZXJNYXQhOiBUSFJFRS5TaGFkZXJNYXRlcmlhbDtcblxuICAvLyBWb3hlbCBob2xkIGNvbnRhaW5lclxuICBwcml2YXRlIGhvbGRSb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgdm94ZWxJbnN0YW5jZWQhOiBUSFJFRS5JbnN0YW5jZWRNZXNoO1xuICBwcml2YXRlIHZveGVsRWRnZU1lc2ghOiBUSFJFRS5MaW5lU2VnbWVudHM7XG4gIHByaXZhdGUgd2lyZWZyYW1lR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBhaXJQb2NrZXRJbnN0YW5jZWQhOiBUSFJFRS5JbnN0YW5jZWRNZXNoO1xuICBwcml2YXRlIG92ZXJsYXBJbnN0YW5jZWQhOiBUSFJFRS5JbnN0YW5jZWRNZXNoO1xuICBwcml2YXRlIGRlY2tQaWNrUGxhbmUhOiBUSFJFRS5NZXNoO1xuXG4gIC8vIER5bmFtaWMgVkZYXG4gIHByaXZhdGUgb3ZlcmZsb3dDdWJlczogT3ZlcmZsb3dDdWJlW10gPSBbXTtcbiAgcHJpdmF0ZSBvdmVyZmxvd0dlbyA9IG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjkyLCAwLjkyLCAwLjkyKTtcbiAgcHJpdmF0ZSBvdmVyZmxvd01hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgY29sb3I6IDB4ZWY0NDQ0LFxuICAgIGVtaXNzaXZlOiAweDk5MWIxYixcbiAgICBlbWlzc2l2ZUludGVuc2l0eTogMC40NSxcbiAgICByb3VnaG5lc3M6IDAuMzUsXG4gICAgbWV0YWxuZXNzOiAwLjI1LFxuICB9KTtcblxuICBwcml2YXRlIGJ1cnN0UG9pbnRzITogVEhSRUUuUG9pbnRzO1xuICBwcml2YXRlIGJ1cnN0R2VvITogVEhSRUUuQnVmZmVyR2VvbWV0cnk7XG4gIHByaXZhdGUgYnVyc3RQYXJ0aWNsZXM6IEJ1cnN0UGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIFJheWNhc3RpbmcgZm9yIGRpcmVjdCBkZWNrIGNsaWNrc1xuICBwcml2YXRlIHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvcyA9IG5ldyBUSFJFRS5WZWN0b3IyKCk7XG4gIHByaXZhdGUgb25EZWNrQ2xpY2s/OiBEZWNrQ2xpY2tDYWxsYmFjaztcblxuICAvLyBTdGF0ZVxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHRpdGxlT3JiaXRNb2RlID0gdHJ1ZTtcbiAgcHJpdmF0ZSBkZWZhdWx0Q2FtUG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoMTYuMiwgMTQuMiwgLTE2LjIpO1xuICBwcml2YXRlIGRlZmF1bHRUYXJnZXQgPSBuZXcgVEhSRUUuVmVjdG9yMygwLjQsIDIuMCwgMC44KTtcblxuICAvLyBIb2xkIGxheW91dFxuICBwcml2YXRlIGN1cnJlbnRDb250cmFjdCE6IENvbnRyYWN0RGVmO1xuICBwcml2YXRlIGN1cnJlbnRMaW1pdHMgPSB7IG1heEw6IDQsIG1heFc6IDMsIG1heEg6IDMgfTtcbiAgcHJpdmF0ZSBjdXJyZW50RGltc0E6IFByaXNtRGltcyA9IHsgTDogMiwgVzogMiwgSDogMSB9O1xuICBwcml2YXRlIGN1cnJlbnREaW1zQjogUHJpc21EaW1zID0geyBMOiAyLCBXOiAyLCBIOiAxIH07XG4gIHByaXZhdGUgY3VycmVudFNwbGl0OiBDb21wb3NpdGVTcGxpdCA9ICdob3Jpem9udGFsJztcbiAgcHJpdmF0ZSBzaG93VmFsaWRhdGlvbkZYOiAnbm9uZScgfCAnYWlyX3BvY2tldCcgfCAnb3ZlcmxhcCcgfCAnb3ZlcmZsb3cnIHwgJ2V4YWN0JyA9ICdub25lJztcbiAgcHJpdmF0ZSBsb2NrRmxhc2hUaW1lciA9IDA7XG5cbiAgLy8gQ3JhbmUgYW5pbWF0aW9uIHN0YXRlXG4gIHByaXZhdGUgY3JhbmVBbmltOiB7XG4gICAgYWN0aXZlOiBib29sZWFuO1xuICAgIHQ6IG51bWJlcjtcbiAgICBkdXJhdGlvbjogbnVtYmVyO1xuICAgIGltcGFjdGVkOiBib29sZWFuO1xuICAgIHJlc3VsdDogVmFsaWRhdGlvblJlc3VsdDtcbiAgICBjYWxsYmFja3M6IENyYW5lQW5pbWF0aW9uQ2FsbGJhY2tzO1xuICAgIHRhcmdldFg6IG51bWJlcjtcbiAgICB0YXJnZXRaOiBudW1iZXI7XG4gICAgZHJvcFk6IG51bWJlcjtcbiAgfSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFJldXNhYmxlIG1hdGggdGVtcG9yYXJpZXNcbiAgcHJpdmF0ZSBkdW1teSA9IG5ldyBUSFJFRS5PYmplY3QzRCgpO1xuICBwcml2YXRlIHRtcENvbG9yID0gbmV3IFRIUkVFLkNvbG9yKCk7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgb25EZWNrQ2xpY2s/OiBEZWNrQ2xpY2tDYWxsYmFjaykge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIHRoaXMub25EZWNrQ2xpY2sgPSBvbkRlY2tDbGljaztcblxuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVEhSRUUuV2ViR0xSZW5kZXJlcih7XG4gICAgICBjYW52YXMsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgICB9KTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFBpeGVsUmF0aW8oTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMikpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4yODtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC50eXBlID0gVEhSRUUuUENGU2hhZG93TWFwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBUSFJFRS5TY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IG5ldyBUSFJFRS5Db2xvcigweDBhMWUzMyk7XG4gICAgdGhpcy5zY2VuZS5mb2cgPSBuZXcgVEhSRUUuRm9nRXhwMigweDBiMjIzOSwgMC4wMTE1KTtcblxuICAgIC8vIE5hcnJvdyBGT1YgKDM0IGRlZykgcHJvZHVjZXMgYSBjcmlzcCBhcmNoaXRlY3R1cmFsIDNEIGlzb21ldHJpYyBsb29rXG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoMzQsIDE2IC8gOSwgMC41LCAxNjApO1xuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmNvcHkodGhpcy5kZWZhdWx0Q2FtUG9zKTtcblxuICAgIHRoaXMuY29udHJvbHMgPSBuZXcgT3JiaXRDb250cm9scyh0aGlzLmNhbWVyYSwgY2FudmFzKTtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5jb3B5KHRoaXMuZGVmYXVsdFRhcmdldCk7XG4gICAgdGhpcy5jb250cm9scy5lbmFibGVEYW1waW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbnRyb2xzLmRhbXBpbmdGYWN0b3IgPSAwLjA4O1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlUGFuID0gZmFsc2U7XG4gICAgdGhpcy5jb250cm9scy5taW5EaXN0YW5jZSA9IDEyO1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAzNjtcbiAgICB0aGlzLmNvbnRyb2xzLm1pblBvbGFyQW5nbGUgPSAwLjM4O1xuICAgIHRoaXMuY29udHJvbHMubWF4UG9sYXJBbmdsZSA9IE1hdGguUEkgKiAwLjQ0O1xuICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG5cbiAgICB0aGlzLnNldHVwTGlnaHRpbmcoKTtcbiAgICB0aGlzLnNldHVwV2F0ZXIoKTtcbiAgICB0aGlzLnNldHVwVm94ZWxSZW5kZXJlcnMoKTtcbiAgICB0aGlzLnNldHVwQnVyc3RQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnNldHVwUG9pbnRlckV2ZW50cygpO1xuICAgIHRoaXMuc2V0dXBDb250ZXh0TG9zdEhhbmRsZXIoKTtcblxuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuc2hpcEdyb3VwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRvY2tHcm91cCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5jcmFuZUdyb3VwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnRyb2xsZXlHcm91cCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5ob2xkUm9vdCk7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExpZ2h0aW5nKCk6IHZvaWQge1xuICAgIC8vIFJpY2ggbWFyaXRpbWUgYmx1ZXByaW50IGRheWxpZ2h0IGJhbGFuY2U6IGJyaWdodCBza3kgZmlsbCArIGNyaXNwIHN1biBrZXkgKyBjb29sIHJpbVxuICAgIGNvbnN0IGhlbWkgPSBuZXcgVEhSRUUuSGVtaXNwaGVyZUxpZ2h0KDB4Y2NlOGZmLCAweDJiNTM3NSwgMi4wNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoaGVtaSk7XG5cbiAgICBjb25zdCBzdW4gPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgweGZmZjhlYiwgMi43NSk7XG4gICAgc3VuLnBvc2l0aW9uLnNldCgxNiwgMjQsIC0xNCk7XG4gICAgc3VuLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHN1bi5zaGFkb3cubWFwU2l6ZS5zZXQoMTAyNCwgMTAyNCk7XG4gICAgc3VuLnNoYWRvdy5jYW1lcmEubGVmdCA9IC0xNjtcbiAgICBzdW4uc2hhZG93LmNhbWVyYS5yaWdodCA9IDE2O1xuICAgIHN1bi5zaGFkb3cuY2FtZXJhLnRvcCA9IDE2O1xuICAgIHN1bi5zaGFkb3cuY2FtZXJhLmJvdHRvbSA9IC0xNjtcbiAgICBzdW4uc2hhZG93LmNhbWVyYS5uZWFyID0gNDtcbiAgICBzdW4uc2hhZG93LmNhbWVyYS5mYXIgPSA1NTtcbiAgICBzdW4uc2hhZG93LmJpYXMgPSAtMC4wMDA4O1xuICAgIHRoaXMuc2NlbmUuYWRkKHN1bik7XG5cbiAgICBjb25zdCByaW0gPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgweDdkZDNmYywgMS4xNSk7XG4gICAgcmltLnBvc2l0aW9uLnNldCgtMTQsIDE0LCAxNCk7XG4gICAgdGhpcy5zY2VuZS5hZGQocmltKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBXYXRlcigpOiB2b2lkIHtcbiAgICBjb25zdCB3YXRlckdlbyA9IG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDE4MCwgMTgwLCA2NCwgNjQpO1xuICAgIHdhdGVyR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcblxuICAgIHRoaXMud2F0ZXJNYXQgPSBuZXcgVEhSRUUuU2hhZGVyTWF0ZXJpYWwoe1xuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIHVuaWZvcm1zOiB7XG4gICAgICAgIHVUaW1lOiB7IHZhbHVlOiAwIH0sXG4gICAgICAgIHVEZWVwQ29sb3I6IHsgdmFsdWU6IG5ldyBUSFJFRS5Db2xvcigweDA3MjY0MikgfSxcbiAgICAgICAgdVNoYWxsb3dDb2xvcjogeyB2YWx1ZTogbmV3IFRIUkVFLkNvbG9yKDB4MGU2YjljKSB9LFxuICAgICAgICB1R3JpZENvbG9yOiB7IHZhbHVlOiBuZXcgVEhSRUUuQ29sb3IoMHgzOGJkZjgpIH0sXG4gICAgICB9LFxuICAgICAgdmVydGV4U2hhZGVyOiBgXG4gICAgICAgIHVuaWZvcm0gZmxvYXQgdVRpbWU7XG4gICAgICAgIHZhcnlpbmcgdmVjMyB2V29ybGRQb3M7XG4gICAgICAgIHZhcnlpbmcgZmxvYXQgdldhdmU7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICB2ZWMzIHBvcyA9IHBvc2l0aW9uO1xuICAgICAgICAgIGZsb2F0IHcxID0gc2luKHBvcy54ICogMC4zNSArIHVUaW1lICogMS4xKSAqIGNvcyhwb3MueiAqIDAuMjggKyB1VGltZSAqIDAuOCkgKiAwLjEwO1xuICAgICAgICAgIGZsb2F0IHcyID0gc2luKHBvcy54ICogMC43MiAtIHVUaW1lICogMS41ICsgcG9zLnogKiAwLjUpICogMC4wNDtcbiAgICAgICAgICBwb3MueSArPSB3MSArIHcyO1xuICAgICAgICAgIHZXYXZlID0gdzEgKyB3MjtcbiAgICAgICAgICB2ZWM0IHdwID0gbW9kZWxNYXRyaXggKiB2ZWM0KHBvcywgMS4wKTtcbiAgICAgICAgICB2V29ybGRQb3MgPSB3cC54eXo7XG4gICAgICAgICAgZ2xfUG9zaXRpb24gPSBwcm9qZWN0aW9uTWF0cml4ICogdmlld01hdHJpeCAqIHdwO1xuICAgICAgICB9XG4gICAgICBgLFxuICAgICAgZnJhZ21lbnRTaGFkZXI6IGBcbiAgICAgICAgdW5pZm9ybSBmbG9hdCB1VGltZTtcbiAgICAgICAgdW5pZm9ybSB2ZWMzIHVEZWVwQ29sb3I7XG4gICAgICAgIHVuaWZvcm0gdmVjMyB1U2hhbGxvd0NvbG9yO1xuICAgICAgICB1bmlmb3JtIHZlYzMgdUdyaWRDb2xvcjtcbiAgICAgICAgdmFyeWluZyB2ZWMzIHZXb3JsZFBvcztcbiAgICAgICAgdmFyeWluZyBmbG9hdCB2V2F2ZTtcblxuICAgICAgICB2b2lkIG1haW4oKSB7XG4gICAgICAgICAgZmxvYXQgZGlzdCA9IGxlbmd0aCh2V29ybGRQb3MueHopO1xuICAgICAgICAgIGZsb2F0IHJhZGlhbCA9IHNtb290aHN0ZXAoNDguMCwgNi4wLCBkaXN0KTtcbiAgICAgICAgICB2ZWMzIGNvbCA9IG1peCh1RGVlcENvbG9yLCB1U2hhbGxvd0NvbG9yLCByYWRpYWwgKiAwLjcyICsgdldhdmUgKiAxLjgpO1xuXG4gICAgICAgICAgLy8gU3VidGxlIGFyY2hpdGVjdHVyYWwgYmx1ZXByaW50IHdhdGVyIGdyaWRcbiAgICAgICAgICB2ZWMyIGcgPSBhYnMoZnJhY3QodldvcmxkUG9zLnh6ICogMC41IC0gMC41KSAtIDAuNSkgLyBmd2lkdGgodldvcmxkUG9zLnh6ICogMC41KTtcbiAgICAgICAgICBmbG9hdCBsaW5lID0gMS4wIC0gbWluKG1pbihnLngsIGcueSksIDEuMCk7XG4gICAgICAgICAgZmxvYXQgZ3JpZEZhZGUgPSBzbW9vdGhzdGVwKDQyLjAsIDguMCwgZGlzdCk7XG4gICAgICAgICAgY29sID0gbWl4KGNvbCwgdUdyaWRDb2xvciwgbGluZSAqIDAuMTYgKiBncmlkRmFkZSk7XG5cbiAgICAgICAgICAvLyBHZW50bGUgY2F1c3RpYyBzaGltbWVyIG5lYXIgaHVsbFxuICAgICAgICAgIGZsb2F0IGNhdXN0aWMgPSBwb3cobWF4KDAuMCwgc2luKHZXb3JsZFBvcy54ICogMS40ICsgdVRpbWUgKiAxLjYpICogY29zKHZXb3JsZFBvcy56ICogMS4zIC0gdVRpbWUgKiAxLjIpKSwgNC4wKTtcbiAgICAgICAgICBjb2wgKz0gdmVjMygwLjE4LCAwLjU1LCAwLjc1KSAqIGNhdXN0aWMgKiAwLjE4ICogZ3JpZEZhZGU7XG5cbiAgICAgICAgICBmbG9hdCBhbHBoYSA9IG1peCgwLjk1LCAwLjgwLCByYWRpYWwpO1xuICAgICAgICAgIGdsX0ZyYWdDb2xvciA9IHZlYzQoY29sLCBhbHBoYSk7XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgfSk7XG5cbiAgICBjb25zdCB3YXRlciA9IG5ldyBUSFJFRS5NZXNoKHdhdGVyR2VvLCB0aGlzLndhdGVyTWF0KTtcbiAgICB3YXRlci5wb3NpdGlvbi55ID0gLTEuMjg7XG4gICAgd2F0ZXIucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5hZGQod2F0ZXIpO1xuXG4gICAgLy8gU3VidGxlIHN1YnNlYSBmbG9vciBwbGFuZSBiZW5lYXRoIHRyYW5zbHVjZW50IHdhdGVyIGZvciBkZXB0aFxuICAgIGNvbnN0IHNlYWJlZCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMTgwLCAxODApLFxuICAgICAgbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6IDB4MDQxNTI2IH0pXG4gICAgKTtcbiAgICBzZWFiZWQucm90YXRpb24ueCA9IC1NYXRoLlBJIC8gMjtcbiAgICBzZWFiZWQucG9zaXRpb24ueSA9IC0zLjg7XG4gICAgdGhpcy5zY2VuZS5hZGQoc2VhYmVkKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBWb3hlbFJlbmRlcmVycygpOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXJUZXggPSB0aGlzLnRleExvYWRlci5sb2FkKCdhc3NldHMvdGV4dHVyZXMvY29udGFpbmVyX2NvcnJ1Z2F0ZWQuanBnJyk7XG4gICAgY29udGFpbmVyVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICBjb250YWluZXJUZXgud3JhcFMgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICBjb250YWluZXJUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcblxuICAgIGNvbnN0IGN1YmVHZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkoVk9YRUxfR0FQLCBWT1hFTF9HQVAsIFZPWEVMX0dBUCk7XG4gICAgY29uc3QgY3ViZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhmZmZmZmYsXG4gICAgICBtYXA6IGNvbnRhaW5lclRleCxcbiAgICAgIHJvdWdobmVzczogMC4zOCxcbiAgICAgIG1ldGFsbmVzczogMC4yNCxcbiAgICB9KTtcblxuICAgIHRoaXMudm94ZWxJbnN0YW5jZWQgPSBuZXcgVEhSRUUuSW5zdGFuY2VkTWVzaChjdWJlR2VvLCBjdWJlTWF0LCBNQVhfSU5TVEFOQ0VTKTtcbiAgICB0aGlzLnZveGVsSW5zdGFuY2VkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMudm94ZWxJbnN0YW5jZWQucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy52b3hlbEluc3RhbmNlZC5jb3VudCA9IDA7XG4gICAgLy8gSW5pdGlhbGl6ZSBpbnN0YW5jZUNvbG9yIGJ1ZmZlciBiZWZvcmUgc2hhZGVyIHdhcm11cFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTUFYX0lOU1RBTkNFUzsgaSsrKSB7XG4gICAgICB0aGlzLnZveGVsSW5zdGFuY2VkLnNldENvbG9yQXQoaSwgdGhpcy50bXBDb2xvci5zZXRIZXgoMHgyMmQzZWUpKTtcbiAgICB9XG4gICAgaWYgKHRoaXMudm94ZWxJbnN0YW5jZWQuaW5zdGFuY2VDb2xvcikge1xuICAgICAgdGhpcy52b3hlbEluc3RhbmNlZC5pbnN0YW5jZUNvbG9yLm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICB9XG4gICAgdGhpcy5ob2xkUm9vdC5hZGQodGhpcy52b3hlbEluc3RhbmNlZCk7XG5cbiAgICAvLyBHbG93aW5nIGFpci1wb2NrZXQgY3ViZXMgKGFtYmVyL3JlZCB0cmFuc2x1Y2VudCB3aXJlZnJhbWUtZmVlbCBibG9ja3MpXG4gICAgY29uc3QgYWlyR2VvID0gbmV3IFRIUkVFLkJveEdlb21ldHJ5KDAuODYsIDAuODYsIDAuODYpO1xuICAgIGNvbnN0IGFpck1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhmOTczMTYsXG4gICAgICBlbWlzc2l2ZTogMHhlZjQ0NDQsXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC44NSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC40MixcbiAgICAgIHJvdWdobmVzczogMC4yLFxuICAgIH0pO1xuICAgIHRoaXMuYWlyUG9ja2V0SW5zdGFuY2VkID0gbmV3IFRIUkVFLkluc3RhbmNlZE1lc2goYWlyR2VvLCBhaXJNYXQsIE1BWF9JTlNUQU5DRVMpO1xuICAgIHRoaXMuYWlyUG9ja2V0SW5zdGFuY2VkLmNvdW50ID0gMDtcbiAgICB0aGlzLmhvbGRSb290LmFkZCh0aGlzLmFpclBvY2tldEluc3RhbmNlZCk7XG5cbiAgICAvLyBPdmVybGFwcGluZyBwcmlzbSBjdWJlcyAoYnJpZ2h0IHB1bHNpbmcgbWFnZW50YSB3YXJuaW5nKVxuICAgIGNvbnN0IG92ZXJsYXBHZW8gPSBuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC45OCwgMC45OCwgMC45OCk7XG4gICAgY29uc3Qgb3ZlcmxhcE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhmNDNmNWUsXG4gICAgICBlbWlzc2l2ZTogMHhlMTFkNDgsXG4gICAgICBlbWlzc2l2ZUludGVuc2l0eTogMS4xNSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC43MixcbiAgICAgIHJvdWdobmVzczogMC4yLFxuICAgIH0pO1xuICAgIHRoaXMub3ZlcmxhcEluc3RhbmNlZCA9IG5ldyBUSFJFRS5JbnN0YW5jZWRNZXNoKG92ZXJsYXBHZW8sIG92ZXJsYXBNYXQsIE1BWF9JTlNUQU5DRVMpO1xuICAgIHRoaXMub3ZlcmxhcEluc3RhbmNlZC5jb3VudCA9IDA7XG4gICAgdGhpcy5ob2xkUm9vdC5hZGQodGhpcy5vdmVybGFwSW5zdGFuY2VkKTtcblxuICAgIC8vIENyaXNwIGJsdWVwcmludCBlZGdlcyBmb3IgY3VycmVudGx5IHBsYWNlZCBjb250YWluZXJzXG4gICAgdGhpcy52b3hlbEVkZ2VNZXNoID0gbmV3IFRIUkVFLkxpbmVTZWdtZW50cyhcbiAgICAgIG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpLFxuICAgICAgbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHsgY29sb3I6IDB4ZTBmN2ZmLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMC41MiB9KVxuICAgICk7XG4gICAgdGhpcy5ob2xkUm9vdC5hZGQodGhpcy52b3hlbEVkZ2VNZXNoKTtcbiAgICB0aGlzLmhvbGRSb290LmFkZCh0aGlzLndpcmVmcmFtZUdyb3VwKTtcblxuICAgIC8vIEludmlzaWJsZSBpbnRlcmFjdGl2ZSBkZWNrIHBsYW5lIGZvciBkaXJlY3QgY2xpY2svdGFwIEwvVyByZXNpemluZ1xuICAgIHRoaXMuZGVja1BpY2tQbGFuZSA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoOCwgNiksXG4gICAgICBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyB2aXNpYmxlOiBmYWxzZSB9KVxuICAgICk7XG4gICAgdGhpcy5kZWNrUGlja1BsYW5lLnJvdGF0aW9uLnggPSAtTWF0aC5QSSAvIDI7XG4gICAgdGhpcy5kZWNrUGlja1BsYW5lLnBvc2l0aW9uLnkgPSAwLjAyO1xuICAgIHRoaXMuaG9sZFJvb3QuYWRkKHRoaXMuZGVja1BpY2tQbGFuZSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwQnVyc3RQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSA5MDtcbiAgICBjb25zdCBwb3NpdGlvbnMgPSBuZXcgRmxvYXQzMkFycmF5KGNvdW50ICogMyk7XG4gICAgdGhpcy5idXJzdEdlbyA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpO1xuICAgIHRoaXMuYnVyc3RHZW8uc2V0QXR0cmlidXRlKCdwb3NpdGlvbicsIG5ldyBUSFJFRS5CdWZmZXJBdHRyaWJ1dGUocG9zaXRpb25zLCAzKSk7XG4gICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLlBvaW50c01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDM4YmRmOCxcbiAgICAgIHNpemU6IDAuMjYsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuMCxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5idXJzdFBvaW50cyA9IG5ldyBUSFJFRS5Qb2ludHModGhpcy5idXJzdEdlbywgbWF0KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmJ1cnN0UG9pbnRzKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBQb2ludGVyRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duUG9zLnNldChldi5jbGllbnRYLCBldi5jbGllbnRZKTtcbiAgICB9KTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZXYpID0+IHtcbiAgICAgIGlmICh0aGlzLnRpdGxlT3JiaXRNb2RlIHx8IHRoaXMuY3JhbmVBbmltPy5hY3RpdmUgfHwgIXRoaXMub25EZWNrQ2xpY2spIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gZXYuY2xpZW50WCAtIHRoaXMucG9pbnRlckRvd25Qb3MueDtcbiAgICAgIGNvbnN0IGR5ID0gZXYuY2xpZW50WSAtIHRoaXMucG9pbnRlckRvd25Qb3MueTtcbiAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA+IDM2KSByZXR1cm47IC8vIElnbm9yZSBvcmJpdCBkcmFnc1xuXG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBuZGMgPSBuZXcgVEhSRUUuVmVjdG9yMihcbiAgICAgICAgKChldi5jbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogMiAtIDEsXG4gICAgICAgIC0oKGV2LmNsaWVudFkgLSByZWN0LnRvcCkgLyByZWN0LmhlaWdodCkgKiAyICsgMVxuICAgICAgKTtcbiAgICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEobmRjLCB0aGlzLmNhbWVyYSk7XG4gICAgICBjb25zdCBoaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0KHRoaXMuZGVja1BpY2tQbGFuZSwgZmFsc2UpO1xuICAgICAgaWYgKGhpdHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBsb2NhbFB0ID0gdGhpcy5ob2xkUm9vdC53b3JsZFRvTG9jYWwoaGl0c1swXS5wb2ludC5jbG9uZSgpKTtcbiAgICAgICAgY29uc3Qgb2Zmc2V0WCA9IC10aGlzLmN1cnJlbnRMaW1pdHMubWF4TCAvIDI7XG4gICAgICAgIGNvbnN0IG9mZnNldFogPSAtdGhpcy5jdXJyZW50TGltaXRzLm1heFcgLyAyO1xuICAgICAgICBjb25zdCBneCA9IE1hdGguZmxvb3IobG9jYWxQdC54IC0gb2Zmc2V0WCkgKyAxO1xuICAgICAgICBjb25zdCBneiA9IE1hdGguZmxvb3IobG9jYWxQdC56IC0gb2Zmc2V0WikgKyAxO1xuICAgICAgICBpZiAoZ3ggPj0gMSAmJiBneCA8PSB0aGlzLmN1cnJlbnRMaW1pdHMubWF4TCAmJiBneiA+PSAxICYmIGd6IDw9IHRoaXMuY3VycmVudExpbWl0cy5tYXhXKSB7XG4gICAgICAgICAgdGhpcy5vbkRlY2tDbGljayhneCwgZ3opO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwQ29udGV4dExvc3RIYW5kbGVyKCk6IHZvaWQge1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBbc2hpcEdsdGYsIHBpZXJHbHRmLCBjcmFuZUdsdGYsIHRyb2xsZXlHbHRmXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIHRoaXMuZ2x0ZkxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvY2FyZ29fc2hpcC5nbGInKSxcbiAgICAgIHRoaXMuZ2x0ZkxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvZG9ja19waWVyLmdsYicpLFxuICAgICAgdGhpcy5nbHRmTG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9nYW50cnlfY3JhbmUuZ2xiJyksXG4gICAgICB0aGlzLmdsdGZMb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2NyYW5lX3Ryb2xsZXkuZ2xiJyksXG4gICAgXSk7XG5cbiAgICBjb25zdCBlbmFibGVTaGFkb3dzID0gKHJvb3Q6IFRIUkVFLk9iamVjdDNEKSA9PiB7XG4gICAgICByb290LnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLk1lc2gpIHtcbiAgICAgICAgICBvYmouY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICAgICAgb2JqLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9O1xuXG4gICAgLy8gU2hpcDogQ2FyZ29CYXlQYWQgdG9wIGlzIGF0IGxvY2FsIFkgPSAxLjg4IC0+IHNoaWZ0IGRvd24gc28gY2FyZ28gZmxvb3Igc2l0cyBhdCB3b3JsZCBZID0gMFxuICAgIGVuYWJsZVNoYWRvd3Moc2hpcEdsdGYuc2NlbmUpO1xuICAgIHNoaXBHbHRmLnNjZW5lLnBvc2l0aW9uLnNldCgwLCAtMS44OCwgMCk7XG4gICAgdGhpcy5zaGlwR3JvdXAuYWRkKHNoaXBHbHRmLnNjZW5lKTtcblxuICAgIC8vIERvY2sgcGllcjogd2F0ZXJzaWRlIGVkZ2UgZmFjZXMgLVosIHBsYWNlIGF0IFogPSArOC4zLCBZID0gLTEuODggKHBpZXIgdG9wIHNpdHMgYXQgd29ybGQgWSA9IDAuNTQpXG4gICAgZW5hYmxlU2hhZG93cyhwaWVyR2x0Zi5zY2VuZSk7XG4gICAgcGllckdsdGYuc2NlbmUucG9zaXRpb24uc2V0KDAsIC0xLjg4LCA4LjMpO1xuICAgIHRoaXMuZG9ja0dyb3VwLmFkZChwaWVyR2x0Zi5zY2VuZSk7XG5cbiAgICAvLyBHYW50cnkgY3JhbmU6IHN0YW5kcyBvbiBkb2NrIHJhaWxzIGF0IFogPSArNy44LCBZID0gKzAuNTQsIGJvb20gZXh0ZW5kcyBvdmVyIHNoaXAgKC1aKVxuICAgIGVuYWJsZVNoYWRvd3MoY3JhbmVHbHRmLnNjZW5lKTtcbiAgICB0aGlzLmNyYW5lR3JvdXAuYWRkKGNyYW5lR2x0Zi5zY2VuZSk7XG4gICAgdGhpcy5jcmFuZUdyb3VwLnBvc2l0aW9uLnNldCgwLjIsIDAuNTQsIDcuOCk7XG5cbiAgICAvLyBUcm9sbGV5ICYgc3ByZWFkZXIgaGFuZ2luZyBiZW5lYXRoIHRoZSBib29tXG4gICAgZW5hYmxlU2hhZG93cyh0cm9sbGV5R2x0Zi5zY2VuZSk7XG4gICAgdGhpcy50cm9sbGV5R3JvdXAuYWRkKHRyb2xsZXlHbHRmLnNjZW5lKTtcbiAgICB0aGlzLnRyb2xsZXlHcm91cC5wb3NpdGlvbi5zZXQoMC4yLCA3LjUsIDAuMCk7XG5cbiAgICAvLyBUd2luIGhvaXN0IGNhYmxlcyBjb25uZWN0aW5nIGJvb20gKFkgPSA5LjIpIHRvIHNwcmVhZGVyIHB1bGxleXNcbiAgICBjb25zdCBjYWJsZUdlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDAuMDM1LCAwLjAzNSwgMS4wLCA2KTtcbiAgICBjb25zdCBjYWJsZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAweDk0YTNiOCwgbWV0YWxuZXNzOiAwLjcsIHJvdWdobmVzczogMC4zIH0pO1xuICAgIGZvciAoY29uc3Qgc3ggb2YgWy0wLjg1LCAwLjg1XSkge1xuICAgICAgY29uc3QgY2FibGUgPSBuZXcgVEhSRUUuTWVzaChjYWJsZUdlbywgY2FibGVNYXQpO1xuICAgICAgY2FibGUucG9zaXRpb24uc2V0KHN4LCAxLjIsIDApO1xuICAgICAgdGhpcy50cm9sbGV5R3JvdXAuYWRkKGNhYmxlKTtcbiAgICAgIHRoaXMuY3JhbmVDYWJsZXMucHVzaChjYWJsZSk7XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyBob2xvZ3JhcGhpYyBjYXJnbyBsaWZ0IGJsb2NrIGNhcnJpZWQgYnkgdGhlIHNwcmVhZGVyIGR1cmluZyBsb2FkaW5nXG4gICAgY29uc3QgbGlmdEdlbyA9IG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgyLjEsIDAuOSwgMS40KTtcbiAgICBjb25zdCBsaWZ0TWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDM4YmRmOCxcbiAgICAgIGVtaXNzaXZlOiAweDBlYTVlOSxcbiAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjY1LFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjg4LFxuICAgICAgcm91Z2huZXNzOiAwLjI1LFxuICAgIH0pO1xuICAgIHRoaXMuY3JhbmVQYXlsb2FkTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGxpZnRHZW8sIGxpZnRNYXQpO1xuICAgIHRoaXMuY3JhbmVQYXlsb2FkTWVzaC5wb3NpdGlvbi5zZXQoMCwgLTAuNSwgMCk7XG4gICAgdGhpcy5jcmFuZVBheWxvYWRNZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnRyb2xsZXlHcm91cC5hZGQodGhpcy5jcmFuZVBheWxvYWRNZXNoKTtcblxuICAgIHRoaXMudXBkYXRlQ3JhbmVDYWJsZXMoKTtcblxuICAgIGF3YWl0IHdhcm11cFNoYWRlcnMoe1xuICAgICAgcmVuZGVyZXI6IHRoaXMucmVuZGVyZXIsXG4gICAgICBzY2VuZTogdGhpcy5zY2VuZSxcbiAgICAgIGNhbWVyYTogdGhpcy5jYW1lcmEsXG4gICAgfSk7XG4gIH1cblxuICBzZXRUaXRsZU1vZGUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU9yYml0TW9kZSA9IGFjdGl2ZTtcbiAgICB0aGlzLmNvbnRyb2xzLmVuYWJsZWQgPSAhYWN0aXZlO1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICB0aGlzLnJlc2V0VmlldygpO1xuICAgIH1cbiAgfVxuXG4gIHJlc2V0VmlldygpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KHRoaXMuZGVmYXVsdENhbVBvcyk7XG4gICAgdGhpcy5jb250cm9scy50YXJnZXQuY29weSh0aGlzLmRlZmF1bHRUYXJnZXQpO1xuICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gIH1cblxuICBvcmJpdEJ5KGRlbHRhQXppbXV0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgb2Zmc2V0ID0gdGhpcy5jYW1lcmEucG9zaXRpb24uY2xvbmUoKS5zdWIodGhpcy5jb250cm9scy50YXJnZXQpO1xuICAgIG9mZnNldC5hcHBseUF4aXNBbmdsZShuZXcgVEhSRUUuVmVjdG9yMygwLCAxLCAwKSwgZGVsdGFBemltdXRoKTtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KHRoaXMuY29udHJvbHMudGFyZ2V0KS5hZGQob2Zmc2V0KTtcbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICB9XG5cbiAgYXBwbHlVcGdyYWRlc1Zpc3VhbCh1cGdyYWRlczogVXBncmFkZVN0YXRlKTogdm9pZCB7XG4gICAgLy8gU2NhbGUgYm9vbSB2aXN1YWwgcHJvbWluZW5jZSBzbGlnaHRseSB3aXRoIGJvb20vd2luY2ggdXBncmFkZXNcbiAgICBjb25zdCBzY2FsZVggPSAxLjAgKyB1cGdyYWRlcy5ib29tVGllciAqIDAuMDY7XG4gICAgY29uc3Qgc2NhbGVZID0gMS4wICsgdXBncmFkZXMud2luY2hUaWVyICogMC4wNTtcbiAgICB0aGlzLmNyYW5lR3JvdXAuc2NhbGUuc2V0KHNjYWxlWCwgc2NhbGVZLCAxLjApO1xuICB9XG5cbiAgc3luY0hvbGQoXG4gICAgY29udHJhY3Q6IENvbnRyYWN0RGVmLFxuICAgIGxpbWl0czogeyBtYXhMOiBudW1iZXI7IG1heFc6IG51bWJlcjsgbWF4SDogbnVtYmVyIH0sXG4gICAgZGltc0E6IFByaXNtRGltcyxcbiAgICBkaW1zQjogUHJpc21EaW1zLFxuICAgIHNwbGl0OiBDb21wb3NpdGVTcGxpdCxcbiAgICB2YWxpZGF0aW9uRlg6ICdub25lJyB8ICdhaXJfcG9ja2V0JyB8ICdvdmVybGFwJyB8ICdvdmVyZmxvdycgfCAnZXhhY3QnID0gJ25vbmUnXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudENvbnRyYWN0ID0gY29udHJhY3Q7XG4gICAgdGhpcy5jdXJyZW50TGltaXRzID0gbGltaXRzO1xuICAgIHRoaXMuY3VycmVudERpbXNBID0geyAuLi5kaW1zQSB9O1xuICAgIHRoaXMuY3VycmVudERpbXNCID0geyAuLi5kaW1zQiB9O1xuICAgIHRoaXMuY3VycmVudFNwbGl0ID0gc3BsaXQ7XG4gICAgdGhpcy5zaG93VmFsaWRhdGlvbkZYID0gdmFsaWRhdGlvbkZYO1xuXG4gICAgLy8gQ2VudGVyIHRoZSBob2xkIG9uIHRoZSBzaGlwJ3MgQ2FyZ29CYXlQYWQgKFggPSAwLjIsIFogPSAwLjAsIFkgPSAwLjAyKVxuICAgIHRoaXMuaG9sZFJvb3QucG9zaXRpb24uc2V0KDAuMiwgMC4wMiwgMC4wKTtcbiAgICB0aGlzLmRlY2tQaWNrUGxhbmUuc2NhbGUuc2V0KGxpbWl0cy5tYXhMIC8gOCwgbGltaXRzLm1heFcgLyA2LCAxKTtcblxuICAgIHRoaXMucmVidWlsZEJsdWVwcmludFdpcmVmcmFtZXMoY29udHJhY3QsIGxpbWl0cywgc3BsaXQpO1xuICAgIHRoaXMucmVidWlsZFZveGVscyhjb250cmFjdCwgbGltaXRzLCBkaW1zQSwgZGltc0IsIHNwbGl0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEJsdWVwcmludFdpcmVmcmFtZXMoXG4gICAgY29udHJhY3Q6IENvbnRyYWN0RGVmLFxuICAgIGxpbWl0czogeyBtYXhMOiBudW1iZXI7IG1heFc6IG51bWJlcjsgbWF4SDogbnVtYmVyIH0sXG4gICAgc3BsaXQ6IENvbXBvc2l0ZVNwbGl0XG4gICk6IHZvaWQge1xuICAgIHdoaWxlICh0aGlzLndpcmVmcmFtZUdyb3VwLmNoaWxkcmVuLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGNoaWxkID0gdGhpcy53aXJlZnJhbWVHcm91cC5jaGlsZHJlbi5wb3AoKSE7XG4gICAgICBpZiAoY2hpbGQgaW5zdGFuY2VvZiBUSFJFRS5MaW5lU2VnbWVudHMgfHwgY2hpbGQgaW5zdGFuY2VvZiBUSFJFRS5NZXNoKSB7XG4gICAgICAgIGNoaWxkLmdlb21ldHJ5LmRpc3Bvc2UoKTtcbiAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkoY2hpbGQubWF0ZXJpYWwpKSBjaGlsZC5tYXRlcmlhbC5mb3JFYWNoKChtKSA9PiBtLmRpc3Bvc2UoKSk7XG4gICAgICAgIGVsc2UgY2hpbGQubWF0ZXJpYWwuZGlzcG9zZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG94ID0gLWxpbWl0cy5tYXhMIC8gMjtcbiAgICBjb25zdCBveiA9IC1saW1pdHMubWF4VyAvIDI7XG5cbiAgICAvLyAxLiBHbG93aW5nIGhvbG9ncmFwaGljIGRlY2sgZ3JpZCBsaW5lcyAodW5pdCBzcXVhcmVzKVxuICAgIGNvbnN0IGdyaWRWZXJ0czogbnVtYmVyW10gPSBbXTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSBsaW1pdHMubWF4TDsgeCsrKSB7XG4gICAgICBncmlkVmVydHMucHVzaChveCArIHgsIDAuMDEsIG96LCBveCArIHgsIDAuMDEsIG96ICsgbGltaXRzLm1heFcpO1xuICAgIH1cbiAgICBmb3IgKGxldCB6ID0gMDsgeiA8PSBsaW1pdHMubWF4VzsgeisrKSB7XG4gICAgICBncmlkVmVydHMucHVzaChveCwgMC4wMSwgb3ogKyB6LCBveCArIGxpbWl0cy5tYXhMLCAwLjAxLCBveiArIHopO1xuICAgIH1cbiAgICBjb25zdCBncmlkR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgZ3JpZEdlby5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkZsb2F0MzJCdWZmZXJBdHRyaWJ1dGUoZ3JpZFZlcnRzLCAzKSk7XG4gICAgY29uc3QgZ3JpZExpbmVzID0gbmV3IFRIUkVFLkxpbmVTZWdtZW50cyhcbiAgICAgIGdyaWRHZW8sXG4gICAgICBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogMHgzOGJkZjgsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjY1IH0pXG4gICAgKTtcbiAgICB0aGlzLndpcmVmcmFtZUdyb3VwLmFkZChncmlkTGluZXMpO1xuXG4gICAgLy8gMi4gT3V0ZXIgZGltZW5zaW9uYWwgY2FnZSB3aXJlZnJhbWUgKEwgeCBXIHggSCBsaW1pdCBib3gpXG4gICAgY29uc3QgY2FnZUdlbyA9IG5ldyBUSFJFRS5FZGdlc0dlb21ldHJ5KG5ldyBUSFJFRS5Cb3hHZW9tZXRyeShsaW1pdHMubWF4TCwgbGltaXRzLm1heEgsIGxpbWl0cy5tYXhXKSk7XG4gICAgY29uc3QgY2FnZSA9IG5ldyBUSFJFRS5MaW5lU2VnbWVudHMoXG4gICAgICBjYWdlR2VvLFxuICAgICAgbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHsgY29sb3I6IDB4MGVhNWU5LCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMC4zMiB9KVxuICAgICk7XG4gICAgY2FnZS5wb3NpdGlvbi5zZXQoMCwgbGltaXRzLm1heEggLyAyLCAwKTtcbiAgICB0aGlzLndpcmVmcmFtZUdyb3VwLmFkZChjYWdlKTtcblxuICAgIC8vIDMuIEluIENvbXBvc2l0ZSBtb2RlLCBkcmF3IGdsb3dpbmcgaG9sb2dyYXBoaWMgdGFyZ2V0IEwtaHVsbCBvdXRsaW5lIGZvciBQcmlzbSBBICYgUHJpc20gQiB6b25lc1xuICAgIGlmIChjb250cmFjdC5tb2RlID09PSAnY29tcG9zaXRlJyAmJiBjb250cmFjdC5jb21wb3NpdGUpIHtcbiAgICAgIGNvbnN0IHNvbCA9IGdldENvbXBvc2l0ZVNvbHV0aW9uKGNvbnRyYWN0LCBzcGxpdCk7XG4gICAgICBjb25zdCBhZGRab25lT3V0bGluZSA9IChcbiAgICAgICAgb3JpZ2luOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0sXG4gICAgICAgIGRpbXM6IFByaXNtRGltcyxcbiAgICAgICAgY29sb3JIZXg6IG51bWJlclxuICAgICAgKSA9PiB7XG4gICAgICAgIGNvbnN0IGJveCA9IG5ldyBUSFJFRS5FZGdlc0dlb21ldHJ5KG5ldyBUSFJFRS5Cb3hHZW9tZXRyeShkaW1zLkwsIGRpbXMuSCwgZGltcy5XKSk7XG4gICAgICAgIGNvbnN0IGxpbmUgPSBuZXcgVEhSRUUuTGluZVNlZ21lbnRzKFxuICAgICAgICAgIGJveCxcbiAgICAgICAgICBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogY29sb3JIZXgsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjg1IH0pXG4gICAgICAgICk7XG4gICAgICAgIGxpbmUucG9zaXRpb24uc2V0KFxuICAgICAgICAgIG94ICsgb3JpZ2luLnggKyBkaW1zLkwgLyAyLFxuICAgICAgICAgIGRpbXMuSCAvIDIsXG4gICAgICAgICAgb3ogKyBvcmlnaW4ueiArIGRpbXMuVyAvIDJcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy53aXJlZnJhbWVHcm91cC5hZGQobGluZSk7XG5cbiAgICAgICAgLy8gR2xvd2luZyBmbG9vciBmb290cHJpbnQgcGFkXG4gICAgICAgIGNvbnN0IHBhZCA9IG5ldyBUSFJFRS5NZXNoKFxuICAgICAgICAgIG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KGRpbXMuTCAtIDAuMDYsIGRpbXMuVyAtIDAuMDYpLFxuICAgICAgICAgIG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgICAgICBjb2xvcjogY29sb3JIZXgsXG4gICAgICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgICAgIG9wYWNpdHk6IDAuMTYsXG4gICAgICAgICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgICAgIH0pXG4gICAgICAgICk7XG4gICAgICAgIHBhZC5yb3RhdGlvbi54ID0gLU1hdGguUEkgLyAyO1xuICAgICAgICBwYWQucG9zaXRpb24uc2V0KG94ICsgb3JpZ2luLnggKyBkaW1zLkwgLyAyLCAwLjAyLCBveiArIG9yaWdpbi56ICsgZGltcy5XIC8gMik7XG4gICAgICAgIHRoaXMud2lyZWZyYW1lR3JvdXAuYWRkKHBhZCk7XG4gICAgICB9O1xuXG4gICAgICBhZGRab25lT3V0bGluZShzb2wub3JpZ2luQSwgc29sLnRhcmdldEEsIDB4MjJkM2VlKTtcbiAgICAgIGFkZFpvbmVPdXRsaW5lKHNvbC5vcmlnaW5CLCBzb2wudGFyZ2V0QiwgMHhmYmJmMjQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFZveGVscyhcbiAgICBjb250cmFjdDogQ29udHJhY3REZWYsXG4gICAgbGltaXRzOiB7IG1heEw6IG51bWJlcjsgbWF4VzogbnVtYmVyOyBtYXhIOiBudW1iZXIgfSxcbiAgICBkaW1zQTogUHJpc21EaW1zLFxuICAgIGRpbXNCOiBQcmlzbURpbXMsXG4gICAgc3BsaXQ6IENvbXBvc2l0ZVNwbGl0XG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG94ID0gLWxpbWl0cy5tYXhMIC8gMjtcbiAgICBjb25zdCBveiA9IC1saW1pdHMubWF4VyAvIDI7XG5cbiAgICBsZXQgaWR4ID0gMDtcbiAgICBjb25zdCBwbGFjZWQ6IFZveGVsQ29vcmRbXSA9IFtdO1xuICAgIGxldCBvdmVybGFwVm94ZWxzOiBWb3hlbENvb3JkW10gPSBbXTtcbiAgICBsZXQgYWlyVm94ZWxzOiBWb3hlbENvb3JkW10gPSBbXTtcblxuICAgIGlmIChjb250cmFjdC5tb2RlID09PSAnc2luZ2xlJykge1xuICAgICAgZm9yIChsZXQgeSA9IDA7IHkgPCBkaW1zQS5IOyB5KyspIHtcbiAgICAgICAgY29uc3QgY29sSGV4ID0gTEFZRVJfQ09MT1JTW3kgJSBMQVlFUl9DT0xPUlMubGVuZ3RoXTtcbiAgICAgICAgdGhpcy50bXBDb2xvci5zZXRIZXgoY29sSGV4KTtcbiAgICAgICAgZm9yIChsZXQgeCA9IDA7IHggPCBkaW1zQS5MOyB4KyspIHtcbiAgICAgICAgICBmb3IgKGxldCB6ID0gMDsgeiA8IGRpbXNBLlc7IHorKykge1xuICAgICAgICAgICAgaWYgKGlkeCA+PSBNQVhfSU5TVEFOQ0VTKSBicmVhaztcbiAgICAgICAgICAgIHRoaXMuZHVtbXkucG9zaXRpb24uc2V0KG94ICsgeCArIDAuNSwgeSArIDAuNSwgb3ogKyB6ICsgMC41KTtcbiAgICAgICAgICAgIHRoaXMuZHVtbXkuc2NhbGUuc2V0KDEsIDEsIDEpO1xuICAgICAgICAgICAgdGhpcy5kdW1teS5yb3RhdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICAgICAgICB0aGlzLmR1bW15LnVwZGF0ZU1hdHJpeCgpO1xuICAgICAgICAgICAgdGhpcy52b3hlbEluc3RhbmNlZC5zZXRNYXRyaXhBdChpZHgsIHRoaXMuZHVtbXkubWF0cml4KTtcbiAgICAgICAgICAgIHRoaXMudm94ZWxJbnN0YW5jZWQuc2V0Q29sb3JBdChpZHgsIHRoaXMudG1wQ29sb3IpO1xuICAgICAgICAgICAgcGxhY2VkLnB1c2goeyB4LCB5LCB6IH0pO1xuICAgICAgICAgICAgaWR4Kys7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFpciBwb2NrZXQgdmFsaWRhdGlvbiB0cmlnZ2VyZWQgb24gU2luZ2xlIFByaXNtLCBoaWdobGlnaHQgbWlzc2luZyB0b3Avc2lkZSBnaG9zdCBsYXllclxuICAgICAgaWYgKHRoaXMuc2hvd1ZhbGlkYXRpb25GWCA9PT0gJ2Fpcl9wb2NrZXQnKSB7XG4gICAgICAgIGNvbnN0IGJ1aWx0ID0gZGltc0EuTCAqIGRpbXNBLlcgKiBkaW1zQS5IO1xuICAgICAgICBjb25zdCBtaXNzaW5nID0gTWF0aC5taW4oMjQsIE1hdGgubWF4KDAsIGNvbnRyYWN0LnRhcmdldFZvbHVtZSAtIGJ1aWx0KSk7XG4gICAgICAgIGxldCBhZGRlZCA9IDA7XG4gICAgICAgIGZvciAobGV0IHkgPSAwOyB5IDwgbGltaXRzLm1heEggJiYgYWRkZWQgPCBtaXNzaW5nOyB5KyspIHtcbiAgICAgICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IGxpbWl0cy5tYXhMICYmIGFkZGVkIDwgbWlzc2luZzsgeCsrKSB7XG4gICAgICAgICAgICBmb3IgKGxldCB6ID0gMDsgeiA8IGxpbWl0cy5tYXhXICYmIGFkZGVkIDwgbWlzc2luZzsgeisrKSB7XG4gICAgICAgICAgICAgIGlmICh4IDwgZGltc0EuTCAmJiB6IDwgZGltc0EuVyAmJiB5IDwgZGltc0EuSCkgY29udGludWU7XG4gICAgICAgICAgICAgIGFpclZveGVscy5wdXNoKHsgeCwgeSwgeiB9KTtcbiAgICAgICAgICAgICAgYWRkZWQrKztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYW5hbHlzaXMgPSBhbmFseXplQ29tcG9zaXRlVm94ZWxzKGNvbnRyYWN0LCBkaW1zQSwgZGltc0IsIHNwbGl0KTtcbiAgICAgIG92ZXJsYXBWb3hlbHMgPSBhbmFseXNpcy5vdmVybGFwVm94ZWxzO1xuICAgICAgLy8gU2hvdyBsaXZlIGFpciBwb2NrZXRzIGluIGNvbXBvc2l0ZSBtb2RlIHdoZW5ldmVyIHZhbGlkYXRpb24gZmFpbGVkIG9yIHVzZXIgaXMgYWN0aXZlbHkgaW5zcGVjdGluZ1xuICAgICAgaWYgKHRoaXMuc2hvd1ZhbGlkYXRpb25GWCA9PT0gJ2Fpcl9wb2NrZXQnKSB7XG4gICAgICAgIGFpclZveGVscyA9IGFuYWx5c2lzLmFpclBvY2tldFZveGVscztcbiAgICAgIH1cblxuICAgICAgY29uc3Qgb3ZlcmxhcEtleXMgPSBuZXcgU2V0KG92ZXJsYXBWb3hlbHMubWFwKCh2KSA9PiBgJHt2Lnh9LCR7di55fSwke3Yuen1gKSk7XG5cbiAgICAgIGZvciAoY29uc3QgdiBvZiBhbmFseXNpcy52b3hlbHNBKSB7XG4gICAgICAgIGlmIChpZHggPj0gTUFYX0lOU1RBTkNFUykgYnJlYWs7XG4gICAgICAgIGlmIChvdmVybGFwS2V5cy5oYXMoYCR7di54fSwke3YueX0sJHt2Lnp9YCkpIGNvbnRpbnVlO1xuICAgICAgICB0aGlzLnRtcENvbG9yLnNldEhleChQUklTTV9BX0NPTE9SU1t2LnkgJSBQUklTTV9BX0NPTE9SUy5sZW5ndGhdKTtcbiAgICAgICAgdGhpcy5kdW1teS5wb3NpdGlvbi5zZXQob3ggKyB2LnggKyAwLjUsIHYueSArIDAuNSwgb3ogKyB2LnogKyAwLjUpO1xuICAgICAgICB0aGlzLmR1bW15LnNjYWxlLnNldCgxLCAxLCAxKTtcbiAgICAgICAgdGhpcy5kdW1teS5yb3RhdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICAgIHRoaXMuZHVtbXkudXBkYXRlTWF0cml4KCk7XG4gICAgICAgIHRoaXMudm94ZWxJbnN0YW5jZWQuc2V0TWF0cml4QXQoaWR4LCB0aGlzLmR1bW15Lm1hdHJpeCk7XG4gICAgICAgIHRoaXMudm94ZWxJbnN0YW5jZWQuc2V0Q29sb3JBdChpZHgsIHRoaXMudG1wQ29sb3IpO1xuICAgICAgICBwbGFjZWQucHVzaCh2KTtcbiAgICAgICAgaWR4Kys7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgdiBvZiBhbmFseXNpcy52b3hlbHNCKSB7XG4gICAgICAgIGlmIChpZHggPj0gTUFYX0lOU1RBTkNFUykgYnJlYWs7XG4gICAgICAgIGlmIChvdmVybGFwS2V5cy5oYXMoYCR7di54fSwke3YueX0sJHt2Lnp9YCkpIGNvbnRpbnVlO1xuICAgICAgICB0aGlzLnRtcENvbG9yLnNldEhleChQUklTTV9CX0NPTE9SU1t2LnkgJSBQUklTTV9CX0NPTE9SUy5sZW5ndGhdKTtcbiAgICAgICAgdGhpcy5kdW1teS5wb3NpdGlvbi5zZXQob3ggKyB2LnggKyAwLjUsIHYueSArIDAuNSwgb3ogKyB2LnogKyAwLjUpO1xuICAgICAgICB0aGlzLmR1bW15LnNjYWxlLnNldCgxLCAxLCAxKTtcbiAgICAgICAgdGhpcy5kdW1teS5yb3RhdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICAgIHRoaXMuZHVtbXkudXBkYXRlTWF0cml4KCk7XG4gICAgICAgIHRoaXMudm94ZWxJbnN0YW5jZWQuc2V0TWF0cml4QXQoaWR4LCB0aGlzLmR1bW15Lm1hdHJpeCk7XG4gICAgICAgIHRoaXMudm94ZWxJbnN0YW5jZWQuc2V0Q29sb3JBdChpZHgsIHRoaXMudG1wQ29sb3IpO1xuICAgICAgICBwbGFjZWQucHVzaCh2KTtcbiAgICAgICAgaWR4Kys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy52b3hlbEluc3RhbmNlZC5jb3VudCA9IGlkeDtcbiAgICB0aGlzLnZveGVsSW5zdGFuY2VkLmluc3RhbmNlTWF0cml4Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICBpZiAodGhpcy52b3hlbEluc3RhbmNlZC5pbnN0YW5jZUNvbG9yKSB7XG4gICAgICB0aGlzLnZveGVsSW5zdGFuY2VkLmluc3RhbmNlQ29sb3IubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBvdmVybGFwIGluc3RhbmNlcyAoYWx3YXlzIGxpdmUgaW4gY29tcG9zaXRlIG1vZGUgc28gcGxheWVyIHNlZXMgb3ZlcmxhcCBpbnN0YW50bHkhKVxuICAgIGxldCBvSWR4ID0gMDtcbiAgICBmb3IgKGNvbnN0IHYgb2Ygb3ZlcmxhcFZveGVscykge1xuICAgICAgaWYgKG9JZHggPj0gTUFYX0lOU1RBTkNFUykgYnJlYWs7XG4gICAgICB0aGlzLmR1bW15LnBvc2l0aW9uLnNldChveCArIHYueCArIDAuNSwgdi55ICsgMC41LCBveiArIHYueiArIDAuNSk7XG4gICAgICB0aGlzLmR1bW15LnNjYWxlLnNldCgxLCAxLCAxKTtcbiAgICAgIHRoaXMuZHVtbXkudXBkYXRlTWF0cml4KCk7XG4gICAgICB0aGlzLm92ZXJsYXBJbnN0YW5jZWQuc2V0TWF0cml4QXQob0lkeCsrLCB0aGlzLmR1bW15Lm1hdHJpeCk7XG4gICAgfVxuICAgIHRoaXMub3ZlcmxhcEluc3RhbmNlZC5jb3VudCA9IG9JZHg7XG4gICAgdGhpcy5vdmVybGFwSW5zdGFuY2VkLmluc3RhbmNlTWF0cml4Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcblxuICAgIC8vIFVwZGF0ZSBhaXIgcG9ja2V0IGluc3RhbmNlc1xuICAgIGxldCBhSWR4ID0gMDtcbiAgICBmb3IgKGNvbnN0IHYgb2YgYWlyVm94ZWxzKSB7XG4gICAgICBpZiAoYUlkeCA+PSBNQVhfSU5TVEFOQ0VTKSBicmVhaztcbiAgICAgIHRoaXMuZHVtbXkucG9zaXRpb24uc2V0KG94ICsgdi54ICsgMC41LCB2LnkgKyAwLjUsIG96ICsgdi56ICsgMC41KTtcbiAgICAgIHRoaXMuZHVtbXkuc2NhbGUuc2V0KDEsIDEsIDEpO1xuICAgICAgdGhpcy5kdW1teS51cGRhdGVNYXRyaXgoKTtcbiAgICAgIHRoaXMuYWlyUG9ja2V0SW5zdGFuY2VkLnNldE1hdHJpeEF0KGFJZHgrKywgdGhpcy5kdW1teS5tYXRyaXgpO1xuICAgIH1cbiAgICB0aGlzLmFpclBvY2tldEluc3RhbmNlZC5jb3VudCA9IGFJZHg7XG4gICAgdGhpcy5haXJQb2NrZXRJbnN0YW5jZWQuaW5zdGFuY2VNYXRyaXgubmVlZHNVcGRhdGUgPSB0cnVlO1xuXG4gICAgLy8gQ3Jpc3Agb3V0ZXIgY3ViZSBlZGdlIGxpbmVzIGZvciBlYWNoIHZveGVsIChtYWtlcyBjb3VudGluZyB1bml0IGN1YmVzIGVmZm9ydGxlc3MpXG4gICAgY29uc3QgZWRnZVZlcnRzOiBudW1iZXJbXSA9IFtdO1xuICAgIGNvbnN0IGhhbGYgPSBWT1hFTF9HQVAgKiAwLjU7XG4gICAgZm9yIChjb25zdCB2IG9mIHBsYWNlZCkge1xuICAgICAgY29uc3QgY3ggPSBveCArIHYueCArIDAuNTtcbiAgICAgIGNvbnN0IGN5ID0gdi55ICsgMC41O1xuICAgICAgY29uc3QgY3ogPSBveiArIHYueiArIDAuNTtcbiAgICAgIGNvbnN0IHgwID0gY3ggLSBoYWxmLCB4MSA9IGN4ICsgaGFsZjtcbiAgICAgIGNvbnN0IHkwID0gY3kgLSBoYWxmLCB5MSA9IGN5ICsgaGFsZjtcbiAgICAgIGNvbnN0IHowID0gY3ogLSBoYWxmLCB6MSA9IGN6ICsgaGFsZjtcbiAgICAgIC8vIFRvcCBzcXVhcmUgJiB2ZXJ0aWNhbCBjb3JuZXIgdGlja3MgKGNsZWFuZXIgJiBmYXN0ZXIgdGhhbiBhbGwgMTIgZWRnZXMpXG4gICAgICBlZGdlVmVydHMucHVzaChcbiAgICAgICAgeDAsIHkxLCB6MCwgeDEsIHkxLCB6MCxcbiAgICAgICAgeDEsIHkxLCB6MCwgeDEsIHkxLCB6MSxcbiAgICAgICAgeDEsIHkxLCB6MSwgeDAsIHkxLCB6MSxcbiAgICAgICAgeDAsIHkxLCB6MSwgeDAsIHkxLCB6MCxcbiAgICAgICAgeDAsIHkwLCB6MCwgeDAsIHkxLCB6MCxcbiAgICAgICAgeDEsIHkwLCB6MCwgeDEsIHkxLCB6MCxcbiAgICAgICAgeDEsIHkwLCB6MSwgeDEsIHkxLCB6MSxcbiAgICAgICAgeDAsIHkwLCB6MSwgeDAsIHkxLCB6MVxuICAgICAgKTtcbiAgICB9XG4gICAgdGhpcy52b3hlbEVkZ2VNZXNoLmdlb21ldHJ5LmRpc3Bvc2UoKTtcbiAgICBjb25zdCBuZXdFZGdlR2VvID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gICAgbmV3RWRnZUdlby5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkZsb2F0MzJCdWZmZXJBdHRyaWJ1dGUoZWRnZVZlcnRzLCAzKSk7XG4gICAgdGhpcy52b3hlbEVkZ2VNZXNoLmdlb21ldHJ5ID0gbmV3RWRnZUdlbztcbiAgfVxuXG4gIC8qKiBUcmlnZ2VyIGFuaW1hdGVkIDNEIGdhbnRyeSBjcmFuZSBsb3dlcmluZyBzZXF1ZW5jZSBhbmQgb3V0Y29tZSBWRlggKi9cbiAgcGxheUNyYW5lTG9hZChyZXN1bHQ6IFZhbGlkYXRpb25SZXN1bHQsIGNhbGxiYWNrczogQ3JhbmVBbmltYXRpb25DYWxsYmFja3MpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jcmFuZUFuaW0/LmFjdGl2ZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdG9wWSA9XG4gICAgICB0aGlzLmN1cnJlbnRDb250cmFjdC5tb2RlID09PSAnc2luZ2xlJ1xuICAgICAgICA/IHRoaXMuY3VycmVudERpbXNBLkhcbiAgICAgICAgOiBNYXRoLm1heCh0aGlzLmN1cnJlbnREaW1zQS5ILCB0aGlzLmN1cnJlbnREaW1zQi5IKTtcblxuICAgIHRoaXMuY3JhbmVQYXlsb2FkTWVzaC52aXNpYmxlID0gdHJ1ZTtcbiAgICBjb25zdCBtYXQgPSB0aGlzLmNyYW5lUGF5bG9hZE1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gICAgaWYgKHJlc3VsdC5zdGF0dXMgPT09ICdleGFjdCcpIHtcbiAgICAgIG1hdC5jb2xvci5zZXRIZXgoMHgzNGQzOTkpO1xuICAgICAgbWF0LmVtaXNzaXZlLnNldEhleCgweDEwYjk4MSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG1hdC5jb2xvci5zZXRIZXgoMHhmOTczMTYpO1xuICAgICAgbWF0LmVtaXNzaXZlLnNldEhleCgweGVmNDQ0NCk7XG4gICAgfVxuXG4gICAgdGhpcy5jcmFuZUFuaW0gPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICB0OiAwLFxuICAgICAgZHVyYXRpb246IDEuNTUsXG4gICAgICBpbXBhY3RlZDogZmFsc2UsXG4gICAgICByZXN1bHQsXG4gICAgICBjYWxsYmFja3MsXG4gICAgICB0YXJnZXRYOiAwLjIsXG4gICAgICB0YXJnZXRaOiAwLjAsXG4gICAgICBkcm9wWTogTWF0aC5tYXgoMS4yLCB0b3BZICsgMC41NSksXG4gICAgfTtcbiAgICBjYWxsYmFja3Mub25DcmFuZVN0YXJ0Py4oKTtcbiAgfVxuXG4gIGlzQ3JhbmVCdXN5KCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBCb29sZWFuKHRoaXMuY3JhbmVBbmltPy5hY3RpdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk92ZXJmbG93Q3ViZXMoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG4gPSBNYXRoLm1pbigxMiwgTWF0aC5tYXgoMywgY291bnQpKTtcbiAgICBjb25zdCB0b3BZID0gTWF0aC5tYXgoMi4yLCB0aGlzLmN1cnJlbnREaW1zQS5IICsgMC42KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKHRoaXMub3ZlcmZsb3dHZW8sIHRoaXMub3ZlcmZsb3dNYXQpO1xuICAgICAgY29uc3QgYW5nbGUgPSAoaSAvIG4pICogTWF0aC5QSSAqIDIgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgbWVzaC5wb3NpdGlvbi5zZXQoXG4gICAgICAgIDAuMiArIE1hdGguY29zKGFuZ2xlKSAqIDEuNCxcbiAgICAgICAgdG9wWSArIE1hdGgucmFuZG9tKCkgKiAxLjEsXG4gICAgICAgIE1hdGguc2luKGFuZ2xlKSAqIDEuMlxuICAgICAgKTtcbiAgICAgIG1lc2guY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICB0aGlzLnNjZW5lLmFkZChtZXNoKTtcbiAgICAgIHRoaXMub3ZlcmZsb3dDdWJlcy5wdXNoKHtcbiAgICAgICAgbWVzaCxcbiAgICAgICAgdmVsOiBuZXcgVEhSRUUuVmVjdG9yMyhcbiAgICAgICAgICBNYXRoLmNvcyhhbmdsZSkgKiAoMi42ICsgTWF0aC5yYW5kb20oKSAqIDEuOCksXG4gICAgICAgICAgMi4yICsgTWF0aC5yYW5kb20oKSAqIDEuOCxcbiAgICAgICAgICBNYXRoLnNpbihhbmdsZSkgKiAoMi42ICsgTWF0aC5yYW5kb20oKSAqIDEuOClcbiAgICAgICAgKSxcbiAgICAgICAgcm90VmVsOiBuZXcgVEhSRUUuVmVjdG9yMyhcbiAgICAgICAgICAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICAgIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYsXG4gICAgICAgICAgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNlxuICAgICAgICApLFxuICAgICAgICBsaWZlOiAyLjIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3VjY2Vzc0J1cnN0KCk6IHZvaWQge1xuICAgIHRoaXMuYnVyc3RQYXJ0aWNsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDkwOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCByID0gMC44ICsgTWF0aC5yYW5kb20oKSAqIDIuNjtcbiAgICAgIHRoaXMuYnVyc3RQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHBvczogbmV3IFRIUkVFLlZlY3RvcjMoMC4yICsgTWF0aC5jb3MoYSkgKiByLCAwLjggKyBNYXRoLnJhbmRvbSgpICogMi4yLCBNYXRoLnNpbihhKSAqIHIpLFxuICAgICAgICB2ZWw6IG5ldyBUSFJFRS5WZWN0b3IzKE1hdGguY29zKGEpICogMS44LCAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy4wLCBNYXRoLnNpbihhKSAqIDEuOCksXG4gICAgICAgIGxpZmU6IDEuMzUsXG4gICAgICAgIG1heExpZmU6IDEuMzUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgKHRoaXMuYnVyc3RQb2ludHMubWF0ZXJpYWwgYXMgVEhSRUUuUG9pbnRzTWF0ZXJpYWwpLm9wYWNpdHkgPSAwLjk1O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDcmFuZUNhYmxlcygpOiB2b2lkIHtcbiAgICAvLyBCb29tIHNpdHMgYXJvdW5kIHdvcmxkIFkgPSA5LjI4XG4gICAgY29uc3QgYm9vbVkgPSA5LjI4ICogdGhpcy5jcmFuZUdyb3VwLnNjYWxlLnk7XG4gICAgY29uc3Qgc3ByZWFkZXJUb3BZID0gdGhpcy50cm9sbGV5R3JvdXAucG9zaXRpb24ueSArIDAuNjU7XG4gICAgY29uc3QgY2FibGVMZW4gPSBNYXRoLm1heCgwLjQsIGJvb21ZIC0gc3ByZWFkZXJUb3BZKTtcbiAgICBmb3IgKGNvbnN0IGNhYmxlIG9mIHRoaXMuY3JhbmVDYWJsZXMpIHtcbiAgICAgIGNhYmxlLnNjYWxlLnNldCgxLCBjYWJsZUxlbiwgMSk7XG4gICAgICBjYWJsZS5wb3NpdGlvbi55ID0gMC42NSArIGNhYmxlTGVuIC8gMjtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICB0aGlzLndhdGVyTWF0LnVuaWZvcm1zLnVUaW1lLnZhbHVlID0gdGhpcy5lbGFwc2VkO1xuXG4gICAgLy8gR2VudGxlIG9jZWFuIGJvYiBvbiBzaGlwICYgaG9sZFxuICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuMTUpICogMC4wNjtcbiAgICBjb25zdCByb2xsID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC44NSkgKiAwLjAwODtcbiAgICB0aGlzLnNoaXBHcm91cC5wb3NpdGlvbi55ID0gYm9iO1xuICAgIHRoaXMuc2hpcEdyb3VwLnJvdGF0aW9uLnogPSByb2xsO1xuICAgIHRoaXMuaG9sZFJvb3QucG9zaXRpb24ueSA9IDAuMDIgKyBib2I7XG4gICAgdGhpcy5ob2xkUm9vdC5yb3RhdGlvbi56ID0gcm9sbDtcblxuICAgIC8vIFRpdGxlIHNjcmVlbiBzbG93IGNpbmVtYXRpYyBpc29tZXRyaWMgb3JiaXRcbiAgICBpZiAodGhpcy50aXRsZU9yYml0TW9kZSkge1xuICAgICAgY29uc3QgYSA9IHRoaXMuZWxhcHNlZCAqIDAuMTY7XG4gICAgICBjb25zdCByYWQgPSAyMC41O1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KE1hdGguY29zKGEpICogcmFkLCAxMy4wLCBNYXRoLnNpbihhKSAqIHJhZCk7XG4gICAgICB0aGlzLmNhbWVyYS5sb29rQXQodGhpcy5kZWZhdWx0VGFyZ2V0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSBhaXIgcG9ja2V0cyAmIG92ZXJsYXAgd2FybmluZ3NcbiAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNi4wKTtcbiAgICAodGhpcy5haXJQb2NrZXRJbnN0YW5jZWQubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwpLm9wYWNpdHkgPSAwLjI1ICsgcHVsc2UgKiAwLjM4O1xuICAgICh0aGlzLm92ZXJsYXBJbnN0YW5jZWQubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwpLmVtaXNzaXZlSW50ZW5zaXR5ID0gMC43ICsgcHVsc2UgKiAwLjg7XG5cbiAgICAvLyBMb2NrLWluIGZsYXNoXG4gICAgaWYgKHRoaXMubG9ja0ZsYXNoVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmxvY2tGbGFzaFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5sb2NrRmxhc2hUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IGVkZ2VNYXQgPSB0aGlzLnZveGVsRWRnZU1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWw7XG4gICAgICBlZGdlTWF0Lm9wYWNpdHkgPSAwLjUyICsgKHRoaXMubG9ja0ZsYXNoVGltZXIgLyAwLjYpICogMC40ODtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZ2FudHJ5IGNyYW5lIGxvYWRpbmcgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuY3JhbmVBbmltPy5hY3RpdmUpIHtcbiAgICAgIGNvbnN0IGFuaW0gPSB0aGlzLmNyYW5lQW5pbTtcbiAgICAgIGFuaW0udCArPSBkdDtcbiAgICAgIGNvbnN0IHAgPSBNYXRoLm1pbigxLCBhbmltLnQgLyBhbmltLmR1cmF0aW9uKTtcbiAgICAgIGNvbnN0IHJlc3RZID0gNy42O1xuXG4gICAgICBpZiAocCA8IDAuNTUpIHtcbiAgICAgICAgLy8gTG93ZXJpbmcgcGhhc2UgKGVhc2UtaW4tb3V0KVxuICAgICAgICBjb25zdCBrID0gcCAvIDAuNTU7XG4gICAgICAgIGNvbnN0IGVhc2UgPSBrIDwgMC41ID8gMiAqIGsgKiBrIDogMSAtIE1hdGgucG93KC0yICogayArIDIsIDIpIC8gMjtcbiAgICAgICAgdGhpcy50cm9sbGV5R3JvdXAucG9zaXRpb24ueSA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKHJlc3RZLCBhbmltLmRyb3BZLCBlYXNlKTtcbiAgICAgICAgdGhpcy50cm9sbGV5R3JvdXAucG9zaXRpb24ueiA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKDEuNiwgYW5pbS50YXJnZXRaLCBlYXNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEltcGFjdCByaWdodCBhdCBwID49IDAuNTVcbiAgICAgICAgaWYgKCFhbmltLmltcGFjdGVkKSB7XG4gICAgICAgICAgYW5pbS5pbXBhY3RlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5jcmFuZVBheWxvYWRNZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoYW5pbS5yZXN1bHQuc3RhdHVzID09PSAnZXhhY3QnKSB7XG4gICAgICAgICAgICB0aGlzLmxvY2tGbGFzaFRpbWVyID0gMC42O1xuICAgICAgICAgICAgdGhpcy5zcGF3blN1Y2Nlc3NCdXJzdCgpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoYW5pbS5yZXN1bHQuc3RhdHVzID09PSAnb3ZlcmZsb3cnKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduT3ZlcmZsb3dDdWJlcyhhbmltLnJlc3VsdC5vdmVyZmxvd0NvdW50KTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGFuaW0ucmVzdWx0LnN0YXR1cyA9PT0gJ2Fpcl9wb2NrZXQnKSB7XG4gICAgICAgICAgICB0aGlzLnNob3dWYWxpZGF0aW9uRlggPSAnYWlyX3BvY2tldCc7XG4gICAgICAgICAgICB0aGlzLnJlYnVpbGRWb3hlbHMoXG4gICAgICAgICAgICAgIHRoaXMuY3VycmVudENvbnRyYWN0LFxuICAgICAgICAgICAgICB0aGlzLmN1cnJlbnRMaW1pdHMsXG4gICAgICAgICAgICAgIHRoaXMuY3VycmVudERpbXNBLFxuICAgICAgICAgICAgICB0aGlzLmN1cnJlbnREaW1zQixcbiAgICAgICAgICAgICAgdGhpcy5jdXJyZW50U3BsaXRcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGFuaW0uY2FsbGJhY2tzLm9uSW1wYWN0Py4oYW5pbS5yZXN1bHQpO1xuICAgICAgICB9XG4gICAgICAgIC8vIFJldHJhY3QgcGhhc2VcbiAgICAgICAgY29uc3QgayA9IChwIC0gMC41NSkgLyAwLjQ1O1xuICAgICAgICBjb25zdCBlYXNlID0gMSAtIE1hdGgucG93KDEgLSBrLCAzKTtcbiAgICAgICAgdGhpcy50cm9sbGV5R3JvdXAucG9zaXRpb24ueSA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKGFuaW0uZHJvcFksIHJlc3RZLCBlYXNlKTtcbiAgICAgICAgdGhpcy50cm9sbGV5R3JvdXAucG9zaXRpb24ueiA9IFRIUkVFLk1hdGhVdGlscy5sZXJwKGFuaW0udGFyZ2V0WiwgMS42LCBlYXNlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlQ3JhbmVDYWJsZXMoKTtcblxuICAgICAgaWYgKHAgPj0gMSkge1xuICAgICAgICBjb25zdCByZXMgPSBhbmltLnJlc3VsdDtcbiAgICAgICAgY29uc3QgY2JzID0gYW5pbS5jYWxsYmFja3M7XG4gICAgICAgIHRoaXMuY3JhbmVBbmltID0gbnVsbDtcbiAgICAgICAgY2JzLm9uQ29tcGxldGU/LihyZXMpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdWJ0bGUgaWRsZSBjcmFuZSBzd2F5XG4gICAgICB0aGlzLnRyb2xsZXlHcm91cC5wb3NpdGlvbi56ID0gMS42ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC43KSAqIDAuMjU7XG4gICAgICB0aGlzLnVwZGF0ZUNyYW5lQ2FibGVzKCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHR1bWJsaW5nIG92ZXJmbG93IGN1YmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMub3ZlcmZsb3dDdWJlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMub3ZlcmZsb3dDdWJlc1tpXTtcbiAgICAgIGMudmVsLnkgLT0gMTMuNSAqIGR0O1xuICAgICAgYy5tZXNoLnBvc2l0aW9uLmFkZFNjYWxlZFZlY3RvcihjLnZlbCwgZHQpO1xuICAgICAgYy5tZXNoLnJvdGF0aW9uLnggKz0gYy5yb3RWZWwueCAqIGR0O1xuICAgICAgYy5tZXNoLnJvdGF0aW9uLnkgKz0gYy5yb3RWZWwueSAqIGR0O1xuICAgICAgYy5tZXNoLnJvdGF0aW9uLnogKz0gYy5yb3RWZWwueiAqIGR0O1xuICAgICAgYy5saWZlIC09IGR0O1xuICAgICAgaWYgKGMubGlmZSA8PSAwIHx8IGMubWVzaC5wb3NpdGlvbi55IDwgLTMuNSkge1xuICAgICAgICB0aGlzLnNjZW5lLnJlbW92ZShjLm1lc2gpO1xuICAgICAgICB0aGlzLm92ZXJmbG93Q3ViZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjZWxlYnJhdG9yeSBwYXJ0aWNsZXNcbiAgICBpZiAodGhpcy5idXJzdFBhcnRpY2xlcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBwb3NBdHRyID0gdGhpcy5idXJzdEdlby5nZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJykgYXMgVEhSRUUuQnVmZmVyQXR0cmlidXRlO1xuICAgICAgbGV0IGFsaXZlID0gMDtcbiAgICAgIGxldCBtYXhBbHBoYSA9IDA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYnVyc3RQYXJ0aWNsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLmJ1cnN0UGFydGljbGVzW2ldO1xuICAgICAgICBwdC5saWZlIC09IGR0O1xuICAgICAgICBpZiAocHQubGlmZSA+IDApIHtcbiAgICAgICAgICBwdC52ZWwueSAtPSAzLjIgKiBkdDtcbiAgICAgICAgICBwdC5wb3MuYWRkU2NhbGVkVmVjdG9yKHB0LnZlbCwgZHQpO1xuICAgICAgICAgIHBvc0F0dHIuc2V0WFlaKGksIHB0LnBvcy54LCBwdC5wb3MueSwgcHQucG9zLnopO1xuICAgICAgICAgIG1heEFscGhhID0gTWF0aC5tYXgobWF4QWxwaGEsIHB0LmxpZmUgLyBwdC5tYXhMaWZlKTtcbiAgICAgICAgICBhbGl2ZSsrO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHBvc0F0dHIuc2V0WFlaKGksIDAsIC01MCwgMCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHBvc0F0dHIubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgICAgKHRoaXMuYnVyc3RQb2ludHMubWF0ZXJpYWwgYXMgVEhSRUUuUG9pbnRzTWF0ZXJpYWwpLm9wYWNpdHkgPSBtYXhBbHBoYSAqIDAuOTU7XG4gICAgICBpZiAoYWxpdmUgPT09IDApIHRoaXMuYnVyc3RQYXJ0aWNsZXMgPSBbXTtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhcmVudCA9IHRoaXMuY2FudmFzLnBhcmVudEVsZW1lbnQ7XG4gICAgY29uc3QgdyA9IHBhcmVudCA/IHBhcmVudC5jbGllbnRXaWR0aCA6IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSBwYXJlbnQgPyBwYXJlbnQuY2xpZW50SGVpZ2h0IDogd2luZG93LmlubmVySGVpZ2h0O1xuICAgIGlmICh3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgLy8gU2xpZ2h0IEZPViBhZGFwdGF0aW9uIGZvciBuYXJyb3cgcG9ydHJhaXQvbGFuZHNjYXBlIHBob25lcyBzbyBzaGlwIHN0YXlzIGZyYW1lZFxuICAgIHRoaXMuY2FtZXJhLmZvdiA9IHcgLyBoIDwgMS4yID8gNDIgOiAzNDtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5jb250cm9scy5kaXNwb3NlKCk7XG4gICAgdGhpcy5yZW5kZXJlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBnZXRDb21wb3NpdGVTb2x1dGlvbiB9IGZyb20gJy4vY29udHJhY3RzJztcbmltcG9ydCB0eXBlIHtcbiAgQ29tcG9zaXRlU3BsaXQsXG4gIENvbnRyYWN0RGVmLFxuICBQcmlzbURpbXMsXG4gIFZhbGlkYXRpb25SZXN1bHQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFZveGVsQ29vcmQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgejogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENvbXBvc2l0ZVZveGVsQW5hbHlzaXMge1xuICB2b3hlbHNBOiBWb3hlbENvb3JkW107XG4gIHZveGVsc0I6IFZveGVsQ29vcmRbXTtcbiAgb3ZlcmxhcFZveGVsczogVm94ZWxDb29yZFtdO1xuICBhaXJQb2NrZXRWb3hlbHM6IFZveGVsQ29vcmRbXTtcbiAgb3ZlcmZsb3dWb3hlbHM6IFZveGVsQ29vcmRbXTtcbiAgdGFyZ2V0Vm94ZWxzOiBWb3hlbENvb3JkW107XG59XG5cbmZ1bmN0aW9uIGtleSh4OiBudW1iZXIsIHk6IG51bWJlciwgejogbnVtYmVyKTogc3RyaW5nIHtcbiAgcmV0dXJuIGAke3h9LCR7eX0sJHt6fWA7XG59XG5cbi8qKlxuICogQ29tcHV0ZSBleGFjdCAzRCB2b3hlbCBicmVha2Rvd24gZm9yIGEgY29tcG9zaXRlIEwtc2hhcGVkIGh1bGwgY29udHJhY3Q6XG4gKiAtIFRhcmdldCBMLWh1bGwgb2NjdXBhbmN5XG4gKiAtIFByaXNtIEEgb2NjdXBhbmN5IChhbmNob3JlZCBhdCBvcmlnaW5BKVxuICogLSBQcmlzbSBCIG9jY3VwYW5jeSAoYW5jaG9yZWQgYXQgb3JpZ2luQilcbiAqIC0gT3ZlcmxhcHBpbmcgdm94ZWxzIChpbiBib3RoIEEgYW5kIEIpXG4gKiAtIE92ZXJmbG93IHZveGVscyAocGxhY2VkIG91dHNpZGUgdGhlIHRhcmdldCBMLWh1bGwpXG4gKiAtIEFpciBwb2NrZXQgdm94ZWxzIChpbnNpZGUgdGFyZ2V0IEwtaHVsbCBidXQgdW5jb3ZlcmVkKVxuICovXG5leHBvcnQgZnVuY3Rpb24gYW5hbHl6ZUNvbXBvc2l0ZVZveGVscyhcbiAgY29udHJhY3Q6IENvbnRyYWN0RGVmLFxuICBkaW1zQTogUHJpc21EaW1zLFxuICBkaW1zQjogUHJpc21EaW1zLFxuICBzcGxpdDogQ29tcG9zaXRlU3BsaXRcbik6IENvbXBvc2l0ZVZveGVsQW5hbHlzaXMge1xuICBjb25zdCBjID0gY29udHJhY3QuY29tcG9zaXRlITtcbiAgY29uc3Qgc29sID0gZ2V0Q29tcG9zaXRlU29sdXRpb24oY29udHJhY3QsIHNwbGl0KTtcbiAgY29uc3QgdGFyZ2V0TWFwID0gbmV3IE1hcDxzdHJpbmcsIFZveGVsQ29vcmQ+KCk7XG5cbiAgLy8gQnVpbGQgZXhhY3QgdGFyZ2V0IEwtaHVsbCB2b3hlbCBzZXQgdXNpbmcgdGhlIGNhbm9uaWNhbCB2ZXJ0aWNhbCBzcGxpdCBoZWlnaHRzXG4gIGNvbnN0IGNhbm9uaWNhbCA9IGdldENvbXBvc2l0ZVNvbHV0aW9uKGNvbnRyYWN0LCAndmVydGljYWwnKTtcbiAgZm9yIChsZXQgeCA9IDA7IHggPCBjYW5vbmljYWwudGFyZ2V0QS5MOyB4KyspIHtcbiAgICBmb3IgKGxldCB6ID0gMDsgeiA8IGNhbm9uaWNhbC50YXJnZXRBLlc7IHorKykge1xuICAgICAgZm9yIChsZXQgeSA9IDA7IHkgPCBjYW5vbmljYWwudGFyZ2V0QS5IOyB5KyspIHtcbiAgICAgICAgY29uc3QgdnggPSBjYW5vbmljYWwub3JpZ2luQS54ICsgeDtcbiAgICAgICAgY29uc3QgdnogPSBjYW5vbmljYWwub3JpZ2luQS56ICsgejtcbiAgICAgICAgdGFyZ2V0TWFwLnNldChrZXkodngsIHksIHZ6KSwgeyB4OiB2eCwgeSwgejogdnogfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGZvciAobGV0IHggPSAwOyB4IDwgY2Fub25pY2FsLnRhcmdldEIuTDsgeCsrKSB7XG4gICAgZm9yIChsZXQgeiA9IDA7IHogPCBjYW5vbmljYWwudGFyZ2V0Qi5XOyB6KyspIHtcbiAgICAgIGZvciAobGV0IHkgPSAwOyB5IDwgY2Fub25pY2FsLnRhcmdldEIuSDsgeSsrKSB7XG4gICAgICAgIGNvbnN0IHZ4ID0gY2Fub25pY2FsLm9yaWdpbkIueCArIHg7XG4gICAgICAgIGNvbnN0IHZ6ID0gY2Fub25pY2FsLm9yaWdpbkIueiArIHo7XG4gICAgICAgIHRhcmdldE1hcC5zZXQoa2V5KHZ4LCB5LCB2eiksIHsgeDogdngsIHksIHo6IHZ6IH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IG1hcEEgPSBuZXcgTWFwPHN0cmluZywgVm94ZWxDb29yZD4oKTtcbiAgY29uc3QgbWFwQiA9IG5ldyBNYXA8c3RyaW5nLCBWb3hlbENvb3JkPigpO1xuICBjb25zdCB2b3hlbHNBOiBWb3hlbENvb3JkW10gPSBbXTtcbiAgY29uc3Qgdm94ZWxzQjogVm94ZWxDb29yZFtdID0gW107XG5cbiAgZm9yIChsZXQgeCA9IDA7IHggPCBkaW1zQS5MOyB4KyspIHtcbiAgICBmb3IgKGxldCB6ID0gMDsgeiA8IGRpbXNBLlc7IHorKykge1xuICAgICAgZm9yIChsZXQgeSA9IDA7IHkgPCBkaW1zQS5IOyB5KyspIHtcbiAgICAgICAgY29uc3QgY29vcmQgPSB7IHg6IHNvbC5vcmlnaW5BLnggKyB4LCB5LCB6OiBzb2wub3JpZ2luQS56ICsgeiB9O1xuICAgICAgICBtYXBBLnNldChrZXkoY29vcmQueCwgY29vcmQueSwgY29vcmQueiksIGNvb3JkKTtcbiAgICAgICAgdm94ZWxzQS5wdXNoKGNvb3JkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBmb3IgKGxldCB4ID0gMDsgeCA8IGRpbXNCLkw7IHgrKykge1xuICAgIGZvciAobGV0IHogPSAwOyB6IDwgZGltc0IuVzsgeisrKSB7XG4gICAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGRpbXNCLkg7IHkrKykge1xuICAgICAgICBjb25zdCBjb29yZCA9IHsgeDogc29sLm9yaWdpbkIueCArIHgsIHksIHo6IHNvbC5vcmlnaW5CLnogKyB6IH07XG4gICAgICAgIG1hcEIuc2V0KGtleShjb29yZC54LCBjb29yZC55LCBjb29yZC56KSwgY29vcmQpO1xuICAgICAgICB2b3hlbHNCLnB1c2goY29vcmQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IG92ZXJsYXBWb3hlbHM6IFZveGVsQ29vcmRbXSA9IFtdO1xuICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBtYXBCLmVudHJpZXMoKSkge1xuICAgIGlmIChtYXBBLmhhcyhrKSkgb3ZlcmxhcFZveGVscy5wdXNoKHYpO1xuICB9XG5cbiAgY29uc3Qgb3ZlcmZsb3dWb3hlbHM6IFZveGVsQ29vcmRbXSA9IFtdO1xuICBjb25zdCB1bmlvblNldCA9IG5ldyBTZXQ8c3RyaW5nPihbLi4ubWFwQS5rZXlzKCksIC4uLm1hcEIua2V5cygpXSk7XG4gIGZvciAoY29uc3QgayBvZiB1bmlvblNldCkge1xuICAgIGlmICghdGFyZ2V0TWFwLmhhcyhrKSkge1xuICAgICAgY29uc3QgdiA9IG1hcEEuZ2V0KGspID8/IG1hcEIuZ2V0KGspITtcbiAgICAgIG92ZXJmbG93Vm94ZWxzLnB1c2godik7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWlyUG9ja2V0Vm94ZWxzOiBWb3hlbENvb3JkW10gPSBbXTtcbiAgZm9yIChjb25zdCBbaywgdl0gb2YgdGFyZ2V0TWFwLmVudHJpZXMoKSkge1xuICAgIGlmICghdW5pb25TZXQuaGFzKGspKSB7XG4gICAgICBhaXJQb2NrZXRWb3hlbHMucHVzaCh2KTtcbiAgICB9XG4gIH1cblxuICAvLyBFbnN1cmUgYyBpcyByZWZlcmVuY2VkIGNsZWFubHlcbiAgdm9pZCBjO1xuXG4gIHJldHVybiB7XG4gICAgdm94ZWxzQSxcbiAgICB2b3hlbHNCLFxuICAgIG92ZXJsYXBWb3hlbHMsXG4gICAgYWlyUG9ja2V0Vm94ZWxzLFxuICAgIG92ZXJmbG93Vm94ZWxzLFxuICAgIHRhcmdldFZveGVsczogQXJyYXkuZnJvbSh0YXJnZXRNYXAudmFsdWVzKCkpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmFsaWRhdGVDb250cmFjdChcbiAgY29udHJhY3Q6IENvbnRyYWN0RGVmLFxuICBkaW1zQTogUHJpc21EaW1zLFxuICBkaW1zQjogUHJpc21EaW1zLFxuICBzcGxpdDogQ29tcG9zaXRlU3BsaXRcbik6IFZhbGlkYXRpb25SZXN1bHQge1xuICBpZiAoY29udHJhY3QubW9kZSA9PT0gJ3NpbmdsZScpIHtcbiAgICBjb25zdCBiYXNlID0gZGltc0EuTCAqIGRpbXNBLlc7XG4gICAgY29uc3QgYnVpbHQgPSBiYXNlICogZGltc0EuSDtcbiAgICBjb25zdCB0YXJnZXQgPSBjb250cmFjdC50YXJnZXRWb2x1bWU7XG4gICAgY29uc3QgZGlmZiA9IGJ1aWx0IC0gdGFyZ2V0O1xuXG4gICAgaWYgKGNvbnRyYWN0LnNwZWNpYWxDb25zdHJhaW50KSB7XG4gICAgICBjb25zdCBzYyA9IGNvbnRyYWN0LnNwZWNpYWxDb25zdHJhaW50O1xuICAgICAgaWYgKHNjLnR5cGUgPT09ICdleGFjdEJhc2UnICYmIGJhc2UgIT09IHNjLnZhbHVlKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc3RhdHVzOiAnY29uc3RyYWludF9taXNtYXRjaCcsXG4gICAgICAgICAgYnVpbHRWb2x1bWU6IGJ1aWx0LFxuICAgICAgICAgIHRhcmdldFZvbHVtZTogdGFyZ2V0LFxuICAgICAgICAgIGRpZmYsXG4gICAgICAgICAgb3ZlcmxhcENvdW50OiAwLFxuICAgICAgICAgIGFpclBvY2tldENvdW50OiBkaWZmIDwgMCA/IE1hdGguYWJzKGRpZmYpIDogMCxcbiAgICAgICAgICBvdmVyZmxvd0NvdW50OiBkaWZmID4gMCA/IGRpZmYgOiAwLFxuICAgICAgICAgIG1lc3NhZ2U6IGBCQVNFIEFSRUEgUkVRVUlSRUQ6ICR7c2MudmFsdWV9IHVcdTAwQjJgLFxuICAgICAgICAgIGRldGFpbDogYEN1cnJlbnQgQmFzZSBCID0gJHtkaW1zQS5MfSBcdTAwRDcgJHtkaW1zQS5XfSA9ICR7YmFzZX0gdVx1MDBCMi4gQWRqdXN0IEwgYW5kIFcgc28gQiA9ICR7c2MudmFsdWV9IHVcdTAwQjIsIHRoZW4gc2V0IEguYCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGlmIChzYy50eXBlID09PSAnZXhhY3RIZWlnaHQnICYmIGRpbXNBLkggIT09IHNjLnZhbHVlKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc3RhdHVzOiAnY29uc3RyYWludF9taXNtYXRjaCcsXG4gICAgICAgICAgYnVpbHRWb2x1bWU6IGJ1aWx0LFxuICAgICAgICAgIHRhcmdldFZvbHVtZTogdGFyZ2V0LFxuICAgICAgICAgIGRpZmYsXG4gICAgICAgICAgb3ZlcmxhcENvdW50OiAwLFxuICAgICAgICAgIGFpclBvY2tldENvdW50OiBkaWZmIDwgMCA/IE1hdGguYWJzKGRpZmYpIDogMCxcbiAgICAgICAgICBvdmVyZmxvd0NvdW50OiBkaWZmID4gMCA/IGRpZmYgOiAwLFxuICAgICAgICAgIG1lc3NhZ2U6IGBTVEFDSyBIRUlHSFQgUkVRVUlSRUQ6IEggPSAke3NjLnZhbHVlfWAsXG4gICAgICAgICAgZGV0YWlsOiBgQ3VycmVudCBIZWlnaHQgSCA9ICR7ZGltc0EuSH0uIEV4dHJ1ZGUgdG8gZXhhY3RseSAke3NjLnZhbHVlfSBsYXllcnMgaGlnaC5gLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChkaWZmID09PSAwKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzdGF0dXM6ICdleGFjdCcsXG4gICAgICAgIGJ1aWx0Vm9sdW1lOiBidWlsdCxcbiAgICAgICAgdGFyZ2V0Vm9sdW1lOiB0YXJnZXQsXG4gICAgICAgIGRpZmY6IDAsXG4gICAgICAgIG92ZXJsYXBDb3VudDogMCxcbiAgICAgICAgYWlyUG9ja2V0Q291bnQ6IDAsXG4gICAgICAgIG92ZXJmbG93Q291bnQ6IDAsXG4gICAgICAgIG1lc3NhZ2U6ICdDQVJHTyBMT0NLRUQgXHUyMDE0IEVYQUNUIFZPTFVNRSEnLFxuICAgICAgICBkZXRhaWw6IGBWID0gKCR7ZGltc0EuTH0gXHUwMEQ3ICR7ZGltc0EuV30pIFx1MDBENyAke2RpbXNBLkh9ID0gJHtiYXNlfSBcdTAwRDcgJHtkaW1zQS5IfSA9ICR7YnVpbHR9IHVcdTAwQjMuYCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKGRpZmYgPiAwKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzdGF0dXM6ICdvdmVyZmxvdycsXG4gICAgICAgIGJ1aWx0Vm9sdW1lOiBidWlsdCxcbiAgICAgICAgdGFyZ2V0Vm9sdW1lOiB0YXJnZXQsXG4gICAgICAgIGRpZmYsXG4gICAgICAgIG92ZXJsYXBDb3VudDogMCxcbiAgICAgICAgYWlyUG9ja2V0Q291bnQ6IDAsXG4gICAgICAgIG92ZXJmbG93Q291bnQ6IGRpZmYsXG4gICAgICAgIG1lc3NhZ2U6IGBERUNLIE9WRVJGTE9XISArJHtkaWZmfSB1XHUwMEIzIE9WRVJgLFxuICAgICAgICBkZXRhaWw6IGBCdWlsdCAke2J1aWx0fSB1XHUwMEIzICgke2RpbXNBLkx9XHUwMEQ3JHtkaW1zQS5XfVx1MDBENyR7ZGltc0EuSH0pIHZzIHRhcmdldCAke3RhcmdldH0gdVx1MDBCMy4gUmVkdWNlIEwsIFcsIG9yIEggYnkgJHtkaWZmfSB1XHUwMEIzLmAsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGNvbnN0IHNob3J0ID0gTWF0aC5hYnMoZGlmZik7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN0YXR1czogJ2Fpcl9wb2NrZXQnLFxuICAgICAgYnVpbHRWb2x1bWU6IGJ1aWx0LFxuICAgICAgdGFyZ2V0Vm9sdW1lOiB0YXJnZXQsXG4gICAgICBkaWZmLFxuICAgICAgb3ZlcmxhcENvdW50OiAwLFxuICAgICAgYWlyUG9ja2V0Q291bnQ6IHNob3J0LFxuICAgICAgb3ZlcmZsb3dDb3VudDogMCxcbiAgICAgIG1lc3NhZ2U6IGBBSVIgUE9DS0VUUyEgJHtzaG9ydH0gdVx1MDBCMyBTSE9SVGAsXG4gICAgICBkZXRhaWw6IGBCdWlsdCAke2J1aWx0fSB1XHUwMEIzICgke2RpbXNBLkx9XHUwMEQ3JHtkaW1zQS5XfVx1MDBENyR7ZGltc0EuSH0pIHZzIHRhcmdldCAke3RhcmdldH0gdVx1MDBCMy4gQWRkICR7c2hvcnR9IG1vcmUgY3ViaWMgdW5pdHMuYCxcbiAgICB9O1xuICB9XG5cbiAgLy8gQ29tcG9zaXRlIEwtU2hhcGVkIEh1bGwgbW9kZVxuICBjb25zdCBhbmFseXNpcyA9IGFuYWx5emVDb21wb3NpdGVWb3hlbHMoY29udHJhY3QsIGRpbXNBLCBkaW1zQiwgc3BsaXQpO1xuICBjb25zdCB2b2xBID0gZGltc0EuTCAqIGRpbXNBLlcgKiBkaW1zQS5IO1xuICBjb25zdCB2b2xCID0gZGltc0IuTCAqIGRpbXNCLlcgKiBkaW1zQi5IO1xuICBjb25zdCBidWlsdCA9IHZvbEEgKyB2b2xCO1xuICBjb25zdCB0YXJnZXQgPSBjb250cmFjdC50YXJnZXRWb2x1bWU7XG4gIGNvbnN0IGRpZmYgPSBidWlsdCAtIHRhcmdldDtcblxuICBpZiAoYW5hbHlzaXMub3ZlcmxhcFZveGVscy5sZW5ndGggPiAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHN0YXR1czogJ292ZXJsYXAnLFxuICAgICAgYnVpbHRWb2x1bWU6IGJ1aWx0LFxuICAgICAgdGFyZ2V0Vm9sdW1lOiB0YXJnZXQsXG4gICAgICBkaWZmLFxuICAgICAgb3ZlcmxhcENvdW50OiBhbmFseXNpcy5vdmVybGFwVm94ZWxzLmxlbmd0aCxcbiAgICAgIGFpclBvY2tldENvdW50OiBhbmFseXNpcy5haXJQb2NrZXRWb3hlbHMubGVuZ3RoLFxuICAgICAgb3ZlcmZsb3dDb3VudDogYW5hbHlzaXMub3ZlcmZsb3dWb3hlbHMubGVuZ3RoLFxuICAgICAgbWVzc2FnZTogYFBSSVNNIE9WRVJMQVAhICR7YW5hbHlzaXMub3ZlcmxhcFZveGVscy5sZW5ndGh9IHVcdTAwQjMgQ09MTElTSU9OYCxcbiAgICAgIGRldGFpbDogYFByaXNtIEEgYW5kIFByaXNtIEIgc2hhcmUgJHthbmFseXNpcy5vdmVybGFwVm94ZWxzLmxlbmd0aH0gdm94ZWxzLiBSZXNpemUgdGhlbSBpbnRvIG5vbi1vdmVybGFwcGluZyBibG9ja3MuYCxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGFuYWx5c2lzLm92ZXJmbG93Vm94ZWxzLmxlbmd0aCA+IDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgc3RhdHVzOiAnb3ZlcmZsb3cnLFxuICAgICAgYnVpbHRWb2x1bWU6IGJ1aWx0LFxuICAgICAgdGFyZ2V0Vm9sdW1lOiB0YXJnZXQsXG4gICAgICBkaWZmLFxuICAgICAgb3ZlcmxhcENvdW50OiAwLFxuICAgICAgYWlyUG9ja2V0Q291bnQ6IGFuYWx5c2lzLmFpclBvY2tldFZveGVscy5sZW5ndGgsXG4gICAgICBvdmVyZmxvd0NvdW50OiBhbmFseXNpcy5vdmVyZmxvd1ZveGVscy5sZW5ndGgsXG4gICAgICBtZXNzYWdlOiBgREVDSyBPVkVSRkxPVyEgJHthbmFseXNpcy5vdmVyZmxvd1ZveGVscy5sZW5ndGh9IHVcdTAwQjMgT1VUU0lERSBIVUxMYCxcbiAgICAgIGRldGFpbDogYFZcdTIwODEgKCR7dm9sQX0pICsgVlx1MjA4MiAoJHt2b2xCfSkgPSAke2J1aWx0fSB1XHUwMEIzIGV4dGVuZHMgb3V0c2lkZSB0aGUgTC1zaGFwZWQgYmx1ZXByaW50LmAsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChhbmFseXNpcy5haXJQb2NrZXRWb3hlbHMubGVuZ3RoID4gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBzdGF0dXM6ICdhaXJfcG9ja2V0JyxcbiAgICAgIGJ1aWx0Vm9sdW1lOiBidWlsdCxcbiAgICAgIHRhcmdldFZvbHVtZTogdGFyZ2V0LFxuICAgICAgZGlmZixcbiAgICAgIG92ZXJsYXBDb3VudDogMCxcbiAgICAgIGFpclBvY2tldENvdW50OiBhbmFseXNpcy5haXJQb2NrZXRWb3hlbHMubGVuZ3RoLFxuICAgICAgb3ZlcmZsb3dDb3VudDogMCxcbiAgICAgIG1lc3NhZ2U6IGBBSVIgUE9DS0VUUyEgJHthbmFseXNpcy5haXJQb2NrZXRWb3hlbHMubGVuZ3RofSB1XHUwMEIzIFVORklMTEVEYCxcbiAgICAgIGRldGFpbDogYFZcdTIwODEgKCR7dm9sQX0pICsgVlx1MjA4MiAoJHt2b2xCfSkgPSAke2J1aWx0fSB1XHUwMEIzLiBGaWxsIHRoZSByZW1haW5pbmcgJHthbmFseXNpcy5haXJQb2NrZXRWb3hlbHMubGVuZ3RofSBnbG93aW5nIHNwYWNlcy5gLFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHN0YXR1czogJ2V4YWN0JyxcbiAgICBidWlsdFZvbHVtZTogYnVpbHQsXG4gICAgdGFyZ2V0Vm9sdW1lOiB0YXJnZXQsXG4gICAgZGlmZjogMCxcbiAgICBvdmVybGFwQ291bnQ6IDAsXG4gICAgYWlyUG9ja2V0Q291bnQ6IDAsXG4gICAgb3ZlcmZsb3dDb3VudDogMCxcbiAgICBtZXNzYWdlOiAnQ09NUE9TSVRFIEhVTEwgTE9DS0VEIScsXG4gICAgZGV0YWlsOiBgViA9IFZcdTIwODEgKyBWXHUyMDgyID0gJHt2b2xBfSArICR7dm9sQn0gPSAke2J1aWx0fSB1XHUwMEIzIHdpdGggemVybyBvdmVybGFwIWAsXG4gIH07XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHR5cGUgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2FybXVwT3B0aW9ucyB7XG4gIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIGNhbWVyYTogVEhSRUUuQ2FtZXJhO1xuICBjb21wb3Nlcj86IEVmZmVjdENvbXBvc2VyO1xuICBkZWZlcnJlZE9iamVjdHM/OiBUSFJFRS5PYmplY3QzRFtdO1xuICB0ZXh0dXJlcz86IFRIUkVFLlRleHR1cmVbXTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHdhcm11cFNoYWRlcnMoe1xuICByZW5kZXJlcixcbiAgc2NlbmUsXG4gIGNhbWVyYSxcbiAgY29tcG9zZXIsXG4gIGRlZmVycmVkT2JqZWN0cyA9IFtdLFxuICB0ZXh0dXJlcyA9IFtdLFxufTogV2FybXVwT3B0aW9ucyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzYXZlZFN0YXRlOiBBcnJheTx7XG4gICAgb2JqOiBUSFJFRS5PYmplY3QzRDtcbiAgICB2aXNpYmxlOiBib29sZWFuO1xuICAgIGZydXN0dW1DdWxsZWQ6IGJvb2xlYW47XG4gIH0+ID0gW107XG5cbiAgY29uc3QgbGl2ZVZpc2libGVMaWdodHMgPSBuZXcgU2V0PFRIUkVFLkxpZ2h0PigpO1xuICBzY2VuZS50cmF2ZXJzZVZpc2libGUoKG9iaikgPT4ge1xuICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkgbGl2ZVZpc2libGVMaWdodHMuYWRkKG9iaik7XG4gIH0pO1xuXG4gIGNvbnN0IHN0YWdpbmdHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBzdGFnaW5nR3JvdXAubmFtZSA9ICdfU2hhZGVyV2FybXVwU3RhZ2luZyc7XG4gIGZvciAoY29uc3Qgb2JqIG9mIGRlZmVycmVkT2JqZWN0cykge1xuICAgIGlmICghb2JqLnBhcmVudCkgc3RhZ2luZ0dyb3VwLmFkZChvYmopO1xuICB9XG4gIGlmIChzdGFnaW5nR3JvdXAuY2hpbGRyZW4ubGVuZ3RoID4gMCkgc2NlbmUuYWRkKHN0YWdpbmdHcm91cCk7XG5cbiAgY29uc3QgcHJldlRhcmdldCA9IHJlbmRlcmVyLmdldFJlbmRlclRhcmdldCgpO1xuICBjb25zdCB1c2VzT2Zmc2NyZWVuUGFzcyA9XG4gICAgY29tcG9zZXIgIT09IHVuZGVmaW5lZCAmJlxuICAgIGNvbXBvc2VyLnBhc3Nlcy5maWx0ZXIoKHBhc3MpID0+IHBhc3MuZW5hYmxlZCkubGVuZ3RoID4gMTtcblxuICB0cnkge1xuICAgIHNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkge1xuICAgICAgICBpZiAob2JqLnZpc2libGUgJiYgIWxpdmVWaXNpYmxlTGlnaHRzLmhhcyhvYmopKSB7XG4gICAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICAgIG9iaixcbiAgICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgb2JqLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuQ2FtZXJhKSByZXR1cm47XG4gICAgICBpZiAoIW9iai52aXNpYmxlIHx8IG9iai5mcnVzdHVtQ3VsbGVkKSB7XG4gICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgb2JqLFxuICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICB9KTtcbiAgICAgICAgb2JqLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBvYmouZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0ZXggb2YgdGV4dHVyZXMpIHJlbmRlcmVyLmluaXRUZXh0dXJlKHRleCk7XG5cbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MgJiYgY29tcG9zZXIpIHtcbiAgICAgIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChjb21wb3Nlci5yZWFkQnVmZmVyKTtcbiAgICB9XG4gICAgYXdhaXQgcmVuZGVyZXIuY29tcGlsZUFzeW5jKHNjZW5lLCBjYW1lcmEpO1xuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcykgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KHByZXZUYXJnZXQpO1xuXG4gICAgaWYgKGNvbXBvc2VyKSBjb21wb3Nlci5yZW5kZXIoKTtcbiAgICBlbHNlIHJlbmRlcmVyLnJlbmRlcihzY2VuZSwgY2FtZXJhKTtcblxuICAgIGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gcmVzb2x2ZSgpKSk7XG4gIH0gZmluYWxseSB7XG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzKSByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQocHJldlRhcmdldCk7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBzYXZlZFN0YXRlKSB7XG4gICAgICBlbnRyeS5vYmoudmlzaWJsZSA9IGVudHJ5LnZpc2libGU7XG4gICAgICBlbnRyeS5vYmouZnJ1c3R1bUN1bGxlZCA9IGVudHJ5LmZydXN0dW1DdWxsZWQ7XG4gICAgfVxuICAgIGlmIChzdGFnaW5nR3JvdXAucGFyZW50KSB7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIFsuLi5zdGFnaW5nR3JvdXAuY2hpbGRyZW5dKSBzdGFnaW5nR3JvdXAucmVtb3ZlKGNoaWxkKTtcbiAgICAgIHNjZW5lLnJlbW92ZShzdGFnaW5nR3JvdXApO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFBLFlBQVlBLFlBQVc7OztBQzREdkIsSUFBTSwwQkFBMEI7QUFHaEMsSUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsU0FBUyxnQkFBOEM7QUFDckQsU0FBUSxXQUErQztBQUN6RDtBQUVBLFNBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osTUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsV0FBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsRUFDM0Q7QUFDQSxTQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxRQUFJLFVBQVU7QUFDZCxVQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFVBQUksUUFBUztBQUNiLGdCQUFVO0FBQ1YsdUJBQWlCLElBQUksT0FBTztBQUM1QixjQUFRO0FBQUEsUUFDTjtBQUFBLE1BQ0Y7QUFDQSxhQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzVDLEdBQUcsdUJBQXVCO0FBRTFCLFlBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsTUFDQyxDQUFDLFVBQVU7QUFDVCxxQkFBYSxLQUFLO0FBQ2xCLFlBQUksQ0FBQyxTQUFTO0FBQ1osb0JBQVU7QUFDVixrQkFBUSxLQUFLO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLENBQUMsUUFBUTtBQUNQLHFCQUFhLEtBQUs7QUFDbEIsWUFBSSxDQUFDLFNBQVM7QUFDWixvQkFBVTtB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LElBQ2QsTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sZUFBZTtBQUFBLElBQ2YsT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLE1BQ1QsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLElBQ1g7QUFBQSxFQUNGO0FBQUEsRUFDQTtBQUFBLElBQ0UsSUFBSTtBQUFBLElBQ0osTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLElBQ1AsTUFBTTtBQUFBLElBQ04sY0FBYztBQUFBLElBQ2QsTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sZUFBZTtBQUFBLElBQ2YsT0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUNBO0FBQUEsSUFDRSxJQUFJO0FBQUEsSUFDSixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixjQUFjO0FBQUEsSUFDZCxNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixlQUFlO0FBQUEsSUFDZixPQUFPO0FBQUEsSUFDUCxXQUFXO0FBQUEsTUFDVCxRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsSUFDWDtBQUFBLEVBQ0Y7QUFBQSxFQUNBO0FBQUEsSUFDRSxJQUFJO0FBQUEsSUFDSixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixjQUFjO0FBQUEsSUFDZCxNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixlQUFlO0FBQUEsSUFDZixPQUFPO0FBQUEsSUFDUCxXQUFXO0FBQUEsTUFDVCxRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixNQUFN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RCxZQUFJLGdCQUFnQixDQUFDLGlCQUFrQixPQUFNLFVBQVU7QUFDdkQsMkJBQW1CO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBRUEsVUFBTSxPQUFPLEVBQUU7QUFDZixRQUFJLEtBQUssRUFBRTtBQUNYLHNCQUFrQjtBQUFBLEVBQ3BCO0FBR0EsU0FBTyxPQUFPO0FBQUEsSUFDWixPQUFPO0FBQUEsSUFDUCxJQUFJLFNBQWlCO0FBQ25CLFlBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsWUFBTSxLQUFLLFVBQVU7QUFDckIsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLElBQUssU0FBUSxFQUFFO0FBQzFDLFlBQU0sT0FBTztBQUFBLElBQ2Y7QUFBQSxJQUNBLFFBQVE7QUFDTixlQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsU0FBUztBQUNQLGVBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFFBQVEsR0FBVyxHQUFXLEdBQVcsUUFBbUIsS0FBSztBQUMvRCxZQUFNLFNBQVMsbUJBQW1CLFlBQVksR0FBRyxLQUFLLFFBQVE7QUFDOUQsWUFBTSxTQUFTLFVBQVUsTUFBTSxRQUFRO0FBQ3ZDLGFBQU8sSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksT0FBTyxNQUFNLEtBQUssTUFBTSxDQUFDLENBQUMsQ0FBQztBQUMzRCxhQUFPLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE9BQU8sTUFBTSxLQUFLLE1BQU0sQ0FBQyxDQUFDLENBQUM7QUFDM0QsYUFBTyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxPQUFPLE1BQU0sS0FBSyxNQUFNLENBQUMsQ0FBQyxDQUFDO0FBQzNELGtCQUFZLE1BQU07QUFBQSxJQUNwQjtBQUFBLElBQ0EsY0FBYztBQUFBLElBQ2Q7QUFBQSxJQUNBLFdBQVcsTUFBTSxNQUFNLFVBQVU7QUFBQSxJQUNqQyxnQkFBZ0IsQ0FBQyxTQUFtQixJQUFJLG9CQUFvQixJQUFJO0FBQUEsRUFDbEU7QUFHQSxRQUFNLFFBQVEsSUFBVSxhQUFNO0FBQzlCLFFBQU0sT0FBTyxDQUFDLFFBQWdCO0FBQzVCLDBCQUFzQixJQUFJO0FBQzFCLFVBQU0sT0FBTyxHQUFHO0FBQ2hCLFVBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTLEdBQUcsSUFBSTtBQUMxQyxRQUFJLENBQUMsUUFBUTtBQUNYLGNBQVEsRUFBRTtBQUFBLElBQ1o7QUFDQSxVQUFNLE9BQU87QUFBQSxFQUNmO0FBQ0Esd0JBQXNCLElBQUk7QUFDNUI7QUFFQSxVQUFVLEVBQUUsTUFBTSxDQUFDLFFBQVE7QUFDekIsVUFBUSxNQUFNLHlDQUF5QyxHQUFHO0FBQzVELENBQUM7IiwKICAibmFtZXMiOiBbIlRIUkVFIiwgImtleSIsICJrZXkiLCAiVEhSRUUiLCAiYnVpbHQiLCAidGFyZ2V0IiwgImRpZmYiLCAia2V5Il0KfQo=
