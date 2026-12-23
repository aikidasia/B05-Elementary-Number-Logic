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

  // ../tmp/pf-build-phaser-shim-aKwpbA/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-aKwpbA/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/HarborScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/harborData.ts
  var PAINT_JOBS = [
    {
      id: "classic",
      name: "Classic Oak",
      cost: 0,
      tint: 16777215,
      swatchHex: "#d96b38",
      pennantHex: 15684432,
      description: "Traditional warm harbor wood and red trim."
    },
    {
      id: "sunburst",
      name: "Sunburst Gold",
      cost: 40,
      tint: 16770180,
      swatchHex: "#ffca28",
      pennantHex: 16752640,
      description: "Bright golden hull that gleams in island sun."
    },
    {
      id: "mint",
      name: "Lagoon Mint",
      cost: 60,
      tint: 11466466,
      swatchHex: "#4fd1c5",
      pennantHex: 35195,
      description: "Cool seafoam breeze finish for smooth waves."
    },
    {
      id: "cobalt",
      name: "Royal Cobalt",
      cost: 85,
      tint: 11064575,
      swatchHex: "#4299e1",
      pennantHex: 2001125,
      description: "Deep harbor blue with crisp captain accents."
    },
    {
      id: "berry",
      name: "Sunset Coral",
      cost: 110,
      tint: 16757702,
      swatchHex: "#f687b3",
      pennantHex: 14162784,
      description: "Festive tropical pink for master dispatchers."
    }
  ];
  var PIER_TIERS = [
    {
      tier: 1,
      name: "Cozy Cove Pier",
      cost: 0,
      maxBoats: 3,
      maxBarrels: 22,
      coinBonus: 0,
      description: "Up to 3 tugboats and friendly Grade 3 shipments."
    },
    {
      tier: 2,
      name: "Pelican Wharf",
      cost: 75,
      maxBoats: 4,
      maxBarrels: 34,
      coinBonus: 10,
      description: "Unlocks 4 tugboats, bigger cargo arrays, and +10 coins per dispatch!"
    },
    {
      tier: 3,
      name: "Grand Lighthouse Pier",
      cost: 150,
      maxBoats: 5,
      maxBarrels: 48,
      coinBonus: 20,
      description: "Unlocks 5 tugboats, Grade 4 master shipments, and +20 coins per dispatch!"
    }
  ];
  var SEABIRD_TREAT_COST = 25;
  var SEABIRD_LUCKY_BONUS = 15;
  function getPaintJob(id) {
    return PAINT_JOBS.find((p) => p.id === id) ?? PAINT_JOBS[0];
  }
  function getPierTier(tier) {
    return PIER_TIERS.find((p) => p.tier === tier) ?? PIER_TIERS[0];
  }
  var INTRO_ROUNDS = [
    { mode: "equal_groups", totalBarrels: 12, boatCount: 3, boatCapacity: 0 },
    // 12 ÷ 3 = 4 R 0
    { mode: "equal_groups", totalBarrels: 14, boatCount: 3, boatCapacity: 0 },
    // 14 ÷ 3 = 4 R 2
    { mode: "capacity_fill", totalBarrels: 11, boatCount: 3, boatCapacity: 4 },
    // 11, cap 4 -> 2 boats R 3
    { mode: "equal_groups", totalBarrels: 17, boatCount: 3, boatCapacity: 0 },
    // 17 ÷ 3 = 5 R 2 (slippery possible)
    { mode: "capacity_fill", totalBarrels: 19, boatCount: 4, boatCapacity: 5 },
    // 19, cap 5 -> 3 boats R 4
    { mode: "equal_groups", totalBarrels: 15, boatCount: 4, boatCapacity: 0 }
    // 15 ÷ 4 = 3 R 3
  ];
  function generateRound(roundNumber, pierTier) {
    const tierDef = getPierTier(pierTier);
    if (roundNumber <= INTRO_ROUNDS.length) {
      const preset = INTRO_ROUNDS[roundNumber - 1];
      const boatCount = Math.min(preset.boatCount, Math.max(3, tierDef.maxBoats));
      if (preset.mode === "equal_groups") {
        const q = Math.floor(preset.totalBarrels / boatCount);
        const r = preset.totalBarrels % boatCount;
        return {
          roundNumber,
          mode: "equal_groups",
          totalBarrels: preset.totalBarrels,
          boatCount,
          boatCapacity: 0,
          expectedQuotient: q,
          expectedRemainder: r,
          allowSlipperyDeck: roundNumber >= 4
        };
      } else {
        const q = Math.floor(preset.totalBarrels / preset.boatCapacity);
        const r = preset.totalBarrels % preset.boatCapacity;
        const mooredBoats = Math.max(q + 1, Math.min(tierDef.maxBoats, q + 1));
        return {
          roundNumber,
          mode: "capacity_fill",
          totalBarrels: preset.totalBarrels,
          boatCount: Math.min(tierDef.maxBoats, Math.max(mooredBoats, 3)),
          boatCapacity: preset.boatCapacity,
          expectedQuotient: q,
          expectedRemainder: r,
          allowSlipperyDeck: roundNumber >= 4
        };
      }
    }
    const mode = roundNumber % 3 === 0 ? "capacity_fill" : "equal_groups";
    const maxBoats = tierDef.maxBoats;
    if (mode === "equal_groups") {
      const minBoats = pierTier >= 3 ? 3 : 2;
      const boatCount = minBoats + Math.floor(Math.random() * (maxBoats - minBoats + 1));
      const maxPerBoat = Math.min(9, Math.floor((tierDef.maxBarrels - boatCount) / boatCount));
      const minPerBoat = 3;
      const q = minPerBoat + Math.floor(Math.random() * Math.max(1, maxPerBoat - minPerBoat + 1));
      const hasRemainder = Math.random() < 0.78;
      const r = hasRemainder ? 1 + Math.floor(Math.random() * (boatCount - 1)) : 0;
      const totalBarrels = boatCount * q + r;
      return {
        roundNumber,
        mode: "equal_groups",
        totalBarrels,
        boatCount,
        boatCapacity: 0,
        expectedQuotient: q,
        expectedRemainder: r,
        allowSlipperyDeck: true
      };
    } else {
      const maxFullBoats = Math.max(2, maxBoats - 1);
      const fullBoats = 2 + Math.floor(Math.random() * (maxFullBoats - 1));
      const minCap = 3;
      const maxCap = Math.min(8, Math.floor((tierDef.maxBarrels - 2) / fullBoats));
      const cap = minCap + Math.floor(Math.random() * Math.max(1, maxCap - minCap + 1));
      const hasRemainder = Math.random() < 0.8;
      const r = hasRemainder ? 1 + Math.floor(Math.random() * (cap - 1)) : 0;
      const totalBarrels = fullBoats * cap + r;
      const mooredBoats = Math.min(maxBoats, fullBoats + 1);
      return {
        roundNumber,
        mode: "capacity_fill",
        totalBarrels,
        boatCount: mooredBoats,
        boatCapacity: cap,
        expectedQuotient: fullBoats,
        expectedRemainder: r,
        allowSlipperyDeck: true
      };
    }
  }

  // src/logic/evaluator.ts
  function evaluateDispatch(round, dockBarrels, overflowBarrels, boatLoads, pierTier, streak, luckyBoostActive) {
    const { mode, totalBarrels, boatCount, boatCapacity, expectedQuotient, expectedRemainder } = round;
    const eqBase = mode === "equal_groups" ? `${totalBarrels} \xF7 ${boatCount} = ${expectedQuotient} each` + (expectedRemainder > 0 ? `, R ${expectedRemainder}` : " (no remainder)") : `${totalBarrels} \xF7 ${boatCapacity} = ${expectedQuotient} full boats` + (expectedRemainder > 0 ? `, R ${expectedRemainder}` : " (no remainder)");
    if (dockBarrels > 0) {
      const nonEmpty = boatLoads.map((c, i) => c > 0 ? i : -1).filter((i) => i >= 0);
      return {
        success: false,
        reason: "dock_not_empty",
        equationText: `${dockBarrels} barrel${dockBarrels === 1 ? "" : "s"} still on the dock!`,
        headline: "Cargo Left Behind!",
        explanation: "Move every barrel from the Main Dock onto the tugboats or the Overflow Pier before setting sail.",
        capsizeIndices: nonEmpty.length > 0 ? [nonEmpty[0]] : [0],
        coinsEarned: 0
      };
    }
    if (mode === "equal_groups") {
      const minLoad = Math.min(...boatLoads);
      const maxLoad = Math.max(...boatLoads);
      if (minLoad !== maxLoad) {
        const capsizeIndices = [];
        boatLoads.forEach((load, i) => {
          if (load === maxLoad || load !== expectedQuotient) {
            capsizeIndices.push(i);
          }
        });
        return {
          success: false,
          reason: "uneven_boats",
          equationText: `Boats had: ${boatLoads.join(", ")}`,
          headline: "Tugboat Capsized!",
          explanation: `Every tugboat must carry the exact same number of barrels! Split ${totalBarrels} barrels evenly across ${boatCount} boats (${expectedQuotient} each), and put any leftover (${expectedRemainder}) on the Overflow Pier.`,
          capsizeIndices: capsizeIndices.length > 0 ? capsizeIndices : [0],
          coinsEarned: 0
        };
      }
      if (boatLoads[0] !== expectedQuotient || overflowBarrels !== expectedRemainder) {
        return {
          success: false,
          reason: "wrong_remainder",
          equationText: `Overflow Pier has ${overflowBarrels} (too many!)`,
          headline: "Check the Remainder!",
          explanation: `With ${overflowBarrels} barrels on the Overflow Pier, you can still give every one of the ${boatCount} boats another barrel! The exact remainder must be smaller than ${boatCount}.`,
          capsizeIndices: boatLoads.map((_, i) => i),
          coinsEarned: 0
        };
      }
    } else {
      const overIndices = [];
      const partialIndices = [];
      let fullCount = 0;
      boatLoads.forEach((load, i) => {
        if (load > boatCapacity) overIndices.push(i);
        else if (load === boatCapacity) fullCount++;
        else if (load > 0) partialIndices.push(i);
      });
      if (overIndices.length > 0) {
        return {
          success: false,
          reason: "over_capacity",
          equationText: `Max capacity is ${boatCapacity} per boat!`,
          headline: "Overloaded Boat Capsized!",
          explanation: `Each tugboat can only hold ${boatCapacity} barrels. Take off extra barrels so each full boat has exactly ${boatCapacity}, and park leftovers on the Overflow Pier.`,
          capsizeIndices: overIndices,
          coinsEarned: 0
        };
      }
      if (partialIndices.length > 0) {
        return {
          success: false,
          reason: "partial_capacity",
          equationText: `Boats must hold ${boatCapacity} or stay empty (0)`,
          headline: "Half-Loaded Boat Tipped!",
          explanation: `In Capacity mode, fill each tugboat to exactly ${boatCapacity} barrels. Move the extra ${expectedRemainder} leftover barrel${expectedRemainder === 1 ? "" : "s"} onto the Overflow Pier!`,
          capsizeIndices: partialIndices,
          coinsEarned: 0
        };
      }
      if (fullCount !== expectedQuotient || overflowBarrels !== expectedRemainder) {
        return {
          success: false,
          reason: "wrong_remainder",
          equationText: `${overflowBarrels} on Overflow Pier can fill another boat!`,
          headline: "Room for Another Boat!",
          explanation: `You have ${overflowBarrels} barrels on the Overflow Pier \u2014 enough to fill another tugboat of ${boatCapacity}! Only park leftovers smaller than ${boatCapacity}.`,
          capsizeIndices: [0],
          coinsEarned: 0
        };
      }
    }
    const tierDef = getPierTier(pierTier);
    const baseCoins = 20 + Math.min(15, Math.floor(totalBarrels / 3));
    const streakBonus = Math.min(15, streak * 3);
    const luckyBonus = luckyBoostActive ? SEABIRD_LUCKY_BONUS : 0;
    const coinsEarned = baseCoins + tierDef.coinBonus + streakBonus + luckyBonus;
    const bonusParts = [];
    if (tierDef.coinBonus > 0) bonusParts.push(`Pier +${tierDef.coinBonus}`);
    if (streakBonus > 0) bonusParts.push(`Streak +${streakBonus}`);
    if (luckyBonus > 0) bonusParts.push(`Seagull Boost +${luckyBonus}`);
    const bonusLine = bonusParts.length > 0 ? ` (${bonusParts.join(", ")})` : "";
    return {
      success: true,
      reason: "ok",
      equationText: eqBase,
      headline: "Fair Share! Smooth Sailing!",
      explanation: `Earned +${coinsEarned} Gold Coins${bonusLine}!`,
      capsizeIndices: [],
      coinsEarned
    };
  }

  // src/scenes/HarborScene.ts
  var HarborScene = class extends import_phaser.default.Scene {
    deps;
    save;
    screen = "title";
    round;
    dockBarrels = 0;
    overflowBarrels = 0;
    carriedCount = 0;
    carryOrigin = "dock";
    batchSize = 1;
    isDragging = false;
    animatingOutcome = false;
    lastOutcome = "none";
    elapsedTime = 0;
    slipperyTriggeredThisRound = false;
    slipperyDelayTimer = 0;
    metrics;
    // World display objects
    waterTile;
    dockBg;
    overflowBg;
    dockShadowGfx;
    dockDecorGfx;
    dockHitZone;
    overflowHitZone;
    dockLabelBg;
    dockLabelText;
    overflowLabelBg;
    overflowLabelText;
    dockBarrelSprites = [];
    overflowBarrelSprites = [];
    boats = [];
    // Ambient diorama props
    palmSprites = [];
    buoySprites = [];
    crateSprites = [];
    catSprite;
    catZzzText;
    cloudShadows = [];
    gulls = [];
    // Overhead harbor crane
    craneBeamGfx;
    craneTrolley;
    slingContainer;
    slingRopeGfx;
    slingBarrels = [];
    slingCountBg;
    slingCountText;
    craneTargetX = 300;
    craneTargetY = 240;
    craneX = 300;
    craneY = 240;
    // Slippery deck mini-event
    slippery = {
      active: false,
      boatIndex: -1,
      timer: 0,
      maxTimer: 5.5,
      barrelSprite: null,
      ringGraphic: null,
      hitZone: null,
      startX: 0,
      startY: 0,
      endX: 0,
      endY: 0
    };
    resizeHandler;
    constructor() {
      super({ key: "HarborScene" });
    }
    configure(deps) {
      this.deps = deps;
      this.save = {
        ...deps.initialSave,
        unlockedPaints: [...deps.initialSave.unlockedPaints]
      };
    }
    preload() {
      this.load.image("water", "assets/backgrounds/harbor_water.png");
      this.load.image("dock_planks", "assets/backgrounds/dock_planks.png");
      this.load.image("tugboat", "assets/sprites/tugboat.png");
      this.load.image("barrel", "assets/sprites/barrel.png");
      this.load.image("crane_trolley", "assets/sprites/crane_trolley.png");
      this.load.image("palm_tree", "assets/sprites/palm_tree.png");
      this.load.image("seagull", "assets/sprites/seagull.png");
      this.load.image("dolphin", "assets/sprites/dolphin.png");
      this.load.image("buoy", "assets/sprites/buoy.png");
      this.load.image("sleeping_cat", "assets/sprites/sleeping_cat.png");
      this.load.image("dock_crate", "assets/sprites/dock_crate.png");
      this.load.image("gold_coin", "assets/sprites/gold_coin.png");
    }
    create() {
      this.animatingOutcome = false;
      this.carriedCount = 0;
      this.isDragging = false;
      this.lastOutcome = "none";
      this.elapsedTime = 0;
      this.dockBarrelSprites = [];
      this.overflowBarrelSprites = [];
      this.boats = [];
      this.palmSprites = [];
      this.buoySprites = [];
      this.crateSprites = [];
      this.cloudShadows = [];
      this.gulls = [];
      this.slingBarrels = [];
      const w = this.scale.width;
      const h = this.scale.height;
      this.waterTile = this.add.tileSprite(0, 0, w, h, "water").setOrigin(0, 0).setDepth(0);
      this.waterTile.setTileScale(0.35, 0.35);
      this.dockBg = this.add.tileSprite(0, 0, 300, 300, "dock_planks").setOrigin(0, 0).setDepth(5);
      this.dockBg.setTileScale(0.28, 0.28);
      this.overflowBg = this.add.tileSprite(0, 0, 300, 140, "dock_planks").setOrigin(0, 0).setDepth(5);
      this.overflowBg.setTileScale(0.28, 0.28);
      this.dockShadowGfx = this.add.graphics().setDepth(4);
      this.dockDecorGfx = this.add.graphics().setDepth(6);
      this.dockLabelBg = this.add.graphics().setDepth(12);
      this.dockLabelText = this.add.text(0, 0, "MAIN DOCK: 12", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff8e7",
        stroke: "#14324a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.overflowLabelBg = this.add.graphics().setDepth(12);
      this.overflowLabelText = this.add.text(0, 0, "OVERFLOW PIER: 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#ffdf6b",
        stroke: "#14324a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(13);
      this.dockHitZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setDepth(14).setInteractive({ useHandCursor: true });
      this.overflowHitZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setDepth(14).setInteractive({ useHandCursor: true });
      this.dockHitZone.on("pointerdown", (pointer) => {
        this.handleZonePointerDown("dock", pointer);
      });
      this.overflowHitZone.on("pointerdown", (pointer) => {
        this.handleZonePointerDown("overflow", pointer);
      });
      this.createAmbientProps();
      this.createCraneRig();
      this.input.on("pointermove", (pointer) => {
        this.craneTargetX = pointer.x;
        this.craneTargetY = pointer.y;
      });
      this.input.on("pointerup", (pointer) => {
        if (this.isDragging && this.carriedCount > 0) {
          this.isDragging = false;
          this.handleDropAtPoint(pointer.x, pointer.y);
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen !== "playing" || this.animatingOutcome || this.deps.hud.isShopOpen()) return;
        if (ev.key >= "1" && ev.key <= "5") {
          const idx = Number(ev.key) - 1;
          if (idx < this.boats.length) {
            if (this.carriedCount === 0 && this.dockBarrels > 0) {
              this.pickFrom("dock");
            }
            if (this.carriedCount > 0) {
              this.dropOnto(idx);
            }
          }
        } else if (ev.key === "o" || ev.key === "O") {
          if (this.carriedCount === 0 && this.dockBarrels > 0) {
            this.pickFrom("dock");
          }
          if (this.carriedCount > 0) {
            this.dropOnto("overflow");
          }
        } else if (ev.key === "r" || ev.key === "R") {
          this.resetCurrentRound();
        } else if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this.triggerSetSail();
        }
      });
      this.computeLayout(w, h);
      this.loadRound(this.save.roundsCompleted + 1);
      this.applyLayout();
      this.resizeHandler = (gameSize) => {
        this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
      this.deps.hud.setMuteLabel(this.deps.audio.isMuted());
      this.deps.hud.setReady();
    }
    createAmbientProps() {
      for (let i = 0; i < 2; i++) {
        const sp = this.add.image(0, 0, "dock_crate").setDepth(9);
        this.crateSprites.push({ sprite: sp, baseX: 0, baseY: 0, phase: i * 1.9 });
      }
      this.catSprite = this.add.image(0, 0, "sleeping_cat").setDepth(10);
      this.catZzzText = this.add.text(0, 0, "zZz", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#fff8e7",
        stroke: "#14324a",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(11);
      for (let i = 0; i < 3; i++) {
        const palm = this.add.image(0, 0, "palm_tree").setDepth(26);
        this.palmSprites.push(palm);
      }
      for (let i = 0; i < 2; i++) {
        const buoy = this.add.image(0, 0, "buoy").setDepth(7);
        this.buoySprites.push({ sprite: buoy, baseX: 0, baseY: 0, phase: i * 2.4 });
      }
      for (let i = 0; i < 3; i++) {
        const cloud = this.add.ellipse(200 + i * 320, 120 + i * 170, 210, 88, 16777215, 0.14).setDepth(24);
        this.cloudShadows.push({ ellipse: cloud, speed: 12 + i * 5 });
      }
      for (let i = 0; i < 2; i++) {
        const g = this.add.image(150 + i * 420, 90 + i * 180, "seagull").setScale(0.24).setDepth(38).setAlpha(0.92);
        this.gulls.push({
          sprite: g,
          vx: 38 + i * 16,
          vy: (i % 2 === 0 ? 1 : -1) * 9,
          bobPhase: i * 2.1
        });
      }
    }
    createCraneRig() {
      this.craneBeamGfx = this.add.graphics().setDepth(32);
      this.craneTrolley = this.add.image(300, 100, "crane_trolley").setDepth(34).setScale(0.26);
      this.slingContainer = this.add.container(300, 240).setDepth(36);
      this.slingRopeGfx = this.add.graphics().setDepth(33);
      this.slingCountBg = this.add.graphics();
      this.slingCountText = this.add.text(0, 24, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#14324a",
        stroke: "#fff8e7",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      for (let i = 0; i < 5; i++) {
        const b = this.add.image(0, 0, "barrel").setVisible(false);
        this.slingBarrels.push(b);
        this.slingContainer.add(b);
      }
      this.slingContainer.add([this.slingCountBg, this.slingCountText]);
      this.slingContainer.setVisible(false);
    }
    computeLayout(w, h) {
      const topSafe = h < 480 ? 58 : 84;
      const bottomSafe = h < 480 ? 56 : 74;
      const usableH = Math.max(220, h - topSafe - bottomSafe);
      const dockW = import_phaser.default.Math.Clamp(Math.round(w * 0.31), 210, 380);
      const mainDockH = Math.round(usableH * 0.62);
      const gapY = 12;
      const overflowH = Math.max(92, usableH - mainDockH - gapY);
      const dockRect = new import_phaser.default.Geom.Rectangle(14, topSafe, dockW, mainDockH);
      const overflowRect = new import_phaser.default.Geom.Rectangle(14, topSafe + mainDockH + gapY, dockW, overflowH);
      const basinX = dockRect.right + 22;
      const basinRect = new import_phaser.default.Geom.Rectangle(
        basinX,
        topSafe,
        Math.max(260, w - basinX - 18),
        usableH
      );
      this.metrics = { w, h, topSafe, bottomSafe, dockRect, overflowRect, basinRect };
    }
    applyLayout() {
      const { w, h, dockRect, overflowRect, basinRect } = this.metrics;
      this.waterTile.setSize(w, h);
      this.dockBg.setPosition(dockRect.x, dockRect.y).setSize(dockRect.width, dockRect.height);
      this.overflowBg.setPosition(overflowRect.x, overflowRect.y).setSize(overflowRect.width, overflowRect.height);
      this.dockShadowGfx.clear();
      this.dockDecorGfx.clear();
      this.dockShadowGfx.fillStyle(670540, 0.38);
      this.dockShadowGfx.fillRoundedRect(dockRect.x + 6, dockRect.y + 8, dockRect.width, dockRect.height, 10);
      this.dockShadowGfx.fillRoundedRect(
        overflowRect.x + 6,
        overflowRect.y + 8,
        overflowRect.width,
        overflowRect.height,
        10
      );
      this.dockDecorGfx.lineStyle(5, 6042386, 1);
      this.dockDecorGfx.strokeRoundedRect(dockRect.x, dockRect.y, dockRect.width, dockRect.height, 8);
      this.dockDecorGfx.lineStyle(5, 6042386, 1);
      this.dockDecorGfx.strokeRoundedRect(
        overflowRect.x,
        overflowRect.y,
        overflowRect.width,
        overflowRect.height,
        8
      );
      this.dockDecorGfx.lineStyle(3, 3886430, 0.9);
      this.dockDecorGfx.lineBetween(dockRect.x + 8, dockRect.y + 10, dockRect.right - 8, dockRect.y + 10);
      this.dockDecorGfx.lineBetween(dockRect.x + 8, dockRect.y + 16, dockRect.right - 8, dockRect.y + 16);
      const pilings = [
        [dockRect.x + 6, dockRect.y + 6],
        [dockRect.right - 6, dockRect.y + 6],
        [dockRect.right - 6, dockRect.bottom - 6],
        [dockRect.x + 6, dockRect.bottom - 6],
        [overflowRect.right - 6, overflowRect.y + 6],
        [overflowRect.right - 6, overflowRect.bottom - 6],
        [overflowRect.x + 6, overflowRect.bottom - 6]
      ];
      for (const [px, py] of pilings) {
        this.dockDecorGfx.fillStyle(7225113, 1);
        this.dockDecorGfx.fillCircle(px, py, 9);
        this.dockDecorGfx.lineStyle(2.5, 1323594, 1);
        this.dockDecorGfx.strokeCircle(px, py, 9);
        this.dockDecorGfx.fillStyle(12155974, 1);
        this.dockDecorGfx.fillCircle(px, py, 4.5);
      }
      this.dockDecorGfx.fillStyle(1323594, 0.22);
      this.dockDecorGfx.fillRoundedRect(
        overflowRect.x + 12,
        overflowRect.y + 30,
        overflowRect.width - 24,
        overflowRect.height - 40,
        10
      );
      this.dockDecorGfx.lineStyle(2.5, 16768875, 0.85);
      this.dockDecorGfx.strokeRoundedRect(
        overflowRect.x + 12,
        overflowRect.y + 30,
        overflowRect.width - 24,
        overflowRect.height - 40,
        10
      );
      this.dockHitZone.setPosition(dockRect.x, dockRect.y).setSize(dockRect.width, dockRect.height);
      this.overflowHitZone.setPosition(overflowRect.x, overflowRect.y).setSize(overflowRect.width, overflowRect.height);
      this.updateZoneLabels();
      const propScale = import_phaser.default.Math.Clamp(w / 1280, 0.68, 1);
      if (this.crateSprites.length >= 2) {
        this.crateSprites[0].baseX = dockRect.x + 28;
        this.crateSprites[0].baseY = dockRect.bottom - 26;
        this.crateSprites[0].sprite.setPosition(this.crateSprites[0].baseX, this.crateSprites[0].baseY).setScale(0.15 * propScale);
        this.crateSprites[1].baseX = dockRect.x + 62;
        this.crateSprites[1].baseY = dockRect.bottom - 24;
        this.crateSprites[1].sprite.setPosition(this.crateSprites[1].baseX, this.crateSprites[1].baseY).setScale(0.13 * propScale).setAngle(12);
      }
      this.catSprite.setPosition(dockRect.right - 28, dockRect.y + 32).setScale(0.15 * propScale);
      this.catZzzText.setPosition(dockRect.right - 14, dockRect.y + 14);
      const palmPositions = [
        { x: 18, y: dockRect.y + 20, s: 0.34 * propScale },
        { x: 16, y: overflowRect.bottom - 12, s: 0.31 * propScale },
        { x: w - 24, y: h - 24, s: 0.36 * propScale }
      ];
      this.palmSprites.forEach((p, i) => {
        const pos = palmPositions[i];
        p.setPosition(pos.x, pos.y).setScale(pos.s);
      });
      const buoyPositions = [
        { x: basinRect.right - 22, y: basinRect.y + 26 },
        { x: basinRect.right - 28, y: basinRect.bottom - 24 }
      ];
      this.buoySprites.forEach((b, i) => {
        b.baseX = buoyPositions[i].x;
        b.baseY = buoyPositions[i].y;
        b.sprite.setPosition(b.baseX, b.baseY).setScale(0.16 * propScale);
      });
      this.layoutBoats();
      this.layoutDockBarrels();
      this.layoutOverflowBarrels();
      this.updateCraneVisuals();
    }
    updateZoneLabels() {
      const { dockRect, overflowRect } = this.metrics;
      this.dockLabelText.setText(`MAIN DOCK: ${this.dockBarrels}`);
      this.dockLabelText.setPosition(dockRect.centerX, dockRect.y + 22);
      this.dockLabelBg.clear();
      this.dockLabelBg.fillStyle(1323594, 0.88);
      this.dockLabelBg.fillRoundedRect(dockRect.centerX - 82, dockRect.y + 9, 164, 26, 10);
      const ovText = this.overflowBarrels > 0 ? `OVERFLOW PIER: ${this.overflowBarrels}` : "OVERFLOW PIER (R)";
      this.overflowLabelText.setText(ovText);
      this.overflowLabelText.setPosition(overflowRect.centerX, overflowRect.y + 16);
      this.overflowLabelBg.clear();
      this.overflowLabelBg.fillStyle(1323594, 0.88);
      this.overflowLabelBg.fillRoundedRect(overflowRect.centerX - 96, overflowRect.y + 4, 192, 24, 10);
    }
    loadRound(roundNumber) {
      this.clearSlipperyEvent();
      this.animatingOutcome = false;
      this.carriedCount = 0;
      this.isDragging = false;
      this.lastOutcome = "none";
      this.slipperyTriggeredThisRound = false;
      this.slipperyDelayTimer = 3.2;
      this.round = generateRound(roundNumber, this.save.pierTier);
      this.dockBarrels = this.round.totalBarrels;
      this.overflowBarrels = 0;
      this.rebuildBoats(this.round.boatCount);
      this.layoutBoats();
      this.layoutDockBarrels();
      this.layoutOverflowBarrels();
      this.updateZoneLabels();
      this.updateSlingVisuals();
      this.deps.hud.updateMission(this.round);
      this.deps.hud.setControlsEnabled(true);
    }
    resetCurrentRound() {
      if (this.animatingOutcome) return;
      this.deps.audio.playSfx("click");
      this.clearSlipperyEvent();
      this.carriedCount = 0;
      this.isDragging = false;
      this.dockBarrels = this.round.totalBarrels;
      this.overflowBarrels = 0;
      for (const b of this.boats) {
        b.load = 0;
        b.container.setAngle(0).setScale(1).setAlpha(1);
        b.container.setPosition(b.baseX, b.baseY);
      }
      this.layoutDockBarrels();
      this.layoutOverflowBarrels();
      this.refreshAllBoatDecks();
      this.updateZoneLabels();
      this.updateSlingVisuals();
    }
    rebuildBoats(count) {
      for (const b of this.boats) {
        b.hitZone.destroy();
        b.wake.destroy();
        b.container.destroy(true);
      }
      this.boats = [];
      const paint = getPaintJob(this.save.equippedPaint);
      for (let i = 0; i < count; i++) {
        const wake = this.add.ellipse(0, 0, 120, 210, 16777215, 0.28).setDepth(8);
        const container = this.add.container(0, 0).setDepth(15);
        const hull = this.add.image(0, 0, "tugboat").setOrigin(0.5, 0.5).setTint(paint.tint);
        const pennant = this.add.graphics();
        const deckHighlight = this.add.graphics();
        const badgeBg = this.add.graphics();
        const badgeText = this.add.text(0, 0, "0", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "20px",
          color: "#fff8e7",
          stroke: "#14324a",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5);
        const slipperyIcon = this.add.text(0, -10, "SLIPPERY!", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#ffdf6b",
          stroke: "#14324a",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setVisible(false);
        container.add([hull, pennant, deckHighlight, badgeBg, badgeText, slipperyIcon]);
        const hitZone = this.add.zone(0, 0, 120, 220).setOrigin(0.5, 0.5).setDepth(20).setInteractive({ useHandCursor: true });
        const boatIdx = i;
        hitZone.on("pointerdown", (pointer) => {
          this.handleZonePointerDown(boatIdx, pointer);
        });
        this.boats.push({
          index: i,
          baseX: 0,
          baseY: 0,
          bobPhase: i * 1.35,
          container,
          wake,
          hull,
          pennant,
          deckHighlight,
          barrelSprites: [],
          badgeBg,
          badgeText,
          slipperyIcon,
          hitZone,
          load: 0,
          scale: 0.55,
          deckCenterY: 40,
          deckW: 80,
          deckH: 76
        });
      }
    }
    layoutBoats() {
      const { basinRect } = this.metrics;
      const count = this.boats.length;
      if (count === 0) return;
      const useTwoRows = count >= 4 && basinRect.width < 580;
      const topCount = useTwoRows ? Math.ceil(count / 2) : count;
      const botCount = useTwoRows ? count - topCount : 0;
      const maxCols = Math.max(topCount, botCount);
      const cellW = basinRect.width / maxCols;
      const cellH = useTwoRows ? basinRect.height / 2 : basinRect.height;
      const scaleByW = cellW * 0.84 / 210;
      const scaleByH = cellH * 0.78 / 410;
      const boatScale = import_phaser.default.Math.Clamp(Math.min(scaleByW, scaleByH), 0.34, 0.74);
      const paint = getPaintJob(this.save.equippedPaint);
      this.boats.forEach((b, i) => {
        let row = 0;
        let col = i;
        let colsInRow = topCount;
        if (useTwoRows && i >= topCount) {
          row = 1;
          col = i - topCount;
          colsInRow = botCount;
        }
        const rowWidth = colsInRow * cellW;
        const startX = basinRect.centerX - rowWidth / 2 + cellW / 2;
        const bx = startX + col * cellW;
        const by = useTwoRows ? basinRect.y + (row + 0.5) * cellH - 4 : basinRect.centerY - 6;
        b.baseX = bx;
        b.baseY = by;
        b.scale = boatScale;
        b.hull.setScale(boatScale).setTint(paint.tint);
        b.wake.setPosition(bx, by + 6).setSize(185 * boatScale, 390 * boatScale);
        b.container.setPosition(bx, by);
        b.pennant.clear();
        const bowY = -168 * boatScale;
        b.pennant.fillStyle(paint.pennantHex, 1);
        b.pennant.fillTriangle(0, bowY, 26 * boatScale, bowY + 8 * boatScale, 0, bowY + 18 * boatScale);
        b.pennant.lineStyle(2, 1323594, 1);
        b.pennant.strokeTriangle(0, bowY, 26 * boatScale, bowY + 8 * boatScale, 0, bowY + 18 * boatScale);
        b.deckCenterY = (326 - 256) * boatScale;
        b.deckW = 132 * boatScale;
        b.deckH = 122 * boatScale;
        b.deckHighlight.clear();
        b.deckHighlight.lineStyle(2, 16775399, 0.45);
        b.deckHighlight.strokeRoundedRect(
          -b.deckW / 2,
          b.deckCenterY - b.deckH / 2,
          b.deckW,
          b.deckH,
          8
        );
        const badgeY = 198 * boatScale;
        b.badgeText.setPosition(0, badgeY);
        b.slipperyIcon.setPosition(0, -195 * boatScale);
        b.hitZone.setPosition(bx, by).setSize(Math.max(96, 195 * boatScale), Math.max(120, 390 * boatScale));
        this.refreshBoatDeck(b);
      });
    }
    refreshAllBoatDecks() {
      for (const b of this.boats) {
        this.refreshBoatDeck(b);
      }
    }
    refreshBoatDeck(b) {
      for (const sp of b.barrelSprites) {
        sp.destroy();
      }
      b.barrelSprites = [];
      const count = b.load;
      if (count > 0) {
        const cols = count <= 4 ? 2 : count <= 9 ? 3 : 4;
        const rows = Math.ceil(count / cols);
        const cellW = b.deckW / cols;
        const cellH = b.deckH / Math.max(rows, 2);
        const barrelDia = Math.min(cellW * 0.92, cellH * 0.92, 46 * b.scale + 10);
        const barrelScale = barrelDia / 256;
        const gridH = rows * cellH;
        const startY = b.deckCenterY - gridH / 2 + cellH / 2;
        for (let k = 0; k < count; k++) {
          const r = Math.floor(k / cols);
          const c = k % cols;
          const rowItems = r === rows - 1 ? count - r * cols : cols;
          const rowStartX = -((rowItems - 1) * cellW) / 2;
          const bx = rowStartX + c * cellW;
          const by = startY + r * cellH;
          const sp = this.add.image(bx, by, "barrel").setScale(barrelScale);
          b.container.add(sp);
          b.barrelSprites.push(sp);
        }
        b.container.bringToTop(b.badgeBg);
        b.container.bringToTop(b.badgeText);
        b.container.bringToTop(b.slipperyIcon);
      }
      const isCap = this.round.mode === "capacity_fill";
      const label = isCap ? `${b.load} / ${this.round.boatCapacity}` : `${b.load}`;
      b.badgeText.setText(label);
      let bgColor = 1323594;
      if (isCap) {
        if (b.load === this.round.boatCapacity) bgColor = 2009176;
        else if (b.load > this.round.boatCapacity) bgColor = 14236468;
      } else if (b.load > 0) {
        bgColor = 1923970;
      }
      const badgeY = b.badgeText.y;
      const pillW = isCap ? 74 : 52;
      b.badgeBg.clear();
      b.badgeBg.fillStyle(bgColor, 0.95);
      b.badgeBg.fillRoundedRect(-pillW / 2, badgeY - 15, pillW, 30, 12);
      b.badgeBg.lineStyle(2.5, 16775399, 0.95);
      b.badgeBg.strokeRoundedRect(-pillW / 2, badgeY - 15, pillW, 30, 12);
    }
    layoutDockBarrels() {
      for (const sp of this.dockBarrelSprites) sp.destroy();
      this.dockBarrelSprites = [];
      const count = this.dockBarrels;
      if (count <= 0) return;
      const { dockRect } = this.metrics;
      const padX = 22;
      const padTop = 44;
      const padBot = 46;
      const areaW = Math.max(120, dockRect.width - padX * 2);
      const areaH = Math.max(80, dockRect.height - padTop - padBot);
      const cols = count <= 12 ? 4 : count <= 25 ? 5 : count <= 36 ? 6 : 7;
      const rows = Math.ceil(count / cols);
      const cellW = areaW / cols;
      const cellH = areaH / Math.max(rows, 2);
      const dia = Math.min(cellW * 0.88, cellH * 0.88, 44);
      const scale = dia / 256;
      const startX = dockRect.x + padX + (areaW - cols * cellW) / 2 + cellW / 2;
      const startY = dockRect.y + padTop + (areaH - rows * cellH) / 2 + cellH / 2;
      for (let i = 0; i < count; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const sp = this.add.image(startX + c * cellW, startY + r * cellH, "barrel").setScale(scale).setDepth(11);
        this.dockBarrelSprites.push(sp);
      }
    }
    layoutOverflowBarrels() {
      for (const sp of this.overflowBarrelSprites) sp.destroy();
      this.overflowBarrelSprites = [];
      const count = this.overflowBarrels;
      if (count <= 0) return;
      const { overflowRect } = this.metrics;
      const padX = 22;
      const padTop = 36;
      const padBot = 14;
      const areaW = Math.max(120, overflowRect.width - padX * 2);
      const areaH = Math.max(40, overflowRect.height - padTop - padBot);
      const cols = Math.max(4, Math.min(8, count));
      const rows = Math.ceil(count / cols);
      const cellW = areaW / cols;
      const cellH = areaH / Math.max(rows, 1);
      const dia = Math.min(cellW * 0.86, cellH * 0.86, 40);
      const scale = dia / 256;
      const startX = overflowRect.x + padX + cellW / 2;
      const startY = overflowRect.y + padTop + cellH / 2;
      for (let i = 0; i < count; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const sp = this.add.image(startX + c * cellW, startY + r * cellH, "barrel").setScale(scale).setDepth(11);
        this.overflowBarrelSprites.push(sp);
      }
    }
    // --- Crane Sling Interaction ---
    handleZonePointerDown(target, pointer) {
      if (this.screen !== "playing" || this.animatingOutcome || this.deps.hud.isShopOpen()) return;
      this.deps.audio.unlockAndStartBgm();
      this.craneTargetX = pointer.x;
      this.craneTargetY = pointer.y;
      if (this.carriedCount > 0) {
        this.dropOnto(target);
        this.isDragging = false;
        return;
      }
      if (this.pickFrom(target)) {
        this.isDragging = true;
      }
    }
    handleDropAtPoint(x, y) {
      for (const b of this.boats) {
        const bounds = b.hitZone.getBounds();
        if (import_phaser.default.Geom.Rectangle.Contains(bounds, x, y)) {
          if (this.carryOrigin !== b.index) {
            this.dropOnto(b.index);
            return;
          }
        }
      }
      if (import_phaser.default.Geom.Rectangle.Contains(this.metrics.overflowRect, x, y)) {
        if (this.carryOrigin !== "overflow") {
          this.dropOnto("overflow");
          return;
        }
      }
      if (import_phaser.default.Geom.Rectangle.Contains(this.metrics.dockRect, x, y)) {
        if (this.carryOrigin !== "dock") {
          this.dropOnto("dock");
          return;
        }
      }
    }
    pickFrom(source) {
      let available = 0;
      if (source === "dock") available = this.dockBarrels;
      else if (source === "overflow") available = this.overflowBarrels;
      else available = this.boats[source]?.load ?? 0;
      if (available <= 0) return false;
      const take = Math.min(available, this.batchSize);
      if (source === "dock") this.dockBarrels -= take;
      else if (source === "overflow") this.overflowBarrels -= take;
      else this.boats[source].load -= take;
      this.carriedCount = take;
      this.carryOrigin = source;
      this.deps.audio.playSfx("winch", { jitter: 0.08 });
      this.layoutDockBarrels();
      this.layoutOverflowBarrels();
      this.refreshAllBoatDecks();
      this.updateZoneLabels();
      this.updateSlingVisuals();
      return true;
    }
    dropOnto(target) {
      if (this.carriedCount <= 0) return;
      const amount = this.carriedCount;
      this.carriedCount = 0;
      if (target === "dock") {
        this.dockBarrels += amount;
        this.craneTargetX = this.metrics.dockRect.centerX;
        this.craneTargetY = this.metrics.dockRect.centerY;
      } else if (target === "overflow") {
        this.overflowBarrels += amount;
        this.craneTargetX = this.metrics.overflowRect.centerX;
        this.craneTargetY = this.metrics.overflowRect.centerY;
      } else {
        const boat = this.boats[target];
        if (boat) {
          boat.load += amount;
          this.craneTargetX = boat.baseX;
          this.craneTargetY = boat.baseY + boat.deckCenterY;
          this.tweens.add({
            targets: boat.container,
            scaleY: 0.92,
            scaleX: 1.06,
            duration: 110,
            yoyo: true,
            ease: "Quad.easeOut"
          });
          if (this.round.mode === "capacity_fill" && boat.load > this.round.boatCapacity) {
            this.deps.audio.playSfx("slip");
            this.deps.hud.showToast(`Careful! Boat capacity is ${this.round.boatCapacity} barrels!`, 2e3);
          }
        }
      }
      this.deps.audio.playSfx("thud", { jitter: 0.1 });
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(12);
      }
      this.layoutDockBarrels();
      this.layoutOverflowBarrels();
      this.refreshAllBoatDecks();
      this.updateZoneLabels();
      this.updateSlingVisuals();
    }
    updateSlingVisuals() {
      if (this.carriedCount <= 0) {
        this.slingContainer.setVisible(false);
        return;
      }
      this.slingContainer.setVisible(true);
      const showN = Math.min(this.carriedCount, 5);
      for (let i = 0; i < this.slingBarrels.length; i++) {
        const sp = this.slingBarrels[i];
        if (i < showN) {
          const angle = i / Math.max(1, showN) * Math.PI * 2;
          const rad = showN === 1 ? 0 : 12;
          sp.setVisible(true).setPosition(Math.cos(angle) * rad, Math.sin(angle) * rad * 0.7).setScale(0.14);
        } else {
          sp.setVisible(false);
        }
      }
      this.slingCountText.setText(`\xD7${this.carriedCount}`);
      this.slingCountBg.clear();
      this.slingCountBg.fillStyle(16763432, 1);
      this.slingCountBg.fillRoundedRect(-22, 12, 44, 24, 10);
      this.slingCountBg.lineStyle(2.5, 1323594, 1);
      this.slingCountBg.strokeRoundedRect(-22, 12, 44, 24, 10);
    }
    updateCraneVisuals() {
      const { w, topSafe } = this.metrics;
      const beamY = Math.max(24, topSafe - 8);
      this.craneBeamGfx.clear();
      this.craneBeamGfx.fillStyle(2638681, 0.9);
      this.craneBeamGfx.fillRect(0, beamY - 6, w, 12);
      this.craneBeamGfx.lineStyle(2, 1323594, 1);
      this.craneBeamGfx.strokeRect(0, beamY - 6, w, 12);
      this.craneBeamGfx.lineStyle(3, 16763432, 0.7);
      for (let x = 16; x < w; x += 36) {
        this.craneBeamGfx.lineBetween(x, beamY - 5, x + 10, beamY + 5);
      }
      const clampedX = import_phaser.default.Math.Clamp(this.craneX, 40, w - 40);
      this.craneTrolley.setPosition(clampedX, beamY);
      this.slingRopeGfx.clear();
      const slingY = import_phaser.default.Math.Clamp(this.craneY, beamY + 24, this.metrics.h - 40);
      this.slingRopeGfx.lineStyle(3, 1323594, 0.75);
      this.slingRopeGfx.lineBetween(clampedX, beamY + 14, clampedX, slingY);
      this.slingRopeGfx.lineStyle(1.5, 15255434, 0.95);
      this.slingRopeGfx.lineBetween(clampedX, beamY + 14, clampedX, slingY);
      if (this.carriedCount <= 0) {
        this.slingRopeGfx.fillStyle(16763432, 1);
        this.slingRopeGfx.fillCircle(clampedX, slingY, 7);
        this.slingRopeGfx.lineStyle(2, 1323594, 1);
        this.slingRopeGfx.strokeCircle(clampedX, slingY, 7);
      }
      this.slingContainer.setPosition(clampedX, slingY);
    }
    // --- Slippery Deck Event ---
    maybeTriggerSlipperyDeck(dt) {
      if (!this.round.allowSlipperyDeck || this.slipperyTriggeredThisRound || this.slippery.active || this.animatingOutcome || this.screen !== "playing") {
        return;
      }
      const loadedBoats = this.boats.filter((b) => b.load >= 2);
      if (loadedBoats.length === 0) return;
      this.slipperyDelayTimer -= dt;
      if (this.slipperyDelayTimer > 0) return;
      this.slipperyTriggeredThisRound = true;
      if (Math.random() > 0.45) return;
      const targetBoat = loadedBoats[Math.floor(Math.random() * loadedBoats.length)];
      targetBoat.load -= 1;
      this.refreshBoatDeck(targetBoat);
      targetBoat.slipperyIcon.setVisible(true);
      this.deps.audio.playSfx("slip");
      this.deps.hud.showToast("SLIPPERY DECK! Tap the rolling barrel to catch it (+5 Coins)!", 3e3);
      const startX = targetBoat.baseX;
      const startY = targetBoat.baseY + targetBoat.deckCenterY;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const endX = startX + dir * (targetBoat.deckW * 0.95);
      const endY = startY + 24;
      const barrelSprite = this.add.image(startX, startY, "barrel").setScale(0.18).setDepth(28);
      const ringGraphic = this.add.graphics().setDepth(27);
      const hitZone = this.add.zone(startX, startY, 68, 68).setDepth(29).setInteractive({ useHandCursor: true });
      hitZone.on("pointerdown", () => {
        this.rescueSlipperyBarrel();
      });
      this.slippery = {
        active: true,
        boatIndex: targetBoat.index,
        timer: 0,
        maxTimer: 5.5,
        barrelSprite,
        ringGraphic,
        hitZone,
        startX,
        startY,
        endX,
        endY
      };
    }
    rescueSlipperyBarrel() {
      if (!this.slippery.active) return;
      const boat = this.boats[this.slippery.boatIndex];
      const rx = this.slippery.barrelSprite?.x ?? boat.baseX;
      const ry = this.slippery.barrelSprite?.y ?? boat.baseY;
      this.clearSlipperyEvent();
      if (boat) {
        boat.load += 1;
        this.refreshBoatDeck(boat);
      }
      this.save.coins += 5;
      this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
      this.deps.onSaveChanged(this.save);
      this.deps.audio.playSfx("coin");
      this.spawnFloatingText(rx, ry - 14, "CAUGHT! +5", "#ffdf6b");
    }
    updateSlipperyEvent(dt) {
      if (!this.slippery.active) return;
      this.slippery.timer += dt;
      const t = Math.min(1, this.slippery.timer / this.slippery.maxTimer);
      const x = import_phaser.default.Math.Linear(this.slippery.startX, this.slippery.endX, t);
      const y = import_phaser.default.Math.Linear(this.slippery.startY, this.slippery.endY, t);
      this.slippery.barrelSprite?.setPosition(x, y).setAngle(t * 360);
      this.slippery.hitZone?.setPosition(x, y);
      if (this.slippery.ringGraphic) {
        this.slippery.ringGraphic.clear();
        const pulse = 26 + Math.sin(this.elapsedTime * 10) * 5;
        this.slippery.ringGraphic.lineStyle(4, 16763432, 0.95);
        this.slippery.ringGraphic.strokeCircle(x, y, pulse);
      }
      if (t >= 1) {
        this.spawnSplash(x, y, 12);
        this.deps.audio.playSfx("splash");
        this.clearSlipperyEvent();
        this.dockBarrels += 1;
        this.layoutDockBarrels();
        this.updateZoneLabels();
        this.deps.hud.showToast("Splash! Rolling barrel fished back to Main Dock.", 2200);
      }
    }
    clearSlipperyEvent() {
      if (this.slippery.boatIndex >= 0 && this.boats[this.slippery.boatIndex]) {
        this.boats[this.slippery.boatIndex].slipperyIcon.setVisible(false);
      }
      this.slippery.barrelSprite?.destroy();
      this.slippery.ringGraphic?.destroy();
      this.slippery.hitZone?.destroy();
      this.slippery.active = false;
      this.slippery.boatIndex = -1;
      this.slippery.barrelSprite = null;
      this.slippery.ringGraphic = null;
      this.slippery.hitZone = null;
    }
    // --- Set Sail & Outcomes ---
    triggerSetSail() {
      if (this.screen !== "playing" || this.animatingOutcome) return;
      this.deps.audio.unlockAndStartBgm();
      if (this.carriedCount > 0) {
        this.dropOnto(this.carryOrigin);
      }
      if (this.slippery.active) {
        const boat = this.boats[this.slippery.boatIndex];
        this.clearSlipperyEvent();
        if (boat) {
          boat.load += 1;
          this.refreshBoatDeck(boat);
        }
      }
      const boatLoads = this.boats.map((b) => b.load);
      const result = evaluateDispatch(
        this.round,
        this.dockBarrels,
        this.overflowBarrels,
        boatLoads,
        this.save.pierTier,
        this.save.streak,
        this.save.luckyBoostActive
      );
      this.animatingOutcome = true;
      this.deps.hud.setControlsEnabled(false);
      if (result.success) {
        this.lastOutcome = "success";
        this.save.coins += result.coinsEarned;
        this.save.roundsCompleted += 1;
        this.save.streak += 1;
        this.save.luckyBoostActive = false;
        this.deps.onSaveChanged(this.save);
        this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
        this.playSuccessCelebration(result);
      } else {
        this.lastOutcome = "capsize";
        this.save.streak = 0;
        this.deps.onSaveChanged(this.save);
        this.playCapsizeSequence(result);
      }
    }
    playSuccessCelebration(result) {
      this.deps.audio.playSfx("horn");
      this.time.delayedCall(200, () => this.deps.audio.playSfx("fanfare"));
      this.boats.forEach((b, i) => {
        if (b.load > 0 || this.round.mode === "equal_groups") {
          this.tweens.add({
            targets: [b.container, b.wake],
            y: b.baseY - this.metrics.h * 0.55,
            duration: 1200,
            delay: i * 90,
            ease: "Sine.easeIn"
          });
        }
      });
      this.spawnDolphinLeaps();
      this.spawnConfettiBurst();
      this.spawnCoinCascade(Math.min(14, Math.max(6, Math.floor(result.coinsEarned / 3))));
      this.time.delayedCall(1250, () => {
        this.deps.hud.showFeedback(result);
      });
    }
    playCapsizeSequence(result) {
      this.deps.audio.playSfx("splash");
      const capsizeSet = new Set(result.capsizeIndices);
      this.boats.forEach((b, i) => {
        if (!capsizeSet.has(i)) return;
        this.spawnSplash(b.baseX, b.baseY, 18);
        this.tweens.add({
          targets: b.container,
          angle: i % 2 === 0 ? 78 : -78,
          scaleX: 0.76,
          alpha: 0.82,
          duration: 480,
          ease: "Back.easeIn"
        });
      });
      this.time.delayedCall(900, () => {
        this.deps.hud.showFeedback(result);
      });
    }
    handleFeedbackContinue(wasSuccess) {
      this.deps.audio.playSfx("click");
      if (wasSuccess) {
        this.loadRound(this.round.roundNumber + 1);
      } else {
        this.animatingOutcome = false;
        this.deps.hud.setControlsEnabled(true);
        for (const b of this.boats) {
          this.tweens.killTweensOf(b.container);
          b.container.setAngle(0).setScale(1).setAlpha(1).setPosition(b.baseX, b.baseY);
          b.wake.setPosition(b.baseX, b.baseY + 6);
        }
      }
    }
    // --- Celebration VFX ---
    spawnSplash(x, y, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.35;
        const dist = 26 + Math.random() * 48;
        const drop = this.add.circle(x, y, 4 + Math.random() * 6, 15268863, 0.92).setDepth(30);
        this.tweens.add({
          targets: drop,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          alpha: 0,
          scale: 0.3,
          duration: 520 + Math.random() * 220,
          ease: "Quad.easeOut",
          onComplete: () => drop.destroy()
        });
      }
    }
    spawnDolphinLeaps() {
      const { basinRect } = this.metrics;
      for (let i = 0; i < 3; i++) {
        const startX = basinRect.x + 60 + i * (basinRect.width * 0.28);
        const startY = basinRect.bottom - 30;
        const d = this.add.image(startX, startY, "dolphin").setScale(0.28).setDepth(27).setAngle(-25).setAlpha(0);
        this.tweens.add({
          targets: d,
          x: startX + 75,
          y: startY - 125,
          angle: 35,
          alpha: 1,
          scale: 0.36,
          duration: 520,
          delay: i * 180,
          ease: "Sine.easeOut",
          yoyo: true,
          onStart: () => this.spawnSplash(startX, startY, 8),
          onComplete: () => {
            this.spawnSplash(startX + 75, startY, 8);
            d.destroy();
          }
        });
      }
    }
    spawnConfettiBurst() {
      const { basinRect } = this.metrics;
      const colors = [16763432, 15684432, 3066993, 4367861, 16744619, 16775399];
      for (let i = 0; i < 34; i++) {
        const cx = basinRect.centerX + (Math.random() - 0.5) * basinRect.width * 0.6;
        const cy = basinRect.centerY + (Math.random() - 0.5) * 80;
        const rect = this.add.rectangle(cx, cy, 9, 5, colors[i % colors.length], 1).setDepth(42).setAngle(Math.random() * 360);
        this.tweens.add({
          targets: rect,
          x: cx + (Math.random() - 0.5) * 220,
          y: cy - 90 + Math.random() * 210,
          angle: rect.angle + 240 + Math.random() * 240,
          alpha: 0,
          duration: 950 + Math.random() * 450,
          ease: "Cubic.easeOut",
          onComplete: () => rect.destroy()
        });
      }
    }
    spawnCoinCascade(count) {
      const { basinRect, w } = this.metrics;
      const targetX = w - 165;
      const targetY = 34;
      for (let i = 0; i < count; i++) {
        const sx = basinRect.centerX + (Math.random() - 0.5) * 220;
        const sy = basinRect.centerY + (Math.random() - 0.5) * 120;
        const coin = this.add.image(sx, sy, "gold_coin").setScale(0.14).setDepth(44);
        this.tweens.add({
          targets: coin,
          x: targetX,
          y: targetY,
          scale: 0.1,
          duration: 620 + i * 45,
          delay: i * 55,
          ease: "Back.easeIn",
          onStart: () => {
            if (i % 2 === 0) this.deps.audio.playSfx("coin", { rate: 0.95 + i * 0.03 });
          },
          onComplete: () => coin.destroy()
        });
      }
    }
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color,
        stroke: "#14324a",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(45);
      this.tweens.add({
        targets: t,
        y: y - 54,
        alpha: 0,
        duration: 950,
        ease: "Quad.easeOut",
        onComplete: () => t.destroy()
      });
    }
    // --- Shop Actions ---
    buyOrEquipPaint(id) {
      const def = PAINT_JOBS.find((p) => p.id === id);
      if (!def) return;
      if (!this.save.unlockedPaints.includes(id)) {
        if (this.save.coins < def.cost) return;
        this.save.coins -= def.cost;
        this.save.unlockedPaints.push(id);
        this.deps.audio.playSfx("coin");
      } else {
        this.deps.audio.playSfx("click");
      }
      this.save.equippedPaint = id;
      this.deps.onSaveChanged(this.save);
      this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
      this.deps.hud.renderShop(this.save);
      this.layoutBoats();
      this.deps.hud.showToast(`Painted fleet: ${def.name}!`, 2e3);
    }
    buyPierTier(tier) {
      const def = PIER_TIERS.find((p) => p.tier === tier);
      if (!def || this.save.pierTier >= tier || this.save.coins < def.cost) return;
      this.save.coins -= def.cost;
      this.save.pierTier = tier;
      this.deps.onSaveChanged(this.save);
      this.deps.audio.playSfx("fanfare");
      this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
      this.deps.hud.renderShop(this.save);
      this.deps.hud.showToast(`Unlocked ${def.name}! Next shipments can use up to ${def.maxBoats} boats!`, 3e3);
    }
    feedSeabirds() {
      if (this.save.luckyBoostActive || this.save.coins < SEABIRD_TREAT_COST) return;
      this.save.coins -= SEABIRD_TREAT_COST;
      this.save.seabirdsFed += 1;
      this.save.luckyBoostActive = true;
      this.deps.onSaveChanged(this.save);
      this.deps.audio.playSfx("seagull");
      this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
      this.deps.hud.renderShop(this.save);
      this.deps.hud.closeShop();
      this.deps.hud.showToast("Happy Seagulls! +15 Bonus Coins on your next dispatch!", 2800);
      for (let i = 0; i < 5; i++) {
        const g = this.add.image(-40 - i * 48, 80 + Math.random() * (this.metrics.h - 160), "seagull").setScale(0.22 + Math.random() * 0.08).setDepth(39);
        this.gulls.push({
          sprite: g,
          vx: 145 + Math.random() * 55,
          vy: (Math.random() - 0.5) * 35,
          bobPhase: i * 1.4,
          temporary: true
        });
      }
    }
    // --- Public Controls & State ---
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.deps.audio.unlockAndStartBgm();
      this.deps.audio.playSfx("horn");
      this.deps.hud.hideTitle();
    }
    setBatchSize(size) {
      this.batchSize = size;
      this.deps.audio.playSfx("click");
    }
    getSaveSnapshot() {
      return {
        ...this.save,
        unlockedPaints: [...this.save.unlockedPaints]
      };
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.save.roundsCompleted * 100 + this.save.coins,
        lives: 3,
        coins: this.save.coins,
        round: this.round?.roundNumber ?? 1,
        mode: this.round?.mode ?? "equal_groups",
        totalBarrels: this.round?.totalBarrels ?? 0,
        boatCount: this.round?.boatCount ?? 0,
        boatCapacity: this.round?.boatCapacity ?? 0,
        dockBarrels: this.dockBarrels,
        overflowBarrels: this.overflowBarrels,
        boatLoads: this.boats.map((b) => b.load),
        carriedCount: this.carriedCount,
        batchSize: this.batchSize,
        pierTier: this.save.pierTier,
        equippedPaint: this.save.equippedPaint,
        slipperyActive: this.slippery.active,
        lastOutcome: this.lastOutcome,
        player: { x: Math.round(this.craneX), y: Math.round(this.craneY) }
      };
    }
    // --- Simulation Update ---
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.waterTile.tilePositionX += dt * 14;
      this.waterTile.tilePositionY += dt * 7;
      const lerp = Math.min(1, dt * 14);
      this.craneX = import_phaser.default.Math.Linear(this.craneX, this.craneTargetX, lerp);
      this.craneY = import_phaser.default.Math.Linear(this.craneY, this.craneTargetY, lerp);
      this.updateCraneVisuals();
      if (!this.animatingOutcome) {
        const avgLoad = this.boats.length > 0 ? this.boats.reduce((acc, b) => acc + b.load, 0) / this.boats.length : 0;
        for (const b of this.boats) {
          const bobY = Math.sin(this.elapsedTime * 2.2 + b.bobPhase) * 3.5;
          const waveAngle = Math.sin(this.elapsedTime * 1.7 + b.bobPhase) * 1.4;
          let imbalanceLean = 0;
          if (this.round.mode === "equal_groups" && avgLoad > 0) {
            const diff = b.load - avgLoad;
            imbalanceLean = import_phaser.default.Math.Clamp(diff * 2.6, -7, 7);
          } else if (this.round.mode === "capacity_fill" && b.load > this.round.boatCapacity) {
            imbalanceLean = Math.sin(this.elapsedTime * 9) * 5;
          }
          b.container.setPosition(b.baseX, b.baseY + bobY);
          b.container.setAngle(waveAngle + imbalanceLean);
          b.wake.setPosition(b.baseX, b.baseY + bobY + 6);
          b.wake.setAlpha(0.22 + Math.sin(this.elapsedTime * 2.2 + b.bobPhase) * 0.08);
        }
      }
      this.palmSprites.forEach((p, i) => {
        p.setAngle(Math.sin(this.elapsedTime * 1.4 + i * 1.8) * 5.5);
      });
      this.buoySprites.forEach((b) => {
        b.sprite.setPosition(
          b.baseX + Math.sin(this.elapsedTime * 1.3 + b.phase) * 2.5,
          b.baseY + Math.cos(this.elapsedTime * 2 + b.phase) * 3.5
        );
        b.sprite.setAngle(Math.sin(this.elapsedTime * 1.6 + b.phase) * 8);
      });
      this.crateSprites.forEach((c) => {
        c.sprite.setPosition(
          c.baseX + Math.sin(this.elapsedTime * 0.9 + c.phase) * 1.2,
          c.baseY
        );
      });
      if (this.catSprite) {
        const breath = 1 + Math.sin(this.elapsedTime * 2.1) * 0.04;
        this.catSprite.setScale(this.catSprite.scaleX, this.catSprite.scaleX * breath);
        this.catZzzText.setAlpha(0.55 + Math.sin(this.elapsedTime * 2.1) * 0.4);
        this.catZzzText.y = this.catSprite.y - 18 - Math.sin(this.elapsedTime * 2.1) * 4;
      }
      const w = this.metrics.w;
      for (const c of this.cloudShadows) {
        c.ellipse.x += c.speed * dt;
        if (c.ellipse.x > w + 160) {
          c.ellipse.x = -160;
        }
      }
      for (let i = this.gulls.length - 1; i >= 0; i--) {
        const g = this.gulls[i];
        g.sprite.x += g.vx * dt;
        g.sprite.y += (g.vy + Math.sin(this.elapsedTime * 3.2 + g.bobPhase) * 14) * dt;
        g.sprite.setAngle(import_phaser.default.Math.RadToDeg(Math.atan2(g.vy, g.vx)) + 90);
        if (g.sprite.x > w + 90) {
          if (g.temporary) {
            g.sprite.destroy();
            this.gulls.splice(i, 1);
          } else {
            g.sprite.x = -80;
            g.sprite.y = 70 + Math.random() * (this.metrics.h - 140);
          }
        }
      }
      this.maybeTriggerSlipperyDeck(dt);
      this.updateSlipperyEvent(dt);
    }
  };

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

  // src/systems/audio.ts
  var TRACKS = {
    bgm: "assets/audio/harbor_bgm.mp3",
    winch: "assets/audio/sfx_winch.wav",
    thud: "assets/audio/sfx_thud.wav",
    splash: "assets/audio/sfx_splash.wav",
    coin: "assets/audio/sfx_coin.wav",
    fanfare: "assets/audio/sfx_fanfare.wav",
    seagull: "assets/audio/sfx_seagull.wav",
    horn: "assets/audio/sfx_horn.wav",
    slip: "assets/audio/sfx_slip.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var HarborAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "fair_share_harbor_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      const next = !this.mgr.isMuted();
      this.mgr.setMuted(next);
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "fair_share_harbor_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    coins: 20,
    roundsCompleted: 0,
    streak: 0,
    pierTier: 1,
    unlockedPaints: ["classic"],
    equippedPaint: "classic",
    seabirdsFed: 0,
    luckyBoostActive: false
  };
  var VALID_PAINTS = new Set(PAINT_JOBS.map((p) => p.id));
  async function loadHarborSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, unlockedPaints: [...DEFAULT_SAVE.unlockedPaints] };
    }
    const unlocked = Array.isArray(raw.unlockedPaints) ? raw.unlockedPaints.filter((p) => typeof p === "string" && VALID_PAINTS.has(p)) : ["classic"];
    if (!unlocked.includes("classic")) unlocked.unshift("classic");
    const equipped = typeof raw.equippedPaint === "string" && unlocked.includes(raw.equippedPaint) ? raw.equippedPaint : "classic";
    const maxTier = PIER_TIERS[PIER_TIERS.length - 1].tier;
    const pierTier = Number.isFinite(raw.pierTier) ? Math.max(1, Math.min(maxTier, Math.floor(raw.pierTier))) : 1;
    return {
      schemaVersion: 1,
      coins: Number.isFinite(raw.coins) && raw.coins >= 0 ? Math.floor(raw.coins) : DEFAULT_SAVE.coins,
      roundsCompleted: Number.isFinite(raw.roundsCompleted) && raw.roundsCompleted >= 0 ? Math.floor(raw.roundsCompleted) : 0,
      streak: Number.isFinite(raw.streak) && raw.streak >= 0 ? Math.floor(raw.streak) : 0,
      pierTier,
      unlockedPaints: unlocked,
      equippedPaint: equipped,
      seabirdsFed: Number.isFinite(raw.seabirdsFed) && raw.seabirdsFed >= 0 ? Math.floor(raw.seabirdsFed) : 0,
      luckyBoostActive: Boolean(raw.luckyBoostActive)
    };
  }
  async function saveHarborProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function attachHarborAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // src/ui/hud.ts
  var HarborHud = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    roundBadge = document.getElementById("round-badge");
    missionTitle = document.getElementById("mission-title");
    missionSub = document.getElementById("mission-sub");
    coinCount = document.getElementById("coin-count");
    shopCoinCount = document.getElementById("shop-coin-count");
    luckyPill = document.getElementById("lucky-pill");
    toastBanner = document.getElementById("toast-banner");
    titleOverlay = document.getElementById("title-overlay");
    titleHint = document.getElementById("title-hint");
    btnStart = document.getElementById("btn-start");
    btnShop = document.getElementById("btn-shop");
    btnMute = document.getElementById("btn-mute");
    btnReset = document.getElementById("btn-reset");
    btnSail = document.getElementById("btn-sail");
    feedbackOverlay = document.getElementById("feedback-overlay");
    feedbackBadge = document.getElementById("feedback-badge");
    feedbackTitle = document.getElementById("feedback-title");
    feedbackEquation = document.getElementById("feedback-equation");
    feedbackBody = document.getElementById("feedback-body");
    btnFeedbackPrimary = document.getElementById("btn-feedback-primary");
    shopOverlay = document.getElementById("shop-overlay");
    shopBody = document.getElementById("shop-body");
    btnShopClose = document.getElementById("btn-shop-close");
    batchButtons = Array.from(
      document.querySelectorAll(".btn-batch")
    );
    callbacks;
    lastFeedbackSuccess = false;
    toastTimer = null;
    ready = false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.btnStart.disabled = true;
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (isTouch) {
        this.titleHint.textContent = "Tap or drag barrels from the dock onto tugboats";
      }
      this.bindEvents();
    }
    setReady() {
      this.ready = true;
      this.btnStart.disabled = false;
    }
    bindEvents() {
      const startHandler = (e) => {
        e.stopPropagation();
        if (!this.ready) return;
        this.callbacks.onStart();
      };
      this.btnStart.addEventListener("click", startHandler);
      this.titleOverlay.addEventListener("click", () => {
        if (this.ready) {
          this.callbacks.onStart();
        }
      });
      this.btnSail.addEventListener("click", () => this.callbacks.onSetSail());
      this.btnReset.addEventListener("click", () => this.callbacks.onResetRound());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnShop.addEventListener("click", () => this.callbacks.onOpenShop());
      this.btnShopClose.addEventListener("click", () => this.callbacks.onCloseShop());
      this.shopOverlay.addEventListener("click", (e) => {
        if (e.target === this.shopOverlay) this.callbacks.onCloseShop();
      });
      this.btnFeedbackPrimary.addEventListener("click", () => {
        this.hideFeedback();
        this.callbacks.onFeedbackPrimary(this.lastFeedbackSuccess);
      });
      this.batchButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const size = Number(btn.dataset.batch || "1");
          this.setBatchActive(size);
          this.callbacks.onBatchChange(size);
        });
      });
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
    }
    hideTitle() {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    setBatchActive(size) {
      this.batchButtons.forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.batch) === size);
      });
    }
    updateMission(round) {
      this.roundBadge.textContent = `ROUND ${round.roundNumber}`;
      if (round.mode === "equal_groups") {
        this.missionTitle.textContent = `${round.totalBarrels} Barrels \xF7 ${round.boatCount} Tugboats`;
        this.missionSub.textContent = "Load equal barrels on every boat. Park exact leftovers on Overflow Pier!";
      } else {
        this.missionTitle.textContent = `${round.totalBarrels} Barrels \u2022 Fill Boats of ${round.boatCapacity}`;
        this.missionSub.textContent = `Fill full boats of ${round.boatCapacity}. Leave extras empty & park leftovers on Overflow Pier!`;
      }
    }
    updateCoins(coins, luckyBoostActive) {
      this.coinCount.textContent = String(coins);
      this.shopCoinCount.textContent = String(coins);
      this.luckyPill.classList.toggle("visible", luckyBoostActive);
    }
    setControlsEnabled(enabled) {
      this.btnSail.disabled = !enabled;
      this.btnReset.disabled = !enabled;
    }
    showToast(message, durationMs = 2600) {
      this.toastBanner.textContent = message;
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    showFeedback(evalResult) {
      this.lastFeedbackSuccess = evalResult.success;
      this.feedbackBadge.textContent = evalResult.success ? "FAIR SHARE!" : "SPLASH!";
      this.feedbackBadge.className = `feedback-badge ${evalResult.success ? "success" : "capsize"}`;
      this.feedbackTitle.textContent = evalResult.headline;
      this.feedbackEquation.textContent = evalResult.equationText;
      this.feedbackBody.textContent = evalResult.explanation;
      this.btnFeedbackPrimary.textContent = evalResult.success ? "NEXT SHIPMENT" : "TRY AGAIN";
      this.btnFeedbackPrimary.className = `btn-harbor ${evalResult.success ? "btn-sail" : "btn-gold"}`;
      this.feedbackOverlay.classList.remove("hidden");
    }
    hideFeedback() {
      this.feedbackOverlay.classList.add("hidden");
    }
    isShopOpen() {
      return !this.shopOverlay.classList.contains("hidden");
    }
    openShop(save) {
      this.renderShop(save);
      this.shopOverlay.classList.remove("hidden");
    }
    closeShop() {
      this.shopOverlay.classList.add("hidden");
    }
    renderShop(save) {
      this.shopCoinCount.textContent = String(save.coins);
      this.shopBody.innerHTML = "";
      const paintSec = document.createElement("div");
      paintSec.innerHTML = `<h3 class="shop-section-title">Tugboat Paint Jobs</h3>`;
      const paintGrid = document.createElement("div");
      paintGrid.className = "shop-grid";
      for (const paint of PAINT_JOBS) {
        const owned = save.unlockedPaints.includes(paint.id);
        const equipped = save.equippedPaint === paint.id;
        const canAfford = save.coins >= paint.cost;
        const card = document.createElement("div");
        card.className = "shop-card";
        card.innerHTML = `
        <div>
          <div class="shop-card-top">
            <span class="paint-swatch" style="background:${paint.swatchHex};"></span>
            <span class="shop-card-name">${paint.name}</span>
          </div>
          <div class="shop-card-desc" style="margin-top:5px;">${paint.description}</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        if (equipped) {
          btn.className = "btn-harbor btn-navy";
          btn.textContent = "EQUIPPED";
          btn.disabled = true;
        } else if (owned) {
          btn.className = "btn-harbor btn-sail";
          btn.textContent = "EQUIP";
        } else {
          btn.className = "btn-harbor btn-gold";
          btn.textContent = `BUY \u2022 ${paint.cost}`;
          btn.disabled = !canAfford;
        }
        btn.addEventListener("click", () => this.callbacks.onBuyOrEquipPaint(paint.id));
        card.appendChild(btn);
        paintGrid.appendChild(card);
      }
      paintSec.appendChild(paintGrid);
      this.shopBody.appendChild(paintSec);
      const pierSec = document.createElement("div");
      pierSec.innerHTML = `<h3 class="shop-section-title">Harbor Pier Upgrades</h3>`;
      const pierGrid = document.createElement("div");
      pierGrid.className = "shop-grid";
      for (const pier of PIER_TIERS) {
        const unlocked = save.pierTier >= pier.tier;
        const isNext = save.pierTier + 1 === pier.tier;
        const canAfford = save.coins >= pier.cost;
        const card = document.createElement("div");
        card.className = "shop-card";
        card.innerHTML = `
        <div>
          <div class="shop-card-name">${pier.name}</div>
          <div class="shop-card-desc" style="margin-top:4px;">${pier.description}</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        if (unlocked) {
          btn.className = "btn-harbor btn-navy";
          btn.textContent = save.pierTier === pier.tier ? "ACTIVE PIER" : "UNLOCKED";
          btn.disabled = true;
        } else if (isNext) {
          btn.className = "btn-harbor btn-gold";
          btn.textContent = `UNLOCK \u2022 ${pier.cost}`;
          btn.disabled = !canAfford;
          btn.addEventListener("click", () => this.callbacks.onBuyPier(pier.tier));
        } else {
          btn.className = "btn-harbor btn-navy";
          btn.textContent = `UNLOCK PIER ${pier.tier - 1} FIRST`;
          btn.disabled = true;
        }
        card.appendChild(btn);
        pierGrid.appendChild(card);
      }
      pierSec.appendChild(pierGrid);
      this.shopBody.appendChild(pierSec);
      const birdSec = document.createElement("div");
      birdSec.innerHTML = `<h3 class="shop-section-title">Harbor Seabirds</h3>`;
      const birdCard = document.createElement("div");
      birdCard.className = "shop-card";
      birdCard.style.flexDirection = "row";
      birdCard.style.alignItems = "center";
      birdCard.style.justifyContent = "space-between";
      birdCard.style.flexWrap = "wrap";
      birdCard.innerHTML = `
      <div style="flex:1; min-width:200px;">
        <div class="shop-card-name">Feed Friendly Seagulls (Fed: ${save.seabirdsFed})</div>
        <div class="shop-card-desc">Toss bonus cargo snacks to the harbor gulls! Summons a joyful flock and grants a +${SEABIRD_LUCKY_BONUS} Gold Coin Lucky Tide Boost on your next dispatch.</div>
      </div>
    `;
      const birdBtn = document.createElement("button");
      birdBtn.type = "button";
      birdBtn.style.width = "auto";
      birdBtn.style.minWidth = "150px";
      if (save.luckyBoostActive) {
        birdBtn.className = "btn-harbor btn-navy";
        birdBtn.textContent = "BOOST READY!";
        birdBtn.disabled = true;
      } else {
        birdBtn.className = "btn-harbor btn-sail";
        birdBtn.textContent = `FEED \u2022 ${SEABIRD_TREAT_COST}`;
        birdBtn.disabled = save.coins < SEABIRD_TREAT_COST;
        birdBtn.addEventListener("click", () => this.callbacks.onFeedSeabirds());
      }
      birdCard.appendChild(birdBtn);
      birdSec.appendChild(birdCard);
      this.shopBody.appendChild(birdSec);
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const audio = new HarborAudio();
    void audio.preload();
    const initialSave = await loadHarborSave();
    let scene = null;
    const persist = (nextSave) => {
      void saveHarborProgress(nextSave);
    };
    const hud = new HarborHud({
      onStart: () => scene?.startGame(),
      onSetSail: () => scene?.triggerSetSail(),
      onResetRound: () => scene?.resetCurrentRound(),
      onBatchChange: (size) => scene?.setBatchSize(size),
      onToggleMute: () => audio.toggleMute(),
      onOpenShop: () => {
        if (!scene) return;
        audio.unlockAndStartBgm();
        audio.playSfx("click");
        hud.openShop(scene.getSaveSnapshot());
      },
      onCloseShop: () => {
        audio.playSfx("click");
        hud.closeShop();
      },
      onBuyOrEquipPaint: (id) => scene?.buyOrEquipPaint(id),
      onBuyPier: (tier) => scene?.buyPierTier(tier),
      onFeedSeabirds: () => scene?.feedSeabirds(),
      onFeedbackPrimary: (wasSuccess) => scene?.handleFeedbackContinue(wasSuccess)
    });
    scene = new HarborScene();
    scene.configure({
      audio,
      hud,
      initialSave,
      onSaveChanged: persist
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a9fb0",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [scene],
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      }
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    attachHarborAutoSave(() => scene?.getSaveSnapshot() ?? initialSave);
    const defaultState = () => scene?.getStateSnapshot() ?? {
      screen: "title",
      score: 0,
      lives: 3,
      coins: initialSave.coins,
      round: 1,
      mode: "equal_groups",
      totalBarrels: 12,
      boatCount: 3,
      boatCapacity: 0,
      dockBarrels: 12,
      overflowBarrels: 0,
      boatLoads: [0, 0, 0],
      carriedCount: 0,
      batchSize: 1,
      pierTier: initialSave.pierTier,
      equippedPaint: initialSave.equippedPaint,
      slipperyActive: false,
      lastOutcome: "none",
      player: { x: 300, y: 240 }
    };
    window.game = {
      get state() {
        return defaultState();
      },
      sim(seconds) {
        if (!scene) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("HarborScene");
      },
      resume() {
        game.scene.resume("HarborScene");
      },
      startGame() {
        scene?.startGame();
      },
      setSail() {
        scene?.triggerSetSail();
      },
      resetRound() {
        scene?.resetCurrentRound();
      },
      openShop() {
        if (scene) hud.openShop(scene.getSaveSnapshot());
      },
      closeShop() {
        hud.closeShop();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWFLd3BiQS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvSGFyYm9yU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvaGFyYm9yRGF0YS50cyIsICIuLi9zcmMvbG9naWMvZXZhbHVhdG9yLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS9odWQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgSGFyYm9yU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9IYXJib3JTY2VuZSc7XG5pbXBvcnQgeyBIYXJib3JBdWRpbyB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBhdHRhY2hIYXJib3JBdXRvU2F2ZSwgbG9hZEhhcmJvclNhdmUsIHNhdmVIYXJib3JQcm9ncmVzcyB9IGZyb20gJy4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB7IEhhcmJvckh1ZCB9IGZyb20gJy4vdWkvaHVkJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIFBhaW50Sm9iSWQsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IHVua25vd24gfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwgeyBfcmVuZGVyT3B0aW9ucz86IHsgd3JhcEZyYW1lPzogYm9vbGVhbiB9IH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwge1xuICAgICAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICAgICAgcnVuPzogKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikgPT4gdm9pZDtcbiAgICAgICAgZnJhbWU/OiB7XG4gICAgICAgICAgdTA6IG51bWJlcjtcbiAgICAgICAgICB2MDogbnVtYmVyO1xuICAgICAgICAgIHUxOiBudW1iZXI7XG4gICAgICAgICAgdjE6IG51bWJlcjtcbiAgICAgICAgICBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM/OiBudW1iZXI7IHdyYXBUPzogbnVtYmVyIH0gfTtcbiAgICAgICAgfTtcbiAgICAgICAgdXZNYXRyaXg/OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG5cbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgfHwgIXRleHR1cmVyLnJ1bikgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZj8udTAgPT09IDAgJiZcbiAgICAgIGY/LnYwID09PSAxICYmXG4gICAgICBmPy51MSA9PT0gMSAmJlxuICAgICAgZj8udjEgPT09IDA7XG4gICAgaWYgKHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucykge1xuICAgICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICB9XG4gICAgaWYgKGh3UmVwZWF0ICYmIHRoaXMudXZNYXRyaXgpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBjdXJhdGVkIG9mZmxpbmUgZm9udHMgc28gY2FudmFzIHRleHQgcmVuZGVycyB3aXRoIExpbGl0YU9uZSAmIFZhcmVsYVJvdW5kXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEhhcmJvckF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGluaXRpYWxTYXZlID0gYXdhaXQgbG9hZEhhcmJvclNhdmUoKTtcbiAgbGV0IHNjZW5lOiBIYXJib3JTY2VuZSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0IHBlcnNpc3QgPSAobmV4dFNhdmU6IFNhdmVEYXRhKSA9PiB7XG4gICAgdm9pZCBzYXZlSGFyYm9yUHJvZ3Jlc3MobmV4dFNhdmUpO1xuICB9O1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIYXJib3JIdWQoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHNjZW5lPy5zdGFydEdhbWUoKSxcbiAgICBvblNldFNhaWw6ICgpID0+IHNjZW5lPy50cmlnZ2VyU2V0U2FpbCgpLFxuICAgIG9uUmVzZXRSb3VuZDogKCkgPT4gc2NlbmU/LnJlc2V0Q3VycmVudFJvdW5kKCksXG4gICAgb25CYXRjaENoYW5nZTogKHNpemUpID0+IHNjZW5lPy5zZXRCYXRjaFNpemUoc2l6ZSksXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBhdWRpby50b2dnbGVNdXRlKCksXG4gICAgb25PcGVuU2hvcDogKCkgPT4ge1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBodWQub3BlblNob3Aoc2NlbmUuZ2V0U2F2ZVNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgb25DbG9zZVNob3A6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICBodWQuY2xvc2VTaG9wKCk7XG4gICAgfSxcbiAgICBvbkJ1eU9yRXF1aXBQYWludDogKGlkOiBQYWludEpvYklkKSA9PiBzY2VuZT8uYnV5T3JFcXVpcFBhaW50KGlkKSxcbiAgICBvbkJ1eVBpZXI6ICh0aWVyOiBudW1iZXIpID0+IHNjZW5lPy5idXlQaWVyVGllcih0aWVyKSxcbiAgICBvbkZlZWRTZWFiaXJkczogKCkgPT4gc2NlbmU/LmZlZWRTZWFiaXJkcygpLFxuICAgIG9uRmVlZGJhY2tQcmltYXJ5OiAod2FzU3VjY2VzczogYm9vbGVhbikgPT4gc2NlbmU/LmhhbmRsZUZlZWRiYWNrQ29udGludWUod2FzU3VjY2VzcyksXG4gIH0pO1xuXG4gIHNjZW5lID0gbmV3IEhhcmJvclNjZW5lKCk7XG4gIHNjZW5lLmNvbmZpZ3VyZSh7XG4gICAgYXVkaW8sXG4gICAgaHVkLFxuICAgIGluaXRpYWxTYXZlLFxuICAgIG9uU2F2ZUNoYW5nZWQ6IHBlcnNpc3QsXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFhOWZiMCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIHNlYW1sZXNzIHRhYi1jbG9zZSAmIHBlcmlvZGljIGF1dG8tc2F2ZVxuICBhdHRhY2hIYXJib3JBdXRvU2F2ZSgoKSA9PiBzY2VuZT8uZ2V0U2F2ZVNuYXBzaG90KCkgPz8gaW5pdGlhbFNhdmUpO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGRlZmF1bHRTdGF0ZSA9ICgpOiBHYW1lU3RhdGVTbmFwc2hvdCA9PlxuICAgIHNjZW5lPy5nZXRTdGF0ZVNuYXBzaG90KCkgPz8ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGNvaW5zOiBpbml0aWFsU2F2ZS5jb2lucyxcbiAgICAgIHJvdW5kOiAxLFxuICAgICAgbW9kZTogJ2VxdWFsX2dyb3VwcycsXG4gICAgICB0b3RhbEJhcnJlbHM6IDEyLFxuICAgICAgYm9hdENvdW50OiAzLFxuICAgICAgYm9hdENhcGFjaXR5OiAwLFxuICAgICAgZG9ja0JhcnJlbHM6IDEyLFxuICAgICAgb3ZlcmZsb3dCYXJyZWxzOiAwLFxuICAgICAgYm9hdExvYWRzOiBbMCwgMCwgMF0sXG4gICAgICBjYXJyaWVkQ291bnQ6IDAsXG4gICAgICBiYXRjaFNpemU6IDEsXG4gICAgICBwaWVyVGllcjogaW5pdGlhbFNhdmUucGllclRpZXIsXG4gICAgICBlcXVpcHBlZFBhaW50OiBpbml0aWFsU2F2ZS5lcXVpcHBlZFBhaW50LFxuICAgICAgc2xpcHBlcnlBY3RpdmU6IGZhbHNlLFxuICAgICAgbGFzdE91dGNvbWU6ICdub25lJyxcbiAgICAgIHBsYXllcjogeyB4OiAzMDAsIHk6IDI0MCB9LFxuICAgIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgIHJldHVybiBkZWZhdWx0U3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGlmICghc2NlbmUpIHJldHVybjtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnSGFyYm9yU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdIYXJib3JTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgc2NlbmU/LnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgc2V0U2FpbCgpOiB2b2lkIHtcbiAgICAgIHNjZW5lPy50cmlnZ2VyU2V0U2FpbCgpO1xuICAgIH0sXG4gICAgcmVzZXRSb3VuZCgpOiB2b2lkIHtcbiAgICAgIHNjZW5lPy5yZXNldEN1cnJlbnRSb3VuZCgpO1xuICAgIH0sXG4gICAgb3BlblNob3AoKTogdm9pZCB7XG4gICAgICBpZiAoc2NlbmUpIGh1ZC5vcGVuU2hvcChzY2VuZS5nZXRTYXZlU25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBjbG9zZVNob3AoKTogdm9pZCB7XG4gICAgICBodWQuY2xvc2VTaG9wKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGFpbnRKb2JJZCxcbiAgUm91bmRDb25maWcsXG4gIFJvdW5kRXZhbHVhdGlvbixcbiAgU2F2ZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIGdlbmVyYXRlUm91bmQsXG4gIGdldFBhaW50Sm9iLFxuICBnZXRQaWVyVGllcixcbiAgUEFJTlRfSk9CUyxcbiAgUElFUl9USUVSUyxcbiAgU0VBQklSRF9UUkVBVF9DT1NULFxufSBmcm9tICcuLi9kYXRhL2hhcmJvckRhdGEnO1xuaW1wb3J0IHsgZXZhbHVhdGVEaXNwYXRjaCB9IGZyb20gJy4uL2xvZ2ljL2V2YWx1YXRvcic7XG5pbXBvcnQgdHlwZSB7IEhhcmJvckF1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEhhcmJvckh1ZCB9IGZyb20gJy4uL3VpL2h1ZCc7XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIHRvcFNhZmU6IG51bWJlcjtcbiAgYm90dG9tU2FmZTogbnVtYmVyO1xuICBkb2NrUmVjdDogUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICBvdmVyZmxvd1JlY3Q6IFBoYXNlci5HZW9tLlJlY3RhbmdsZTtcbiAgYmFzaW5SZWN0OiBQaGFzZXIuR2VvbS5SZWN0YW5nbGU7XG59XG5cbmludGVyZmFjZSBCb2F0RW50aXR5IHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICB3YWtlOiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgaHVsbDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwZW5uYW50OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGRlY2tIaWdobGlnaHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFycmVsU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW107XG4gIGJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc2xpcHBlcnlJY29uOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGxvYWQ6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbiAgZGVja0NlbnRlclk6IG51bWJlcjtcbiAgZGVja1c6IG51bWJlcjtcbiAgZGVja0g6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNsaXBwZXJ5RXZlbnRTdGF0ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgYm9hdEluZGV4OiBudW1iZXI7XG4gIHRpbWVyOiBudW1iZXI7XG4gIG1heFRpbWVyOiBudW1iZXI7XG4gIGJhcnJlbFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbDtcbiAgcmluZ0dyYXBoaWM6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyB8IG51bGw7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lIHwgbnVsbDtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICBlbmRYOiBudW1iZXI7XG4gIGVuZFk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFtYmllbnRHdWxsIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIHRlbXBvcmFyeT86IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgSGFyYm9yU2NlbmVEZXBzIHtcbiAgYXVkaW86IEhhcmJvckF1ZGlvO1xuICBodWQ6IEhhcmJvckh1ZDtcbiAgaW5pdGlhbFNhdmU6IFNhdmVEYXRhO1xuICBvblNhdmVDaGFuZ2VkOiAoc2F2ZTogU2F2ZURhdGEpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIYXJib3JTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZGVwcyE6IEhhcmJvclNjZW5lRGVwcztcbiAgcHJpdmF0ZSBzYXZlITogU2F2ZURhdGE7XG5cbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSByb3VuZCE6IFJvdW5kQ29uZmlnO1xuICBwcml2YXRlIGRvY2tCYXJyZWxzID0gMDtcbiAgcHJpdmF0ZSBvdmVyZmxvd0JhcnJlbHMgPSAwO1xuICBwcml2YXRlIGNhcnJpZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgY2FycnlPcmlnaW46ICdkb2NrJyB8ICdvdmVyZmxvdycgfCBudW1iZXIgPSAnZG9jayc7XG4gIHByaXZhdGUgYmF0Y2hTaXplID0gMTtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgYW5pbWF0aW5nT3V0Y29tZSA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RPdXRjb21lOiAnbm9uZScgfCAnc3VjY2VzcycgfCAnY2Fwc2l6ZScgPSAnbm9uZSc7XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuICBwcml2YXRlIHNsaXBwZXJ5VHJpZ2dlcmVkVGhpc1JvdW5kID0gZmFsc2U7XG4gIHByaXZhdGUgc2xpcHBlcnlEZWxheVRpbWVyID0gMDtcblxuICBwcml2YXRlIG1ldHJpY3MhOiBMYXlvdXRNZXRyaWNzO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGRvY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIG92ZXJmbG93QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBkb2NrU2hhZG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRvY2tEZWNvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkb2NrSGl0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG92ZXJmbG93SGl0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIGRvY2tMYWJlbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRvY2tMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvdmVyZmxvd0xhYmVsQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmZsb3dMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGRvY2tCYXJyZWxTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIG92ZXJmbG93QmFycmVsU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBib2F0czogQm9hdEVudGl0eVtdID0gW107XG5cbiAgLy8gQW1iaWVudCBkaW9yYW1hIHByb3BzXG4gIHByaXZhdGUgcGFsbVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYnVveVNwcml0ZXM6IHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IGJhc2VYOiBudW1iZXI7IGJhc2VZOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgY3JhdGVTcHJpdGVzOiB7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyBiYXNlWDogbnVtYmVyOyBiYXNlWTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIGNhdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjYXRaenpUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2xvdWRTaGFkb3dzOiB7IGVsbGlwc2U6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlOyBzcGVlZDogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIGd1bGxzOiBBbWJpZW50R3VsbFtdID0gW107XG5cbiAgLy8gT3ZlcmhlYWQgaGFyYm9yIGNyYW5lXG4gIHByaXZhdGUgY3JhbmVCZWFtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNyYW5lVHJvbGxleSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzbGluZ0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2xpbmdSb3BlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNsaW5nQmFycmVsczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBzbGluZ0NvdW50QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2xpbmdDb3VudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjcmFuZVRhcmdldFggPSAzMDA7XG4gIHByaXZhdGUgY3JhbmVUYXJnZXRZID0gMjQwO1xuICBwcml2YXRlIGNyYW5lWCA9IDMwMDtcbiAgcHJpdmF0ZSBjcmFuZVkgPSAyNDA7XG5cbiAgLy8gU2xpcHBlcnkgZGVjayBtaW5pLWV2ZW50XG4gIHByaXZhdGUgc2xpcHBlcnk6IFNsaXBwZXJ5RXZlbnRTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIGJvYXRJbmRleDogLTEsXG4gICAgdGltZXI6IDAsXG4gICAgbWF4VGltZXI6IDUuNSxcbiAgICBiYXJyZWxTcHJpdGU6IG51bGwsXG4gICAgcmluZ0dyYXBoaWM6IG51bGwsXG4gICAgaGl0Wm9uZTogbnVsbCxcbiAgICBzdGFydFg6IDAsXG4gICAgc3RhcnRZOiAwLFxuICAgIGVuZFg6IDAsXG4gICAgZW5kWTogMCxcbiAgfTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdIYXJib3JTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKGRlcHM6IEhhcmJvclNjZW5lRGVwcyk6IHZvaWQge1xuICAgIHRoaXMuZGVwcyA9IGRlcHM7XG4gICAgdGhpcy5zYXZlID0ge1xuICAgICAgLi4uZGVwcy5pbml0aWFsU2F2ZSxcbiAgICAgIHVubG9ja2VkUGFpbnRzOiBbLi4uZGVwcy5pbml0aWFsU2F2ZS51bmxvY2tlZFBhaW50c10sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL2hhcmJvcl93YXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RvY2tfcGxhbmtzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kb2NrX3BsYW5rcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3R1Z2JvYXQnLCAnYXNzZXRzL3Nwcml0ZXMvdHVnYm9hdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhcnJlbCcsICdhc3NldHMvc3ByaXRlcy9iYXJyZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmFuZV90cm9sbGV5JywgJ2Fzc2V0cy9zcHJpdGVzL2NyYW5lX3Ryb2xsZXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYWxtX3RyZWUnLCAnYXNzZXRzL3Nwcml0ZXMvcGFsbV90cmVlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2VhZ3VsbCcsICdhc3NldHMvc3ByaXRlcy9zZWFndWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9scGhpbicsICdhc3NldHMvc3ByaXRlcy9kb2xwaGluLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnVveScsICdhc3NldHMvc3ByaXRlcy9idW95LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2xlZXBpbmdfY2F0JywgJ2Fzc2V0cy9zcHJpdGVzL3NsZWVwaW5nX2NhdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RvY2tfY3JhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvZG9ja19jcmF0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvbGRfY29pbicsICdhc3NldHMvc3ByaXRlcy9nb2xkX2NvaW4ucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gZmxhZ3MgY2xlYW5seSBvbiBzY2VuZSByZXN0YXJ0XG4gICAgdGhpcy5hbmltYXRpbmdPdXRjb21lID0gZmFsc2U7XG4gICAgdGhpcy5jYXJyaWVkQ291bnQgPSAwO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMubGFzdE91dGNvbWUgPSAnbm9uZSc7XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5kb2NrQmFycmVsU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMub3ZlcmZsb3dCYXJyZWxTcHJpdGVzID0gW107XG4gICAgdGhpcy5ib2F0cyA9IFtdO1xuICAgIHRoaXMucGFsbVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmJ1b3lTcHJpdGVzID0gW107XG4gICAgdGhpcy5jcmF0ZVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmNsb3VkU2hhZG93cyA9IFtdO1xuICAgIHRoaXMuZ3VsbHMgPSBbXTtcbiAgICB0aGlzLnNsaW5nQmFycmVscyA9IFtdO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gMS4gV2F0ZXIgYmFja2dyb3VuZCBUaWxlU3ByaXRlXG4gICAgdGhpcy53YXRlclRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICd3YXRlcicpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLndhdGVyVGlsZS5zZXRUaWxlU2NhbGUoMC4zNSwgMC4zNSk7XG5cbiAgICAvLyAyLiBXb29kZW4gTWFpbiBEb2NrICYgT3ZlcmZsb3cgUGllciBUaWxlU3ByaXRlc1xuICAgIHRoaXMuZG9ja0JnID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCAzMDAsIDMwMCwgJ2RvY2tfcGxhbmtzJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZG9ja0JnLnNldFRpbGVTY2FsZSgwLjI4LCAwLjI4KTtcblxuICAgIHRoaXMub3ZlcmZsb3dCZyA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMzAwLCAxNDAsICdkb2NrX3BsYW5rcycpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLm92ZXJmbG93Qmcuc2V0VGlsZVNjYWxlKDAuMjgsIDAuMjgpO1xuXG4gICAgdGhpcy5kb2NrU2hhZG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmRvY2tEZWNvckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBMYWJlbHMgZm9yIE1haW4gRG9jayBhbmQgT3ZlcmZsb3cgUGllclxuICAgIHRoaXMuZG9ja0xhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmRvY2tMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ01BSU4gRE9DSzogMTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY4ZTcnLFxuICAgICAgICBzdHJva2U6ICcjMTQzMjRhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgdGhpcy5vdmVyZmxvd0xhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLm92ZXJmbG93TGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPVkVSRkxPVyBQSUVSOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkZjZiJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE0MzI0YScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIC8vIEludGVyYWN0aXZlIHpvbmVzIGZvciBkb2NrICYgb3ZlcmZsb3cgcGllclxuICAgIHRoaXMuZG9ja0hpdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDEwMCwgMTAwKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMTQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm92ZXJmbG93SGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTAwLCAxMDApLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgxNCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5kb2NrSGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlWm9uZVBvaW50ZXJEb3duKCdkb2NrJywgcG9pbnRlcik7XG4gICAgfSk7XG4gICAgdGhpcy5vdmVyZmxvd0hpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZVpvbmVQb2ludGVyRG93bignb3ZlcmZsb3cnLCBwb2ludGVyKTtcbiAgICB9KTtcblxuICAgIC8vIDMuIEFtYmllbnQgZGlvcmFtYSBwcm9wcyAoY3JhdGVzLCBzbGVlcGluZyBjYXQsIHBhbG0gdHJlZXMsIGJ1b3lzLCBjbG91ZHMsIHNlYWd1bGxzKVxuICAgIHRoaXMuY3JlYXRlQW1iaWVudFByb3BzKCk7XG5cbiAgICAvLyA0LiBPdmVyaGVhZCBIYXJib3IgQ3JhbmUgJiBTbGluZ1xuICAgIHRoaXMuY3JlYXRlQ3JhbmVSaWcoKTtcblxuICAgIC8vIDUuIEdsb2JhbCBwb2ludGVyIHRyYWNraW5nIGZvciBzbW9vdGggY3JhbmUgJiBkcmFnLWFuZC1kcm9wXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuY3JhbmVUYXJnZXRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5jcmFuZVRhcmdldFkgPSBwb2ludGVyLnk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcgJiYgdGhpcy5jYXJyaWVkQ291bnQgPiAwKSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmhhbmRsZURyb3BBdFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIDYuIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgZGVza3RvcCBhY2Nlc3NpYmlsaXR5XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYW5pbWF0aW5nT3V0Y29tZSB8fCB0aGlzLmRlcHMuaHVkLmlzU2hvcE9wZW4oKSkgcmV0dXJuO1xuICAgICAgaWYgKGV2LmtleSA+PSAnMScgJiYgZXYua2V5IDw9ICc1Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZXYua2V5KSAtIDE7XG4gICAgICAgIGlmIChpZHggPCB0aGlzLmJvYXRzLmxlbmd0aCkge1xuICAgICAgICAgIGlmICh0aGlzLmNhcnJpZWRDb3VudCA9PT0gMCAmJiB0aGlzLmRvY2tCYXJyZWxzID4gMCkge1xuICAgICAgICAgICAgdGhpcy5waWNrRnJvbSgnZG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAodGhpcy5jYXJyaWVkQ291bnQgPiAwKSB7XG4gICAgICAgICAgICB0aGlzLmRyb3BPbnRvKGlkeCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ28nIHx8IGV2LmtleSA9PT0gJ08nKSB7XG4gICAgICAgIGlmICh0aGlzLmNhcnJpZWRDb3VudCA9PT0gMCAmJiB0aGlzLmRvY2tCYXJyZWxzID4gMCkge1xuICAgICAgICAgIHRoaXMucGlja0Zyb20oJ2RvY2snKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5jYXJyaWVkQ291bnQgPiAwKSB7XG4gICAgICAgICAgdGhpcy5kcm9wT250bygnb3ZlcmZsb3cnKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdyJyB8fCBldi5rZXkgPT09ICdSJykge1xuICAgICAgICB0aGlzLnJlc2V0Q3VycmVudFJvdW5kKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnRyaWdnZXJTZXRTYWlsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA3LiBJbml0aWFsIGxheW91dCAmIGZpcnN0IHJvdW5kICh2aXNpYmxlIGxpdmUgYmVoaW5kIHRoZSBUaXRsZSBzY3JlZW4hKVxuICAgIHRoaXMuY29tcHV0ZUxheW91dCh3LCBoKTtcbiAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnNhdmUucm91bmRzQ29tcGxldGVkICsgMSk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gc2h1dGRvd24gdW5zdWJzY3JpYmVcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTm90aWZ5IEhVRCB0aGF0IHNjZW5lIGlzIHJlYWR5XG4gICAgdGhpcy5kZXBzLmh1ZC51cGRhdGVDb2lucyh0aGlzLnNhdmUuY29pbnMsIHRoaXMuc2F2ZS5sdWNreUJvb3N0QWN0aXZlKTtcbiAgICB0aGlzLmRlcHMuaHVkLnNldE11dGVMYWJlbCh0aGlzLmRlcHMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB0aGlzLmRlcHMuaHVkLnNldFJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFtYmllbnRQcm9wcygpOiB2b2lkIHtcbiAgICAvLyBTaGlmdGluZyBkZWNvcmF0aXZlIGRvY2sgY3JhdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RvY2tfY3JhdGUnKS5zZXREZXB0aCg5KTtcbiAgICAgIHRoaXMuY3JhdGVTcHJpdGVzLnB1c2goeyBzcHJpdGU6IHNwLCBiYXNlWDogMCwgYmFzZVk6IDAsIHBoYXNlOiBpICogMS45IH0pO1xuICAgIH1cblxuICAgIC8vIFNsZWVweSBoYXJib3IgdGFiYnkgY2F0IG5hcHBpbmcgbmVhciB0aGUgY3JhbmUgdHJhY2tzXG4gICAgdGhpcy5jYXRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2xlZXBpbmdfY2F0Jykuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuY2F0Wnp6VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnelp6Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOGU3JyxcbiAgICAgICAgc3Ryb2tlOiAnIzE0MzI0YScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcblxuICAgIC8vIFN3YXlpbmcgaXNsYW5kIHBhbG0gdHJlZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgcGFsbSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwYWxtX3RyZWUnKS5zZXREZXB0aCgyNik7XG4gICAgICB0aGlzLnBhbG1TcHJpdGVzLnB1c2gocGFsbSk7XG4gICAgfVxuXG4gICAgLy8gQm9iYmluZyBoYXJib3IgY2hhbm5lbCBidW95c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCBidW95ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2J1b3knKS5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMuYnVveVNwcml0ZXMucHVzaCh7IHNwcml0ZTogYnVveSwgYmFzZVg6IDAsIGJhc2VZOiAwLCBwaGFzZTogaSAqIDIuNCB9KTtcbiAgICB9XG5cbiAgICAvLyBEcmlmdGluZyBzb2Z0IGNsb3VkIHNoYWRvd3MgYWNyb3NzIGhhcmJvciB3YXRlclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBjbG91ZCA9IHRoaXMuYWRkXG4gICAgICAgIC5lbGxpcHNlKDIwMCArIGkgKiAzMjAsIDEyMCArIGkgKiAxNzAsIDIxMCwgODgsIDB4ZmZmZmZmLCAwLjE0KVxuICAgICAgICAuc2V0RGVwdGgoMjQpO1xuICAgICAgdGhpcy5jbG91ZFNoYWRvd3MucHVzaCh7IGVsbGlwc2U6IGNsb3VkLCBzcGVlZDogMTIgKyBpICogNSB9KTtcbiAgICB9XG5cbiAgICAvLyBQYXNzaW5nIGNvYXN0YWwgc2VhZ3VsbHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgxNTAgKyBpICogNDIwLCA5MCArIGkgKiAxODAsICdzZWFndWxsJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjQpXG4gICAgICAgIC5zZXREZXB0aCgzOClcbiAgICAgICAgLnNldEFscGhhKDAuOTIpO1xuICAgICAgdGhpcy5ndWxscy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBnLFxuICAgICAgICB2eDogMzggKyBpICogMTYsXG4gICAgICAgIHZ5OiAoaSAlIDIgPT09IDAgPyAxIDogLTEpICogOSxcbiAgICAgICAgYm9iUGhhc2U6IGkgKiAyLjEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNyYW5lUmlnKCk6IHZvaWQge1xuICAgIHRoaXMuY3JhbmVCZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5jcmFuZVRyb2xsZXkgPSB0aGlzLmFkZC5pbWFnZSgzMDAsIDEwMCwgJ2NyYW5lX3Ryb2xsZXknKS5zZXREZXB0aCgzNCkuc2V0U2NhbGUoMC4yNik7XG5cbiAgICB0aGlzLnNsaW5nQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDMwMCwgMjQwKS5zZXREZXB0aCgzNik7XG4gICAgdGhpcy5zbGluZ1JvcGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMzKTtcbiAgICB0aGlzLnNsaW5nQ291bnRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zbGluZ0NvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAyNCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzE0MzI0YScsXG4gICAgICAgIHN0cm9rZTogJyNmZmY4ZTcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiYXJyZWwnKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuc2xpbmdCYXJyZWxzLnB1c2goYik7XG4gICAgICB0aGlzLnNsaW5nQ29udGFpbmVyLmFkZChiKTtcbiAgICB9XG4gICAgdGhpcy5zbGluZ0NvbnRhaW5lci5hZGQoW3RoaXMuc2xpbmdDb3VudEJnLCB0aGlzLnNsaW5nQ291bnRUZXh0XSk7XG4gICAgdGhpcy5zbGluZ0NvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRvcFNhZmUgPSBoIDwgNDgwID8gNTggOiA4NDtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaCA8IDQ4MCA/IDU2IDogNzQ7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDIyMCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICAgIGNvbnN0IGRvY2tXID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZCh3ICogMC4zMSksIDIxMCwgMzgwKTtcbiAgICBjb25zdCBtYWluRG9ja0ggPSBNYXRoLnJvdW5kKHVzYWJsZUggKiAwLjYyKTtcbiAgICBjb25zdCBnYXBZID0gMTI7XG4gICAgY29uc3Qgb3ZlcmZsb3dIID0gTWF0aC5tYXgoOTIsIHVzYWJsZUggLSBtYWluRG9ja0ggLSBnYXBZKTtcblxuICAgIGNvbnN0IGRvY2tSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgxNCwgdG9wU2FmZSwgZG9ja1csIG1haW5Eb2NrSCk7XG4gICAgY29uc3Qgb3ZlcmZsb3dSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgxNCwgdG9wU2FmZSArIG1haW5Eb2NrSCArIGdhcFksIGRvY2tXLCBvdmVyZmxvd0gpO1xuICAgIGNvbnN0IGJhc2luWCA9IGRvY2tSZWN0LnJpZ2h0ICsgMjI7XG4gICAgY29uc3QgYmFzaW5SZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShcbiAgICAgIGJhc2luWCxcbiAgICAgIHRvcFNhZmUsXG4gICAgICBNYXRoLm1heCgyNjAsIHcgLSBiYXNpblggLSAxOCksXG4gICAgICB1c2FibGVIXG4gICAgKTtcblxuICAgIHRoaXMubWV0cmljcyA9IHsgdywgaCwgdG9wU2FmZSwgYm90dG9tU2FmZSwgZG9ja1JlY3QsIG92ZXJmbG93UmVjdCwgYmFzaW5SZWN0IH07XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCwgZG9ja1JlY3QsIG92ZXJmbG93UmVjdCwgYmFzaW5SZWN0IH0gPSB0aGlzLm1ldHJpY3M7XG5cbiAgICAvLyBSZXNpemUgd2F0ZXIgYmFja2dyb3VuZFxuICAgIHRoaXMud2F0ZXJUaWxlLnNldFNpemUodywgaCk7XG5cbiAgICAvLyBSZXNpemUgd29vZGVuIGRvY2tzXG4gICAgdGhpcy5kb2NrQmcuc2V0UG9zaXRpb24oZG9ja1JlY3QueCwgZG9ja1JlY3QueSkuc2V0U2l6ZShkb2NrUmVjdC53aWR0aCwgZG9ja1JlY3QuaGVpZ2h0KTtcbiAgICB0aGlzLm92ZXJmbG93QmdcbiAgICAgIC5zZXRQb3NpdGlvbihvdmVyZmxvd1JlY3QueCwgb3ZlcmZsb3dSZWN0LnkpXG4gICAgICAuc2V0U2l6ZShvdmVyZmxvd1JlY3Qud2lkdGgsIG92ZXJmbG93UmVjdC5oZWlnaHQpO1xuXG4gICAgLy8gRHJhdyBkb2NrIHRpbWJlciBmcmFtaW5nLCBwaWxpbmdzLCBjcmFuZSByYWlscywgYW5kIE92ZXJmbG93IFBpZXIgZGFzaGVkIHpvbmVcbiAgICB0aGlzLmRvY2tTaGFkb3dHZnguY2xlYXIoKTtcbiAgICB0aGlzLmRvY2tEZWNvckdmeC5jbGVhcigpO1xuXG4gICAgLy8gU29mdCB3YXRlciBkcm9wLXNoYWRvdyBiZW5lYXRoIGRvY2tzXG4gICAgdGhpcy5kb2NrU2hhZG93R2Z4LmZpbGxTdHlsZSgweDBhM2I0YywgMC4zOCk7XG4gICAgdGhpcy5kb2NrU2hhZG93R2Z4LmZpbGxSb3VuZGVkUmVjdChkb2NrUmVjdC54ICsgNiwgZG9ja1JlY3QueSArIDgsIGRvY2tSZWN0LndpZHRoLCBkb2NrUmVjdC5oZWlnaHQsIDEwKTtcbiAgICB0aGlzLmRvY2tTaGFkb3dHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgb3ZlcmZsb3dSZWN0LnggKyA2LFxuICAgICAgb3ZlcmZsb3dSZWN0LnkgKyA4LFxuICAgICAgb3ZlcmZsb3dSZWN0LndpZHRoLFxuICAgICAgb3ZlcmZsb3dSZWN0LmhlaWdodCxcbiAgICAgIDEwXG4gICAgKTtcblxuICAgIC8vIFRpbWJlciBib3JkZXIgb3V0bGluZXNcbiAgICB0aGlzLmRvY2tEZWNvckdmeC5saW5lU3R5bGUoNSwgMHg1YzMzMTIsIDEpO1xuICAgIHRoaXMuZG9ja0RlY29yR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGRvY2tSZWN0LngsIGRvY2tSZWN0LnksIGRvY2tSZWN0LndpZHRoLCBkb2NrUmVjdC5oZWlnaHQsIDgpO1xuICAgIHRoaXMuZG9ja0RlY29yR2Z4LmxpbmVTdHlsZSg1LCAweDVjMzMxMiwgMSk7XG4gICAgdGhpcy5kb2NrRGVjb3JHZnguc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICBvdmVyZmxvd1JlY3QueCxcbiAgICAgIG92ZXJmbG93UmVjdC55LFxuICAgICAgb3ZlcmZsb3dSZWN0LndpZHRoLFxuICAgICAgb3ZlcmZsb3dSZWN0LmhlaWdodCxcbiAgICAgIDhcbiAgICApO1xuXG4gICAgLy8gU3RlZWwgY3JhbmUgcmFpbCB0cmFja3MgYWxvbmcgdG9wICYgcmlnaHQgZWRnZSBvZiBtYWluIGRvY2tcbiAgICB0aGlzLmRvY2tEZWNvckdmeC5saW5lU3R5bGUoMywgMHgzYjRkNWUsIDAuOSk7XG4gICAgdGhpcy5kb2NrRGVjb3JHZngubGluZUJldHdlZW4oZG9ja1JlY3QueCArIDgsIGRvY2tSZWN0LnkgKyAxMCwgZG9ja1JlY3QucmlnaHQgLSA4LCBkb2NrUmVjdC55ICsgMTApO1xuICAgIHRoaXMuZG9ja0RlY29yR2Z4LmxpbmVCZXR3ZWVuKGRvY2tSZWN0LnggKyA4LCBkb2NrUmVjdC55ICsgMTYsIGRvY2tSZWN0LnJpZ2h0IC0gOCwgZG9ja1JlY3QueSArIDE2KTtcblxuICAgIC8vIENvcm5lciBtb29yaW5nIHBpbGluZ3MgKHdvb2RlbiBwb3N0cylcbiAgICBjb25zdCBwaWxpbmdzID0gW1xuICAgICAgW2RvY2tSZWN0LnggKyA2LCBkb2NrUmVjdC55ICsgNl0sXG4gICAgICBbZG9ja1JlY3QucmlnaHQgLSA2LCBkb2NrUmVjdC55ICsgNl0sXG4gICAgICBbZG9ja1JlY3QucmlnaHQgLSA2LCBkb2NrUmVjdC5ib3R0b20gLSA2XSxcbiAgICAgIFtkb2NrUmVjdC54ICsgNiwgZG9ja1JlY3QuYm90dG9tIC0gNl0sXG4gICAgICBbb3ZlcmZsb3dSZWN0LnJpZ2h0IC0gNiwgb3ZlcmZsb3dSZWN0LnkgKyA2XSxcbiAgICAgIFtvdmVyZmxvd1JlY3QucmlnaHQgLSA2LCBvdmVyZmxvd1JlY3QuYm90dG9tIC0gNl0sXG4gICAgICBbb3ZlcmZsb3dSZWN0LnggKyA2LCBvdmVyZmxvd1JlY3QuYm90dG9tIC0gNl0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtweCwgcHldIG9mIHBpbGluZ3MpIHtcbiAgICAgIHRoaXMuZG9ja0RlY29yR2Z4LmZpbGxTdHlsZSgweDZlM2YxOSwgMSk7XG4gICAgICB0aGlzLmRvY2tEZWNvckdmeC5maWxsQ2lyY2xlKHB4LCBweSwgOSk7XG4gICAgICB0aGlzLmRvY2tEZWNvckdmeC5saW5lU3R5bGUoMi41LCAweDE0MzI0YSwgMSk7XG4gICAgICB0aGlzLmRvY2tEZWNvckdmeC5zdHJva2VDaXJjbGUocHgsIHB5LCA5KTtcbiAgICAgIHRoaXMuZG9ja0RlY29yR2Z4LmZpbGxTdHlsZSgweGI5N2M0NiwgMSk7XG4gICAgICB0aGlzLmRvY2tEZWNvckdmeC5maWxsQ2lyY2xlKHB4LCBweSwgNC41KTtcbiAgICB9XG5cbiAgICAvLyBPdmVyZmxvdyBQaWVyIGNoYWxrLWRhc2hlZCBpbm5lciBiYXlcbiAgICB0aGlzLmRvY2tEZWNvckdmeC5maWxsU3R5bGUoMHgxNDMyNGEsIDAuMjIpO1xuICAgIHRoaXMuZG9ja0RlY29yR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIG92ZXJmbG93UmVjdC54ICsgMTIsXG4gICAgICBvdmVyZmxvd1JlY3QueSArIDMwLFxuICAgICAgb3ZlcmZsb3dSZWN0LndpZHRoIC0gMjQsXG4gICAgICBvdmVyZmxvd1JlY3QuaGVpZ2h0IC0gNDAsXG4gICAgICAxMFxuICAgICk7XG4gICAgdGhpcy5kb2NrRGVjb3JHZngubGluZVN0eWxlKDIuNSwgMHhmZmRmNmIsIDAuODUpO1xuICAgIHRoaXMuZG9ja0RlY29yR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgb3ZlcmZsb3dSZWN0LnggKyAxMixcbiAgICAgIG92ZXJmbG93UmVjdC55ICsgMzAsXG4gICAgICBvdmVyZmxvd1JlY3Qud2lkdGggLSAyNCxcbiAgICAgIG92ZXJmbG93UmVjdC5oZWlnaHQgLSA0MCxcbiAgICAgIDEwXG4gICAgKTtcblxuICAgIC8vIEhpdCB6b25lc1xuICAgIHRoaXMuZG9ja0hpdFpvbmUuc2V0UG9zaXRpb24oZG9ja1JlY3QueCwgZG9ja1JlY3QueSkuc2V0U2l6ZShkb2NrUmVjdC53aWR0aCwgZG9ja1JlY3QuaGVpZ2h0KTtcbiAgICB0aGlzLm92ZXJmbG93SGl0Wm9uZVxuICAgICAgLnNldFBvc2l0aW9uKG92ZXJmbG93UmVjdC54LCBvdmVyZmxvd1JlY3QueSlcbiAgICAgIC5zZXRTaXplKG92ZXJmbG93UmVjdC53aWR0aCwgb3ZlcmZsb3dSZWN0LmhlaWdodCk7XG5cbiAgICAvLyBEb2NrICYgT3ZlcmZsb3cgaGVhZGVyIHBpbGxzXG4gICAgdGhpcy51cGRhdGVab25lTGFiZWxzKCk7XG5cbiAgICAvLyBBbWJpZW50IHByb3AgcGxhY2VtZW50c1xuICAgIGNvbnN0IHByb3BTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHcgLyAxMjgwLCAwLjY4LCAxLjApO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBkb2NrIGNyYXRlcyBuZWFyIGJvdHRvbS1sZWZ0IG9mIG1haW4gZG9ja1xuICAgIGlmICh0aGlzLmNyYXRlU3ByaXRlcy5sZW5ndGggPj0gMikge1xuICAgICAgdGhpcy5jcmF0ZVNwcml0ZXNbMF0uYmFzZVggPSBkb2NrUmVjdC54ICsgMjg7XG4gICAgICB0aGlzLmNyYXRlU3ByaXRlc1swXS5iYXNlWSA9IGRvY2tSZWN0LmJvdHRvbSAtIDI2O1xuICAgICAgdGhpcy5jcmF0ZVNwcml0ZXNbMF0uc3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3JhdGVTcHJpdGVzWzBdLmJhc2VYLCB0aGlzLmNyYXRlU3ByaXRlc1swXS5iYXNlWSkuc2V0U2NhbGUoMC4xNSAqIHByb3BTY2FsZSk7XG5cbiAgICAgIHRoaXMuY3JhdGVTcHJpdGVzWzFdLmJhc2VYID0gZG9ja1JlY3QueCArIDYyO1xuICAgICAgdGhpcy5jcmF0ZVNwcml0ZXNbMV0uYmFzZVkgPSBkb2NrUmVjdC5ib3R0b20gLSAyNDtcbiAgICAgIHRoaXMuY3JhdGVTcHJpdGVzWzFdLnNwcml0ZVxuICAgICAgICAuc2V0UG9zaXRpb24odGhpcy5jcmF0ZVNwcml0ZXNbMV0uYmFzZVgsIHRoaXMuY3JhdGVTcHJpdGVzWzFdLmJhc2VZKVxuICAgICAgICAuc2V0U2NhbGUoMC4xMyAqIHByb3BTY2FsZSlcbiAgICAgICAgLnNldEFuZ2xlKDEyKTtcbiAgICB9XG5cbiAgICAvLyBTbGVlcHkgaGFyYm9yIGNhdCBuZWFyIHRvcC1yaWdodCBjb3JuZXIgb2YgbWFpbiBkb2NrIGJ5IHRoZSBjcmFuZSB0cmFja3NcbiAgICB0aGlzLmNhdFNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKGRvY2tSZWN0LnJpZ2h0IC0gMjgsIGRvY2tSZWN0LnkgKyAzMilcbiAgICAgIC5zZXRTY2FsZSgwLjE1ICogcHJvcFNjYWxlKTtcbiAgICB0aGlzLmNhdFp6elRleHQuc2V0UG9zaXRpb24oZG9ja1JlY3QucmlnaHQgLSAxNCwgZG9ja1JlY3QueSArIDE0KTtcblxuICAgIC8vIFBhbG0gdHJlZXMgYWxvbmcgZmFyLWxlZnQgZWRnZSAmIGJvdHRvbS1sZWZ0IGNvcm5lclxuICAgIGNvbnN0IHBhbG1Qb3NpdGlvbnMgPSBbXG4gICAgICB7IHg6IDE4LCB5OiBkb2NrUmVjdC55ICsgMjAsIHM6IDAuMzQgKiBwcm9wU2NhbGUgfSxcbiAgICAgIHsgeDogMTYsIHk6IG92ZXJmbG93UmVjdC5ib3R0b20gLSAxMiwgczogMC4zMSAqIHByb3BTY2FsZSB9LFxuICAgICAgeyB4OiB3IC0gMjQsIHk6IGggLSAyNCwgczogMC4zNiAqIHByb3BTY2FsZSB9LFxuICAgIF07XG4gICAgdGhpcy5wYWxtU3ByaXRlcy5mb3JFYWNoKChwLCBpKSA9PiB7XG4gICAgICBjb25zdCBwb3MgPSBwYWxtUG9zaXRpb25zW2ldO1xuICAgICAgcC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldFNjYWxlKHBvcy5zKTtcbiAgICB9KTtcblxuICAgIC8vIENoYW5uZWwgYnVveXMgZmxvYXRpbmcgaW4gdXBwZXItcmlnaHQgYW5kIGxvd2VyLXJpZ2h0IGhhcmJvciB3YXRlclxuICAgIGNvbnN0IGJ1b3lQb3NpdGlvbnMgPSBbXG4gICAgICB7IHg6IGJhc2luUmVjdC5yaWdodCAtIDIyLCB5OiBiYXNpblJlY3QueSArIDI2IH0sXG4gICAgICB7IHg6IGJhc2luUmVjdC5yaWdodCAtIDI4LCB5OiBiYXNpblJlY3QuYm90dG9tIC0gMjQgfSxcbiAgICBdO1xuICAgIHRoaXMuYnVveVNwcml0ZXMuZm9yRWFjaCgoYiwgaSkgPT4ge1xuICAgICAgYi5iYXNlWCA9IGJ1b3lQb3NpdGlvbnNbaV0ueDtcbiAgICAgIGIuYmFzZVkgPSBidW95UG9zaXRpb25zW2ldLnk7XG4gICAgICBiLnNwcml0ZS5zZXRQb3NpdGlvbihiLmJhc2VYLCBiLmJhc2VZKS5zZXRTY2FsZSgwLjE2ICogcHJvcFNjYWxlKTtcbiAgICB9KTtcblxuICAgIC8vIExheW91dCB0dWdib2F0cyAmIGJhcnJlbHNcbiAgICB0aGlzLmxheW91dEJvYXRzKCk7XG4gICAgdGhpcy5sYXlvdXREb2NrQmFycmVscygpO1xuICAgIHRoaXMubGF5b3V0T3ZlcmZsb3dCYXJyZWxzKCk7XG4gICAgdGhpcy51cGRhdGVDcmFuZVZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlWm9uZUxhYmVscygpOiB2b2lkIHtcbiAgICBjb25zdCB7IGRvY2tSZWN0LCBvdmVyZmxvd1JlY3QgfSA9IHRoaXMubWV0cmljcztcblxuICAgIHRoaXMuZG9ja0xhYmVsVGV4dC5zZXRUZXh0KGBNQUlOIERPQ0s6ICR7dGhpcy5kb2NrQmFycmVsc31gKTtcbiAgICB0aGlzLmRvY2tMYWJlbFRleHQuc2V0UG9zaXRpb24oZG9ja1JlY3QuY2VudGVyWCwgZG9ja1JlY3QueSArIDIyKTtcbiAgICB0aGlzLmRvY2tMYWJlbEJnLmNsZWFyKCk7XG4gICAgdGhpcy5kb2NrTGFiZWxCZy5maWxsU3R5bGUoMHgxNDMyNGEsIDAuODgpO1xuICAgIHRoaXMuZG9ja0xhYmVsQmcuZmlsbFJvdW5kZWRSZWN0KGRvY2tSZWN0LmNlbnRlclggLSA4MiwgZG9ja1JlY3QueSArIDksIDE2NCwgMjYsIDEwKTtcblxuICAgIGNvbnN0IG92VGV4dCA9XG4gICAgICB0aGlzLm92ZXJmbG93QmFycmVscyA+IDBcbiAgICAgICAgPyBgT1ZFUkZMT1cgUElFUjogJHt0aGlzLm92ZXJmbG93QmFycmVsc31gXG4gICAgICAgIDogJ09WRVJGTE9XIFBJRVIgKFIpJztcbiAgICB0aGlzLm92ZXJmbG93TGFiZWxUZXh0LnNldFRleHQob3ZUZXh0KTtcbiAgICB0aGlzLm92ZXJmbG93TGFiZWxUZXh0LnNldFBvc2l0aW9uKG92ZXJmbG93UmVjdC5jZW50ZXJYLCBvdmVyZmxvd1JlY3QueSArIDE2KTtcbiAgICB0aGlzLm92ZXJmbG93TGFiZWxCZy5jbGVhcigpO1xuICAgIHRoaXMub3ZlcmZsb3dMYWJlbEJnLmZpbGxTdHlsZSgweDE0MzI0YSwgMC44OCk7XG4gICAgdGhpcy5vdmVyZmxvd0xhYmVsQmcuZmlsbFJvdW5kZWRSZWN0KG92ZXJmbG93UmVjdC5jZW50ZXJYIC0gOTYsIG92ZXJmbG93UmVjdC55ICsgNCwgMTkyLCAyNCwgMTApO1xuICB9XG5cbiAgcHVibGljIGxvYWRSb3VuZChyb3VuZE51bWJlcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclNsaXBwZXJ5RXZlbnQoKTtcbiAgICB0aGlzLmFuaW1hdGluZ091dGNvbWUgPSBmYWxzZTtcbiAgICB0aGlzLmNhcnJpZWRDb3VudCA9IDA7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0T3V0Y29tZSA9ICdub25lJztcbiAgICB0aGlzLnNsaXBwZXJ5VHJpZ2dlcmVkVGhpc1JvdW5kID0gZmFsc2U7XG4gICAgdGhpcy5zbGlwcGVyeURlbGF5VGltZXIgPSAzLjI7XG5cbiAgICB0aGlzLnJvdW5kID0gZ2VuZXJhdGVSb3VuZChyb3VuZE51bWJlciwgdGhpcy5zYXZlLnBpZXJUaWVyKTtcbiAgICB0aGlzLmRvY2tCYXJyZWxzID0gdGhpcy5yb3VuZC50b3RhbEJhcnJlbHM7XG4gICAgdGhpcy5vdmVyZmxvd0JhcnJlbHMgPSAwO1xuXG4gICAgdGhpcy5yZWJ1aWxkQm9hdHModGhpcy5yb3VuZC5ib2F0Q291bnQpO1xuICAgIHRoaXMubGF5b3V0Qm9hdHMoKTtcbiAgICB0aGlzLmxheW91dERvY2tCYXJyZWxzKCk7XG4gICAgdGhpcy5sYXlvdXRPdmVyZmxvd0JhcnJlbHMoKTtcbiAgICB0aGlzLnVwZGF0ZVpvbmVMYWJlbHMoKTtcbiAgICB0aGlzLnVwZGF0ZVNsaW5nVmlzdWFscygpO1xuXG4gICAgdGhpcy5kZXBzLmh1ZC51cGRhdGVNaXNzaW9uKHRoaXMucm91bmQpO1xuICAgIHRoaXMuZGVwcy5odWQuc2V0Q29udHJvbHNFbmFibGVkKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0Q3VycmVudFJvdW5kKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFuaW1hdGluZ091dGNvbWUpIHJldHVybjtcbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLmNsZWFyU2xpcHBlcnlFdmVudCgpO1xuICAgIHRoaXMuY2FycmllZENvdW50ID0gMDtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRvY2tCYXJyZWxzID0gdGhpcy5yb3VuZC50b3RhbEJhcnJlbHM7XG4gICAgdGhpcy5vdmVyZmxvd0JhcnJlbHMgPSAwO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvYXRzKSB7XG4gICAgICBiLmxvYWQgPSAwO1xuICAgICAgYi5jb250YWluZXIuc2V0QW5nbGUoMCkuc2V0U2NhbGUoMSkuc2V0QWxwaGEoMSk7XG4gICAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihiLmJhc2VYLCBiLmJhc2VZKTtcbiAgICB9XG4gICAgdGhpcy5sYXlvdXREb2NrQmFycmVscygpO1xuICAgIHRoaXMubGF5b3V0T3ZlcmZsb3dCYXJyZWxzKCk7XG4gICAgdGhpcy5yZWZyZXNoQWxsQm9hdERlY2tzKCk7XG4gICAgdGhpcy51cGRhdGVab25lTGFiZWxzKCk7XG4gICAgdGhpcy51cGRhdGVTbGluZ1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEJvYXRzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2F0cykge1xuICAgICAgYi5oaXRab25lLmRlc3Ryb3koKTtcbiAgICAgIGIud2FrZS5kZXN0cm95KCk7XG4gICAgICBiLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLmJvYXRzID0gW107XG5cbiAgICBjb25zdCBwYWludCA9IGdldFBhaW50Sm9iKHRoaXMuc2F2ZS5lcXVpcHBlZFBhaW50KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgd2FrZSA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgMCwgMTIwLCAyMTAsIDB4ZmZmZmZmLCAwLjI4KS5zZXREZXB0aCg4KTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNSk7XG5cbiAgICAgIGNvbnN0IGh1bGwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndHVnYm9hdCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0VGludChwYWludC50aW50KTtcbiAgICAgIGNvbnN0IHBlbm5hbnQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZGVja0hpZ2hsaWdodCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcwJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmOGU3JyxcbiAgICAgICAgICBzdHJva2U6ICcjMTQzMjRhJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBzbGlwcGVyeUljb24gPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMTAsICdTTElQUEVSWSEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmRmNmInLFxuICAgICAgICAgIHN0cm9rZTogJyMxNDMyNGEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtodWxsLCBwZW5uYW50LCBkZWNrSGlnaGxpZ2h0LCBiYWRnZUJnLCBiYWRnZVRleHQsIHNsaXBwZXJ5SWNvbl0pO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgMTIwLCAyMjApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgyMClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgY29uc3QgYm9hdElkeCA9IGk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICB0aGlzLmhhbmRsZVpvbmVQb2ludGVyRG93bihib2F0SWR4LCBwb2ludGVyKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmJvYXRzLnB1c2goe1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgYmFzZVg6IDAsXG4gICAgICAgIGJhc2VZOiAwLFxuICAgICAgICBib2JQaGFzZTogaSAqIDEuMzUsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgd2FrZSxcbiAgICAgICAgaHVsbCxcbiAgICAgICAgcGVubmFudCxcbiAgICAgICAgZGVja0hpZ2hsaWdodCxcbiAgICAgICAgYmFycmVsU3ByaXRlczogW10sXG4gICAgICAgIGJhZGdlQmcsXG4gICAgICAgIGJhZGdlVGV4dCxcbiAgICAgICAgc2xpcHBlcnlJY29uLFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBsb2FkOiAwLFxuICAgICAgICBzY2FsZTogMC41NSxcbiAgICAgICAgZGVja0NlbnRlclk6IDQwLFxuICAgICAgICBkZWNrVzogODAsXG4gICAgICAgIGRlY2tIOiA3NixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Qm9hdHMoKTogdm9pZCB7XG4gICAgY29uc3QgeyBiYXNpblJlY3QgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuYm9hdHMubGVuZ3RoO1xuICAgIGlmIChjb3VudCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgLy8gQXJyYW5nZSBib2F0cyBpbiAxIHJvdyBmb3IgdXAgdG8gNCBib2F0cyAob3IgNSBvbiB3aWRlIGRlc2t0b3ApLCBvciAyIG5lYXQgcm93cyBpZiBuYXJyb3dcbiAgICBjb25zdCB1c2VUd29Sb3dzID0gY291bnQgPj0gNCAmJiBiYXNpblJlY3Qud2lkdGggPCA1ODA7XG4gICAgY29uc3QgdG9wQ291bnQgPSB1c2VUd29Sb3dzID8gTWF0aC5jZWlsKGNvdW50IC8gMikgOiBjb3VudDtcbiAgICBjb25zdCBib3RDb3VudCA9IHVzZVR3b1Jvd3MgPyBjb3VudCAtIHRvcENvdW50IDogMDtcblxuICAgIGNvbnN0IG1heENvbHMgPSBNYXRoLm1heCh0b3BDb3VudCwgYm90Q291bnQpO1xuICAgIGNvbnN0IGNlbGxXID0gYmFzaW5SZWN0LndpZHRoIC8gbWF4Q29scztcbiAgICBjb25zdCBjZWxsSCA9IHVzZVR3b1Jvd3MgPyBiYXNpblJlY3QuaGVpZ2h0IC8gMiA6IGJhc2luUmVjdC5oZWlnaHQ7XG5cbiAgICAvLyBUdWdib2F0IHRleHR1cmUgaXMgMjU2eDUxMiAoYm9keSBoZWlnaHQgfjM3Mywgd2lkdGggfjE3MClcbiAgICBjb25zdCBzY2FsZUJ5VyA9IChjZWxsVyAqIDAuODQpIC8gMjEwO1xuICAgIGNvbnN0IHNjYWxlQnlIID0gKGNlbGxIICogMC43OCkgLyA0MTA7XG4gICAgY29uc3QgYm9hdFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oc2NhbGVCeVcsIHNjYWxlQnlIKSwgMC4zNCwgMC43NCk7XG5cbiAgICBjb25zdCBwYWludCA9IGdldFBhaW50Sm9iKHRoaXMuc2F2ZS5lcXVpcHBlZFBhaW50KTtcblxuICAgIHRoaXMuYm9hdHMuZm9yRWFjaCgoYiwgaSkgPT4ge1xuICAgICAgbGV0IHJvdyA9IDA7XG4gICAgICBsZXQgY29sID0gaTtcbiAgICAgIGxldCBjb2xzSW5Sb3cgPSB0b3BDb3VudDtcbiAgICAgIGlmICh1c2VUd29Sb3dzICYmIGkgPj0gdG9wQ291bnQpIHtcbiAgICAgICAgcm93ID0gMTtcbiAgICAgICAgY29sID0gaSAtIHRvcENvdW50O1xuICAgICAgICBjb2xzSW5Sb3cgPSBib3RDb3VudDtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgcm93V2lkdGggPSBjb2xzSW5Sb3cgKiBjZWxsVztcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGJhc2luUmVjdC5jZW50ZXJYIC0gcm93V2lkdGggLyAyICsgY2VsbFcgLyAyO1xuICAgICAgY29uc3QgYnggPSBzdGFydFggKyBjb2wgKiBjZWxsVztcbiAgICAgIGNvbnN0IGJ5ID0gdXNlVHdvUm93c1xuICAgICAgICA/IGJhc2luUmVjdC55ICsgKHJvdyArIDAuNSkgKiBjZWxsSCAtIDRcbiAgICAgICAgOiBiYXNpblJlY3QuY2VudGVyWSAtIDY7XG5cbiAgICAgIGIuYmFzZVggPSBieDtcbiAgICAgIGIuYmFzZVkgPSBieTtcbiAgICAgIGIuc2NhbGUgPSBib2F0U2NhbGU7XG5cbiAgICAgIGIuaHVsbC5zZXRTY2FsZShib2F0U2NhbGUpLnNldFRpbnQocGFpbnQudGludCk7XG4gICAgICBiLndha2Uuc2V0UG9zaXRpb24oYngsIGJ5ICsgNikuc2V0U2l6ZSgxODUgKiBib2F0U2NhbGUsIDM5MCAqIGJvYXRTY2FsZSk7XG4gICAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihieCwgYnkpO1xuXG4gICAgICAvLyBQYWludGVkIGJvdyBwZW5uYW50IGZsYWcgbWF0Y2hpbmcgZXF1aXBwZWQgcGFpbnQgam9iXG4gICAgICBiLnBlbm5hbnQuY2xlYXIoKTtcbiAgICAgIGNvbnN0IGJvd1kgPSAtMTY4ICogYm9hdFNjYWxlO1xuICAgICAgYi5wZW5uYW50LmZpbGxTdHlsZShwYWludC5wZW5uYW50SGV4LCAxKTtcbiAgICAgIGIucGVubmFudC5maWxsVHJpYW5nbGUoMCwgYm93WSwgMjYgKiBib2F0U2NhbGUsIGJvd1kgKyA4ICogYm9hdFNjYWxlLCAwLCBib3dZICsgMTggKiBib2F0U2NhbGUpO1xuICAgICAgYi5wZW5uYW50LmxpbmVTdHlsZSgyLCAweDE0MzI0YSwgMSk7XG4gICAgICBiLnBlbm5hbnQuc3Ryb2tlVHJpYW5nbGUoMCwgYm93WSwgMjYgKiBib2F0U2NhbGUsIGJvd1kgKyA4ICogYm9hdFNjYWxlLCAwLCBib3dZICsgMTggKiBib2F0U2NhbGUpO1xuXG4gICAgICAvLyBDYXJnbyBkZWNrIGdlb21ldHJ5IGRlcml2ZWQgZnJvbSB0dWdib2F0LnBuZyBwYXJ0cy5kZWNrICh4MD01OS4uMTk3LCB5MD0yNjUuLjM4OCBvbiAyNTZ4NTEyKVxuICAgICAgYi5kZWNrQ2VudGVyWSA9ICgzMjYgLSAyNTYpICogYm9hdFNjYWxlO1xuICAgICAgYi5kZWNrVyA9IDEzMiAqIGJvYXRTY2FsZTtcbiAgICAgIGIuZGVja0ggPSAxMjIgKiBib2F0U2NhbGU7XG5cbiAgICAgIGIuZGVja0hpZ2hsaWdodC5jbGVhcigpO1xuICAgICAgYi5kZWNrSGlnaGxpZ2h0LmxpbmVTdHlsZSgyLCAweGZmZjhlNywgMC40NSk7XG4gICAgICBiLmRlY2tIaWdobGlnaHQuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgIC1iLmRlY2tXIC8gMixcbiAgICAgICAgYi5kZWNrQ2VudGVyWSAtIGIuZGVja0ggLyAyLFxuICAgICAgICBiLmRlY2tXLFxuICAgICAgICBiLmRlY2tILFxuICAgICAgICA4XG4gICAgICApO1xuXG4gICAgICAvLyBDb3VudCBiYWRnZSByaWdodCBiZWxvdyB0aGUgc3Rlcm5cbiAgICAgIGNvbnN0IGJhZGdlWSA9IDE5OCAqIGJvYXRTY2FsZTtcbiAgICAgIGIuYmFkZ2VUZXh0LnNldFBvc2l0aW9uKDAsIGJhZGdlWSk7XG4gICAgICBiLnNsaXBwZXJ5SWNvbi5zZXRQb3NpdGlvbigwLCAtMTk1ICogYm9hdFNjYWxlKTtcblxuICAgICAgYi5oaXRab25lXG4gICAgICAgIC5zZXRQb3NpdGlvbihieCwgYnkpXG4gICAgICAgIC5zZXRTaXplKE1hdGgubWF4KDk2LCAxOTUgKiBib2F0U2NhbGUpLCBNYXRoLm1heCgxMjAsIDM5MCAqIGJvYXRTY2FsZSkpO1xuXG4gICAgICB0aGlzLnJlZnJlc2hCb2F0RGVjayhiKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEFsbEJvYXREZWNrcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2F0cykge1xuICAgICAgdGhpcy5yZWZyZXNoQm9hdERlY2soYik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQm9hdERlY2soYjogQm9hdEVudGl0eSk6IHZvaWQge1xuICAgIC8vIERlc3Ryb3kgb2xkIGJhcnJlbCBzcHJpdGVzIG9uIHRoaXMgYm9hdFxuICAgIGZvciAoY29uc3Qgc3Agb2YgYi5iYXJyZWxTcHJpdGVzKSB7XG4gICAgICBzcC5kZXN0cm95KCk7XG4gICAgfVxuICAgIGIuYmFycmVsU3ByaXRlcyA9IFtdO1xuXG4gICAgY29uc3QgY291bnQgPSBiLmxvYWQ7XG4gICAgaWYgKGNvdW50ID4gMCkge1xuICAgICAgY29uc3QgY29scyA9IGNvdW50IDw9IDQgPyAyIDogY291bnQgPD0gOSA/IDMgOiA0O1xuICAgICAgY29uc3Qgcm93cyA9IE1hdGguY2VpbChjb3VudCAvIGNvbHMpO1xuICAgICAgY29uc3QgY2VsbFcgPSBiLmRlY2tXIC8gY29scztcbiAgICAgIGNvbnN0IGNlbGxIID0gYi5kZWNrSCAvIE1hdGgubWF4KHJvd3MsIDIpO1xuICAgICAgY29uc3QgYmFycmVsRGlhID0gTWF0aC5taW4oY2VsbFcgKiAwLjkyLCBjZWxsSCAqIDAuOTIsIDQ2ICogYi5zY2FsZSArIDEwKTtcbiAgICAgIGNvbnN0IGJhcnJlbFNjYWxlID0gYmFycmVsRGlhIC8gMjU2O1xuXG4gICAgICBjb25zdCBncmlkSCA9IHJvd3MgKiBjZWxsSDtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IGIuZGVja0NlbnRlclkgLSBncmlkSCAvIDIgKyBjZWxsSCAvIDI7XG5cbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgY291bnQ7IGsrKykge1xuICAgICAgICBjb25zdCByID0gTWF0aC5mbG9vcihrIC8gY29scyk7XG4gICAgICAgIGNvbnN0IGMgPSBrICUgY29scztcbiAgICAgICAgY29uc3Qgcm93SXRlbXMgPSByID09PSByb3dzIC0gMSA/IGNvdW50IC0gciAqIGNvbHMgOiBjb2xzO1xuICAgICAgICBjb25zdCByb3dTdGFydFggPSAtKChyb3dJdGVtcyAtIDEpICogY2VsbFcpIC8gMjtcbiAgICAgICAgY29uc3QgYnggPSByb3dTdGFydFggKyBjICogY2VsbFc7XG4gICAgICAgIGNvbnN0IGJ5ID0gc3RhcnRZICsgciAqIGNlbGxIO1xuXG4gICAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoYngsIGJ5LCAnYmFycmVsJykuc2V0U2NhbGUoYmFycmVsU2NhbGUpO1xuICAgICAgICBiLmNvbnRhaW5lci5hZGQoc3ApO1xuICAgICAgICBiLmJhcnJlbFNwcml0ZXMucHVzaChzcCk7XG4gICAgICB9XG4gICAgICAvLyBLZWVwIGJhZGdlICYgc2xpcHBlcnkgdGV4dCBhYm92ZSBiYXJyZWxzXG4gICAgICBiLmNvbnRhaW5lci5icmluZ1RvVG9wKGIuYmFkZ2VCZyk7XG4gICAgICBiLmNvbnRhaW5lci5icmluZ1RvVG9wKGIuYmFkZ2VUZXh0KTtcbiAgICAgIGIuY29udGFpbmVyLmJyaW5nVG9Ub3AoYi5zbGlwcGVyeUljb24pO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBiYWRnZSBjb2xvciBhbmQgdGV4dFxuICAgIGNvbnN0IGlzQ2FwID0gdGhpcy5yb3VuZC5tb2RlID09PSAnY2FwYWNpdHlfZmlsbCc7XG4gICAgY29uc3QgbGFiZWwgPSBpc0NhcCA/IGAke2IubG9hZH0gLyAke3RoaXMucm91bmQuYm9hdENhcGFjaXR5fWAgOiBgJHtiLmxvYWR9YDtcbiAgICBiLmJhZGdlVGV4dC5zZXRUZXh0KGxhYmVsKTtcblxuICAgIGxldCBiZ0NvbG9yID0gMHgxNDMyNGE7XG4gICAgaWYgKGlzQ2FwKSB7XG4gICAgICBpZiAoYi5sb2FkID09PSB0aGlzLnJvdW5kLmJvYXRDYXBhY2l0eSkgYmdDb2xvciA9IDB4MWVhODU4O1xuICAgICAgZWxzZSBpZiAoYi5sb2FkID4gdGhpcy5yb3VuZC5ib2F0Q2FwYWNpdHkpIGJnQ29sb3IgPSAweGQ5M2IzNDtcbiAgICB9IGVsc2UgaWYgKGIubG9hZCA+IDApIHtcbiAgICAgIGJnQ29sb3IgPSAweDFkNWI4MjtcbiAgICB9XG5cbiAgICBjb25zdCBiYWRnZVkgPSBiLmJhZGdlVGV4dC55O1xuICAgIGNvbnN0IHBpbGxXID0gaXNDYXAgPyA3NCA6IDUyO1xuICAgIGIuYmFkZ2VCZy5jbGVhcigpO1xuICAgIGIuYmFkZ2VCZy5maWxsU3R5bGUoYmdDb2xvciwgMC45NSk7XG4gICAgYi5iYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgLyAyLCBiYWRnZVkgLSAxNSwgcGlsbFcsIDMwLCAxMik7XG4gICAgYi5iYWRnZUJnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmOGU3LCAwLjk1KTtcbiAgICBiLmJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBpbGxXIC8gMiwgYmFkZ2VZIC0gMTUsIHBpbGxXLCAzMCwgMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXREb2NrQmFycmVscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuZG9ja0JhcnJlbFNwcml0ZXMpIHNwLmRlc3Ryb3koKTtcbiAgICB0aGlzLmRvY2tCYXJyZWxTcHJpdGVzID0gW107XG5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMuZG9ja0JhcnJlbHM7XG4gICAgaWYgKGNvdW50IDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IHsgZG9ja1JlY3QgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCBwYWRYID0gMjI7XG4gICAgY29uc3QgcGFkVG9wID0gNDQ7XG4gICAgY29uc3QgcGFkQm90ID0gNDY7XG4gICAgY29uc3QgYXJlYVcgPSBNYXRoLm1heCgxMjAsIGRvY2tSZWN0LndpZHRoIC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IGFyZWFIID0gTWF0aC5tYXgoODAsIGRvY2tSZWN0LmhlaWdodCAtIHBhZFRvcCAtIHBhZEJvdCk7XG5cbiAgICBjb25zdCBjb2xzID0gY291bnQgPD0gMTIgPyA0IDogY291bnQgPD0gMjUgPyA1IDogY291bnQgPD0gMzYgPyA2IDogNztcbiAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKGNvdW50IC8gY29scyk7XG4gICAgY29uc3QgY2VsbFcgPSBhcmVhVyAvIGNvbHM7XG4gICAgY29uc3QgY2VsbEggPSBhcmVhSCAvIE1hdGgubWF4KHJvd3MsIDIpO1xuICAgIGNvbnN0IGRpYSA9IE1hdGgubWluKGNlbGxXICogMC44OCwgY2VsbEggKiAwLjg4LCA0NCk7XG4gICAgY29uc3Qgc2NhbGUgPSBkaWEgLyAyNTY7XG5cbiAgICBjb25zdCBzdGFydFggPSBkb2NrUmVjdC54ICsgcGFkWCArIChhcmVhVyAtIGNvbHMgKiBjZWxsVykgLyAyICsgY2VsbFcgLyAyO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGRvY2tSZWN0LnkgKyBwYWRUb3AgKyAoYXJlYUggLSByb3dzICogY2VsbEgpIC8gMiArIGNlbGxIIC8gMjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgciA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgY29uc3QgYyA9IGkgJSBjb2xzO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3RhcnRYICsgYyAqIGNlbGxXLCBzdGFydFkgKyByICogY2VsbEgsICdiYXJyZWwnKVxuICAgICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICB0aGlzLmRvY2tCYXJyZWxTcHJpdGVzLnB1c2goc3ApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0T3ZlcmZsb3dCYXJyZWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5vdmVyZmxvd0JhcnJlbFNwcml0ZXMpIHNwLmRlc3Ryb3koKTtcbiAgICB0aGlzLm92ZXJmbG93QmFycmVsU3ByaXRlcyA9IFtdO1xuXG4gICAgY29uc3QgY291bnQgPSB0aGlzLm92ZXJmbG93QmFycmVscztcbiAgICBpZiAoY291bnQgPD0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgeyBvdmVyZmxvd1JlY3QgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCBwYWRYID0gMjI7XG4gICAgY29uc3QgcGFkVG9wID0gMzY7XG4gICAgY29uc3QgcGFkQm90ID0gMTQ7XG4gICAgY29uc3QgYXJlYVcgPSBNYXRoLm1heCgxMjAsIG92ZXJmbG93UmVjdC53aWR0aCAtIHBhZFggKiAyKTtcbiAgICBjb25zdCBhcmVhSCA9IE1hdGgubWF4KDQwLCBvdmVyZmxvd1JlY3QuaGVpZ2h0IC0gcGFkVG9wIC0gcGFkQm90KTtcblxuICAgIGNvbnN0IGNvbHMgPSBNYXRoLm1heCg0LCBNYXRoLm1pbig4LCBjb3VudCkpO1xuICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwoY291bnQgLyBjb2xzKTtcbiAgICBjb25zdCBjZWxsVyA9IGFyZWFXIC8gY29scztcbiAgICBjb25zdCBjZWxsSCA9IGFyZWFIIC8gTWF0aC5tYXgocm93cywgMSk7XG4gICAgY29uc3QgZGlhID0gTWF0aC5taW4oY2VsbFcgKiAwLjg2LCBjZWxsSCAqIDAuODYsIDQwKTtcbiAgICBjb25zdCBzY2FsZSA9IGRpYSAvIDI1NjtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IG92ZXJmbG93UmVjdC54ICsgcGFkWCArIGNlbGxXIC8gMjtcbiAgICBjb25zdCBzdGFydFkgPSBvdmVyZmxvd1JlY3QueSArIHBhZFRvcCArIGNlbGxIIC8gMjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgciA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgY29uc3QgYyA9IGkgJSBjb2xzO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3RhcnRYICsgYyAqIGNlbGxXLCBzdGFydFkgKyByICogY2VsbEgsICdiYXJyZWwnKVxuICAgICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICB0aGlzLm92ZXJmbG93QmFycmVsU3ByaXRlcy5wdXNoKHNwKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gQ3JhbmUgU2xpbmcgSW50ZXJhY3Rpb24gLS0tXG5cbiAgcHJpdmF0ZSBoYW5kbGVab25lUG9pbnRlckRvd24odGFyZ2V0OiAnZG9jaycgfCAnb3ZlcmZsb3cnIHwgbnVtYmVyLCBwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYW5pbWF0aW5nT3V0Y29tZSB8fCB0aGlzLmRlcHMuaHVkLmlzU2hvcE9wZW4oKSkgcmV0dXJuO1xuICAgIHRoaXMuZGVwcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgdGhpcy5jcmFuZVRhcmdldFggPSBwb2ludGVyLng7XG4gICAgdGhpcy5jcmFuZVRhcmdldFkgPSBwb2ludGVyLnk7XG5cbiAgICBpZiAodGhpcy5jYXJyaWVkQ291bnQgPiAwKSB7XG4gICAgICAvLyBEcm9wIGN1cnJlbnRseSBjYXJyaWVkIGJhcnJlbHMgb250byB0aGlzIGNsaWNrZWQgdGFyZ2V0XG4gICAgICB0aGlzLmRyb3BPbnRvKHRhcmdldCk7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBPdGhlcndpc2UgcGljayB1cCBiYXJyZWxzIGZyb20gdGhpcyB0YXJnZXRcbiAgICBpZiAodGhpcy5waWNrRnJvbSh0YXJnZXQpKSB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRHJvcEF0UG9pbnQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBDaGVjayBpZiBwb2ludGVyIHJlbGVhc2VkIG92ZXIgYSB0dWdib2F0XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9hdHMpIHtcbiAgICAgIGNvbnN0IGJvdW5kcyA9IGIuaGl0Wm9uZS5nZXRCb3VuZHMoKTtcbiAgICAgIGlmIChQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMoYm91bmRzLCB4LCB5KSkge1xuICAgICAgICBpZiAodGhpcy5jYXJyeU9yaWdpbiAhPT0gYi5pbmRleCkge1xuICAgICAgICAgIHRoaXMuZHJvcE9udG8oYi5pbmRleCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgT3ZlcmZsb3cgUGllclxuICAgIGlmIChQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnModGhpcy5tZXRyaWNzLm92ZXJmbG93UmVjdCwgeCwgeSkpIHtcbiAgICAgIGlmICh0aGlzLmNhcnJ5T3JpZ2luICE9PSAnb3ZlcmZsb3cnKSB7XG4gICAgICAgIHRoaXMuZHJvcE9udG8oJ292ZXJmbG93Jyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBNYWluIERvY2tcbiAgICBpZiAoUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKHRoaXMubWV0cmljcy5kb2NrUmVjdCwgeCwgeSkpIHtcbiAgICAgIGlmICh0aGlzLmNhcnJ5T3JpZ2luICE9PSAnZG9jaycpIHtcbiAgICAgICAgdGhpcy5kcm9wT250bygnZG9jaycpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIC8vIElmIHJlbGVhc2VkIG9uIHRoZSBzYW1lIHNvdXJjZSAoYSBxdWljayBjbGljay10by1waWNrKSwga2VlcCBjYXJyeWluZyBzbyBjbGljay10by1kcm9wIHdvcmtzIVxuICB9XG5cbiAgcHJpdmF0ZSBwaWNrRnJvbShzb3VyY2U6ICdkb2NrJyB8ICdvdmVyZmxvdycgfCBudW1iZXIpOiBib29sZWFuIHtcbiAgICBsZXQgYXZhaWxhYmxlID0gMDtcbiAgICBpZiAoc291cmNlID09PSAnZG9jaycpIGF2YWlsYWJsZSA9IHRoaXMuZG9ja0JhcnJlbHM7XG4gICAgZWxzZSBpZiAoc291cmNlID09PSAnb3ZlcmZsb3cnKSBhdmFpbGFibGUgPSB0aGlzLm92ZXJmbG93QmFycmVscztcbiAgICBlbHNlIGF2YWlsYWJsZSA9IHRoaXMuYm9hdHNbc291cmNlXT8ubG9hZCA/PyAwO1xuXG4gICAgaWYgKGF2YWlsYWJsZSA8PSAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCB0YWtlID0gTWF0aC5taW4oYXZhaWxhYmxlLCB0aGlzLmJhdGNoU2l6ZSk7XG4gICAgaWYgKHNvdXJjZSA9PT0gJ2RvY2snKSB0aGlzLmRvY2tCYXJyZWxzIC09IHRha2U7XG4gICAgZWxzZSBpZiAoc291cmNlID09PSAnb3ZlcmZsb3cnKSB0aGlzLm92ZXJmbG93QmFycmVscyAtPSB0YWtlO1xuICAgIGVsc2UgdGhpcy5ib2F0c1tzb3VyY2VdLmxvYWQgLT0gdGFrZTtcblxuICAgIHRoaXMuY2FycmllZENvdW50ID0gdGFrZTtcbiAgICB0aGlzLmNhcnJ5T3JpZ2luID0gc291cmNlO1xuXG4gICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlTZngoJ3dpbmNoJywgeyBqaXR0ZXI6IDAuMDggfSk7XG4gICAgdGhpcy5sYXlvdXREb2NrQmFycmVscygpO1xuICAgIHRoaXMubGF5b3V0T3ZlcmZsb3dCYXJyZWxzKCk7XG4gICAgdGhpcy5yZWZyZXNoQWxsQm9hdERlY2tzKCk7XG4gICAgdGhpcy51cGRhdGVab25lTGFiZWxzKCk7XG4gICAgdGhpcy51cGRhdGVTbGluZ1Zpc3VhbHMoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZHJvcE9udG8odGFyZ2V0OiAnZG9jaycgfCAnb3ZlcmZsb3cnIHwgbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY2FycmllZENvdW50IDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IGFtb3VudCA9IHRoaXMuY2FycmllZENvdW50O1xuICAgIHRoaXMuY2FycmllZENvdW50ID0gMDtcblxuICAgIGlmICh0YXJnZXQgPT09ICdkb2NrJykge1xuICAgICAgdGhpcy5kb2NrQmFycmVscyArPSBhbW91bnQ7XG4gICAgICB0aGlzLmNyYW5lVGFyZ2V0WCA9IHRoaXMubWV0cmljcy5kb2NrUmVjdC5jZW50ZXJYO1xuICAgICAgdGhpcy5jcmFuZVRhcmdldFkgPSB0aGlzLm1ldHJpY3MuZG9ja1JlY3QuY2VudGVyWTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldCA9PT0gJ292ZXJmbG93Jykge1xuICAgICAgdGhpcy5vdmVyZmxvd0JhcnJlbHMgKz0gYW1vdW50O1xuICAgICAgdGhpcy5jcmFuZVRhcmdldFggPSB0aGlzLm1ldHJpY3Mub3ZlcmZsb3dSZWN0LmNlbnRlclg7XG4gICAgICB0aGlzLmNyYW5lVGFyZ2V0WSA9IHRoaXMubWV0cmljcy5vdmVyZmxvd1JlY3QuY2VudGVyWTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYm9hdCA9IHRoaXMuYm9hdHNbdGFyZ2V0XTtcbiAgICAgIGlmIChib2F0KSB7XG4gICAgICAgIGJvYXQubG9hZCArPSBhbW91bnQ7XG4gICAgICAgIHRoaXMuY3JhbmVUYXJnZXRYID0gYm9hdC5iYXNlWDtcbiAgICAgICAgdGhpcy5jcmFuZVRhcmdldFkgPSBib2F0LmJhc2VZICsgYm9hdC5kZWNrQ2VudGVyWTtcblxuICAgICAgICAvLyBQbGF5ZnVsIGJvYiBkaXAgd2hlbiBiYXJyZWxzIGxhbmQgb24gdGhlIHR1Z2JvYXRcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBib2F0LmNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVk6IDAuOTIsXG4gICAgICAgICAgc2NhbGVYOiAxLjA2LFxuICAgICAgICAgIGR1cmF0aW9uOiAxMTAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG5cbiAgICAgICAgLy8gU3VidGxlIHdhcm5pbmcgYm91bmNlIGlmIG92ZXJsb2FkZWQgaW4gY2FwYWNpdHlfZmlsbCBtb2RlXG4gICAgICAgIGlmICh0aGlzLnJvdW5kLm1vZGUgPT09ICdjYXBhY2l0eV9maWxsJyAmJiBib2F0LmxvYWQgPiB0aGlzLnJvdW5kLmJvYXRDYXBhY2l0eSkge1xuICAgICAgICAgIHRoaXMuZGVwcy5hdWRpby5wbGF5U2Z4KCdzbGlwJyk7XG4gICAgICAgICAgdGhpcy5kZXBzLmh1ZC5zaG93VG9hc3QoYENhcmVmdWwhIEJvYXQgY2FwYWNpdHkgaXMgJHt0aGlzLnJvdW5kLmJvYXRDYXBhY2l0eX0gYmFycmVscyFgLCAyMDAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZGVwcy5hdWRpby5wbGF5U2Z4KCd0aHVkJywgeyBqaXR0ZXI6IDAuMSB9KTtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgJ3ZpYnJhdGUnIGluIG5hdmlnYXRvcikge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXREb2NrQmFycmVscygpO1xuICAgIHRoaXMubGF5b3V0T3ZlcmZsb3dCYXJyZWxzKCk7XG4gICAgdGhpcy5yZWZyZXNoQWxsQm9hdERlY2tzKCk7XG4gICAgdGhpcy51cGRhdGVab25lTGFiZWxzKCk7XG4gICAgdGhpcy51cGRhdGVTbGluZ1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2xpbmdWaXN1YWxzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNhcnJpZWRDb3VudCA8PSAwKSB7XG4gICAgICB0aGlzLnNsaW5nQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2xpbmdDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBjb25zdCBzaG93TiA9IE1hdGgubWluKHRoaXMuY2FycmllZENvdW50LCA1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xpbmdCYXJyZWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuc2xpbmdCYXJyZWxzW2ldO1xuICAgICAgaWYgKGkgPCBzaG93Tikge1xuICAgICAgICBjb25zdCBhbmdsZSA9IChpIC8gTWF0aC5tYXgoMSwgc2hvd04pKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCByYWQgPSBzaG93TiA9PT0gMSA/IDAgOiAxMjtcbiAgICAgICAgc3Auc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAgIC5zZXRQb3NpdGlvbihNYXRoLmNvcyhhbmdsZSkgKiByYWQsIE1hdGguc2luKGFuZ2xlKSAqIHJhZCAqIDAuNylcbiAgICAgICAgICAuc2V0U2NhbGUoMC4xNCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNsaW5nQ291bnRUZXh0LnNldFRleHQoYFx1MDBENyR7dGhpcy5jYXJyaWVkQ291bnR9YCk7XG4gICAgdGhpcy5zbGluZ0NvdW50QmcuY2xlYXIoKTtcbiAgICB0aGlzLnNsaW5nQ291bnRCZy5maWxsU3R5bGUoMHhmZmNhMjgsIDEpO1xuICAgIHRoaXMuc2xpbmdDb3VudEJnLmZpbGxSb3VuZGVkUmVjdCgtMjIsIDEyLCA0NCwgMjQsIDEwKTtcbiAgICB0aGlzLnNsaW5nQ291bnRCZy5saW5lU3R5bGUoMi41LCAweDE0MzI0YSwgMSk7XG4gICAgdGhpcy5zbGluZ0NvdW50Qmcuc3Ryb2tlUm91bmRlZFJlY3QoLTIyLCAxMiwgNDQsIDI0LCAxMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNyYW5lVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIHRvcFNhZmUgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCBiZWFtWSA9IE1hdGgubWF4KDI0LCB0b3BTYWZlIC0gOCk7XG5cbiAgICB0aGlzLmNyYW5lQmVhbUdmeC5jbGVhcigpO1xuICAgIC8vIEhvcml6b250YWwgZ2FudHJ5IGdpcmRlciBhY3Jvc3MgdG9wIG9mIGhhcmJvclxuICAgIHRoaXMuY3JhbmVCZWFtR2Z4LmZpbGxTdHlsZSgweDI4NDM1OSwgMC45KTtcbiAgICB0aGlzLmNyYW5lQmVhbUdmeC5maWxsUmVjdCgwLCBiZWFtWSAtIDYsIHcsIDEyKTtcbiAgICB0aGlzLmNyYW5lQmVhbUdmeC5saW5lU3R5bGUoMiwgMHgxNDMyNGEsIDEpO1xuICAgIHRoaXMuY3JhbmVCZWFtR2Z4LnN0cm9rZVJlY3QoMCwgYmVhbVkgLSA2LCB3LCAxMik7XG5cbiAgICAvLyBEaWFnb25hbCBoYXphcmQgc3RyaXBlIHRpY2tzIGFsb25nIGJlYW1cbiAgICB0aGlzLmNyYW5lQmVhbUdmeC5saW5lU3R5bGUoMywgMHhmZmNhMjgsIDAuNyk7XG4gICAgZm9yIChsZXQgeCA9IDE2OyB4IDwgdzsgeCArPSAzNikge1xuICAgICAgdGhpcy5jcmFuZUJlYW1HZngubGluZUJldHdlZW4oeCwgYmVhbVkgLSA1LCB4ICsgMTAsIGJlYW1ZICsgNSk7XG4gICAgfVxuXG4gICAgLy8gQ3JhbmUgdHJvbGxleSByaWRlcyBob3Jpem9udGFsbHkgYWxvbmcgZ2FudHJ5IGJlYW1cbiAgICBjb25zdCBjbGFtcGVkWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY3JhbmVYLCA0MCwgdyAtIDQwKTtcbiAgICB0aGlzLmNyYW5lVHJvbGxleS5zZXRQb3NpdGlvbihjbGFtcGVkWCwgYmVhbVkpO1xuXG4gICAgLy8gUm9wZSBjYWJsZSBmcm9tIHRyb2xsZXkgZG93biB0byBzbGluZyBwb3NpdGlvblxuICAgIHRoaXMuc2xpbmdSb3BlR2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgc2xpbmdZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jcmFuZVksIGJlYW1ZICsgMjQsIHRoaXMubWV0cmljcy5oIC0gNDApO1xuICAgIHRoaXMuc2xpbmdSb3BlR2Z4LmxpbmVTdHlsZSgzLCAweDE0MzI0YSwgMC43NSk7XG4gICAgdGhpcy5zbGluZ1JvcGVHZngubGluZUJldHdlZW4oY2xhbXBlZFgsIGJlYW1ZICsgMTQsIGNsYW1wZWRYLCBzbGluZ1kpO1xuICAgIHRoaXMuc2xpbmdSb3BlR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZThjNzhhLCAwLjk1KTtcbiAgICB0aGlzLnNsaW5nUm9wZUdmeC5saW5lQmV0d2VlbihjbGFtcGVkWCwgYmVhbVkgKyAxNCwgY2xhbXBlZFgsIHNsaW5nWSk7XG5cbiAgICAvLyBTbWFsbCBjcmFuZSBob29rIGNpcmNsZSB3aGVuIGVtcHR5XG4gICAgaWYgKHRoaXMuY2FycmllZENvdW50IDw9IDApIHtcbiAgICAgIHRoaXMuc2xpbmdSb3BlR2Z4LmZpbGxTdHlsZSgweGZmY2EyOCwgMSk7XG4gICAgICB0aGlzLnNsaW5nUm9wZUdmeC5maWxsQ2lyY2xlKGNsYW1wZWRYLCBzbGluZ1ksIDcpO1xuICAgICAgdGhpcy5zbGluZ1JvcGVHZngubGluZVN0eWxlKDIsIDB4MTQzMjRhLCAxKTtcbiAgICAgIHRoaXMuc2xpbmdSb3BlR2Z4LnN0cm9rZUNpcmNsZShjbGFtcGVkWCwgc2xpbmdZLCA3KTtcbiAgICB9XG5cbiAgICB0aGlzLnNsaW5nQ29udGFpbmVyLnNldFBvc2l0aW9uKGNsYW1wZWRYLCBzbGluZ1kpO1xuICB9XG5cbiAgLy8gLS0tIFNsaXBwZXJ5IERlY2sgRXZlbnQgLS0tXG5cbiAgcHJpdmF0ZSBtYXliZVRyaWdnZXJTbGlwcGVyeURlY2soZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChcbiAgICAgICF0aGlzLnJvdW5kLmFsbG93U2xpcHBlcnlEZWNrIHx8XG4gICAgICB0aGlzLnNsaXBwZXJ5VHJpZ2dlcmVkVGhpc1JvdW5kIHx8XG4gICAgICB0aGlzLnNsaXBwZXJ5LmFjdGl2ZSB8fFxuICAgICAgdGhpcy5hbmltYXRpbmdPdXRjb21lIHx8XG4gICAgICB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnXG4gICAgKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbG9hZGVkQm9hdHMgPSB0aGlzLmJvYXRzLmZpbHRlcigoYikgPT4gYi5sb2FkID49IDIpO1xuICAgIGlmIChsb2FkZWRCb2F0cy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIHRoaXMuc2xpcHBlcnlEZWxheVRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnNsaXBwZXJ5RGVsYXlUaW1lciA+IDApIHJldHVybjtcblxuICAgIHRoaXMuc2xpcHBlcnlUcmlnZ2VyZWRUaGlzUm91bmQgPSB0cnVlO1xuICAgIC8vIH40NSUgY2hhbmNlIG9uIGVsaWdpYmxlIHJvdW5kc1xuICAgIGlmIChNYXRoLnJhbmRvbSgpID4gMC40NSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdGFyZ2V0Qm9hdCA9IGxvYWRlZEJvYXRzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGxvYWRlZEJvYXRzLmxlbmd0aCldO1xuICAgIHRhcmdldEJvYXQubG9hZCAtPSAxO1xuICAgIHRoaXMucmVmcmVzaEJvYXREZWNrKHRhcmdldEJvYXQpO1xuXG4gICAgdGFyZ2V0Qm9hdC5zbGlwcGVyeUljb24uc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheVNmeCgnc2xpcCcpO1xuICAgIHRoaXMuZGVwcy5odWQuc2hvd1RvYXN0KCdTTElQUEVSWSBERUNLISBUYXAgdGhlIHJvbGxpbmcgYmFycmVsIHRvIGNhdGNoIGl0ICgrNSBDb2lucykhJywgMzAwMCk7XG5cbiAgICBjb25zdCBzdGFydFggPSB0YXJnZXRCb2F0LmJhc2VYO1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRhcmdldEJvYXQuYmFzZVkgKyB0YXJnZXRCb2F0LmRlY2tDZW50ZXJZO1xuICAgIGNvbnN0IGRpciA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDE7XG4gICAgY29uc3QgZW5kWCA9IHN0YXJ0WCArIGRpciAqICh0YXJnZXRCb2F0LmRlY2tXICogMC45NSk7XG4gICAgY29uc3QgZW5kWSA9IHN0YXJ0WSArIDI0O1xuXG4gICAgY29uc3QgYmFycmVsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2Uoc3RhcnRYLCBzdGFydFksICdiYXJyZWwnKS5zZXRTY2FsZSgwLjE4KS5zZXREZXB0aCgyOCk7XG4gICAgY29uc3QgcmluZ0dyYXBoaWMgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI3KTtcbiAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKHN0YXJ0WCwgc3RhcnRZLCA2OCwgNjgpXG4gICAgICAuc2V0RGVwdGgoMjkpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlc2N1ZVNsaXBwZXJ5QmFycmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaXBwZXJ5ID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgYm9hdEluZGV4OiB0YXJnZXRCb2F0LmluZGV4LFxuICAgICAgdGltZXI6IDAsXG4gICAgICBtYXhUaW1lcjogNS41LFxuICAgICAgYmFycmVsU3ByaXRlLFxuICAgICAgcmluZ0dyYXBoaWMsXG4gICAgICBoaXRab25lLFxuICAgICAgc3RhcnRYLFxuICAgICAgc3RhcnRZLFxuICAgICAgZW5kWCxcbiAgICAgIGVuZFksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzY3VlU2xpcHBlcnlCYXJyZWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNsaXBwZXJ5LmFjdGl2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGJvYXQgPSB0aGlzLmJvYXRzW3RoaXMuc2xpcHBlcnkuYm9hdEluZGV4XTtcbiAgICBjb25zdCByeCA9IHRoaXMuc2xpcHBlcnkuYmFycmVsU3ByaXRlPy54ID8/IGJvYXQuYmFzZVg7XG4gICAgY29uc3QgcnkgPSB0aGlzLnNsaXBwZXJ5LmJhcnJlbFNwcml0ZT8ueSA/PyBib2F0LmJhc2VZO1xuXG4gICAgdGhpcy5jbGVhclNsaXBwZXJ5RXZlbnQoKTtcblxuICAgIGlmIChib2F0KSB7XG4gICAgICBib2F0LmxvYWQgKz0gMTtcbiAgICAgIHRoaXMucmVmcmVzaEJvYXREZWNrKGJvYXQpO1xuICAgIH1cblxuICAgIHRoaXMuc2F2ZS5jb2lucyArPSA1O1xuICAgIHRoaXMuZGVwcy5odWQudXBkYXRlQ29pbnModGhpcy5zYXZlLmNvaW5zLCB0aGlzLnNhdmUubHVja3lCb29zdEFjdGl2ZSk7XG4gICAgdGhpcy5kZXBzLm9uU2F2ZUNoYW5nZWQodGhpcy5zYXZlKTtcbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheVNmeCgnY29pbicpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocngsIHJ5IC0gMTQsICdDQVVHSFQhICs1JywgJyNmZmRmNmInKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2xpcHBlcnlFdmVudChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNsaXBwZXJ5LmFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuc2xpcHBlcnkudGltZXIgKz0gZHQ7XG4gICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHRoaXMuc2xpcHBlcnkudGltZXIgLyB0aGlzLnNsaXBwZXJ5Lm1heFRpbWVyKTtcblxuICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zbGlwcGVyeS5zdGFydFgsIHRoaXMuc2xpcHBlcnkuZW5kWCwgdCk7XG4gICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnNsaXBwZXJ5LnN0YXJ0WSwgdGhpcy5zbGlwcGVyeS5lbmRZLCB0KTtcblxuICAgIHRoaXMuc2xpcHBlcnkuYmFycmVsU3ByaXRlPy5zZXRQb3NpdGlvbih4LCB5KS5zZXRBbmdsZSh0ICogMzYwKTtcbiAgICB0aGlzLnNsaXBwZXJ5LmhpdFpvbmU/LnNldFBvc2l0aW9uKHgsIHkpO1xuXG4gICAgaWYgKHRoaXMuc2xpcHBlcnkucmluZ0dyYXBoaWMpIHtcbiAgICAgIHRoaXMuc2xpcHBlcnkucmluZ0dyYXBoaWMuY2xlYXIoKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMjYgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMTApICogNTtcbiAgICAgIHRoaXMuc2xpcHBlcnkucmluZ0dyYXBoaWMubGluZVN0eWxlKDQsIDB4ZmZjYTI4LCAwLjk1KTtcbiAgICAgIHRoaXMuc2xpcHBlcnkucmluZ0dyYXBoaWMuc3Ryb2tlQ2lyY2xlKHgsIHksIHB1bHNlKTtcbiAgICB9XG5cbiAgICBpZiAodCA+PSAxKSB7XG4gICAgICAvLyBCYXJyZWwgcm9sbGVkIG9mZiBpbnRvIHdhdGVyIC0+IHNwbGFzaCBhbmQgcmV0dXJuIHNhZmVseSB0byBNYWluIERvY2shXG4gICAgICB0aGlzLnNwYXduU3BsYXNoKHgsIHksIDEyKTtcbiAgICAgIHRoaXMuZGVwcy5hdWRpby5wbGF5U2Z4KCdzcGxhc2gnKTtcbiAgICAgIHRoaXMuY2xlYXJTbGlwcGVyeUV2ZW50KCk7XG4gICAgICB0aGlzLmRvY2tCYXJyZWxzICs9IDE7XG4gICAgICB0aGlzLmxheW91dERvY2tCYXJyZWxzKCk7XG4gICAgICB0aGlzLnVwZGF0ZVpvbmVMYWJlbHMoKTtcbiAgICAgIHRoaXMuZGVwcy5odWQuc2hvd1RvYXN0KCdTcGxhc2ghIFJvbGxpbmcgYmFycmVsIGZpc2hlZCBiYWNrIHRvIE1haW4gRG9jay4nLCAyMjAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU2xpcHBlcnlFdmVudCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zbGlwcGVyeS5ib2F0SW5kZXggPj0gMCAmJiB0aGlzLmJvYXRzW3RoaXMuc2xpcHBlcnkuYm9hdEluZGV4XSkge1xuICAgICAgdGhpcy5ib2F0c1t0aGlzLnNsaXBwZXJ5LmJvYXRJbmRleF0uc2xpcHBlcnlJY29uLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLnNsaXBwZXJ5LmJhcnJlbFNwcml0ZT8uZGVzdHJveSgpO1xuICAgIHRoaXMuc2xpcHBlcnkucmluZ0dyYXBoaWM/LmRlc3Ryb3koKTtcbiAgICB0aGlzLnNsaXBwZXJ5LmhpdFpvbmU/LmRlc3Ryb3koKTtcbiAgICB0aGlzLnNsaXBwZXJ5LmFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc2xpcHBlcnkuYm9hdEluZGV4ID0gLTE7XG4gICAgdGhpcy5zbGlwcGVyeS5iYXJyZWxTcHJpdGUgPSBudWxsO1xuICAgIHRoaXMuc2xpcHBlcnkucmluZ0dyYXBoaWMgPSBudWxsO1xuICAgIHRoaXMuc2xpcHBlcnkuaGl0Wm9uZSA9IG51bGw7XG4gIH1cblxuICAvLyAtLS0gU2V0IFNhaWwgJiBPdXRjb21lcyAtLS1cblxuICBwdWJsaWMgdHJpZ2dlclNldFNhaWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hbmltYXRpbmdPdXRjb21lKSByZXR1cm47XG4gICAgdGhpcy5kZXBzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAvLyBJZiBzdGlsbCBjYXJyeWluZyBiYXJyZWxzIGluIHNsaW5nLCByZXR1cm4gdGhlbSB0byBvcmlnaW4gZmlyc3Qgc28gY291bnQgaXMgZXhhY3RcbiAgICBpZiAodGhpcy5jYXJyaWVkQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmRyb3BPbnRvKHRoaXMuY2FycnlPcmlnaW4pO1xuICAgIH1cbiAgICAvLyBJZiBhIHNsaXBwZXJ5IGJhcnJlbCBpcyByb2xsaW5nLCBhdXRvLXJldHVybiBpdCB0byBib2F0IGJlZm9yZSBldmFsdWF0aW5nXG4gICAgaWYgKHRoaXMuc2xpcHBlcnkuYWN0aXZlKSB7XG4gICAgICBjb25zdCBib2F0ID0gdGhpcy5ib2F0c1t0aGlzLnNsaXBwZXJ5LmJvYXRJbmRleF07XG4gICAgICB0aGlzLmNsZWFyU2xpcHBlcnlFdmVudCgpO1xuICAgICAgaWYgKGJvYXQpIHtcbiAgICAgICAgYm9hdC5sb2FkICs9IDE7XG4gICAgICAgIHRoaXMucmVmcmVzaEJvYXREZWNrKGJvYXQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGJvYXRMb2FkcyA9IHRoaXMuYm9hdHMubWFwKChiKSA9PiBiLmxvYWQpO1xuICAgIGNvbnN0IHJlc3VsdCA9IGV2YWx1YXRlRGlzcGF0Y2goXG4gICAgICB0aGlzLnJvdW5kLFxuICAgICAgdGhpcy5kb2NrQmFycmVscyxcbiAgICAgIHRoaXMub3ZlcmZsb3dCYXJyZWxzLFxuICAgICAgYm9hdExvYWRzLFxuICAgICAgdGhpcy5zYXZlLnBpZXJUaWVyLFxuICAgICAgdGhpcy5zYXZlLnN0cmVhayxcbiAgICAgIHRoaXMuc2F2ZS5sdWNreUJvb3N0QWN0aXZlXG4gICAgKTtcblxuICAgIHRoaXMuYW5pbWF0aW5nT3V0Y29tZSA9IHRydWU7XG4gICAgdGhpcy5kZXBzLmh1ZC5zZXRDb250cm9sc0VuYWJsZWQoZmFsc2UpO1xuXG4gICAgaWYgKHJlc3VsdC5zdWNjZXNzKSB7XG4gICAgICB0aGlzLmxhc3RPdXRjb21lID0gJ3N1Y2Nlc3MnO1xuICAgICAgdGhpcy5zYXZlLmNvaW5zICs9IHJlc3VsdC5jb2luc0Vhcm5lZDtcbiAgICAgIHRoaXMuc2F2ZS5yb3VuZHNDb21wbGV0ZWQgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZS5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZS5sdWNreUJvb3N0QWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmRlcHMub25TYXZlQ2hhbmdlZCh0aGlzLnNhdmUpO1xuICAgICAgdGhpcy5kZXBzLmh1ZC51cGRhdGVDb2lucyh0aGlzLnNhdmUuY29pbnMsIHRoaXMuc2F2ZS5sdWNreUJvb3N0QWN0aXZlKTtcblxuICAgICAgdGhpcy5wbGF5U3VjY2Vzc0NlbGVicmF0aW9uKHJlc3VsdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGFzdE91dGNvbWUgPSAnY2Fwc2l6ZSc7XG4gICAgICB0aGlzLnNhdmUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuZGVwcy5vblNhdmVDaGFuZ2VkKHRoaXMuc2F2ZSk7XG5cbiAgICAgIHRoaXMucGxheUNhcHNpemVTZXF1ZW5jZShyZXN1bHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVN1Y2Nlc3NDZWxlYnJhdGlvbihyZXN1bHQ6IFJvdW5kRXZhbHVhdGlvbik6IHZvaWQge1xuICAgIHRoaXMuZGVwcy5hdWRpby5wbGF5U2Z4KCdob3JuJyk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIwMCwgKCkgPT4gdGhpcy5kZXBzLmF1ZGlvLnBsYXlTZngoJ2ZhbmZhcmUnKSk7XG5cbiAgICAvLyBCb2F0cyBzYWlsIG91dCBqb3lmdWxseVxuICAgIHRoaXMuYm9hdHMuZm9yRWFjaCgoYiwgaSkgPT4ge1xuICAgICAgaWYgKGIubG9hZCA+IDAgfHwgdGhpcy5yb3VuZC5tb2RlID09PSAnZXF1YWxfZ3JvdXBzJykge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IFtiLmNvbnRhaW5lciwgYi53YWtlXSxcbiAgICAgICAgICB5OiBiLmJhc2VZIC0gdGhpcy5tZXRyaWNzLmggKiAwLjU1LFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjAwLFxuICAgICAgICAgIGRlbGF5OiBpICogOTAsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBMZWFwaW5nIGRvbHBoaW5zIGFjcm9zcyB0aGUgaGFyYm9yIVxuICAgIHRoaXMuc3Bhd25Eb2xwaGluTGVhcHMoKTtcblxuICAgIC8vIENvbmZldHRpIGJ1cnN0IVxuICAgIHRoaXMuc3Bhd25Db25mZXR0aUJ1cnN0KCk7XG5cbiAgICAvLyBTaGlueSBnb2xkIGNvaW4gY2FzY2FkZSB0b3dhcmQgdG9wLXJpZ2h0IGNvaW4gY291bnRlclxuICAgIHRoaXMuc3Bhd25Db2luQ2FzY2FkZShNYXRoLm1pbigxNCwgTWF0aC5tYXgoNiwgTWF0aC5mbG9vcihyZXN1bHQuY29pbnNFYXJuZWQgLyAzKSkpKTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMjUwLCAoKSA9PiB7XG4gICAgICB0aGlzLmRlcHMuaHVkLnNob3dGZWVkYmFjayhyZXN1bHQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5Q2Fwc2l6ZVNlcXVlbmNlKHJlc3VsdDogUm91bmRFdmFsdWF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlTZngoJ3NwbGFzaCcpO1xuXG4gICAgY29uc3QgY2Fwc2l6ZVNldCA9IG5ldyBTZXQocmVzdWx0LmNhcHNpemVJbmRpY2VzKTtcbiAgICB0aGlzLmJvYXRzLmZvckVhY2goKGIsIGkpID0+IHtcbiAgICAgIGlmICghY2Fwc2l6ZVNldC5oYXMoaSkpIHJldHVybjtcblxuICAgICAgdGhpcy5zcGF3blNwbGFzaChiLmJhc2VYLCBiLmJhc2VZLCAxOCk7XG5cbiAgICAgIC8vIERyYW1hdGljIHRpbHQgJiBjYXBzaXplIHdvYmJsZVxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYi5jb250YWluZXIsXG4gICAgICAgIGFuZ2xlOiBpICUgMiA9PT0gMCA/IDc4IDogLTc4LFxuICAgICAgICBzY2FsZVg6IDAuNzYsXG4gICAgICAgIGFscGhhOiAwLjgyLFxuICAgICAgICBkdXJhdGlvbjogNDgwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlSW4nLFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTAwLCAoKSA9PiB7XG4gICAgICB0aGlzLmRlcHMuaHVkLnNob3dGZWVkYmFjayhyZXN1bHQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUZlZWRiYWNrQ29udGludWUod2FzU3VjY2VzczogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZGVwcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIGlmICh3YXNTdWNjZXNzKSB7XG4gICAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnJvdW5kLnJvdW5kTnVtYmVyICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFJlc3RvcmUgdXByaWdodCBib2F0cyBzbyBwbGF5ZXIgY2FuIGFkanVzdCBvciByZXRyeSBpbW1lZGlhdGVseVxuICAgICAgdGhpcy5hbmltYXRpbmdPdXRjb21lID0gZmFsc2U7XG4gICAgICB0aGlzLmRlcHMuaHVkLnNldENvbnRyb2xzRW5hYmxlZCh0cnVlKTtcbiAgICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvYXRzKSB7XG4gICAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZihiLmNvbnRhaW5lcik7XG4gICAgICAgIGIuY29udGFpbmVyLnNldEFuZ2xlKDApLnNldFNjYWxlKDEpLnNldEFscGhhKDEpLnNldFBvc2l0aW9uKGIuYmFzZVgsIGIuYmFzZVkpO1xuICAgICAgICBiLndha2Uuc2V0UG9zaXRpb24oYi5iYXNlWCwgYi5iYXNlWSArIDYpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIC0tLSBDZWxlYnJhdGlvbiBWRlggLS0tXG5cbiAgcHJpdmF0ZSBzcGF3blNwbGFzaCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjM1O1xuICAgICAgY29uc3QgZGlzdCA9IDI2ICsgTWF0aC5yYW5kb20oKSAqIDQ4O1xuICAgICAgY29uc3QgZHJvcCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCA0ICsgTWF0aC5yYW5kb20oKSAqIDYsIDB4ZThmYmZmLCAwLjkyKS5zZXREZXB0aCgzMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkcm9wLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjMsXG4gICAgICAgIGR1cmF0aW9uOiA1MjAgKyBNYXRoLnJhbmRvbSgpICogMjIwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZHJvcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRG9scGhpbkxlYXBzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgYmFzaW5SZWN0IH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGJhc2luUmVjdC54ICsgNjAgKyBpICogKGJhc2luUmVjdC53aWR0aCAqIDAuMjgpO1xuICAgICAgY29uc3Qgc3RhcnRZID0gYmFzaW5SZWN0LmJvdHRvbSAtIDMwO1xuICAgICAgY29uc3QgZCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzdGFydFgsIHN0YXJ0WSwgJ2RvbHBoaW4nKVxuICAgICAgICAuc2V0U2NhbGUoMC4yOClcbiAgICAgICAgLnNldERlcHRoKDI3KVxuICAgICAgICAuc2V0QW5nbGUoLTI1KVxuICAgICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGQsXG4gICAgICAgIHg6IHN0YXJ0WCArIDc1LFxuICAgICAgICB5OiBzdGFydFkgLSAxMjUsXG4gICAgICAgIGFuZ2xlOiAzNSxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIHNjYWxlOiAwLjM2LFxuICAgICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgICBkZWxheTogaSAqIDE4MCxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3Bhd25TcGxhc2goc3RhcnRYLCBzdGFydFksIDgpLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zcGF3blNwbGFzaChzdGFydFggKyA3NSwgc3RhcnRZLCA4KTtcbiAgICAgICAgICBkLmRlc3Ryb3koKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Db25mZXR0aUJ1cnN0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgYmFzaW5SZWN0IH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZmZjYTI4LCAweGVmNTM1MCwgMHgyZWNjNzEsIDB4NDJhNWY1LCAweGZmODBhYiwgMHhmZmY4ZTddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzQ7IGkrKykge1xuICAgICAgY29uc3QgY3ggPSBiYXNpblJlY3QuY2VudGVyWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGJhc2luUmVjdC53aWR0aCAqIDAuNjtcbiAgICAgIGNvbnN0IGN5ID0gYmFzaW5SZWN0LmNlbnRlclkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4MDtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGN4LCBjeSwgOSwgNSwgY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSwgMSlcbiAgICAgICAgLnNldERlcHRoKDQyKVxuICAgICAgICAuc2V0QW5nbGUoTWF0aC5yYW5kb20oKSAqIDM2MCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHJlY3QsXG4gICAgICAgIHg6IGN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjIwLFxuICAgICAgICB5OiBjeSAtIDkwICsgTWF0aC5yYW5kb20oKSAqIDIxMCxcbiAgICAgICAgYW5nbGU6IHJlY3QuYW5nbGUgKyAyNDAgKyBNYXRoLnJhbmRvbSgpICogMjQwLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDk1MCArIE1hdGgucmFuZG9tKCkgKiA0NTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcmVjdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ29pbkNhc2NhZGUoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgYmFzaW5SZWN0LCB3IH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgdGFyZ2V0WCA9IHcgLSAxNjU7XG4gICAgY29uc3QgdGFyZ2V0WSA9IDM0O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IGJhc2luUmVjdC5jZW50ZXJYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjIwO1xuICAgICAgY29uc3Qgc3kgPSBiYXNpblJlY3QuY2VudGVyWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEyMDtcbiAgICAgIGNvbnN0IGNvaW4gPSB0aGlzLmFkZC5pbWFnZShzeCwgc3ksICdnb2xkX2NvaW4nKS5zZXRTY2FsZSgwLjE0KS5zZXREZXB0aCg0NCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNvaW4sXG4gICAgICAgIHg6IHRhcmdldFgsXG4gICAgICAgIHk6IHRhcmdldFksXG4gICAgICAgIHNjYWxlOiAwLjEsXG4gICAgICAgIGR1cmF0aW9uOiA2MjAgKyBpICogNDUsXG4gICAgICAgIGRlbGF5OiBpICogNTUsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VJbicsXG4gICAgICAgIG9uU3RhcnQ6ICgpID0+IHtcbiAgICAgICAgICBpZiAoaSAlIDIgPT09IDApIHRoaXMuZGVwcy5hdWRpby5wbGF5U2Z4KCdjb2luJywgeyByYXRlOiAwLjk1ICsgaSAqIDAuMDMgfSk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGNvaW4uZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzE0MzI0YScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQ1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDU0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLSBTaG9wIEFjdGlvbnMgLS0tXG5cbiAgcHVibGljIGJ1eU9yRXF1aXBQYWludChpZDogUGFpbnRKb2JJZCk6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IFBBSU5UX0pPQlMuZmluZCgocCkgPT4gcC5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm47XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFBhaW50cy5pbmNsdWRlcyhpZCkpIHtcbiAgICAgIGlmICh0aGlzLnNhdmUuY29pbnMgPCBkZWYuY29zdCkgcmV0dXJuO1xuICAgICAgdGhpcy5zYXZlLmNvaW5zIC09IGRlZi5jb3N0O1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkUGFpbnRzLnB1c2goaWQpO1xuICAgICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlTZngoJ2NvaW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlLmVxdWlwcGVkUGFpbnQgPSBpZDtcbiAgICB0aGlzLmRlcHMub25TYXZlQ2hhbmdlZCh0aGlzLnNhdmUpO1xuICAgIHRoaXMuZGVwcy5odWQudXBkYXRlQ29pbnModGhpcy5zYXZlLmNvaW5zLCB0aGlzLnNhdmUubHVja3lCb29zdEFjdGl2ZSk7XG4gICAgdGhpcy5kZXBzLmh1ZC5yZW5kZXJTaG9wKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5sYXlvdXRCb2F0cygpO1xuICAgIHRoaXMuZGVwcy5odWQuc2hvd1RvYXN0KGBQYWludGVkIGZsZWV0OiAke2RlZi5uYW1lfSFgLCAyMDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBidXlQaWVyVGllcih0aWVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBQSUVSX1RJRVJTLmZpbmQoKHApID0+IHAudGllciA9PT0gdGllcik7XG4gICAgaWYgKCFkZWYgfHwgdGhpcy5zYXZlLnBpZXJUaWVyID49IHRpZXIgfHwgdGhpcy5zYXZlLmNvaW5zIDwgZGVmLmNvc3QpIHJldHVybjtcblxuICAgIHRoaXMuc2F2ZS5jb2lucyAtPSBkZWYuY29zdDtcbiAgICB0aGlzLnNhdmUucGllclRpZXIgPSB0aWVyO1xuICAgIHRoaXMuZGVwcy5vblNhdmVDaGFuZ2VkKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlTZngoJ2ZhbmZhcmUnKTtcbiAgICB0aGlzLmRlcHMuaHVkLnVwZGF0ZUNvaW5zKHRoaXMuc2F2ZS5jb2lucywgdGhpcy5zYXZlLmx1Y2t5Qm9vc3RBY3RpdmUpO1xuICAgIHRoaXMuZGVwcy5odWQucmVuZGVyU2hvcCh0aGlzLnNhdmUpO1xuICAgIHRoaXMuZGVwcy5odWQuc2hvd1RvYXN0KGBVbmxvY2tlZCAke2RlZi5uYW1lfSEgTmV4dCBzaGlwbWVudHMgY2FuIHVzZSB1cCB0byAke2RlZi5tYXhCb2F0c30gYm9hdHMhYCwgMzAwMCk7XG4gIH1cblxuICBwdWJsaWMgZmVlZFNlYWJpcmRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmUubHVja3lCb29zdEFjdGl2ZSB8fCB0aGlzLnNhdmUuY29pbnMgPCBTRUFCSVJEX1RSRUFUX0NPU1QpIHJldHVybjtcblxuICAgIHRoaXMuc2F2ZS5jb2lucyAtPSBTRUFCSVJEX1RSRUFUX0NPU1Q7XG4gICAgdGhpcy5zYXZlLnNlYWJpcmRzRmVkICs9IDE7XG4gICAgdGhpcy5zYXZlLmx1Y2t5Qm9vc3RBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuZGVwcy5vblNhdmVDaGFuZ2VkKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlTZngoJ3NlYWd1bGwnKTtcbiAgICB0aGlzLmRlcHMuaHVkLnVwZGF0ZUNvaW5zKHRoaXMuc2F2ZS5jb2lucywgdGhpcy5zYXZlLmx1Y2t5Qm9vc3RBY3RpdmUpO1xuICAgIHRoaXMuZGVwcy5odWQucmVuZGVyU2hvcCh0aGlzLnNhdmUpO1xuICAgIHRoaXMuZGVwcy5odWQuY2xvc2VTaG9wKCk7XG4gICAgdGhpcy5kZXBzLmh1ZC5zaG93VG9hc3QoJ0hhcHB5IFNlYWd1bGxzISArMTUgQm9udXMgQ29pbnMgb24geW91ciBuZXh0IGRpc3BhdGNoIScsIDI4MDApO1xuXG4gICAgLy8gU3VtbW9uIGEgY2hlZXJmdWwgc3dvb3Bpbmcgc2VhZ3VsbCBmbG9jayFcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgtNDAgLSBpICogNDgsIDgwICsgTWF0aC5yYW5kb20oKSAqICh0aGlzLm1ldHJpY3MuaCAtIDE2MCksICdzZWFndWxsJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC4wOClcbiAgICAgICAgLnNldERlcHRoKDM5KTtcbiAgICAgIHRoaXMuZ3VsbHMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogZyxcbiAgICAgICAgdng6IDE0NSArIE1hdGgucmFuZG9tKCkgKiA1NSxcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM1LFxuICAgICAgICBib2JQaGFzZTogaSAqIDEuNCxcbiAgICAgICAgdGVtcG9yYXJ5OiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tIFB1YmxpYyBDb250cm9scyAmIFN0YXRlIC0tLVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmRlcHMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheVNmeCgnaG9ybicpO1xuICAgIHRoaXMuZGVwcy5odWQuaGlkZVRpdGxlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0QmF0Y2hTaXplKHNpemU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmF0Y2hTaXplID0gc2l6ZTtcbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTYXZlU25hcHNob3QoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7XG4gICAgICAuLi50aGlzLnNhdmUsXG4gICAgICB1bmxvY2tlZFBhaW50czogWy4uLnRoaXMuc2F2ZS51bmxvY2tlZFBhaW50c10sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUucm91bmRzQ29tcGxldGVkICogMTAwICsgdGhpcy5zYXZlLmNvaW5zLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBjb2luczogdGhpcy5zYXZlLmNvaW5zLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmQ/LnJvdW5kTnVtYmVyID8/IDEsXG4gICAgICBtb2RlOiB0aGlzLnJvdW5kPy5tb2RlID8/ICdlcXVhbF9ncm91cHMnLFxuICAgICAgdG90YWxCYXJyZWxzOiB0aGlzLnJvdW5kPy50b3RhbEJhcnJlbHMgPz8gMCxcbiAgICAgIGJvYXRDb3VudDogdGhpcy5yb3VuZD8uYm9hdENvdW50ID8/IDAsXG4gICAgICBib2F0Q2FwYWNpdHk6IHRoaXMucm91bmQ/LmJvYXRDYXBhY2l0eSA/PyAwLFxuICAgICAgZG9ja0JhcnJlbHM6IHRoaXMuZG9ja0JhcnJlbHMsXG4gICAgICBvdmVyZmxvd0JhcnJlbHM6IHRoaXMub3ZlcmZsb3dCYXJyZWxzLFxuICAgICAgYm9hdExvYWRzOiB0aGlzLmJvYXRzLm1hcCgoYikgPT4gYi5sb2FkKSxcbiAgICAgIGNhcnJpZWRDb3VudDogdGhpcy5jYXJyaWVkQ291bnQsXG4gICAgICBiYXRjaFNpemU6IHRoaXMuYmF0Y2hTaXplLFxuICAgICAgcGllclRpZXI6IHRoaXMuc2F2ZS5waWVyVGllcixcbiAgICAgIGVxdWlwcGVkUGFpbnQ6IHRoaXMuc2F2ZS5lcXVpcHBlZFBhaW50LFxuICAgICAgc2xpcHBlcnlBY3RpdmU6IHRoaXMuc2xpcHBlcnkuYWN0aXZlLFxuICAgICAgbGFzdE91dGNvbWU6IHRoaXMubGFzdE91dGNvbWUsXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLmNyYW5lWCksIHk6IE1hdGgucm91bmQodGhpcy5jcmFuZVkpIH0sXG4gICAgfTtcbiAgfVxuXG4gIC8vIC0tLSBTaW11bGF0aW9uIFVwZGF0ZSAtLS1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgLy8gMS4gU2Nyb2xsIHRlYWwgaGFyYm9yIHdhdGVyIGdlbnRseVxuICAgIHRoaXMud2F0ZXJUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiAxNDtcbiAgICB0aGlzLndhdGVyVGlsZS50aWxlUG9zaXRpb25ZICs9IGR0ICogNztcblxuICAgIC8vIDIuIFNtb290aGx5IG1vdmUgb3ZlcmhlYWQgY3JhbmUgdG93YXJkIHRhcmdldFxuICAgIGNvbnN0IGxlcnAgPSBNYXRoLm1pbigxLCBkdCAqIDE0KTtcbiAgICB0aGlzLmNyYW5lWCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmNyYW5lWCwgdGhpcy5jcmFuZVRhcmdldFgsIGxlcnApO1xuICAgIHRoaXMuY3JhbmVZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY3JhbmVZLCB0aGlzLmNyYW5lVGFyZ2V0WSwgbGVycCk7XG4gICAgdGhpcy51cGRhdGVDcmFuZVZpc3VhbHMoKTtcblxuICAgIC8vIDMuIEdlbnRsZSB3YXZlIGJvYmJpbmcgKyBzdWJ0bGUgYmFsYW5jZSB0aWx0IGZvciBtb29yZWQgdHVnYm9hdHNcbiAgICBpZiAoIXRoaXMuYW5pbWF0aW5nT3V0Y29tZSkge1xuICAgICAgY29uc3QgYXZnTG9hZCA9XG4gICAgICAgIHRoaXMuYm9hdHMubGVuZ3RoID4gMFxuICAgICAgICAgID8gdGhpcy5ib2F0cy5yZWR1Y2UoKGFjYywgYikgPT4gYWNjICsgYi5sb2FkLCAwKSAvIHRoaXMuYm9hdHMubGVuZ3RoXG4gICAgICAgICAgOiAwO1xuXG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2F0cykge1xuICAgICAgICBjb25zdCBib2JZID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDIuMiArIGIuYm9iUGhhc2UpICogMy41O1xuICAgICAgICBjb25zdCB3YXZlQW5nbGUgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMS43ICsgYi5ib2JQaGFzZSkgKiAxLjQ7XG5cbiAgICAgICAgLy8gU3VidGxlIHZpc3VhbCBsZWFuIGN1ZSBpZiB1bmVxdWFsIGluIEVxdWFsLUdyb3VwcyBtb2RlXG4gICAgICAgIGxldCBpbWJhbGFuY2VMZWFuID0gMDtcbiAgICAgICAgaWYgKHRoaXMucm91bmQubW9kZSA9PT0gJ2VxdWFsX2dyb3VwcycgJiYgYXZnTG9hZCA+IDApIHtcbiAgICAgICAgICBjb25zdCBkaWZmID0gYi5sb2FkIC0gYXZnTG9hZDtcbiAgICAgICAgICBpbWJhbGFuY2VMZWFuID0gUGhhc2VyLk1hdGguQ2xhbXAoZGlmZiAqIDIuNiwgLTcsIDcpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucm91bmQubW9kZSA9PT0gJ2NhcGFjaXR5X2ZpbGwnICYmIGIubG9hZCA+IHRoaXMucm91bmQuYm9hdENhcGFjaXR5KSB7XG4gICAgICAgICAgaW1iYWxhbmNlTGVhbiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA5KSAqIDU7XG4gICAgICAgIH1cblxuICAgICAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihiLmJhc2VYLCBiLmJhc2VZICsgYm9iWSk7XG4gICAgICAgIGIuY29udGFpbmVyLnNldEFuZ2xlKHdhdmVBbmdsZSArIGltYmFsYW5jZUxlYW4pO1xuICAgICAgICBiLndha2Uuc2V0UG9zaXRpb24oYi5iYXNlWCwgYi5iYXNlWSArIGJvYlkgKyA2KTtcbiAgICAgICAgYi53YWtlLnNldEFscGhhKDAuMjIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi4yICsgYi5ib2JQaGFzZSkgKiAwLjA4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBTd2F5aW5nIHBhbG0gdHJlZXMsIGJvYmJpbmcgYnVveXMsIHNoaWZ0aW5nIGRvY2sgY3JhdGVzLCBzbGVlcHkgaGFyYm9yIGNhdFxuICAgIHRoaXMucGFsbVNwcml0ZXMuZm9yRWFjaCgocCwgaSkgPT4ge1xuICAgICAgcC5zZXRBbmdsZShNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMS40ICsgaSAqIDEuOCkgKiA1LjUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idW95U3ByaXRlcy5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBiLnNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgYi5iYXNlWCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxLjMgKyBiLnBoYXNlKSAqIDIuNSxcbiAgICAgICAgYi5iYXNlWSArIE1hdGguY29zKHRoaXMuZWxhcHNlZFRpbWUgKiAyLjAgKyBiLnBoYXNlKSAqIDMuNVxuICAgICAgKTtcbiAgICAgIGIuc3ByaXRlLnNldEFuZ2xlKE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxLjYgKyBiLnBoYXNlKSAqIDgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jcmF0ZVNwcml0ZXMuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oXG4gICAgICAgIGMuYmFzZVggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMC45ICsgYy5waGFzZSkgKiAxLjIsXG4gICAgICAgIGMuYmFzZVlcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICAvLyBCcmVhdGhpbmcgc2xlZXB5IGNhdCAmIGZsb2F0aW5nIFp6elxuICAgIGlmICh0aGlzLmNhdFNwcml0ZSkge1xuICAgICAgY29uc3QgYnJlYXRoID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAyLjEpICogMC4wNDtcbiAgICAgIHRoaXMuY2F0U3ByaXRlLnNldFNjYWxlKHRoaXMuY2F0U3ByaXRlLnNjYWxlWCwgdGhpcy5jYXRTcHJpdGUuc2NhbGVYICogYnJlYXRoKTtcbiAgICAgIHRoaXMuY2F0Wnp6VGV4dC5zZXRBbHBoYSgwLjU1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDIuMSkgKiAwLjQpO1xuICAgICAgdGhpcy5jYXRaenpUZXh0LnkgPSB0aGlzLmNhdFNwcml0ZS55IC0gMTggLSBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi4xKSAqIDQ7XG4gICAgfVxuXG4gICAgLy8gNS4gRHJpZnRpbmcgY2xvdWQgc2hhZG93c1xuICAgIGNvbnN0IHcgPSB0aGlzLm1ldHJpY3MudztcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG91ZFNoYWRvd3MpIHtcbiAgICAgIGMuZWxsaXBzZS54ICs9IGMuc3BlZWQgKiBkdDtcbiAgICAgIGlmIChjLmVsbGlwc2UueCA+IHcgKyAxNjApIHtcbiAgICAgICAgYy5lbGxpcHNlLnggPSAtMTYwO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIEdsaWRpbmcgc2VhZ3VsbHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5ndWxscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuZ3VsbHNbaV07XG4gICAgICBnLnNwcml0ZS54ICs9IGcudnggKiBkdDtcbiAgICAgIGcuc3ByaXRlLnkgKz0gKGcudnkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMy4yICsgZy5ib2JQaGFzZSkgKiAxNCkgKiBkdDtcbiAgICAgIGcuc3ByaXRlLnNldEFuZ2xlKFBoYXNlci5NYXRoLlJhZFRvRGVnKE1hdGguYXRhbjIoZy52eSwgZy52eCkpICsgOTApO1xuICAgICAgaWYgKGcuc3ByaXRlLnggPiB3ICsgOTApIHtcbiAgICAgICAgaWYgKGcudGVtcG9yYXJ5KSB7XG4gICAgICAgICAgZy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuZ3VsbHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGcuc3ByaXRlLnggPSAtODA7XG4gICAgICAgICAgZy5zcHJpdGUueSA9IDcwICsgTWF0aC5yYW5kb20oKSAqICh0aGlzLm1ldHJpY3MuaCAtIDE0MCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBTbGlwcGVyeSBkZWNrIGV2ZW50IHVwZGF0ZVxuICAgIHRoaXMubWF5YmVUcmlnZ2VyU2xpcHBlcnlEZWNrKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVNsaXBwZXJ5RXZlbnQoZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQYWludEpvYkRlZiwgUGllclRpZXJEZWYsIFJvdW5kQ29uZmlnLCBSb3VuZE1vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQQUlOVF9KT0JTOiBQYWludEpvYkRlZltdID0gW1xuICB7XG4gICAgaWQ6ICdjbGFzc2ljJyxcbiAgICBuYW1lOiAnQ2xhc3NpYyBPYWsnLFxuICAgIGNvc3Q6IDAsXG4gICAgdGludDogMHhmZmZmZmYsXG4gICAgc3dhdGNoSGV4OiAnI2Q5NmIzOCcsXG4gICAgcGVubmFudEhleDogMHhlZjUzNTAsXG4gICAgZGVzY3JpcHRpb246ICdUcmFkaXRpb25hbCB3YXJtIGhhcmJvciB3b29kIGFuZCByZWQgdHJpbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdW5idXJzdCcsXG4gICAgbmFtZTogJ1N1bmJ1cnN0IEdvbGQnLFxuICAgIGNvc3Q6IDQwLFxuICAgIHRpbnQ6IDB4ZmZlNDg0LFxuICAgIHN3YXRjaEhleDogJyNmZmNhMjgnLFxuICAgIHBlbm5hbnRIZXg6IDB4ZmZhMDAwLFxuICAgIGRlc2NyaXB0aW9uOiAnQnJpZ2h0IGdvbGRlbiBodWxsIHRoYXQgZ2xlYW1zIGluIGlzbGFuZCBzdW4uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWludCcsXG4gICAgbmFtZTogJ0xhZ29vbiBNaW50JyxcbiAgICBjb3N0OiA2MCxcbiAgICB0aW50OiAweGFlZjZlMixcbiAgICBzd2F0Y2hIZXg6ICcjNGZkMWM1JyxcbiAgICBwZW5uYW50SGV4OiAweDAwODk3YixcbiAgICBkZXNjcmlwdGlvbjogJ0Nvb2wgc2VhZm9hbSBicmVlemUgZmluaXNoIGZvciBzbW9vdGggd2F2ZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29iYWx0JyxcbiAgICBuYW1lOiAnUm95YWwgQ29iYWx0JyxcbiAgICBjb3N0OiA4NSxcbiAgICB0aW50OiAweGE4ZDRmZixcbiAgICBzd2F0Y2hIZXg6ICcjNDI5OWUxJyxcbiAgICBwZW5uYW50SGV4OiAweDFlODhlNSxcbiAgICBkZXNjcmlwdGlvbjogJ0RlZXAgaGFyYm9yIGJsdWUgd2l0aCBjcmlzcCBjYXB0YWluIGFjY2VudHMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmVycnknLFxuICAgIG5hbWU6ICdTdW5zZXQgQ29yYWwnLFxuICAgIGNvc3Q6IDExMCxcbiAgICB0aW50OiAweGZmYjNjNixcbiAgICBzd2F0Y2hIZXg6ICcjZjY4N2IzJyxcbiAgICBwZW5uYW50SGV4OiAweGQ4MWI2MCxcbiAgICBkZXNjcmlwdGlvbjogJ0Zlc3RpdmUgdHJvcGljYWwgcGluayBmb3IgbWFzdGVyIGRpc3BhdGNoZXJzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUElFUl9USUVSUzogUGllclRpZXJEZWZbXSA9IFtcbiAge1xuICAgIHRpZXI6IDEsXG4gICAgbmFtZTogJ0NvenkgQ292ZSBQaWVyJyxcbiAgICBjb3N0OiAwLFxuICAgIG1heEJvYXRzOiAzLFxuICAgIG1heEJhcnJlbHM6IDIyLFxuICAgIGNvaW5Cb251czogMCxcbiAgICBkZXNjcmlwdGlvbjogJ1VwIHRvIDMgdHVnYm9hdHMgYW5kIGZyaWVuZGx5IEdyYWRlIDMgc2hpcG1lbnRzLicsXG4gIH0sXG4gIHtcbiAgICB0aWVyOiAyLFxuICAgIG5hbWU6ICdQZWxpY2FuIFdoYXJmJyxcbiAgICBjb3N0OiA3NSxcbiAgICBtYXhCb2F0czogNCxcbiAgICBtYXhCYXJyZWxzOiAzNCxcbiAgICBjb2luQm9udXM6IDEwLFxuICAgIGRlc2NyaXB0aW9uOiAnVW5sb2NrcyA0IHR1Z2JvYXRzLCBiaWdnZXIgY2FyZ28gYXJyYXlzLCBhbmQgKzEwIGNvaW5zIHBlciBkaXNwYXRjaCEnLFxuICB9LFxuICB7XG4gICAgdGllcjogMyxcbiAgICBuYW1lOiAnR3JhbmQgTGlnaHRob3VzZSBQaWVyJyxcbiAgICBjb3N0OiAxNTAsXG4gICAgbWF4Qm9hdHM6IDUsXG4gICAgbWF4QmFycmVsczogNDgsXG4gICAgY29pbkJvbnVzOiAyMCxcbiAgICBkZXNjcmlwdGlvbjogJ1VubG9ja3MgNSB0dWdib2F0cywgR3JhZGUgNCBtYXN0ZXIgc2hpcG1lbnRzLCBhbmQgKzIwIGNvaW5zIHBlciBkaXNwYXRjaCEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNFQUJJUkRfVFJFQVRfQ09TVCA9IDI1O1xuZXhwb3J0IGNvbnN0IFNFQUJJUkRfTFVDS1lfQk9OVVMgPSAxNTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBhaW50Sm9iKGlkOiBzdHJpbmcpOiBQYWludEpvYkRlZiB7XG4gIHJldHVybiBQQUlOVF9KT0JTLmZpbmQoKHApID0+IHAuaWQgPT09IGlkKSA/PyBQQUlOVF9KT0JTWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UGllclRpZXIodGllcjogbnVtYmVyKTogUGllclRpZXJEZWYge1xuICByZXR1cm4gUElFUl9USUVSUy5maW5kKChwKSA9PiBwLnRpZXIgPT09IHRpZXIpID8/IFBJRVJfVElFUlNbMF07XG59XG5cbmludGVyZmFjZSBQcmVzZXRSb3VuZCB7XG4gIG1vZGU6IFJvdW5kTW9kZTtcbiAgdG90YWxCYXJyZWxzOiBudW1iZXI7XG4gIGJvYXRDb3VudDogbnVtYmVyO1xuICBib2F0Q2FwYWNpdHk6IG51bWJlcjtcbn1cblxuLy8gQ2FyZWZ1bGx5IHNlcXVlbmNlZCBpbnRyb2R1Y3RvcnkgR3JhZGUgMy80IHJvdW5kcyBzbyB0aGUgZmlyc3QgNiBzaGlwbWVudHMgdGVhY2ggYm90aCBtb2RlcyAmIHJlbWFpbmRlcnMgc21vb3RobHlcbmNvbnN0IElOVFJPX1JPVU5EUzogUHJlc2V0Um91bmRbXSA9IFtcbiAgeyBtb2RlOiAnZXF1YWxfZ3JvdXBzJywgdG90YWxCYXJyZWxzOiAxMiwgYm9hdENvdW50OiAzLCBib2F0Q2FwYWNpdHk6IDAgfSwgLy8gMTIgXHUwMEY3IDMgPSA0IFIgMFxuICB7IG1vZGU6ICdlcXVhbF9ncm91cHMnLCB0b3RhbEJhcnJlbHM6IDE0LCBib2F0Q291bnQ6IDMsIGJvYXRDYXBhY2l0eTogMCB9LCAvLyAxNCBcdTAwRjcgMyA9IDQgUiAyXG4gIHsgbW9kZTogJ2NhcGFjaXR5X2ZpbGwnLCB0b3RhbEJhcnJlbHM6IDExLCBib2F0Q291bnQ6IDMsIGJvYXRDYXBhY2l0eTogNCB9LCAvLyAxMSwgY2FwIDQgLT4gMiBib2F0cyBSIDNcbiAgeyBtb2RlOiAnZXF1YWxfZ3JvdXBzJywgdG90YWxCYXJyZWxzOiAxNywgYm9hdENvdW50OiAzLCBib2F0Q2FwYWNpdHk6IDAgfSwgLy8gMTcgXHUwMEY3IDMgPSA1IFIgMiAoc2xpcHBlcnkgcG9zc2libGUpXG4gIHsgbW9kZTogJ2NhcGFjaXR5X2ZpbGwnLCB0b3RhbEJhcnJlbHM6IDE5LCBib2F0Q291bnQ6IDQsIGJvYXRDYXBhY2l0eTogNSB9LCAvLyAxOSwgY2FwIDUgLT4gMyBib2F0cyBSIDRcbiAgeyBtb2RlOiAnZXF1YWxfZ3JvdXBzJywgdG90YWxCYXJyZWxzOiAxNSwgYm9hdENvdW50OiA0LCBib2F0Q2FwYWNpdHk6IDAgfSwgLy8gMTUgXHUwMEY3IDQgPSAzIFIgM1xuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlUm91bmQocm91bmROdW1iZXI6IG51bWJlciwgcGllclRpZXI6IG51bWJlcik6IFJvdW5kQ29uZmlnIHtcbiAgY29uc3QgdGllckRlZiA9IGdldFBpZXJUaWVyKHBpZXJUaWVyKTtcblxuICBpZiAocm91bmROdW1iZXIgPD0gSU5UUk9fUk9VTkRTLmxlbmd0aCkge1xuICAgIGNvbnN0IHByZXNldCA9IElOVFJPX1JPVU5EU1tyb3VuZE51bWJlciAtIDFdO1xuICAgIGNvbnN0IGJvYXRDb3VudCA9IE1hdGgubWluKHByZXNldC5ib2F0Q291bnQsIE1hdGgubWF4KDMsIHRpZXJEZWYubWF4Qm9hdHMpKTtcbiAgICBpZiAocHJlc2V0Lm1vZGUgPT09ICdlcXVhbF9ncm91cHMnKSB7XG4gICAgICBjb25zdCBxID0gTWF0aC5mbG9vcihwcmVzZXQudG90YWxCYXJyZWxzIC8gYm9hdENvdW50KTtcbiAgICAgIGNvbnN0IHIgPSBwcmVzZXQudG90YWxCYXJyZWxzICUgYm9hdENvdW50O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcm91bmROdW1iZXIsXG4gICAgICAgIG1vZGU6ICdlcXVhbF9ncm91cHMnLFxuICAgICAgICB0b3RhbEJhcnJlbHM6IHByZXNldC50b3RhbEJhcnJlbHMsXG4gICAgICAgIGJvYXRDb3VudCxcbiAgICAgICAgYm9hdENhcGFjaXR5OiAwLFxuICAgICAgICBleHBlY3RlZFF1b3RpZW50OiBxLFxuICAgICAgICBleHBlY3RlZFJlbWFpbmRlcjogcixcbiAgICAgICAgYWxsb3dTbGlwcGVyeURlY2s6IHJvdW5kTnVtYmVyID49IDQsXG4gICAgICB9O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBxID0gTWF0aC5mbG9vcihwcmVzZXQudG90YWxCYXJyZWxzIC8gcHJlc2V0LmJvYXRDYXBhY2l0eSk7XG4gICAgICBjb25zdCByID0gcHJlc2V0LnRvdGFsQmFycmVscyAlIHByZXNldC5ib2F0Q2FwYWNpdHk7XG4gICAgICBjb25zdCBtb29yZWRCb2F0cyA9IE1hdGgubWF4KHEgKyAxLCBNYXRoLm1pbih0aWVyRGVmLm1heEJvYXRzLCBxICsgMSkpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcm91bmROdW1iZXIsXG4gICAgICAgIG1vZGU6ICdjYXBhY2l0eV9maWxsJyxcbiAgICAgICAgdG90YWxCYXJyZWxzOiBwcmVzZXQudG90YWxCYXJyZWxzLFxuICAgICAgICBib2F0Q291bnQ6IE1hdGgubWluKHRpZXJEZWYubWF4Qm9hdHMsIE1hdGgubWF4KG1vb3JlZEJvYXRzLCAzKSksXG4gICAgICAgIGJvYXRDYXBhY2l0eTogcHJlc2V0LmJvYXRDYXBhY2l0eSxcbiAgICAgICAgZXhwZWN0ZWRRdW90aWVudDogcSxcbiAgICAgICAgZXhwZWN0ZWRSZW1haW5kZXI6IHIsXG4gICAgICAgIGFsbG93U2xpcHBlcnlEZWNrOiByb3VuZE51bWJlciA+PSA0LFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvLyBQcm9jZWR1cmFsIEdyYWRlIDMgLyBHcmFkZSA0IGRpdmlzaW9uIHByb2JsZW1zIHNjYWxlZCBieSBQaWVyIFRpZXJcbiAgY29uc3QgbW9kZTogUm91bmRNb2RlID0gcm91bmROdW1iZXIgJSAzID09PSAwID8gJ2NhcGFjaXR5X2ZpbGwnIDogJ2VxdWFsX2dyb3Vwcyc7XG4gIGNvbnN0IG1heEJvYXRzID0gdGllckRlZi5tYXhCb2F0cztcblxuICBpZiAobW9kZSA9PT0gJ2VxdWFsX2dyb3VwcycpIHtcbiAgICBjb25zdCBtaW5Cb2F0cyA9IHBpZXJUaWVyID49IDMgPyAzIDogMjtcbiAgICBjb25zdCBib2F0Q291bnQgPSBtaW5Cb2F0cyArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChtYXhCb2F0cyAtIG1pbkJvYXRzICsgMSkpO1xuICAgIGNvbnN0IG1heFBlckJvYXQgPSBNYXRoLm1pbig5LCBNYXRoLmZsb29yKCh0aWVyRGVmLm1heEJhcnJlbHMgLSBib2F0Q291bnQpIC8gYm9hdENvdW50KSk7XG4gICAgY29uc3QgbWluUGVyQm9hdCA9IDM7XG4gICAgY29uc3QgcSA9IG1pblBlckJvYXQgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBNYXRoLm1heCgxLCBtYXhQZXJCb2F0IC0gbWluUGVyQm9hdCArIDEpKTtcbiAgICAvLyA3NSUgY2hhbmNlIG9mIG5vbi16ZXJvIHJlbWFpbmRlciBzbyBPdmVyZmxvdyBQaWVyIHN0YXlzIG1lYW5pbmdmdWxcbiAgICBjb25zdCBoYXNSZW1haW5kZXIgPSBNYXRoLnJhbmRvbSgpIDwgMC43ODtcbiAgICBjb25zdCByID0gaGFzUmVtYWluZGVyID8gMSArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChib2F0Q291bnQgLSAxKSkgOiAwO1xuICAgIGNvbnN0IHRvdGFsQmFycmVscyA9IGJvYXRDb3VudCAqIHEgKyByO1xuICAgIHJldHVybiB7XG4gICAgICByb3VuZE51bWJlcixcbiAgICAgIG1vZGU6ICdlcXVhbF9ncm91cHMnLFxuICAgICAgdG90YWxCYXJyZWxzLFxuICAgICAgYm9hdENvdW50LFxuICAgICAgYm9hdENhcGFjaXR5OiAwLFxuICAgICAgZXhwZWN0ZWRRdW90aWVudDogcSxcbiAgICAgIGV4cGVjdGVkUmVtYWluZGVyOiByLFxuICAgICAgYWxsb3dTbGlwcGVyeURlY2s6IHRydWUsXG4gICAgfTtcbiAgfSBlbHNlIHtcbiAgICAvLyBDYXBhY2l0eS1maWxsIG1vZGU6IGZpbGwgYm9hdHMgb2YgY2FwYWNpdHkgQ1xuICAgIGNvbnN0IG1heEZ1bGxCb2F0cyA9IE1hdGgubWF4KDIsIG1heEJvYXRzIC0gMSk7XG4gICAgY29uc3QgZnVsbEJvYXRzID0gMiArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChtYXhGdWxsQm9hdHMgLSAxKSk7XG4gICAgY29uc3QgbWluQ2FwID0gMztcbiAgICBjb25zdCBtYXhDYXAgPSBNYXRoLm1pbig4LCBNYXRoLmZsb29yKCh0aWVyRGVmLm1heEJhcnJlbHMgLSAyKSAvIGZ1bGxCb2F0cykpO1xuICAgIGNvbnN0IGNhcCA9IG1pbkNhcCArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIE1hdGgubWF4KDEsIG1heENhcCAtIG1pbkNhcCArIDEpKTtcbiAgICBjb25zdCBoYXNSZW1haW5kZXIgPSBNYXRoLnJhbmRvbSgpIDwgMC44O1xuICAgIGNvbnN0IHIgPSBoYXNSZW1haW5kZXIgPyAxICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGNhcCAtIDEpKSA6IDA7XG4gICAgY29uc3QgdG90YWxCYXJyZWxzID0gZnVsbEJvYXRzICogY2FwICsgcjtcbiAgICBjb25zdCBtb29yZWRCb2F0cyA9IE1hdGgubWluKG1heEJvYXRzLCBmdWxsQm9hdHMgKyAxKTtcbiAgICByZXR1cm4ge1xuICAgICAgcm91bmROdW1iZXIsXG4gICAgICBtb2RlOiAnY2FwYWNpdHlfZmlsbCcsXG4gICAgICB0b3RhbEJhcnJlbHMsXG4gICAgICBib2F0Q291bnQ6IG1vb3JlZEJvYXRzLFxuICAgICAgYm9hdENhcGFjaXR5OiBjYXAsXG4gICAgICBleHBlY3RlZFF1b3RpZW50OiBmdWxsQm9hdHMsXG4gICAgICBleHBlY3RlZFJlbWFpbmRlcjogcixcbiAgICAgIGFsbG93U2xpcHBlcnlEZWNrOiB0cnVlLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFJvdW5kQ29uZmlnLCBSb3VuZEV2YWx1YXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRQaWVyVGllciwgU0VBQklSRF9MVUNLWV9CT05VUyB9IGZyb20gJy4uL2RhdGEvaGFyYm9yRGF0YSc7XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZURpc3BhdGNoKFxuICByb3VuZDogUm91bmRDb25maWcsXG4gIGRvY2tCYXJyZWxzOiBudW1iZXIsXG4gIG92ZXJmbG93QmFycmVsczogbnVtYmVyLFxuICBib2F0TG9hZHM6IG51bWJlcltdLFxuICBwaWVyVGllcjogbnVtYmVyLFxuICBzdHJlYWs6IG51bWJlcixcbiAgbHVja3lCb29zdEFjdGl2ZTogYm9vbGVhblxuKTogUm91bmRFdmFsdWF0aW9uIHtcbiAgY29uc3QgeyBtb2RlLCB0b3RhbEJhcnJlbHMsIGJvYXRDb3VudCwgYm9hdENhcGFjaXR5LCBleHBlY3RlZFF1b3RpZW50LCBleHBlY3RlZFJlbWFpbmRlciB9ID0gcm91bmQ7XG5cbiAgY29uc3QgZXFCYXNlID1cbiAgICBtb2RlID09PSAnZXF1YWxfZ3JvdXBzJ1xuICAgICAgPyBgJHt0b3RhbEJhcnJlbHN9IFx1MDBGNyAke2JvYXRDb3VudH0gPSAke2V4cGVjdGVkUXVvdGllbnR9IGVhY2hgICtcbiAgICAgICAgKGV4cGVjdGVkUmVtYWluZGVyID4gMCA/IGAsIFIgJHtleHBlY3RlZFJlbWFpbmRlcn1gIDogJyAobm8gcmVtYWluZGVyKScpXG4gICAgICA6IGAke3RvdGFsQmFycmVsc30gXHUwMEY3ICR7Ym9hdENhcGFjaXR5fSA9ICR7ZXhwZWN0ZWRRdW90aWVudH0gZnVsbCBib2F0c2AgK1xuICAgICAgICAoZXhwZWN0ZWRSZW1haW5kZXIgPiAwID8gYCwgUiAke2V4cGVjdGVkUmVtYWluZGVyfWAgOiAnIChubyByZW1haW5kZXIpJyk7XG5cbiAgLy8gMS4gQ2hlY2sgaWYgYW55IGJhcnJlbHMgd2VyZSBsZWZ0IHVucGxhY2VkIG9uIHRoZSBtYWluIGRvY2tcbiAgaWYgKGRvY2tCYXJyZWxzID4gMCkge1xuICAgIGNvbnN0IG5vbkVtcHR5ID0gYm9hdExvYWRzLm1hcCgoYywgaSkgPT4gKGMgPiAwID8gaSA6IC0xKSkuZmlsdGVyKChpKSA9PiBpID49IDApO1xuICAgIHJldHVybiB7XG4gICAgICBzdWNjZXNzOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogJ2RvY2tfbm90X2VtcHR5JyxcbiAgICAgIGVxdWF0aW9uVGV4dDogYCR7ZG9ja0JhcnJlbHN9IGJhcnJlbCR7ZG9ja0JhcnJlbHMgPT09IDEgPyAnJyA6ICdzJ30gc3RpbGwgb24gdGhlIGRvY2shYCxcbiAgICAgIGhlYWRsaW5lOiAnQ2FyZ28gTGVmdCBCZWhpbmQhJyxcbiAgICAgIGV4cGxhbmF0aW9uOlxuICAgICAgICAnTW92ZSBldmVyeSBiYXJyZWwgZnJvbSB0aGUgTWFpbiBEb2NrIG9udG8gdGhlIHR1Z2JvYXRzIG9yIHRoZSBPdmVyZmxvdyBQaWVyIGJlZm9yZSBzZXR0aW5nIHNhaWwuJyxcbiAgICAgIGNhcHNpemVJbmRpY2VzOiBub25FbXB0eS5sZW5ndGggPiAwID8gW25vbkVtcHR5WzBdXSA6IFswXSxcbiAgICAgIGNvaW5zRWFybmVkOiAwLFxuICAgIH07XG4gIH1cblxuICBpZiAobW9kZSA9PT0gJ2VxdWFsX2dyb3VwcycpIHtcbiAgICBjb25zdCBtaW5Mb2FkID0gTWF0aC5taW4oLi4uYm9hdExvYWRzKTtcbiAgICBjb25zdCBtYXhMb2FkID0gTWF0aC5tYXgoLi4uYm9hdExvYWRzKTtcblxuICAgIC8vIDIuIFVuZXZlbiBsb2FkcyBhY3Jvc3MgYm9hdHMgLT4gY2Fwc2l6ZSB0aGUgaGVhdmllc3QvdW5ldmVuIGJvYXRzIVxuICAgIGlmIChtaW5Mb2FkICE9PSBtYXhMb2FkKSB7XG4gICAgICBjb25zdCBjYXBzaXplSW5kaWNlczogbnVtYmVyW10gPSBbXTtcbiAgICAgIGJvYXRMb2Fkcy5mb3JFYWNoKChsb2FkLCBpKSA9PiB7XG4gICAgICAgIGlmIChsb2FkID09PSBtYXhMb2FkIHx8IGxvYWQgIT09IGV4cGVjdGVkUXVvdGllbnQpIHtcbiAgICAgICAgICBjYXBzaXplSW5kaWNlcy5wdXNoKGkpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHN1Y2Nlc3M6IGZhbHNlLFxuICAgICAgICByZWFzb246ICd1bmV2ZW5fYm9hdHMnLFxuICAgICAgICBlcXVhdGlvblRleHQ6IGBCb2F0cyBoYWQ6ICR7Ym9hdExvYWRzLmpvaW4oJywgJyl9YCxcbiAgICAgICAgaGVhZGxpbmU6ICdUdWdib2F0IENhcHNpemVkIScsXG4gICAgICAgIGV4cGxhbmF0aW9uOiBgRXZlcnkgdHVnYm9hdCBtdXN0IGNhcnJ5IHRoZSBleGFjdCBzYW1lIG51bWJlciBvZiBiYXJyZWxzISBTcGxpdCAke3RvdGFsQmFycmVsc30gYmFycmVscyBldmVubHkgYWNyb3NzICR7Ym9hdENvdW50fSBib2F0cyAoJHtleHBlY3RlZFF1b3RpZW50fSBlYWNoKSwgYW5kIHB1dCBhbnkgbGVmdG92ZXIgKCR7ZXhwZWN0ZWRSZW1haW5kZXJ9KSBvbiB0aGUgT3ZlcmZsb3cgUGllci5gLFxuICAgICAgICBjYXBzaXplSW5kaWNlczogY2Fwc2l6ZUluZGljZXMubGVuZ3RoID4gMCA/IGNhcHNpemVJbmRpY2VzIDogWzBdLFxuICAgICAgICBjb2luc0Vhcm5lZDogMCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gMy4gRXF1YWwgbG9hZHMgb24gYm9hdHMsIGJ1dCB0b28gbWFueSBsZWZ0IG9uIE92ZXJmbG93IFBpZXIgKGNvdWxkIGhhdmUgc2hhcmVkIG1vcmUhKVxuICAgIGlmIChib2F0TG9hZHNbMF0gIT09IGV4cGVjdGVkUXVvdGllbnQgfHwgb3ZlcmZsb3dCYXJyZWxzICE9PSBleHBlY3RlZFJlbWFpbmRlcikge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc3VjY2VzczogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ3dyb25nX3JlbWFpbmRlcicsXG4gICAgICAgIGVxdWF0aW9uVGV4dDogYE92ZXJmbG93IFBpZXIgaGFzICR7b3ZlcmZsb3dCYXJyZWxzfSAodG9vIG1hbnkhKWAsXG4gICAgICAgIGhlYWRsaW5lOiAnQ2hlY2sgdGhlIFJlbWFpbmRlciEnLFxuICAgICAgICBleHBsYW5hdGlvbjogYFdpdGggJHtvdmVyZmxvd0JhcnJlbHN9IGJhcnJlbHMgb24gdGhlIE92ZXJmbG93IFBpZXIsIHlvdSBjYW4gc3RpbGwgZ2l2ZSBldmVyeSBvbmUgb2YgdGhlICR7Ym9hdENvdW50fSBib2F0cyBhbm90aGVyIGJhcnJlbCEgVGhlIGV4YWN0IHJlbWFpbmRlciBtdXN0IGJlIHNtYWxsZXIgdGhhbiAke2JvYXRDb3VudH0uYCxcbiAgICAgICAgY2Fwc2l6ZUluZGljZXM6IGJvYXRMb2Fkcy5tYXAoKF8sIGkpID0+IGkpLFxuICAgICAgICBjb2luc0Vhcm5lZDogMCxcbiAgICAgIH07XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIENhcGFjaXR5LUZpbGwgbW9kZTogZWFjaCB1c2VkIGJvYXQgbXVzdCBob2xkIGV4YWN0IGJvYXRDYXBhY2l0eSwgdW51c2VkIGJvYXRzIGhvbGQgMCwgcmVtYWluZGVyIG9uIE92ZXJmbG93IFBpZXJcbiAgICBjb25zdCBvdmVySW5kaWNlczogbnVtYmVyW10gPSBbXTtcbiAgICBjb25zdCBwYXJ0aWFsSW5kaWNlczogbnVtYmVyW10gPSBbXTtcbiAgICBsZXQgZnVsbENvdW50ID0gMDtcblxuICAgIGJvYXRMb2Fkcy5mb3JFYWNoKChsb2FkLCBpKSA9PiB7XG4gICAgICBpZiAobG9hZCA+IGJvYXRDYXBhY2l0eSkgb3ZlckluZGljZXMucHVzaChpKTtcbiAgICAgIGVsc2UgaWYgKGxvYWQgPT09IGJvYXRDYXBhY2l0eSkgZnVsbENvdW50Kys7XG4gICAgICBlbHNlIGlmIChsb2FkID4gMCkgcGFydGlhbEluZGljZXMucHVzaChpKTtcbiAgICB9KTtcblxuICAgIGlmIChvdmVySW5kaWNlcy5sZW5ndGggPiAwKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzdWNjZXNzOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnb3Zlcl9jYXBhY2l0eScsXG4gICAgICAgIGVxdWF0aW9uVGV4dDogYE1heCBjYXBhY2l0eSBpcyAke2JvYXRDYXBhY2l0eX0gcGVyIGJvYXQhYCxcbiAgICAgICAgaGVhZGxpbmU6ICdPdmVybG9hZGVkIEJvYXQgQ2Fwc2l6ZWQhJyxcbiAgICAgICAgZXhwbGFuYXRpb246IGBFYWNoIHR1Z2JvYXQgY2FuIG9ubHkgaG9sZCAke2JvYXRDYXBhY2l0eX0gYmFycmVscy4gVGFrZSBvZmYgZXh0cmEgYmFycmVscyBzbyBlYWNoIGZ1bGwgYm9hdCBoYXMgZXhhY3RseSAke2JvYXRDYXBhY2l0eX0sIGFuZCBwYXJrIGxlZnRvdmVycyBvbiB0aGUgT3ZlcmZsb3cgUGllci5gLFxuICAgICAgICBjYXBzaXplSW5kaWNlczogb3ZlckluZGljZXMsXG4gICAgICAgIGNvaW5zRWFybmVkOiAwLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAocGFydGlhbEluZGljZXMubGVuZ3RoID4gMCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc3VjY2VzczogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ3BhcnRpYWxfY2FwYWNpdHknLFxuICAgICAgICBlcXVhdGlvblRleHQ6IGBCb2F0cyBtdXN0IGhvbGQgJHtib2F0Q2FwYWNpdHl9IG9yIHN0YXkgZW1wdHkgKDApYCxcbiAgICAgICAgaGVhZGxpbmU6ICdIYWxmLUxvYWRlZCBCb2F0IFRpcHBlZCEnLFxuICAgICAgICBleHBsYW5hdGlvbjogYEluIENhcGFjaXR5IG1vZGUsIGZpbGwgZWFjaCB0dWdib2F0IHRvIGV4YWN0bHkgJHtib2F0Q2FwYWNpdHl9IGJhcnJlbHMuIE1vdmUgdGhlIGV4dHJhICR7ZXhwZWN0ZWRSZW1haW5kZXJ9IGxlZnRvdmVyIGJhcnJlbCR7ZXhwZWN0ZWRSZW1haW5kZXIgPT09IDEgPyAnJyA6ICdzJ30gb250byB0aGUgT3ZlcmZsb3cgUGllciFgLFxuICAgICAgICBjYXBzaXplSW5kaWNlczogcGFydGlhbEluZGljZXMsXG4gICAgICAgIGNvaW5zRWFybmVkOiAwLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAoZnVsbENvdW50ICE9PSBleHBlY3RlZFF1b3RpZW50IHx8IG92ZXJmbG93QmFycmVscyAhPT0gZXhwZWN0ZWRSZW1haW5kZXIpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHN1Y2Nlc3M6IGZhbHNlLFxuICAgICAgICByZWFzb246ICd3cm9uZ19yZW1haW5kZXInLFxuICAgICAgICBlcXVhdGlvblRleHQ6IGAke292ZXJmbG93QmFycmVsc30gb24gT3ZlcmZsb3cgUGllciBjYW4gZmlsbCBhbm90aGVyIGJvYXQhYCxcbiAgICAgICAgaGVhZGxpbmU6ICdSb29tIGZvciBBbm90aGVyIEJvYXQhJyxcbiAgICAgICAgZXhwbGFuYXRpb246IGBZb3UgaGF2ZSAke292ZXJmbG93QmFycmVsc30gYmFycmVscyBvbiB0aGUgT3ZlcmZsb3cgUGllciBcdTIwMTQgZW5vdWdoIHRvIGZpbGwgYW5vdGhlciB0dWdib2F0IG9mICR7Ym9hdENhcGFjaXR5fSEgT25seSBwYXJrIGxlZnRvdmVycyBzbWFsbGVyIHRoYW4gJHtib2F0Q2FwYWNpdHl9LmAsXG4gICAgICAgIGNhcHNpemVJbmRpY2VzOiBbMF0sXG4gICAgICAgIGNvaW5zRWFybmVkOiAwLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvLyBTdWNjZXNzISBDYWxjdWxhdGUgZ29sZCBjb2luIHJld2FyZFxuICBjb25zdCB0aWVyRGVmID0gZ2V0UGllclRpZXIocGllclRpZXIpO1xuICBjb25zdCBiYXNlQ29pbnMgPSAyMCArIE1hdGgubWluKDE1LCBNYXRoLmZsb29yKHRvdGFsQmFycmVscyAvIDMpKTtcbiAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbigxNSwgc3RyZWFrICogMyk7XG4gIGNvbnN0IGx1Y2t5Qm9udXMgPSBsdWNreUJvb3N0QWN0aXZlID8gU0VBQklSRF9MVUNLWV9CT05VUyA6IDA7XG4gIGNvbnN0IGNvaW5zRWFybmVkID0gYmFzZUNvaW5zICsgdGllckRlZi5jb2luQm9udXMgKyBzdHJlYWtCb251cyArIGx1Y2t5Qm9udXM7XG5cbiAgY29uc3QgYm9udXNQYXJ0czogc3RyaW5nW10gPSBbXTtcbiAgaWYgKHRpZXJEZWYuY29pbkJvbnVzID4gMCkgYm9udXNQYXJ0cy5wdXNoKGBQaWVyICske3RpZXJEZWYuY29pbkJvbnVzfWApO1xuICBpZiAoc3RyZWFrQm9udXMgPiAwKSBib251c1BhcnRzLnB1c2goYFN0cmVhayArJHtzdHJlYWtCb251c31gKTtcbiAgaWYgKGx1Y2t5Qm9udXMgPiAwKSBib251c1BhcnRzLnB1c2goYFNlYWd1bGwgQm9vc3QgKyR7bHVja3lCb251c31gKTtcblxuICBjb25zdCBib251c0xpbmUgPSBib251c1BhcnRzLmxlbmd0aCA+IDAgPyBgICgke2JvbnVzUGFydHMuam9pbignLCAnKX0pYCA6ICcnO1xuXG4gIHJldHVybiB7XG4gICAgc3VjY2VzczogdHJ1ZSxcbiAgICByZWFzb246ICdvaycsXG4gICAgZXF1YXRpb25UZXh0OiBlcUJhc2UsXG4gICAgaGVhZGxpbmU6ICdGYWlyIFNoYXJlISBTbW9vdGggU2FpbGluZyEnLFxuICAgIGV4cGxhbmF0aW9uOiBgRWFybmVkICske2NvaW5zRWFybmVkfSBHb2xkIENvaW5zJHtib251c0xpbmV9IWAsXG4gICAgY2Fwc2l6ZUluZGljZXM6IFtdLFxuICAgIGNvaW5zRWFybmVkLFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vaGFyYm9yX2JnbS5tcDMnLFxuICB3aW5jaDogJ2Fzc2V0cy9hdWRpby9zZnhfd2luY2gud2F2JyxcbiAgdGh1ZDogJ2Fzc2V0cy9hdWRpby9zZnhfdGh1ZC53YXYnLFxuICBzcGxhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X3NwbGFzaC53YXYnLFxuICBjb2luOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb2luLndhdicsXG4gIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2JyxcbiAgc2VhZ3VsbDogJ2Fzc2V0cy9hdWRpby9zZnhfc2VhZ3VsbC53YXYnLFxuICBob3JuOiAnYXNzZXRzL2F1ZGlvL3NmeF9ob3JuLndhdicsXG4gIHNsaXA6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaXAud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgSGFyYm9yQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZmFpcl9zaGFyZV9oYXJib3JfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAga2V5OiAnd2luY2gnIHwgJ3RodWQnIHwgJ3NwbGFzaCcgfCAnY29pbicgfCAnZmFuZmFyZScgfCAnc2VhZ3VsbCcgfCAnaG9ybicgfCAnc2xpcCcgfCAnY2xpY2snLFxuICAgIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH1cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1nci5pc011dGVkKCk7XG4gICAgdGhpcy5tZ3Iuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgUGFpbnRKb2JJZCwgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBQQUlOVF9KT0JTLCBQSUVSX1RJRVJTIH0gZnJvbSAnLi4vZGF0YS9oYXJib3JEYXRhJztcblxuY29uc3QgU0FWRV9LRVkgPSAnZmFpcl9zaGFyZV9oYXJib3Jfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb2luczogMjAsXG4gIHJvdW5kc0NvbXBsZXRlZDogMCxcbiAgc3RyZWFrOiAwLFxuICBwaWVyVGllcjogMSxcbiAgdW5sb2NrZWRQYWludHM6IFsnY2xhc3NpYyddLFxuICBlcXVpcHBlZFBhaW50OiAnY2xhc3NpYycsXG4gIHNlYWJpcmRzRmVkOiAwLFxuICBsdWNreUJvb3N0QWN0aXZlOiBmYWxzZSxcbn07XG5cbmNvbnN0IFZBTElEX1BBSU5UUyA9IG5ldyBTZXQ8c3RyaW5nPihQQUlOVF9KT0JTLm1hcCgocCkgPT4gcC5pZCkpO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEhhcmJvclNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZFBhaW50czogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZFBhaW50c10gfTtcbiAgfVxuXG4gIGNvbnN0IHVubG9ja2VkOiBQYWludEpvYklkW10gPSBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZFBhaW50cylcbiAgICA/IHJhdy51bmxvY2tlZFBhaW50cy5maWx0ZXIoKHApOiBwIGlzIFBhaW50Sm9iSWQgPT4gdHlwZW9mIHAgPT09ICdzdHJpbmcnICYmIFZBTElEX1BBSU5UUy5oYXMocCkpXG4gICAgOiBbJ2NsYXNzaWMnXTtcbiAgaWYgKCF1bmxvY2tlZC5pbmNsdWRlcygnY2xhc3NpYycpKSB1bmxvY2tlZC51bnNoaWZ0KCdjbGFzc2ljJyk7XG5cbiAgY29uc3QgZXF1aXBwZWQ6IFBhaW50Sm9iSWQgPVxuICAgIHR5cGVvZiByYXcuZXF1aXBwZWRQYWludCA9PT0gJ3N0cmluZycgJiYgdW5sb2NrZWQuaW5jbHVkZXMocmF3LmVxdWlwcGVkUGFpbnQgYXMgUGFpbnRKb2JJZClcbiAgICAgID8gKHJhdy5lcXVpcHBlZFBhaW50IGFzIFBhaW50Sm9iSWQpXG4gICAgICA6ICdjbGFzc2ljJztcblxuICBjb25zdCBtYXhUaWVyID0gUElFUl9USUVSU1tQSUVSX1RJRVJTLmxlbmd0aCAtIDFdLnRpZXI7XG4gIGNvbnN0IHBpZXJUaWVyID0gTnVtYmVyLmlzRmluaXRlKHJhdy5waWVyVGllcilcbiAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKG1heFRpZXIsIE1hdGguZmxvb3IocmF3LnBpZXJUaWVyISkpKVxuICAgIDogMTtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29pbnM6IE51bWJlci5pc0Zpbml0ZShyYXcuY29pbnMpICYmIHJhdy5jb2lucyEgPj0gMCA/IE1hdGguZmxvb3IocmF3LmNvaW5zISkgOiBERUZBVUxUX1NBVkUuY29pbnMsXG4gICAgcm91bmRzQ29tcGxldGVkOlxuICAgICAgTnVtYmVyLmlzRmluaXRlKHJhdy5yb3VuZHNDb21wbGV0ZWQpICYmIHJhdy5yb3VuZHNDb21wbGV0ZWQhID49IDBcbiAgICAgICAgPyBNYXRoLmZsb29yKHJhdy5yb3VuZHNDb21wbGV0ZWQhKVxuICAgICAgICA6IDAsXG4gICAgc3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LnN0cmVhaykgJiYgcmF3LnN0cmVhayEgPj0gMCA/IE1hdGguZmxvb3IocmF3LnN0cmVhayEpIDogMCxcbiAgICBwaWVyVGllcixcbiAgICB1bmxvY2tlZFBhaW50czogdW5sb2NrZWQsXG4gICAgZXF1aXBwZWRQYWludDogZXF1aXBwZWQsXG4gICAgc2VhYmlyZHNGZWQ6XG4gICAgICBOdW1iZXIuaXNGaW5pdGUocmF3LnNlYWJpcmRzRmVkKSAmJiByYXcuc2VhYmlyZHNGZWQhID49IDAgPyBNYXRoLmZsb29yKHJhdy5zZWFiaXJkc0ZlZCEpIDogMCxcbiAgICBsdWNreUJvb3N0QWN0aXZlOiBCb29sZWFuKHJhdy5sdWNreUJvb3N0QWN0aXZlKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVIYXJib3JQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXR0YWNoSGFyYm9yQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+IGdldFNuYXBzaG90KCksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNBVkVfS0VZLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFBhaW50Sm9iSWQsIFJvdW5kQ29uZmlnLCBSb3VuZEV2YWx1YXRpb24sIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgUEFJTlRfSk9CUyxcbiAgUElFUl9USUVSUyxcbiAgU0VBQklSRF9MVUNLWV9CT05VUyxcbiAgU0VBQklSRF9UUkVBVF9DT1NULFxufSBmcm9tICcuLi9kYXRhL2hhcmJvckRhdGEnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uU2V0U2FpbDogKCkgPT4gdm9pZDtcbiAgb25SZXNldFJvdW5kOiAoKSA9PiB2b2lkO1xuICBvbkJhdGNoQ2hhbmdlOiAoc2l6ZTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uT3BlblNob3A6ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VTaG9wOiAoKSA9PiB2b2lkO1xuICBvbkJ1eU9yRXF1aXBQYWludDogKGlkOiBQYWludEpvYklkKSA9PiB2b2lkO1xuICBvbkJ1eVBpZXI6ICh0aWVyOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRmVlZFNlYWJpcmRzOiAoKSA9PiB2b2lkO1xuICBvbkZlZWRiYWNrUHJpbWFyeTogKHdhc1N1Y2Nlc3M6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIYXJib3JIdWQge1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIHJvdW5kQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm91bmQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgbWlzc2lvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pc3Npb24tdGl0bGUnKSE7XG4gIHByaXZhdGUgbWlzc2lvblN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaXNzaW9uLXN1YicpITtcbiAgcHJpdmF0ZSBjb2luQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29pbi1jb3VudCcpITtcbiAgcHJpdmF0ZSBzaG9wQ29pbkNvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtY29pbi1jb3VudCcpITtcbiAgcHJpdmF0ZSBsdWNreVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbHVja3ktcGlsbCcpITtcbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0aXRsZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaGludCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TaG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaG9wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNhaWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNhaWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGZlZWRiYWNrT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1vdmVybGF5JykhO1xuICBwcml2YXRlIGZlZWRiYWNrQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFkZ2UnKSE7XG4gIHByaXZhdGUgZmVlZGJhY2tUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10aXRsZScpITtcbiAgcHJpdmF0ZSBmZWVkYmFja0VxdWF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWVxdWF0aW9uJykhO1xuICBwcml2YXRlIGZlZWRiYWNrQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1ib2R5JykhO1xuICBwcml2YXRlIGJ0bkZlZWRiYWNrUHJpbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZmVlZGJhY2stcHJpbWFyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2hvcE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1vdmVybGF5JykhO1xuICBwcml2YXRlIHNob3BCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtYm9keScpITtcbiAgcHJpdmF0ZSBidG5TaG9wQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3AtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJhdGNoQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXSA9IEFycmF5LmZyb20oXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5idG4tYmF0Y2gnKVxuICApO1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3M7XG4gIHByaXZhdGUgbGFzdEZlZWRiYWNrU3VjY2VzcyA9IGZhbHNlO1xuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gdHJ1ZTtcblxuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzVG91Y2gpIHtcbiAgICAgIHRoaXMudGl0bGVIaW50LnRleHRDb250ZW50ID0gJ1RhcCBvciBkcmFnIGJhcnJlbHMgZnJvbSB0aGUgZG9jayBvbnRvIHR1Z2JvYXRzJztcbiAgICB9XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRIYW5kbGVyID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgaWYgKCF0aGlzLnJlYWR5KSByZXR1cm47XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEhhbmRsZXIpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVhZHkpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TYWlsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZXRTYWlsKCkpO1xuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc2V0Um91bmQoKSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TaG9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25PcGVuU2hvcCgpKTtcbiAgICB0aGlzLmJ0blNob3BDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQ2xvc2VTaG9wKCkpO1xuICAgIHRoaXMuc2hvcE92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnNob3BPdmVybGF5KSB0aGlzLmNhbGxiYWNrcy5vbkNsb3NlU2hvcCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5GZWVkYmFja1ByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFja1ByaW1hcnkodGhpcy5sYXN0RmVlZGJhY2tTdWNjZXNzKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYmF0Y2hCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzaXplID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmJhdGNoIHx8ICcxJyk7XG4gICAgICAgIHRoaXMuc2V0QmF0Y2hBY3RpdmUoc2l6ZSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQmF0Y2hDaGFuZ2Uoc2l6ZSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0QmF0Y2hBY3RpdmUoc2l6ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iYXRjaEJ1dHRvbnMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBOdW1iZXIoYi5kYXRhc2V0LmJhdGNoKSA9PT0gc2l6ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTWlzc2lvbihyb3VuZDogUm91bmRDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kQmFkZ2UudGV4dENvbnRlbnQgPSBgUk9VTkQgJHtyb3VuZC5yb3VuZE51bWJlcn1gO1xuICAgIGlmIChyb3VuZC5tb2RlID09PSAnZXF1YWxfZ3JvdXBzJykge1xuICAgICAgdGhpcy5taXNzaW9uVGl0bGUudGV4dENvbnRlbnQgPSBgJHtyb3VuZC50b3RhbEJhcnJlbHN9IEJhcnJlbHMgXHUwMEY3ICR7cm91bmQuYm9hdENvdW50fSBUdWdib2F0c2A7XG4gICAgICB0aGlzLm1pc3Npb25TdWIudGV4dENvbnRlbnQgPVxuICAgICAgICAnTG9hZCBlcXVhbCBiYXJyZWxzIG9uIGV2ZXJ5IGJvYXQuIFBhcmsgZXhhY3QgbGVmdG92ZXJzIG9uIE92ZXJmbG93IFBpZXIhJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5taXNzaW9uVGl0bGUudGV4dENvbnRlbnQgPSBgJHtyb3VuZC50b3RhbEJhcnJlbHN9IEJhcnJlbHMgXHUyMDIyIEZpbGwgQm9hdHMgb2YgJHtyb3VuZC5ib2F0Q2FwYWNpdHl9YDtcbiAgICAgIHRoaXMubWlzc2lvblN1Yi50ZXh0Q29udGVudCA9IGBGaWxsIGZ1bGwgYm9hdHMgb2YgJHtyb3VuZC5ib2F0Q2FwYWNpdHl9LiBMZWF2ZSBleHRyYXMgZW1wdHkgJiBwYXJrIGxlZnRvdmVycyBvbiBPdmVyZmxvdyBQaWVyIWA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUNvaW5zKGNvaW5zOiBudW1iZXIsIGx1Y2t5Qm9vc3RBY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNvaW5Db3VudC50ZXh0Q29udGVudCA9IFN0cmluZyhjb2lucyk7XG4gICAgdGhpcy5zaG9wQ29pbkNvdW50LnRleHRDb250ZW50ID0gU3RyaW5nKGNvaW5zKTtcbiAgICB0aGlzLmx1Y2t5UGlsbC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgbHVja3lCb29zdEFjdGl2ZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q29udHJvbHNFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blNhaWwuZGlzYWJsZWQgPSAhZW5hYmxlZDtcbiAgICB0aGlzLmJ0blJlc2V0LmRpc2FibGVkID0gIWVuYWJsZWQ7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb25NcyA9IDI2MDApOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RmVlZGJhY2soZXZhbFJlc3VsdDogUm91bmRFdmFsdWF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0RmVlZGJhY2tTdWNjZXNzID0gZXZhbFJlc3VsdC5zdWNjZXNzO1xuICAgIHRoaXMuZmVlZGJhY2tCYWRnZS50ZXh0Q29udGVudCA9IGV2YWxSZXN1bHQuc3VjY2VzcyA/ICdGQUlSIFNIQVJFIScgOiAnU1BMQVNIISc7XG4gICAgdGhpcy5mZWVkYmFja0JhZGdlLmNsYXNzTmFtZSA9IGBmZWVkYmFjay1iYWRnZSAke2V2YWxSZXN1bHQuc3VjY2VzcyA/ICdzdWNjZXNzJyA6ICdjYXBzaXplJ31gO1xuICAgIHRoaXMuZmVlZGJhY2tUaXRsZS50ZXh0Q29udGVudCA9IGV2YWxSZXN1bHQuaGVhZGxpbmU7XG4gICAgdGhpcy5mZWVkYmFja0VxdWF0aW9uLnRleHRDb250ZW50ID0gZXZhbFJlc3VsdC5lcXVhdGlvblRleHQ7XG4gICAgdGhpcy5mZWVkYmFja0JvZHkudGV4dENvbnRlbnQgPSBldmFsUmVzdWx0LmV4cGxhbmF0aW9uO1xuICAgIHRoaXMuYnRuRmVlZGJhY2tQcmltYXJ5LnRleHRDb250ZW50ID0gZXZhbFJlc3VsdC5zdWNjZXNzID8gJ05FWFQgU0hJUE1FTlQnIDogJ1RSWSBBR0FJTic7XG4gICAgdGhpcy5idG5GZWVkYmFja1ByaW1hcnkuY2xhc3NOYW1lID0gYGJ0bi1oYXJib3IgJHtldmFsUmVzdWx0LnN1Y2Nlc3MgPyAnYnRuLXNhaWwnIDogJ2J0bi1nb2xkJ31gO1xuICAgIHRoaXMuZmVlZGJhY2tPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGhpZGVGZWVkYmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBpc1Nob3BPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5zaG9wT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIG9wZW5TaG9wKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJTaG9wKHNhdmUpO1xuICAgIHRoaXMuc2hvcE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VTaG9wKCk6IHZvaWQge1xuICAgIHRoaXMuc2hvcE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyU2hvcChzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuc2hvcENvaW5Db3VudC50ZXh0Q29udGVudCA9IFN0cmluZyhzYXZlLmNvaW5zKTtcbiAgICB0aGlzLnNob3BCb2R5LmlubmVySFRNTCA9ICcnO1xuXG4gICAgLy8gU2VjdGlvbiAxOiBUdWdib2F0IFBhaW50IEpvYnNcbiAgICBjb25zdCBwYWludFNlYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHBhaW50U2VjLmlubmVySFRNTCA9IGA8aDMgY2xhc3M9XCJzaG9wLXNlY3Rpb24tdGl0bGVcIj5UdWdib2F0IFBhaW50IEpvYnM8L2gzPmA7XG4gICAgY29uc3QgcGFpbnRHcmlkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcGFpbnRHcmlkLmNsYXNzTmFtZSA9ICdzaG9wLWdyaWQnO1xuXG4gICAgZm9yIChjb25zdCBwYWludCBvZiBQQUlOVF9KT0JTKSB7XG4gICAgICBjb25zdCBvd25lZCA9IHNhdmUudW5sb2NrZWRQYWludHMuaW5jbHVkZXMocGFpbnQuaWQpO1xuICAgICAgY29uc3QgZXF1aXBwZWQgPSBzYXZlLmVxdWlwcGVkUGFpbnQgPT09IHBhaW50LmlkO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gc2F2ZS5jb2lucyA+PSBwYWludC5jb3N0O1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdzaG9wLWNhcmQnO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNob3AtY2FyZC10b3BcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGFpbnQtc3dhdGNoXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7cGFpbnQuc3dhdGNoSGV4fTtcIj48L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNob3AtY2FyZC1uYW1lXCI+JHtwYWludC5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1jYXJkLWRlc2NcIiBzdHlsZT1cIm1hcmdpbi10b3A6NXB4O1wiPiR7cGFpbnQuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgaWYgKGVxdWlwcGVkKSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLWhhcmJvciBidG4tbmF2eSc7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdFUVVJUFBFRCc7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKG93bmVkKSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLWhhcmJvciBidG4tc2FpbCc7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdFUVVJUCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2J0bi1oYXJib3IgYnRuLWdvbGQnO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgQlVZIFx1MjAyMiAke3BhaW50LmNvc3R9YDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gIWNhbkFmZm9yZDtcbiAgICAgIH1cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQnV5T3JFcXVpcFBhaW50KHBhaW50LmlkKSk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICBwYWludEdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICAgIHBhaW50U2VjLmFwcGVuZENoaWxkKHBhaW50R3JpZCk7XG4gICAgdGhpcy5zaG9wQm9keS5hcHBlbmRDaGlsZChwYWludFNlYyk7XG5cbiAgICAvLyBTZWN0aW9uIDI6IEhhcmJvciBQaWVyIFVwZ3JhZGVzXG4gICAgY29uc3QgcGllclNlYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHBpZXJTZWMuaW5uZXJIVE1MID0gYDxoMyBjbGFzcz1cInNob3Atc2VjdGlvbi10aXRsZVwiPkhhcmJvciBQaWVyIFVwZ3JhZGVzPC9oMz5gO1xuICAgIGNvbnN0IHBpZXJHcmlkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcGllckdyaWQuY2xhc3NOYW1lID0gJ3Nob3AtZ3JpZCc7XG5cbiAgICBmb3IgKGNvbnN0IHBpZXIgb2YgUElFUl9USUVSUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlLnBpZXJUaWVyID49IHBpZXIudGllcjtcbiAgICAgIGNvbnN0IGlzTmV4dCA9IHNhdmUucGllclRpZXIgKyAxID09PSBwaWVyLnRpZXI7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBzYXZlLmNvaW5zID49IHBpZXIuY29zdDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnc2hvcC1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWNhcmQtbmFtZVwiPiR7cGllci5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLWNhcmQtZGVzY1wiIHN0eWxlPVwibWFyZ2luLXRvcDo0cHg7XCI+JHtwaWVyLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2J0bi1oYXJib3IgYnRuLW5hdnknO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBzYXZlLnBpZXJUaWVyID09PSBwaWVyLnRpZXIgPyAnQUNUSVZFIFBJRVInIDogJ1VOTE9DS0VEJztcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoaXNOZXh0KSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLWhhcmJvciBidG4tZ29sZCc7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBVTkxPQ0sgXHUyMDIyICR7cGllci5jb3N0fWA7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9ICFjYW5BZmZvcmQ7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQnV5UGllcihwaWVyLnRpZXIpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLWhhcmJvciBidG4tbmF2eSc7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGBVTkxPQ0sgUElFUiAke3BpZXIudGllciAtIDF9IEZJUlNUYDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHBpZXJHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgICBwaWVyU2VjLmFwcGVuZENoaWxkKHBpZXJHcmlkKTtcbiAgICB0aGlzLnNob3BCb2R5LmFwcGVuZENoaWxkKHBpZXJTZWMpO1xuXG4gICAgLy8gU2VjdGlvbiAzOiBGcmllbmRseSBTZWFiaXJkc1xuICAgIGNvbnN0IGJpcmRTZWMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBiaXJkU2VjLmlubmVySFRNTCA9IGA8aDMgY2xhc3M9XCJzaG9wLXNlY3Rpb24tdGl0bGVcIj5IYXJib3IgU2VhYmlyZHM8L2gzPmA7XG4gICAgY29uc3QgYmlyZENhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBiaXJkQ2FyZC5jbGFzc05hbWUgPSAnc2hvcC1jYXJkJztcbiAgICBiaXJkQ2FyZC5zdHlsZS5mbGV4RGlyZWN0aW9uID0gJ3Jvdyc7XG4gICAgYmlyZENhcmQuc3R5bGUuYWxpZ25JdGVtcyA9ICdjZW50ZXInO1xuICAgIGJpcmRDYXJkLnN0eWxlLmp1c3RpZnlDb250ZW50ID0gJ3NwYWNlLWJldHdlZW4nO1xuICAgIGJpcmRDYXJkLnN0eWxlLmZsZXhXcmFwID0gJ3dyYXAnO1xuICAgIGJpcmRDYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgc3R5bGU9XCJmbGV4OjE7IG1pbi13aWR0aDoyMDBweDtcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNob3AtY2FyZC1uYW1lXCI+RmVlZCBGcmllbmRseSBTZWFndWxscyAoRmVkOiAke3NhdmUuc2VhYmlyZHNGZWR9KTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2hvcC1jYXJkLWRlc2NcIj5Ub3NzIGJvbnVzIGNhcmdvIHNuYWNrcyB0byB0aGUgaGFyYm9yIGd1bGxzISBTdW1tb25zIGEgam95ZnVsIGZsb2NrIGFuZCBncmFudHMgYSArJHtTRUFCSVJEX0xVQ0tZX0JPTlVTfSBHb2xkIENvaW4gTHVja3kgVGlkZSBCb29zdCBvbiB5b3VyIG5leHQgZGlzcGF0Y2guPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgY29uc3QgYmlyZEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGJpcmRCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIGJpcmRCdG4uc3R5bGUud2lkdGggPSAnYXV0byc7XG4gICAgYmlyZEJ0bi5zdHlsZS5taW5XaWR0aCA9ICcxNTBweCc7XG4gICAgaWYgKHNhdmUubHVja3lCb29zdEFjdGl2ZSkge1xuICAgICAgYmlyZEJ0bi5jbGFzc05hbWUgPSAnYnRuLWhhcmJvciBidG4tbmF2eSc7XG4gICAgICBiaXJkQnRuLnRleHRDb250ZW50ID0gJ0JPT1NUIFJFQURZISc7XG4gICAgICBiaXJkQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgYmlyZEJ0bi5jbGFzc05hbWUgPSAnYnRuLWhhcmJvciBidG4tc2FpbCc7XG4gICAgICBiaXJkQnRuLnRleHRDb250ZW50ID0gYEZFRUQgXHUyMDIyICR7U0VBQklSRF9UUkVBVF9DT1NUfWA7XG4gICAgICBiaXJkQnRuLmRpc2FibGVkID0gc2F2ZS5jb2lucyA8IFNFQUJJUkRfVFJFQVRfQ09TVDtcbiAgICAgIGJpcmRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkZlZWRTZWFiaXJkcygpKTtcbiAgICB9XG4gICAgYmlyZENhcmQuYXBwZW5kQ2hpbGQoYmlyZEJ0bik7XG4gICAgYmlyZFNlYy5hcHBlbmRDaGlsZChiaXJkQ2FyZCk7XG4gICAgdGhpcy5zaG9wQm9keS5hcHBlbmRDaGlsZChiaXJkU2VjKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNFWixNQUFNLGFBQTRCO0FBQUEsSUFDdkM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtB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
