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

  // ../tmp/pf-build-phaser-shim-BdNIk4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-BdNIk4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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

  // src/scenes/FactoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/mathOrders.ts
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function generateOrder(orderNumber) {
    let factorA;
    let factorB;
    if (orderNumber === 1) {
      factorA = 24;
      factorB = 36;
    } else if (orderNumber === 2) {
      factorA = 14;
      factorB = 25;
    } else if (orderNumber <= 4) {
      factorA = randInt(1, 3) * 10 + randInt(2, 6);
      factorB = randInt(1, 3) * 10 + randInt(2, 6);
    } else if (orderNumber <= 7) {
      factorA = randInt(2, 5) * 10 + randInt(2, 8);
      factorB = randInt(2, 5) * 10 + randInt(2, 8);
    } else {
      factorA = randInt(3, 8) * 10 + randInt(2, 9);
      factorB = randInt(3, 8) * 10 + randInt(2, 9);
    }
    const topOnes = factorA % 10;
    const topTens = factorA - topOnes;
    const leftOnes = factorB % 10;
    const leftTens = factorB - leftOnes;
    const partials = {
      tt: topTens * leftTens,
      ot: topOnes * leftTens,
      to: topTens * leftOnes,
      oo: topOnes * leftOnes
    };
    return {
      orderNumber,
      factorA,
      factorB,
      topTens,
      topOnes,
      leftTens,
      leftOnes,
      partials,
      total: factorA * factorB
    };
  }
  function getBoxEquation(order, box) {
    switch (box) {
      case "tt":
        return `${order.topTens} \xD7 ${order.leftTens}`;
      case "ot":
        return `${order.topOnes} \xD7 ${order.leftTens}`;
      case "to":
        return `${order.topTens} \xD7 ${order.leftOnes}`;
      case "oo":
        return `${order.topOnes} \xD7 ${order.leftOnes}`;
    }
  }
  function getRailHint(slot, entered, expected, factor) {
    if ((slot === "topTens" || slot === "leftTens") && entered * 10 === expected) {
      return `Place value check: ${entered} tens = ${expected} (from ${factor})!`;
    }
    if (slot === "topTens" || slot === "leftTens") {
      return `Split ${factor} into tens + ones: the tens part is ${expected}.`;
    }
    return `Split ${factor} into tens + ones: the ones part is ${expected}.`;
  }

  // src/scenes/FactoryScene.ts
  var BOX_COLORS = {
    tt: { fill: 805486, border: 3718648, label: "TENS \xD7 TENS" },
    ot: { fill: 413243, border: 3462041, label: "ONES \xD7 TENS" },
    to: { fill: 7877903, border: 16498468, label: "TENS \xD7 ONES" },
    oo: { fill: 8591427, border: 16020150, label: "ONES \xD7 ONES" }
  };
  var RAIL_ORDER = ["topTens", "topOnes", "leftTens", "leftOnes"];
  var BOX_ORDER = ["tt", "ot", "to", "oo"];
  var FactoryScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Game state
    screen = "title";
    score = 0;
    bestScore = 0;
    lives = 3;
    maxLives = 3;
    streak = 0;
    maxStreak = 0;
    cratesShipped = 0;
    phase = "rails";
    order = generateOrder(1);
    activeSlot = "topTens";
    inputBuffer = "";
    railValues = {
      topTens: null,
      topOnes: null,
      leftTens: null,
      leftOnes: null
    };
    railLocked = {
      topTens: false,
      topOnes: false,
      leftTens: false,
      leftOnes: false
    };
    boxValues = {
      tt: null,
      ot: null,
      to: null,
      oo: null
    };
    mismatchedBoxes = [];
    mismatchShake = 0;
    boxExpandAnim = 0;
    // 0 -> 1 when rails lock
    weldTimer = 0;
    weldMatched = false;
    launchTimer = 0;
    jam = { active: false, progress: 0, timeLeft: 0, maxTime: 13 };
    powerUps = { overclock: 1, magnet: 2, shield: 1 };
    buffs = { overclockCratesLeft: 0, shieldActive: false };
    coachMessage = "Split 24 into tens and ones along the Top Rail.";
    coachTone = "info";
    simClock = 0;
    conveyorOffset = 0;
    isPaused = false;
    ordersUntilJam = 2;
    // Display objects
    floorTile;
    beltGfx;
    bayGfx;
    fxGfx;
    leftArm;
    rightArm;
    crateSprite;
    jamSprite;
    jamLabel;
    railTexts;
    railSubTexts;
    railPlusTexts;
    boxEqTexts;
    boxValTexts;
    sumPromptText;
    sumValText;
    layout;
    sparks = [];
    floatingTexts = [];
    leftArmPos = { x: 0, y: 0, rot: 0 };
    rightArmPos = { x: 0, y: 0, rot: Math.PI };
    lastSwipeMs = 0;
    jamPointerDown = false;
    onResizeBound;
    constructor() {
      super({ key: "FactoryScene" });
    }
    attachAudio(audio, savedBestScore) {
      this.audio = audio;
      this.bestScore = savedBestScore;
    }
    preload() {
      this.load.image("factory_floor", "assets/backgrounds/factory_floor.png");
      this.load.image("robotic_arm", "assets/sprites/robotic_arm.png");
      this.load.image("crate_completed", "assets/sprites/crate_completed.png");
      this.load.image("jam_gear", "assets/sprites/jam_gear.png");
      this.load.image("powerup_overclock", "assets/sprites/powerup_overclock.png");
      this.load.image("powerup_magnet", "assets/sprites/powerup_magnet.png");
      this.load.image("powerup_shield", "assets/sprites/powerup_shield.png");
    }
    create() {
      this.sparks = [];
      this.floatingTexts = [];
      this.simClock = 0;
      this.conveyorOffset = 0;
      this.isPaused = false;
      const w = this.scale.width;
      const h = this.scale.height;
      this.floorTile = this.add.tileSprite(0, 0, w, h, "factory_floor").setOrigin(0, 0);
      this.floorTile.setTint(10465991);
      this.floorTile.setTileScale(0.38, 0.38);
      this.beltGfx = this.add.graphics();
      this.bayGfx = this.add.graphics();
      const fontFamily = '"Chakra Petch", sans-serif';
      this.railTexts = {
        topTens: this.add.text(0, 0, "?", { fontFamily, fontSize: "24px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5),
        topOnes: this.add.text(0, 0, "?", { fontFamily, fontSize: "24px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5),
        leftTens: this.add.text(0, 0, "?", { fontFamily, fontSize: "24px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5),
        leftOnes: this.add.text(0, 0, "?", { fontFamily, fontSize: "24px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5)
      };
      this.railSubTexts = {
        topTens: this.add.text(0, 0, "TENS", { fontFamily, fontSize: "10px", fontStyle: "bold", color: "#7dd3fc" }).setOrigin(0.5),
        topOnes: this.add.text(0, 0, "ONES", { fontFamily, fontSize: "10px", fontStyle: "bold", color: "#6ee7b7" }).setOrigin(0.5),
        leftTens: this.add.text(0, 0, "TENS", { fontFamily, fontSize: "10px", fontStyle: "bold", color: "#7dd3fc" }).setOrigin(0.5),
        leftOnes: this.add.text(0, 0, "ONES", { fontFamily, fontSize: "10px", fontStyle: "bold", color: "#fcd34d" }).setOrigin(0.5)
      };
      this.railPlusTexts = {
        top: this.add.text(0, 0, "+", { fontFamily, fontSize: "22px", fontStyle: "bold", color: "#38bdf8" }).setOrigin(0.5),
        left: this.add.text(0, 0, "+", { fontFamily, fontSize: "22px", fontStyle: "bold", color: "#38bdf8" }).setOrigin(0.5)
      };
      this.boxEqTexts = {
        tt: this.add.text(0, 0, "", { fontFamily, fontSize: "15px", fontStyle: "bold", color: "#bae6fd" }).setOrigin(0.5),
        ot: this.add.text(0, 0, "", { fontFamily, fontSize: "14px", fontStyle: "bold", color: "#a7f3d0" }).setOrigin(0.5),
        to: this.add.text(0, 0, "", { fontFamily, fontSize: "14px", fontStyle: "bold", color: "#fde68a" }).setOrigin(0.5),
        oo: this.add.text(0, 0, "", { fontFamily, fontSize: "13px", fontStyle: "bold", color: "#fbcfe8" }).setOrigin(0.5)
      };
      this.boxValTexts = {
        tt: this.add.text(0, 0, "", { fontFamily, fontSize: "30px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5),
        ot: this.add.text(0, 0, "", { fontFamily, fontSize: "24px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5),
        to: this.add.text(0, 0, "", { fontFamily, fontSize: "24px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5),
        oo: this.add.text(0, 0, "", { fontFamily, fontSize: "20px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5)
      };
      this.crateSprite = this.add.image(0, 0, "crate_completed").setVisible(false).setDepth(15);
      this.sumPromptText = this.add.text(0, 0, "", {
        fontFamily,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#bae6fd",
        stroke: "#07101d",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(18).setVisible(false);
      this.sumValText = this.add.text(0, 0, "", {
        fontFamily,
        fontSize: "38px",
        fontStyle: "bold",
        color: "#fde047",
        stroke: "#07101d",
        strokeThickness: 6
      }).setOrigin(0.5).setDepth(18).setVisible(false);
      this.leftArm = this.add.image(0, 0, "robotic_arm").setOrigin(0.14, 0.5).setDepth(20);
      this.rightArm = this.add.image(0, 0, "robotic_arm").setOrigin(0.14, 0.5).setDepth(20);
      this.jamSprite = this.add.image(0, 0, "jam_gear").setDepth(24).setVisible(false).setInteractive({ useHandCursor: true });
      this.jamLabel = this.add.text(0, 0, "JAM! TAP / SWIPE", {
        fontFamily,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fef08a",
        backgroundColor: "#991b1b",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setDepth(25).setVisible(false);
      this.fxGfx = this.add.graphics().setDepth(30);
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.isPaused) return;
        if (this.jam.active) {
          const dist = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, this.jamSprite.x, this.jamSprite.y);
          if (dist <= this.jamSprite.displayWidth * 0.72) {
            this.jamPointerDown = true;
            this.hitBeltJam(22, pointer.x, pointer.y);
            return;
          }
        }
        this.handleCanvasTap(pointer.x, pointer.y);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || this.isPaused || !this.jam.active) return;
        if (!pointer.isDown && !this.jamPointerDown) return;
        const dist = import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, this.jamSprite.x, this.jamSprite.y);
        const now = performance.now();
        if (dist <= this.jamSprite.displayWidth * 0.75 && now - this.lastSwipeMs > 120) {
          this.lastSwipeMs = now;
          this.hitBeltJam(18, pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", () => {
        this.jamPointerDown = false;
      });
      this.computeLayout();
      this.resetArmsToRest();
      this.drawScene();
      this.onResizeBound = () => {
        this.computeLayout();
        this.drawScene();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.eventsBus.emit("ready");
      this.emitSnapshot();
    }
    startNewShift() {
      this.screen = "playing";
      this.score = 0;
      this.lives = this.maxLives;
      this.streak = 0;
      this.maxStreak = 0;
      this.cratesShipped = 0;
      this.powerUps = { overclock: 1, magnet: 2, shield: 1 };
      this.buffs = { overclockCratesLeft: 0, shieldActive: false };
      this.jam = { active: false, progress: 0, timeLeft: 0, maxTime: 13 };
      this.ordersUntilJam = 2;
      this.isPaused = false;
      this.loadOrder(1);
      this.audio?.unlockAndStartBgm();
      this.audio?.play("snap");
      this.emitSnapshot();
    }
    loadOrder(orderNum) {
      this.order = generateOrder(orderNum);
      this.phase = "rails";
      this.activeSlot = "topTens";
      this.inputBuffer = "";
      this.railValues = { topTens: null, topOnes: null, leftTens: null, leftOnes: null };
      this.railLocked = { topTens: false, topOnes: false, leftTens: false, leftOnes: false };
      this.boxValues = { tt: null, ot: null, to: null, oo: null };
      this.mismatchedBoxes = [];
      this.mismatchShake = 0;
      this.boxExpandAnim = 0;
      this.weldTimer = 0;
      this.launchTimer = 0;
      this.crateSprite.setVisible(false);
      this.sumPromptText.setVisible(false);
      this.sumValText.setVisible(false);
      this.setCoach(`Step 1: Split ${this.order.factorA} into tens + ones on the Top Rail.`, "info");
      this.computeLayout();
      this.emitSnapshot();
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: this.lives,
        maxLives: this.maxLives,
        streak: this.streak,
        maxStreak: this.maxStreak,
        cratesShipped: this.cratesShipped,
        phase: this.phase,
        order: this.order,
        activeSlot: this.activeSlot,
        inputBuffer: this.inputBuffer,
        railValues: { ...this.railValues },
        railLocked: { ...this.railLocked },
        boxValues: { ...this.boxValues },
        mismatchedBoxes: [...this.mismatchedBoxes],
        jam: { ...this.jam },
        powerUps: { ...this.powerUps },
        buffs: { ...this.buffs },
        coachMessage: this.coachMessage,
        coachTone: this.coachTone,
        player: { x: Math.round(this.leftArmPos.x), y: Math.round(this.leftArmPos.y) }
      };
    }
    emitSnapshot() {
      this.eventsBus.emit("state", this.getSnapshot());
    }
    setCoach(msg, tone) {
      this.coachMessage = msg;
      this.coachTone = tone;
    }
    // ==================== INPUT ACTIONS ====================
    inputDigit(digit) {
      if (this.screen !== "playing" || this.isPaused) return;
      if (this.phase === "welding" || this.phase === "launching") return;
      const maxLen = this.phase === "rails" ? 2 : 4;
      if (this.inputBuffer.length >= maxLen) return;
      if (this.inputBuffer === "0") {
        this.inputBuffer = digit;
      } else {
        this.inputBuffer += digit;
      }
      this.audio?.play("click");
      this.emitSnapshot();
    }
    inputBackspace() {
      if (this.screen !== "playing" || this.isPaused) return;
      if (this.inputBuffer.length > 0) {
        this.inputBuffer = this.inputBuffer.slice(0, -1);
        this.audio?.play("click", 0.85);
        this.emitSnapshot();
      }
    }
    selectSlot(slot) {
      if (this.screen !== "playing" || this.isPaused) return;
      if (this.phase === "rails" && RAIL_ORDER.includes(slot)) {
        const rSlot = slot;
        if (this.railLocked[rSlot]) return;
        this.activeSlot = rSlot;
        this.inputBuffer = this.railValues[rSlot] !== null ? String(this.railValues[rSlot]) : "";
        this.audio?.play("click", 1.1);
        this.emitSnapshot();
      } else if (this.phase === "boxes" && BOX_ORDER.includes(slot)) {
        const bSlot = slot;
        if (BOX_ORDER.includes(this.activeSlot) && this.inputBuffer !== "") {
          this.boxValues[this.activeSlot] = parseInt(this.inputBuffer, 10);
        }
        this.activeSlot = bSlot;
        this.inputBuffer = this.boxValues[bSlot] !== null ? String(this.boxValues[bSlot]) : "";
        this.audio?.play("click", 1.1);
        this.emitSnapshot();
      }
    }
    confirmCurrentInput() {
      if (this.screen !== "playing" || this.isPaused) return;
      if (this.jam.active) {
        this.hitBeltJam(25, this.jamSprite.x, this.jamSprite.y);
        return;
      }
      if (this.phase === "rails") {
        this.confirmRailSlot();
      } else if (this.phase === "boxes") {
        this.confirmBoxSlot();
      } else if (this.phase === "summing") {
        this.confirmFinalSum();
      }
    }
    triggerPrimaryAction() {
      if (this.screen !== "playing" || this.isPaused) return;
      if (this.jam.active) {
        this.hitBeltJam(26, this.jamSprite.x, this.jamSprite.y);
        return;
      }
      if (this.phase === "rails") {
        this.confirmRailSlot();
      } else if (this.phase === "boxes") {
        if (BOX_ORDER.includes(this.activeSlot) && this.inputBuffer !== "") {
          this.boxValues[this.activeSlot] = parseInt(this.inputBuffer, 10);
          this.inputBuffer = "";
        }
        if (this.areAllBoxesFilled()) {
          this.triggerSummingPress();
        } else {
          this.setCoach("Fill all 4 proportional sub-modules before firing the Summing Press!", "warn");
          this.audio?.play("weld_fail", 1.1);
          this.emitSnapshot();
        }
      } else if (this.phase === "summing") {
        this.confirmFinalSum();
      }
    }
    confirmRailSlot() {
      if (this.inputBuffer === "") return;
      const slot = this.activeSlot;
      const val = parseInt(this.inputBuffer, 10);
      const expected = this.order[slot];
      const factor = slot.startsWith("top") ? this.order.factorA : this.order.factorB;
      if (val === expected) {
        this.railValues[slot] = val;
        this.railLocked[slot] = true;
        this.inputBuffer = "";
        this.audio?.play("snap");
        const pt = this.getSlotCenter(slot);
        this.spawnSparks(pt.x, pt.y, 12, 3718648);
        const next = RAIL_ORDER.find((r) => !this.railLocked[r]);
        if (next) {
          this.activeSlot = next;
          const nextFactor = next.startsWith("top") ? this.order.factorA : this.order.factorB;
          const sideLabel = next.startsWith("top") ? "Top Rail" : "Left Rail";
          this.setCoach(`Locked ${val}! Now enter the ${next.endsWith("Tens") ? "tens" : "ones"} part of ${nextFactor} on the ${sideLabel}.`, "success");
        } else {
          this.phase = "boxes";
          this.boxExpandAnim = 0;
          this.activeSlot = "tt";
          this.inputBuffer = "";
          this.setCoach(`Rails locked! Fill all 4 partial products, then fire the WELD PRESS.`, "success");
        }
      } else {
        this.audio?.play("weld_fail", 1.15);
        const pt = this.getSlotCenter(slot);
        this.spawnSparks(pt.x, pt.y, 10, 16281969);
        this.setCoach(getRailHint(slot, val, expected, factor), "warn");
        this.inputBuffer = "";
      }
      this.emitSnapshot();
    }
    confirmBoxSlot() {
      const slot = this.activeSlot;
      if (this.inputBuffer !== "") {
        this.boxValues[slot] = parseInt(this.inputBuffer, 10);
        this.mismatchedBoxes = this.mismatchedBoxes.filter((b) => b !== slot);
        this.inputBuffer = "";
        this.audio?.play("snap", 0.95);
      }
      const nextMismatch = this.mismatchedBoxes[0];
      if (nextMismatch) {
        this.activeSlot = nextMismatch;
        this.inputBuffer = "";
        this.emitSnapshot();
        return;
      }
      const idx = BOX_ORDER.indexOf(slot);
      const nextEmpty = BOX_ORDER.slice(idx + 1).find((b) => this.boxValues[b] === null) ?? BOX_ORDER.find((b) => this.boxValues[b] === null);
      if (nextEmpty) {
        this.activeSlot = nextEmpty;
        this.inputBuffer = "";
        this.setCoach(`Set ${getBoxEquation(this.order, nextEmpty)} in the highlighted module.`, "info");
      } else {
        this.setCoach("All 4 modules loaded! Hit WELD & SUM PRESS (or press Enter) to weld!", "success");
        this.triggerSummingPress();
        return;
      }
      this.emitSnapshot();
    }
    areAllBoxesFilled() {
      return BOX_ORDER.every((b) => this.boxValues[b] !== null);
    }
    triggerSummingPress() {
      this.phase = "welding";
      this.weldTimer = 0.65;
      const wrong = BOX_ORDER.filter((b) => this.boxValues[b] !== this.order.partials[b]);
      this.weldMatched = wrong.length === 0;
      this.mismatchedBoxes = wrong;
      if (this.weldMatched) {
        this.audio?.play("weld_ok");
        this.setCoach("WELDING FLUSH! All four partial products match!", "success");
        this.spawnSparks(this.layout.splitX, this.layout.splitY, 26, 3718648);
      } else {
        this.audio?.play("weld_fail");
        this.mismatchShake = 0.55;
        this.streak = 0;
        for (const b of wrong) {
          const pt = this.getSlotCenter(b);
          this.spawnSparks(pt.x, pt.y, 18, 16347926);
        }
        const eq = getBoxEquation(this.order, wrong[0]);
        this.setCoach(`MISMATCH! Module ${eq} physically refused to weld flush \u2014 fix highlighted region!`, "warn");
      }
      this.emitSnapshot();
    }
    confirmFinalSum() {
      if (this.inputBuffer === "") return;
      const val = parseInt(this.inputBuffer, 10);
      if (val === this.order.total) {
        this.launchCompletedCrate();
      } else {
        this.audio?.play("weld_fail", 1.05);
        this.spawnSparks(this.layout.gridX + this.layout.gridW / 2, this.layout.gridY + this.layout.gridH / 2, 16, 16281969);
        const p = this.order.partials;
        this.setCoach(`Not quite ${val}! Add ${p.tt} + ${p.ot} + ${p.to} + ${p.oo} carefully.`, "warn");
        this.inputBuffer = "";
        this.emitSnapshot();
      }
    }
    launchCompletedCrate() {
      this.phase = "launching";
      this.launchTimer = 1.15;
      this.cratesShipped += 1;
      this.streak += 1;
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;
      const basePts = 150 + this.order.orderNumber * 20;
      const streakMult = Math.min(4, 1 + Math.floor((this.streak - 1) / 2));
      const overclockMult = this.buffs.overclockCratesLeft > 0 ? 2 : 1;
      const earned = basePts * streakMult * overclockMult;
      this.score += earned;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.eventsBus.emit("bestScore", this.bestScore);
      }
      if (this.buffs.overclockCratesLeft > 0) {
        this.buffs.overclockCratesLeft -= 1;
      }
      let bonusMsg = "";
      if (this.streak > 0 && this.streak % 3 === 0) {
        this.powerUps.overclock += 1;
        bonusMsg = " +1 OVERCLOCK!";
      } else if (this.cratesShipped % 2 === 0) {
        this.powerUps.magnet += 1;
        bonusMsg = " +1 MAGNET!";
      }
      const cx = this.layout.gridX + this.layout.gridW / 2;
      const cy = this.layout.gridY + this.layout.gridH / 2;
      this.crateSprite.setPosition(cx, cy);
      const targetScale = Math.min(this.layout.gridW, this.layout.gridH) / 340;
      this.crateSprite.setScale(targetScale).setVisible(true).setAlpha(1);
      this.sumPromptText.setVisible(false);
      this.sumValText.setVisible(false);
      this.audio?.play("launch");
      this.spawnSparks(cx, cy, 30, 3462041);
      this.spawnFloatingText(cx, cy - 30, `+${earned}${overclockMult > 1 ? " (2\xD7 OVERCLOCK!)" : ""}`, "#fde047");
      this.setCoach(`CRATE SHIPPED! ${this.order.factorA} \xD7 ${this.order.factorB} = ${this.order.total}!${bonusMsg}`, "success");
      this.emitSnapshot();
    }
    // ==================== POWER-UPS & BELT JAMS ====================
    usePowerUp(type) {
      if (this.screen !== "playing" || this.isPaused) return;
      if (this.powerUps[type] <= 0) return;
      if (type === "overclock") {
        this.powerUps.overclock -= 1;
        this.buffs.overclockCratesLeft += 2;
        this.audio?.play("powerup");
        this.spawnSparks(this.layout.gridX + this.layout.gridW / 2, this.layout.gridY + this.layout.gridH / 2, 24, 16498468);
        this.setCoach("OVERCLOCK ACTIVE! 2\xD7 score on the next 2 crates!", "success");
        this.emitSnapshot();
      } else if (type === "shield") {
        if (this.buffs.shieldActive) {
          this.setCoach("Shield Generator is already active on the conveyor!", "info");
          this.emitSnapshot();
          return;
        }
        this.powerUps.shield -= 1;
        this.buffs.shieldActive = true;
        this.audio?.play("powerup", 1.15);
        if (this.jam.active) {
          this.clearBeltJam(true);
        } else {
          this.setCoach("SHIELD GENERATOR ONLINE! Next Belt Jam will be vaporized.", "success");
        }
        this.emitSnapshot();
      } else if (type === "magnet") {
        if (this.phase === "welding" || this.phase === "launching") return;
        this.powerUps.magnet -= 1;
        this.audio?.play("powerup", 1.25);
        if (this.phase === "rails") {
          const slot = this.activeSlot;
          this.inputBuffer = String(this.order[slot]);
          this.confirmRailSlot();
        } else if (this.phase === "boxes") {
          const slot = this.mismatchedBoxes[0] ?? this.activeSlot;
          this.activeSlot = slot;
          this.inputBuffer = String(this.order.partials[slot]);
          const pt = this.getSlotCenter(slot);
          this.spawnSparks(pt.x, pt.y, 18, 2282478);
          this.confirmBoxSlot();
        } else if (this.phase === "summing") {
          this.inputBuffer = String(this.order.total);
          this.confirmFinalSum();
        }
      }
    }
    triggerBeltJam() {
      if (this.screen !== "playing" || this.jam.active) return;
      if (this.buffs.shieldActive) {
        this.buffs.shieldActive = false;
        this.score += 100;
        this.audio?.play("jam_clear");
        const jx = this.layout.gridX + this.layout.gridW + 30;
        const jy = this.layout.beltY;
        this.spawnSparks(jx, jy, 26, 3462041);
        this.spawnFloatingText(jx - 40, jy - 30, "SHIELD BLOCKED JAM! +100", "#34d399");
        this.setCoach("Shield Generator vaporized an incoming Belt Jam! (+100)", "success");
        this.emitSnapshot();
        return;
      }
      this.jam = { active: true, progress: 0, timeLeft: 13, maxTime: 13 };
      this.audio?.play("jam_alarm");
      this.setCoach("BELT JAM DETECTED! Tap or swipe the jammed gear (or press SPACE) to reset pressure!", "warn");
      this.emitSnapshot();
    }
    hitBeltJam(amount, fxX, fxY) {
      if (!this.jam.active) return;
      this.jam.progress = Math.min(100, this.jam.progress + amount);
      this.audio?.play("jam_tap");
      const sx = fxX ?? this.jamSprite.x;
      const sy = fxY ?? this.jamSprite.y;
      this.spawnSparks(sx, sy, 10, 16498468);
      this.jamSprite.setScale(this.jamSprite.scaleX * 0.9);
      if (navigator.vibrate) {
        try {
          navigator.vibrate(12);
        } catch {
        }
      }
      if (this.jam.progress >= 100) {
        this.clearBeltJam(false);
      } else {
        this.emitSnapshot();
      }
    }
    clearBeltJam(viaShield) {
      this.jam.active = false;
      this.jam.progress = 0;
      this.jamSprite.setVisible(false);
      this.jamLabel.setVisible(false);
      const bonus = viaShield ? 100 : 75;
      this.score += bonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.eventsBus.emit("bestScore", this.bestScore);
      }
      this.powerUps.shield = Math.min(3, this.powerUps.shield + (viaShield ? 0 : 1));
      this.audio?.play("jam_clear");
      this.spawnSparks(this.jamSprite.x, this.jamSprite.y, 24, 3462041);
      this.spawnFloatingText(this.jamSprite.x - 30, this.jamSprite.y - 35, `PRESSURE RESET! +${bonus}`, "#34d399");
      this.setCoach(`Belt Jam cleared! +${bonus} pts & +1 Shield module.`, "success");
      this.emitSnapshot();
    }
    // ==================== SIMULATION & UPDATE ====================
    setPaused(paused) {
      this.isPaused = paused;
    }
    stepSim(seconds) {
      const dt = Math.min(Math.max(seconds, 0), 0.1);
      let remaining = seconds;
      while (remaining > 0) {
        const step = Math.min(remaining, 0.05);
        this.advanceLogic(step);
        remaining -= step;
      }
      this.drawScene();
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.advanceLogic(dt);
      this.drawScene();
    }
    advanceLogic(dt) {
      this.simClock += dt;
      const beltSpeed = this.jam.active ? 0 : this.phase === "launching" ? 420 : this.buffs.overclockCratesLeft > 0 ? 75 : 42;
      this.conveyorOffset = (this.conveyorOffset + beltSpeed * dt) % 48;
      if (this.phase !== "rails" && this.boxExpandAnim < 1) {
        this.boxExpandAnim = Math.min(1, this.boxExpandAnim + dt * 3.6);
      }
      if (this.mismatchShake > 0) {
        this.mismatchShake = Math.max(0, this.mismatchShake - dt);
      }
      if (this.phase === "welding") {
        this.weldTimer -= dt;
        if (this.weldTimer <= 0) {
          if (this.weldMatched) {
            this.phase = "summing";
            this.activeSlot = "sum";
            this.inputBuffer = "";
            const p = this.order.partials;
            this.setCoach(`Weld flush! Now add all 4 parts: ${p.tt} + ${p.ot} + ${p.to} + ${p.oo} = ?`, "success");
          } else {
            this.phase = "boxes";
            this.activeSlot = this.mismatchedBoxes[0] ?? "tt";
            this.inputBuffer = "";
          }
          this.emitSnapshot();
        }
      }
      if (this.phase === "launching") {
        this.launchTimer -= dt;
        const progress = 1 - Math.max(0, this.launchTimer) / 1.15;
        const startX = this.layout.gridX + this.layout.gridW / 2;
        const endX = this.layout.playW + 180;
        const eased = progress * progress;
        this.crateSprite.x = import_phaser.default.Math.Linear(startX, endX, eased);
        this.crateSprite.y = this.layout.gridY + this.layout.gridH / 2;
        if (this.launchTimer <= 0) {
          this.ordersUntilJam -= 1;
          this.loadOrder(this.order.orderNumber + 1);
          if (this.ordersUntilJam <= 0) {
            this.ordersUntilJam = 2;
            this.triggerBeltJam();
          }
        }
      }
      if (this.screen === "playing" && this.jam.active) {
        this.jam.timeLeft -= dt;
        if (this.jam.timeLeft <= 0) {
          this.jam.active = false;
          this.jamSprite.setVisible(false);
          this.jamLabel.setVisible(false);
          this.lives = Math.max(0, this.lives - 1);
          this.streak = 0;
          this.audio?.play("weld_fail", 0.8);
          if (this.lives <= 0) {
            this.screen = "gameover";
            this.setCoach("Conveyor Integrity depleted! Shift complete.", "warn");
          } else {
            this.setCoach("Belt Jam overheated! -1 Integrity. Emergency pressure reset engaged.", "warn");
          }
          this.emitSnapshot();
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
        } else {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vx *= 0.94;
          s.vy *= 0.94;
        }
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.textObj.y += ft.vy * dt;
        ft.textObj.setAlpha(Math.max(0, ft.life / ft.maxLife));
        if (ft.life <= 0) {
          ft.textObj.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
      this.updateRoboticArms(dt);
    }
    updateRoboticArms(dt) {
      const L = this.layout;
      const armScale = import_phaser.default.Math.Clamp(L.bayW / 820, 0.34, 0.56);
      const armReach = 340 * armScale;
      const baseLX = Math.max(-24, L.bayX - armReach * 0.68);
      const baseLY = L.gridY + L.gridH * 0.42;
      const baseRX = Math.min(L.playW + 24, L.bayX + L.bayW + armReach * 0.68);
      const baseRY = L.gridY + L.gridH * 0.52;
      let targetLX = baseLX;
      let targetLY = baseLY;
      let targetLRot = 0;
      let targetRX = baseRX;
      let targetRY = baseRY;
      let targetRRot = Math.PI;
      if (this.screen === "title") {
        targetLRot = Math.sin(this.simClock * 1.3) * 0.22;
        targetRRot = Math.PI - Math.sin(this.simClock * 1.1 + 1) * 0.22;
      } else if (this.phase === "welding") {
        const recoil = !this.weldMatched && this.weldTimer < 0.4 ? -45 : 0;
        targetLX = L.bayX - 18 + recoil;
        targetLY = L.splitY;
        targetLRot = 0;
        targetRX = L.bayX + L.bayW + 18 - recoil;
        targetRY = L.splitY;
        targetRRot = Math.PI;
      } else if (this.jam.active) {
        targetRX = this.jamSprite.x + armReach * 0.72;
        targetRY = this.jamSprite.y;
        targetRRot = Math.PI + Math.sin(this.simClock * 18) * 0.1;
      } else if (this.phase === "rails" || this.phase === "boxes") {
        const pt = this.getSlotCenter(this.activeSlot);
        if (pt.x <= L.gridX + L.gridW * 0.55) {
          targetLRot = import_phaser.default.Math.Clamp(Math.atan2(pt.y - baseLY, pt.x - baseLX), -0.55, 0.55);
          targetLY = import_phaser.default.Math.Linear(baseLY, pt.y, 0.45);
        } else {
          targetRRot = Math.atan2(pt.y - baseRY, pt.x - baseRX);
          targetRY = import_phaser.default.Math.Linear(baseRY, pt.y, 0.45);
        }
      }
      const lerp = Math.min(1, dt * (this.buffs.overclockCratesLeft > 0 ? 14 : 9));
      this.leftArmPos.x = import_phaser.default.Math.Linear(this.leftArmPos.x, targetLX, lerp);
      this.leftArmPos.y = import_phaser.default.Math.Linear(this.leftArmPos.y, targetLY, lerp);
      this.leftArmPos.rot = import_phaser.default.Math.Angle.RotateTo(this.leftArmPos.rot, targetLRot, dt * 6);
      this.rightArmPos.x = import_phaser.default.Math.Linear(this.rightArmPos.x, targetRX, lerp);
      this.rightArmPos.y = import_phaser.default.Math.Linear(this.rightArmPos.y, targetRY, lerp);
      this.rightArmPos.rot = import_phaser.default.Math.Angle.RotateTo(this.rightArmPos.rot, targetRRot, dt * 6);
      this.leftArm.setPosition(this.leftArmPos.x, this.leftArmPos.y).setRotation(this.leftArmPos.rot).setScale(armScale);
      this.rightArm.setPosition(this.rightArmPos.x, this.rightArmPos.y).setRotation(this.rightArmPos.rot).setScale(armScale);
    }
    resetArmsToRest() {
      const L = this.layout;
      const armScale = import_phaser.default.Math.Clamp(L.bayW / 820, 0.34, 0.56);
      const armReach = 340 * armScale;
      this.leftArmPos = { x: Math.max(-24, L.bayX - armReach * 0.68), y: L.gridY + L.gridH * 0.42, rot: 0 };
      this.rightArmPos = { x: Math.min(L.playW + 24, L.bayX + L.bayW + armReach * 0.68), y: L.gridY + L.gridH * 0.52, rot: Math.PI };
    }
    // ==================== LAYOUT & RENDERING ====================
    computeLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.floorTile.setSize(w, h);
      const isCompactPhone = h <= 460;
      const consoleReserve = this.screen === "playing" ? isCompactPhone ? 236 : w <= 900 ? 230 : Math.min(288, Math.max(222, w * 0.25)) : 0;
      const playW = Math.max(300, w - consoleReserve);
      const topSafe = isCompactPhone ? 48 : 68;
      const bottomSafe = isCompactPhone ? 40 : 54;
      const availH = Math.max(180, h - topSafe - bottomSafe);
      const availW = Math.max(240, playW - 44);
      const bayW = Math.min(availW * 0.88, availH * 1.24, 580);
      const bayH = Math.min(availH * 0.9, bayW * 0.82, 430);
      const bayX = (playW - bayW) / 2;
      const bayY = topSafe + (availH - bayH) / 2;
      const railThick = import_phaser.default.Math.Clamp(bayH * 0.175, 42, 64);
      const gridX = bayX + railThick + 10;
      const gridY = bayY + railThick + 10;
      const gridW = bayW - railThick - 10;
      const gridH = bayH - railThick - 10;
      const ratioX = import_phaser.default.Math.Clamp(this.order.topTens / this.order.factorA, 0.58, 0.74);
      const ratioY = import_phaser.default.Math.Clamp(this.order.leftTens / this.order.factorB, 0.58, 0.74);
      this.layout = {
        playW,
        topSafe,
        bottomSafe,
        bayX,
        bayY,
        bayW,
        bayH,
        railThick,
        gridX,
        gridY,
        gridW,
        gridH,
        splitX: gridX + gridW * ratioX,
        splitY: gridY + gridH * ratioY,
        beltY: gridY + gridH / 2,
        beltH: Math.min(gridH * 0.92, 260)
      };
    }
    getSlotRect(slot) {
      const L = this.layout;
      const wLeft = L.splitX - L.gridX;
      const wRight = L.gridX + L.gridW - L.splitX;
      const hTop = L.splitY - L.gridY;
      const hBot = L.gridY + L.gridH - L.splitY;
      switch (slot) {
        case "topTens":
          return new import_phaser.default.Geom.Rectangle(L.gridX, L.bayY, wLeft - 10, L.railThick);
        case "topOnes":
          return new import_phaser.default.Geom.Rectangle(L.splitX + 10, L.bayY, wRight - 10, L.railThick);
        case "leftTens":
          return new import_phaser.default.Geom.Rectangle(L.bayX, L.gridY, L.railThick, hTop - 10);
        case "leftOnes":
          return new import_phaser.default.Geom.Rectangle(L.bayX, L.splitY + 10, L.railThick, hBot - 10);
        case "tt":
          return new import_phaser.default.Geom.Rectangle(L.gridX, L.gridY, wLeft, hTop);
        case "ot":
          return new import_phaser.default.Geom.Rectangle(L.splitX, L.gridY, wRight, hTop);
        case "to":
          return new import_phaser.default.Geom.Rectangle(L.gridX, L.splitY, wLeft, hBot);
        case "oo":
          return new import_phaser.default.Geom.Rectangle(L.splitX, L.splitY, wRight, hBot);
      }
    }
    getSlotCenter(slot) {
      if (slot === "sum") {
        return { x: this.layout.gridX + this.layout.gridW / 2, y: this.layout.gridY + this.layout.gridH / 2 };
      }
      const r = this.getSlotRect(slot);
      return { x: r.centerX, y: r.centerY };
    }
    handleCanvasTap(x, y) {
      if (this.phase === "rails") {
        for (const r of RAIL_ORDER) {
          if (this.getSlotRect(r).contains(x, y)) {
            this.selectSlot(r);
            return;
          }
        }
      } else if (this.phase === "boxes") {
        for (const b of BOX_ORDER) {
          if (this.getSlotRect(b).contains(x, y)) {
            this.selectSlot(b);
            return;
          }
        }
      }
    }
    drawScene() {
      const L = this.layout;
      this.beltGfx.clear();
      this.bayGfx.clear();
      this.fxGfx.clear();
      const beltTop = L.beltY - L.beltH / 2;
      this.beltGfx.fillStyle(857894, 0.92);
      this.beltGfx.fillRect(0, beltTop, this.scale.width, L.beltH);
      this.beltGfx.fillStyle(3362414, 1);
      this.beltGfx.fillRect(0, beltTop - 10, this.scale.width, 10);
      this.beltGfx.fillRect(0, beltTop + L.beltH, this.scale.width, 10);
      this.beltGfx.lineStyle(2, this.buffs.overclockCratesLeft > 0 ? 16498468 : 3718648, 0.6);
      this.beltGfx.lineBetween(0, beltTop - 2, this.scale.width, beltTop - 2);
      this.beltGfx.lineBetween(0, beltTop + L.beltH + 2, this.scale.width, beltTop + L.beltH + 2);
      this.beltGfx.lineStyle(3, 2505556, 0.9);
      for (let x = -48 + this.conveyorOffset; x < this.scale.width + 48; x += 48) {
        this.beltGfx.lineBetween(x, beltTop + 10, x + 16, L.beltY);
        this.beltGfx.lineBetween(x + 16, L.beltY, x, beltTop + L.beltH - 10);
      }
      this.bayGfx.fillStyle(726308, 0.88);
      this.bayGfx.fillRoundedRect(L.bayX - 10, L.bayY - 10, L.bayW + 20, L.bayH + 20, 14);
      this.bayGfx.lineStyle(2.5, this.buffs.overclockCratesLeft > 0 ? 16498468 : 4945827, 0.85);
      this.bayGfx.strokeRoundedRect(L.bayX - 10, L.bayY - 10, L.bayW + 20, L.bayH + 20, 14);
      this.bayGfx.fillStyle(1452096, 1);
      this.bayGfx.fillRoundedRect(L.bayX, L.bayY, L.railThick, L.railThick, 8);
      this.bayGfx.lineStyle(1.5, 3718648, 0.5);
      this.bayGfx.strokeRoundedRect(L.bayX, L.bayY, L.railThick, L.railThick, 8);
      const cx = L.bayX + L.railThick / 2;
      const cy = L.bayY + L.railThick / 2;
      this.bayGfx.lineStyle(3, 3718648, 0.9);
      this.bayGfx.lineBetween(cx - 8, cy - 8, cx + 8, cy + 8);
      this.bayGfx.lineBetween(cx + 8, cy - 8, cx - 8, cy + 8);
      this.railPlusTexts.top.setPosition(L.splitX, L.bayY + L.railThick / 2);
      this.railPlusTexts.left.setPosition(L.bayX + L.railThick / 2, L.splitY);
      const railFontPx = L.railThick < 48 ? 18 : 23;
      for (const r of RAIL_ORDER) {
        const rect = this.getSlotRect(r);
        const isActive = this.screen === "playing" && this.phase === "rails" && this.activeSlot === r;
        const locked = this.railLocked[r];
        const fill = locked ? 932436 : isActive ? 1915742 : 1253942;
        const border = locked ? 3462041 : isActive ? 16498468 : 4680335;
        this.bayGfx.fillStyle(fill, 0.96);
        this.bayGfx.fillRoundedRect(rect.x, rect.y, rect.width, rect.height, 8);
        this.bayGfx.lineStyle(isActive ? 3 : 1.5, border, 1);
        this.bayGfx.strokeRoundedRect(rect.x, rect.y, rect.width, rect.height, 8);
        const displayVal = locked ? String(this.railValues[r]) : isActive && this.inputBuffer !== "" ? this.inputBuffer : "?";
        this.railTexts[r].setText(displayVal).setFontSize(railFontPx).setColor(locked ? "#6ee7b7" : isActive ? "#fde047" : "#94a3b8").setPosition(rect.centerX, rect.centerY + 4);
        this.railSubTexts[r].setPosition(rect.centerX, rect.y + 9).setVisible(rect.height >= 40);
      }
      const showBoxes = this.phase !== "launching";
      const gap = this.phase === "summing" || this.phase === "welding" && this.weldMatched ? 2 : 8;
      const expand = this.phase === "rails" ? 0.25 : 0.25 + 0.75 * this.boxExpandAnim;
      for (const b of BOX_ORDER) {
        const rect = this.getSlotRect(b);
        const isMismatched = this.mismatchedBoxes.includes(b);
        const isActive = this.screen === "playing" && this.phase === "boxes" && this.activeSlot === b;
        const cfg = BOX_COLORS[b];
        let offX = 0;
        let offY = 0;
        if (isMismatched) {
          const dirX = b === "tt" || b === "to" ? -1 : 1;
          const dirY = b === "tt" || b === "ot" ? -1 : 1;
          const shake = this.mismatchShake > 0 ? Math.sin(this.simClock * 55) * 6 : 0;
          offX = dirX * 9 + shake;
          offY = dirY * 9;
        }
        const inset = gap / 2;
        const bx = rect.x + inset + offX;
        const by = rect.y + inset + offY;
        const bw = Math.max(20, (rect.width - gap) * (this.phase === "rails" ? 1 : expand));
        const bh = Math.max(20, (rect.height - gap) * (this.phase === "rails" ? 1 : expand));
        if (showBoxes) {
          const alpha = this.phase === "rails" ? 0.28 : 0.94;
          this.bayGfx.fillStyle(isMismatched ? 6034464 : cfg.fill, alpha);
          this.bayGfx.fillRoundedRect(bx, by, bw, bh, 8);
          const borderColor = isMismatched ? 16281969 : isActive ? 16638023 : cfg.border;
          this.bayGfx.lineStyle(isActive || isMismatched ? 3.5 : 2, borderColor, this.phase === "rails" ? 0.35 : 1);
          this.bayGfx.strokeRoundedRect(bx, by, bw, bh, 8);
          if (this.phase !== "rails") {
            this.bayGfx.fillStyle(16777215, 0.14);
            this.bayGfx.fillRect(bx + 6, by + 6, bw - 12, 3);
          }
        }
        const visibleText = showBoxes && this.phase !== "rails" && this.phase !== "summing";
        this.boxEqTexts[b].setVisible(visibleText);
        this.boxValTexts[b].setVisible(visibleText);
        if (visibleText) {
          const eq = getBoxEquation(this.order, b);
          const rawVal = isActive && this.inputBuffer !== "" ? this.inputBuffer : this.boxValues[b] !== null ? String(this.boxValues[b]) : "?";
          const valFont = b === "tt" ? Math.min(30, bh * 0.34) : Math.min(24, bh * 0.34);
          const eqFont = Math.min(15, Math.max(11, bh * 0.18));
          this.boxEqTexts[b].setText(eq).setFontSize(Math.round(eqFont)).setPosition(bx + bw / 2, by + bh * 0.28);
          this.boxValTexts[b].setText(rawVal).setFontSize(Math.round(valFont)).setColor(isMismatched ? "#fca5a5" : isActive ? "#fde047" : rawVal === "?" ? "#94a3b8" : "#ffffff").setPosition(bx + bw / 2, by + bh * 0.64);
        }
      }
      if (this.phase === "welding" && this.weldMatched) {
        this.fxGfx.lineStyle(5, 14742270, 0.95);
        this.fxGfx.lineBetween(L.gridX, L.splitY, L.gridX + L.gridW, L.splitY);
        this.fxGfx.lineBetween(L.splitX, L.gridY, L.splitX, L.gridY + L.gridH);
        this.fxGfx.lineStyle(12, 3718648, 0.35);
        this.fxGfx.lineBetween(L.gridX, L.splitY, L.gridX + L.gridW, L.splitY);
        this.fxGfx.lineBetween(L.splitX, L.gridY, L.splitX, L.gridY + L.gridH);
      }
      if (this.phase === "summing") {
        const gx = L.gridX + L.gridW / 2;
        const gy = L.gridY + L.gridH / 2;
        this.bayGfx.fillStyle(463394, 0.86);
        this.bayGfx.fillRoundedRect(L.gridX + 10, L.gridY + 10, L.gridW - 20, L.gridH - 20, 10);
        this.bayGfx.lineStyle(3, 3718648, 0.95);
        this.bayGfx.strokeRoundedRect(L.gridX + 10, L.gridY + 10, L.gridW - 20, L.gridH - 20, 10);
        const p = this.order.partials;
        this.sumPromptText.setText(`${p.tt} + ${p.ot} + ${p.to} + ${p.oo} =`).setFontSize(L.gridW < 290 ? 15 : 20).setPosition(gx, gy - 26).setVisible(true);
        this.sumValText.setText(this.inputBuffer !== "" ? this.inputBuffer : "?").setFontSize(L.gridW < 290 ? 30 : 40).setPosition(gx, gy + 24).setVisible(true);
      } else {
        this.sumPromptText.setVisible(false);
        this.sumValText.setVisible(false);
      }
      if (this.buffs.shieldActive) {
        const pulse = 0.35 + Math.sin(this.simClock * 4) * 0.12;
        this.fxGfx.lineStyle(3, 3462041, pulse + 0.35);
        this.fxGfx.strokeRoundedRect(L.bayX - 16, L.bayY - 16, L.bayW + 32, L.bayH + 32, 18);
      }
      if (this.jam.active) {
        const jx = Math.min(L.playW - 62, L.bayX + L.bayW + 4);
        const jy = L.beltY;
        const baseScale = import_phaser.default.Math.Clamp(L.bayH / 760, 0.34, 0.5);
        const jitterX = Math.sin(this.simClock * 42) * 3;
        const jitterY = Math.cos(this.simClock * 36) * 2;
        this.jamSprite.setVisible(true).setPosition(jx + jitterX, jy + jitterY).setScale(import_phaser.default.Math.Linear(this.jamSprite.scaleX || baseScale, baseScale, 0.25)).setRotation(this.simClock * 1.4);
        this.jamLabel.setVisible(true).setPosition(jx, jy - this.jamSprite.displayHeight * 0.62);
        const r = this.jamSprite.displayWidth * 0.58;
        this.fxGfx.lineStyle(6, 8330525, 0.85);
        this.fxGfx.strokeCircle(jx, jy, r);
        const timeFrac = import_phaser.default.Math.Clamp(this.jam.timeLeft / this.jam.maxTime, 0, 1);
        this.fxGfx.lineStyle(4, 16281969, 0.9);
        this.fxGfx.beginPath();
        this.fxGfx.arc(jx, jy, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * timeFrac, false);
        this.fxGfx.strokePath();
        if (this.jam.progress > 0) {
          this.fxGfx.lineStyle(6, 3462041, 1);
          this.fxGfx.beginPath();
          this.fxGfx.arc(jx, jy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (this.jam.progress / 100), false);
          this.fxGfx.strokePath();
        }
      } else {
        this.jamSprite.setVisible(false);
        this.jamLabel.setVisible(false);
      }
      for (const s of this.sparks) {
        const a = Math.max(0, s.life / s.maxLife);
        this.fxGfx.fillStyle(s.color, a);
        this.fxGfx.fillCircle(s.x, s.y, s.size * a);
      }
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 190;
        const maxLife = 0.25 + Math.random() * 0.35;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: maxLife,
          maxLife,
          color,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }
    spawnFloatingText(x, y, msg, color) {
      const t = this.add.text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        fontStyle: "bold",
        color,
        stroke: "#07101d",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(35);
      this.floatingTexts.push({ textObj: t, vy: -52, life: 1.25, maxLife: 1.25 });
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

  // src/audioManager.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_factory.mp3",
    click: "assets/audio/sfx_click.wav",
    snap: "assets/audio/sfx_snap.wav",
    weld_ok: "assets/audio/sfx_weld_ok.wav",
    weld_fail: "assets/audio/sfx_weld_fail.wav",
    launch: "assets/audio/sfx_launch.wav",
    jam_alarm: "assets/audio/sfx_jam_alarm.wav",
    jam_tap: "assets/audio/sfx_jam_tap.wav",
    jam_clear: "assets/audio/sfx_jam_clear.wav",
    powerup: "assets/audio/sfx_powerup.wav"
  };
  var FactoryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "area_model_factory_mute",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      void this.audio.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
        }
      });
    }
    play(key, rate = 1) {
      this.audio.playSfx(key, {
        volume: key === "click" ? 0.5 : 0.75,
        rate,
        jitter: key === "jam_tap" || key === "click" ? 0.06 : 0
      });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/uiController.ts
  var SLOT_LABELS = {
    topTens: "TOP RAIL \xB7 TENS",
    topOnes: "TOP RAIL \xB7 ONES",
    leftTens: "LEFT RAIL \xB7 TENS",
    leftOnes: "LEFT RAIL \xB7 ONES",
    tt: "TENS \xD7 TENS",
    ot: "ONES \xD7 TENS",
    to: "TENS \xD7 ONES",
    oo: "ONES \xD7 ONES",
    sum: "SUMMING PRESS \xB7 TOTAL"
  };
  var UIController = class {
    scene;
    audio;
    hudTop = document.getElementById("hud-top");
    coachBanner = document.getElementById("coach-banner");
    coachText = document.getElementById("coach-text");
    consoleEl = document.getElementById("control-console");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    orderNumEl = document.getElementById("hud-order-num");
    orderEqEl = document.getElementById("hud-order-eq");
    phaseLabelEl = document.getElementById("hud-phase-label");
    scoreEl = document.getElementById("hud-score");
    streakEl = document.getElementById("hud-streak");
    livesEl = document.getElementById("hud-lives");
    buffsEl = document.getElementById("hud-buffs");
    muteBtn = document.getElementById("btn-mute");
    muteIcon = document.getElementById("mute-icon");
    slotTagEl = document.getElementById("console-slot-tag");
    slotPromptEl = document.getElementById("console-slot-prompt");
    inputValEl = document.getElementById("console-input-val");
    primaryBtn = document.getElementById("btn-primary-action");
    actionIconEl = document.getElementById("action-btn-icon");
    actionLabelEl = document.getElementById("action-btn-label");
    startBtn = document.getElementById("btn-start");
    restartBtn = document.getElementById("btn-restart");
    titleBestEl = document.getElementById("title-best-score");
    titleControlsHint = document.getElementById("title-controls-hint");
    goScoreEl = document.getElementById("go-score");
    goBestEl = document.getElementById("go-best");
    goCratesEl = document.getElementById("go-crates");
    goStreakEl = document.getElementById("go-streak");
    pwrBtns = {
      overclock: document.getElementById("pwr-overclock"),
      magnet: document.getElementById("pwr-magnet"),
      shield: document.getElementById("pwr-shield")
    };
    pwrCounts = {
      overclock: document.getElementById("pwr-count-overclock"),
      magnet: document.getElementById("pwr-count-magnet"),
      shield: document.getElementById("pwr-count-shield")
    };
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        this.titleControlsHint.textContent = "Tap Numpad \xB7 Tap/Swipe Belt Jams";
      }
      this.bindEvents();
    }
    enableStart() {
      this.startBtn.disabled = false;
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => {
        if (this.startBtn.disabled) return;
        this.scene.startNewShift();
      });
      this.restartBtn.addEventListener("click", () => {
        this.scene.startNewShift();
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.muteIcon.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      const numpad = document.getElementById("numpad-grid");
      numpad.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-key]");
        if (!btn) return;
        const key = btn.dataset.key;
        if (key === "back") {
          this.scene.inputBackspace();
        } else if (key === "enter") {
          this.scene.confirmCurrentInput();
        } else {
          this.scene.inputDigit(key);
        }
      });
      this.primaryBtn.addEventListener("click", () => {
        this.scene.triggerPrimaryAction();
      });
      ["overclock", "magnet", "shield"].forEach((type) => {
        this.pwrBtns[type].addEventListener("click", () => {
          this.scene.usePowerUp(type);
        });
      });
      window.addEventListener("keydown", (e) => {
        const snap = this.scene.getSnapshot();
        if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          if (!this.startBtn.disabled) {
            e.preventDefault();
            this.scene.startNewShift();
          }
          return;
        }
        if (snap.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.scene.startNewShift();
          return;
        }
        if (snap.screen !== "playing") return;
        if (e.key >= "0" && e.key <= "9") {
          e.preventDefault();
          this.scene.inputDigit(e.key);
        } else if (e.key === "Backspace") {
          e.preventDefault();
          this.scene.inputBackspace();
        } else if (e.key === "Enter") {
          e.preventDefault();
          this.scene.confirmCurrentInput();
        } else if (e.key === " ") {
          e.preventDefault();
          this.scene.triggerPrimaryAction();
        } else if (e.key === "q" || e.key === "Q") {
          this.scene.usePowerUp("overclock");
        } else if (e.key === "w" || e.key === "W") {
          this.scene.usePowerUp("magnet");
        } else if (e.key === "e" || e.key === "E") {
          this.scene.usePowerUp("shield");
        } else if (e.key === "m" || e.key === "M") {
          const muted = this.audio.toggleMute();
          this.setMuteIcon(muted);
        }
      });
      this.scene.eventsBus.on("state", (snap) => this.render(snap));
    }
    setMuteIcon(muted) {
      this.muteIcon.innerHTML = muted ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
    render(snap) {
      const playing = snap.screen === "playing";
      this.hudTop.classList.toggle("hud-hidden", !playing);
      this.coachBanner.classList.toggle("hud-hidden", !playing);
      this.consoleEl.classList.toggle("hud-hidden", !playing);
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", snap.screen !== "gameover");
      this.titleBestEl.textContent = `BEST: ${snap.bestScore.toLocaleString()}`;
      this.setMuteIcon(this.audio.isMuted());
      if (snap.screen === "gameover") {
        this.goScoreEl.textContent = snap.score.toLocaleString();
        this.goBestEl.textContent = snap.bestScore.toLocaleString();
        this.goCratesEl.textContent = String(snap.cratesShipped);
        this.goStreakEl.textContent = `\xD7${Math.max(1, snap.maxStreak)}`;
        return;
      }
      if (!playing) return;
      this.orderNumEl.textContent = `ORDER #${snap.order.orderNumber}`;
      this.orderEqEl.textContent = `${snap.order.factorA} \xD7 ${snap.order.factorB}`;
      this.scoreEl.textContent = snap.score.toLocaleString();
      const mult = Math.min(4, 1 + Math.floor(Math.max(0, snap.streak - 1) / 2));
      this.streakEl.textContent = snap.streak > 0 ? `${snap.streak} (\xD7${mult})` : "\xD71";
      const phaseMap = {
        rails: "1. SPLIT RAILS",
        boxes: "2. FILL 4 REGIONS",
        welding: "3. WELDING...",
        summing: "3. SUMMING PRESS",
        launching: "SHIPPING CRATE!"
      };
      this.phaseLabelEl.textContent = snap.jam.active ? "\u26A0 BELT JAM!" : phaseMap[snap.phase];
      const pips = this.livesEl.querySelectorAll(".life-pip");
      pips.forEach((pip, idx) => {
        pip.classList.toggle("active", idx < snap.lives);
        pip.classList.toggle("low", snap.lives === 1 && idx === 0);
      });
      const buffHtml = [];
      if (snap.buffs.overclockCratesLeft > 0) {
        buffHtml.push(`<span class="buff-pill">\u26A1 2\xD7 (${snap.buffs.overclockCratesLeft})</span>`);
      }
      if (snap.buffs.shieldActive) {
        buffHtml.push(`<span class="buff-pill shield">\u{1F6E1} SHIELD</span>`);
      }
      this.buffsEl.innerHTML = buffHtml.join("");
      this.coachText.textContent = snap.coachMessage;
      this.coachBanner.classList.toggle("warn", snap.coachTone === "warn");
      this.coachBanner.classList.toggle("success", snap.coachTone === "success");
      this.slotTagEl.textContent = SLOT_LABELS[snap.activeSlot] ?? "CONSOLE";
      if (snap.phase === "rails") {
        const f = snap.activeSlot.startsWith("top") ? snap.order.factorA : snap.order.factorB;
        this.slotPromptEl.textContent = `${f} = ? + ?`;
      } else if (snap.phase === "boxes") {
        this.slotPromptEl.textContent = getBoxEquation(snap.order, snap.activeSlot);
      } else if (snap.phase === "summing") {
        this.slotPromptEl.textContent = "ADD ALL 4 PARTS";
      } else {
        this.slotPromptEl.textContent = "ASSEMBLY ACTIVE";
      }
      this.inputValEl.textContent = snap.inputBuffer !== "" ? snap.inputBuffer : "\u2014";
      this.primaryBtn.classList.remove("ready", "jam-alert");
      if (snap.jam.active) {
        this.primaryBtn.disabled = false;
        this.primaryBtn.classList.add("jam-alert");
        this.actionIconEl.textContent = "\u{1F527}";
        this.actionLabelEl.textContent = `CLEAR JAM (${Math.round(snap.jam.progress)}%)`;
      } else if (snap.phase === "rails") {
        this.primaryBtn.disabled = snap.inputBuffer === "";
        this.actionIconEl.textContent = "\u{1F512}";
        this.actionLabelEl.textContent = "LOCK RAIL PART";
      } else if (snap.phase === "boxes") {
        const allFilled = Object.values(snap.boxValues).every((v) => v !== null);
        this.primaryBtn.disabled = !allFilled && snap.inputBuffer === "";
        if (allFilled) {
          this.primaryBtn.classList.add("ready");
        }
        this.actionIconEl.textContent = "\u26A1";
        this.actionLabelEl.textContent = "WELD & SUM PRESS";
      } else if (snap.phase === "summing") {
        this.primaryBtn.disabled = snap.inputBuffer === "";
        if (snap.inputBuffer !== "") {
          this.primaryBtn.classList.add("ready");
        }
        this.actionIconEl.textContent = "\u{1F680}";
        this.actionLabelEl.textContent = "LAUNCH CRATE";
      } else {
        this.primaryBtn.disabled = true;
        this.actionIconEl.textContent = "\u2699";
        this.actionLabelEl.textContent = "PROCESSING...";
      }
      ["overclock", "magnet", "shield"].forEach((type) => {
        const count = snap.powerUps[type];
        this.pwrCounts[type].textContent = String(count);
        this.pwrBtns[type].disabled = count <= 0;
      });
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
    try {
      await document.fonts.ready;
    } catch {
    }
    const saved = await loadState("area_model_factory_save", { bestScore: 0 });
    const audio = new FactoryAudio();
    void audio.preload();
    const factoryScene = new FactoryScene();
    factoryScene.attachAudio(audio, saved?.bestScore ?? 0);
    const ui = new UIController(factoryScene, audio);
    factoryScene.eventsBus.on("ready", () => {
      ui.enableStart();
    });
    factoryScene.eventsBus.on("bestScore", (bestScore) => {
      void saveState("area_model_factory_save", { bestScore });
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0b1320",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [factoryScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return factoryScene.getSnapshot();
      },
      sim(seconds) {
        factoryScene.stepSim(seconds);
      },
      pause() {
        factoryScene.setPaused(true);
      },
      resume() {
        factoryScene.setPaused(false);
      },
      startGame() {
        factoryScene.startNewShift();
      },
      triggerJamForTest() {
        factoryScene.triggerBeltJam();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUJkTklrNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvRmFjdG9yeVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL21hdGhPcmRlcnMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW9NYW5hZ2VyLnRzIiwgIi4uL3NyYy91aUNvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBGYWN0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9GYWN0b3J5U2NlbmUnO1xuaW1wb3J0IHsgRmFjdG9yeUF1ZGlvIH0gZnJvbSAnLi9hdWRpb01hbmFnZXInO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aUNvbnRyb2xsZXInO1xuXG4vKipcbiAqIFBoYXNlciA0IFRpbGVTcHJpdGUgaGFyZHdhcmUtcmVwZWF0IFVWIHBhdGNoIHNvIHRyaWxpbmVhciBtaXBtYXBwaW5nXG4gKiBkb2VzIG5vdCBmbGFzaCAxLTJweCBzZWFtcyBhY3Jvc3Mgc2VhbWxlc3MgdGlsZWFibGUgdGV4dHVyZXMuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXMgeyBfcmVuZGVyT3B0aW9ucz86IHsgd3JhcEZyYW1lPzogYm9vbGVhbiB9IH0gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bjogKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikgPT4gdm9pZDtcbiAgICAgICAgZnJhbWU/OiB7IHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUz86IG51bWJlcjsgd3JhcFQ/OiBudW1iZXIgfSB9OyB1MDogbnVtYmVyOyB2MDogbnVtYmVyOyB1MTogbnVtYmVyOyB2MTogbnVtYmVyIH07XG4gICAgICAgIHV2TWF0cml4PzogeyBxdWFkOiBudW1iZXJbXSB9O1xuICAgICAgfVxuICAgIHwgdW5kZWZpbmVkO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eCwgZ28sIGVsKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmPy51MCA9PT0gMCAmJlxuICAgICAgZj8udjAgPT09IDEgJiZcbiAgICAgIGY/LnUxID09PSAxICYmXG4gICAgICBmPy52MSA9PT0gMDtcbiAgICBpZiAoc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zKSB7XG4gICAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIH1cbiAgICBpZiAoaHdSZXBlYXQgJiYgdGhpcy51dk1hdHJpeCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTx7IGJlc3RTY29yZTogbnVtYmVyIH0+KCdhcmVhX21vZGVsX2ZhY3Rvcnlfc2F2ZScsIHsgYmVzdFNjb3JlOiAwIH0pO1xuICBjb25zdCBhdWRpbyA9IG5ldyBGYWN0b3J5QXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgZmFjdG9yeVNjZW5lID0gbmV3IEZhY3RvcnlTY2VuZSgpO1xuICBmYWN0b3J5U2NlbmUuYXR0YWNoQXVkaW8oYXVkaW8sIHNhdmVkPy5iZXN0U2NvcmUgPz8gMCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKGZhY3RvcnlTY2VuZSwgYXVkaW8pO1xuXG4gIGZhY3RvcnlTY2VuZS5ldmVudHNCdXMub24oJ3JlYWR5JywgKCkgPT4ge1xuICAgIHVpLmVuYWJsZVN0YXJ0KCk7XG4gIH0pO1xuXG4gIGZhY3RvcnlTY2VuZS5ldmVudHNCdXMub24oJ2Jlc3RTY29yZScsIChiZXN0U2NvcmU6IG51bWJlcikgPT4ge1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdhcmVhX21vZGVsX2ZhY3Rvcnlfc2F2ZScsIHsgYmVzdFNjb3JlIH0pO1xuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTMyMCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtmYWN0b3J5U2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgZGVidWcvc3RhdGUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RzXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBmYWN0b3J5U2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGZhY3RvcnlTY2VuZS5zdGVwU2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBmYWN0b3J5U2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZmFjdG9yeVNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBmYWN0b3J5U2NlbmUuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0sXG4gICAgdHJpZ2dlckphbUZvclRlc3QoKSB7XG4gICAgICBmYWN0b3J5U2NlbmUudHJpZ2dlckJlbHRKYW0oKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVCdWZmcyxcbiAgQWN0aXZlU2xvdElkLFxuICBBc3NlbWJseVBoYXNlLFxuICBCZWx0SmFtU3RhdGUsXG4gIEJveFNsb3RJZCxcbiAgRmFjdG9yeVNuYXBzaG90LFxuICBHYW1lU2NyZWVuLFxuICBNdWx0aXBsaWNhdGlvbk9yZGVyLFxuICBQb3dlclVwSW52ZW50b3J5LFxuICBQb3dlclVwVHlwZSxcbiAgUmFpbFNsb3RJZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgZ2VuZXJhdGVPcmRlciwgZ2V0Qm94RXF1YXRpb24sIGdldFJhaWxIaW50IH0gZnJvbSAnLi4vbWF0aE9yZGVycyc7XG5pbXBvcnQgdHlwZSB7IEZhY3RvcnlBdWRpbyB9IGZyb20gJy4uL2F1ZGlvTWFuYWdlcic7XG5cbmludGVyZmFjZSBCYXlMYXlvdXQge1xuICBwbGF5VzogbnVtYmVyO1xuICB0b3BTYWZlOiBudW1iZXI7XG4gIGJvdHRvbVNhZmU6IG51bWJlcjtcbiAgYmF5WDogbnVtYmVyO1xuICBiYXlZOiBudW1iZXI7XG4gIGJheVc6IG51bWJlcjtcbiAgYmF5SDogbnVtYmVyO1xuICByYWlsVGhpY2s6IG51bWJlcjtcbiAgZ3JpZFg6IG51bWJlcjtcbiAgZ3JpZFk6IG51bWJlcjtcbiAgZ3JpZFc6IG51bWJlcjtcbiAgZ3JpZEg6IG51bWJlcjtcbiAgc3BsaXRYOiBudW1iZXI7XG4gIHNwbGl0WTogbnVtYmVyO1xuICBiZWx0WTogbnVtYmVyO1xuICBiZWx0SDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nVGV4dCB7XG4gIHRleHRPYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgQk9YX0NPTE9SUzogUmVjb3JkPEJveFNsb3RJZCwgeyBmaWxsOiBudW1iZXI7IGJvcmRlcjogbnVtYmVyOyBsYWJlbDogc3RyaW5nIH0+ID0ge1xuICB0dDogeyBmaWxsOiAweDBjNGE2ZSwgYm9yZGVyOiAweDM4YmRmOCwgbGFiZWw6ICdURU5TIFx1MDBENyBURU5TJyB9LFxuICBvdDogeyBmaWxsOiAweDA2NGUzYiwgYm9yZGVyOiAweDM0ZDM5OSwgbGFiZWw6ICdPTkVTIFx1MDBENyBURU5TJyB9LFxuICB0bzogeyBmaWxsOiAweDc4MzUwZiwgYm9yZGVyOiAweGZiYmYyNCwgbGFiZWw6ICdURU5TIFx1MDBENyBPTkVTJyB9LFxuICBvbzogeyBmaWxsOiAweDgzMTg0MywgYm9yZGVyOiAweGY0NzJiNiwgbGFiZWw6ICdPTkVTIFx1MDBENyBPTkVTJyB9LFxufTtcblxuY29uc3QgUkFJTF9PUkRFUjogUmFpbFNsb3RJZFtdID0gWyd0b3BUZW5zJywgJ3RvcE9uZXMnLCAnbGVmdFRlbnMnLCAnbGVmdE9uZXMnXTtcbmNvbnN0IEJPWF9PUkRFUjogQm94U2xvdElkW10gPSBbJ3R0JywgJ290JywgJ3RvJywgJ29vJ107XG5cbmV4cG9ydCBjbGFzcyBGYWN0b3J5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvITogRmFjdG9yeUF1ZGlvO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSByZWFkb25seSBtYXhMaXZlcyA9IDM7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBtYXhTdHJlYWsgPSAwO1xuICBwcml2YXRlIGNyYXRlc1NoaXBwZWQgPSAwO1xuICBwcml2YXRlIHBoYXNlOiBBc3NlbWJseVBoYXNlID0gJ3JhaWxzJztcbiAgcHJpdmF0ZSBvcmRlcjogTXVsdGlwbGljYXRpb25PcmRlciA9IGdlbmVyYXRlT3JkZXIoMSk7XG4gIHByaXZhdGUgYWN0aXZlU2xvdDogQWN0aXZlU2xvdElkID0gJ3RvcFRlbnMnO1xuICBwcml2YXRlIGlucHV0QnVmZmVyID0gJyc7XG4gIHByaXZhdGUgcmFpbFZhbHVlczogUmVjb3JkPFJhaWxTbG90SWQsIG51bWJlciB8IG51bGw+ID0ge1xuICAgIHRvcFRlbnM6IG51bGwsXG4gICAgdG9wT25lczogbnVsbCxcbiAgICBsZWZ0VGVuczogbnVsbCxcbiAgICBsZWZ0T25lczogbnVsbCxcbiAgfTtcbiAgcHJpdmF0ZSByYWlsTG9ja2VkOiBSZWNvcmQ8UmFpbFNsb3RJZCwgYm9vbGVhbj4gPSB7XG4gICAgdG9wVGVuczogZmFsc2UsXG4gICAgdG9wT25lczogZmFsc2UsXG4gICAgbGVmdFRlbnM6IGZhbHNlLFxuICAgIGxlZnRPbmVzOiBmYWxzZSxcbiAgfTtcbiAgcHJpdmF0ZSBib3hWYWx1ZXM6IFJlY29yZDxCb3hTbG90SWQsIG51bWJlciB8IG51bGw+ID0ge1xuICAgIHR0OiBudWxsLFxuICAgIG90OiBudWxsLFxuICAgIHRvOiBudWxsLFxuICAgIG9vOiBudWxsLFxuICB9O1xuICBwcml2YXRlIG1pc21hdGNoZWRCb3hlczogQm94U2xvdElkW10gPSBbXTtcbiAgcHJpdmF0ZSBtaXNtYXRjaFNoYWtlID0gMDtcbiAgcHJpdmF0ZSBib3hFeHBhbmRBbmltID0gMDsgLy8gMCAtPiAxIHdoZW4gcmFpbHMgbG9ja1xuICBwcml2YXRlIHdlbGRUaW1lciA9IDA7XG4gIHByaXZhdGUgd2VsZE1hdGNoZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXVuY2hUaW1lciA9IDA7XG4gIHByaXZhdGUgamFtOiBCZWx0SmFtU3RhdGUgPSB7IGFjdGl2ZTogZmFsc2UsIHByb2dyZXNzOiAwLCB0aW1lTGVmdDogMCwgbWF4VGltZTogMTMgfTtcbiAgcHJpdmF0ZSBwb3dlclVwczogUG93ZXJVcEludmVudG9yeSA9IHsgb3ZlcmNsb2NrOiAxLCBtYWduZXQ6IDIsIHNoaWVsZDogMSB9O1xuICBwcml2YXRlIGJ1ZmZzOiBBY3RpdmVCdWZmcyA9IHsgb3ZlcmNsb2NrQ3JhdGVzTGVmdDogMCwgc2hpZWxkQWN0aXZlOiBmYWxzZSB9O1xuICBwcml2YXRlIGNvYWNoTWVzc2FnZSA9ICdTcGxpdCAyNCBpbnRvIHRlbnMgYW5kIG9uZXMgYWxvbmcgdGhlIFRvcCBSYWlsLic7XG4gIHByaXZhdGUgY29hY2hUb25lOiAnaW5mbycgfCAnd2FybicgfCAnc3VjY2VzcycgPSAnaW5mbyc7XG4gIHByaXZhdGUgc2ltQ2xvY2sgPSAwO1xuICBwcml2YXRlIGNvbnZleW9yT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIG9yZGVyc1VudGlsSmFtID0gMjtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBmbG9vclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZWx0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZWZ0QXJtITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0QXJtITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNyYXRlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGphbVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBqYW1MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJhaWxUZXh0cyE6IFJlY29yZDxSYWlsU2xvdElkLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD47XG4gIHByaXZhdGUgcmFpbFN1YlRleHRzITogUmVjb3JkPFJhaWxTbG90SWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PjtcbiAgcHJpdmF0ZSByYWlsUGx1c1RleHRzITogeyB0b3A6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0OyBsZWZ0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB9O1xuICBwcml2YXRlIGJveEVxVGV4dHMhOiBSZWNvcmQ8Qm94U2xvdElkLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD47XG4gIHByaXZhdGUgYm94VmFsVGV4dHMhOiBSZWNvcmQ8Qm94U2xvdElkLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD47XG4gIHByaXZhdGUgc3VtUHJvbXB0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1bVZhbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGxheW91dCE6IEJheUxheW91dDtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ1RleHRzOiBGbG9hdGluZ1RleHRbXSA9IFtdO1xuICBwcml2YXRlIGxlZnRBcm1Qb3MgPSB7IHg6IDAsIHk6IDAsIHJvdDogMCB9O1xuICBwcml2YXRlIHJpZ2h0QXJtUG9zID0geyB4OiAwLCB5OiAwLCByb3Q6IE1hdGguUEkgfTtcbiAgcHJpdmF0ZSBsYXN0U3dpcGVNcyA9IDA7XG4gIHByaXZhdGUgamFtUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0ZhY3RvcnlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0YWNoQXVkaW8oYXVkaW86IEZhY3RvcnlBdWRpbywgc2F2ZWRCZXN0U2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmJlc3RTY29yZSA9IHNhdmVkQmVzdFNjb3JlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmYWN0b3J5X2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9mYWN0b3J5X2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ib3RpY19hcm0nLCAnYXNzZXRzL3Nwcml0ZXMvcm9ib3RpY19hcm0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV9jb21wbGV0ZWQnLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVfY29tcGxldGVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnamFtX2dlYXInLCAnYXNzZXRzL3Nwcml0ZXMvamFtX2dlYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb3dlcnVwX292ZXJjbG9jaycsICdhc3NldHMvc3ByaXRlcy9wb3dlcnVwX292ZXJjbG9jay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Bvd2VydXBfbWFnbmV0JywgJ2Fzc2V0cy9zcHJpdGVzL3Bvd2VydXBfbWFnbmV0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG93ZXJ1cF9zaGllbGQnLCAnYXNzZXRzL3Nwcml0ZXMvcG93ZXJ1cF9zaGllbGQucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzID0gW107XG4gICAgdGhpcy5zaW1DbG9jayA9IDA7XG4gICAgdGhpcy5jb252ZXlvck9mZnNldCA9IDA7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gMS4gVGlsZWFibGUgZnV0dXJpc3RpYyBmYWN0b3J5IGZsb29yXG4gICAgdGhpcy5mbG9vclRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICdmYWN0b3J5X2Zsb29yJykuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMuZmxvb3JUaWxlLnNldFRpbnQoMHg5ZmIyYzcpO1xuICAgIHRoaXMuZmxvb3JUaWxlLnNldFRpbGVTY2FsZSgwLjM4LCAwLjM4KTtcblxuICAgIC8vIDIuIEdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMuYmVsdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gMy4gUmFpbCAmIEJveCB0ZXh0IGxhYmVscyAocG9zaXRpb25lZCBkeW5hbWljYWxseSBpbiBsYXlvdXQpXG4gICAgY29uc3QgZm9udEZhbWlseSA9ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICB0aGlzLnJhaWxUZXh0cyA9IHtcbiAgICAgIHRvcFRlbnM6IHRoaXMuYWRkLnRleHQoMCwgMCwgJz8nLCB7IGZvbnRGYW1pbHksIGZvbnRTaXplOiAnMjRweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmZmZmZmYnIH0pLnNldE9yaWdpbigwLjUpLFxuICAgICAgdG9wT25lczogdGhpcy5hZGQudGV4dCgwLCAwLCAnPycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcyNHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2ZmZmZmZicgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgICBsZWZ0VGVuczogdGhpcy5hZGQudGV4dCgwLCAwLCAnPycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcyNHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2ZmZmZmZicgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgICBsZWZ0T25lczogdGhpcy5hZGQudGV4dCgwLCAwLCAnPycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcyNHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2ZmZmZmZicgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgfTtcbiAgICB0aGlzLnJhaWxTdWJUZXh0cyA9IHtcbiAgICAgIHRvcFRlbnM6IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1RFTlMnLCB7IGZvbnRGYW1pbHksIGZvbnRTaXplOiAnMTBweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyM3ZGQzZmMnIH0pLnNldE9yaWdpbigwLjUpLFxuICAgICAgdG9wT25lczogdGhpcy5hZGQudGV4dCgwLCAwLCAnT05FUycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcxMHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzZlZTdiNycgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgICBsZWZ0VGVuczogdGhpcy5hZGQudGV4dCgwLCAwLCAnVEVOUycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcxMHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzdkZDNmYycgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgICBsZWZ0T25lczogdGhpcy5hZGQudGV4dCgwLCAwLCAnT05FUycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcxMHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2ZjZDM0ZCcgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgfTtcbiAgICB0aGlzLnJhaWxQbHVzVGV4dHMgPSB7XG4gICAgICB0b3A6IHRoaXMuYWRkLnRleHQoMCwgMCwgJysnLCB7IGZvbnRGYW1pbHksIGZvbnRTaXplOiAnMjJweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyMzOGJkZjgnIH0pLnNldE9yaWdpbigwLjUpLFxuICAgICAgbGVmdDogdGhpcy5hZGQudGV4dCgwLCAwLCAnKycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcyMnB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzM4YmRmOCcgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgfTtcblxuICAgIHRoaXMuYm94RXFUZXh0cyA9IHtcbiAgICAgIHR0OiB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IGZvbnRGYW1pbHksIGZvbnRTaXplOiAnMTVweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNiYWU2ZmQnIH0pLnNldE9yaWdpbigwLjUpLFxuICAgICAgb3Q6IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcxNHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2E3ZjNkMCcgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgICB0bzogdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyBmb250RmFtaWx5LCBmb250U2l6ZTogJzE0cHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjZmRlNjhhJyB9KS5zZXRPcmlnaW4oMC41KSxcbiAgICAgIG9vOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IGZvbnRGYW1pbHksIGZvbnRTaXplOiAnMTNweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmYmNmZTgnIH0pLnNldE9yaWdpbigwLjUpLFxuICAgIH07XG4gICAgdGhpcy5ib3hWYWxUZXh0cyA9IHtcbiAgICAgIHR0OiB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IGZvbnRGYW1pbHksIGZvbnRTaXplOiAnMzBweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmZmZmZmYnIH0pLnNldE9yaWdpbigwLjUpLFxuICAgICAgb3Q6IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHsgZm9udEZhbWlseSwgZm9udFNpemU6ICcyNHB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2ZmZmZmZicgfSkuc2V0T3JpZ2luKDAuNSksXG4gICAgICB0bzogdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgeyBmb250RmFtaWx5LCBmb250U2l6ZTogJzI0cHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjZmZmZmZmJyB9KS5zZXRPcmlnaW4oMC41KSxcbiAgICAgIG9vOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7IGZvbnRGYW1pbHksIGZvbnRTaXplOiAnMjBweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmZmZmZmYnIH0pLnNldE9yaWdpbigwLjUpLFxuICAgIH07XG5cbiAgICAvLyA0LiBDb21wbGV0ZWQgQ3JhdGUgc3ByaXRlIChzaG93biBkdXJpbmcgbGF1bmNoKVxuICAgIHRoaXMuY3JhdGVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY3JhdGVfY29tcGxldGVkJykuc2V0VmlzaWJsZShmYWxzZSkuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gNS4gRmluYWwgU3VtIG92ZXJsYXkgdGV4dHMgKGRyYXduIG9uIHRvcCBvZiB3ZWxkZWQgY3JhdGUgZHVyaW5nIHN1bW1pbmcgcGhhc2UpXG4gICAgdGhpcy5zdW1Qcm9tcHRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHksXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgICBzdHJva2U6ICcjMDcxMDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3VtVmFsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5LFxuICAgICAgICBmb250U2l6ZTogJzM4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRlMDQ3JyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTAxZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDYuIE92ZXJoZWFkIFJvYm90aWMgQXNzZW1ibHkgQXJtcyAobGVmdCAmIHJpZ2h0IGdhbnRyaWVzKVxuICAgIHRoaXMubGVmdEFybSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyb2JvdGljX2FybScpLnNldE9yaWdpbigwLjE0LCAwLjUpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnJpZ2h0QXJtID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvYm90aWNfYXJtJykuc2V0T3JpZ2luKDAuMTQsIDAuNSkuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gNy4gQmVsdCBKYW0gSGF6YXJkIFNwcml0ZVxuICAgIHRoaXMuamFtU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnamFtX2dlYXInKVxuICAgICAgLnNldERlcHRoKDI0KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuamFtTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0pBTSEgVEFQIC8gU1dJUEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHksXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjOTkxYjFiJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA4LiBUb3AgRlggZ3JhcGhpY3MgKHNwYXJrcywgd2VsZCBhcmNzLCBzaGllbGQgZG9tZSwgamFtIHByb2dyZXNzIHJpbmcpXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gUG9pbnRlciBpbnRlcmFjdGlvbiBmb3IgZGlyZWN0IHNsb3Qgc2VsZWN0aW9uICYgYmVsdCBqYW0gdGFwL3N3aXBlXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmphbS5hY3RpdmUpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMuamFtU3ByaXRlLngsIHRoaXMuamFtU3ByaXRlLnkpO1xuICAgICAgICBpZiAoZGlzdCA8PSB0aGlzLmphbVNwcml0ZS5kaXNwbGF5V2lkdGggKiAwLjcyKSB7XG4gICAgICAgICAgdGhpcy5qYW1Qb2ludGVyRG93biA9IHRydWU7XG4gICAgICAgICAgdGhpcy5oaXRCZWx0SmFtKDIyLCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmhhbmRsZUNhbnZhc1RhcChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCB8fCAhdGhpcy5qYW0uYWN0aXZlKSByZXR1cm47XG4gICAgICBpZiAoIXBvaW50ZXIuaXNEb3duICYmICF0aGlzLmphbVBvaW50ZXJEb3duKSByZXR1cm47XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy5qYW1TcHJpdGUueCwgdGhpcy5qYW1TcHJpdGUueSk7XG4gICAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIGlmIChkaXN0IDw9IHRoaXMuamFtU3ByaXRlLmRpc3BsYXlXaWR0aCAqIDAuNzUgJiYgbm93IC0gdGhpcy5sYXN0U3dpcGVNcyA+IDEyMCkge1xuICAgICAgICB0aGlzLmxhc3RTd2lwZU1zID0gbm93O1xuICAgICAgICB0aGlzLmhpdEJlbHRKYW0oMTgsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuamFtUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgIHRoaXMucmVzZXRBcm1zVG9SZXN0KCk7XG4gICAgdGhpcy5kcmF3U2NlbmUoKTtcblxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgICAgdGhpcy5kcmF3U2NlbmUoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgncmVhZHknKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IHRoaXMubWF4TGl2ZXM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubWF4U3RyZWFrID0gMDtcbiAgICB0aGlzLmNyYXRlc1NoaXBwZWQgPSAwO1xuICAgIHRoaXMucG93ZXJVcHMgPSB7IG92ZXJjbG9jazogMSwgbWFnbmV0OiAyLCBzaGllbGQ6IDEgfTtcbiAgICB0aGlzLmJ1ZmZzID0geyBvdmVyY2xvY2tDcmF0ZXNMZWZ0OiAwLCBzaGllbGRBY3RpdmU6IGZhbHNlIH07XG4gICAgdGhpcy5qYW0gPSB7IGFjdGl2ZTogZmFsc2UsIHByb2dyZXNzOiAwLCB0aW1lTGVmdDogMCwgbWF4VGltZTogMTMgfTtcbiAgICB0aGlzLm9yZGVyc1VudGlsSmFtID0gMjtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5sb2FkT3JkZXIoMSk7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzbmFwJyk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE9yZGVyKG9yZGVyTnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVyID0gZ2VuZXJhdGVPcmRlcihvcmRlck51bSk7XG4gICAgdGhpcy5waGFzZSA9ICdyYWlscyc7XG4gICAgdGhpcy5hY3RpdmVTbG90ID0gJ3RvcFRlbnMnO1xuICAgIHRoaXMuaW5wdXRCdWZmZXIgPSAnJztcbiAgICB0aGlzLnJhaWxWYWx1ZXMgPSB7IHRvcFRlbnM6IG51bGwsIHRvcE9uZXM6IG51bGwsIGxlZnRUZW5zOiBudWxsLCBsZWZ0T25lczogbnVsbCB9O1xuICAgIHRoaXMucmFpbExvY2tlZCA9IHsgdG9wVGVuczogZmFsc2UsIHRvcE9uZXM6IGZhbHNlLCBsZWZ0VGVuczogZmFsc2UsIGxlZnRPbmVzOiBmYWxzZSB9O1xuICAgIHRoaXMuYm94VmFsdWVzID0geyB0dDogbnVsbCwgb3Q6IG51bGwsIHRvOiBudWxsLCBvbzogbnVsbCB9O1xuICAgIHRoaXMubWlzbWF0Y2hlZEJveGVzID0gW107XG4gICAgdGhpcy5taXNtYXRjaFNoYWtlID0gMDtcbiAgICB0aGlzLmJveEV4cGFuZEFuaW0gPSAwO1xuICAgIHRoaXMud2VsZFRpbWVyID0gMDtcbiAgICB0aGlzLmxhdW5jaFRpbWVyID0gMDtcbiAgICB0aGlzLmNyYXRlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3VtUHJvbXB0VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1bVZhbFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZXRDb2FjaChgU3RlcCAxOiBTcGxpdCAke3RoaXMub3JkZXIuZmFjdG9yQX0gaW50byB0ZW5zICsgb25lcyBvbiB0aGUgVG9wIFJhaWwuYCwgJ2luZm8nKTtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEZhY3RvcnlTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiB0aGlzLm1heExpdmVzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIG1heFN0cmVhazogdGhpcy5tYXhTdHJlYWssXG4gICAgICBjcmF0ZXNTaGlwcGVkOiB0aGlzLmNyYXRlc1NoaXBwZWQsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIG9yZGVyOiB0aGlzLm9yZGVyLFxuICAgICAgYWN0aXZlU2xvdDogdGhpcy5hY3RpdmVTbG90LFxuICAgICAgaW5wdXRCdWZmZXI6IHRoaXMuaW5wdXRCdWZmZXIsXG4gICAgICByYWlsVmFsdWVzOiB7IC4uLnRoaXMucmFpbFZhbHVlcyB9LFxuICAgICAgcmFpbExvY2tlZDogeyAuLi50aGlzLnJhaWxMb2NrZWQgfSxcbiAgICAgIGJveFZhbHVlczogeyAuLi50aGlzLmJveFZhbHVlcyB9LFxuICAgICAgbWlzbWF0Y2hlZEJveGVzOiBbLi4udGhpcy5taXNtYXRjaGVkQm94ZXNdLFxuICAgICAgamFtOiB7IC4uLnRoaXMuamFtIH0sXG4gICAgICBwb3dlclVwczogeyAuLi50aGlzLnBvd2VyVXBzIH0sXG4gICAgICBidWZmczogeyAuLi50aGlzLmJ1ZmZzIH0sXG4gICAgICBjb2FjaE1lc3NhZ2U6IHRoaXMuY29hY2hNZXNzYWdlLFxuICAgICAgY29hY2hUb25lOiB0aGlzLmNvYWNoVG9uZSxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMubGVmdEFybVBvcy54KSwgeTogTWF0aC5yb3VuZCh0aGlzLmxlZnRBcm1Qb3MueSkgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U25hcHNob3QoKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRDb2FjaChtc2c6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ3dhcm4nIHwgJ3N1Y2Nlc3MnKTogdm9pZCB7XG4gICAgdGhpcy5jb2FjaE1lc3NhZ2UgPSBtc2c7XG4gICAgdGhpcy5jb2FjaFRvbmUgPSB0b25lO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gSU5QVVQgQUNUSU9OUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBpbnB1dERpZ2l0KGRpZ2l0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd3ZWxkaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnbGF1bmNoaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG1heExlbiA9IHRoaXMucGhhc2UgPT09ICdyYWlscycgPyAyIDogNDtcbiAgICBpZiAodGhpcy5pbnB1dEJ1ZmZlci5sZW5ndGggPj0gbWF4TGVuKSByZXR1cm47XG4gICAgaWYgKHRoaXMuaW5wdXRCdWZmZXIgPT09ICcwJykge1xuICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9IGRpZ2l0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmlucHV0QnVmZmVyICs9IGRpZ2l0O1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgaW5wdXRCYWNrc3BhY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmlucHV0QnVmZmVyLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuaW5wdXRCdWZmZXIgPSB0aGlzLmlucHV0QnVmZmVyLnNsaWNlKDAsIC0xKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaWNrJywgMC44NSk7XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RTbG90KHNsb3Q6IEFjdGl2ZVNsb3RJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JhaWxzJyAmJiBSQUlMX09SREVSLmluY2x1ZGVzKHNsb3QgYXMgUmFpbFNsb3RJZCkpIHtcbiAgICAgIGNvbnN0IHJTbG90ID0gc2xvdCBhcyBSYWlsU2xvdElkO1xuICAgICAgaWYgKHRoaXMucmFpbExvY2tlZFtyU2xvdF0pIHJldHVybjtcbiAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IHJTbG90O1xuICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9IHRoaXMucmFpbFZhbHVlc1tyU2xvdF0gIT09IG51bGwgPyBTdHJpbmcodGhpcy5yYWlsVmFsdWVzW3JTbG90XSkgOiAnJztcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaWNrJywgMS4xKTtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYm94ZXMnICYmIEJPWF9PUkRFUi5pbmNsdWRlcyhzbG90IGFzIEJveFNsb3RJZCkpIHtcbiAgICAgIGNvbnN0IGJTbG90ID0gc2xvdCBhcyBCb3hTbG90SWQ7XG4gICAgICAvLyBTYXZlIGN1cnJlbnQgYnVmZmVyIGlmIG5vbi1lbXB0eSBiZWZvcmUgc3dpdGNoaW5nXG4gICAgICBpZiAoQk9YX09SREVSLmluY2x1ZGVzKHRoaXMuYWN0aXZlU2xvdCBhcyBCb3hTbG90SWQpICYmIHRoaXMuaW5wdXRCdWZmZXIgIT09ICcnKSB7XG4gICAgICAgIHRoaXMuYm94VmFsdWVzW3RoaXMuYWN0aXZlU2xvdCBhcyBCb3hTbG90SWRdID0gcGFyc2VJbnQodGhpcy5pbnB1dEJ1ZmZlciwgMTApO1xuICAgICAgfVxuICAgICAgdGhpcy5hY3RpdmVTbG90ID0gYlNsb3Q7XG4gICAgICB0aGlzLmlucHV0QnVmZmVyID0gdGhpcy5ib3hWYWx1ZXNbYlNsb3RdICE9PSBudWxsID8gU3RyaW5nKHRoaXMuYm94VmFsdWVzW2JTbG90XSkgOiAnJztcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NsaWNrJywgMS4xKTtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNvbmZpcm1DdXJyZW50SW5wdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmphbS5hY3RpdmUpIHtcbiAgICAgIHRoaXMuaGl0QmVsdEphbSgyNSwgdGhpcy5qYW1TcHJpdGUueCwgdGhpcy5qYW1TcHJpdGUueSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdyYWlscycpIHtcbiAgICAgIHRoaXMuY29uZmlybVJhaWxTbG90KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYm94ZXMnKSB7XG4gICAgICB0aGlzLmNvbmZpcm1Cb3hTbG90KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc3VtbWluZycpIHtcbiAgICAgIHRoaXMuY29uZmlybUZpbmFsU3VtKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJQcmltYXJ5QWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5qYW0uYWN0aXZlKSB7XG4gICAgICB0aGlzLmhpdEJlbHRKYW0oMjYsIHRoaXMuamFtU3ByaXRlLngsIHRoaXMuamFtU3ByaXRlLnkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JhaWxzJykge1xuICAgICAgdGhpcy5jb25maXJtUmFpbFNsb3QoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdib3hlcycpIHtcbiAgICAgIC8vIENvbW1pdCBhY3RpdmUgaW5wdXQgaWYgYW55XG4gICAgICBpZiAoQk9YX09SREVSLmluY2x1ZGVzKHRoaXMuYWN0aXZlU2xvdCBhcyBCb3hTbG90SWQpICYmIHRoaXMuaW5wdXRCdWZmZXIgIT09ICcnKSB7XG4gICAgICAgIHRoaXMuYm94VmFsdWVzW3RoaXMuYWN0aXZlU2xvdCBhcyBCb3hTbG90SWRdID0gcGFyc2VJbnQodGhpcy5pbnB1dEJ1ZmZlciwgMTApO1xuICAgICAgICB0aGlzLmlucHV0QnVmZmVyID0gJyc7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5hcmVBbGxCb3hlc0ZpbGxlZCgpKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclN1bW1pbmdQcmVzcygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZXRDb2FjaCgnRmlsbCBhbGwgNCBwcm9wb3J0aW9uYWwgc3ViLW1vZHVsZXMgYmVmb3JlIGZpcmluZyB0aGUgU3VtbWluZyBQcmVzcyEnLCAnd2FybicpO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd3ZWxkX2ZhaWwnLCAxLjEpO1xuICAgICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3N1bW1pbmcnKSB7XG4gICAgICB0aGlzLmNvbmZpcm1GaW5hbFN1bSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29uZmlybVJhaWxTbG90KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0QnVmZmVyID09PSAnJykgcmV0dXJuO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmFjdGl2ZVNsb3QgYXMgUmFpbFNsb3RJZDtcbiAgICBjb25zdCB2YWwgPSBwYXJzZUludCh0aGlzLmlucHV0QnVmZmVyLCAxMCk7XG4gICAgY29uc3QgZXhwZWN0ZWQgPSB0aGlzLm9yZGVyW3Nsb3RdO1xuICAgIGNvbnN0IGZhY3RvciA9IHNsb3Quc3RhcnRzV2l0aCgndG9wJykgPyB0aGlzLm9yZGVyLmZhY3RvckEgOiB0aGlzLm9yZGVyLmZhY3RvckI7XG5cbiAgICBpZiAodmFsID09PSBleHBlY3RlZCkge1xuICAgICAgdGhpcy5yYWlsVmFsdWVzW3Nsb3RdID0gdmFsO1xuICAgICAgdGhpcy5yYWlsTG9ja2VkW3Nsb3RdID0gdHJ1ZTtcbiAgICAgIHRoaXMuaW5wdXRCdWZmZXIgPSAnJztcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NuYXAnKTtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRTbG90Q2VudGVyKHNsb3QpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhwdC54LCBwdC55LCAxMiwgMHgzOGJkZjgpO1xuXG4gICAgICAvLyBBZHZhbmNlIHRvIG5leHQgdW5sb2NrZWQgcmFpbCBzbG90XG4gICAgICBjb25zdCBuZXh0ID0gUkFJTF9PUkRFUi5maW5kKChyKSA9PiAhdGhpcy5yYWlsTG9ja2VkW3JdKTtcbiAgICAgIGlmIChuZXh0KSB7XG4gICAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IG5leHQ7XG4gICAgICAgIGNvbnN0IG5leHRGYWN0b3IgPSBuZXh0LnN0YXJ0c1dpdGgoJ3RvcCcpID8gdGhpcy5vcmRlci5mYWN0b3JBIDogdGhpcy5vcmRlci5mYWN0b3JCO1xuICAgICAgICBjb25zdCBzaWRlTGFiZWwgPSBuZXh0LnN0YXJ0c1dpdGgoJ3RvcCcpID8gJ1RvcCBSYWlsJyA6ICdMZWZ0IFJhaWwnO1xuICAgICAgICB0aGlzLnNldENvYWNoKGBMb2NrZWQgJHt2YWx9ISBOb3cgZW50ZXIgdGhlICR7bmV4dC5lbmRzV2l0aCgnVGVucycpID8gJ3RlbnMnIDogJ29uZXMnfSBwYXJ0IG9mICR7bmV4dEZhY3Rvcn0gb24gdGhlICR7c2lkZUxhYmVsfS5gLCAnc3VjY2VzcycpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQWxsIDQgcmFpbHMgbG9ja2VkIC0+IGV4cGFuZCBwcm9wb3J0aW9uYWwgNC1yZWdpb24gYXJlYSBtb2RlbCFcbiAgICAgICAgdGhpcy5waGFzZSA9ICdib3hlcyc7XG4gICAgICAgIHRoaXMuYm94RXhwYW5kQW5pbSA9IDA7XG4gICAgICAgIHRoaXMuYWN0aXZlU2xvdCA9ICd0dCc7XG4gICAgICAgIHRoaXMuaW5wdXRCdWZmZXIgPSAnJztcbiAgICAgICAgdGhpcy5zZXRDb2FjaChgUmFpbHMgbG9ja2VkISBGaWxsIGFsbCA0IHBhcnRpYWwgcHJvZHVjdHMsIHRoZW4gZmlyZSB0aGUgV0VMRCBQUkVTUy5gLCAnc3VjY2VzcycpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCd3ZWxkX2ZhaWwnLCAxLjE1KTtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRTbG90Q2VudGVyKHNsb3QpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhwdC54LCBwdC55LCAxMCwgMHhmODcxNzEpO1xuICAgICAgdGhpcy5zZXRDb2FjaChnZXRSYWlsSGludChzbG90LCB2YWwsIGV4cGVjdGVkLCBmYWN0b3IpLCAnd2FybicpO1xuICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9ICcnO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25maXJtQm94U2xvdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5hY3RpdmVTbG90IGFzIEJveFNsb3RJZDtcbiAgICBpZiAodGhpcy5pbnB1dEJ1ZmZlciAhPT0gJycpIHtcbiAgICAgIHRoaXMuYm94VmFsdWVzW3Nsb3RdID0gcGFyc2VJbnQodGhpcy5pbnB1dEJ1ZmZlciwgMTApO1xuICAgICAgLy8gQ2xlYXIgbWlzbWF0Y2ggaGlnaGxpZ2h0IG9uIHRoaXMgYm94IG9uY2UgZWRpdGVkXG4gICAgICB0aGlzLm1pc21hdGNoZWRCb3hlcyA9IHRoaXMubWlzbWF0Y2hlZEJveGVzLmZpbHRlcigoYikgPT4gYiAhPT0gc2xvdCk7XG4gICAgICB0aGlzLmlucHV0QnVmZmVyID0gJyc7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzbmFwJywgMC45NSk7XG4gICAgfVxuXG4gICAgLy8gTW92ZSB0byBuZXh0IGVtcHR5IG9yIG1pc21hdGNoZWQgYm94XG4gICAgY29uc3QgbmV4dE1pc21hdGNoID0gdGhpcy5taXNtYXRjaGVkQm94ZXNbMF07XG4gICAgaWYgKG5leHRNaXNtYXRjaCkge1xuICAgICAgdGhpcy5hY3RpdmVTbG90ID0gbmV4dE1pc21hdGNoO1xuICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9ICcnO1xuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpZHggPSBCT1hfT1JERVIuaW5kZXhPZihzbG90KTtcbiAgICBjb25zdCBuZXh0RW1wdHkgPVxuICAgICAgQk9YX09SREVSLnNsaWNlKGlkeCArIDEpLmZpbmQoKGIpID0+IHRoaXMuYm94VmFsdWVzW2JdID09PSBudWxsKSA/P1xuICAgICAgQk9YX09SREVSLmZpbmQoKGIpID0+IHRoaXMuYm94VmFsdWVzW2JdID09PSBudWxsKTtcblxuICAgIGlmIChuZXh0RW1wdHkpIHtcbiAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IG5leHRFbXB0eTtcbiAgICAgIHRoaXMuaW5wdXRCdWZmZXIgPSAnJztcbiAgICAgIHRoaXMuc2V0Q29hY2goYFNldCAke2dldEJveEVxdWF0aW9uKHRoaXMub3JkZXIsIG5leHRFbXB0eSl9IGluIHRoZSBoaWdobGlnaHRlZCBtb2R1bGUuYCwgJ2luZm8nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQWxsIDQgZmlsbGVkIC0+IHJlYWR5IGZvciBTdW1taW5nIFByZXNzIChwcmVzc2luZyBFbnRlciBhZ2FpbiBmaXJlcyBpdCEpXG4gICAgICB0aGlzLnNldENvYWNoKCdBbGwgNCBtb2R1bGVzIGxvYWRlZCEgSGl0IFdFTEQgJiBTVU0gUFJFU1MgKG9yIHByZXNzIEVudGVyKSB0byB3ZWxkIScsICdzdWNjZXNzJyk7XG4gICAgICAvLyBJZiB1c2VyIGhpdCBFbnRlciB3aXRoIGVtcHR5IGJ1ZmZlciBhbmQgYWxsIDQgZmlsbGVkLCB0cmlnZ2VyIHdlbGQgaW1tZWRpYXRlbHlcbiAgICAgIHRoaXMudHJpZ2dlclN1bW1pbmdQcmVzcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIGFyZUFsbEJveGVzRmlsbGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBCT1hfT1JERVIuZXZlcnkoKGIpID0+IHRoaXMuYm94VmFsdWVzW2JdICE9PSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclN1bW1pbmdQcmVzcygpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3dlbGRpbmcnO1xuICAgIHRoaXMud2VsZFRpbWVyID0gMC42NTtcbiAgICBjb25zdCB3cm9uZyA9IEJPWF9PUkRFUi5maWx0ZXIoKGIpID0+IHRoaXMuYm94VmFsdWVzW2JdICE9PSB0aGlzLm9yZGVyLnBhcnRpYWxzW2JdKTtcbiAgICB0aGlzLndlbGRNYXRjaGVkID0gd3JvbmcubGVuZ3RoID09PSAwO1xuICAgIHRoaXMubWlzbWF0Y2hlZEJveGVzID0gd3Jvbmc7XG5cbiAgICBpZiAodGhpcy53ZWxkTWF0Y2hlZCkge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnd2VsZF9vaycpO1xuICAgICAgdGhpcy5zZXRDb2FjaCgnV0VMRElORyBGTFVTSCEgQWxsIGZvdXIgcGFydGlhbCBwcm9kdWN0cyBtYXRjaCEnLCAnc3VjY2VzcycpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmxheW91dC5zcGxpdFgsIHRoaXMubGF5b3V0LnNwbGl0WSwgMjYsIDB4MzhiZGY4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnd2VsZF9mYWlsJyk7XG4gICAgICB0aGlzLm1pc21hdGNoU2hha2UgPSAwLjU1O1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgZm9yIChjb25zdCBiIG9mIHdyb25nKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRTbG90Q2VudGVyKGIpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKHB0LngsIHB0LnksIDE4LCAweGY5NzMxNik7XG4gICAgICB9XG4gICAgICBjb25zdCBlcSA9IGdldEJveEVxdWF0aW9uKHRoaXMub3JkZXIsIHdyb25nWzBdKTtcbiAgICAgIHRoaXMuc2V0Q29hY2goYE1JU01BVENIISBNb2R1bGUgJHtlcX0gcGh5c2ljYWxseSByZWZ1c2VkIHRvIHdlbGQgZmx1c2ggXHUyMDE0IGZpeCBoaWdobGlnaHRlZCByZWdpb24hYCwgJ3dhcm4nKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29uZmlybUZpbmFsU3VtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0QnVmZmVyID09PSAnJykgcmV0dXJuO1xuICAgIGNvbnN0IHZhbCA9IHBhcnNlSW50KHRoaXMuaW5wdXRCdWZmZXIsIDEwKTtcbiAgICBpZiAodmFsID09PSB0aGlzLm9yZGVyLnRvdGFsKSB7XG4gICAgICB0aGlzLmxhdW5jaENvbXBsZXRlZENyYXRlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3dlbGRfZmFpbCcsIDEuMDUpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmxheW91dC5ncmlkWCArIHRoaXMubGF5b3V0LmdyaWRXIC8gMiwgdGhpcy5sYXlvdXQuZ3JpZFkgKyB0aGlzLmxheW91dC5ncmlkSCAvIDIsIDE2LCAweGY4NzE3MSk7XG4gICAgICBjb25zdCBwID0gdGhpcy5vcmRlci5wYXJ0aWFscztcbiAgICAgIHRoaXMuc2V0Q29hY2goYE5vdCBxdWl0ZSAke3ZhbH0hIEFkZCAke3AudHR9ICsgJHtwLm90fSArICR7cC50b30gKyAke3Aub299IGNhcmVmdWxseS5gLCAnd2FybicpO1xuICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9ICcnO1xuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxhdW5jaENvbXBsZXRlZENyYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnbGF1bmNoaW5nJztcbiAgICB0aGlzLmxhdW5jaFRpbWVyID0gMS4xNTtcbiAgICB0aGlzLmNyYXRlc1NoaXBwZWQgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGlmICh0aGlzLnN0cmVhayA+IHRoaXMubWF4U3RyZWFrKSB0aGlzLm1heFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuXG4gICAgY29uc3QgYmFzZVB0cyA9IDE1MCArIHRoaXMub3JkZXIub3JkZXJOdW1iZXIgKiAyMDtcbiAgICBjb25zdCBzdHJlYWtNdWx0ID0gTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3IoKHRoaXMuc3RyZWFrIC0gMSkgLyAyKSk7XG4gICAgY29uc3Qgb3ZlcmNsb2NrTXVsdCA9IHRoaXMuYnVmZnMub3ZlcmNsb2NrQ3JhdGVzTGVmdCA+IDAgPyAyIDogMTtcbiAgICBjb25zdCBlYXJuZWQgPSBiYXNlUHRzICogc3RyZWFrTXVsdCAqIG92ZXJjbG9ja011bHQ7XG4gICAgdGhpcy5zY29yZSArPSBlYXJuZWQ7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnYmVzdFNjb3JlJywgdGhpcy5iZXN0U2NvcmUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmJ1ZmZzLm92ZXJjbG9ja0NyYXRlc0xlZnQgPiAwKSB7XG4gICAgICB0aGlzLmJ1ZmZzLm92ZXJjbG9ja0NyYXRlc0xlZnQgLT0gMTtcbiAgICB9XG5cbiAgICAvLyBSZXdhcmQgcG93ZXItdXBzIG9uIHN0cmVhayBtaWxlc3RvbmVzXG4gICAgbGV0IGJvbnVzTXNnID0gJyc7XG4gICAgaWYgKHRoaXMuc3RyZWFrID4gMCAmJiB0aGlzLnN0cmVhayAlIDMgPT09IDApIHtcbiAgICAgIHRoaXMucG93ZXJVcHMub3ZlcmNsb2NrICs9IDE7XG4gICAgICBib251c01zZyA9ICcgKzEgT1ZFUkNMT0NLISc7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNyYXRlc1NoaXBwZWQgJSAyID09PSAwKSB7XG4gICAgICB0aGlzLnBvd2VyVXBzLm1hZ25ldCArPSAxO1xuICAgICAgYm9udXNNc2cgPSAnICsxIE1BR05FVCEnO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGNvbXBsZXRlZCBjcmF0ZSBvdmVyIHRoZSBncmlkXG4gICAgY29uc3QgY3ggPSB0aGlzLmxheW91dC5ncmlkWCArIHRoaXMubGF5b3V0LmdyaWRXIC8gMjtcbiAgICBjb25zdCBjeSA9IHRoaXMubGF5b3V0LmdyaWRZICsgdGhpcy5sYXlvdXQuZ3JpZEggLyAyO1xuICAgIHRoaXMuY3JhdGVTcHJpdGUuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IE1hdGgubWluKHRoaXMubGF5b3V0LmdyaWRXLCB0aGlzLmxheW91dC5ncmlkSCkgLyAzNDA7XG4gICAgdGhpcy5jcmF0ZVNwcml0ZS5zZXRTY2FsZSh0YXJnZXRTY2FsZSkuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnN1bVByb21wdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zdW1WYWxUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5hdWRpbz8ucGxheSgnbGF1bmNoJyk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyhjeCwgY3ksIDMwLCAweDM0ZDM5OSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChjeCwgY3kgLSAzMCwgYCske2Vhcm5lZH0ke292ZXJjbG9ja011bHQgPiAxID8gJyAoMlx1MDBENyBPVkVSQ0xPQ0shKScgOiAnJ31gLCAnI2ZkZTA0NycpO1xuICAgIHRoaXMuc2V0Q29hY2goYENSQVRFIFNISVBQRUQhICR7dGhpcy5vcmRlci5mYWN0b3JBfSBcdTAwRDcgJHt0aGlzLm9yZGVyLmZhY3RvckJ9ID0gJHt0aGlzLm9yZGVyLnRvdGFsfSEke2JvbnVzTXNnfWAsICdzdWNjZXNzJyk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFBPV0VSLVVQUyAmIEJFTFQgSkFNUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB1c2VQb3dlclVwKHR5cGU6IFBvd2VyVXBUeXBlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBvd2VyVXBzW3R5cGVdIDw9IDApIHJldHVybjtcblxuICAgIGlmICh0eXBlID09PSAnb3ZlcmNsb2NrJykge1xuICAgICAgdGhpcy5wb3dlclVwcy5vdmVyY2xvY2sgLT0gMTtcbiAgICAgIHRoaXMuYnVmZnMub3ZlcmNsb2NrQ3JhdGVzTGVmdCArPSAyO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgncG93ZXJ1cCcpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmxheW91dC5ncmlkWCArIHRoaXMubGF5b3V0LmdyaWRXIC8gMiwgdGhpcy5sYXlvdXQuZ3JpZFkgKyB0aGlzLmxheW91dC5ncmlkSCAvIDIsIDI0LCAweGZiYmYyNCk7XG4gICAgICB0aGlzLnNldENvYWNoKCdPVkVSQ0xPQ0sgQUNUSVZFISAyXHUwMEQ3IHNjb3JlIG9uIHRoZSBuZXh0IDIgY3JhdGVzIScsICdzdWNjZXNzJyk7XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ3NoaWVsZCcpIHtcbiAgICAgIGlmICh0aGlzLmJ1ZmZzLnNoaWVsZEFjdGl2ZSkge1xuICAgICAgICB0aGlzLnNldENvYWNoKCdTaGllbGQgR2VuZXJhdG9yIGlzIGFscmVhZHkgYWN0aXZlIG9uIHRoZSBjb252ZXlvciEnLCAnaW5mbycpO1xuICAgICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnBvd2VyVXBzLnNoaWVsZCAtPSAxO1xuICAgICAgdGhpcy5idWZmcy5zaGllbGRBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgncG93ZXJ1cCcsIDEuMTUpO1xuICAgICAgaWYgKHRoaXMuamFtLmFjdGl2ZSkge1xuICAgICAgICB0aGlzLmNsZWFyQmVsdEphbSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2V0Q29hY2goJ1NISUVMRCBHRU5FUkFUT1IgT05MSU5FISBOZXh0IEJlbHQgSmFtIHdpbGwgYmUgdmFwb3JpemVkLicsICdzdWNjZXNzJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ21hZ25ldCcpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnd2VsZGluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2xhdW5jaGluZycpIHJldHVybjtcbiAgICAgIHRoaXMucG93ZXJVcHMubWFnbmV0IC09IDE7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdwb3dlcnVwJywgMS4yNSk7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3JhaWxzJykge1xuICAgICAgICBjb25zdCBzbG90ID0gdGhpcy5hY3RpdmVTbG90IGFzIFJhaWxTbG90SWQ7XG4gICAgICAgIHRoaXMuaW5wdXRCdWZmZXIgPSBTdHJpbmcodGhpcy5vcmRlcltzbG90XSk7XG4gICAgICAgIHRoaXMuY29uZmlybVJhaWxTbG90KCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdib3hlcycpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9ICh0aGlzLm1pc21hdGNoZWRCb3hlc1swXSA/PyB0aGlzLmFjdGl2ZVNsb3QpIGFzIEJveFNsb3RJZDtcbiAgICAgICAgdGhpcy5hY3RpdmVTbG90ID0gc2xvdDtcbiAgICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9IFN0cmluZyh0aGlzLm9yZGVyLnBhcnRpYWxzW3Nsb3RdKTtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLmdldFNsb3RDZW50ZXIoc2xvdCk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3MocHQueCwgcHQueSwgMTgsIDB4MjJkM2VlKTtcbiAgICAgICAgdGhpcy5jb25maXJtQm94U2xvdCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnc3VtbWluZycpIHtcbiAgICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9IFN0cmluZyh0aGlzLm9yZGVyLnRvdGFsKTtcbiAgICAgICAgdGhpcy5jb25maXJtRmluYWxTdW0oKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJlbHRKYW0oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5qYW0uYWN0aXZlKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5idWZmcy5zaGllbGRBY3RpdmUpIHtcbiAgICAgIHRoaXMuYnVmZnMuc2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2phbV9jbGVhcicpO1xuICAgICAgY29uc3QganggPSB0aGlzLmxheW91dC5ncmlkWCArIHRoaXMubGF5b3V0LmdyaWRXICsgMzA7XG4gICAgICBjb25zdCBqeSA9IHRoaXMubGF5b3V0LmJlbHRZO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhqeCwganksIDI2LCAweDM0ZDM5OSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGp4IC0gNDAsIGp5IC0gMzAsICdTSElFTEQgQkxPQ0tFRCBKQU0hICsxMDAnLCAnIzM0ZDM5OScpO1xuICAgICAgdGhpcy5zZXRDb2FjaCgnU2hpZWxkIEdlbmVyYXRvciB2YXBvcml6ZWQgYW4gaW5jb21pbmcgQmVsdCBKYW0hICgrMTAwKScsICdzdWNjZXNzJyk7XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuamFtID0geyBhY3RpdmU6IHRydWUsIHByb2dyZXNzOiAwLCB0aW1lTGVmdDogMTMsIG1heFRpbWU6IDEzIH07XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnamFtX2FsYXJtJyk7XG4gICAgdGhpcy5zZXRDb2FjaCgnQkVMVCBKQU0gREVURUNURUQhIFRhcCBvciBzd2lwZSB0aGUgamFtbWVkIGdlYXIgKG9yIHByZXNzIFNQQUNFKSB0byByZXNldCBwcmVzc3VyZSEnLCAnd2FybicpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgaGl0QmVsdEphbShhbW91bnQ6IG51bWJlciwgZnhYPzogbnVtYmVyLCBmeFk/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuamFtLmFjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuamFtLnByb2dyZXNzID0gTWF0aC5taW4oMTAwLCB0aGlzLmphbS5wcm9ncmVzcyArIGFtb3VudCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnamFtX3RhcCcpO1xuICAgIGNvbnN0IHN4ID0gZnhYID8/IHRoaXMuamFtU3ByaXRlLng7XG4gICAgY29uc3Qgc3kgPSBmeFkgPz8gdGhpcy5qYW1TcHJpdGUueTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHN4LCBzeSwgMTAsIDB4ZmJiZjI0KTtcbiAgICB0aGlzLmphbVNwcml0ZS5zZXRTY2FsZSh0aGlzLmphbVNwcml0ZS5zY2FsZVggKiAwLjkpO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTIpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5qYW0ucHJvZ3Jlc3MgPj0gMTAwKSB7XG4gICAgICB0aGlzLmNsZWFyQmVsdEphbShmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckJlbHRKYW0odmlhU2hpZWxkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5qYW0uYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5qYW0ucHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuamFtU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuamFtTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgYm9udXMgPSB2aWFTaGllbGQgPyAxMDAgOiA3NTtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2Jlc3RTY29yZScsIHRoaXMuYmVzdFNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5wb3dlclVwcy5zaGllbGQgPSBNYXRoLm1pbigzLCB0aGlzLnBvd2VyVXBzLnNoaWVsZCArICh2aWFTaGllbGQgPyAwIDogMSkpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2phbV9jbGVhcicpO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5qYW1TcHJpdGUueCwgdGhpcy5qYW1TcHJpdGUueSwgMjQsIDB4MzRkMzk5KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuamFtU3ByaXRlLnggLSAzMCwgdGhpcy5qYW1TcHJpdGUueSAtIDM1LCBgUFJFU1NVUkUgUkVTRVQhICske2JvbnVzfWAsICcjMzRkMzk5Jyk7XG4gICAgdGhpcy5zZXRDb2FjaChgQmVsdCBKYW0gY2xlYXJlZCEgKyR7Ym9udXN9IHB0cyAmICsxIFNoaWVsZCBtb2R1bGUuYCwgJ3N1Y2Nlc3MnKTtcbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gU0lNVUxBVElPTiAmIFVQREFURSA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oTWF0aC5tYXgoc2Vjb25kcywgMCksIDAuMSk7XG4gICAgbGV0IHJlbWFpbmluZyA9IHNlY29uZHM7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBNYXRoLm1pbihyZW1haW5pbmcsIDAuMDUpO1xuICAgICAgdGhpcy5hZHZhbmNlTG9naWMoc3RlcCk7XG4gICAgICByZW1haW5pbmcgLT0gc3RlcDtcbiAgICB9XG4gICAgdGhpcy5kcmF3U2NlbmUoKTtcbiAgfVxuXG4gIHB1YmxpYyBvdmVycmlkZSB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuYWR2YW5jZUxvZ2ljKGR0KTtcbiAgICB0aGlzLmRyYXdTY2VuZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlTG9naWMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltQ2xvY2sgKz0gZHQ7XG5cbiAgICAvLyBTY3JvbGwgY29udmV5b3IgYmVsdFxuICAgIGNvbnN0IGJlbHRTcGVlZCA9IHRoaXMuamFtLmFjdGl2ZSA/IDAgOiB0aGlzLnBoYXNlID09PSAnbGF1bmNoaW5nJyA/IDQyMCA6IHRoaXMuYnVmZnMub3ZlcmNsb2NrQ3JhdGVzTGVmdCA+IDAgPyA3NSA6IDQyO1xuICAgIHRoaXMuY29udmV5b3JPZmZzZXQgPSAodGhpcy5jb252ZXlvck9mZnNldCArIGJlbHRTcGVlZCAqIGR0KSAlIDQ4O1xuXG4gICAgLy8gU21vb3RobHkgZXhwYW5kIDQgcHJvcG9ydGlvbmFsIGJveGVzIG9uY2UgcmFpbHMgYXJlIGxvY2tlZFxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncmFpbHMnICYmIHRoaXMuYm94RXhwYW5kQW5pbSA8IDEpIHtcbiAgICAgIHRoaXMuYm94RXhwYW5kQW5pbSA9IE1hdGgubWluKDEsIHRoaXMuYm94RXhwYW5kQW5pbSArIGR0ICogMy42KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5taXNtYXRjaFNoYWtlID4gMCkge1xuICAgICAgdGhpcy5taXNtYXRjaFNoYWtlID0gTWF0aC5tYXgoMCwgdGhpcy5taXNtYXRjaFNoYWtlIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIFdlbGRpbmcgcHJlc3MgdGltZXJcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3dlbGRpbmcnKSB7XG4gICAgICB0aGlzLndlbGRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLndlbGRUaW1lciA8PSAwKSB7XG4gICAgICAgIGlmICh0aGlzLndlbGRNYXRjaGVkKSB7XG4gICAgICAgICAgdGhpcy5waGFzZSA9ICdzdW1taW5nJztcbiAgICAgICAgICB0aGlzLmFjdGl2ZVNsb3QgPSAnc3VtJztcbiAgICAgICAgICB0aGlzLmlucHV0QnVmZmVyID0gJyc7XG4gICAgICAgICAgY29uc3QgcCA9IHRoaXMub3JkZXIucGFydGlhbHM7XG4gICAgICAgICAgdGhpcy5zZXRDb2FjaChgV2VsZCBmbHVzaCEgTm93IGFkZCBhbGwgNCBwYXJ0czogJHtwLnR0fSArICR7cC5vdH0gKyAke3AudG99ICsgJHtwLm9vfSA9ID9gLCAnc3VjY2VzcycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGhhc2UgPSAnYm94ZXMnO1xuICAgICAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IHRoaXMubWlzbWF0Y2hlZEJveGVzWzBdID8/ICd0dCc7XG4gICAgICAgICAgdGhpcy5pbnB1dEJ1ZmZlciA9ICcnO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JhdGUgbGF1bmNoIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnbGF1bmNoaW5nJykge1xuICAgICAgdGhpcy5sYXVuY2hUaW1lciAtPSBkdDtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gMSAtIE1hdGgubWF4KDAsIHRoaXMubGF1bmNoVGltZXIpIC8gMS4xNTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMubGF5b3V0LmdyaWRYICsgdGhpcy5sYXlvdXQuZ3JpZFcgLyAyO1xuICAgICAgY29uc3QgZW5kWCA9IHRoaXMubGF5b3V0LnBsYXlXICsgMTgwO1xuICAgICAgY29uc3QgZWFzZWQgPSBwcm9ncmVzcyAqIHByb2dyZXNzO1xuICAgICAgdGhpcy5jcmF0ZVNwcml0ZS54ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WCwgZW5kWCwgZWFzZWQpO1xuICAgICAgdGhpcy5jcmF0ZVNwcml0ZS55ID0gdGhpcy5sYXlvdXQuZ3JpZFkgKyB0aGlzLmxheW91dC5ncmlkSCAvIDI7XG5cbiAgICAgIGlmICh0aGlzLmxhdW5jaFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5vcmRlcnNVbnRpbEphbSAtPSAxO1xuICAgICAgICB0aGlzLmxvYWRPcmRlcih0aGlzLm9yZGVyLm9yZGVyTnVtYmVyICsgMSk7XG4gICAgICAgIGlmICh0aGlzLm9yZGVyc1VudGlsSmFtIDw9IDApIHtcbiAgICAgICAgICB0aGlzLm9yZGVyc1VudGlsSmFtID0gMjtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJCZWx0SmFtKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCZWx0IEphbSBvdmVyaGVhdCBjb3VudGRvd25cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmphbS5hY3RpdmUpIHtcbiAgICAgIHRoaXMuamFtLnRpbWVMZWZ0IC09IGR0O1xuICAgICAgaWYgKHRoaXMuamFtLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5qYW0uYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuamFtU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmphbUxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3dlbGRfZmFpbCcsIDAuOCk7XG4gICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy5zZXRDb2FjaCgnQ29udmV5b3IgSW50ZWdyaXR5IGRlcGxldGVkISBTaGlmdCBjb21wbGV0ZS4nLCAnd2FybicpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2V0Q29hY2goJ0JlbHQgSmFtIG92ZXJoZWF0ZWQhIC0xIEludGVncml0eS4gRW1lcmdlbmN5IHByZXNzdXJlIHJlc2V0IGVuZ2FnZWQuJywgJ3dhcm4nKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgICBzLnZ4ICo9IDAuOTQ7XG4gICAgICAgIHMudnkgKj0gMC45NDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgdGV4dHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmdCA9IHRoaXMuZmxvYXRpbmdUZXh0c1tpXTtcbiAgICAgIGZ0LmxpZmUgLT0gZHQ7XG4gICAgICBmdC50ZXh0T2JqLnkgKz0gZnQudnkgKiBkdDtcbiAgICAgIGZ0LnRleHRPYmouc2V0QWxwaGEoTWF0aC5tYXgoMCwgZnQubGlmZSAvIGZ0Lm1heExpZmUpKTtcbiAgICAgIGlmIChmdC5saWZlIDw9IDApIHtcbiAgICAgICAgZnQudGV4dE9iai5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSByb2JvdGljIGFybXMgc21vb3RobHkgdG93YXJkIHRhcmdldFxuICAgIHRoaXMudXBkYXRlUm9ib3RpY0FybXMoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSb2JvdGljQXJtcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGFybVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTC5iYXlXIC8gODIwLCAwLjM0LCAwLjU2KTtcbiAgICBjb25zdCBhcm1SZWFjaCA9IDM0MCAqIGFybVNjYWxlO1xuICAgIGNvbnN0IGJhc2VMWCA9IE1hdGgubWF4KC0yNCwgTC5iYXlYIC0gYXJtUmVhY2ggKiAwLjY4KTtcbiAgICBjb25zdCBiYXNlTFkgPSBMLmdyaWRZICsgTC5ncmlkSCAqIDAuNDI7XG4gICAgY29uc3QgYmFzZVJYID0gTWF0aC5taW4oTC5wbGF5VyArIDI0LCBMLmJheVggKyBMLmJheVcgKyBhcm1SZWFjaCAqIDAuNjgpO1xuICAgIGNvbnN0IGJhc2VSWSA9IEwuZ3JpZFkgKyBMLmdyaWRIICogMC41MjtcblxuICAgIGxldCB0YXJnZXRMWCA9IGJhc2VMWDtcbiAgICBsZXQgdGFyZ2V0TFkgPSBiYXNlTFk7XG4gICAgbGV0IHRhcmdldExSb3QgPSAwO1xuICAgIGxldCB0YXJnZXRSWCA9IGJhc2VSWDtcbiAgICBsZXQgdGFyZ2V0UlkgPSBiYXNlUlk7XG4gICAgbGV0IHRhcmdldFJSb3QgPSBNYXRoLlBJO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0YXJnZXRMUm90ID0gTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDEuMykgKiAwLjIyO1xuICAgICAgdGFyZ2V0UlJvdCA9IE1hdGguUEkgLSBNYXRoLnNpbih0aGlzLnNpbUNsb2NrICogMS4xICsgMSkgKiAwLjIyO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3dlbGRpbmcnKSB7XG4gICAgICBjb25zdCByZWNvaWwgPSAhdGhpcy53ZWxkTWF0Y2hlZCAmJiB0aGlzLndlbGRUaW1lciA8IDAuNCA/IC00NSA6IDA7XG4gICAgICB0YXJnZXRMWCA9IEwuYmF5WCAtIDE4ICsgcmVjb2lsO1xuICAgICAgdGFyZ2V0TFkgPSBMLnNwbGl0WTtcbiAgICAgIHRhcmdldExSb3QgPSAwO1xuICAgICAgdGFyZ2V0UlggPSBMLmJheVggKyBMLmJheVcgKyAxOCAtIHJlY29pbDtcbiAgICAgIHRhcmdldFJZID0gTC5zcGxpdFk7XG4gICAgICB0YXJnZXRSUm90ID0gTWF0aC5QSTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuamFtLmFjdGl2ZSkge1xuICAgICAgdGFyZ2V0UlggPSB0aGlzLmphbVNwcml0ZS54ICsgYXJtUmVhY2ggKiAwLjcyO1xuICAgICAgdGFyZ2V0UlkgPSB0aGlzLmphbVNwcml0ZS55O1xuICAgICAgdGFyZ2V0UlJvdCA9IE1hdGguUEkgKyBNYXRoLnNpbih0aGlzLnNpbUNsb2NrICogMTgpICogMC4xO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3JhaWxzJyB8fCB0aGlzLnBoYXNlID09PSAnYm94ZXMnKSB7XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0U2xvdENlbnRlcih0aGlzLmFjdGl2ZVNsb3QpO1xuICAgICAgaWYgKHB0LnggPD0gTC5ncmlkWCArIEwuZ3JpZFcgKiAwLjU1KSB7XG4gICAgICAgIHRhcmdldExSb3QgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLmF0YW4yKHB0LnkgLSBiYXNlTFksIHB0LnggLSBiYXNlTFgpLCAtMC41NSwgMC41NSk7XG4gICAgICAgIHRhcmdldExZID0gUGhhc2VyLk1hdGguTGluZWFyKGJhc2VMWSwgcHQueSwgMC40NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0YXJnZXRSUm90ID0gTWF0aC5hdGFuMihwdC55IC0gYmFzZVJZLCBwdC54IC0gYmFzZVJYKTtcbiAgICAgICAgdGFyZ2V0UlkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYmFzZVJZLCBwdC55LCAwLjQ1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBsZXJwID0gTWF0aC5taW4oMSwgZHQgKiAodGhpcy5idWZmcy5vdmVyY2xvY2tDcmF0ZXNMZWZ0ID4gMCA/IDE0IDogOSkpO1xuICAgIHRoaXMubGVmdEFybVBvcy54ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMubGVmdEFybVBvcy54LCB0YXJnZXRMWCwgbGVycCk7XG4gICAgdGhpcy5sZWZ0QXJtUG9zLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5sZWZ0QXJtUG9zLnksIHRhcmdldExZLCBsZXJwKTtcbiAgICB0aGlzLmxlZnRBcm1Qb3Mucm90ID0gUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8odGhpcy5sZWZ0QXJtUG9zLnJvdCwgdGFyZ2V0TFJvdCwgZHQgKiA2KTtcblxuICAgIHRoaXMucmlnaHRBcm1Qb3MueCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnJpZ2h0QXJtUG9zLngsIHRhcmdldFJYLCBsZXJwKTtcbiAgICB0aGlzLnJpZ2h0QXJtUG9zLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5yaWdodEFybVBvcy55LCB0YXJnZXRSWSwgbGVycCk7XG4gICAgdGhpcy5yaWdodEFybVBvcy5yb3QgPSBQaGFzZXIuTWF0aC5BbmdsZS5Sb3RhdGVUbyh0aGlzLnJpZ2h0QXJtUG9zLnJvdCwgdGFyZ2V0UlJvdCwgZHQgKiA2KTtcblxuICAgIHRoaXMubGVmdEFybS5zZXRQb3NpdGlvbih0aGlzLmxlZnRBcm1Qb3MueCwgdGhpcy5sZWZ0QXJtUG9zLnkpLnNldFJvdGF0aW9uKHRoaXMubGVmdEFybVBvcy5yb3QpLnNldFNjYWxlKGFybVNjYWxlKTtcbiAgICB0aGlzLnJpZ2h0QXJtLnNldFBvc2l0aW9uKHRoaXMucmlnaHRBcm1Qb3MueCwgdGhpcy5yaWdodEFybVBvcy55KS5zZXRSb3RhdGlvbih0aGlzLnJpZ2h0QXJtUG9zLnJvdCkuc2V0U2NhbGUoYXJtU2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldEFybXNUb1Jlc3QoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGFybVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTC5iYXlXIC8gODIwLCAwLjM0LCAwLjU2KTtcbiAgICBjb25zdCBhcm1SZWFjaCA9IDM0MCAqIGFybVNjYWxlO1xuICAgIHRoaXMubGVmdEFybVBvcyA9IHsgeDogTWF0aC5tYXgoLTI0LCBMLmJheVggLSBhcm1SZWFjaCAqIDAuNjgpLCB5OiBMLmdyaWRZICsgTC5ncmlkSCAqIDAuNDIsIHJvdDogMCB9O1xuICAgIHRoaXMucmlnaHRBcm1Qb3MgPSB7IHg6IE1hdGgubWluKEwucGxheVcgKyAyNCwgTC5iYXlYICsgTC5iYXlXICsgYXJtUmVhY2ggKiAwLjY4KSwgeTogTC5ncmlkWSArIEwuZ3JpZEggKiAwLjUyLCByb3Q6IE1hdGguUEkgfTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IExBWU9VVCAmIFJFTkRFUklORyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmZsb29yVGlsZS5zZXRTaXplKHcsIGgpO1xuXG4gICAgY29uc3QgaXNDb21wYWN0UGhvbmUgPSBoIDw9IDQ2MDtcbiAgICBjb25zdCBjb25zb2xlUmVzZXJ2ZSA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnXG4gICAgICAgID8gaXNDb21wYWN0UGhvbmVcbiAgICAgICAgICA/IDIzNlxuICAgICAgICAgIDogdyA8PSA5MDBcbiAgICAgICAgICAgID8gMjMwXG4gICAgICAgICAgICA6IE1hdGgubWluKDI4OCwgTWF0aC5tYXgoMjIyLCB3ICogMC4yNSkpXG4gICAgICAgIDogMDtcblxuICAgIGNvbnN0IHBsYXlXID0gTWF0aC5tYXgoMzAwLCB3IC0gY29uc29sZVJlc2VydmUpO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc0NvbXBhY3RQaG9uZSA/IDQ4IDogNjg7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzQ29tcGFjdFBob25lID8gNDAgOiA1NDtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCBwbGF5VyAtIDQ0KTtcblxuICAgIGNvbnN0IGJheVcgPSBNYXRoLm1pbihhdmFpbFcgKiAwLjg4LCBhdmFpbEggKiAxLjI0LCA1ODApO1xuICAgIGNvbnN0IGJheUggPSBNYXRoLm1pbihhdmFpbEggKiAwLjksIGJheVcgKiAwLjgyLCA0MzApO1xuICAgIGNvbnN0IGJheVggPSAocGxheVcgLSBiYXlXKSAvIDI7XG4gICAgY29uc3QgYmF5WSA9IHRvcFNhZmUgKyAoYXZhaWxIIC0gYmF5SCkgLyAyO1xuXG4gICAgY29uc3QgcmFpbFRoaWNrID0gUGhhc2VyLk1hdGguQ2xhbXAoYmF5SCAqIDAuMTc1LCA0MiwgNjQpO1xuICAgIGNvbnN0IGdyaWRYID0gYmF5WCArIHJhaWxUaGljayArIDEwO1xuICAgIGNvbnN0IGdyaWRZID0gYmF5WSArIHJhaWxUaGljayArIDEwO1xuICAgIGNvbnN0IGdyaWRXID0gYmF5VyAtIHJhaWxUaGljayAtIDEwO1xuICAgIGNvbnN0IGdyaWRIID0gYmF5SCAtIHJhaWxUaGljayAtIDEwO1xuXG4gICAgY29uc3QgcmF0aW9YID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5vcmRlci50b3BUZW5zIC8gdGhpcy5vcmRlci5mYWN0b3JBLCAwLjU4LCAwLjc0KTtcbiAgICBjb25zdCByYXRpb1kgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLm9yZGVyLmxlZnRUZW5zIC8gdGhpcy5vcmRlci5mYWN0b3JCLCAwLjU4LCAwLjc0KTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgcGxheVcsXG4gICAgICB0b3BTYWZlLFxuICAgICAgYm90dG9tU2FmZSxcbiAgICAgIGJheVgsXG4gICAgICBiYXlZLFxuICAgICAgYmF5VyxcbiAgICAgIGJheUgsXG4gICAgICByYWlsVGhpY2ssXG4gICAgICBncmlkWCxcbiAgICAgIGdyaWRZLFxuICAgICAgZ3JpZFcsXG4gICAgICBncmlkSCxcbiAgICAgIHNwbGl0WDogZ3JpZFggKyBncmlkVyAqIHJhdGlvWCxcbiAgICAgIHNwbGl0WTogZ3JpZFkgKyBncmlkSCAqIHJhdGlvWSxcbiAgICAgIGJlbHRZOiBncmlkWSArIGdyaWRIIC8gMixcbiAgICAgIGJlbHRIOiBNYXRoLm1pbihncmlkSCAqIDAuOTIsIDI2MCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdFJlY3Qoc2xvdDogUmFpbFNsb3RJZCB8IEJveFNsb3RJZCk6IFBoYXNlci5HZW9tLlJlY3RhbmdsZSB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHdMZWZ0ID0gTC5zcGxpdFggLSBMLmdyaWRYO1xuICAgIGNvbnN0IHdSaWdodCA9IEwuZ3JpZFggKyBMLmdyaWRXIC0gTC5zcGxpdFg7XG4gICAgY29uc3QgaFRvcCA9IEwuc3BsaXRZIC0gTC5ncmlkWTtcbiAgICBjb25zdCBoQm90ID0gTC5ncmlkWSArIEwuZ3JpZEggLSBMLnNwbGl0WTtcblxuICAgIHN3aXRjaCAoc2xvdCkge1xuICAgICAgY2FzZSAndG9wVGVucyc6XG4gICAgICAgIHJldHVybiBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKEwuZ3JpZFgsIEwuYmF5WSwgd0xlZnQgLSAxMCwgTC5yYWlsVGhpY2spO1xuICAgICAgY2FzZSAndG9wT25lcyc6XG4gICAgICAgIHJldHVybiBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKEwuc3BsaXRYICsgMTAsIEwuYmF5WSwgd1JpZ2h0IC0gMTAsIEwucmFpbFRoaWNrKTtcbiAgICAgIGNhc2UgJ2xlZnRUZW5zJzpcbiAgICAgICAgcmV0dXJuIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoTC5iYXlYLCBMLmdyaWRZLCBMLnJhaWxUaGljaywgaFRvcCAtIDEwKTtcbiAgICAgIGNhc2UgJ2xlZnRPbmVzJzpcbiAgICAgICAgcmV0dXJuIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoTC5iYXlYLCBMLnNwbGl0WSArIDEwLCBMLnJhaWxUaGljaywgaEJvdCAtIDEwKTtcbiAgICAgIGNhc2UgJ3R0JzpcbiAgICAgICAgcmV0dXJuIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoTC5ncmlkWCwgTC5ncmlkWSwgd0xlZnQsIGhUb3ApO1xuICAgICAgY2FzZSAnb3QnOlxuICAgICAgICByZXR1cm4gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShMLnNwbGl0WCwgTC5ncmlkWSwgd1JpZ2h0LCBoVG9wKTtcbiAgICAgIGNhc2UgJ3RvJzpcbiAgICAgICAgcmV0dXJuIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoTC5ncmlkWCwgTC5zcGxpdFksIHdMZWZ0LCBoQm90KTtcbiAgICAgIGNhc2UgJ29vJzpcbiAgICAgICAgcmV0dXJuIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoTC5zcGxpdFgsIEwuc3BsaXRZLCB3UmlnaHQsIGhCb3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdENlbnRlcihzbG90OiBBY3RpdmVTbG90SWQpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGlmIChzbG90ID09PSAnc3VtJykge1xuICAgICAgcmV0dXJuIHsgeDogdGhpcy5sYXlvdXQuZ3JpZFggKyB0aGlzLmxheW91dC5ncmlkVyAvIDIsIHk6IHRoaXMubGF5b3V0LmdyaWRZICsgdGhpcy5sYXlvdXQuZ3JpZEggLyAyIH07XG4gICAgfVxuICAgIGNvbnN0IHIgPSB0aGlzLmdldFNsb3RSZWN0KHNsb3QpO1xuICAgIHJldHVybiB7IHg6IHIuY2VudGVyWCwgeTogci5jZW50ZXJZIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNhbnZhc1RhcCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncmFpbHMnKSB7XG4gICAgICBmb3IgKGNvbnN0IHIgb2YgUkFJTF9PUkRFUikge1xuICAgICAgICBpZiAodGhpcy5nZXRTbG90UmVjdChyKS5jb250YWlucyh4LCB5KSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0U2xvdChyKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdib3hlcycpIHtcbiAgICAgIGZvciAoY29uc3QgYiBvZiBCT1hfT1JERVIpIHtcbiAgICAgICAgaWYgKHRoaXMuZ2V0U2xvdFJlY3QoYikuY29udGFpbnMoeCwgeSkpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdFNsb3QoYik7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMuYmVsdEdmeC5jbGVhcigpO1xuICAgIHRoaXMuYmF5R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuXG4gICAgLy8gMS4gQ29udmV5b3IgQmVsdCBydW5uaW5nIGhvcml6b250YWxseSBiZWhpbmQgdGhlIGFzc2VtYmx5IGJheVxuICAgIGNvbnN0IGJlbHRUb3AgPSBMLmJlbHRZIC0gTC5iZWx0SCAvIDI7XG4gICAgdGhpcy5iZWx0R2Z4LmZpbGxTdHlsZSgweDBkMTcyNiwgMC45Mik7XG4gICAgdGhpcy5iZWx0R2Z4LmZpbGxSZWN0KDAsIGJlbHRUb3AsIHRoaXMuc2NhbGUud2lkdGgsIEwuYmVsdEgpO1xuXG4gICAgLy8gTWV0YWxsaWMgdG9wICYgYm90dG9tIGNvbnZleW9yIHJhaWxzXG4gICAgdGhpcy5iZWx0R2Z4LmZpbGxTdHlsZSgweDMzNGU2ZSwgMSk7XG4gICAgdGhpcy5iZWx0R2Z4LmZpbGxSZWN0KDAsIGJlbHRUb3AgLSAxMCwgdGhpcy5zY2FsZS53aWR0aCwgMTApO1xuICAgIHRoaXMuYmVsdEdmeC5maWxsUmVjdCgwLCBiZWx0VG9wICsgTC5iZWx0SCwgdGhpcy5zY2FsZS53aWR0aCwgMTApO1xuICAgIHRoaXMuYmVsdEdmeC5saW5lU3R5bGUoMiwgdGhpcy5idWZmcy5vdmVyY2xvY2tDcmF0ZXNMZWZ0ID4gMCA/IDB4ZmJiZjI0IDogMHgzOGJkZjgsIDAuNik7XG4gICAgdGhpcy5iZWx0R2Z4LmxpbmVCZXR3ZWVuKDAsIGJlbHRUb3AgLSAyLCB0aGlzLnNjYWxlLndpZHRoLCBiZWx0VG9wIC0gMik7XG4gICAgdGhpcy5iZWx0R2Z4LmxpbmVCZXR3ZWVuKDAsIGJlbHRUb3AgKyBMLmJlbHRIICsgMiwgdGhpcy5zY2FsZS53aWR0aCwgYmVsdFRvcCArIEwuYmVsdEggKyAyKTtcblxuICAgIC8vIE1vdmluZyBjb252ZXlvciBjaGV2cm9uIHJvbGxlcnNcbiAgICB0aGlzLmJlbHRHZngubGluZVN0eWxlKDMsIDB4MjYzYjU0LCAwLjkpO1xuICAgIGZvciAobGV0IHggPSAtNDggKyB0aGlzLmNvbnZleW9yT2Zmc2V0OyB4IDwgdGhpcy5zY2FsZS53aWR0aCArIDQ4OyB4ICs9IDQ4KSB7XG4gICAgICB0aGlzLmJlbHRHZngubGluZUJldHdlZW4oeCwgYmVsdFRvcCArIDEwLCB4ICsgMTYsIEwuYmVsdFkpO1xuICAgICAgdGhpcy5iZWx0R2Z4LmxpbmVCZXR3ZWVuKHggKyAxNiwgTC5iZWx0WSwgeCwgYmVsdFRvcCArIEwuYmVsdEggLSAxMCk7XG4gICAgfVxuXG4gICAgLy8gMi4gQXNzZW1ibHkgQmF5IEZyYW1lICYgQ29ybmVyIEFuY2hvclxuICAgIHRoaXMuYmF5R2Z4LmZpbGxTdHlsZSgweDBiMTUyNCwgMC44OCk7XG4gICAgdGhpcy5iYXlHZnguZmlsbFJvdW5kZWRSZWN0KEwuYmF5WCAtIDEwLCBMLmJheVkgLSAxMCwgTC5iYXlXICsgMjAsIEwuYmF5SCArIDIwLCAxNCk7XG4gICAgdGhpcy5iYXlHZngubGluZVN0eWxlKDIuNSwgdGhpcy5idWZmcy5vdmVyY2xvY2tDcmF0ZXNMZWZ0ID4gMCA/IDB4ZmJiZjI0IDogMHg0Yjc3YTMsIDAuODUpO1xuICAgIHRoaXMuYmF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KEwuYmF5WCAtIDEwLCBMLmJheVkgLSAxMCwgTC5iYXlXICsgMjAsIEwuYmF5SCArIDIwLCAxNCk7XG5cbiAgICAvLyBDb3JuZXIgbXVsdGlwbGljYXRpb24gZW1ibGVtIChcdTAwRDcpXG4gICAgdGhpcy5iYXlHZnguZmlsbFN0eWxlKDB4MTYyODQwLCAxKTtcbiAgICB0aGlzLmJheUdmeC5maWxsUm91bmRlZFJlY3QoTC5iYXlYLCBMLmJheVksIEwucmFpbFRoaWNrLCBMLnJhaWxUaGljaywgOCk7XG4gICAgdGhpcy5iYXlHZngubGluZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuNSk7XG4gICAgdGhpcy5iYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QoTC5iYXlYLCBMLmJheVksIEwucmFpbFRoaWNrLCBMLnJhaWxUaGljaywgOCk7XG4gICAgY29uc3QgY3ggPSBMLmJheVggKyBMLnJhaWxUaGljayAvIDI7XG4gICAgY29uc3QgY3kgPSBMLmJheVkgKyBMLnJhaWxUaGljayAvIDI7XG4gICAgdGhpcy5iYXlHZngubGluZVN0eWxlKDMsIDB4MzhiZGY4LCAwLjkpO1xuICAgIHRoaXMuYmF5R2Z4LmxpbmVCZXR3ZWVuKGN4IC0gOCwgY3kgLSA4LCBjeCArIDgsIGN5ICsgOCk7XG4gICAgdGhpcy5iYXlHZngubGluZUJldHdlZW4oY3ggKyA4LCBjeSAtIDgsIGN4IC0gOCwgY3kgKyA4KTtcblxuICAgIC8vIDMuIFRvcCAmIExlZnQgUGxhY2UtVmFsdWUgUmFpbHNcbiAgICB0aGlzLnJhaWxQbHVzVGV4dHMudG9wLnNldFBvc2l0aW9uKEwuc3BsaXRYLCBMLmJheVkgKyBMLnJhaWxUaGljayAvIDIpO1xuICAgIHRoaXMucmFpbFBsdXNUZXh0cy5sZWZ0LnNldFBvc2l0aW9uKEwuYmF5WCArIEwucmFpbFRoaWNrIC8gMiwgTC5zcGxpdFkpO1xuXG4gICAgY29uc3QgcmFpbEZvbnRQeCA9IEwucmFpbFRoaWNrIDwgNDggPyAxOCA6IDIzO1xuICAgIGZvciAoY29uc3QgciBvZiBSQUlMX09SREVSKSB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5nZXRTbG90UmVjdChyKTtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAncmFpbHMnICYmIHRoaXMuYWN0aXZlU2xvdCA9PT0gcjtcbiAgICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMucmFpbExvY2tlZFtyXTtcblxuICAgICAgY29uc3QgZmlsbCA9IGxvY2tlZCA/IDB4MGUzYTU0IDogaXNBY3RpdmUgPyAweDFkM2I1ZSA6IDB4MTMyMjM2O1xuICAgICAgY29uc3QgYm9yZGVyID0gbG9ja2VkID8gMHgzNGQzOTkgOiBpc0FjdGl2ZSA/IDB4ZmJiZjI0IDogMHg0NzZhOGY7XG4gICAgICB0aGlzLmJheUdmeC5maWxsU3R5bGUoZmlsbCwgMC45Nik7XG4gICAgICB0aGlzLmJheUdmeC5maWxsUm91bmRlZFJlY3QocmVjdC54LCByZWN0LnksIHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0LCA4KTtcbiAgICAgIHRoaXMuYmF5R2Z4LmxpbmVTdHlsZShpc0FjdGl2ZSA/IDMgOiAxLjUsIGJvcmRlciwgMSk7XG4gICAgICB0aGlzLmJheUdmeC5zdHJva2VSb3VuZGVkUmVjdChyZWN0LngsIHJlY3QueSwgcmVjdC53aWR0aCwgcmVjdC5oZWlnaHQsIDgpO1xuXG4gICAgICBjb25zdCBkaXNwbGF5VmFsID0gbG9ja2VkXG4gICAgICAgID8gU3RyaW5nKHRoaXMucmFpbFZhbHVlc1tyXSlcbiAgICAgICAgOiBpc0FjdGl2ZSAmJiB0aGlzLmlucHV0QnVmZmVyICE9PSAnJ1xuICAgICAgICAgID8gdGhpcy5pbnB1dEJ1ZmZlclxuICAgICAgICAgIDogJz8nO1xuXG4gICAgICB0aGlzLnJhaWxUZXh0c1tyXVxuICAgICAgICAuc2V0VGV4dChkaXNwbGF5VmFsKVxuICAgICAgICAuc2V0Rm9udFNpemUocmFpbEZvbnRQeClcbiAgICAgICAgLnNldENvbG9yKGxvY2tlZCA/ICcjNmVlN2I3JyA6IGlzQWN0aXZlID8gJyNmZGUwNDcnIDogJyM5NGEzYjgnKVxuICAgICAgICAuc2V0UG9zaXRpb24ocmVjdC5jZW50ZXJYLCByZWN0LmNlbnRlclkgKyA0KTtcblxuICAgICAgdGhpcy5yYWlsU3ViVGV4dHNbcl1cbiAgICAgICAgLnNldFBvc2l0aW9uKHJlY3QuY2VudGVyWCwgcmVjdC55ICsgOSlcbiAgICAgICAgLnNldFZpc2libGUocmVjdC5oZWlnaHQgPj0gNDApO1xuICAgIH1cblxuICAgIC8vIDQuIEZvdXIgUHJvcG9ydGlvbmFsIFN1Yi1Nb2R1bGUgUmVnaW9uc1xuICAgIGNvbnN0IHNob3dCb3hlcyA9IHRoaXMucGhhc2UgIT09ICdsYXVuY2hpbmcnO1xuICAgIGNvbnN0IGdhcCA9IHRoaXMucGhhc2UgPT09ICdzdW1taW5nJyB8fCAodGhpcy5waGFzZSA9PT0gJ3dlbGRpbmcnICYmIHRoaXMud2VsZE1hdGNoZWQpID8gMiA6IDg7XG4gICAgY29uc3QgZXhwYW5kID0gdGhpcy5waGFzZSA9PT0gJ3JhaWxzJyA/IDAuMjUgOiAwLjI1ICsgMC43NSAqIHRoaXMuYm94RXhwYW5kQW5pbTtcblxuICAgIGZvciAoY29uc3QgYiBvZiBCT1hfT1JERVIpIHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmdldFNsb3RSZWN0KGIpO1xuICAgICAgY29uc3QgaXNNaXNtYXRjaGVkID0gdGhpcy5taXNtYXRjaGVkQm94ZXMuaW5jbHVkZXMoYik7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5waGFzZSA9PT0gJ2JveGVzJyAmJiB0aGlzLmFjdGl2ZVNsb3QgPT09IGI7XG4gICAgICBjb25zdCBjZmcgPSBCT1hfQ09MT1JTW2JdO1xuXG4gICAgICAvLyBQaHlzaWNhbCBib3VuY2UtYmFjayBvZmZzZXQgaWYgbWlzbWF0Y2hlZCFcbiAgICAgIGxldCBvZmZYID0gMDtcbiAgICAgIGxldCBvZmZZID0gMDtcbiAgICAgIGlmIChpc01pc21hdGNoZWQpIHtcbiAgICAgICAgY29uc3QgZGlyWCA9IGIgPT09ICd0dCcgfHwgYiA9PT0gJ3RvJyA/IC0xIDogMTtcbiAgICAgICAgY29uc3QgZGlyWSA9IGIgPT09ICd0dCcgfHwgYiA9PT0gJ290JyA/IC0xIDogMTtcbiAgICAgICAgY29uc3Qgc2hha2UgPSB0aGlzLm1pc21hdGNoU2hha2UgPiAwID8gTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDU1KSAqIDYgOiAwO1xuICAgICAgICBvZmZYID0gZGlyWCAqIDkgKyBzaGFrZTtcbiAgICAgICAgb2ZmWSA9IGRpclkgKiA5O1xuICAgICAgfVxuXG4gICAgICBjb25zdCBpbnNldCA9IGdhcCAvIDI7XG4gICAgICBjb25zdCBieCA9IHJlY3QueCArIGluc2V0ICsgb2ZmWDtcbiAgICAgIGNvbnN0IGJ5ID0gcmVjdC55ICsgaW5zZXQgKyBvZmZZO1xuICAgICAgY29uc3QgYncgPSBNYXRoLm1heCgyMCwgKHJlY3Qud2lkdGggLSBnYXApICogKHRoaXMucGhhc2UgPT09ICdyYWlscycgPyAxIDogZXhwYW5kKSk7XG4gICAgICBjb25zdCBiaCA9IE1hdGgubWF4KDIwLCAocmVjdC5oZWlnaHQgLSBnYXApICogKHRoaXMucGhhc2UgPT09ICdyYWlscycgPyAxIDogZXhwYW5kKSk7XG5cbiAgICAgIGlmIChzaG93Qm94ZXMpIHtcbiAgICAgICAgY29uc3QgYWxwaGEgPSB0aGlzLnBoYXNlID09PSAncmFpbHMnID8gMC4yOCA6IDAuOTQ7XG4gICAgICAgIHRoaXMuYmF5R2Z4LmZpbGxTdHlsZShpc01pc21hdGNoZWQgPyAweDVjMTQyMCA6IGNmZy5maWxsLCBhbHBoYSk7XG4gICAgICAgIHRoaXMuYmF5R2Z4LmZpbGxSb3VuZGVkUmVjdChieCwgYnksIGJ3LCBiaCwgOCk7XG5cbiAgICAgICAgY29uc3QgYm9yZGVyQ29sb3IgPSBpc01pc21hdGNoZWQgPyAweGY4NzE3MSA6IGlzQWN0aXZlID8gMHhmZGUwNDcgOiBjZmcuYm9yZGVyO1xuICAgICAgICB0aGlzLmJheUdmeC5saW5lU3R5bGUoaXNBY3RpdmUgfHwgaXNNaXNtYXRjaGVkID8gMy41IDogMiwgYm9yZGVyQ29sb3IsIHRoaXMucGhhc2UgPT09ICdyYWlscycgPyAwLjM1IDogMSk7XG4gICAgICAgIHRoaXMuYmF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCA4KTtcblxuICAgICAgICAvLyBNZXRhbGxpYyBpbm5lciBjb3JuZXIgYnJhY2tldHNcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdyYWlscycpIHtcbiAgICAgICAgICB0aGlzLmJheUdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMTQpO1xuICAgICAgICAgIHRoaXMuYmF5R2Z4LmZpbGxSZWN0KGJ4ICsgNiwgYnkgKyA2LCBidyAtIDEyLCAzKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCB2aXNpYmxlVGV4dCA9IHNob3dCb3hlcyAmJiB0aGlzLnBoYXNlICE9PSAncmFpbHMnICYmIHRoaXMucGhhc2UgIT09ICdzdW1taW5nJztcbiAgICAgIHRoaXMuYm94RXFUZXh0c1tiXS5zZXRWaXNpYmxlKHZpc2libGVUZXh0KTtcbiAgICAgIHRoaXMuYm94VmFsVGV4dHNbYl0uc2V0VmlzaWJsZSh2aXNpYmxlVGV4dCk7XG5cbiAgICAgIGlmICh2aXNpYmxlVGV4dCkge1xuICAgICAgICBjb25zdCBlcSA9IGdldEJveEVxdWF0aW9uKHRoaXMub3JkZXIsIGIpO1xuICAgICAgICBjb25zdCByYXdWYWwgPSBpc0FjdGl2ZSAmJiB0aGlzLmlucHV0QnVmZmVyICE9PSAnJyA/IHRoaXMuaW5wdXRCdWZmZXIgOiB0aGlzLmJveFZhbHVlc1tiXSAhPT0gbnVsbCA/IFN0cmluZyh0aGlzLmJveFZhbHVlc1tiXSkgOiAnPyc7XG4gICAgICAgIGNvbnN0IHZhbEZvbnQgPSBiID09PSAndHQnID8gTWF0aC5taW4oMzAsIGJoICogMC4zNCkgOiBNYXRoLm1pbigyNCwgYmggKiAwLjM0KTtcbiAgICAgICAgY29uc3QgZXFGb250ID0gTWF0aC5taW4oMTUsIE1hdGgubWF4KDExLCBiaCAqIDAuMTgpKTtcblxuICAgICAgICB0aGlzLmJveEVxVGV4dHNbYl1cbiAgICAgICAgICAuc2V0VGV4dChlcSlcbiAgICAgICAgICAuc2V0Rm9udFNpemUoTWF0aC5yb3VuZChlcUZvbnQpKVxuICAgICAgICAgIC5zZXRQb3NpdGlvbihieCArIGJ3IC8gMiwgYnkgKyBiaCAqIDAuMjgpO1xuXG4gICAgICAgIHRoaXMuYm94VmFsVGV4dHNbYl1cbiAgICAgICAgICAuc2V0VGV4dChyYXdWYWwpXG4gICAgICAgICAgLnNldEZvbnRTaXplKE1hdGgucm91bmQodmFsRm9udCkpXG4gICAgICAgICAgLnNldENvbG9yKGlzTWlzbWF0Y2hlZCA/ICcjZmNhNWE1JyA6IGlzQWN0aXZlID8gJyNmZGUwNDcnIDogcmF3VmFsID09PSAnPycgPyAnIzk0YTNiOCcgOiAnI2ZmZmZmZicpXG4gICAgICAgICAgLnNldFBvc2l0aW9uKGJ4ICsgYncgLyAyLCBieSArIGJoICogMC42NCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gV2VsZGluZyBQbGFzbWEgQXJjcyAmIFN1bW1pbmcgUGhhc2UgUmVhZG91dFxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnd2VsZGluZycgJiYgdGhpcy53ZWxkTWF0Y2hlZCkge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNSwgMHhlMGYyZmUsIDAuOTUpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihMLmdyaWRYLCBMLnNwbGl0WSwgTC5ncmlkWCArIEwuZ3JpZFcsIEwuc3BsaXRZKTtcbiAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4oTC5zcGxpdFgsIEwuZ3JpZFksIEwuc3BsaXRYLCBMLmdyaWRZICsgTC5ncmlkSCk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgxMiwgMHgzOGJkZjgsIDAuMzUpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihMLmdyaWRYLCBMLnNwbGl0WSwgTC5ncmlkWCArIEwuZ3JpZFcsIEwuc3BsaXRZKTtcbiAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4oTC5zcGxpdFgsIEwuZ3JpZFksIEwuc3BsaXRYLCBMLmdyaWRZICsgTC5ncmlkSCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzdW1taW5nJykge1xuICAgICAgY29uc3QgZ3ggPSBMLmdyaWRYICsgTC5ncmlkVyAvIDI7XG4gICAgICBjb25zdCBneSA9IEwuZ3JpZFkgKyBMLmdyaWRIIC8gMjtcbiAgICAgIHRoaXMuYmF5R2Z4LmZpbGxTdHlsZSgweDA3MTIyMiwgMC44Nik7XG4gICAgICB0aGlzLmJheUdmeC5maWxsUm91bmRlZFJlY3QoTC5ncmlkWCArIDEwLCBMLmdyaWRZICsgMTAsIEwuZ3JpZFcgLSAyMCwgTC5ncmlkSCAtIDIwLCAxMCk7XG4gICAgICB0aGlzLmJheUdmeC5saW5lU3R5bGUoMywgMHgzOGJkZjgsIDAuOTUpO1xuICAgICAgdGhpcy5iYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QoTC5ncmlkWCArIDEwLCBMLmdyaWRZICsgMTAsIEwuZ3JpZFcgLSAyMCwgTC5ncmlkSCAtIDIwLCAxMCk7XG5cbiAgICAgIGNvbnN0IHAgPSB0aGlzLm9yZGVyLnBhcnRpYWxzO1xuICAgICAgdGhpcy5zdW1Qcm9tcHRUZXh0XG4gICAgICAgIC5zZXRUZXh0KGAke3AudHR9ICsgJHtwLm90fSArICR7cC50b30gKyAke3Aub299ID1gKVxuICAgICAgICAuc2V0Rm9udFNpemUoTC5ncmlkVyA8IDI5MCA/IDE1IDogMjApXG4gICAgICAgIC5zZXRQb3NpdGlvbihneCwgZ3kgLSAyNilcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnN1bVZhbFRleHRcbiAgICAgICAgLnNldFRleHQodGhpcy5pbnB1dEJ1ZmZlciAhPT0gJycgPyB0aGlzLmlucHV0QnVmZmVyIDogJz8nKVxuICAgICAgICAuc2V0Rm9udFNpemUoTC5ncmlkVyA8IDI5MCA/IDMwIDogNDApXG4gICAgICAgIC5zZXRQb3NpdGlvbihneCwgZ3kgKyAyNClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3VtUHJvbXB0VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuc3VtVmFsVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyA2LiBTaGllbGQgR2VuZXJhdG9yIEZvcmNlZmllbGQgT3ZlcmxheVxuICAgIGlmICh0aGlzLmJ1ZmZzLnNoaWVsZEFjdGl2ZSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjM1ICsgTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDQpICogMC4xMjtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMsIDB4MzRkMzk5LCBwdWxzZSArIDAuMzUpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VSb3VuZGVkUmVjdChMLmJheVggLSAxNiwgTC5iYXlZIC0gMTYsIEwuYmF5VyArIDMyLCBMLmJheUggKyAzMiwgMTgpO1xuICAgIH1cblxuICAgIC8vIDcuIEJlbHQgSmFtIEhhemFyZCBSZW5kZXJpbmdcbiAgICBpZiAodGhpcy5qYW0uYWN0aXZlKSB7XG4gICAgICBjb25zdCBqeCA9IE1hdGgubWluKEwucGxheVcgLSA2MiwgTC5iYXlYICsgTC5iYXlXICsgNCk7XG4gICAgICBjb25zdCBqeSA9IEwuYmVsdFk7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChMLmJheUggLyA3NjAsIDAuMzQsIDAuNSk7XG4gICAgICBjb25zdCBqaXR0ZXJYID0gTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDQyKSAqIDM7XG4gICAgICBjb25zdCBqaXR0ZXJZID0gTWF0aC5jb3ModGhpcy5zaW1DbG9jayAqIDM2KSAqIDI7XG4gICAgICB0aGlzLmphbVNwcml0ZVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0UG9zaXRpb24oanggKyBqaXR0ZXJYLCBqeSArIGppdHRlclkpXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5qYW1TcHJpdGUuc2NhbGVYIHx8IGJhc2VTY2FsZSwgYmFzZVNjYWxlLCAwLjI1KSlcbiAgICAgICAgLnNldFJvdGF0aW9uKHRoaXMuc2ltQ2xvY2sgKiAxLjQpO1xuXG4gICAgICB0aGlzLmphbUxhYmVsXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbihqeCwgankgLSB0aGlzLmphbVNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC42Mik7XG5cbiAgICAgIC8vIENpcmN1bGFyIGNsZWFyIHByb2dyZXNzIHJpbmcgKyByZWQgb3ZlcmhlYXQgYXJjXG4gICAgICBjb25zdCByID0gdGhpcy5qYW1TcHJpdGUuZGlzcGxheVdpZHRoICogMC41ODtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDYsIDB4N2YxZDFkLCAwLjg1KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGp4LCBqeSwgcik7XG5cbiAgICAgIGNvbnN0IHRpbWVGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5qYW0udGltZUxlZnQgLyB0aGlzLmphbS5tYXhUaW1lLCAwLCAxKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDQsIDB4Zjg3MTcxLCAwLjkpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZnguYXJjKGp4LCBqeSwgciArIDYsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiB0aW1lRnJhYywgZmFsc2UpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGlmICh0aGlzLmphbS5wcm9ncmVzcyA+IDApIHtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNiwgMHgzNGQzOTksIDEpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmFyYyhqeCwganksIHIsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiAodGhpcy5qYW0ucHJvZ3Jlc3MgLyAxMDApLCBmYWxzZSk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmphbVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuamFtTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gOC4gU3BhcmtzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHMuY29sb3IsIGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUgKiBhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZWVkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgY29uc3QgbWF4TGlmZSA9IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4zNTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDcxMDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7IHRleHRPYmo6IHQsIHZ5OiAtNTIsIGxpZmU6IDEuMjUsIG1heExpZmU6IDEuMjUgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IEJveFNsb3RJZCwgTXVsdGlwbGljYXRpb25PcmRlciB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiByYW5kSW50KG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAobWF4IC0gbWluICsgMSkpICsgbWluO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBHcmFkZSA0IG11bHRpLWRpZ2l0IG11bHRpcGxpY2F0aW9uIG9yZGVycyAoMi1kaWdpdCB4IDItZGlnaXQpXG4gKiB3aXRoIG5vbi16ZXJvIG9uZXMgZGlnaXRzIHNvIGFsbCA0IHByb3BvcnRpb25hbCBhcmVhIG1vZGVsIHJlZ2lvbnMgYXJlIG1lYW5pbmdmdWwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZU9yZGVyKG9yZGVyTnVtYmVyOiBudW1iZXIpOiBNdWx0aXBsaWNhdGlvbk9yZGVyIHtcbiAgbGV0IGZhY3RvckE6IG51bWJlcjtcbiAgbGV0IGZhY3RvckI6IG51bWJlcjtcblxuICBpZiAob3JkZXJOdW1iZXIgPT09IDEpIHtcbiAgICAvLyBJY29uaWMgc3RhcnRlciBvcmRlciBtYXRjaGluZyB0aGUgR3JhZGUgNCBhcmVhIG1vZGVsIGV4YW1wbGVcbiAgICBmYWN0b3JBID0gMjQ7XG4gICAgZmFjdG9yQiA9IDM2O1xuICB9IGVsc2UgaWYgKG9yZGVyTnVtYmVyID09PSAyKSB7XG4gICAgZmFjdG9yQSA9IDE0O1xuICAgIGZhY3RvckIgPSAyNTtcbiAgfSBlbHNlIGlmIChvcmRlck51bWJlciA8PSA0KSB7XG4gICAgZmFjdG9yQSA9IHJhbmRJbnQoMSwgMykgKiAxMCArIHJhbmRJbnQoMiwgNik7XG4gICAgZmFjdG9yQiA9IHJhbmRJbnQoMSwgMykgKiAxMCArIHJhbmRJbnQoMiwgNik7XG4gIH0gZWxzZSBpZiAob3JkZXJOdW1iZXIgPD0gNykge1xuICAgIGZhY3RvckEgPSByYW5kSW50KDIsIDUpICogMTAgKyByYW5kSW50KDIsIDgpO1xuICAgIGZhY3RvckIgPSByYW5kSW50KDIsIDUpICogMTAgKyByYW5kSW50KDIsIDgpO1xuICB9IGVsc2Uge1xuICAgIGZhY3RvckEgPSByYW5kSW50KDMsIDgpICogMTAgKyByYW5kSW50KDIsIDkpO1xuICAgIGZhY3RvckIgPSByYW5kSW50KDMsIDgpICogMTAgKyByYW5kSW50KDIsIDkpO1xuICB9XG5cbiAgY29uc3QgdG9wT25lcyA9IGZhY3RvckEgJSAxMDtcbiAgY29uc3QgdG9wVGVucyA9IGZhY3RvckEgLSB0b3BPbmVzO1xuICBjb25zdCBsZWZ0T25lcyA9IGZhY3RvckIgJSAxMDtcbiAgY29uc3QgbGVmdFRlbnMgPSBmYWN0b3JCIC0gbGVmdE9uZXM7XG5cbiAgY29uc3QgcGFydGlhbHM6IFJlY29yZDxCb3hTbG90SWQsIG51bWJlcj4gPSB7XG4gICAgdHQ6IHRvcFRlbnMgKiBsZWZ0VGVucyxcbiAgICBvdDogdG9wT25lcyAqIGxlZnRUZW5zLFxuICAgIHRvOiB0b3BUZW5zICogbGVmdE9uZXMsXG4gICAgb286IHRvcE9uZXMgKiBsZWZ0T25lcyxcbiAgfTtcblxuICByZXR1cm4ge1xuICAgIG9yZGVyTnVtYmVyLFxuICAgIGZhY3RvckEsXG4gICAgZmFjdG9yQixcbiAgICB0b3BUZW5zLFxuICAgIHRvcE9uZXMsXG4gICAgbGVmdFRlbnMsXG4gICAgbGVmdE9uZXMsXG4gICAgcGFydGlhbHMsXG4gICAgdG90YWw6IGZhY3RvckEgKiBmYWN0b3JCLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Qm94RXF1YXRpb24ob3JkZXI6IE11bHRpcGxpY2F0aW9uT3JkZXIsIGJveDogQm94U2xvdElkKTogc3RyaW5nIHtcbiAgc3dpdGNoIChib3gpIHtcbiAgICBjYXNlICd0dCc6XG4gICAgICByZXR1cm4gYCR7b3JkZXIudG9wVGVuc30gXHUwMEQ3ICR7b3JkZXIubGVmdFRlbnN9YDtcbiAgICBjYXNlICdvdCc6XG4gICAgICByZXR1cm4gYCR7b3JkZXIudG9wT25lc30gXHUwMEQ3ICR7b3JkZXIubGVmdFRlbnN9YDtcbiAgICBjYXNlICd0byc6XG4gICAgICByZXR1cm4gYCR7b3JkZXIudG9wVGVuc30gXHUwMEQ3ICR7b3JkZXIubGVmdE9uZXN9YDtcbiAgICBjYXNlICdvbyc6XG4gICAgICByZXR1cm4gYCR7b3JkZXIudG9wT25lc30gXHUwMEQ3ICR7b3JkZXIubGVmdE9uZXN9YDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UmFpbEhpbnQoXG4gIHNsb3Q6ICd0b3BUZW5zJyB8ICd0b3BPbmVzJyB8ICdsZWZ0VGVucycgfCAnbGVmdE9uZXMnLFxuICBlbnRlcmVkOiBudW1iZXIsXG4gIGV4cGVjdGVkOiBudW1iZXIsXG4gIGZhY3RvcjogbnVtYmVyXG4pOiBzdHJpbmcge1xuICBpZiAoKHNsb3QgPT09ICd0b3BUZW5zJyB8fCBzbG90ID09PSAnbGVmdFRlbnMnKSAmJiBlbnRlcmVkICogMTAgPT09IGV4cGVjdGVkKSB7XG4gICAgcmV0dXJuIGBQbGFjZSB2YWx1ZSBjaGVjazogJHtlbnRlcmVkfSB0ZW5zID0gJHtleHBlY3RlZH0gKGZyb20gJHtmYWN0b3J9KSFgO1xuICB9XG4gIGlmIChzbG90ID09PSAndG9wVGVucycgfHwgc2xvdCA9PT0gJ2xlZnRUZW5zJykge1xuICAgIHJldHVybiBgU3BsaXQgJHtmYWN0b3J9IGludG8gdGVucyArIG9uZXM6IHRoZSB0ZW5zIHBhcnQgaXMgJHtleHBlY3RlZH0uYDtcbiAgfVxuICByZXR1cm4gYFNwbGl0ICR7ZmFjdG9yfSBpbnRvIHRlbnMgKyBvbmVzOiB0aGUgb25lcyBwYXJ0IGlzICR7ZXhwZWN0ZWR9LmA7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAnc25hcCdcbiAgfCAnd2VsZF9vaydcbiAgfCAnd2VsZF9mYWlsJ1xuICB8ICdsYXVuY2gnXG4gIHwgJ2phbV9hbGFybSdcbiAgfCAnamFtX3RhcCdcbiAgfCAnamFtX2NsZWFyJ1xuICB8ICdwb3dlcnVwJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2ZhY3RvcnkubXAzJyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHNuYXA6ICdhc3NldHMvYXVkaW8vc2Z4X3NuYXAud2F2JyxcbiAgd2VsZF9vazogJ2Fzc2V0cy9hdWRpby9zZnhfd2VsZF9vay53YXYnLFxuICB3ZWxkX2ZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X3dlbGRfZmFpbC53YXYnLFxuICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICBqYW1fYWxhcm06ICdhc3NldHMvYXVkaW8vc2Z4X2phbV9hbGFybS53YXYnLFxuICBqYW1fdGFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9qYW1fdGFwLndhdicsXG4gIGphbV9jbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfamFtX2NsZWFyLndhdicsXG4gIHBvd2VydXA6ICdhc3NldHMvYXVkaW8vc2Z4X3Bvd2VydXAud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBGYWN0b3J5QXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2FyZWFfbW9kZWxfZmFjdG9yeV9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIGVudmlyb25tZW50cyB3aXRob3V0IGF1ZGlvIGNvZGVjIHN1cHBvcnRcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9jaygpLnRoZW4oKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA0MDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZToga2V5ID09PSAnY2xpY2snID8gMC41IDogMC43NSxcbiAgICAgIHJhdGUsXG4gICAgICBqaXR0ZXI6IGtleSA9PT0gJ2phbV90YXAnIHx8IGtleSA9PT0gJ2NsaWNrJyA/IDAuMDYgOiAwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEZhY3RvcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0ZhY3RvcnlTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEZhY3RvcnlBdWRpbyB9IGZyb20gJy4vYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB0eXBlIHsgQm94U2xvdElkLCBGYWN0b3J5U25hcHNob3QsIFBvd2VyVXBUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRCb3hFcXVhdGlvbiB9IGZyb20gJy4vbWF0aE9yZGVycyc7XG5cbmNvbnN0IFNMT1RfTEFCRUxTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICB0b3BUZW5zOiAnVE9QIFJBSUwgXHUwMEI3IFRFTlMnLFxuICB0b3BPbmVzOiAnVE9QIFJBSUwgXHUwMEI3IE9ORVMnLFxuICBsZWZ0VGVuczogJ0xFRlQgUkFJTCBcdTAwQjcgVEVOUycsXG4gIGxlZnRPbmVzOiAnTEVGVCBSQUlMIFx1MDBCNyBPTkVTJyxcbiAgdHQ6ICdURU5TIFx1MDBENyBURU5TJyxcbiAgb3Q6ICdPTkVTIFx1MDBENyBURU5TJyxcbiAgdG86ICdURU5TIFx1MDBENyBPTkVTJyxcbiAgb286ICdPTkVTIFx1MDBENyBPTkVTJyxcbiAgc3VtOiAnU1VNTUlORyBQUkVTUyBcdTAwQjcgVE9UQUwnLFxufTtcblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IEZhY3RvcnlTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogRmFjdG9yeUF1ZGlvO1xuXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgY29hY2hCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29hY2gtYmFubmVyJykhO1xuICBwcml2YXRlIGNvYWNoVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb2FjaC10ZXh0JykhO1xuICBwcml2YXRlIGNvbnNvbGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWNvbnNvbGUnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSBvcmRlck51bUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vcmRlci1udW0nKSE7XG4gIHByaXZhdGUgb3JkZXJFcUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vcmRlci1lcScpITtcbiAgcHJpdmF0ZSBwaGFzZUxhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBoYXNlLWxhYmVsJykhO1xuICBwcml2YXRlIHNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIHN0cmVha0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gIHByaXZhdGUgbGl2ZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGl2ZXMnKSE7XG4gIHByaXZhdGUgYnVmZnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYnVmZnMnKSE7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtaWNvbicpITtcblxuICBwcml2YXRlIHNsb3RUYWdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLXNsb3QtdGFnJykhO1xuICBwcml2YXRlIHNsb3RQcm9tcHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLXNsb3QtcHJvbXB0JykhO1xuICBwcml2YXRlIGlucHV0VmFsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uc29sZS1pbnB1dC12YWwnKSE7XG4gIHByaXZhdGUgcHJpbWFyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcHJpbWFyeS1hY3Rpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3Rpb25JY29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aW9uLWJ0bi1pY29uJykhO1xuICBwcml2YXRlIGFjdGlvbkxhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aW9uLWJ0bi1sYWJlbCcpITtcblxuICBwcml2YXRlIHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykhO1xuICBwcml2YXRlIHRpdGxlQ29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBnb1Njb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2NvcmUnKSE7XG4gIHByaXZhdGUgZ29CZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYmVzdCcpITtcbiAgcHJpdmF0ZSBnb0NyYXRlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWNyYXRlcycpITtcbiAgcHJpdmF0ZSBnb1N0cmVha0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXN0cmVhaycpITtcblxuICBwcml2YXRlIHB3ckJ0bnM6IFJlY29yZDxQb3dlclVwVHlwZSwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0ge1xuICAgIG92ZXJjbG9jazogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B3ci1vdmVyY2xvY2snKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBtYWduZXQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwd3ItbWFnbmV0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgc2hpZWxkOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHdyLXNoaWVsZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICB9O1xuICBwcml2YXRlIHB3ckNvdW50czogUmVjb3JkPFBvd2VyVXBUeXBlLCBIVE1MRWxlbWVudD4gPSB7XG4gICAgb3ZlcmNsb2NrOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHdyLWNvdW50LW92ZXJjbG9jaycpISxcbiAgICBtYWduZXQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwd3ItY291bnQtbWFnbmV0JykhLFxuICAgIHNoaWVsZDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B3ci1jb3VudC1zaGllbGQnKSEsXG4gIH07XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IEZhY3RvcnlTY2VuZSwgYXVkaW86IEZhY3RvcnlBdWRpbykge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNIaW50LnRleHRDb250ZW50ID0gJ1RhcCBOdW1wYWQgXHUwMEI3IFRhcC9Td2lwZSBCZWx0IEphbXMnO1xuICAgIH1cblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHVibGljIGVuYWJsZVN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydE5ld1NoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlSWNvbi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9KTtcblxuICAgIGNvbnN0IG51bXBhZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdudW1wYWQtZ3JpZCcpITtcbiAgICBudW1wYWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0KCdidXR0b25bZGF0YS1rZXldJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCFidG4pIHJldHVybjtcbiAgICAgIGNvbnN0IGtleSA9IGJ0bi5kYXRhc2V0LmtleSE7XG4gICAgICBpZiAoa2V5ID09PSAnYmFjaycpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5pbnB1dEJhY2tzcGFjZSgpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdlbnRlcicpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5jb25maXJtQ3VycmVudElucHV0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjZW5lLmlucHV0RGlnaXQoa2V5KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMucHJpbWFyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUudHJpZ2dlclByaW1hcnlBY3Rpb24oKTtcbiAgICB9KTtcblxuICAgIChbJ292ZXJjbG9jaycsICdtYWduZXQnLCAnc2hpZWxkJ10gYXMgUG93ZXJVcFR5cGVbXSkuZm9yRWFjaCgodHlwZSkgPT4ge1xuICAgICAgdGhpcy5wd3JCdG5zW3R5cGVdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnVzZVBvd2VyVXAodHlwZSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGlmICghdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydE5ld1NoaWZ0KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA+PSAnMCcgJiYgZS5rZXkgPD0gJzknKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5pbnB1dERpZ2l0KGUua2V5KTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdCYWNrc3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5pbnB1dEJhY2tzcGFjZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2NlbmUuY29uZmlybUN1cnJlbnRJbnB1dCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyUHJpbWFyeUFjdGlvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3EnIHx8IGUua2V5ID09PSAnUScpIHtcbiAgICAgICAgdGhpcy5zY2VuZS51c2VQb3dlclVwKCdvdmVyY2xvY2snKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSB7XG4gICAgICAgIHRoaXMuc2NlbmUudXNlUG93ZXJVcCgnbWFnbmV0Jyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnZScgfHwgZS5rZXkgPT09ICdFJykge1xuICAgICAgICB0aGlzLnNjZW5lLnVzZVBvd2VyVXAoJ3NoaWVsZCcpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zZXRNdXRlSWNvbihtdXRlZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbignc3RhdGUnLCAoc25hcDogRmFjdG9yeVNuYXBzaG90KSA9PiB0aGlzLnJlbmRlcihzbmFwKSk7XG4gIH1cblxuICBwcml2YXRlIHNldE11dGVJY29uKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlSWNvbi5pbm5lckhUTUwgPSBtdXRlZFxuICAgICAgPyAnPHN2ZyB3aWR0aD1cIjIwXCIgaGVpZ2h0PVwiMjBcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjZjg3MTcxXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxsaW5lIHgxPVwiMjNcIiB5MT1cIjlcIiB4Mj1cIjE3XCIgeTI9XCIxNVwiLz48bGluZSB4MT1cIjE3XCIgeTE9XCI5XCIgeDI9XCIyM1wiIHkyPVwiMTVcIi8+PC9zdmc+J1xuICAgICAgOiAnPHN2ZyB3aWR0aD1cIjIwXCIgaGVpZ2h0PVwiMjBcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjMzhiZGY4XCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBvbHlnb24gcG9pbnRzPVwiMTEgNSA2IDkgMiA5IDIgMTUgNiAxNSAxMSAxOSAxMSA1XCIvPjxwYXRoIGQ9XCJNMTUuNTQgOC40NmE1IDUgMCAwIDEgMCA3LjA3XCIvPjxwYXRoIGQ9XCJNMTkuMDcgNC45M2ExMCAxMCAwIDAgMSAwIDE0LjE0XCIvPjwvc3ZnPic7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNuYXA6IEZhY3RvcnlTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHBsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhcGxheWluZyk7XG4gICAgdGhpcy5jb2FjaEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIXBsYXlpbmcpO1xuICAgIHRoaXMuY29uc29sZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2h1ZC1oaWRkZW4nLCAhcGxheWluZyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcblxuICAgIHRoaXMudGl0bGVCZXN0RWwudGV4dENvbnRlbnQgPSBgQkVTVDogJHtzbmFwLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpfWA7XG4gICAgdGhpcy5zZXRNdXRlSWNvbih0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuZ29TY29yZUVsLnRleHRDb250ZW50ID0gc25hcC5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgICAgdGhpcy5nb0Jlc3RFbC50ZXh0Q29udGVudCA9IHNuYXAuYmVzdFNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgICB0aGlzLmdvQ3JhdGVzRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5jcmF0ZXNTaGlwcGVkKTtcbiAgICAgIHRoaXMuZ29TdHJlYWtFbC50ZXh0Q29udGVudCA9IGBcdTAwRDcke01hdGgubWF4KDEsIHNuYXAubWF4U3RyZWFrKX1gO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghcGxheWluZykgcmV0dXJuO1xuXG4gICAgLy8gVG9wIFRlbGVtZXRyeVxuICAgIHRoaXMub3JkZXJOdW1FbC50ZXh0Q29udGVudCA9IGBPUkRFUiAjJHtzbmFwLm9yZGVyLm9yZGVyTnVtYmVyfWA7XG4gICAgdGhpcy5vcmRlckVxRWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLm9yZGVyLmZhY3RvckF9IFx1MDBENyAke3NuYXAub3JkZXIuZmFjdG9yQn1gO1xuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IHNuYXAuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICBjb25zdCBtdWx0ID0gTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3IoTWF0aC5tYXgoMCwgc25hcC5zdHJlYWsgLSAxKSAvIDIpKTtcbiAgICB0aGlzLnN0cmVha0VsLnRleHRDb250ZW50ID0gc25hcC5zdHJlYWsgPiAwID8gYCR7c25hcC5zdHJlYWt9IChcdTAwRDcke211bHR9KWAgOiAnXHUwMEQ3MSc7XG5cbiAgICBjb25zdCBwaGFzZU1hcDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgICAgIHJhaWxzOiAnMS4gU1BMSVQgUkFJTFMnLFxuICAgICAgYm94ZXM6ICcyLiBGSUxMIDQgUkVHSU9OUycsXG4gICAgICB3ZWxkaW5nOiAnMy4gV0VMRElORy4uLicsXG4gICAgICBzdW1taW5nOiAnMy4gU1VNTUlORyBQUkVTUycsXG4gICAgICBsYXVuY2hpbmc6ICdTSElQUElORyBDUkFURSEnLFxuICAgIH07XG4gICAgdGhpcy5waGFzZUxhYmVsRWwudGV4dENvbnRlbnQgPSBzbmFwLmphbS5hY3RpdmUgPyAnXHUyNkEwIEJFTFQgSkFNIScgOiBwaGFzZU1hcFtzbmFwLnBoYXNlXTtcblxuICAgIC8vIEludGVncml0eSBwaXBzXG4gICAgY29uc3QgcGlwcyA9IHRoaXMubGl2ZXNFbC5xdWVyeVNlbGVjdG9yQWxsKCcubGlmZS1waXAnKTtcbiAgICBwaXBzLmZvckVhY2goKHBpcCwgaWR4KSA9PiB7XG4gICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaWR4IDwgc25hcC5saXZlcyk7XG4gICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnbG93Jywgc25hcC5saXZlcyA9PT0gMSAmJiBpZHggPT09IDApO1xuICAgIH0pO1xuXG4gICAgLy8gQnVmZiBwaWxsc1xuICAgIGNvbnN0IGJ1ZmZIdG1sOiBzdHJpbmdbXSA9IFtdO1xuICAgIGlmIChzbmFwLmJ1ZmZzLm92ZXJjbG9ja0NyYXRlc0xlZnQgPiAwKSB7XG4gICAgICBidWZmSHRtbC5wdXNoKGA8c3BhbiBjbGFzcz1cImJ1ZmYtcGlsbFwiPlx1MjZBMSAyXHUwMEQ3ICgke3NuYXAuYnVmZnMub3ZlcmNsb2NrQ3JhdGVzTGVmdH0pPC9zcGFuPmApO1xuICAgIH1cbiAgICBpZiAoc25hcC5idWZmcy5zaGllbGRBY3RpdmUpIHtcbiAgICAgIGJ1ZmZIdG1sLnB1c2goYDxzcGFuIGNsYXNzPVwiYnVmZi1waWxsIHNoaWVsZFwiPlx1RDgzRFx1REVFMSBTSElFTEQ8L3NwYW4+YCk7XG4gICAgfVxuICAgIHRoaXMuYnVmZnNFbC5pbm5lckhUTUwgPSBidWZmSHRtbC5qb2luKCcnKTtcblxuICAgIC8vIENvYWNoIGJhbm5lclxuICAgIHRoaXMuY29hY2hUZXh0LnRleHRDb250ZW50ID0gc25hcC5jb2FjaE1lc3NhZ2U7XG4gICAgdGhpcy5jb2FjaEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd3YXJuJywgc25hcC5jb2FjaFRvbmUgPT09ICd3YXJuJyk7XG4gICAgdGhpcy5jb2FjaEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdzdWNjZXNzJywgc25hcC5jb2FjaFRvbmUgPT09ICdzdWNjZXNzJyk7XG5cbiAgICAvLyBDb250cm9sIENvbnNvbGUgcmVhZG91dFxuICAgIHRoaXMuc2xvdFRhZ0VsLnRleHRDb250ZW50ID0gU0xPVF9MQUJFTFNbc25hcC5hY3RpdmVTbG90XSA/PyAnQ09OU09MRSc7XG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdyYWlscycpIHtcbiAgICAgIGNvbnN0IGYgPSBzbmFwLmFjdGl2ZVNsb3Quc3RhcnRzV2l0aCgndG9wJykgPyBzbmFwLm9yZGVyLmZhY3RvckEgOiBzbmFwLm9yZGVyLmZhY3RvckI7XG4gICAgICB0aGlzLnNsb3RQcm9tcHRFbC50ZXh0Q29udGVudCA9IGAke2Z9ID0gPyArID9gO1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ2JveGVzJykge1xuICAgICAgdGhpcy5zbG90UHJvbXB0RWwudGV4dENvbnRlbnQgPSBnZXRCb3hFcXVhdGlvbihzbmFwLm9yZGVyLCBzbmFwLmFjdGl2ZVNsb3QgYXMgQm94U2xvdElkKTtcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdzdW1taW5nJykge1xuICAgICAgdGhpcy5zbG90UHJvbXB0RWwudGV4dENvbnRlbnQgPSAnQUREIEFMTCA0IFBBUlRTJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbG90UHJvbXB0RWwudGV4dENvbnRlbnQgPSAnQVNTRU1CTFkgQUNUSVZFJztcbiAgICB9XG5cbiAgICB0aGlzLmlucHV0VmFsRWwudGV4dENvbnRlbnQgPSBzbmFwLmlucHV0QnVmZmVyICE9PSAnJyA/IHNuYXAuaW5wdXRCdWZmZXIgOiAnXHUyMDE0JztcblxuICAgIC8vIENvbnRleHR1YWwgUHJpbWFyeSBBY3Rpb24gQnV0dG9uXG4gICAgdGhpcy5wcmltYXJ5QnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3JlYWR5JywgJ2phbS1hbGVydCcpO1xuICAgIGlmIChzbmFwLmphbS5hY3RpdmUpIHtcbiAgICAgIHRoaXMucHJpbWFyeUJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5wcmltYXJ5QnRuLmNsYXNzTGlzdC5hZGQoJ2phbS1hbGVydCcpO1xuICAgICAgdGhpcy5hY3Rpb25JY29uRWwudGV4dENvbnRlbnQgPSAnXHVEODNEXHVERDI3JztcbiAgICAgIHRoaXMuYWN0aW9uTGFiZWxFbC50ZXh0Q29udGVudCA9IGBDTEVBUiBKQU0gKCR7TWF0aC5yb3VuZChzbmFwLmphbS5wcm9ncmVzcyl9JSlgO1xuICAgIH0gZWxzZSBpZiAoc25hcC5waGFzZSA9PT0gJ3JhaWxzJykge1xuICAgICAgdGhpcy5wcmltYXJ5QnRuLmRpc2FibGVkID0gc25hcC5pbnB1dEJ1ZmZlciA9PT0gJyc7XG4gICAgICB0aGlzLmFjdGlvbkljb25FbC50ZXh0Q29udGVudCA9ICdcdUQ4M0RcdUREMTInO1xuICAgICAgdGhpcy5hY3Rpb25MYWJlbEVsLnRleHRDb250ZW50ID0gJ0xPQ0sgUkFJTCBQQVJUJztcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdib3hlcycpIHtcbiAgICAgIGNvbnN0IGFsbEZpbGxlZCA9IE9iamVjdC52YWx1ZXMoc25hcC5ib3hWYWx1ZXMpLmV2ZXJ5KCh2KSA9PiB2ICE9PSBudWxsKTtcbiAgICAgIHRoaXMucHJpbWFyeUJ0bi5kaXNhYmxlZCA9ICFhbGxGaWxsZWQgJiYgc25hcC5pbnB1dEJ1ZmZlciA9PT0gJyc7XG4gICAgICBpZiAoYWxsRmlsbGVkKSB7XG4gICAgICAgIHRoaXMucHJpbWFyeUJ0bi5jbGFzc0xpc3QuYWRkKCdyZWFkeScpO1xuICAgICAgfVxuICAgICAgdGhpcy5hY3Rpb25JY29uRWwudGV4dENvbnRlbnQgPSAnXHUyNkExJztcbiAgICAgIHRoaXMuYWN0aW9uTGFiZWxFbC50ZXh0Q29udGVudCA9ICdXRUxEICYgU1VNIFBSRVNTJztcbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdzdW1taW5nJykge1xuICAgICAgdGhpcy5wcmltYXJ5QnRuLmRpc2FibGVkID0gc25hcC5pbnB1dEJ1ZmZlciA9PT0gJyc7XG4gICAgICBpZiAoc25hcC5pbnB1dEJ1ZmZlciAhPT0gJycpIHtcbiAgICAgICAgdGhpcy5wcmltYXJ5QnRuLmNsYXNzTGlzdC5hZGQoJ3JlYWR5Jyk7XG4gICAgICB9XG4gICAgICB0aGlzLmFjdGlvbkljb25FbC50ZXh0Q29udGVudCA9ICdcdUQ4M0RcdURFODAnO1xuICAgICAgdGhpcy5hY3Rpb25MYWJlbEVsLnRleHRDb250ZW50ID0gJ0xBVU5DSCBDUkFURSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJpbWFyeUJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmFjdGlvbkljb25FbC50ZXh0Q29udGVudCA9ICdcdTI2OTknO1xuICAgICAgdGhpcy5hY3Rpb25MYWJlbEVsLnRleHRDb250ZW50ID0gJ1BST0NFU1NJTkcuLi4nO1xuICAgIH1cblxuICAgIC8vIFBvd2VyLXVwIGNvdW50cyAmIGF2YWlsYWJpbGl0eVxuICAgIChbJ292ZXJjbG9jaycsICdtYWduZXQnLCAnc2hpZWxkJ10gYXMgUG93ZXJVcFR5cGVbXSkuZm9yRWFjaCgodHlwZSkgPT4ge1xuICAgICAgY29uc3QgY291bnQgPSBzbmFwLnBvd2VyVXBzW3R5cGVdO1xuICAgICAgdGhpcy5wd3JDb3VudHNbdHlwZV0udGV4dENvbnRlbnQgPSBTdHJpbmcoY291bnQpO1xuICAgICAgdGhpcy5wd3JCdG5zW3R5cGVdLmRpc2FibGVkID0gY291bnQgPD0gMDtcbiAgICB9KTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFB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QU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFlBQVk7QUFBQSxJQUN0QixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sYUFBYSxZQUFZO0FBQUEsTUFDbEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIscUJBQWEsUUFBUSxPQUFPO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFFBQVE7QUFDTixxQkFBYSxVQUFVLElBQUk7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsU0FBUztBQUNQLHFCQUFhLFVBQVUsS0FBSztBQUFBLE1BQzlCO0FBQUEsTUFDQSxZQUFZO0FBQ1YscUJBQWEsY0FBYztBQUFBLE1BQzdCO0FBQUEsTUFDQSxvQkFBb0I7QUFDbEIscUJBQWEsZUFBZTtBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
