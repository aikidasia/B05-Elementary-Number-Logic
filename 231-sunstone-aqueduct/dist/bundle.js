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

  // ../tmp/pf-build-phaser-shim-DJ3DmT/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-DJ3DmT/phaser-global-shim.cjs"(exports, module) {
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

  // src/levels.ts
  var MAX_DENOMINATOR = 24;
  var MIN_DENOMINATOR = 2;
  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function simplifyFraction(n, d) {
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  function isLowestTerms(n, d) {
    return n > 0 && d > 1 && gcd(n, d) === 1;
  }
  function areEquivalent(n1, d1, n2, d2) {
    return n1 * d2 === n2 * d1;
  }
  function isTankGoalMet(tank, resN, resD) {
    if (!areEquivalent(tank.numerator, tank.denominator, resN, resD)) {
      return false;
    }
    if (tank.goalType === "lowest_terms") {
      return isLowestTerms(tank.numerator, tank.denominator);
    }
    if (tank.goalType === "exact_denominator" && tank.targetDenominator !== void 0) {
      return tank.denominator === tank.targetDenominator;
    }
    return true;
  }
  function describeFractionRelation(resN, resD, tankN, tankD, goalType, targetDenominator) {
    const equiv = areEquivalent(resN, resD, tankN, tankD);
    if (equiv) {
      if (tankD > resD && tankD % resD === 0) {
        const k = tankD / resD;
        const eq = `${resN}/${resD} \xD7 ${k}/${k} = ${tankN}/${tankD}`;
        if (goalType === "lowest_terms" && !isLowestTerms(tankN, tankD)) {
          const g = gcd(tankN, tankD);
          return {
            equation: `${eq} (Aligned)`,
            tip: `Now simplify to lowest terms by dividing top & bottom by ${g}.`,
            balanced: false
          };
        }
        if (goalType === "exact_denominator" && targetDenominator && tankD !== targetDenominator) {
          return {
            equation: `${eq} (Aligned)`,
            tip: `Water height matches! Scale partitions to reach ${targetDenominator} parts.`,
            balanced: false
          };
        }
        return {
          equation: `${eq} \u2713`,
          tip: "Exact equivalent fraction! Ready to open the main sluice.",
          balanced: true
        };
      }
      if (resD > tankD && resD % tankD === 0) {
        const k = resD / tankD;
        const eq = `${resN}/${resD} \xF7 ${k}/${k} = ${tankN}/${tankD}`;
        if (goalType === "lowest_terms" && !isLowestTerms(tankN, tankD)) {
          const g = gcd(tankN, tankD);
          return {
            equation: `${eq} (Aligned)`,
            tip: `Divide both by ${g} to finish simplifying to lowest terms.`,
            balanced: false
          };
        }
        if (goalType === "exact_denominator" && targetDenominator && tankD !== targetDenominator) {
          return {
            equation: `${eq} (Aligned)`,
            tip: `Water height matches! Scale partitions to reach ${targetDenominator} parts.`,
            balanced: false
          };
        }
        return {
          equation: `${eq} \u2713`,
          tip: goalType === "lowest_terms" ? "Simplified to lowest terms! Ready to open the sluice." : "Exact equivalent fraction! Ready to open the sluice.",
          balanced: true
        };
      }
      const simp = simplifyFraction(resN, resD);
      if (goalType === "lowest_terms" && !isLowestTerms(tankN, tankD)) {
        const g = gcd(tankN, tankD);
        return {
          equation: `${resN}/${resD} = ${tankN}/${tankD} (Aligned)`,
          tip: `Water matches! Simplify by dividing numerator & denominator by ${g}.`,
          balanced: false
        };
      }
      if (goalType === "exact_denominator" && targetDenominator && tankD !== targetDenominator) {
        return {
          equation: `${resN}/${resD} = ${tankN}/${tankD} (Aligned)`,
          tip: `Water matches! Adjust partitions to ${targetDenominator} parts.`,
          balanced: false
        };
      }
      return {
        equation: `${resN}/${resD} = ${simp.n}/${simp.d} = ${tankN}/${tankD} \u2713`,
        tip: "Equivalent fractions aligned! Ready to open the sluice.",
        balanced: true
      };
    }
    const resVal = resN / resD;
    const tankVal = tankN / tankD;
    const cmp = tankVal < resVal ? "<" : ">";
    const dir = tankVal < resVal ? "Raise flow (+)" : "Lower flow (\u2212)";
    if (goalType === "exact_denominator" && targetDenominator && tankD === targetDenominator) {
      if (targetDenominator % resD === 0) {
        const k = targetDenominator / resD;
        return {
          equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
          tip: `Hint: ${resD} \xD7 ${k} = ${targetDenominator}. Multiply numerator ${resN} by ${k}, or ${dir.toLowerCase()}.`,
          balanced: false
        };
      }
      if (resD % targetDenominator === 0) {
        const k = resD / targetDenominator;
        return {
          equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
          tip: `Hint: ${resD} \xF7 ${k} = ${targetDenominator}. Divide numerator ${resN} by ${k}, or ${dir.toLowerCase()}.`,
          balanced: false
        };
      }
    }
    if (goalType === "lowest_terms") {
      return {
        equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
        tip: `${dir} to align water levels, then use \xF72 or \xF73 to simplify to lowest terms.`,
        balanced: false
      };
    }
    return {
      equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
      tip: `${dir} until the turquoise water aligns with ${resN}/${resD}.`,
      balanced: false
    };
  }
  var ARCH_LEVELS = [
    {
      id: 1,
      name: "First Conduit",
      skillTag: "Equivalent Fractions (\xD72)",
      hint: "Raise the flow in Tank 1 so its water height matches 1/2 across 4 parts.",
      reservoirNumerator: 1,
      reservoirDenominator: 2,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 1,
          startDenominator: 4,
          goalType: "exact_denominator",
          targetDenominator: 4
        }
      ]
    },
    {
      id: 2,
      name: "Twin Travertine Arch",
      skillTag: "Equivalent Fractions (\xD72)",
      hint: "2/3 multiplied by 2/2 equals how many sixths? Align the water level!",
      reservoirNumerator: 2,
      reservoirDenominator: 3,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 1,
          startDenominator: 6,
          goalType: "exact_denominator",
          targetDenominator: 6
        }
      ]
    },
    {
      id: 3,
      name: "Triple Gate Channel",
      skillTag: "Scaling Up (\xD73)",
      hint: "Match 3/4 using 12 equal partitions (multiply top & bottom by 3).",
      reservoirNumerator: 3,
      reservoirDenominator: 4,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 5,
          startDenominator: 12,
          goalType: "exact_denominator",
          targetDenominator: 12
        }
      ]
    },
    {
      id: 4,
      name: "Simplifying Sluice",
      skillTag: "Simplifying Fractions (\xF72)",
      hint: "Align Tank 1 to 6/8, then use the \xF72 bronze gate to simplify to lowest terms!",
      reservoirNumerator: 6,
      reservoirDenominator: 8,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 4,
          startDenominator: 8,
          goalType: "lowest_terms"
        }
      ]
    },
    {
      id: 5,
      name: "Ancient Cistern",
      skillTag: "Simplifying Fractions (\xF73)",
      hint: "Match 9/12, then divide numerator and denominator by 3 for lowest terms.",
      reservoirNumerator: 9,
      reservoirDenominator: 12,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 6,
          startDenominator: 12,
          goalType: "lowest_terms"
        }
      ]
    },
    {
      id: 6,
      name: "Split Aqueduct",
      skillTag: "Multi-Tank Equivalence",
      hint: "Equalize BOTH downstream tanks to 2/5: one in 10 parts, one in 15 parts.",
      reservoirNumerator: 2,
      reservoirDenominator: 5,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 2,
          startDenominator: 10,
          goalType: "exact_denominator",
          targetDenominator: 10
        },
        {
          id: "t2",
          label: "Tank 2",
          startNumerator: 4,
          startDenominator: 15,
          goalType: "exact_denominator",
          targetDenominator: 15
        }
      ]
    },
    {
      id: 7,
      name: "Grand Gorge Cascade",
      skillTag: "Simplify & Scale Together",
      hint: "Simplify Tank 1 to lowest terms (\xF72) and scale Tank 2 to 12 parts (\xD72).",
      reservoirNumerator: 4,
      reservoirDenominator: 6,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 2,
          startDenominator: 6,
          goalType: "lowest_terms"
        },
        {
          id: "t2",
          label: "Tank 2",
          startNumerator: 5,
          startDenominator: 12,
          goalType: "exact_denominator",
          targetDenominator: 12
        }
      ]
    },
    {
      id: 8,
      name: "Sunstone Summit",
      skillTag: "Master Engineer Challenge",
      hint: "Simplify Tank 1 all the way to lowest terms (\xF72 twice!) and align Tank 2 in 6 parts.",
      reservoirNumerator: 8,
      reservoirDenominator: 12,
      tanks: [
        {
          id: "t1",
          label: "Tank 1",
          startNumerator: 5,
          startDenominator: 12,
          goalType: "lowest_terms"
        },
        {
          id: "t2",
          label: "Tank 2",
          startNumerator: 2,
          startDenominator: 6,
          goalType: "exact_denominator",
          targetDenominator: 6
        }
      ]
    }
  ];

  // src/scenes/AqueductScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var AqueductScene = class extends import_phaser.default.Scene {
    callbacks;
    bgImage;
    engineerSprite;
    sluiceSprite;
    pendulumSprite;
    worldGfx;
    waterGfx;
    overlayGfx;
    tankLabels = [];
    tankBadges = [];
    level;
    tanks = [];
    calipersActive = false;
    pendulumActive = false;
    sluiceOpen = false;
    cascadeTimer = 0;
    overflowTimer = 0;
    overflowTankIndices = [];
    elapsed = 0;
    pendulumAngle = 0;
    pendulumPhase = 0;
    lastPendulumSign = 1;
    engineerBounce = 0;
    particles = [];
    bubbles = [];
    reservoirRect = { x: 200, y: 180, w: 120, h: 200 };
    downstreamRects = [];
    bridgeY = 400;
    spoutX = 900;
    spoutY = 390;
    resizeHandler;
    constructor() {
      super({ key: "AqueductScene" });
    }
    setCallbacks(callbacks) {
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("bg_gorge", "assets/backgrounds/aqueduct_gorge.png");
      this.load.image("engineer", "assets/sprites/engineer.png");
      this.load.image("pendulum", "assets/sprites/tool_pendulum.png");
      this.load.spritesheet("sluice_lever", "assets/sprites/sluice_lever_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.particles = [];
      this.tankLabels = [];
      this.tankBadges = [];
      this.elapsed = 0;
      this.cascadeTimer = 0;
      this.overflowTimer = 0;
      this.engineerBounce = 0;
      this.bubbles = [];
      for (let t = -1; t < 2; t++) {
        for (let i = 0; i < 6; i++) {
          this.bubbles.push({
            tankIdx: t,
            u: 0.14 + Math.random() * 0.72,
            v: Math.random(),
            speed: 0.14 + Math.random() * 0.18,
            r: 2 + Math.random() * 2.5
          });
        }
      }
      this.bgImage = this.add.image(0, 0, "bg_gorge").setOrigin(0.5, 0.5).setDepth(0);
      this.worldGfx = this.add.graphics().setDepth(2);
      this.waterGfx = this.add.graphics().setDepth(4);
      this.overlayGfx = this.add.graphics().setDepth(8);
      this.engineerSprite = this.add.image(0, 0, "engineer").setOrigin(0.5, 1).setDepth(5);
      this.sluiceSprite = this.add.sprite(0, 0, "sluice_lever", 0).setOrigin(0.5, 1).setDepth(6).setInteractive({ useHandCursor: true });
      this.sluiceSprite.on("pointerdown", () => {
        this.callbacks?.onSluiceClick();
      });
      this.pendulumSprite = this.add.image(0, 0, "pendulum").setOrigin(0.5, 0.08).setDepth(9).setVisible(this.pendulumActive);
      this.layoutWorld(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutWorld(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.clearTankTexts();
      });
      if (this.level) {
        this.rebuildTankTexts();
      }
      this.callbacks?.onSceneReady();
    }
    clearTankTexts() {
      for (const t of this.tankLabels) t.destroy();
      for (const b of this.tankBadges) b.destroy();
      this.tankLabels = [];
      this.tankBadges = [];
    }
    rebuildTankTexts() {
      this.clearTankTexts();
      if (!this.level || !this.worldGfx) return;
      const total = 1 + this.tanks.length;
      for (let i = 0; i < total; i++) {
        const label = this.add.text(0, 0, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "22px",
          fontStyle: "bold",
          color: "#fff6df",
          stroke: "#2a1a0e",
          strokeThickness: 5,
          align: "center"
        }).setOrigin(0.5, 0.5).setDepth(10);
        this.tankLabels.push(label);
        const badge = this.add.text(0, 0, "", {
          fontFamily: "SpectralBold, Georgia, serif",
          fontSize: "14px",
          color: "#ffe5b0",
          stroke: "#26170c",
          strokeThickness: 4,
          align: "center"
        }).setOrigin(0.5, 0.5).setDepth(10);
        this.tankBadges.push(badge);
      }
      this.layoutWorld(this.scale.width, this.scale.height);
    }
    syncState(level, tanks, tools, sluiceOpen) {
      const levelChanged = !this.level || this.level.id !== level.id || this.tanks.length !== tanks.length;
      this.level = level;
      this.tanks = tanks;
      this.calipersActive = tools.calipers;
      this.pendulumActive = tools.pendulum;
      this.sluiceOpen = sluiceOpen;
      if (this.sluiceSprite) {
        this.sluiceSprite.setFrame(sluiceOpen ? 1 : 0);
      }
      if (this.pendulumSprite) {
        this.pendulumSprite.setVisible(this.pendulumActive);
      }
      if (levelChanged && this.worldGfx) {
        this.rebuildTankTexts();
      }
    }
    triggerCascade() {
      this.sluiceOpen = true;
      this.cascadeTimer = 2.6;
      this.engineerBounce = 1;
      if (this.sluiceSprite) {
        this.sluiceSprite.setFrame(1);
      }
    }
    triggerOverflow(mismatchedIndices) {
      this.overflowTimer = 1.25;
      this.overflowTankIndices = [...mismatchedIndices];
      if (this.cameras?.main) {
        this.cameras.main.shake(260, 5e-3);
      }
      for (const idx of mismatchedIndices) {
        const rect = this.downstreamRects[idx];
        if (!rect) continue;
        for (let i = 0; i < 24; i++) {
          const angle = -Math.PI * (0.15 + Math.random() * 0.7);
          const speed = 130 + Math.random() * 190;
          this.particles.push({
            x: rect.x + rect.w * (0.15 + Math.random() * 0.7),
            y: rect.y + 8,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            radius: 3.5 + Math.random() * 4.5,
            alpha: 0.95,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.45,
            color: Math.random() > 0.3 ? 3528406 : 12385015
          });
        }
      }
    }
    getEngineerPosition() {
      return {
        x: Math.round(this.engineerSprite?.x ?? 0),
        y: Math.round(this.engineerSprite?.y ?? 0)
      };
    }
    layoutWorld(width, height) {
      if (!width || !height) return;
      if (this.bgImage) {
        const scale = Math.max(width / 2048, height / 1024);
        this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(scale);
      }
      const compact = height < 480 || width < 820;
      const topSafe = compact ? 52 : 74;
      const bottomSafe = compact ? 102 : 126;
      const playH = Math.max(180, height - topSafe - bottomSafe);
      this.bridgeY = topSafe + playH * 0.78;
      const tankH = import_phaser.default.Math.Clamp(playH * 0.56, 118, 225);
      const tankW = import_phaser.default.Math.Clamp(width * 0.125, 86, 136);
      const tankTop = this.bridgeY - tankH - 12;
      const count = Math.max(1, this.tanks.length);
      const spanLeft = width * 0.22;
      const spanRight = width * 0.74;
      this.reservoirRect = {
        x: spanLeft - tankW * 0.5,
        y: tankTop,
        w: tankW,
        h: tankH
      };
      this.downstreamRects = [];
      if (count === 1) {
        const cx = (spanLeft + spanRight) * 0.54;
        this.downstreamRects.push({
          x: cx - tankW * 0.5,
          y: tankTop,
          w: tankW,
          h: tankH
        });
      } else {
        const gap = (spanRight - spanLeft) / (count + 0.45);
        for (let i = 0; i < count; i++) {
          const cx = spanLeft + gap * (i + 1.08);
          this.downstreamRects.push({
            x: cx - tankW * 0.5,
            y: tankTop,
            w: tankW,
            h: tankH
          });
        }
      }
      const engScale = import_phaser.default.Math.Clamp(tankH / 255, 0.44, 0.84);
      if (this.engineerSprite) {
        const engX = Math.max(46, this.reservoirRect.x - tankW * 0.58);
        this.engineerSprite.setPosition(engX, this.bridgeY - 2).setScale(engScale);
      }
      const leverScale = import_phaser.default.Math.Clamp(tankH / 310, 0.38, 0.68);
      const leverX = Math.min(width - 68, spanRight + tankW * 0.95);
      if (this.sluiceSprite) {
        this.sluiceSprite.setPosition(leverX, this.bridgeY + 4).setScale(leverScale);
      }
      this.spoutX = leverX + 38 * leverScale;
      this.spoutY = this.bridgeY + 14;
      if (this.pendulumSprite) {
        const pendScale = import_phaser.default.Math.Clamp(tankH / 340, 0.36, 0.62);
        const firstDown = this.downstreamRects[0] ?? this.reservoirRect;
        const pendX = (this.reservoirRect.x + this.reservoirRect.w + firstDown.x) * 0.5;
        this.pendulumSprite.setPosition(pendX, topSafe + 4).setScale(pendScale);
      }
      const allRects = [this.reservoirRect, ...this.downstreamRects];
      for (let i = 0; i < this.tankLabels.length && i < allRects.length; i++) {
        const r = allRects[i];
        this.tankLabels[i].setPosition(r.x + r.w * 0.5, r.y - 20);
        this.tankLabels[i].setFontSize(compact ? "18px" : "22px");
        this.tankBadges[i].setPosition(r.x + r.w * 0.5, r.y - (compact ? 40 : 44));
        this.tankBadges[i].setFontSize(compact ? "12px" : "14px");
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      for (const tank of this.tanks) {
        const targetRatio = tank.numerator / tank.denominator;
        const diff = targetRatio - tank.displayRatio;
        tank.displayRatio += diff * Math.min(1, dt * 10);
        if (Math.abs(diff) < 1e-3) {
          tank.displayRatio = targetRatio;
        }
      }
      for (const b of this.bubbles) {
        b.v += b.speed * dt;
        if (b.v > 1) {
          b.v = 0.02;
          b.u = 0.14 + Math.random() * 0.72;
        }
      }
      if (this.engineerSprite) {
        if (this.engineerBounce > 0) {
          this.engineerBounce = Math.max(0, this.engineerBounce - dt * 1.6);
          const hop = Math.abs(Math.sin(this.engineerBounce * Math.PI * 3)) * 18;
          this.engineerSprite.y = this.bridgeY - 2 - hop;
        } else {
          this.engineerSprite.y = this.bridgeY - 2 + Math.sin(this.elapsed * 2.2) * 1.5;
        }
      }
      if (this.level && this.tanks.length > 0) {
        const closeness = this.computeBalanceCloseness();
        const freq = 2 + closeness * 5.2;
        const maxAngle = 0.42 - closeness * 0.14;
        this.pendulumPhase += dt * freq;
        this.pendulumAngle = Math.sin(this.pendulumPhase) * maxAngle;
        const sign = Math.sin(this.pendulumPhase) >= 0 ? 1 : -1;
        if (sign !== this.lastPendulumSign) {
          this.lastPendulumSign = sign;
          if (this.pendulumActive && closeness > 0.75) {
            this.callbacks?.onPendulumTick();
          }
        }
        if (this.pendulumSprite) {
          this.pendulumSprite.setRotation(this.pendulumAngle);
        }
      }
      if (this.cascadeTimer > 0) {
        this.cascadeTimer = Math.max(0, this.cascadeTimer - dt);
        for (let i = 0; i < 4; i++) {
          this.particles.push({
            x: this.spoutX + (Math.random() - 0.5) * 16,
            y: this.spoutY + (Math.random() - 0.5) * 6,
            vx: 55 + Math.random() * 65,
            vy: 40 + Math.random() * 60,
            radius: 4 + Math.random() * 4.5,
            alpha: 0.92,
            life: 0,
            maxLife: 1.1 + Math.random() * 0.5,
            color: Math.random() > 0.25 ? 3135186 : 13697020
          });
        }
      }
      if (this.overflowTimer > 0) {
        this.overflowTimer = Math.max(0, this.overflowTimer - dt);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += 460 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = 1 - p.life / p.maxLife;
      }
      this.renderWorld();
    }
    computeBalanceCloseness() {
      if (!this.level || this.tanks.length === 0) return 0;
      const target = this.level.reservoirNumerator / this.level.reservoirDenominator;
      let totalErr = 0;
      for (const t of this.tanks) {
        const r = t.numerator / t.denominator;
        totalErr += Math.abs(r - target);
        if (areEquivalent(t.numerator, t.denominator, this.level.reservoirNumerator, this.level.reservoirDenominator)) {
          if (!isTankGoalMet(t, this.level.reservoirNumerator, this.level.reservoirDenominator)) {
            totalErr += 0.08;
          }
        }
      }
      const avgErr = totalErr / this.tanks.length;
      return import_phaser.default.Math.Clamp(1 - avgErr * 2.4, 0, 1);
    }
    renderWorld() {
      const wGfx = this.worldGfx;
      const waterGfx = this.waterGfx;
      const oGfx = this.overlayGfx;
      if (!wGfx || !waterGfx || !oGfx || !this.level) return;
      const width = this.scale.width;
      const height = this.scale.height;
      wGfx.clear();
      waterGfx.clear();
      oGfx.clear();
      oGfx.fillStyle(16771494, 0.06);
      oGfx.fillTriangle(width * 0.12, 0, width * 0.36, 0, width * 0.56, height);
      oGfx.fillTriangle(width * 0.58, 0, width * 0.78, 0, width * 0.94, height);
      const deckTop = this.bridgeY;
      const deckH = 26;
      const archCount = 5;
      const archSpan = width / archCount;
      wGfx.fillStyle(13146210, 1);
      wGfx.fillRect(0, deckTop, width, deckH);
      wGfx.fillStyle(15254414, 1);
      wGfx.fillRect(0, deckTop, width, 6);
      wGfx.fillStyle(9199156, 1);
      wGfx.fillRect(0, deckTop + deckH - 5, width, 5);
      const pierW = Math.max(26, archSpan * 0.2);
      for (let i = 0; i <= archCount; i++) {
        const px = i * archSpan - pierW * 0.5;
        wGfx.fillStyle(11895632, 1);
        wGfx.fillRect(px, deckTop + deckH, pierW, height - deckTop);
        wGfx.fillStyle(14463096, 0.8);
        wGfx.fillRect(px, deckTop + deckH, 6, height - deckTop);
        wGfx.fillStyle(7884071, 0.7);
        wGfx.fillRect(px + pierW - 7, deckTop + deckH, 7, height - deckTop);
        wGfx.fillStyle(14265975, 1);
        wGfx.fillRect(px - 6, deckTop + deckH, pierW + 12, 10);
      }
      for (let i = 0; i < archCount; i++) {
        const cx = (i + 0.5) * archSpan;
        const archR = (archSpan - pierW) * 0.5;
        const archCenterY = deckTop + deckH + archR * 0.85;
        wGfx.lineStyle(12, 13212259, 1);
        wGfx.beginPath();
        wGfx.arc(cx, archCenterY, archR, Math.PI, 0, false);
        wGfx.strokePath();
        wGfx.lineStyle(3, 8541484, 0.9);
        wGfx.beginPath();
        wGfx.arc(cx, archCenterY, archR - 6, Math.PI, 0, false);
        wGfx.strokePath();
      }
      const allRects = [this.reservoirRect, ...this.downstreamRects];
      const pipeY = this.bridgeY - 26;
      for (let i = 0; i < allRects.length - 1; i++) {
        const a = allRects[i];
        const b = allRects[i + 1];
        this.drawBronzePipe(wGfx, a.x + a.w, pipeY, b.x, pipeY);
      }
      const lastRect = allRects[allRects.length - 1];
      this.drawBronzePipe(wGfx, lastRect.x + lastRect.w, pipeY, this.spoutX - 10, pipeY);
      const resRatio = this.level.reservoirNumerator / this.level.reservoirDenominator;
      this.drawGlassTank(
        wGfx,
        waterGfx,
        this.reservoirRect,
        resRatio,
        this.level.reservoirDenominator,
        true,
        false,
        -1
      );
      if (this.tankLabels[0]) {
        this.tankLabels[0].setText(`${this.level.reservoirNumerator}/${this.level.reservoirDenominator}`);
        this.tankBadges[0].setText("RESERVOIR");
      }
      for (let i = 0; i < this.tanks.length; i++) {
        const tank = this.tanks[i];
        const rect = this.downstreamRects[i];
        if (!rect) continue;
        const equiv = areEquivalent(
          tank.numerator,
          tank.denominator,
          this.level.reservoirNumerator,
          this.level.reservoirDenominator
        );
        const goalMet = isTankGoalMet(tank, this.level.reservoirNumerator, this.level.reservoirDenominator);
        const isOverflowing = this.overflowTimer > 0 && this.overflowTankIndices.includes(i);
        this.drawGlassTank(
          wGfx,
          waterGfx,
          rect,
          tank.displayRatio,
          tank.denominator,
          goalMet,
          isOverflowing,
          i
        );
        if (this.tankLabels[i + 1]) {
          this.tankLabels[i + 1].setText(`${tank.numerator}/${tank.denominator}`);
          this.tankLabels[i + 1].setColor(goalMet ? "#a8fff8" : equiv ? "#ffe99c" : "#fff6df");
        }
        if (this.tankBadges[i + 1]) {
          const goalLabel = tank.goalType === "lowest_terms" ? "LOWEST TERMS" : `${tank.targetDenominator} PARTS`;
          this.tankBadges[i + 1].setText(goalMet ? `${goalLabel} \u2713` : goalLabel);
          this.tankBadges[i + 1].setColor(goalMet ? "#7ef2eb" : "#ffe5b0");
        }
      }
      if (this.calipersActive) {
        const targetY = this.reservoirRect.y + this.reservoirRect.h * (1 - resRatio);
        const beamStartX = this.reservoirRect.x - 16;
        const beamEndX = lastRect.x + lastRect.w + 18;
        oGfx.lineStyle(5, 16766315, 0.28);
        oGfx.lineBetween(beamStartX, targetY, beamEndX, targetY);
        oGfx.lineStyle(2, 16773299, 0.95);
        for (let x = beamStartX; x < beamEndX; x += 14) {
          oGfx.lineBetween(x, targetY, Math.min(x + 8, beamEndX), targetY);
        }
        for (const rect of this.downstreamRects) {
          oGfx.fillStyle(15382631, 1);
          oGfx.fillTriangle(rect.x - 12, targetY - 6, rect.x - 12, targetY + 6, rect.x - 2, targetY);
          oGfx.fillTriangle(
            rect.x + rect.w + 12,
            targetY - 6,
            rect.x + rect.w + 12,
            targetY + 6,
            rect.x + rect.w + 2,
            targetY
          );
        }
      }
      if (this.pendulumActive && this.pendulumSprite) {
        const closeness = this.computeBalanceCloseness();
        const px = this.pendulumSprite.x;
        const py = this.pendulumSprite.y + 44 * this.pendulumSprite.scaleY;
        const auraColor = closeness > 0.96 ? 6288876 : closeness > 0.65 ? 16108396 : 14253384;
        oGfx.fillStyle(auraColor, 0.14 + closeness * 0.22);
        oGfx.fillCircle(px, py, 26 + Math.sin(this.elapsed * 6) * 4);
      }
      if (this.cascadeTimer > 0) {
        const streamAlpha = Math.min(0.88, this.cascadeTimer * 0.72);
        const pts = [];
        for (let s = 0; s <= 12; s++) {
          const u = s / 12;
          const px = this.spoutX + u * 108;
          const py = this.spoutY + u * u * (height - this.spoutY + 24);
          pts.push({ x: px, y: py });
        }
        waterGfx.lineStyle(15, 2278086, streamAlpha);
        waterGfx.beginPath();
        waterGfx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) waterGfx.lineTo(pts[i].x, pts[i].y);
        waterGfx.strokePath();
        waterGfx.lineStyle(5, 13172732, streamAlpha * 0.92);
        waterGfx.beginPath();
        waterGfx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) waterGfx.lineTo(pts[i].x - 2, pts[i].y);
        waterGfx.strokePath();
      }
      for (const p of this.particles) {
        oGfx.fillStyle(p.color, p.alpha);
        oGfx.fillCircle(p.x, p.y, p.radius);
      }
    }
    drawBronzePipe(gfx, x1, y1, x2, y2) {
      if (x2 <= x1) return;
      const h = 16;
      gfx.fillStyle(8147748, 1);
      gfx.fillRect(x1, y1 - h * 0.5, x2 - x1, h);
      gfx.fillStyle(13210697, 1);
      gfx.fillRect(x1, y1 - h * 0.5 + 3, x2 - x1, 5);
      gfx.fillStyle(10382386, 1);
      gfx.fillRect(x1, y1 - h * 0.5 - 3, 8, h + 6);
      gfx.fillRect(x2 - 8, y2 - h * 0.5 - 3, 8, h + 6);
    }
    drawGlassTank(bgGfx, waterGfx, rect, ratio, denominator, highlighted, overflowing, tankIdx) {
      const { x, y, w, h } = rect;
      const clampedRatio = import_phaser.default.Math.Clamp(ratio, 0, 1);
      bgGfx.fillStyle(9330996, 1);
      bgGfx.fillRoundedRect(x - 8, y + h, w + 16, 14, 4);
      bgGfx.fillStyle(14265973, 1);
      bgGfx.fillRect(x - 6, y + h, w + 12, 4);
      bgGfx.fillStyle(1256499, 0.42);
      bgGfx.fillRoundedRect(x, y, w, h, 8);
      const waterH = h * clampedRatio;
      const waterTop = y + h - waterH;
      if (waterH > 2) {
        waterGfx.fillStyle(overflowing ? 2009272 : 1481382, 0.88);
        waterGfx.fillRect(x + 3, waterTop, w - 6, waterH - 2);
        const glowH = Math.min(waterH, 28);
        waterGfx.fillStyle(3989724, 0.65);
        waterGfx.fillRect(x + 3, waterTop, w - 6, glowH);
        waterGfx.fillStyle(11075576, 0.9);
        waterGfx.beginPath();
        waterGfx.moveTo(x + 3, waterTop + 5);
        const steps = 10;
        for (let s = 0; s <= steps; s++) {
          const sx = x + 3 + (w - 6) * s / steps;
          const wave = Math.sin(this.elapsed * 3.8 + s * 0.8 + tankIdx * 1.3) * 2.4;
          waterGfx.lineTo(sx, waterTop + wave);
        }
        waterGfx.lineTo(x + w - 3, waterTop + 5);
        waterGfx.closePath();
        waterGfx.fillPath();
        waterGfx.fillStyle(14090237, 0.65);
        for (const b of this.bubbles) {
          if (b.tankIdx !== tankIdx) continue;
          const by = y + h - b.v * waterH;
          if (by > waterTop + 4 && by < y + h - 4) {
            waterGfx.fillCircle(x + 6 + b.u * (w - 12), by, b.r);
          }
        }
      }
      for (let i = 1; i < denominator; i++) {
        const py = y + h * i / denominator;
        waterGfx.lineStyle(1.5, 16774100, 0.72);
        waterGfx.lineBetween(x + 4, py, x + w - 4, py);
        waterGfx.lineStyle(2.5, 15250790, 0.95);
        waterGfx.lineBetween(x, py, x + 8, py);
        waterGfx.lineBetween(x + w - 8, py, x + w, py);
      }
      waterGfx.fillStyle(16777215, 0.22);
      waterGfx.fillRect(x + 8, y + 6, 8, h - 12);
      const borderCol = overflowing ? 15885390 : highlighted ? 8319723 : 13210697;
      waterGfx.lineStyle(3.5, borderCol, 1);
      waterGfx.strokeRoundedRect(x, y, w, h, 8);
      waterGfx.fillStyle(11894583, 1);
      waterGfx.fillRoundedRect(x - 5, y - 6, w + 10, 9, 4);
      waterGfx.fillStyle(15911805, 0.85);
      waterGfx.fillRect(x - 3, y - 5, w + 6, 3);
    }
  };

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
  var SFX_TRACKS = {
    bgm: "assets/audio/mediterranean_bgm.mp3",
    gate_clank: "assets/audio/gate_clank.wav",
    lever_pull: "assets/audio/lever_pull.wav",
    water_cascade: "assets/audio/water_cascade.wav",
    water_overflow: "assets/audio/water_overflow.wav",
    pendulum_tick: "assets/audio/pendulum_tick.wav",
    tool_click: "assets/audio/tool_click.wav",
    fanfare: "assets/audio/fanfare.wav"
  };
  var AudioController = class {
    audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: "sunstone_aqueduct_muted",
      defaultSfxMinGapMs: 45
    });
    loaded = false;
    bgmStarted = false;
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(SFX_TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.audio.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(key, opts) {
      try {
        this.audio.playSfx(key, opts);
      } catch {
      }
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/ui.ts
  var GameUI = class {
    callbacks;
    titleOverlay;
    btnPlay;
    hudArchName;
    hudArchSkill;
    hudPressure;
    hudScore;
    btnMute;
    feedbackBanner;
    tankControlsRow;
    btnCalipers;
    btnPendulum;
    btnTablet;
    btnSluice;
    scribeTablet;
    scribeTabletBody;
    modalArches;
    archGrid;
    modalComplete;
    completeTitle;
    completeStars;
    completeDesc;
    btnCompleteNext;
    modalGameover;
    feedbackTimeout;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.btnPlay = document.getElementById("btn-play");
      this.hudArchName = document.getElementById("hud-arch-name");
      this.hudArchSkill = document.getElementById("hud-arch-skill");
      this.hudPressure = document.getElementById("hud-pressure");
      this.hudScore = document.getElementById("hud-score");
      this.btnMute = document.getElementById("btn-mute");
      this.feedbackBanner = document.getElementById("feedback-banner");
      this.tankControlsRow = document.getElementById("tank-controls-row");
      this.btnCalipers = document.getElementById("btn-tool-calipers");
      this.btnPendulum = document.getElementById("btn-tool-pendulum");
      this.btnTablet = document.getElementById("btn-tool-tablet");
      this.btnSluice = document.getElementById("btn-sluice");
      this.scribeTablet = document.getElementById("scribe-tablet");
      this.scribeTabletBody = document.getElementById("scribe-tablet-body");
      this.modalArches = document.getElementById("modal-arches");
      this.archGrid = document.getElementById("arch-grid");
      this.modalComplete = document.getElementById("modal-complete");
      this.completeTitle = document.getElementById("complete-title");
      this.completeStars = document.getElementById("complete-stars");
      this.completeDesc = document.getElementById("complete-desc");
      this.btnCompleteNext = document.getElementById("btn-complete-next");
      this.modalGameover = document.getElementById("modal-gameover");
      this.bindEvents();
    }
    bindEvents() {
      this.btnPlay.addEventListener("click", () => this.callbacks.onPlay());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.callbacks.onPlay();
        }
      });
      this.btnCalipers.addEventListener("click", () => this.callbacks.onToggleTool("calipers"));
      this.btnPendulum.addEventListener("click", () => this.callbacks.onToggleTool("pendulum"));
      this.btnTablet.addEventListener("click", () => this.callbacks.onToggleTool("tablet"));
      document.getElementById("btn-tablet-close")?.addEventListener("click", () => {
        this.callbacks.onToggleTool("tablet");
      });
      this.btnSluice.addEventListener("click", () => this.callbacks.onPullSluice());
      document.getElementById("btn-reset")?.addEventListener("click", () => this.callbacks.onResetArch());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      document.getElementById("btn-arches")?.addEventListener("click", () => {
        this.modalArches.classList.add("open");
      });
      document.getElementById("btn-arches-close")?.addEventListener("click", () => {
        this.modalArches.classList.remove("open");
      });
      document.getElementById("btn-complete-replay")?.addEventListener("click", () => {
        this.modalComplete.classList.remove("open");
        this.callbacks.onResetArch();
      });
      this.btnCompleteNext.addEventListener("click", () => {
        this.modalComplete.classList.remove("open");
        this.callbacks.onNextArch();
      });
      document.getElementById("btn-gameover-retry")?.addEventListener("click", () => {
        this.modalGameover.classList.remove("open");
        this.callbacks.onResetArch();
      });
    }
    setPlayReady(ready) {
      this.btnPlay.disabled = !ready;
    }
    render(snapshot, level) {
      const uiRoot = document.getElementById("ui-root");
      if (snapshot.screen === "title") {
        this.titleOverlay.classList.remove("hidden");
        uiRoot?.classList.add("on-title");
      } else {
        this.titleOverlay.classList.add("hidden");
        uiRoot?.classList.remove("on-title");
      }
      if (snapshot.screen === "gameover") {
        this.modalGameover.classList.add("open");
      } else {
        this.modalGameover.classList.remove("open");
      }
      this.hudArchName.textContent = `Arch ${level.id}: ${level.name}`;
      this.hudArchSkill.textContent = level.skillTag;
      this.hudScore.textContent = String(snapshot.score);
      this.hudPressure.textContent = "\u{1F4A7}".repeat(Math.max(0, snapshot.lives)) + "\u25CB".repeat(Math.max(0, 3 - snapshot.lives));
      this.btnMute.textContent = snapshot.muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnCalipers.classList.toggle("active", snapshot.tools.calipers);
      this.btnPendulum.classList.toggle("active", snapshot.tools.pendulum);
      this.btnTablet.classList.toggle("active", snapshot.tools.tablet);
      this.scribeTablet.classList.toggle("open", snapshot.tools.tablet && snapshot.screen === "playing");
      this.renderTankControls(snapshot);
      this.renderScribeTablet(snapshot, level);
      this.renderArchGrid(snapshot);
    }
    renderTankControls(snapshot) {
      this.tankControlsRow.innerHTML = "";
      snapshot.tanks.forEach((tank, idx) => {
        const card = document.createElement("div");
        card.className = `tank-ctrl-card${tank.goalMet ? " aligned" : ""}`;
        const goalText = tank.goalType === "lowest_terms" ? "Lowest Terms" : `Goal: ${tank.targetDenominator} parts`;
        const head = document.createElement("div");
        head.className = "tank-ctrl-head";
        head.innerHTML = `
        <span class="tank-ctrl-name">Tank ${idx + 1}</span>
        <span class="tank-goal-tag${tank.goalMet ? " met" : ""}">${goalText}${tank.goalMet ? " \u2713" : ""}</span>
      `;
        card.appendChild(head);
        const main = document.createElement("div");
        main.className = "tank-ctrl-main";
        const stepper = document.createElement("div");
        stepper.className = "flow-stepper";
        const btnMinus = document.createElement("button");
        btnMinus.className = "step-btn";
        btnMinus.textContent = "\u2212";
        btnMinus.title = "Lower water flow";
        btnMinus.disabled = tank.numerator <= 1;
        btnMinus.addEventListener("click", () => this.callbacks.onAdjustNumerator(idx, -1));
        const readout = document.createElement("span");
        readout.className = "frac-readout";
        readout.textContent = `${tank.numerator}/${tank.denominator}`;
        const btnPlus = document.createElement("button");
        btnPlus.className = "step-btn";
        btnPlus.textContent = "+";
        btnPlus.title = "Raise water flow";
        btnPlus.disabled = tank.numerator >= tank.denominator;
        btnPlus.addEventListener("click", () => this.callbacks.onAdjustNumerator(idx, 1));
        stepper.append(btnMinus, readout, btnPlus);
        const gates = document.createElement("div");
        gates.className = "scale-gates";
        const ops = [
          {
            key: "mul2",
            label: "\xD72",
            enabled: tank.denominator * 2 <= MAX_DENOMINATOR
          },
          {
            key: "mul3",
            label: "\xD73",
            enabled: tank.denominator * 3 <= MAX_DENOMINATOR
          },
          {
            key: "div2",
            label: "\xF72",
            enabled: tank.numerator % 2 === 0 && tank.denominator % 2 === 0 && tank.denominator / 2 >= MIN_DENOMINATOR
          },
          {
            key: "div3",
            label: "\xF73",
            enabled: tank.numerator % 3 === 0 && tank.denominator % 3 === 0 && tank.denominator / 3 >= MIN_DENOMINATOR
          }
        ];
        for (const op of ops) {
          const b = document.createElement("button");
          b.className = "gate-btn";
          b.textContent = op.label;
          b.disabled = !op.enabled;
          b.title = `Scale numerator & denominator by ${op.label}`;
          b.addEventListener("click", () => this.callbacks.onScaleTank(idx, op.key));
          gates.appendChild(b);
        }
        main.append(stepper, gates);
        card.appendChild(main);
        this.tankControlsRow.appendChild(card);
      });
    }
    renderScribeTablet(snapshot, level) {
      const resN = level.reservoirNumerator;
      const resD = level.reservoirDenominator;
      const rowsHtml = snapshot.tanks.map((tank, idx) => {
        const rel = describeFractionRelation(
          resN,
          resD,
          tank.numerator,
          tank.denominator,
          tank.goalType,
          tank.targetDenominator
        );
        return `
          <div class="tablet-row">
            <div><strong>Tank ${idx + 1}</strong> vs Reservoir (${resN}/${resD})</div>
            <div class="tablet-eq">${rel.equation}</div>
            <div class="tablet-tip">${rel.tip}</div>
          </div>
        `;
      }).join("");
      this.scribeTabletBody.innerHTML = `
      ${rowsHtml}
      <div class="tablet-tip" style="margin-top:6px;">
        <strong>Rule:</strong> Multiplying or dividing both top and bottom by the same nonzero number keeps water height equal!
      </div>
    `;
    }
    renderArchGrid(snapshot) {
      this.archGrid.innerHTML = "";
      ARCH_LEVELS.forEach((lvl, idx) => {
        const unlocked = idx <= snapshot.unlockedArch;
        const stars = snapshot.starsByArch[lvl.id] ?? 0;
        const tile = document.createElement("button");
        tile.className = `arch-tile${idx === snapshot.levelIndex ? " current" : ""}${unlocked ? "" : " locked"}`;
        tile.disabled = !unlocked;
        tile.innerHTML = `
        <span class="arch-tile-num">Arch ${lvl.id}</span>
        <span class="arch-tile-frac">${lvl.reservoirNumerator}/${lvl.reservoirDenominator}</span>
        <span class="arch-tile-stars">${unlocked ? "\u2605".repeat(stars) + "\u2606".repeat(3 - stars) : "\u{1F512}"}</span>
      `;
        if (unlocked) {
          tile.addEventListener("click", () => {
            this.modalArches.classList.remove("open");
            this.callbacks.onSelectArch(idx);
          });
        }
        this.archGrid.appendChild(tile);
      });
    }
    showFeedback(message, tone = "info", durationMs = 3400) {
      this.feedbackBanner.textContent = message;
      this.feedbackBanner.className = `visible ${tone === "warn" ? "warn" : tone === "success" ? "success" : ""}`;
      if (this.feedbackTimeout) {
        window.clearTimeout(this.feedbackTimeout);
      }
      this.feedbackTimeout = window.setTimeout(() => {
        this.feedbackBanner.classList.remove("visible");
      }, durationMs);
    }
    showArchComplete(level, stars, scoreEarned, isFinalArch) {
      this.completeTitle.textContent = isFinalArch ? "Aqueduct Mastered!" : `Arch ${level.id} Equalized!`;
      this.completeStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      this.completeDesc.textContent = isFinalArch ? `Every Roman arch flows in perfect harmony! The desert oasis blooms with sparkling turquoise water. (+${scoreEarned} pts)` : `Pressure equalized across ${level.name}! Water rushes to the oasis below. (+${scoreEarned} pts)`;
      this.btnCompleteNext.textContent = isFinalArch ? "Play Again from Arch 1" : "Next Arch";
      this.modalComplete.classList.add("open");
    }
    hideModals() {
      this.modalComplete.classList.remove("open");
      this.modalGameover.classList.remove("open");
      this.modalArches.classList.remove("open");
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedArch: 0,
    starsByArch: {},
    highScore: 0
  };
  var SAVE_KEY = "sunstone_aqueduct_save_v1";
  var SunstoneAqueductApp = class {
    game;
    scene;
    ui;
    audio = new AudioController();
    screen = "title";
    levelIndex = 0;
    tanks = [];
    score = 0;
    lives = 3;
    overflows = 0;
    sluiceOpen = false;
    tools = { calipers: false, pendulum: false, tablet: false };
    saveData = { ...DEFAULT_SAVE, starsByArch: {} };
    completeTimeout;
    constructor() {
      this.scene = new AqueductScene();
      this.scene.setCallbacks({
        onSluiceClick: () => this.pullSluice(),
        onPendulumTick: () => this.audio.playSfx("pendulum_tick", { volume: 0.25 }),
        onSceneReady: () => {
          this.ui.setPlayReady(true);
          this.syncScene();
        }
      });
      this.ui = new GameUI({
        onPlay: () => this.startGame(),
        onAdjustNumerator: (idx, delta) => this.adjustTankNumerator(idx, delta),
        onScaleTank: (idx, op) => this.scaleTank(idx, op),
        onPullSluice: () => this.pullSluice(),
        onToggleTool: (tool) => this.toggleTool(tool),
        onResetArch: () => this.loadLevel(this.levelIndex, true),
        onToggleMute: () => this.toggleMute(),
        onSelectArch: (idx) => this.selectLevel(idx),
        onNextArch: () => this.advanceLevel()
      });
      this.ui.setPlayReady(false);
      this.game = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#2c1e14",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          antialias: true
        },
        scene: [this.scene]
      });
      this.game.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      this.loadLevel(0, false);
      this.bindKeyboard();
      this.registerWindowHandle();
      void this.initPersistenceAndAudio();
    }
    async initPersistenceAndAudio() {
      await this.audio.preload();
      const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === "object") {
        this.saveData = {
          schemaVersion: 1,
          unlockedArch: Number.isFinite(raw.unlockedArch) ? Math.max(0, Math.min(ARCH_LEVELS.length - 1, Number(raw.unlockedArch))) : 0,
          starsByArch: raw.starsByArch && typeof raw.starsByArch === "object" ? { ...raw.starsByArch } : {},
          highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0
        };
      }
      registerAutoSave(
        () => ({
          [SAVE_KEY]: {
            ...this.saveData,
            highScore: Math.max(this.saveData.highScore, this.score)
          }
        }),
        { intervalMs: 12e3 }
      );
      this.renderUI();
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.pullSluice();
        } else if (e.key === "1") {
          this.toggleTool("calipers");
        } else if (e.key === "2") {
          this.toggleTool("pendulum");
        } else if (e.key === "3") {
          this.toggleTool("tablet");
        } else if (e.key.toLowerCase() === "r") {
          this.loadLevel(this.levelIndex, true);
        } else if (e.key.toLowerCase() === "m") {
          this.toggleMute();
        }
      });
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("tool_click");
      this.screen = "playing";
      this.ui.hideModals();
      const lvl = ARCH_LEVELS[this.levelIndex];
      this.ui.showFeedback(lvl.hint, "info", 4200);
      this.syncScene();
      this.renderUI();
    }
    selectLevel(index) {
      const clamped = Math.max(0, Math.min(ARCH_LEVELS.length - 1, index));
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("tool_click");
      this.screen = "playing";
      this.loadLevel(clamped, true);
    }
    advanceLevel() {
      const next = this.levelIndex + 1;
      if (next >= ARCH_LEVELS.length) {
        this.score = 0;
        this.selectLevel(0);
      } else {
        this.selectLevel(next);
      }
    }
    loadLevel(index, showHint) {
      if (this.completeTimeout) {
        window.clearTimeout(this.completeTimeout);
        this.completeTimeout = void 0;
      }
      this.levelIndex = index;
      const lvl = ARCH_LEVELS[this.levelIndex];
      this.lives = 3;
      this.overflows = 0;
      this.sluiceOpen = false;
      if (this.screen === "gameover") {
        this.screen = "playing";
      }
      this.tanks = lvl.tanks.map((spec) => ({
        id: spec.id,
        label: spec.label,
        numerator: spec.startNumerator,
        denominator: spec.startDenominator,
        goalType: spec.goalType,
        targetDenominator: spec.targetDenominator,
        displayRatio: spec.startNumerator / spec.startDenominator
      }));
      this.ui.hideModals();
      this.syncScene();
      this.renderUI();
      if (showHint && this.screen === "playing") {
        this.ui.showFeedback(lvl.hint, "info", 4200);
      }
    }
    adjustTankNumerator(tankIndex, delta) {
      if (this.screen !== "playing" || this.sluiceOpen) return;
      const tank = this.tanks[tankIndex];
      if (!tank) return;
      const nextN = Math.max(1, Math.min(tank.denominator, tank.numerator + delta));
      if (nextN === tank.numerator) return;
      this.audio.unlockAndStartBgm();
      tank.numerator = nextN;
      this.audio.playSfx("gate_clank", { rate: delta > 0 ? 1.06 : 0.94, jitter: 0.03 });
      this.syncScene();
      this.renderUI();
    }
    scaleTank(tankIndex, op) {
      if (this.screen !== "playing" || this.sluiceOpen) return;
      const tank = this.tanks[tankIndex];
      if (!tank) return;
      let nextN = tank.numerator;
      let nextD = tank.denominator;
      if (op === "mul2" && tank.denominator * 2 <= MAX_DENOMINATOR) {
        nextN *= 2;
        nextD *= 2;
      } else if (op === "mul3" && tank.denominator * 3 <= MAX_DENOMINATOR) {
        nextN *= 3;
        nextD *= 3;
      } else if (op === "div2" && tank.numerator % 2 === 0 && tank.denominator % 2 === 0 && tank.denominator / 2 >= MIN_DENOMINATOR) {
        nextN /= 2;
        nextD /= 2;
      } else if (op === "div3" && tank.numerator % 3 === 0 && tank.denominator % 3 === 0 && tank.denominator / 3 >= MIN_DENOMINATOR) {
        nextN /= 3;
        nextD /= 3;
      } else {
        return;
      }
      this.audio.unlockAndStartBgm();
      tank.numerator = nextN;
      tank.denominator = nextD;
      tank.lastOp = op;
      this.audio.playSfx("gate_clank", { rate: op.startsWith("mul") ? 1.12 : 0.88 });
      this.syncScene();
      this.renderUI();
    }
    toggleTool(tool) {
      this.audio.unlockAndStartBgm();
      this.tools[tool] = !this.tools[tool];
      this.audio.playSfx("tool_click", { rate: this.tools[tool] ? 1.08 : 0.92 });
      this.syncScene();
      this.renderUI();
    }
    toggleMute() {
      this.audio.toggleMute();
      this.renderUI();
    }
    pullSluice() {
      if (this.screen !== "playing" || this.sluiceOpen) return;
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("lever_pull");
      const lvl = ARCH_LEVELS[this.levelIndex];
      const mismatchedIndices = [];
      let reason = "";
      this.tanks.forEach((tank, idx) => {
        const equiv = areEquivalent(
          tank.numerator,
          tank.denominator,
          lvl.reservoirNumerator,
          lvl.reservoirDenominator
        );
        const goalMet = isTankGoalMet(tank, lvl.reservoirNumerator, lvl.reservoirDenominator);
        if (!goalMet) {
          mismatchedIndices.push(idx);
          if (!reason) {
            if (!equiv) {
              const tankVal = tank.numerator / tank.denominator;
              const resVal = lvl.reservoirNumerator / lvl.reservoirDenominator;
              const dir = tankVal < resVal ? "too low" : "too high";
              reason = `Overflow! Tank ${idx + 1} (${tank.numerator}/${tank.denominator}) is ${dir} compared to ${lvl.reservoirNumerator}/${lvl.reservoirDenominator}.`;
            } else if (tank.goalType === "lowest_terms") {
              const g = gcd(tank.numerator, tank.denominator);
              reason = `Water aligned, but simplify Tank ${idx + 1} (${tank.numerator}/${tank.denominator}) to lowest terms! Try \xF7${g > 3 ? 2 : g}.`;
            } else if (tank.targetDenominator) {
              reason = `Water aligned, but Tank ${idx + 1} needs ${tank.targetDenominator} parts!`;
            }
          }
        }
      });
      if (mismatchedIndices.length === 0) {
        this.sluiceOpen = true;
        const stars = this.overflows === 0 ? 3 : this.overflows === 1 ? 2 : 1;
        const earned = 150 + stars * 100;
        this.score += earned;
        const prevStars = this.saveData.starsByArch[lvl.id] ?? 0;
        this.saveData.starsByArch[lvl.id] = Math.max(prevStars, stars);
        if (this.levelIndex + 1 > this.saveData.unlockedArch && this.levelIndex + 1 < ARCH_LEVELS.length) {
          this.saveData.unlockedArch = this.levelIndex + 1;
        }
        this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
        void saveState(SAVE_KEY, this.saveData);
        this.scene.triggerCascade();
        this.audio.playSfx("water_cascade");
        this.audio.playSfx("fanfare");
        this.ui.showFeedback("Pressure Equalized! Turquoise water cascades to the oasis!", "success", 2400);
        this.syncScene();
        this.renderUI();
        const isFinal = this.levelIndex === ARCH_LEVELS.length - 1;
        this.completeTimeout = window.setTimeout(() => {
          this.ui.showArchComplete(lvl, stars, earned, isFinal);
        }, 1350);
      } else {
        this.overflows += 1;
        this.lives = Math.max(0, this.lives - 1);
        this.scene.triggerOverflow(mismatchedIndices);
        this.audio.playSfx("water_overflow");
        this.ui.showFeedback(reason, "warn", 4200);
        if (this.lives <= 0) {
          this.screen = "gameover";
        }
        this.syncScene();
        this.renderUI();
      }
    }
    syncScene() {
      const lvl = ARCH_LEVELS[this.levelIndex];
      this.scene.syncState(
        lvl,
        this.tanks,
        { calipers: this.tools.calipers, pendulum: this.tools.pendulum },
        this.sluiceOpen
      );
    }
    renderUI() {
      const lvl = ARCH_LEVELS[this.levelIndex];
      this.ui.render(this.getSnapshot(), lvl);
    }
    getSnapshot() {
      const lvl = ARCH_LEVELS[this.levelIndex];
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        levelIndex: this.levelIndex,
        levelCount: ARCH_LEVELS.length,
        archName: lvl.name,
        reservoir: {
          numerator: lvl.reservoirNumerator,
          denominator: lvl.reservoirDenominator
        },
        tanks: this.tanks.map((t) => ({
          id: t.id,
          numerator: t.numerator,
          denominator: t.denominator,
          goalType: t.goalType,
          targetDenominator: t.targetDenominator,
          aligned: areEquivalent(
            t.numerator,
            t.denominator,
            lvl.reservoirNumerator,
            lvl.reservoirDenominator
          ),
          goalMet: isTankGoalMet(t, lvl.reservoirNumerator, lvl.reservoirDenominator)
        })),
        tools: { ...this.tools },
        player: this.scene.getEngineerPosition(),
        sluiceOpen: this.sluiceOpen,
        overflows: this.overflows,
        unlockedArch: this.saveData.unlockedArch,
        starsByArch: { ...this.saveData.starsByArch },
        muted: this.audio.isMuted()
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.scene.stepSimulation(dt);
          }
        },
        pause() {
          self.game.loop.sleep();
        },
        resume() {
          self.game.loop.wake();
        },
        startGame() {
          self.startGame();
        },
        selectLevel(index) {
          self.selectLevel(index);
        },
        pullSluice() {
          self.pullSluice();
        },
        adjustTankNumerator(tankIndex, delta) {
          self.adjustTankNumerator(tankIndex, delta);
        },
        scaleTank(tankIndex, op) {
          self.scaleTank(tankIndex, op);
        },
        toggleTool(tool) {
          self.toggleTool(tool);
        }
      };
    }
  };
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    new SunstoneAqueductApp();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURKM0RtVC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvc2NlbmVzL0FxdWVkdWN0U2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgU2F2ZURhdGEsIFRhbmtTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgQVJDSF9MRVZFTFMsXG4gIE1BWF9ERU5PTUlOQVRPUixcbiAgTUlOX0RFTk9NSU5BVE9SLFxuICBhcmVFcXVpdmFsZW50LFxuICBnY2QsXG4gIGlzVGFua0dvYWxNZXQsXG59IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IEFxdWVkdWN0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9BcXVlZHVjdFNjZW5lJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkQXJjaDogMCxcbiAgc3RhcnNCeUFyY2g6IHt9LFxuICBoaWdoU2NvcmU6IDAsXG59O1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzdW5zdG9uZV9hcXVlZHVjdF9zYXZlX3YxJztcblxuY2xhc3MgU3Vuc3RvbmVBcXVlZHVjdEFwcCB7XG4gIHByaXZhdGUgZ2FtZTogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmU6IEFxdWVkdWN0U2NlbmU7XG4gIHByaXZhdGUgdWk6IEdhbWVVSTtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgdGFua3M6IFRhbmtTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBvdmVyZmxvd3MgPSAwO1xuICBwcml2YXRlIHNsdWljZU9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b29scyA9IHsgY2FsaXBlcnM6IGZhbHNlLCBwZW5kdWx1bTogZmFsc2UsIHRhYmxldDogZmFsc2UgfTtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgc3RhcnNCeUFyY2g6IHt9IH07XG4gIHByaXZhdGUgY29tcGxldGVUaW1lb3V0PzogbnVtYmVyO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuc2NlbmUgPSBuZXcgQXF1ZWR1Y3RTY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuc2V0Q2FsbGJhY2tzKHtcbiAgICAgIG9uU2x1aWNlQ2xpY2s6ICgpID0+IHRoaXMucHVsbFNsdWljZSgpLFxuICAgICAgb25QZW5kdWx1bVRpY2s6ICgpID0+IHRoaXMuYXVkaW8ucGxheVNmeCgncGVuZHVsdW1fdGljaycsIHsgdm9sdW1lOiAwLjI1IH0pLFxuICAgICAgb25TY2VuZVJlYWR5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMudWkuc2V0UGxheVJlYWR5KHRydWUpO1xuICAgICAgICB0aGlzLnN5bmNTY2VuZSgpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkgPSBuZXcgR2FtZVVJKHtcbiAgICAgIG9uUGxheTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uQWRqdXN0TnVtZXJhdG9yOiAoaWR4LCBkZWx0YSkgPT4gdGhpcy5hZGp1c3RUYW5rTnVtZXJhdG9yKGlkeCwgZGVsdGEpLFxuICAgICAgb25TY2FsZVRhbms6IChpZHgsIG9wKSA9PiB0aGlzLnNjYWxlVGFuayhpZHgsIG9wKSxcbiAgICAgIG9uUHVsbFNsdWljZTogKCkgPT4gdGhpcy5wdWxsU2x1aWNlKCksXG4gICAgICBvblRvZ2dsZVRvb2w6ICh0b29sKSA9PiB0aGlzLnRvZ2dsZVRvb2wodG9vbCksXG4gICAgICBvblJlc2V0QXJjaDogKCkgPT4gdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCB0cnVlKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy50b2dnbGVNdXRlKCksXG4gICAgICBvblNlbGVjdEFyY2g6IChpZHgpID0+IHRoaXMuc2VsZWN0TGV2ZWwoaWR4KSxcbiAgICAgIG9uTmV4dEFyY2g6ICgpID0+IHRoaXMuYWR2YW5jZUxldmVsKCksXG4gICAgfSk7XG4gICAgdGhpcy51aS5zZXRQbGF5UmVhZHkoZmFsc2UpO1xuXG4gICAgdGhpcy5nYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmMxZTE0JyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5zY2VuZV0sXG4gICAgfSk7XG5cbiAgICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgICB0aGlzLmdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaW5pdFBlcnNpc3RlbmNlQW5kQXVkaW8oKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaW5pdFBlcnNpc3RlbmNlQW5kQXVkaW8oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgICBpZiAocmF3ICYmIHR5cGVvZiByYXcgPT09ICdvYmplY3QnKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgICB1bmxvY2tlZEFyY2g6IE51bWJlci5pc0Zpbml0ZShyYXcudW5sb2NrZWRBcmNoKVxuICAgICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oQVJDSF9MRVZFTFMubGVuZ3RoIC0gMSwgTnVtYmVyKHJhdy51bmxvY2tlZEFyY2gpKSlcbiAgICAgICAgICA6IDAsXG4gICAgICAgIHN0YXJzQnlBcmNoOlxuICAgICAgICAgIHJhdy5zdGFyc0J5QXJjaCAmJiB0eXBlb2YgcmF3LnN0YXJzQnlBcmNoID09PSAnb2JqZWN0JyA/IHsgLi4ucmF3LnN0YXJzQnlBcmNoIH0gOiB7fSxcbiAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBOdW1iZXIocmF3LmhpZ2hTY29yZSkgOiAwLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NBVkVfS0VZXToge1xuICAgICAgICAgIC4uLnRoaXMuc2F2ZURhdGEsXG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICAgIH0sXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnB1bGxTbHVpY2UoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgICB0aGlzLnRvZ2dsZVRvb2woJ2NhbGlwZXJzJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgICAgdGhpcy50b2dnbGVUb29sKCdwZW5kdWx1bScpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlVG9vbCgndGFibGV0Jyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdyJykge1xuICAgICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndG9vbF9jbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuaGlkZU1vZGFscygpO1xuICAgIGNvbnN0IGx2bCA9IEFSQ0hfTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy51aS5zaG93RmVlZGJhY2sobHZsLmhpbnQsICdpbmZvJywgNDIwMCk7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBzZWxlY3RMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEFSQ0hfTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndG9vbF9jbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubG9hZExldmVsKGNsYW1wZWQsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlTGV2ZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubGV2ZWxJbmRleCArIDE7XG4gICAgaWYgKG5leHQgPj0gQVJDSF9MRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMuc2VsZWN0TGV2ZWwoMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0TGV2ZWwobmV4dCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgc2hvd0hpbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb21wbGV0ZVRpbWVvdXQpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5jb21wbGV0ZVRpbWVvdXQpO1xuICAgICAgdGhpcy5jb21wbGV0ZVRpbWVvdXQgPSB1bmRlZmluZWQ7XG4gICAgfVxuICAgIHRoaXMubGV2ZWxJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IGx2bCA9IEFSQ0hfTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5vdmVyZmxvd3MgPSAwO1xuICAgIHRoaXMuc2x1aWNlT3BlbiA9IGZhbHNlO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgfVxuXG4gICAgdGhpcy50YW5rcyA9IGx2bC50YW5rcy5tYXAoKHNwZWMpID0+ICh7XG4gICAgICBpZDogc3BlYy5pZCxcbiAgICAgIGxhYmVsOiBzcGVjLmxhYmVsLFxuICAgICAgbnVtZXJhdG9yOiBzcGVjLnN0YXJ0TnVtZXJhdG9yLFxuICAgICAgZGVub21pbmF0b3I6IHNwZWMuc3RhcnREZW5vbWluYXRvcixcbiAgICAgIGdvYWxUeXBlOiBzcGVjLmdvYWxUeXBlLFxuICAgICAgdGFyZ2V0RGVub21pbmF0b3I6IHNwZWMudGFyZ2V0RGVub21pbmF0b3IsXG4gICAgICBkaXNwbGF5UmF0aW86IHNwZWMuc3RhcnROdW1lcmF0b3IgLyBzcGVjLnN0YXJ0RGVub21pbmF0b3IsXG4gICAgfSkpO1xuXG4gICAgdGhpcy51aS5oaWRlTW9kYWxzKCk7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG5cbiAgICBpZiAoc2hvd0hpbnQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51aS5zaG93RmVlZGJhY2sobHZsLmhpbnQsICdpbmZvJywgNDIwMCk7XG4gICAgfVxuICB9XG5cbiAgYWRqdXN0VGFua051bWVyYXRvcih0YW5rSW5kZXg6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2x1aWNlT3BlbikgcmV0dXJuO1xuICAgIGNvbnN0IHRhbmsgPSB0aGlzLnRhbmtzW3RhbmtJbmRleF07XG4gICAgaWYgKCF0YW5rKSByZXR1cm47XG4gICAgY29uc3QgbmV4dE4gPSBNYXRoLm1heCgxLCBNYXRoLm1pbih0YW5rLmRlbm9taW5hdG9yLCB0YW5rLm51bWVyYXRvciArIGRlbHRhKSk7XG4gICAgaWYgKG5leHROID09PSB0YW5rLm51bWVyYXRvcikgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRhbmsubnVtZXJhdG9yID0gbmV4dE47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdnYXRlX2NsYW5rJywgeyByYXRlOiBkZWx0YSA+IDAgPyAxLjA2IDogMC45NCwgaml0dGVyOiAwLjAzIH0pO1xuICAgIHRoaXMuc3luY1NjZW5lKCk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgc2NhbGVUYW5rKHRhbmtJbmRleDogbnVtYmVyLCBvcDogJ211bDInIHwgJ211bDMnIHwgJ2RpdjInIHwgJ2RpdjMnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zbHVpY2VPcGVuKSByZXR1cm47XG4gICAgY29uc3QgdGFuayA9IHRoaXMudGFua3NbdGFua0luZGV4XTtcbiAgICBpZiAoIXRhbmspIHJldHVybjtcblxuICAgIGxldCBuZXh0TiA9IHRhbmsubnVtZXJhdG9yO1xuICAgIGxldCBuZXh0RCA9IHRhbmsuZGVub21pbmF0b3I7XG4gICAgaWYgKG9wID09PSAnbXVsMicgJiYgdGFuay5kZW5vbWluYXRvciAqIDIgPD0gTUFYX0RFTk9NSU5BVE9SKSB7XG4gICAgICBuZXh0TiAqPSAyO1xuICAgICAgbmV4dEQgKj0gMjtcbiAgICB9IGVsc2UgaWYgKG9wID09PSAnbXVsMycgJiYgdGFuay5kZW5vbWluYXRvciAqIDMgPD0gTUFYX0RFTk9NSU5BVE9SKSB7XG4gICAgICBuZXh0TiAqPSAzO1xuICAgICAgbmV4dEQgKj0gMztcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgb3AgPT09ICdkaXYyJyAmJlxuICAgICAgdGFuay5udW1lcmF0b3IgJSAyID09PSAwICYmXG4gICAgICB0YW5rLmRlbm9taW5hdG9yICUgMiA9PT0gMCAmJlxuICAgICAgdGFuay5kZW5vbWluYXRvciAvIDIgPj0gTUlOX0RFTk9NSU5BVE9SXG4gICAgKSB7XG4gICAgICBuZXh0TiAvPSAyO1xuICAgICAgbmV4dEQgLz0gMjtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgb3AgPT09ICdkaXYzJyAmJlxuICAgICAgdGFuay5udW1lcmF0b3IgJSAzID09PSAwICYmXG4gICAgICB0YW5rLmRlbm9taW5hdG9yICUgMyA9PT0gMCAmJlxuICAgICAgdGFuay5kZW5vbWluYXRvciAvIDMgPj0gTUlOX0RFTk9NSU5BVE9SXG4gICAgKSB7XG4gICAgICBuZXh0TiAvPSAzO1xuICAgICAgbmV4dEQgLz0gMztcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0YW5rLm51bWVyYXRvciA9IG5leHROO1xuICAgIHRhbmsuZGVub21pbmF0b3IgPSBuZXh0RDtcbiAgICB0YW5rLmxhc3RPcCA9IG9wO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ2F0ZV9jbGFuaycsIHsgcmF0ZTogb3Auc3RhcnRzV2l0aCgnbXVsJykgPyAxLjEyIDogMC44OCB9KTtcbiAgICB0aGlzLnN5bmNTY2VuZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHRvZ2dsZVRvb2wodG9vbDogJ2NhbGlwZXJzJyB8ICdwZW5kdWx1bScgfCAndGFibGV0Jyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnRvb2xzW3Rvb2xdID0gIXRoaXMudG9vbHNbdG9vbF07XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0b29sX2NsaWNrJywgeyByYXRlOiB0aGlzLnRvb2xzW3Rvb2xdID8gMS4wOCA6IDAuOTIgfSk7XG4gICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHB1bGxTbHVpY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5zbHVpY2VPcGVuKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbGV2ZXJfcHVsbCcpO1xuXG4gICAgY29uc3QgbHZsID0gQVJDSF9MRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICBjb25zdCBtaXNtYXRjaGVkSW5kaWNlczogbnVtYmVyW10gPSBbXTtcbiAgICBsZXQgcmVhc29uID0gJyc7XG5cbiAgICB0aGlzLnRhbmtzLmZvckVhY2goKHRhbmssIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZXF1aXYgPSBhcmVFcXVpdmFsZW50KFxuICAgICAgICB0YW5rLm51bWVyYXRvcixcbiAgICAgICAgdGFuay5kZW5vbWluYXRvcixcbiAgICAgICAgbHZsLnJlc2Vydm9pck51bWVyYXRvcixcbiAgICAgICAgbHZsLnJlc2Vydm9pckRlbm9taW5hdG9yXG4gICAgICApO1xuICAgICAgY29uc3QgZ29hbE1ldCA9IGlzVGFua0dvYWxNZXQodGFuaywgbHZsLnJlc2Vydm9pck51bWVyYXRvciwgbHZsLnJlc2Vydm9pckRlbm9taW5hdG9yKTtcblxuICAgICAgaWYgKCFnb2FsTWV0KSB7XG4gICAgICAgIG1pc21hdGNoZWRJbmRpY2VzLnB1c2goaWR4KTtcbiAgICAgICAgaWYgKCFyZWFzb24pIHtcbiAgICAgICAgICBpZiAoIWVxdWl2KSB7XG4gICAgICAgICAgICBjb25zdCB0YW5rVmFsID0gdGFuay5udW1lcmF0b3IgLyB0YW5rLmRlbm9taW5hdG9yO1xuICAgICAgICAgICAgY29uc3QgcmVzVmFsID0gbHZsLnJlc2Vydm9pck51bWVyYXRvciAvIGx2bC5yZXNlcnZvaXJEZW5vbWluYXRvcjtcbiAgICAgICAgICAgIGNvbnN0IGRpciA9IHRhbmtWYWwgPCByZXNWYWwgPyAndG9vIGxvdycgOiAndG9vIGhpZ2gnO1xuICAgICAgICAgICAgcmVhc29uID0gYE92ZXJmbG93ISBUYW5rICR7aWR4ICsgMX0gKCR7dGFuay5udW1lcmF0b3J9LyR7dGFuay5kZW5vbWluYXRvcn0pIGlzICR7ZGlyfSBjb21wYXJlZCB0byAke2x2bC5yZXNlcnZvaXJOdW1lcmF0b3J9LyR7bHZsLnJlc2Vydm9pckRlbm9taW5hdG9yfS5gO1xuICAgICAgICAgIH0gZWxzZSBpZiAodGFuay5nb2FsVHlwZSA9PT0gJ2xvd2VzdF90ZXJtcycpIHtcbiAgICAgICAgICAgIGNvbnN0IGcgPSBnY2QodGFuay5udW1lcmF0b3IsIHRhbmsuZGVub21pbmF0b3IpO1xuICAgICAgICAgICAgcmVhc29uID0gYFdhdGVyIGFsaWduZWQsIGJ1dCBzaW1wbGlmeSBUYW5rICR7aWR4ICsgMX0gKCR7dGFuay5udW1lcmF0b3J9LyR7dGFuay5kZW5vbWluYXRvcn0pIHRvIGxvd2VzdCB0ZXJtcyEgVHJ5IFx1MDBGNyR7ZyA+IDMgPyAyIDogZ30uYDtcbiAgICAgICAgICB9IGVsc2UgaWYgKHRhbmsudGFyZ2V0RGVub21pbmF0b3IpIHtcbiAgICAgICAgICAgIHJlYXNvbiA9IGBXYXRlciBhbGlnbmVkLCBidXQgVGFuayAke2lkeCArIDF9IG5lZWRzICR7dGFuay50YXJnZXREZW5vbWluYXRvcn0gcGFydHMhYDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGlmIChtaXNtYXRjaGVkSW5kaWNlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFNVQ0NFU1MhIFByZXNzdXJlIGVxdWFsaXplcyAmIHdhdGVyIGNhc2NhZGVzIHRvIHRoZSBvYXNpcyFcbiAgICAgIHRoaXMuc2x1aWNlT3BlbiA9IHRydWU7XG4gICAgICBjb25zdCBzdGFycyA9IHRoaXMub3ZlcmZsb3dzID09PSAwID8gMyA6IHRoaXMub3ZlcmZsb3dzID09PSAxID8gMiA6IDE7XG4gICAgICBjb25zdCBlYXJuZWQgPSAxNTAgKyBzdGFycyAqIDEwMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuXG4gICAgICBjb25zdCBwcmV2U3RhcnMgPSB0aGlzLnNhdmVEYXRhLnN0YXJzQnlBcmNoW2x2bC5pZF0gPz8gMDtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc3RhcnNCeUFyY2hbbHZsLmlkXSA9IE1hdGgubWF4KHByZXZTdGFycywgc3RhcnMpO1xuICAgICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkQXJjaCAmJiB0aGlzLmxldmVsSW5kZXggKyAxIDwgQVJDSF9MRVZFTFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRBcmNoID0gdGhpcy5sZXZlbEluZGV4ICsgMTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgICB0aGlzLnNjZW5lLnRyaWdnZXJDYXNjYWRlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dhdGVyX2Nhc2NhZGUnKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZmFuZmFyZScpO1xuICAgICAgdGhpcy51aS5zaG93RmVlZGJhY2soJ1ByZXNzdXJlIEVxdWFsaXplZCEgVHVycXVvaXNlIHdhdGVyIGNhc2NhZGVzIHRvIHRoZSBvYXNpcyEnLCAnc3VjY2VzcycsIDI0MDApO1xuICAgICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcblxuICAgICAgY29uc3QgaXNGaW5hbCA9IHRoaXMubGV2ZWxJbmRleCA9PT0gQVJDSF9MRVZFTFMubGVuZ3RoIC0gMTtcbiAgICAgIHRoaXMuY29tcGxldGVUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLnVpLnNob3dBcmNoQ29tcGxldGUobHZsLCBzdGFycywgZWFybmVkLCBpc0ZpbmFsKTtcbiAgICAgIH0sIDEzNTApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBPVkVSRkxPVyFcbiAgICAgIHRoaXMub3ZlcmZsb3dzICs9IDE7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyT3ZlcmZsb3cobWlzbWF0Y2hlZEluZGljZXMpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXRlcl9vdmVyZmxvdycpO1xuICAgICAgdGhpcy51aS5zaG93RmVlZGJhY2socmVhc29uLCAnd2FybicsIDQyMDApO1xuXG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIH1cblxuICAgICAgdGhpcy5zeW5jU2NlbmUoKTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNTY2VuZSgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSBBUkNIX0xFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMuc2NlbmUuc3luY1N0YXRlKFxuICAgICAgbHZsLFxuICAgICAgdGhpcy50YW5rcyxcbiAgICAgIHsgY2FsaXBlcnM6IHRoaXMudG9vbHMuY2FsaXBlcnMsIHBlbmR1bHVtOiB0aGlzLnRvb2xzLnBlbmR1bHVtIH0sXG4gICAgICB0aGlzLnNsdWljZU9wZW5cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSBBUkNIX0xFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMudWkucmVuZGVyKHRoaXMuZ2V0U25hcHNob3QoKSwgbHZsKTtcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsdmwgPSBBUkNIX0xFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGxldmVsQ291bnQ6IEFSQ0hfTEVWRUxTLmxlbmd0aCxcbiAgICAgIGFyY2hOYW1lOiBsdmwubmFtZSxcbiAgICAgIHJlc2Vydm9pcjoge1xuICAgICAgICBudW1lcmF0b3I6IGx2bC5yZXNlcnZvaXJOdW1lcmF0b3IsXG4gICAgICAgIGRlbm9taW5hdG9yOiBsdmwucmVzZXJ2b2lyRGVub21pbmF0b3IsXG4gICAgICB9LFxuICAgICAgdGFua3M6IHRoaXMudGFua3MubWFwKCh0KSA9PiAoe1xuICAgICAgICBpZDogdC5pZCxcbiAgICAgICAgbnVtZXJhdG9yOiB0Lm51bWVyYXRvcixcbiAgICAgICAgZGVub21pbmF0b3I6IHQuZGVub21pbmF0b3IsXG4gICAgICAgIGdvYWxUeXBlOiB0LmdvYWxUeXBlLFxuICAgICAgICB0YXJnZXREZW5vbWluYXRvcjogdC50YXJnZXREZW5vbWluYXRvcixcbiAgICAgICAgYWxpZ25lZDogYXJlRXF1aXZhbGVudChcbiAgICAgICAgICB0Lm51bWVyYXRvcixcbiAgICAgICAgICB0LmRlbm9taW5hdG9yLFxuICAgICAgICAgIGx2bC5yZXNlcnZvaXJOdW1lcmF0b3IsXG4gICAgICAgICAgbHZsLnJlc2Vydm9pckRlbm9taW5hdG9yXG4gICAgICAgICksXG4gICAgICAgIGdvYWxNZXQ6IGlzVGFua0dvYWxNZXQodCwgbHZsLnJlc2Vydm9pck51bWVyYXRvciwgbHZsLnJlc2Vydm9pckRlbm9taW5hdG9yKSxcbiAgICAgIH0pKSxcbiAgICAgIHRvb2xzOiB7IC4uLnRoaXMudG9vbHMgfSxcbiAgICAgIHBsYXllcjogdGhpcy5zY2VuZS5nZXRFbmdpbmVlclBvc2l0aW9uKCksXG4gICAgICBzbHVpY2VPcGVuOiB0aGlzLnNsdWljZU9wZW4sXG4gICAgICBvdmVyZmxvd3M6IHRoaXMub3ZlcmZsb3dzLFxuICAgICAgdW5sb2NrZWRBcmNoOiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkQXJjaCxcbiAgICAgIHN0YXJzQnlBcmNoOiB7IC4uLnRoaXMuc2F2ZURhdGEuc3RhcnNCeUFyY2ggfSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLmdhbWUubG9vcC5zbGVlcCgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5nYW1lLmxvb3Aud2FrZSgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc2VsZWN0TGV2ZWwoaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIHB1bGxTbHVpY2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucHVsbFNsdWljZSgpO1xuICAgICAgfSxcbiAgICAgIGFkanVzdFRhbmtOdW1lcmF0b3IodGFua0luZGV4OiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5hZGp1c3RUYW5rTnVtZXJhdG9yKHRhbmtJbmRleCwgZGVsdGEpO1xuICAgICAgfSxcbiAgICAgIHNjYWxlVGFuayh0YW5rSW5kZXg6IG51bWJlciwgb3A6ICdtdWwyJyB8ICdtdWwzJyB8ICdkaXYyJyB8ICdkaXYzJyk6IHZvaWQge1xuICAgICAgICBzZWxmLnNjYWxlVGFuayh0YW5rSW5kZXgsIG9wKTtcbiAgICAgIH0sXG4gICAgICB0b2dnbGVUb29sKHRvb2w6ICdjYWxpcGVycycgfCAncGVuZHVsdW0nIHwgJ3RhYmxldCcpOiB2b2lkIHtcbiAgICAgICAgc2VsZi50b2dnbGVUb29sKHRvb2wpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGlmIGZvbnRzIEFQSSB1bmF2YWlsYWJsZVxuICB9XG4gIG5ldyBTdW5zdG9uZUFxdWVkdWN0QXBwKCk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB7IEFyY2hMZXZlbCwgVGFua1N0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfREVOT01JTkFUT1IgPSAyNDtcbmV4cG9ydCBjb25zdCBNSU5fREVOT01JTkFUT1IgPSAyO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2NkKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHggPSBNYXRoLmFicyhNYXRoLnJvdW5kKGEpKTtcbiAgbGV0IHkgPSBNYXRoLmFicyhNYXRoLnJvdW5kKGIpKTtcbiAgd2hpbGUgKHkgIT09IDApIHtcbiAgICBjb25zdCB0ID0geTtcbiAgICB5ID0geCAlIHk7XG4gICAgeCA9IHQ7XG4gIH1cbiAgcmV0dXJuIHggfHwgMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNpbXBsaWZ5RnJhY3Rpb24objogbnVtYmVyLCBkOiBudW1iZXIpOiB7IG46IG51bWJlcjsgZDogbnVtYmVyIH0ge1xuICBjb25zdCBnID0gZ2NkKG4sIGQpO1xuICByZXR1cm4geyBuOiBuIC8gZywgZDogZCAvIGcgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzTG93ZXN0VGVybXMobjogbnVtYmVyLCBkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIG4gPiAwICYmIGQgPiAxICYmIGdjZChuLCBkKSA9PT0gMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFyZUVxdWl2YWxlbnQobjE6IG51bWJlciwgZDE6IG51bWJlciwgbjI6IG51bWJlciwgZDI6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gbjEgKiBkMiA9PT0gbjIgKiBkMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzVGFua0dvYWxNZXQoXG4gIHRhbms6IFBpY2s8VGFua1N0YXRlLCAnbnVtZXJhdG9yJyB8ICdkZW5vbWluYXRvcicgfCAnZ29hbFR5cGUnIHwgJ3RhcmdldERlbm9taW5hdG9yJz4sXG4gIHJlc046IG51bWJlcixcbiAgcmVzRDogbnVtYmVyXG4pOiBib29sZWFuIHtcbiAgaWYgKCFhcmVFcXVpdmFsZW50KHRhbmsubnVtZXJhdG9yLCB0YW5rLmRlbm9taW5hdG9yLCByZXNOLCByZXNEKSkge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBpZiAodGFuay5nb2FsVHlwZSA9PT0gJ2xvd2VzdF90ZXJtcycpIHtcbiAgICByZXR1cm4gaXNMb3dlc3RUZXJtcyh0YW5rLm51bWVyYXRvciwgdGFuay5kZW5vbWluYXRvcik7XG4gIH1cbiAgaWYgKHRhbmsuZ29hbFR5cGUgPT09ICdleGFjdF9kZW5vbWluYXRvcicgJiYgdGFuay50YXJnZXREZW5vbWluYXRvciAhPT0gdW5kZWZpbmVkKSB7XG4gICAgcmV0dXJuIHRhbmsuZGVub21pbmF0b3IgPT09IHRhbmsudGFyZ2V0RGVub21pbmF0b3I7XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG5cbi8qKlxuICogUmV0dXJucyBhIGh1bWFuLXJlYWRhYmxlIGVxdWF0aW9uIGZvciB0aGUgU2NyaWJlIFRhYmxldCBzaG93aW5nIHRoZSBleGFjdFxuICogbXVsdGlwbGljYXRpb24gb3IgZGl2aXNpb24gZmFjdG9yIGJldHdlZW4gdGhlIFJlc2Vydm9pciBhbmQgYSBEb3duc3RyZWFtIFRhbmsuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkZXNjcmliZUZyYWN0aW9uUmVsYXRpb24oXG4gIHJlc046IG51bWJlcixcbiAgcmVzRDogbnVtYmVyLFxuICB0YW5rTjogbnVtYmVyLFxuICB0YW5rRDogbnVtYmVyLFxuICBnb2FsVHlwZTogJ2V4YWN0X2Rlbm9taW5hdG9yJyB8ICdsb3dlc3RfdGVybXMnLFxuICB0YXJnZXREZW5vbWluYXRvcj86IG51bWJlclxuKTogeyBlcXVhdGlvbjogc3RyaW5nOyB0aXA6IHN0cmluZzsgYmFsYW5jZWQ6IGJvb2xlYW4gfSB7XG4gIGNvbnN0IGVxdWl2ID0gYXJlRXF1aXZhbGVudChyZXNOLCByZXNELCB0YW5rTiwgdGFua0QpO1xuXG4gIGlmIChlcXVpdikge1xuICAgIGlmICh0YW5rRCA+IHJlc0QgJiYgdGFua0QgJSByZXNEID09PSAwKSB7XG4gICAgICBjb25zdCBrID0gdGFua0QgLyByZXNEO1xuICAgICAgY29uc3QgZXEgPSBgJHtyZXNOfS8ke3Jlc0R9IFx1MDBENyAke2t9LyR7a30gPSAke3RhbmtOfS8ke3RhbmtEfWA7XG4gICAgICBpZiAoZ29hbFR5cGUgPT09ICdsb3dlc3RfdGVybXMnICYmICFpc0xvd2VzdFRlcm1zKHRhbmtOLCB0YW5rRCkpIHtcbiAgICAgICAgY29uc3QgZyA9IGdjZCh0YW5rTiwgdGFua0QpO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGVxdWF0aW9uOiBgJHtlcX0gKEFsaWduZWQpYCxcbiAgICAgICAgICB0aXA6IGBOb3cgc2ltcGxpZnkgdG8gbG93ZXN0IHRlcm1zIGJ5IGRpdmlkaW5nIHRvcCAmIGJvdHRvbSBieSAke2d9LmAsXG4gICAgICAgICAgYmFsYW5jZWQ6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgaWYgKGdvYWxUeXBlID09PSAnZXhhY3RfZGVub21pbmF0b3InICYmIHRhcmdldERlbm9taW5hdG9yICYmIHRhbmtEICE9PSB0YXJnZXREZW5vbWluYXRvcikge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGVxdWF0aW9uOiBgJHtlcX0gKEFsaWduZWQpYCxcbiAgICAgICAgICB0aXA6IGBXYXRlciBoZWlnaHQgbWF0Y2hlcyEgU2NhbGUgcGFydGl0aW9ucyB0byByZWFjaCAke3RhcmdldERlbm9taW5hdG9yfSBwYXJ0cy5gLFxuICAgICAgICAgIGJhbGFuY2VkOiBmYWxzZSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7XG4gICAgICAgIGVxdWF0aW9uOiBgJHtlcX0gXHUyNzEzYCxcbiAgICAgICAgdGlwOiAnRXhhY3QgZXF1aXZhbGVudCBmcmFjdGlvbiEgUmVhZHkgdG8gb3BlbiB0aGUgbWFpbiBzbHVpY2UuJyxcbiAgICAgICAgYmFsYW5jZWQ6IHRydWUsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGlmIChyZXNEID4gdGFua0QgJiYgcmVzRCAlIHRhbmtEID09PSAwKSB7XG4gICAgICBjb25zdCBrID0gcmVzRCAvIHRhbmtEO1xuICAgICAgY29uc3QgZXEgPSBgJHtyZXNOfS8ke3Jlc0R9IFx1MDBGNyAke2t9LyR7a30gPSAke3RhbmtOfS8ke3RhbmtEfWA7XG4gICAgICBpZiAoZ29hbFR5cGUgPT09ICdsb3dlc3RfdGVybXMnICYmICFpc0xvd2VzdFRlcm1zKHRhbmtOLCB0YW5rRCkpIHtcbiAgICAgICAgY29uc3QgZyA9IGdjZCh0YW5rTiwgdGFua0QpO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGVxdWF0aW9uOiBgJHtlcX0gKEFsaWduZWQpYCxcbiAgICAgICAgICB0aXA6IGBEaXZpZGUgYm90aCBieSAke2d9IHRvIGZpbmlzaCBzaW1wbGlmeWluZyB0byBsb3dlc3QgdGVybXMuYCxcbiAgICAgICAgICBiYWxhbmNlZDogZmFsc2UsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICBpZiAoZ29hbFR5cGUgPT09ICdleGFjdF9kZW5vbWluYXRvcicgJiYgdGFyZ2V0RGVub21pbmF0b3IgJiYgdGFua0QgIT09IHRhcmdldERlbm9taW5hdG9yKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgZXF1YXRpb246IGAke2VxfSAoQWxpZ25lZClgLFxuICAgICAgICAgIHRpcDogYFdhdGVyIGhlaWdodCBtYXRjaGVzISBTY2FsZSBwYXJ0aXRpb25zIHRvIHJlYWNoICR7dGFyZ2V0RGVub21pbmF0b3J9IHBhcnRzLmAsXG4gICAgICAgICAgYmFsYW5jZWQ6IGZhbHNlLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgZXF1YXRpb246IGAke2VxfSBcdTI3MTNgLFxuICAgICAgICB0aXA6IGdvYWxUeXBlID09PSAnbG93ZXN0X3Rlcm1zJ1xuICAgICAgICAgID8gJ1NpbXBsaWZpZWQgdG8gbG93ZXN0IHRlcm1zISBSZWFkeSB0byBvcGVuIHRoZSBzbHVpY2UuJ1xuICAgICAgICAgIDogJ0V4YWN0IGVxdWl2YWxlbnQgZnJhY3Rpb24hIFJlYWR5IHRvIG9wZW4gdGhlIHNsdWljZS4nLFxuICAgICAgICBiYWxhbmNlZDogdHJ1ZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gQ3Jvc3MtZXF1aXZhbGVudCAoZS5nLiA0LzYgYW5kIDYvOSlcbiAgICBjb25zdCBzaW1wID0gc2ltcGxpZnlGcmFjdGlvbihyZXNOLCByZXNEKTtcbiAgICBpZiAoZ29hbFR5cGUgPT09ICdsb3dlc3RfdGVybXMnICYmICFpc0xvd2VzdFRlcm1zKHRhbmtOLCB0YW5rRCkpIHtcbiAgICAgIGNvbnN0IGcgPSBnY2QodGFua04sIHRhbmtEKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGVxdWF0aW9uOiBgJHtyZXNOfS8ke3Jlc0R9ID0gJHt0YW5rTn0vJHt0YW5rRH0gKEFsaWduZWQpYCxcbiAgICAgICAgdGlwOiBgV2F0ZXIgbWF0Y2hlcyEgU2ltcGxpZnkgYnkgZGl2aWRpbmcgbnVtZXJhdG9yICYgZGVub21pbmF0b3IgYnkgJHtnfS5gLFxuICAgICAgICBiYWxhbmNlZDogZmFsc2UsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAoZ29hbFR5cGUgPT09ICdleGFjdF9kZW5vbWluYXRvcicgJiYgdGFyZ2V0RGVub21pbmF0b3IgJiYgdGFua0QgIT09IHRhcmdldERlbm9taW5hdG9yKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBlcXVhdGlvbjogYCR7cmVzTn0vJHtyZXNEfSA9ICR7dGFua059LyR7dGFua0R9IChBbGlnbmVkKWAsXG4gICAgICAgIHRpcDogYFdhdGVyIG1hdGNoZXMhIEFkanVzdCBwYXJ0aXRpb25zIHRvICR7dGFyZ2V0RGVub21pbmF0b3J9IHBhcnRzLmAsXG4gICAgICAgIGJhbGFuY2VkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBlcXVhdGlvbjogYCR7cmVzTn0vJHtyZXNEfSA9ICR7c2ltcC5ufS8ke3NpbXAuZH0gPSAke3RhbmtOfS8ke3RhbmtEfSBcdTI3MTNgLFxuICAgICAgdGlwOiAnRXF1aXZhbGVudCBmcmFjdGlvbnMgYWxpZ25lZCEgUmVhZHkgdG8gb3BlbiB0aGUgc2x1aWNlLicsXG4gICAgICBiYWxhbmNlZDogdHJ1ZSxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgcmVzVmFsID0gcmVzTiAvIHJlc0Q7XG4gIGNvbnN0IHRhbmtWYWwgPSB0YW5rTiAvIHRhbmtEO1xuICBjb25zdCBjbXAgPSB0YW5rVmFsIDwgcmVzVmFsID8gJzwnIDogJz4nO1xuICBjb25zdCBkaXIgPSB0YW5rVmFsIDwgcmVzVmFsID8gJ1JhaXNlIGZsb3cgKCspJyA6ICdMb3dlciBmbG93IChcdTIyMTIpJztcblxuICBpZiAoZ29hbFR5cGUgPT09ICdleGFjdF9kZW5vbWluYXRvcicgJiYgdGFyZ2V0RGVub21pbmF0b3IgJiYgdGFua0QgPT09IHRhcmdldERlbm9taW5hdG9yKSB7XG4gICAgaWYgKHRhcmdldERlbm9taW5hdG9yICUgcmVzRCA9PT0gMCkge1xuICAgICAgY29uc3QgayA9IHRhcmdldERlbm9taW5hdG9yIC8gcmVzRDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGVxdWF0aW9uOiBgJHt0YW5rTn0vJHt0YW5rRH0gJHtjbXB9ICR7cmVzTn0vJHtyZXNEfWAsXG4gICAgICAgIHRpcDogYEhpbnQ6ICR7cmVzRH0gXHUwMEQ3ICR7a30gPSAke3RhcmdldERlbm9taW5hdG9yfS4gTXVsdGlwbHkgbnVtZXJhdG9yICR7cmVzTn0gYnkgJHtrfSwgb3IgJHtkaXIudG9Mb3dlckNhc2UoKX0uYCxcbiAgICAgICAgYmFsYW5jZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHJlc0QgJSB0YXJnZXREZW5vbWluYXRvciA9PT0gMCkge1xuICAgICAgY29uc3QgayA9IHJlc0QgLyB0YXJnZXREZW5vbWluYXRvcjtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGVxdWF0aW9uOiBgJHt0YW5rTn0vJHt0YW5rRH0gJHtjbXB9ICR7cmVzTn0vJHtyZXNEfWAsXG4gICAgICAgIHRpcDogYEhpbnQ6ICR7cmVzRH0gXHUwMEY3ICR7a30gPSAke3RhcmdldERlbm9taW5hdG9yfS4gRGl2aWRlIG51bWVyYXRvciAke3Jlc059IGJ5ICR7a30sIG9yICR7ZGlyLnRvTG93ZXJDYXNlKCl9LmAsXG4gICAgICAgIGJhbGFuY2VkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgaWYgKGdvYWxUeXBlID09PSAnbG93ZXN0X3Rlcm1zJykge1xuICAgIHJldHVybiB7XG4gICAgICBlcXVhdGlvbjogYCR7dGFua059LyR7dGFua0R9ICR7Y21wfSAke3Jlc059LyR7cmVzRH1gLFxuICAgICAgdGlwOiBgJHtkaXJ9IHRvIGFsaWduIHdhdGVyIGxldmVscywgdGhlbiB1c2UgXHUwMEY3MiBvciBcdTAwRjczIHRvIHNpbXBsaWZ5IHRvIGxvd2VzdCB0ZXJtcy5gLFxuICAgICAgYmFsYW5jZWQ6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGVxdWF0aW9uOiBgJHt0YW5rTn0vJHt0YW5rRH0gJHtjbXB9ICR7cmVzTn0vJHtyZXNEfWAsXG4gICAgdGlwOiBgJHtkaXJ9IHVudGlsIHRoZSB0dXJxdW9pc2Ugd2F0ZXIgYWxpZ25zIHdpdGggJHtyZXNOfS8ke3Jlc0R9LmAsXG4gICAgYmFsYW5jZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgY29uc3QgQVJDSF9MRVZFTFM6IEFyY2hMZXZlbFtdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0ZpcnN0IENvbmR1aXQnLFxuICAgIHNraWxsVGFnOiAnRXF1aXZhbGVudCBGcmFjdGlvbnMgKFx1MDBENzIpJyxcbiAgICBoaW50OiAnUmFpc2UgdGhlIGZsb3cgaW4gVGFuayAxIHNvIGl0cyB3YXRlciBoZWlnaHQgbWF0Y2hlcyAxLzIgYWNyb3NzIDQgcGFydHMuJyxcbiAgICByZXNlcnZvaXJOdW1lcmF0b3I6IDEsXG4gICAgcmVzZXJ2b2lyRGVub21pbmF0b3I6IDIsXG4gICAgdGFua3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0MScsXG4gICAgICAgIGxhYmVsOiAnVGFuayAxJyxcbiAgICAgICAgc3RhcnROdW1lcmF0b3I6IDEsXG4gICAgICAgIHN0YXJ0RGVub21pbmF0b3I6IDQsXG4gICAgICAgIGdvYWxUeXBlOiAnZXhhY3RfZGVub21pbmF0b3InLFxuICAgICAgICB0YXJnZXREZW5vbWluYXRvcjogNCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdUd2luIFRyYXZlcnRpbmUgQXJjaCcsXG4gICAgc2tpbGxUYWc6ICdFcXVpdmFsZW50IEZyYWN0aW9ucyAoXHUwMEQ3MiknLFxuICAgIGhpbnQ6ICcyLzMgbXVsdGlwbGllZCBieSAyLzIgZXF1YWxzIGhvdyBtYW55IHNpeHRocz8gQWxpZ24gdGhlIHdhdGVyIGxldmVsIScsXG4gICAgcmVzZXJ2b2lyTnVtZXJhdG9yOiAyLFxuICAgIHJlc2Vydm9pckRlbm9taW5hdG9yOiAzLFxuICAgIHRhbmtzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDEnLFxuICAgICAgICBsYWJlbDogJ1RhbmsgMScsXG4gICAgICAgIHN0YXJ0TnVtZXJhdG9yOiAxLFxuICAgICAgICBzdGFydERlbm9taW5hdG9yOiA2LFxuICAgICAgICBnb2FsVHlwZTogJ2V4YWN0X2Rlbm9taW5hdG9yJyxcbiAgICAgICAgdGFyZ2V0RGVub21pbmF0b3I6IDYsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnVHJpcGxlIEdhdGUgQ2hhbm5lbCcsXG4gICAgc2tpbGxUYWc6ICdTY2FsaW5nIFVwIChcdTAwRDczKScsXG4gICAgaGludDogJ01hdGNoIDMvNCB1c2luZyAxMiBlcXVhbCBwYXJ0aXRpb25zIChtdWx0aXBseSB0b3AgJiBib3R0b20gYnkgMykuJyxcbiAgICByZXNlcnZvaXJOdW1lcmF0b3I6IDMsXG4gICAgcmVzZXJ2b2lyRGVub21pbmF0b3I6IDQsXG4gICAgdGFua3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0MScsXG4gICAgICAgIGxhYmVsOiAnVGFuayAxJyxcbiAgICAgICAgc3RhcnROdW1lcmF0b3I6IDUsXG4gICAgICAgIHN0YXJ0RGVub21pbmF0b3I6IDEyLFxuICAgICAgICBnb2FsVHlwZTogJ2V4YWN0X2Rlbm9taW5hdG9yJyxcbiAgICAgICAgdGFyZ2V0RGVub21pbmF0b3I6IDEyLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ1NpbXBsaWZ5aW5nIFNsdWljZScsXG4gICAgc2tpbGxUYWc6ICdTaW1wbGlmeWluZyBGcmFjdGlvbnMgKFx1MDBGNzIpJyxcbiAgICBoaW50OiAnQWxpZ24gVGFuayAxIHRvIDYvOCwgdGhlbiB1c2UgdGhlIFx1MDBGNzIgYnJvbnplIGdhdGUgdG8gc2ltcGxpZnkgdG8gbG93ZXN0IHRlcm1zIScsXG4gICAgcmVzZXJ2b2lyTnVtZXJhdG9yOiA2LFxuICAgIHJlc2Vydm9pckRlbm9taW5hdG9yOiA4LFxuICAgIHRhbmtzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDEnLFxuICAgICAgICBsYWJlbDogJ1RhbmsgMScsXG4gICAgICAgIHN0YXJ0TnVtZXJhdG9yOiA0LFxuICAgICAgICBzdGFydERlbm9taW5hdG9yOiA4LFxuICAgICAgICBnb2FsVHlwZTogJ2xvd2VzdF90ZXJtcycsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnQW5jaWVudCBDaXN0ZXJuJyxcbiAgICBza2lsbFRhZzogJ1NpbXBsaWZ5aW5nIEZyYWN0aW9ucyAoXHUwMEY3MyknLFxuICAgIGhpbnQ6ICdNYXRjaCA5LzEyLCB0aGVuIGRpdmlkZSBudW1lcmF0b3IgYW5kIGRlbm9taW5hdG9yIGJ5IDMgZm9yIGxvd2VzdCB0ZXJtcy4nLFxuICAgIHJlc2Vydm9pck51bWVyYXRvcjogOSxcbiAgICByZXNlcnZvaXJEZW5vbWluYXRvcjogMTIsXG4gICAgdGFua3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0MScsXG4gICAgICAgIGxhYmVsOiAnVGFuayAxJyxcbiAgICAgICAgc3RhcnROdW1lcmF0b3I6IDYsXG4gICAgICAgIHN0YXJ0RGVub21pbmF0b3I6IDEyLFxuICAgICAgICBnb2FsVHlwZTogJ2xvd2VzdF90ZXJtcycsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnU3BsaXQgQXF1ZWR1Y3QnLFxuICAgIHNraWxsVGFnOiAnTXVsdGktVGFuayBFcXVpdmFsZW5jZScsXG4gICAgaGludDogJ0VxdWFsaXplIEJPVEggZG93bnN0cmVhbSB0YW5rcyB0byAyLzU6IG9uZSBpbiAxMCBwYXJ0cywgb25lIGluIDE1IHBhcnRzLicsXG4gICAgcmVzZXJ2b2lyTnVtZXJhdG9yOiAyLFxuICAgIHJlc2Vydm9pckRlbm9taW5hdG9yOiA1LFxuICAgIHRhbmtzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndDEnLFxuICAgICAgICBsYWJlbDogJ1RhbmsgMScsXG4gICAgICAgIHN0YXJ0TnVtZXJhdG9yOiAyLFxuICAgICAgICBzdGFydERlbm9taW5hdG9yOiAxMCxcbiAgICAgICAgZ29hbFR5cGU6ICdleGFjdF9kZW5vbWluYXRvcicsXG4gICAgICAgIHRhcmdldERlbm9taW5hdG9yOiAxMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndDInLFxuICAgICAgICBsYWJlbDogJ1RhbmsgMicsXG4gICAgICAgIHN0YXJ0TnVtZXJhdG9yOiA0LFxuICAgICAgICBzdGFydERlbm9taW5hdG9yOiAxNSxcbiAgICAgICAgZ29hbFR5cGU6ICdleGFjdF9kZW5vbWluYXRvcicsXG4gICAgICAgIHRhcmdldERlbm9taW5hdG9yOiAxNSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIG5hbWU6ICdHcmFuZCBHb3JnZSBDYXNjYWRlJyxcbiAgICBza2lsbFRhZzogJ1NpbXBsaWZ5ICYgU2NhbGUgVG9nZXRoZXInLFxuICAgIGhpbnQ6ICdTaW1wbGlmeSBUYW5rIDEgdG8gbG93ZXN0IHRlcm1zIChcdTAwRjcyKSBhbmQgc2NhbGUgVGFuayAyIHRvIDEyIHBhcnRzIChcdTAwRDcyKS4nLFxuICAgIHJlc2Vydm9pck51bWVyYXRvcjogNCxcbiAgICByZXNlcnZvaXJEZW5vbWluYXRvcjogNixcbiAgICB0YW5rczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3QxJyxcbiAgICAgICAgbGFiZWw6ICdUYW5rIDEnLFxuICAgICAgICBzdGFydE51bWVyYXRvcjogMixcbiAgICAgICAgc3RhcnREZW5vbWluYXRvcjogNixcbiAgICAgICAgZ29hbFR5cGU6ICdsb3dlc3RfdGVybXMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0MicsXG4gICAgICAgIGxhYmVsOiAnVGFuayAyJyxcbiAgICAgICAgc3RhcnROdW1lcmF0b3I6IDUsXG4gICAgICAgIHN0YXJ0RGVub21pbmF0b3I6IDEyLFxuICAgICAgICBnb2FsVHlwZTogJ2V4YWN0X2Rlbm9taW5hdG9yJyxcbiAgICAgICAgdGFyZ2V0RGVub21pbmF0b3I6IDEyLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgbmFtZTogJ1N1bnN0b25lIFN1bW1pdCcsXG4gICAgc2tpbGxUYWc6ICdNYXN0ZXIgRW5naW5lZXIgQ2hhbGxlbmdlJyxcbiAgICBoaW50OiAnU2ltcGxpZnkgVGFuayAxIGFsbCB0aGUgd2F5IHRvIGxvd2VzdCB0ZXJtcyAoXHUwMEY3MiB0d2ljZSEpIGFuZCBhbGlnbiBUYW5rIDIgaW4gNiBwYXJ0cy4nLFxuICAgIHJlc2Vydm9pck51bWVyYXRvcjogOCxcbiAgICByZXNlcnZvaXJEZW5vbWluYXRvcjogMTIsXG4gICAgdGFua3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0MScsXG4gICAgICAgIGxhYmVsOiAnVGFuayAxJyxcbiAgICAgICAgc3RhcnROdW1lcmF0b3I6IDUsXG4gICAgICAgIHN0YXJ0RGVub21pbmF0b3I6IDEyLFxuICAgICAgICBnb2FsVHlwZTogJ2xvd2VzdF90ZXJtcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3QyJyxcbiAgICAgICAgbGFiZWw6ICdUYW5rIDInLFxuICAgICAgICBzdGFydE51bWVyYXRvcjogMixcbiAgICAgICAgc3RhcnREZW5vbWluYXRvcjogNixcbiAgICAgICAgZ29hbFR5cGU6ICdleGFjdF9kZW5vbWluYXRvcicsXG4gICAgICAgIHRhcmdldERlbm9taW5hdG9yOiA2LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBcmNoTGV2ZWwsIFRhbmtTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGFyZUVxdWl2YWxlbnQsIGlzVGFua0dvYWxNZXQgfSBmcm9tICcuLi9sZXZlbHMnO1xuXG5pbnRlcmZhY2UgV2F0ZXJQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUYW5rUmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBBcXVlZHVjdFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25TbHVpY2VDbGljazogKCkgPT4gdm9pZDtcbiAgb25QZW5kdWx1bVRpY2s6ICgpID0+IHZvaWQ7XG4gIG9uU2NlbmVSZWFkeTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEFxdWVkdWN0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNhbGxiYWNrcz86IEFxdWVkdWN0U2NlbmVDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGVuZ2luZWVyU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNsdWljZVNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcGVuZHVsdW1TcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd29ybGRHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2F0ZXJHZng/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmxheUdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHRhbmtMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSB0YW5rQmFkZ2VzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBsZXZlbD86IEFyY2hMZXZlbDtcbiAgcHJpdmF0ZSB0YW5rczogVGFua1N0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxpcGVyc0FjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHBlbmR1bHVtQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2x1aWNlT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIGNhc2NhZGVUaW1lciA9IDA7XG4gIHByaXZhdGUgb3ZlcmZsb3dUaW1lciA9IDA7XG4gIHByaXZhdGUgb3ZlcmZsb3dUYW5rSW5kaWNlczogbnVtYmVyW10gPSBbXTtcblxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHBlbmR1bHVtQW5nbGUgPSAwO1xuICBwcml2YXRlIHBlbmR1bHVtUGhhc2UgPSAwO1xuICBwcml2YXRlIGxhc3RQZW5kdWx1bVNpZ24gPSAxO1xuICBwcml2YXRlIGVuZ2luZWVyQm91bmNlID0gMDtcblxuICBwcml2YXRlIHBhcnRpY2xlczogV2F0ZXJQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgYnViYmxlczogQXJyYXk8eyB0YW5rSWR4OiBudW1iZXI7IHU6IG51bWJlcjsgdjogbnVtYmVyOyBzcGVlZDogbnVtYmVyOyByOiBudW1iZXIgfT4gPSBbXTtcblxuICBwcml2YXRlIHJlc2Vydm9pclJlY3Q6IFRhbmtSZWN0ID0geyB4OiAyMDAsIHk6IDE4MCwgdzogMTIwLCBoOiAyMDAgfTtcbiAgcHJpdmF0ZSBkb3duc3RyZWFtUmVjdHM6IFRhbmtSZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSBicmlkZ2VZID0gNDAwO1xuICBwcml2YXRlIHNwb3V0WCA9IDkwMDtcbiAgcHJpdmF0ZSBzcG91dFkgPSAzOTA7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQXF1ZWR1Y3RTY2VuZScgfSk7XG4gIH1cblxuICBzZXRDYWxsYmFja3MoY2FsbGJhY2tzOiBBcXVlZHVjdFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfZ29yZ2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2FxdWVkdWN0X2dvcmdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5naW5lZXInLCAnYXNzZXRzL3Nwcml0ZXMvZW5naW5lZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwZW5kdWx1bScsICdhc3NldHMvc3ByaXRlcy90b29sX3BlbmR1bHVtLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc2x1aWNlX2xldmVyJywgJ2Fzc2V0cy9zcHJpdGVzL3NsdWljZV9sZXZlcl8yeDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMudGFua0xhYmVscyA9IFtdO1xuICAgIHRoaXMudGFua0JhZGdlcyA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5jYXNjYWRlVGltZXIgPSAwO1xuICAgIHRoaXMub3ZlcmZsb3dUaW1lciA9IDA7XG4gICAgdGhpcy5lbmdpbmVlckJvdW5jZSA9IDA7XG5cbiAgICAvLyBTZWVkIGFtYmllbnQgd2F0ZXIgYnViYmxlc1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIGZvciAobGV0IHQgPSAtMTsgdCA8IDI7IHQrKykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICAgIHRhbmtJZHg6IHQsXG4gICAgICAgICAgdTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjcyLFxuICAgICAgICAgIHY6IE1hdGgucmFuZG9tKCksXG4gICAgICAgICAgc3BlZWQ6IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC4xOCxcbiAgICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQmFja2dyb3VuZCBnb3JnZVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19nb3JnZScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBHcmFwaGljcyBsYXllcnNcbiAgICB0aGlzLndvcmxkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLndhdGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLm92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gSHlkcmF1bGljIEVuZ2luZWVyIHNwcml0ZVxuICAgIHRoaXMuZW5naW5lZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdlbmdpbmVlcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIC8vIE1haW4gQnJvbnplIFNsdWljZSBMZXZlciBzcHJpdGUgKGludGVyYWN0aXZlISlcbiAgICB0aGlzLnNsdWljZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKDAsIDAsICdzbHVpY2VfbGV2ZXInLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoNilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zbHVpY2VTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU2x1aWNlQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIC8vIERpdmluaW5nIFBlbmR1bHVtIHNwcml0ZSAodmlzaWJsZSB3aGVuIFBlbmR1bHVtIHRvb2wgaXMgYWN0aXZlKVxuICAgIHRoaXMucGVuZHVsdW1TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdwZW5kdWx1bScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC4wOClcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldFZpc2libGUodGhpcy5wZW5kdWx1bUFjdGl2ZSk7XG5cbiAgICB0aGlzLmxheW91dFdvcmxkKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRXb3JsZChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2xlYXJUYW5rVGV4dHMoKTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmxldmVsKSB7XG4gICAgICB0aGlzLnJlYnVpbGRUYW5rVGV4dHMoKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TY2VuZVJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVGFua1RleHRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRhbmtMYWJlbHMpIHQuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnRhbmtCYWRnZXMpIGIuZGVzdHJveSgpO1xuICAgIHRoaXMudGFua0xhYmVscyA9IFtdO1xuICAgIHRoaXMudGFua0JhZGdlcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVGFua1RleHRzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJUYW5rVGV4dHMoKTtcbiAgICBpZiAoIXRoaXMubGV2ZWwgfHwgIXRoaXMud29ybGRHZngpIHJldHVybjtcblxuICAgIGNvbnN0IHRvdGFsID0gMSArIHRoaXMudGFua3MubGVuZ3RoO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG90YWw7IGkrKykge1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY2ZGYnLFxuICAgICAgICAgIHN0cm9rZTogJyMyYTFhMGUnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxMCk7XG4gICAgICB0aGlzLnRhbmtMYWJlbHMucHVzaChsYWJlbCk7XG5cbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxCb2xkLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmU1YjAnLFxuICAgICAgICAgIHN0cm9rZTogJyMyNjE3MGMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxMCk7XG4gICAgICB0aGlzLnRhbmtCYWRnZXMucHVzaChiYWRnZSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRXb3JsZCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gIH1cblxuICBzeW5jU3RhdGUoXG4gICAgbGV2ZWw6IEFyY2hMZXZlbCxcbiAgICB0YW5rczogVGFua1N0YXRlW10sXG4gICAgdG9vbHM6IHsgY2FsaXBlcnM6IGJvb2xlYW47IHBlbmR1bHVtOiBib29sZWFuIH0sXG4gICAgc2x1aWNlT3BlbjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbENoYW5nZWQgPSAhdGhpcy5sZXZlbCB8fCB0aGlzLmxldmVsLmlkICE9PSBsZXZlbC5pZCB8fCB0aGlzLnRhbmtzLmxlbmd0aCAhPT0gdGFua3MubGVuZ3RoO1xuICAgIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLnRhbmtzID0gdGFua3M7XG4gICAgdGhpcy5jYWxpcGVyc0FjdGl2ZSA9IHRvb2xzLmNhbGlwZXJzO1xuICAgIHRoaXMucGVuZHVsdW1BY3RpdmUgPSB0b29scy5wZW5kdWx1bTtcbiAgICB0aGlzLnNsdWljZU9wZW4gPSBzbHVpY2VPcGVuO1xuXG4gICAgaWYgKHRoaXMuc2x1aWNlU3ByaXRlKSB7XG4gICAgICB0aGlzLnNsdWljZVNwcml0ZS5zZXRGcmFtZShzbHVpY2VPcGVuID8gMSA6IDApO1xuICAgIH1cbiAgICBpZiAodGhpcy5wZW5kdWx1bVNwcml0ZSkge1xuICAgICAgdGhpcy5wZW5kdWx1bVNwcml0ZS5zZXRWaXNpYmxlKHRoaXMucGVuZHVsdW1BY3RpdmUpO1xuICAgIH1cbiAgICBpZiAobGV2ZWxDaGFuZ2VkICYmIHRoaXMud29ybGRHZngpIHtcbiAgICAgIHRoaXMucmVidWlsZFRhbmtUZXh0cygpO1xuICAgIH1cbiAgfVxuXG4gIHRyaWdnZXJDYXNjYWRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2x1aWNlT3BlbiA9IHRydWU7XG4gICAgdGhpcy5jYXNjYWRlVGltZXIgPSAyLjY7XG4gICAgdGhpcy5lbmdpbmVlckJvdW5jZSA9IDEuMDtcbiAgICBpZiAodGhpcy5zbHVpY2VTcHJpdGUpIHtcbiAgICAgIHRoaXMuc2x1aWNlU3ByaXRlLnNldEZyYW1lKDEpO1xuICAgIH1cbiAgfVxuXG4gIHRyaWdnZXJPdmVyZmxvdyhtaXNtYXRjaGVkSW5kaWNlczogbnVtYmVyW10pOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJmbG93VGltZXIgPSAxLjI1O1xuICAgIHRoaXMub3ZlcmZsb3dUYW5rSW5kaWNlcyA9IFsuLi5taXNtYXRjaGVkSW5kaWNlc107XG4gICAgaWYgKHRoaXMuY2FtZXJhcz8ubWFpbikge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAwNSk7XG4gICAgfVxuICAgIC8vIFNwYXduIHNwbGFzaCBidXJzdHMgYXQgZWFjaCBtaXNtYXRjaGVkIHRhbmsgcmltXG4gICAgZm9yIChjb25zdCBpZHggb2YgbWlzbWF0Y2hlZEluZGljZXMpIHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmRvd25zdHJlYW1SZWN0c1tpZHhdO1xuICAgICAgaWYgKCFyZWN0KSBjb250aW51ZTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IC1NYXRoLlBJICogKDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC43KTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAxMzAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiByZWN0LnggKyByZWN0LncgKiAoMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjcpLFxuICAgICAgICAgIHk6IHJlY3QueSArIDgsXG4gICAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDQwLFxuICAgICAgICAgIHJhZGl1czogMy41ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuNjUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA+IDAuMyA/IDB4MzVkNmQ2IDogMHhiY2ZhZjcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGdldEVuZ2luZWVyUG9zaXRpb24oKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmVuZ2luZWVyU3ByaXRlPy54ID8/IDApLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmVuZ2luZWVyU3ByaXRlPy55ID8/IDApLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGxheW91dFdvcmxkKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF3aWR0aCB8fCAhaGVpZ2h0KSByZXR1cm47XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kIGltYWdlXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIDIwNDgsIGhlaWdodCAvIDEwMjQpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaGVpZ2h0IDwgNDgwIHx8IHdpZHRoIDwgODIwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0ID8gNTIgOiA3NDtcbiAgICBjb25zdCBib3R0b21TYWZlID0gY29tcGFjdCA/IDEwMiA6IDEyNjtcbiAgICBjb25zdCBwbGF5SCA9IE1hdGgubWF4KDE4MCwgaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgdGhpcy5icmlkZ2VZID0gdG9wU2FmZSArIHBsYXlIICogMC43ODtcbiAgICBjb25zdCB0YW5rSCA9IFBoYXNlci5NYXRoLkNsYW1wKHBsYXlIICogMC41NiwgMTE4LCAyMjUpO1xuICAgIGNvbnN0IHRhbmtXID0gUGhhc2VyLk1hdGguQ2xhbXAod2lkdGggKiAwLjEyNSwgODYsIDEzNik7XG4gICAgY29uc3QgdGFua1RvcCA9IHRoaXMuYnJpZGdlWSAtIHRhbmtIIC0gMTI7XG5cbiAgICBjb25zdCBjb3VudCA9IE1hdGgubWF4KDEsIHRoaXMudGFua3MubGVuZ3RoKTtcbiAgICBjb25zdCBzcGFuTGVmdCA9IHdpZHRoICogMC4yMjtcbiAgICBjb25zdCBzcGFuUmlnaHQgPSB3aWR0aCAqIDAuNzQ7XG5cbiAgICB0aGlzLnJlc2Vydm9pclJlY3QgPSB7XG4gICAgICB4OiBzcGFuTGVmdCAtIHRhbmtXICogMC41LFxuICAgICAgeTogdGFua1RvcCxcbiAgICAgIHc6IHRhbmtXLFxuICAgICAgaDogdGFua0gsXG4gICAgfTtcblxuICAgIHRoaXMuZG93bnN0cmVhbVJlY3RzID0gW107XG4gICAgaWYgKGNvdW50ID09PSAxKSB7XG4gICAgICBjb25zdCBjeCA9IChzcGFuTGVmdCArIHNwYW5SaWdodCkgKiAwLjU0O1xuICAgICAgdGhpcy5kb3duc3RyZWFtUmVjdHMucHVzaCh7XG4gICAgICAgIHg6IGN4IC0gdGFua1cgKiAwLjUsXG4gICAgICAgIHk6IHRhbmtUb3AsXG4gICAgICAgIHc6IHRhbmtXLFxuICAgICAgICBoOiB0YW5rSCxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBnYXAgPSAoc3BhblJpZ2h0IC0gc3BhbkxlZnQpIC8gKGNvdW50ICsgMC40NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgY3ggPSBzcGFuTGVmdCArIGdhcCAqIChpICsgMS4wOCk7XG4gICAgICAgIHRoaXMuZG93bnN0cmVhbVJlY3RzLnB1c2goe1xuICAgICAgICAgIHg6IGN4IC0gdGFua1cgKiAwLjUsXG4gICAgICAgICAgeTogdGFua1RvcCxcbiAgICAgICAgICB3OiB0YW5rVyxcbiAgICAgICAgICBoOiB0YW5rSCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRW5naW5lZXIgc3RhbmRpbmcgbGVmdCBvZiByZXNlcnZvaXIgb24gdGhlIGFxdWVkdWN0IGRlY2tcbiAgICBjb25zdCBlbmdTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRhbmtIIC8gMjU1LCAwLjQ0LCAwLjg0KTtcbiAgICBpZiAodGhpcy5lbmdpbmVlclNwcml0ZSkge1xuICAgICAgY29uc3QgZW5nWCA9IE1hdGgubWF4KDQ2LCB0aGlzLnJlc2Vydm9pclJlY3QueCAtIHRhbmtXICogMC41OCk7XG4gICAgICB0aGlzLmVuZ2luZWVyU3ByaXRlLnNldFBvc2l0aW9uKGVuZ1gsIHRoaXMuYnJpZGdlWSAtIDIpLnNldFNjYWxlKGVuZ1NjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBCcm9uemUgc2x1aWNlIGxldmVyIG9uIHRoZSByaWdodCBwaWVyXG4gICAgY29uc3QgbGV2ZXJTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRhbmtIIC8gMzEwLCAwLjM4LCAwLjY4KTtcbiAgICBjb25zdCBsZXZlclggPSBNYXRoLm1pbih3aWR0aCAtIDY4LCBzcGFuUmlnaHQgKyB0YW5rVyAqIDAuOTUpO1xuICAgIGlmICh0aGlzLnNsdWljZVNwcml0ZSkge1xuICAgICAgdGhpcy5zbHVpY2VTcHJpdGUuc2V0UG9zaXRpb24obGV2ZXJYLCB0aGlzLmJyaWRnZVkgKyA0KS5zZXRTY2FsZShsZXZlclNjYWxlKTtcbiAgICB9XG4gICAgdGhpcy5zcG91dFggPSBsZXZlclggKyAzOCAqIGxldmVyU2NhbGU7XG4gICAgdGhpcy5zcG91dFkgPSB0aGlzLmJyaWRnZVkgKyAxNDtcblxuICAgIC8vIERpdmluaW5nIHBlbmR1bHVtIGhhbmdpbmcgYWJvdmUgdGhlIGdhcCBiZXR3ZWVuIFJlc2Vydm9pciBhbmQgVGFuayAxXG4gICAgaWYgKHRoaXMucGVuZHVsdW1TcHJpdGUpIHtcbiAgICAgIGNvbnN0IHBlbmRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRhbmtIIC8gMzQwLCAwLjM2LCAwLjYyKTtcbiAgICAgIGNvbnN0IGZpcnN0RG93biA9IHRoaXMuZG93bnN0cmVhbVJlY3RzWzBdID8/IHRoaXMucmVzZXJ2b2lyUmVjdDtcbiAgICAgIGNvbnN0IHBlbmRYID0gKHRoaXMucmVzZXJ2b2lyUmVjdC54ICsgdGhpcy5yZXNlcnZvaXJSZWN0LncgKyBmaXJzdERvd24ueCkgKiAwLjU7XG4gICAgICB0aGlzLnBlbmR1bHVtU3ByaXRlLnNldFBvc2l0aW9uKHBlbmRYLCB0b3BTYWZlICsgNCkuc2V0U2NhbGUocGVuZFNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiB0ZXh0IGxhYmVscyBhYm92ZSB0YW5rc1xuICAgIGNvbnN0IGFsbFJlY3RzID0gW3RoaXMucmVzZXJ2b2lyUmVjdCwgLi4udGhpcy5kb3duc3RyZWFtUmVjdHNdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50YW5rTGFiZWxzLmxlbmd0aCAmJiBpIDwgYWxsUmVjdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSBhbGxSZWN0c1tpXTtcbiAgICAgIHRoaXMudGFua0xhYmVsc1tpXS5zZXRQb3NpdGlvbihyLnggKyByLncgKiAwLjUsIHIueSAtIDIwKTtcbiAgICAgIHRoaXMudGFua0xhYmVsc1tpXS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE4cHgnIDogJzIycHgnKTtcbiAgICAgIHRoaXMudGFua0JhZGdlc1tpXS5zZXRQb3NpdGlvbihyLnggKyByLncgKiAwLjUsIHIueSAtIChjb21wYWN0ID8gNDAgOiA0NCkpO1xuICAgICAgdGhpcy50YW5rQmFkZ2VzW2ldLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIFNtb290aGx5IGludGVycG9sYXRlIGRvd25zdHJlYW0gdGFuayB3YXRlciByYXRpb3NcbiAgICBmb3IgKGNvbnN0IHRhbmsgb2YgdGhpcy50YW5rcykge1xuICAgICAgY29uc3QgdGFyZ2V0UmF0aW8gPSB0YW5rLm51bWVyYXRvciAvIHRhbmsuZGVub21pbmF0b3I7XG4gICAgICBjb25zdCBkaWZmID0gdGFyZ2V0UmF0aW8gLSB0YW5rLmRpc3BsYXlSYXRpbztcbiAgICAgIHRhbmsuZGlzcGxheVJhdGlvICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDEwKTtcbiAgICAgIGlmIChNYXRoLmFicyhkaWZmKSA8IDAuMDAxKSB7XG4gICAgICAgIHRhbmsuZGlzcGxheVJhdGlvID0gdGFyZ2V0UmF0aW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSByaXNpbmcgYnViYmxlc1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1YmJsZXMpIHtcbiAgICAgIGIudiArPSBiLnNwZWVkICogZHQ7XG4gICAgICBpZiAoYi52ID4gMSkge1xuICAgICAgICBiLnYgPSAwLjAyO1xuICAgICAgICBiLnUgPSAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuNzI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRW5naW5lZXIgZ2VudGxlIGlkbGUgYm9iIC8gY2VsZWJyYXRpb24gaG9wXG4gICAgaWYgKHRoaXMuZW5naW5lZXJTcHJpdGUpIHtcbiAgICAgIGlmICh0aGlzLmVuZ2luZWVyQm91bmNlID4gMCkge1xuICAgICAgICB0aGlzLmVuZ2luZWVyQm91bmNlID0gTWF0aC5tYXgoMCwgdGhpcy5lbmdpbmVlckJvdW5jZSAtIGR0ICogMS42KTtcbiAgICAgICAgY29uc3QgaG9wID0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5lbmdpbmVlckJvdW5jZSAqIE1hdGguUEkgKiAzKSkgKiAxODtcbiAgICAgICAgdGhpcy5lbmdpbmVlclNwcml0ZS55ID0gdGhpcy5icmlkZ2VZIC0gMiAtIGhvcDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW5naW5lZXJTcHJpdGUueSA9IHRoaXMuYnJpZGdlWSAtIDIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMS41O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERpdmluaW5nIHBlbmR1bHVtIHBoeXNpY3M6IGZhc3RlciAmIHN0ZWFkaWVyIGhhcm1vbmljIHN3aW5nIHdoZW4gY2xvc2VyIHRvIGJhbGFuY2VkIVxuICAgIGlmICh0aGlzLmxldmVsICYmIHRoaXMudGFua3MubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY2xvc2VuZXNzID0gdGhpcy5jb21wdXRlQmFsYW5jZUNsb3NlbmVzcygpO1xuICAgICAgY29uc3QgZnJlcSA9IDIuMCArIGNsb3NlbmVzcyAqIDUuMjsgLy8gMiByYWQvcyB3aGVuIGZhciAtPiA3LjIgcmFkL3Mgd2hlbiBiYWxhbmNlZFxuICAgICAgY29uc3QgbWF4QW5nbGUgPSAwLjQyIC0gY2xvc2VuZXNzICogMC4xNDtcbiAgICAgIHRoaXMucGVuZHVsdW1QaGFzZSArPSBkdCAqIGZyZXE7XG4gICAgICB0aGlzLnBlbmR1bHVtQW5nbGUgPSBNYXRoLnNpbih0aGlzLnBlbmR1bHVtUGhhc2UpICogbWF4QW5nbGU7XG5cbiAgICAgIGNvbnN0IHNpZ24gPSBNYXRoLnNpbih0aGlzLnBlbmR1bHVtUGhhc2UpID49IDAgPyAxIDogLTE7XG4gICAgICBpZiAoc2lnbiAhPT0gdGhpcy5sYXN0UGVuZHVsdW1TaWduKSB7XG4gICAgICAgIHRoaXMubGFzdFBlbmR1bHVtU2lnbiA9IHNpZ247XG4gICAgICAgIGlmICh0aGlzLnBlbmR1bHVtQWN0aXZlICYmIGNsb3NlbmVzcyA+IDAuNzUpIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25QZW5kdWx1bVRpY2soKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5wZW5kdWx1bVNwcml0ZSkge1xuICAgICAgICB0aGlzLnBlbmR1bHVtU3ByaXRlLnNldFJvdGF0aW9uKHRoaXMucGVuZHVsdW1BbmdsZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2FzY2FkZSBwYXJ0aWNsZXMgcG91cmluZyB0byB0aGUgb2FzaXMgYmVsb3dcbiAgICBpZiAodGhpcy5jYXNjYWRlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNhc2NhZGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2FzY2FkZVRpbWVyIC0gZHQpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogdGhpcy5zcG91dFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNixcbiAgICAgICAgICB5OiB0aGlzLnNwb3V0WSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYsXG4gICAgICAgICAgdng6IDU1ICsgTWF0aC5yYW5kb20oKSAqIDY1LFxuICAgICAgICAgIHZ5OiA0MCArIE1hdGgucmFuZG9tKCkgKiA2MCxcbiAgICAgICAgICByYWRpdXM6IDQgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICAgIGFscGhhOiAwLjkyLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS4xICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA+IDAuMjUgPyAweDJmZDZkMiA6IDB4ZDBmZmZjLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5vdmVyZmxvd1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5vdmVyZmxvd1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5vdmVyZmxvd1RpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB3YXRlciBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IDQ2MCAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLmFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVCYWxhbmNlQ2xvc2VuZXNzKCk6IG51bWJlciB7XG4gICAgaWYgKCF0aGlzLmxldmVsIHx8IHRoaXMudGFua3MubGVuZ3RoID09PSAwKSByZXR1cm4gMDtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmxldmVsLnJlc2Vydm9pck51bWVyYXRvciAvIHRoaXMubGV2ZWwucmVzZXJ2b2lyRGVub21pbmF0b3I7XG4gICAgbGV0IHRvdGFsRXJyID0gMDtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50YW5rcykge1xuICAgICAgY29uc3QgciA9IHQubnVtZXJhdG9yIC8gdC5kZW5vbWluYXRvcjtcbiAgICAgIHRvdGFsRXJyICs9IE1hdGguYWJzKHIgLSB0YXJnZXQpO1xuICAgICAgaWYgKGFyZUVxdWl2YWxlbnQodC5udW1lcmF0b3IsIHQuZGVub21pbmF0b3IsIHRoaXMubGV2ZWwucmVzZXJ2b2lyTnVtZXJhdG9yLCB0aGlzLmxldmVsLnJlc2Vydm9pckRlbm9taW5hdG9yKSkge1xuICAgICAgICBpZiAoIWlzVGFua0dvYWxNZXQodCwgdGhpcy5sZXZlbC5yZXNlcnZvaXJOdW1lcmF0b3IsIHRoaXMubGV2ZWwucmVzZXJ2b2lyRGVub21pbmF0b3IpKSB7XG4gICAgICAgICAgdG90YWxFcnIgKz0gMC4wODtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBhdmdFcnIgPSB0b3RhbEVyciAvIHRoaXMudGFua3MubGVuZ3RoO1xuICAgIHJldHVybiBQaGFzZXIuTWF0aC5DbGFtcCgxIC0gYXZnRXJyICogMi40LCAwLCAxKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGQoKTogdm9pZCB7XG4gICAgY29uc3Qgd0dmeCA9IHRoaXMud29ybGRHZng7XG4gICAgY29uc3Qgd2F0ZXJHZnggPSB0aGlzLndhdGVyR2Z4O1xuICAgIGNvbnN0IG9HZnggPSB0aGlzLm92ZXJsYXlHZng7XG4gICAgaWYgKCF3R2Z4IHx8ICF3YXRlckdmeCB8fCAhb0dmeCB8fCAhdGhpcy5sZXZlbCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgd2lkdGggPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGhlaWdodCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgd0dmeC5jbGVhcigpO1xuICAgIHdhdGVyR2Z4LmNsZWFyKCk7XG4gICAgb0dmeC5jbGVhcigpO1xuXG4gICAgLy8gMS4gU3VidGxlIGdvbGRlbiBzdW5iZWFtcyAmIG9hc2lzIHNoaW1tZXJcbiAgICBvR2Z4LmZpbGxTdHlsZSgweGZmZTlhNiwgMC4wNik7XG4gICAgb0dmeC5maWxsVHJpYW5nbGUod2lkdGggKiAwLjEyLCAwLCB3aWR0aCAqIDAuMzYsIDAsIHdpZHRoICogMC41NiwgaGVpZ2h0KTtcbiAgICBvR2Z4LmZpbGxUcmlhbmdsZSh3aWR0aCAqIDAuNTgsIDAsIHdpZHRoICogMC43OCwgMCwgd2lkdGggKiAwLjk0LCBoZWlnaHQpO1xuXG4gICAgLy8gMi4gQ2FydmVkIFJvbWFuIFRyYXZlcnRpbmUgU3RvbmUgQXF1ZWR1Y3QgQnJpZGdlXG4gICAgY29uc3QgZGVja1RvcCA9IHRoaXMuYnJpZGdlWTtcbiAgICBjb25zdCBkZWNrSCA9IDI2O1xuXG4gICAgLy8gQXJjaCBwaWVycyBkZXNjZW5kaW5nIGludG8gdGhlIGdvcmdlXG4gICAgY29uc3QgYXJjaENvdW50ID0gNTtcbiAgICBjb25zdCBhcmNoU3BhbiA9IHdpZHRoIC8gYXJjaENvdW50O1xuICAgIHdHZnguZmlsbFN0eWxlKDB4Yzg5ODYyLCAxKTtcbiAgICB3R2Z4LmZpbGxSZWN0KDAsIGRlY2tUb3AsIHdpZHRoLCBkZWNrSCk7XG4gICAgd0dmeC5maWxsU3R5bGUoMHhlOGMzOGUsIDEpO1xuICAgIHdHZnguZmlsbFJlY3QoMCwgZGVja1RvcCwgd2lkdGgsIDYpO1xuICAgIHdHZnguZmlsbFN0eWxlKDB4OGM1ZTM0LCAxKTtcbiAgICB3R2Z4LmZpbGxSZWN0KDAsIGRlY2tUb3AgKyBkZWNrSCAtIDUsIHdpZHRoLCA1KTtcblxuICAgIC8vIFN0b25lIHBpZXJzICYgc2VtaWNpcmN1bGFyIFJvbWFuIGFyY2hlc1xuICAgIGNvbnN0IHBpZXJXID0gTWF0aC5tYXgoMjYsIGFyY2hTcGFuICogMC4yKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBhcmNoQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcHggPSBpICogYXJjaFNwYW4gLSBwaWVyVyAqIDAuNTtcbiAgICAgIC8vIFBpZXIgY29sdW1uXG4gICAgICB3R2Z4LmZpbGxTdHlsZSgweGI1ODM1MCwgMSk7XG4gICAgICB3R2Z4LmZpbGxSZWN0KHB4LCBkZWNrVG9wICsgZGVja0gsIHBpZXJXLCBoZWlnaHQgLSBkZWNrVG9wKTtcbiAgICAgIC8vIFdhcm0gc3VubGl0IGxlZnQgZWRnZSBoaWdobGlnaHRcbiAgICAgIHdHZnguZmlsbFN0eWxlKDB4ZGNiMDc4LCAwLjgpO1xuICAgICAgd0dmeC5maWxsUmVjdChweCwgZGVja1RvcCArIGRlY2tILCA2LCBoZWlnaHQgLSBkZWNrVG9wKTtcbiAgICAgIC8vIERlZXAgY2FueW9uIHNoYWRvdyBvbiByaWdodCBzaWRlIG9mIHBpZXJcbiAgICAgIHdHZnguZmlsbFN0eWxlKDB4Nzg0ZDI3LCAwLjcpO1xuICAgICAgd0dmeC5maWxsUmVjdChweCArIHBpZXJXIC0gNywgZGVja1RvcCArIGRlY2tILCA3LCBoZWlnaHQgLSBkZWNrVG9wKTtcbiAgICAgIC8vIFBpZXIgY2FwaXRhbCBtb2xkaW5nXG4gICAgICB3R2Z4LmZpbGxTdHlsZSgweGQ5YWU3NywgMSk7XG4gICAgICB3R2Z4LmZpbGxSZWN0KHB4IC0gNiwgZGVja1RvcCArIGRlY2tILCBwaWVyVyArIDEyLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gU2VtaWNpcmN1bGFyIHNwYW5kcmVsIGFyY2hlcyBiZXR3ZWVuIHBpZXJzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhcmNoQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgY3ggPSAoaSArIDAuNSkgKiBhcmNoU3BhbjtcbiAgICAgIGNvbnN0IGFyY2hSID0gKGFyY2hTcGFuIC0gcGllclcpICogMC41O1xuICAgICAgY29uc3QgYXJjaENlbnRlclkgPSBkZWNrVG9wICsgZGVja0ggKyBhcmNoUiAqIDAuODU7XG4gICAgICB3R2Z4LmxpbmVTdHlsZSgxMiwgMHhjOTlhNjMsIDEpO1xuICAgICAgd0dmeC5iZWdpblBhdGgoKTtcbiAgICAgIHdHZnguYXJjKGN4LCBhcmNoQ2VudGVyWSwgYXJjaFIsIE1hdGguUEksIDAsIGZhbHNlKTtcbiAgICAgIHdHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgd0dmeC5saW5lU3R5bGUoMywgMHg4MjU1MmMsIDAuOSk7XG4gICAgICB3R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgd0dmeC5hcmMoY3gsIGFyY2hDZW50ZXJZLCBhcmNoUiAtIDYsIE1hdGguUEksIDAsIGZhbHNlKTtcbiAgICAgIHdHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDMuIEJyb256ZSBDb25kdWl0IFBpcGVzIGNvbm5lY3RpbmcgUmVzZXJ2b2lyIC0+IERvd25zdHJlYW0gVGFuayhzKSAtPiBTbHVpY2VcbiAgICBjb25zdCBhbGxSZWN0cyA9IFt0aGlzLnJlc2Vydm9pclJlY3QsIC4uLnRoaXMuZG93bnN0cmVhbVJlY3RzXTtcbiAgICBjb25zdCBwaXBlWSA9IHRoaXMuYnJpZGdlWSAtIDI2O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYWxsUmVjdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gYWxsUmVjdHNbaV07XG4gICAgICBjb25zdCBiID0gYWxsUmVjdHNbaSArIDFdO1xuICAgICAgdGhpcy5kcmF3QnJvbnplUGlwZSh3R2Z4LCBhLnggKyBhLncsIHBpcGVZLCBiLngsIHBpcGVZKTtcbiAgICB9XG4gICAgY29uc3QgbGFzdFJlY3QgPSBhbGxSZWN0c1thbGxSZWN0cy5sZW5ndGggLSAxXTtcbiAgICB0aGlzLmRyYXdCcm9uemVQaXBlKHdHZngsIGxhc3RSZWN0LnggKyBsYXN0UmVjdC53LCBwaXBlWSwgdGhpcy5zcG91dFggLSAxMCwgcGlwZVkpO1xuXG4gICAgLy8gNC4gRHJhdyBSZXNlcnZvaXIgVGFuayAmIERvd25zdHJlYW0gVGFua3NcbiAgICBjb25zdCByZXNSYXRpbyA9IHRoaXMubGV2ZWwucmVzZXJ2b2lyTnVtZXJhdG9yIC8gdGhpcy5sZXZlbC5yZXNlcnZvaXJEZW5vbWluYXRvcjtcbiAgICB0aGlzLmRyYXdHbGFzc1RhbmsoXG4gICAgICB3R2Z4LFxuICAgICAgd2F0ZXJHZngsXG4gICAgICB0aGlzLnJlc2Vydm9pclJlY3QsXG4gICAgICByZXNSYXRpbyxcbiAgICAgIHRoaXMubGV2ZWwucmVzZXJ2b2lyRGVub21pbmF0b3IsXG4gICAgICB0cnVlLFxuICAgICAgZmFsc2UsXG4gICAgICAtMVxuICAgICk7XG5cbiAgICBpZiAodGhpcy50YW5rTGFiZWxzWzBdKSB7XG4gICAgICB0aGlzLnRhbmtMYWJlbHNbMF0uc2V0VGV4dChgJHt0aGlzLmxldmVsLnJlc2Vydm9pck51bWVyYXRvcn0vJHt0aGlzLmxldmVsLnJlc2Vydm9pckRlbm9taW5hdG9yfWApO1xuICAgICAgdGhpcy50YW5rQmFkZ2VzWzBdLnNldFRleHQoJ1JFU0VSVk9JUicpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50YW5rcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgdGFuayA9IHRoaXMudGFua3NbaV07XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5kb3duc3RyZWFtUmVjdHNbaV07XG4gICAgICBpZiAoIXJlY3QpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZXF1aXYgPSBhcmVFcXVpdmFsZW50KFxuICAgICAgICB0YW5rLm51bWVyYXRvcixcbiAgICAgICAgdGFuay5kZW5vbWluYXRvcixcbiAgICAgICAgdGhpcy5sZXZlbC5yZXNlcnZvaXJOdW1lcmF0b3IsXG4gICAgICAgIHRoaXMubGV2ZWwucmVzZXJ2b2lyRGVub21pbmF0b3JcbiAgICAgICk7XG4gICAgICBjb25zdCBnb2FsTWV0ID0gaXNUYW5rR29hbE1ldCh0YW5rLCB0aGlzLmxldmVsLnJlc2Vydm9pck51bWVyYXRvciwgdGhpcy5sZXZlbC5yZXNlcnZvaXJEZW5vbWluYXRvcik7XG4gICAgICBjb25zdCBpc092ZXJmbG93aW5nID0gdGhpcy5vdmVyZmxvd1RpbWVyID4gMCAmJiB0aGlzLm92ZXJmbG93VGFua0luZGljZXMuaW5jbHVkZXMoaSk7XG5cbiAgICAgIHRoaXMuZHJhd0dsYXNzVGFuayhcbiAgICAgICAgd0dmeCxcbiAgICAgICAgd2F0ZXJHZngsXG4gICAgICAgIHJlY3QsXG4gICAgICAgIHRhbmsuZGlzcGxheVJhdGlvLFxuICAgICAgICB0YW5rLmRlbm9taW5hdG9yLFxuICAgICAgICBnb2FsTWV0LFxuICAgICAgICBpc092ZXJmbG93aW5nLFxuICAgICAgICBpXG4gICAgICApO1xuXG4gICAgICBpZiAodGhpcy50YW5rTGFiZWxzW2kgKyAxXSkge1xuICAgICAgICB0aGlzLnRhbmtMYWJlbHNbaSArIDFdLnNldFRleHQoYCR7dGFuay5udW1lcmF0b3J9LyR7dGFuay5kZW5vbWluYXRvcn1gKTtcbiAgICAgICAgdGhpcy50YW5rTGFiZWxzW2kgKyAxXS5zZXRDb2xvcihnb2FsTWV0ID8gJyNhOGZmZjgnIDogZXF1aXYgPyAnI2ZmZTk5YycgOiAnI2ZmZjZkZicpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudGFua0JhZGdlc1tpICsgMV0pIHtcbiAgICAgICAgY29uc3QgZ29hbExhYmVsID1cbiAgICAgICAgICB0YW5rLmdvYWxUeXBlID09PSAnbG93ZXN0X3Rlcm1zJ1xuICAgICAgICAgICAgPyAnTE9XRVNUIFRFUk1TJ1xuICAgICAgICAgICAgOiBgJHt0YW5rLnRhcmdldERlbm9taW5hdG9yfSBQQVJUU2A7XG4gICAgICAgIHRoaXMudGFua0JhZGdlc1tpICsgMV0uc2V0VGV4dChnb2FsTWV0ID8gYCR7Z29hbExhYmVsfSBcdTI3MTNgIDogZ29hbExhYmVsKTtcbiAgICAgICAgdGhpcy50YW5rQmFkZ2VzW2kgKyAxXS5zZXRDb2xvcihnb2FsTWV0ID8gJyM3ZWYyZWInIDogJyNmZmU1YjAnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBCcm9uemUgQ2FsaXBlcnMgTWVhc3VyZW1lbnQgQWxpZ25tZW50IEJlYW1cbiAgICBpZiAodGhpcy5jYWxpcGVyc0FjdGl2ZSkge1xuICAgICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMucmVzZXJ2b2lyUmVjdC55ICsgdGhpcy5yZXNlcnZvaXJSZWN0LmggKiAoMSAtIHJlc1JhdGlvKTtcbiAgICAgIGNvbnN0IGJlYW1TdGFydFggPSB0aGlzLnJlc2Vydm9pclJlY3QueCAtIDE2O1xuICAgICAgY29uc3QgYmVhbUVuZFggPSBsYXN0UmVjdC54ICsgbGFzdFJlY3QudyArIDE4O1xuXG4gICAgICAvLyBHb2xkZW4gZ2xvd2luZyBjYWxpcGVyIHJlZmVyZW5jZSBsaW5lXG4gICAgICBvR2Z4LmxpbmVTdHlsZSg1LCAweGZmZDU2YiwgMC4yOCk7XG4gICAgICBvR2Z4LmxpbmVCZXR3ZWVuKGJlYW1TdGFydFgsIHRhcmdldFksIGJlYW1FbmRYLCB0YXJnZXRZKTtcbiAgICAgIG9HZngubGluZVN0eWxlKDIsIDB4ZmZmMGIzLCAwLjk1KTtcbiAgICAgIGZvciAobGV0IHggPSBiZWFtU3RhcnRYOyB4IDwgYmVhbUVuZFg7IHggKz0gMTQpIHtcbiAgICAgICAgb0dmeC5saW5lQmV0d2Vlbih4LCB0YXJnZXRZLCBNYXRoLm1pbih4ICsgOCwgYmVhbUVuZFgpLCB0YXJnZXRZKTtcbiAgICAgIH1cblxuICAgICAgLy8gQnJvbnplIGNhbGlwZXIgamF3IG1hcmtlcnMgYXQgbGVmdCAmIHJpZ2h0IG9mIGVhY2ggZG93bnN0cmVhbSB0YW5rXG4gICAgICBmb3IgKGNvbnN0IHJlY3Qgb2YgdGhpcy5kb3duc3RyZWFtUmVjdHMpIHtcbiAgICAgICAgb0dmeC5maWxsU3R5bGUoMHhlYWI4NjcsIDEpO1xuICAgICAgICBvR2Z4LmZpbGxUcmlhbmdsZShyZWN0LnggLSAxMiwgdGFyZ2V0WSAtIDYsIHJlY3QueCAtIDEyLCB0YXJnZXRZICsgNiwgcmVjdC54IC0gMiwgdGFyZ2V0WSk7XG4gICAgICAgIG9HZnguZmlsbFRyaWFuZ2xlKFxuICAgICAgICAgIHJlY3QueCArIHJlY3QudyArIDEyLFxuICAgICAgICAgIHRhcmdldFkgLSA2LFxuICAgICAgICAgIHJlY3QueCArIHJlY3QudyArIDEyLFxuICAgICAgICAgIHRhcmdldFkgKyA2LFxuICAgICAgICAgIHJlY3QueCArIHJlY3QudyArIDIsXG4gICAgICAgICAgdGFyZ2V0WVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIERpdmluaW5nIFBlbmR1bHVtIEhhcm1vbmljIEdsb3cgQXVyYSB3aGVuIGFjdGl2ZVxuICAgIGlmICh0aGlzLnBlbmR1bHVtQWN0aXZlICYmIHRoaXMucGVuZHVsdW1TcHJpdGUpIHtcbiAgICAgIGNvbnN0IGNsb3NlbmVzcyA9IHRoaXMuY29tcHV0ZUJhbGFuY2VDbG9zZW5lc3MoKTtcbiAgICAgIGNvbnN0IHB4ID0gdGhpcy5wZW5kdWx1bVNwcml0ZS54O1xuICAgICAgY29uc3QgcHkgPSB0aGlzLnBlbmR1bHVtU3ByaXRlLnkgKyA0NCAqIHRoaXMucGVuZHVsdW1TcHJpdGUuc2NhbGVZO1xuICAgICAgY29uc3QgYXVyYUNvbG9yID0gY2xvc2VuZXNzID4gMC45NiA/IDB4NWZmNWVjIDogY2xvc2VuZXNzID4gMC42NSA/IDB4ZjVjYjZjIDogMHhkOTdkNDg7XG4gICAgICBvR2Z4LmZpbGxTdHlsZShhdXJhQ29sb3IsIDAuMTQgKyBjbG9zZW5lc3MgKiAwLjIyKTtcbiAgICAgIG9HZnguZmlsbENpcmNsZShweCwgcHksIDI2ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNikgKiA0KTtcbiAgICB9XG5cbiAgICAvLyA3LiBDYXNjYWRlIFN0cmVhbSBSaWJib24gJiBXYXRlciBQYXJ0aWNsZXNcbiAgICBpZiAodGhpcy5jYXNjYWRlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBzdHJlYW1BbHBoYSA9IE1hdGgubWluKDAuODgsIHRoaXMuY2FzY2FkZVRpbWVyICogMC43Mik7XG4gICAgICBjb25zdCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IDEyOyBzKyspIHtcbiAgICAgICAgY29uc3QgdSA9IHMgLyAxMjtcbiAgICAgICAgY29uc3QgcHggPSB0aGlzLnNwb3V0WCArIHUgKiAxMDg7XG4gICAgICAgIGNvbnN0IHB5ID0gdGhpcy5zcG91dFkgKyB1ICogdSAqIChoZWlnaHQgLSB0aGlzLnNwb3V0WSArIDI0KTtcbiAgICAgICAgcHRzLnB1c2goeyB4OiBweCwgeTogcHkgfSk7XG4gICAgICB9XG4gICAgICB3YXRlckdmeC5saW5lU3R5bGUoMTUsIDB4MjJjMmM2LCBzdHJlYW1BbHBoYSk7XG4gICAgICB3YXRlckdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHdhdGVyR2Z4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHdhdGVyR2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgd2F0ZXJHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICB3YXRlckdmeC5saW5lU3R5bGUoNSwgMHhjOGZmZmMsIHN0cmVhbUFscGhhICogMC45Mik7XG4gICAgICB3YXRlckdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHdhdGVyR2Z4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHdhdGVyR2Z4LmxpbmVUbyhwdHNbaV0ueCAtIDIsIHB0c1tpXS55KTtcbiAgICAgIHdhdGVyR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIG9HZnguZmlsbFN0eWxlKHAuY29sb3IsIHAuYWxwaGEpO1xuICAgICAgb0dmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnJvbnplUGlwZShcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICh4MiA8PSB4MSkgcmV0dXJuO1xuICAgIGNvbnN0IGggPSAxNjtcbiAgICBnZnguZmlsbFN0eWxlKDB4N2M1MzI0LCAxKTtcbiAgICBnZnguZmlsbFJlY3QoeDEsIHkxIC0gaCAqIDAuNSwgeDIgLSB4MSwgaCk7XG4gICAgZ2Z4LmZpbGxTdHlsZSgweGM5OTQ0OSwgMSk7XG4gICAgZ2Z4LmZpbGxSZWN0KHgxLCB5MSAtIGggKiAwLjUgKyAzLCB4MiAtIHgxLCA1KTtcbiAgICAvLyBCcm9uemUgcGlwZSBjb2xsYXJzXG4gICAgZ2Z4LmZpbGxTdHlsZSgweDllNmMzMiwgMSk7XG4gICAgZ2Z4LmZpbGxSZWN0KHgxLCB5MSAtIGggKiAwLjUgLSAzLCA4LCBoICsgNik7XG4gICAgZ2Z4LmZpbGxSZWN0KHgyIC0gOCwgeTIgLSBoICogMC41IC0gMywgOCwgaCArIDYpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2xhc3NUYW5rKFxuICAgIGJnR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgd2F0ZXJHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICByZWN0OiBUYW5rUmVjdCxcbiAgICByYXRpbzogbnVtYmVyLFxuICAgIGRlbm9taW5hdG9yOiBudW1iZXIsXG4gICAgaGlnaGxpZ2h0ZWQ6IGJvb2xlYW4sXG4gICAgb3ZlcmZsb3dpbmc6IGJvb2xlYW4sXG4gICAgdGFua0lkeDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gcmVjdDtcbiAgICBjb25zdCBjbGFtcGVkUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcChyYXRpbywgMCwgMSk7XG5cbiAgICAvLyBTdG9uZSBwZWRlc3RhbCBiYXNlIHVuZGVyIHRhbmtcbiAgICBiZ0dmeC5maWxsU3R5bGUoMHg4ZTYxMzQsIDEpO1xuICAgIGJnR2Z4LmZpbGxSb3VuZGVkUmVjdCh4IC0gOCwgeSArIGgsIHcgKyAxNiwgMTQsIDQpO1xuICAgIGJnR2Z4LmZpbGxTdHlsZSgweGQ5YWU3NSwgMSk7XG4gICAgYmdHZnguZmlsbFJlY3QoeCAtIDYsIHkgKyBoLCB3ICsgMTIsIDQpO1xuXG4gICAgLy8gQ2xlYXIgZ2xhc3MgdmVzc2VsIGJhY2tkcm9wXG4gICAgYmdHZnguZmlsbFN0eWxlKDB4MTMyYzMzLCAwLjQyKTtcbiAgICBiZ0dmeC5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgOCk7XG5cbiAgICAvLyBUdXJxdW9pc2Ugd2F0ZXIgZmlsbCB3aXRoIGFuaW1hdGVkIHdhdmUgY3Jlc3RcbiAgICBjb25zdCB3YXRlckggPSBoICogY2xhbXBlZFJhdGlvO1xuICAgIGNvbnN0IHdhdGVyVG9wID0geSArIGggLSB3YXRlckg7XG5cbiAgICBpZiAod2F0ZXJIID4gMikge1xuICAgICAgLy8gRGVlcCB0dXJxdW9pc2UgYm9keVxuICAgICAgd2F0ZXJHZnguZmlsbFN0eWxlKG92ZXJmbG93aW5nID8gMHgxZWE4YjggOiAweDE2OWFhNiwgMC44OCk7XG4gICAgICB3YXRlckdmeC5maWxsUmVjdCh4ICsgMywgd2F0ZXJUb3AsIHcgLSA2LCB3YXRlckggLSAyKTtcblxuICAgICAgLy8gU3VubGl0IHVwcGVyIHR1cnF1b2lzZSBnbG93XG4gICAgICBjb25zdCBnbG93SCA9IE1hdGgubWluKHdhdGVySCwgMjgpO1xuICAgICAgd2F0ZXJHZnguZmlsbFN0eWxlKDB4M2NlMGRjLCAwLjY1KTtcbiAgICAgIHdhdGVyR2Z4LmZpbGxSZWN0KHggKyAzLCB3YXRlclRvcCwgdyAtIDYsIGdsb3dIKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgc2ludXNvaWRhbCB3YXZlIHN1cmZhY2VcbiAgICAgIHdhdGVyR2Z4LmZpbGxTdHlsZSgweGE4ZmZmOCwgMC45KTtcbiAgICAgIHdhdGVyR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgd2F0ZXJHZngubW92ZVRvKHggKyAzLCB3YXRlclRvcCArIDUpO1xuICAgICAgY29uc3Qgc3RlcHMgPSAxMDtcbiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IHN0ZXBzOyBzKyspIHtcbiAgICAgICAgY29uc3Qgc3ggPSB4ICsgMyArICgodyAtIDYpICogcykgLyBzdGVwcztcbiAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuOCArIHMgKiAwLjggKyB0YW5rSWR4ICogMS4zKSAqIDIuNDtcbiAgICAgICAgd2F0ZXJHZngubGluZVRvKHN4LCB3YXRlclRvcCArIHdhdmUpO1xuICAgICAgfVxuICAgICAgd2F0ZXJHZngubGluZVRvKHggKyB3IC0gMywgd2F0ZXJUb3AgKyA1KTtcbiAgICAgIHdhdGVyR2Z4LmNsb3NlUGF0aCgpO1xuICAgICAgd2F0ZXJHZnguZmlsbFBhdGgoKTtcblxuICAgICAgLy8gUmlzaW5nIG1pY3JvLWJ1YmJsZXMgaW5zaWRlIHdhdGVyXG4gICAgICB3YXRlckdmeC5maWxsU3R5bGUoMHhkNmZmZmQsIDAuNjUpO1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnViYmxlcykge1xuICAgICAgICBpZiAoYi50YW5rSWR4ICE9PSB0YW5rSWR4KSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYnkgPSB5ICsgaCAtIGIudiAqIHdhdGVySDtcbiAgICAgICAgaWYgKGJ5ID4gd2F0ZXJUb3AgKyA0ICYmIGJ5IDwgeSArIGggLSA0KSB7XG4gICAgICAgICAgd2F0ZXJHZnguZmlsbENpcmNsZSh4ICsgNiArIGIudSAqICh3IC0gMTIpLCBieSwgYi5yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyaXNwIGV0Y2hlZCBob3Jpem9udGFsIHBhcnRpdGlvbiBsaW5lcyAoZGVub21pbmF0b3IgY2hhbWJlcnMpXG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBkZW5vbWluYXRvcjsgaSsrKSB7XG4gICAgICBjb25zdCBweSA9IHkgKyAoaCAqIGkpIC8gZGVub21pbmF0b3I7XG4gICAgICB3YXRlckdmeC5saW5lU3R5bGUoMS41LCAweGZmZjNkNCwgMC43Mik7XG4gICAgICB3YXRlckdmeC5saW5lQmV0d2Vlbih4ICsgNCwgcHksIHggKyB3IC0gNCwgcHkpO1xuICAgICAgLy8gU21hbGwgYnJvbnplIHRpY2sgbWFya3Mgb24gZ2xhc3Mgd2FsbHNcbiAgICAgIHdhdGVyR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZThiNTY2LCAwLjk1KTtcbiAgICAgIHdhdGVyR2Z4LmxpbmVCZXR3ZWVuKHgsIHB5LCB4ICsgOCwgcHkpO1xuICAgICAgd2F0ZXJHZngubGluZUJldHdlZW4oeCArIHcgLSA4LCBweSwgeCArIHcsIHB5KTtcbiAgICB9XG5cbiAgICAvLyBHbGFzcyBzcGVjdWxhciBoaWdobGlnaHQgc3RyZWFrXG4gICAgd2F0ZXJHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjIyKTtcbiAgICB3YXRlckdmeC5maWxsUmVjdCh4ICsgOCwgeSArIDYsIDgsIGggLSAxMik7XG5cbiAgICAvLyBCcm9uemUgdGFuayBmcmFtZSAmIHRvcC9ib3R0b20gY29sbGFyc1xuICAgIGNvbnN0IGJvcmRlckNvbCA9IG92ZXJmbG93aW5nID8gMHhmMjY0NGUgOiBoaWdobGlnaHRlZCA/IDB4N2VmMmViIDogMHhjOTk0NDk7XG4gICAgd2F0ZXJHZngubGluZVN0eWxlKDMuNSwgYm9yZGVyQ29sLCAxKTtcbiAgICB3YXRlckdmeC5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCA4KTtcblxuICAgIC8vIFRvcCBicm9uemUgcmltIGNvbGxhclxuICAgIHdhdGVyR2Z4LmZpbGxTdHlsZSgweGI1N2YzNywgMSk7XG4gICAgd2F0ZXJHZnguZmlsbFJvdW5kZWRSZWN0KHggLSA1LCB5IC0gNiwgdyArIDEwLCA5LCA0KTtcbiAgICB3YXRlckdmeC5maWxsU3R5bGUoMHhmMmNiN2QsIDAuODUpO1xuICAgIHdhdGVyR2Z4LmZpbGxSZWN0KHggLSAzLCB5IC0gNSwgdyArIDYsIDMpO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFNGWF9UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9tZWRpdGVycmFuZWFuX2JnbS5tcDMnLFxuICBnYXRlX2NsYW5rOiAnYXNzZXRzL2F1ZGlvL2dhdGVfY2xhbmsud2F2JyxcbiAgbGV2ZXJfcHVsbDogJ2Fzc2V0cy9hdWRpby9sZXZlcl9wdWxsLndhdicsXG4gIHdhdGVyX2Nhc2NhZGU6ICdhc3NldHMvYXVkaW8vd2F0ZXJfY2FzY2FkZS53YXYnLFxuICB3YXRlcl9vdmVyZmxvdzogJ2Fzc2V0cy9hdWRpby93YXRlcl9vdmVyZmxvdy53YXYnLFxuICBwZW5kdWx1bV90aWNrOiAnYXNzZXRzL2F1ZGlvL3BlbmR1bHVtX3RpY2sud2F2JyxcbiAgdG9vbF9jbGljazogJ2Fzc2V0cy9hdWRpby90b29sX2NsaWNrLndhdicsXG4gIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vZmFuZmFyZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgIHNmeFZvbHVtZTogMC43MixcbiAgICBtdXRlU3RvcmFnZUtleTogJ3N1bnN0b25lX2FxdWVkdWN0X211dGVkJyxcbiAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICB9KTtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChTRlhfVFJBQ0tTKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIE5vbi1mYXRhbCBpZiBhdWRpbyBkZWNvZGluZyBpcyBkZWZlcnJlZCB1bnRpbCBnZXN0dXJlXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgZmFsbGJhY2sgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcGxheVNmeChcbiAgICBrZXk6ICdnYXRlX2NsYW5rJyB8ICdsZXZlcl9wdWxsJyB8ICd3YXRlcl9jYXNjYWRlJyB8ICd3YXRlcl9vdmVyZmxvdycgfCAncGVuZHVsdW1fdGljaycgfCAndG9vbF9jbGljaycgfCAnZmFuZmFyZScsXG4gICAgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gcGxheWJhY2sgaXNzdWVzIHdoZW4gbG9ja2VkXG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBBcmNoTGV2ZWwsIEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBBUkNIX0xFVkVMUywgTUFYX0RFTk9NSU5BVE9SLCBNSU5fREVOT01JTkFUT1IsIGRlc2NyaWJlRnJhY3Rpb25SZWxhdGlvbiB9IGZyb20gJy4vbGV2ZWxzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uUGxheTogKCkgPT4gdm9pZDtcbiAgb25BZGp1c3ROdW1lcmF0b3I6ICh0YW5rSW5kZXg6IG51bWJlciwgZGVsdGE6IG51bWJlcikgPT4gdm9pZDtcbiAgb25TY2FsZVRhbms6ICh0YW5rSW5kZXg6IG51bWJlciwgb3A6ICdtdWwyJyB8ICdtdWwzJyB8ICdkaXYyJyB8ICdkaXYzJykgPT4gdm9pZDtcbiAgb25QdWxsU2x1aWNlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVRvb2w6ICh0b29sOiAnY2FsaXBlcnMnIHwgJ3BlbmR1bHVtJyB8ICd0YWJsZXQnKSA9PiB2b2lkO1xuICBvblJlc2V0QXJjaDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdEFyY2g6IChpbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbk5leHRBcmNoOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRBcmNoTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQXJjaFNraWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRQcmVzc3VyZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrQmFubmVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0YW5rQ29udHJvbHNSb3c6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuQ2FsaXBlcnM6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBlbmR1bHVtOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UYWJsZXQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNsdWljZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzY3JpYmVUYWJsZXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjcmliZVRhYmxldEJvZHk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxBcmNoZXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFyY2hHcmlkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENvbXBsZXRlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVN0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZURlc2M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbXBsZXRlTmV4dDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxHYW1lb3ZlcjogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja1RpbWVvdXQ/OiBudW1iZXI7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmJ0blBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmh1ZEFyY2hOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hcmNoLW5hbWUnKSE7XG4gICAgdGhpcy5odWRBcmNoU2tpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFyY2gtc2tpbGwnKSE7XG4gICAgdGhpcy5odWRQcmVzc3VyZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJlc3N1cmUnKSE7XG4gICAgdGhpcy5odWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSE7XG4gICAgdGhpcy50YW5rQ29udHJvbHNSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFuay1jb250cm9scy1yb3cnKSE7XG5cbiAgICB0aGlzLmJ0bkNhbGlwZXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLWNhbGlwZXJzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5QZW5kdWx1bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9vbC1wZW5kdWx1bScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuVGFibGV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29sLXRhYmxldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuU2x1aWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zbHVpY2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuc2NyaWJlVGFibGV0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmliZS10YWJsZXQnKSE7XG4gICAgdGhpcy5zY3JpYmVUYWJsZXRCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmliZS10YWJsZXQtYm9keScpITtcblxuICAgIHRoaXMubW9kYWxBcmNoZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYXJjaGVzJykhO1xuICAgIHRoaXMuYXJjaEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXJjaC1ncmlkJykhO1xuICAgIHRoaXMubW9kYWxDb21wbGV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1jb21wbGV0ZScpITtcbiAgICB0aGlzLmNvbXBsZXRlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtdGl0bGUnKSE7XG4gICAgdGhpcy5jb21wbGV0ZVN0YXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXN0YXJzJykhO1xuICAgIHRoaXMuY29tcGxldGVEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLWRlc2MnKSE7XG4gICAgdGhpcy5idG5Db21wbGV0ZU5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbXBsZXRlLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm1vZGFsR2FtZW92ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZ2FtZW92ZXInKSE7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblBsYXkoKSk7XG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgb3ZlcmxheSBjYXJkIG9yIGJhY2tkcm9wIHRvIHN0YXJ0XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2FsaXBlcnMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZVRvb2woJ2NhbGlwZXJzJykpO1xuICAgIHRoaXMuYnRuUGVuZHVsdW0uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZVRvb2woJ3BlbmR1bHVtJykpO1xuICAgIHRoaXMuYnRuVGFibGV0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVUb29sKCd0YWJsZXQnKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10YWJsZXQtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZVRvb2woJ3RhYmxldCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TbHVpY2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblB1bGxTbHVpY2UoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmVzZXRBcmNoKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXJjaGVzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5tb2RhbEFyY2hlcy5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hcmNoZXMtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsQXJjaGVzLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29tcGxldGUtcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5tb2RhbENvbXBsZXRlLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVzZXRBcmNoKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Db21wbGV0ZU5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGFsQ29tcGxldGUuY2xhc3NMaXN0LnJlbW92ZSgnb3BlbicpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25OZXh0QXJjaCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nYW1lb3Zlci1yZXRyeScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubW9kYWxHYW1lb3Zlci5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlc2V0QXJjaCgpO1xuICAgIH0pO1xuICB9XG5cbiAgc2V0UGxheVJlYWR5KHJlYWR5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5QbGF5LmRpc2FibGVkID0gIXJlYWR5O1xuICB9XG5cbiAgcmVuZGVyKHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdCwgbGV2ZWw6IEFyY2hMZXZlbCk6IHZvaWQge1xuICAgIGNvbnN0IHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290Jyk7XG4gICAgLy8gVGl0bGUgdmlzaWJpbGl0eVxuICAgIGlmIChzbmFwc2hvdC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdWlSb290Py5jbGFzc0xpc3QuYWRkKCdvbi10aXRsZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHVpUm9vdD8uY2xhc3NMaXN0LnJlbW92ZSgnb24tdGl0bGUnKTtcbiAgICB9XG5cbiAgICAvLyBHYW1lb3ZlciBtb2RhbFxuICAgIGlmIChzbmFwc2hvdC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMubW9kYWxHYW1lb3Zlci5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9kYWxHYW1lb3Zlci5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgfVxuXG4gICAgLy8gVG9wIEhVRFxuICAgIHRoaXMuaHVkQXJjaE5hbWUudGV4dENvbnRlbnQgPSBgQXJjaCAke2xldmVsLmlkfTogJHtsZXZlbC5uYW1lfWA7XG4gICAgdGhpcy5odWRBcmNoU2tpbGwudGV4dENvbnRlbnQgPSBsZXZlbC5za2lsbFRhZztcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXBzaG90LnNjb3JlKTtcbiAgICB0aGlzLmh1ZFByZXNzdXJlLnRleHRDb250ZW50ID1cbiAgICAgICdcdUQ4M0RcdURDQTcnLnJlcGVhdChNYXRoLm1heCgwLCBzbmFwc2hvdC5saXZlcykpICsgJ1x1MjVDQicucmVwZWF0KE1hdGgubWF4KDAsIDMgLSBzbmFwc2hvdC5saXZlcykpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHNuYXBzaG90Lm11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcblxuICAgIC8vIFRvb2wgYWN0aXZlIHN0YXRlc1xuICAgIHRoaXMuYnRuQ2FsaXBlcnMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcHNob3QudG9vbHMuY2FsaXBlcnMpO1xuICAgIHRoaXMuYnRuUGVuZHVsdW0uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcHNob3QudG9vbHMucGVuZHVsdW0pO1xuICAgIHRoaXMuYnRuVGFibGV0LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNuYXBzaG90LnRvb2xzLnRhYmxldCk7XG4gICAgdGhpcy5zY3JpYmVUYWJsZXQuY2xhc3NMaXN0LnRvZ2dsZSgnb3BlbicsIHNuYXBzaG90LnRvb2xzLnRhYmxldCAmJiBzbmFwc2hvdC5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG5cbiAgICAvLyBSZWJ1aWxkIHBlci10YW5rIHdvcmtiZW5jaCBjb250cm9sc1xuICAgIHRoaXMucmVuZGVyVGFua0NvbnRyb2xzKHNuYXBzaG90KTtcblxuICAgIC8vIFVwZGF0ZSBTY3JpYmUgVGFibGV0IGVxdWF0aW9uc1xuICAgIHRoaXMucmVuZGVyU2NyaWJlVGFibGV0KHNuYXBzaG90LCBsZXZlbCk7XG5cbiAgICAvLyBVcGRhdGUgQXJjaCBTZWxlY3RvciBncmlkXG4gICAgdGhpcy5yZW5kZXJBcmNoR3JpZChzbmFwc2hvdCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRhbmtDb250cm9scyhzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnRhbmtDb250cm9sc1Jvdy5pbm5lckhUTUwgPSAnJztcblxuICAgIHNuYXBzaG90LnRhbmtzLmZvckVhY2goKHRhbmssIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSBgdGFuay1jdHJsLWNhcmQke3RhbmsuZ29hbE1ldCA/ICcgYWxpZ25lZCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCBnb2FsVGV4dCA9XG4gICAgICAgIHRhbmsuZ29hbFR5cGUgPT09ICdsb3dlc3RfdGVybXMnXG4gICAgICAgICAgPyAnTG93ZXN0IFRlcm1zJ1xuICAgICAgICAgIDogYEdvYWw6ICR7dGFuay50YXJnZXREZW5vbWluYXRvcn0gcGFydHNgO1xuXG4gICAgICBjb25zdCBoZWFkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkLmNsYXNzTmFtZSA9ICd0YW5rLWN0cmwtaGVhZCc7XG4gICAgICBoZWFkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YW5rLWN0cmwtbmFtZVwiPlRhbmsgJHtpZHggKyAxfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ0YW5rLWdvYWwtdGFnJHt0YW5rLmdvYWxNZXQgPyAnIG1ldCcgOiAnJ31cIj4ke2dvYWxUZXh0fSR7dGFuay5nb2FsTWV0ID8gJyBcdTI3MTMnIDogJyd9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaGVhZCk7XG5cbiAgICAgIGNvbnN0IG1haW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG1haW4uY2xhc3NOYW1lID0gJ3RhbmstY3RybC1tYWluJztcblxuICAgICAgLy8gRmxvdyBTdGVwcGVyICgtIC8gKyBudW1lcmF0b3IpXG4gICAgICBjb25zdCBzdGVwcGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzdGVwcGVyLmNsYXNzTmFtZSA9ICdmbG93LXN0ZXBwZXInO1xuXG4gICAgICBjb25zdCBidG5NaW51cyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuTWludXMuY2xhc3NOYW1lID0gJ3N0ZXAtYnRuJztcbiAgICAgIGJ0bk1pbnVzLnRleHRDb250ZW50ID0gJ1x1MjIxMic7XG4gICAgICBidG5NaW51cy50aXRsZSA9ICdMb3dlciB3YXRlciBmbG93JztcbiAgICAgIGJ0bk1pbnVzLmRpc2FibGVkID0gdGFuay5udW1lcmF0b3IgPD0gMTtcbiAgICAgIGJ0bk1pbnVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25BZGp1c3ROdW1lcmF0b3IoaWR4LCAtMSkpO1xuXG4gICAgICBjb25zdCByZWFkb3V0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcmVhZG91dC5jbGFzc05hbWUgPSAnZnJhYy1yZWFkb3V0JztcbiAgICAgIHJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHt0YW5rLm51bWVyYXRvcn0vJHt0YW5rLmRlbm9taW5hdG9yfWA7XG5cbiAgICAgIGNvbnN0IGJ0blBsdXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0blBsdXMuY2xhc3NOYW1lID0gJ3N0ZXAtYnRuJztcbiAgICAgIGJ0blBsdXMudGV4dENvbnRlbnQgPSAnKyc7XG4gICAgICBidG5QbHVzLnRpdGxlID0gJ1JhaXNlIHdhdGVyIGZsb3cnO1xuICAgICAgYnRuUGx1cy5kaXNhYmxlZCA9IHRhbmsubnVtZXJhdG9yID49IHRhbmsuZGVub21pbmF0b3I7XG4gICAgICBidG5QbHVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25BZGp1c3ROdW1lcmF0b3IoaWR4LCAxKSk7XG5cbiAgICAgIHN0ZXBwZXIuYXBwZW5kKGJ0bk1pbnVzLCByZWFkb3V0LCBidG5QbHVzKTtcblxuICAgICAgLy8gQnJvbnplIERpdmlkZXIgU2NhbGUgR2F0ZXMgKFx1MDBENzIsIFx1MDBENzMsIFx1MDBGNzIsIFx1MDBGNzMpXG4gICAgICBjb25zdCBnYXRlcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZ2F0ZXMuY2xhc3NOYW1lID0gJ3NjYWxlLWdhdGVzJztcblxuICAgICAgY29uc3Qgb3BzOiBBcnJheTx7IGtleTogJ211bDInIHwgJ211bDMnIHwgJ2RpdjInIHwgJ2RpdjMnOyBsYWJlbDogc3RyaW5nOyBlbmFibGVkOiBib29sZWFuIH0+ID0gW1xuICAgICAgICB7XG4gICAgICAgICAga2V5OiAnbXVsMicsXG4gICAgICAgICAgbGFiZWw6ICdcdTAwRDcyJyxcbiAgICAgICAgICBlbmFibGVkOiB0YW5rLmRlbm9taW5hdG9yICogMiA8PSBNQVhfREVOT01JTkFUT1IsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBrZXk6ICdtdWwzJyxcbiAgICAgICAgICBsYWJlbDogJ1x1MDBENzMnLFxuICAgICAgICAgIGVuYWJsZWQ6IHRhbmsuZGVub21pbmF0b3IgKiAzIDw9IE1BWF9ERU5PTUlOQVRPUixcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGtleTogJ2RpdjInLFxuICAgICAgICAgIGxhYmVsOiAnXHUwMEY3MicsXG4gICAgICAgICAgZW5hYmxlZDpcbiAgICAgICAgICAgIHRhbmsubnVtZXJhdG9yICUgMiA9PT0gMCAmJlxuICAgICAgICAgICAgdGFuay5kZW5vbWluYXRvciAlIDIgPT09IDAgJiZcbiAgICAgICAgICAgIHRhbmsuZGVub21pbmF0b3IgLyAyID49IE1JTl9ERU5PTUlOQVRPUixcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGtleTogJ2RpdjMnLFxuICAgICAgICAgIGxhYmVsOiAnXHUwMEY3MycsXG4gICAgICAgICAgZW5hYmxlZDpcbiAgICAgICAgICAgIHRhbmsubnVtZXJhdG9yICUgMyA9PT0gMCAmJlxuICAgICAgICAgICAgdGFuay5kZW5vbWluYXRvciAlIDMgPT09IDAgJiZcbiAgICAgICAgICAgIHRhbmsuZGVub21pbmF0b3IgLyAzID49IE1JTl9ERU5PTUlOQVRPUixcbiAgICAgICAgfSxcbiAgICAgIF07XG5cbiAgICAgIGZvciAoY29uc3Qgb3Agb2Ygb3BzKSB7XG4gICAgICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYi5jbGFzc05hbWUgPSAnZ2F0ZS1idG4nO1xuICAgICAgICBiLnRleHRDb250ZW50ID0gb3AubGFiZWw7XG4gICAgICAgIGIuZGlzYWJsZWQgPSAhb3AuZW5hYmxlZDtcbiAgICAgICAgYi50aXRsZSA9IGBTY2FsZSBudW1lcmF0b3IgJiBkZW5vbWluYXRvciBieSAke29wLmxhYmVsfWA7XG4gICAgICAgIGIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblNjYWxlVGFuayhpZHgsIG9wLmtleSkpO1xuICAgICAgICBnYXRlcy5hcHBlbmRDaGlsZChiKTtcbiAgICAgIH1cblxuICAgICAgbWFpbi5hcHBlbmQoc3RlcHBlciwgZ2F0ZXMpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChtYWluKTtcbiAgICAgIHRoaXMudGFua0NvbnRyb2xzUm93LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTY3JpYmVUYWJsZXQoc25hcHNob3Q6IEdhbWVTdGF0ZVNuYXBzaG90LCBsZXZlbDogQXJjaExldmVsKTogdm9pZCB7XG4gICAgY29uc3QgcmVzTiA9IGxldmVsLnJlc2Vydm9pck51bWVyYXRvcjtcbiAgICBjb25zdCByZXNEID0gbGV2ZWwucmVzZXJ2b2lyRGVub21pbmF0b3I7XG5cbiAgICBjb25zdCByb3dzSHRtbCA9IHNuYXBzaG90LnRhbmtzXG4gICAgICAubWFwKCh0YW5rLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcmVsID0gZGVzY3JpYmVGcmFjdGlvblJlbGF0aW9uKFxuICAgICAgICAgIHJlc04sXG4gICAgICAgICAgcmVzRCxcbiAgICAgICAgICB0YW5rLm51bWVyYXRvcixcbiAgICAgICAgICB0YW5rLmRlbm9taW5hdG9yLFxuICAgICAgICAgIHRhbmsuZ29hbFR5cGUsXG4gICAgICAgICAgdGFuay50YXJnZXREZW5vbWluYXRvclxuICAgICAgICApO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0YWJsZXQtcm93XCI+XG4gICAgICAgICAgICA8ZGl2PjxzdHJvbmc+VGFuayAke2lkeCArIDF9PC9zdHJvbmc+IHZzIFJlc2Vydm9pciAoJHtyZXNOfS8ke3Jlc0R9KTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhYmxldC1lcVwiPiR7cmVsLmVxdWF0aW9ufTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhYmxldC10aXBcIj4ke3JlbC50aXB9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5zY3JpYmVUYWJsZXRCb2R5LmlubmVySFRNTCA9IGBcbiAgICAgICR7cm93c0h0bWx9XG4gICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LXRpcFwiIHN0eWxlPVwibWFyZ2luLXRvcDo2cHg7XCI+XG4gICAgICAgIDxzdHJvbmc+UnVsZTo8L3N0cm9uZz4gTXVsdGlwbHlpbmcgb3IgZGl2aWRpbmcgYm90aCB0b3AgYW5kIGJvdHRvbSBieSB0aGUgc2FtZSBub256ZXJvIG51bWJlciBrZWVwcyB3YXRlciBoZWlnaHQgZXF1YWwhXG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBcmNoR3JpZChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmFyY2hHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIEFSQ0hfTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGlkeCA8PSBzbmFwc2hvdC51bmxvY2tlZEFyY2g7XG4gICAgICBjb25zdCBzdGFycyA9IHNuYXBzaG90LnN0YXJzQnlBcmNoW2x2bC5pZF0gPz8gMDtcbiAgICAgIGNvbnN0IHRpbGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHRpbGUuY2xhc3NOYW1lID0gYGFyY2gtdGlsZSR7aWR4ID09PSBzbmFwc2hvdC5sZXZlbEluZGV4ID8gJyBjdXJyZW50JyA6ICcnfSR7dW5sb2NrZWQgPyAnJyA6ICcgbG9ja2VkJ31gO1xuICAgICAgdGlsZS5kaXNhYmxlZCA9ICF1bmxvY2tlZDtcbiAgICAgIHRpbGUuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImFyY2gtdGlsZS1udW1cIj5BcmNoICR7bHZsLmlkfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJhcmNoLXRpbGUtZnJhY1wiPiR7bHZsLnJlc2Vydm9pck51bWVyYXRvcn0vJHtsdmwucmVzZXJ2b2lyRGVub21pbmF0b3J9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImFyY2gtdGlsZS1zdGFyc1wiPiR7dW5sb2NrZWQgPyAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycykgOiAnXHVEODNEXHVERDEyJ308L3NwYW4+XG4gICAgICBgO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIHRpbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5tb2RhbEFyY2hlcy5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RBcmNoKGlkeCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5hcmNoR3JpZC5hcHBlbmRDaGlsZCh0aWxlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHNob3dGZWVkYmFjayhtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICdpbmZvJyB8ICd3YXJuJyB8ICdzdWNjZXNzJyA9ICdpbmZvJywgZHVyYXRpb25NcyA9IDM0MDApOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTmFtZSA9IGB2aXNpYmxlICR7dG9uZSA9PT0gJ3dhcm4nID8gJ3dhcm4nIDogdG9uZSA9PT0gJ3N1Y2Nlc3MnID8gJ3N1Y2Nlc3MnIDogJyd9YDtcbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVvdXQpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5mZWVkYmFja1RpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLmZlZWRiYWNrVGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgc2hvd0FyY2hDb21wbGV0ZShsZXZlbDogQXJjaExldmVsLCBzdGFyczogbnVtYmVyLCBzY29yZUVhcm5lZDogbnVtYmVyLCBpc0ZpbmFsQXJjaDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY29tcGxldGVUaXRsZS50ZXh0Q29udGVudCA9IGlzRmluYWxBcmNoXG4gICAgICA/ICdBcXVlZHVjdCBNYXN0ZXJlZCEnXG4gICAgICA6IGBBcmNoICR7bGV2ZWwuaWR9IEVxdWFsaXplZCFgO1xuICAgIHRoaXMuY29tcGxldGVTdGFycy50ZXh0Q29udGVudCA9ICdcdTI2MDUnLnJlcGVhdChzdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKTtcbiAgICB0aGlzLmNvbXBsZXRlRGVzYy50ZXh0Q29udGVudCA9IGlzRmluYWxBcmNoXG4gICAgICA/IGBFdmVyeSBSb21hbiBhcmNoIGZsb3dzIGluIHBlcmZlY3QgaGFybW9ueSEgVGhlIGRlc2VydCBvYXNpcyBibG9vbXMgd2l0aCBzcGFya2xpbmcgdHVycXVvaXNlIHdhdGVyLiAoKyR7c2NvcmVFYXJuZWR9IHB0cylgXG4gICAgICA6IGBQcmVzc3VyZSBlcXVhbGl6ZWQgYWNyb3NzICR7bGV2ZWwubmFtZX0hIFdhdGVyIHJ1c2hlcyB0byB0aGUgb2FzaXMgYmVsb3cuICgrJHtzY29yZUVhcm5lZH0gcHRzKWA7XG4gICAgdGhpcy5idG5Db21wbGV0ZU5leHQudGV4dENvbnRlbnQgPSBpc0ZpbmFsQXJjaCA/ICdQbGF5IEFnYWluIGZyb20gQXJjaCAxJyA6ICdOZXh0IEFyY2gnO1xuICAgIHRoaXMubW9kYWxDb21wbGV0ZS5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBoaWRlTW9kYWxzKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxDb21wbGV0ZS5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy5tb2RhbEdhbWVvdmVyLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgICB0aGlzLm1vZGFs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
