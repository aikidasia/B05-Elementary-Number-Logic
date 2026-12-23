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

  // ../tmp/pf-build-phaser-shim-urQ5jH/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-urQ5jH/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ANIM_PACKS = [
    "collie_idle",
    "collie_bark",
    "sheep_idle",
    "sheep_walk",
    "sheep_happy",
    "rancher_idle"
  ];
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(360, width * 0.65);
      const barH = 18;
      const bx = (width - barW) / 2;
      const by = height * 0.62;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 6069069);
      const track = this.add.rectangle(bx + barW / 2, by, barW, barH, 3875856).setStrokeStyle(3, 16312254);
      const fill = this.add.rectangle(bx + 3, by, 0, barH - 6, 8114520).setOrigin(0, 0.5);
      this.load.on("progress", (p) => {
        fill.width = Math.max(4, (barW - 6) * p);
      });
      this.load.once("complete", () => {
        bg.destroy();
        track.destroy();
        fill.destroy();
      });
      this.load.image("meadow_tile", "assets/backgrounds/meadow_tile.png");
      this.load.image("pasture_hills", "assets/backgrounds/pasture_hills.png");
      this.load.image("fence_post", "assets/sprites/fence_post.png");
      this.load.spritesheet("boulders", "assets/sprites/boulders_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      for (const animKey of ANIM_PACKS) {
        this.load.pack(`${animKey}_pack`, `assets/${animKey}/pack.json`);
      }
      this.load.audio("pastoral_bgm", "assets/audio/pastoral_bgm.mp3");
      this.load.audio("fence_place", "assets/audio/fence_place.wav");
      this.load.audio("fence_remove", "assets/audio/fence_remove.wav");
      this.load.audio("rope_stretch", "assets/audio/rope_stretch.wav");
      this.load.audio("collie_bark", "assets/audio/collie_bark.wav");
      this.load.audio("collie_alert", "assets/audio/collie_alert.wav");
      this.load.audio("sheep_baa", "assets/audio/sheep_baa.wav");
      this.load.audio("deduce_chime", "assets/audio/deduce_chime.wav");
      this.load.audio("victory_fanfare", "assets/audio/victory_fanfare.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      const startNext = () => {
        this.scene.start("GameScene");
      };
      if (document.fonts?.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startNext);
      } else {
        startNext();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioController = class {
    scene = null;
    bgm = null;
    muted = false;
    unlocked = false;
    attach(scene, muted) {
      this.scene = scene;
      this.muted = muted;
      if (scene.sound) {
        scene.sound.mute = muted;
      }
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      if (!this.scene || !this.scene.sound) return;
      if (this.scene.sound.locked) {
        this.scene.sound.unlock();
      }
      this.scene.sound.mute = this.muted;
      if (!this.bgm && this.scene.cache.audio.exists("pastoral_bgm")) {
        this.bgm = this.scene.sound.add("pastoral_bgm", {
          loop: true,
          volume: 0.32
        });
        this.bgm.play();
      } else if (this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.scene?.sound) {
        this.scene.sound.mute = muted;
      }
    }
    isMuted() {
      return this.muted;
    }
    play(key, volume = 0.65) {
      if (this.muted || !this.unlocked || !this.scene?.sound) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
  };
  var audio = new AudioController();

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      name: "Sunny Meadow",
      subtitle: "Find the perimeter of a rectangle",
      gridCols: 10,
      gridRows: 7,
      // 5 x 4 rectangle -> Perimeter = 5 + 4 + 5 + 4 = 18 m
      vertices: [
        { x: 2, y: 1 },
        { x: 7, y: 1 },
        { x: 7, y: 5 },
        { x: 2, y: 5 }
      ],
      missingSideIndices: [],
      deductionHints: {},
      boulders: [
        { col: 8, row: 1, variant: 0 },
        { col: 1, row: 5, variant: 1 }
      ],
      sheep: [
        { x: 3.3, y: 2.3 },
        { x: 5.7, y: 2.6 },
        { x: 4.5, y: 4 }
      ],
      collieIntro: "\u{1F43E} Woof! Click or drag along the glowing blueprint to enclose the meadow (18 m)!"
    },
    {
      id: 2,
      name: "Boulder Bend",
      subtitle: "Route around a mossy boulder",
      gridCols: 10,
      gridRows: 7,
      // L-shape: 6 + 2 + 3 + 3 + 3 + 5 = 22 m
      vertices: [
        { x: 2, y: 1 },
        { x: 8, y: 1 },
        { x: 8, y: 3 },
        { x: 5, y: 3 },
        { x: 5, y: 6 },
        { x: 2, y: 6 }
      ],
      missingSideIndices: [],
      deductionHints: {},
      boulders: [
        { col: 6, row: 4, variant: 0 },
        { col: 7, row: 4, variant: 1 }
      ],
      sheep: [
        { x: 3.4, y: 2 },
        { x: 6.5, y: 2 },
        { x: 3.5, y: 4.6 }
      ],
      collieIntro: "\u{1F43E} Watch out for those boulders! Follow all 6 sides of the L-shaped pasture (22 m)."
    },
    {
      id: 3,
      name: "Mystery Meadow",
      subtitle: 'Deduce the missing "?" side length',
      gridCols: 10,
      gridRows: 7,
      // 6 x 3 rectangle -> 6 + 3 + ?(6) + 3 = 18 m
      vertices: [
        { x: 2, y: 2 },
        { x: 8, y: 2 },
        { x: 8, y: 5 },
        { x: 2, y: 5 }
      ],
      missingSideIndices: [2],
      deductionHints: {
        2: {
          text: "Opposite sides of a rectangle are equal! Top is 6 m, so ? = 6 m (18 \u2212 6 \u2212 3 \u2212 3 = 6).",
          relatedSides: [0]
        }
      },
      boulders: [
        { col: 1, row: 1, variant: 1 },
        { col: 8, row: 5, variant: 0 }
      ],
      sheep: [
        { x: 3.2, y: 3.5 },
        { x: 5, y: 3.1 },
        { x: 6.8, y: 3.9 }
      ],
      collieIntro: '\u{1F43E} A side length is missing ("?")! Compare with the opposite edge or use the Rope tool.',
      victoryDeduction: "Missing side deduced: Opposite of 6 m = 6 m \u2713"
    },
    {
      id: 4,
      name: "Rocky L-Pasture",
      subtitle: 'Subtract parallel sides to find "?"',
      gridCols: 11,
      gridRows: 7,
      // L-shape: top 7, right 3, inner-horz ?(4), inner-vert 2, bottom 3, left 5 -> 24 m
      vertices: [
        { x: 2, y: 1 },
        { x: 9, y: 1 },
        { x: 9, y: 4 },
        { x: 5, y: 4 },
        { x: 5, y: 6 },
        { x: 2, y: 6 }
      ],
      missingSideIndices: [2],
      deductionHints: {
        2: {
          text: "Top edge is 7 m and bottom edge is 3 m. So the inner ? edge = 7 \u2212 3 = 4 m!",
          relatedSides: [0, 4]
        }
      },
      boulders: [
        { col: 6, row: 4, variant: 0 },
        { col: 8, row: 5, variant: 1 }
      ],
      sheep: [
        { x: 3.3, y: 2.3 },
        { x: 7.2, y: 2.5 },
        { x: 3.4, y: 4.9 },
        { x: 5.2, y: 2.8 }
      ],
      collieIntro: '\u{1F43E} Can you find the "?" notch above the boulders? Subtract the bottom (3 m) from the top (7 m)!',
      victoryDeduction: "Missing side deduced: 7 m \u2212 3 m = 4 m \u2713"
    },
    {
      id: 5,
      name: "Twin Boulders",
      subtitle: "Find TWO missing sides in a U-pasture",
      gridCols: 11,
      gridRows: 7,
      // U-shape: top 8, right ?(5), bottom-r 2, inner-up 2, inner-top ?(4), inner-down 2, bottom-l 2, left 5 -> 30 m
      vertices: [
        { x: 1, y: 1 },
        { x: 9, y: 1 },
        { x: 9, y: 6 },
        { x: 7, y: 6 },
        { x: 7, y: 4 },
        { x: 3, y: 4 },
        { x: 3, y: 6 },
        { x: 1, y: 6 }
      ],
      missingSideIndices: [1, 4],
      deductionHints: {
        1: {
          text: "The right edge matches the opposite left edge: 5 m!",
          relatedSides: [7]
        },
        4: {
          text: "Top is 8 m, and the two bottom feet are 2 m + 2 m = 4 m. So inner ? = 8 \u2212 4 = 4 m!",
          relatedSides: [0, 2, 6]
        }
      },
      boulders: [
        { col: 4, row: 4, variant: 0 },
        { col: 5, row: 5, variant: 1 }
      ],
      sheep: [
        { x: 2, y: 2.5 },
        { x: 5, y: 2.4 },
        { x: 8, y: 2.6 },
        { x: 2, y: 5 },
        { x: 8, y: 5 }
      ],
      collieIntro: "\u{1F43E} Two sides are missing! Use opposite sides & try pulling the Measuring Rope across the boulders.",
      victoryDeduction: "Missing sides: Right = 5 m, Center Notch = 8 \u2212 2 \u2212 2 = 4 m \u2713"
    },
    {
      id: 6,
      name: "Grand Sanctuary",
      subtitle: "Master puzzle with stepped corners",
      gridCols: 12,
      gridRows: 8,
      // T/Stepped shape:
      // (4,1)->(8,1) [4], (8,1)->(8,3) [2], (8,3)->(11,3) [3], (11,3)->(11,6) [3],
      // (11,6)->(2,6) [?9], (2,6)->(2,3) [3], (2,3)->(4,3) [2], (4,3)->(4,1) [?2]
      // Total = 4+2+3+3+9+3+2+2 = 28 m
      vertices: [
        { x: 4, y: 1 },
        { x: 8, y: 1 },
        { x: 8, y: 3 },
        { x: 11, y: 3 },
        { x: 11, y: 6 },
        { x: 2, y: 6 },
        { x: 2, y: 3 },
        { x: 4, y: 3 }
      ],
      missingSideIndices: [4, 7],
      deductionHints: {
        4: {
          text: "Add all top horizontal steps: 2 m + 4 m + 3 m = 9 m for the bottom edge!",
          relatedSides: [0, 2, 6]
        },
        7: {
          text: "The upper-left step matches the opposite upper-right step: 2 m!",
          relatedSides: [1]
        }
      },
      boulders: [
        { col: 2, row: 1, variant: 0 },
        { col: 9, row: 1, variant: 1 }
      ],
      sheep: [
        { x: 6, y: 2 },
        { x: 3.2, y: 4.5 },
        { x: 6.5, y: 4.6 },
        { x: 9.5, y: 4.5 },
        { x: 4.8, y: 5.1 }
      ],
      collieIntro: '\u{1F43E} Final challenge! Add up the top steps to deduce the long bottom "?" edge (28 m total).',
      victoryDeduction: "Missing sides: Bottom = 2 + 4 + 3 = 9 m, Upper-Left = 2 m \u2713"
    }
  ];
  function edgeKey(ax, ay, bx, by) {
    if (ax < bx || ax === bx && ay < by) {
      return `${ax},${ay}-${bx},${by}`;
    }
    return `${bx},${by}-${ax},${ay}`;
  }
  function parseEdgeKey(key) {
    const [p1, p2] = key.split("-");
    const [ax, ay] = p1.split(",").map(Number);
    const [bx, by] = p2.split(",").map(Number);
    return [{ x: ax, y: ay }, { x: bx, y: by }];
  }
  function getLevelSides(level) {
    const sides = [];
    const n = level.vertices.length;
    for (let i = 0; i < n; i++) {
      const from = level.vertices[i];
      const to = level.vertices[(i + 1) % n];
      const length = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
      const missing = level.missingSideIndices.includes(i);
      const hint = level.deductionHints[i];
      sides.push({
        from,
        to,
        length,
        missing,
        hintText: hint?.text,
        relatedSideIndices: hint?.relatedSides
      });
    }
    return sides;
  }
  function getTargetPerimeter(level) {
    return getLevelSides(level).reduce((sum, s) => sum + s.length, 0);
  }
  function getBlueprintEdgeSet(level) {
    const set = /* @__PURE__ */ new Set();
    const sides = getLevelSides(level);
    for (const s of sides) {
      const dx = Math.sign(s.to.x - s.from.x);
      const dy = Math.sign(s.to.y - s.from.y);
      let cx = s.from.x;
      let cy = s.from.y;
      for (let step = 0; step < s.length; step++) {
        const nx = cx + dx;
        const ny = cy + dy;
        set.add(edgeKey(cx, cy, nx, ny));
        cx = nx;
        cy = ny;
      }
    }
    return set;
  }
  function getSideEdgeKeys(side) {
    const keys = [];
    const dx = Math.sign(side.to.x - side.from.x);
    const dy = Math.sign(side.to.y - side.from.y);
    let cx = side.from.x;
    let cy = side.from.y;
    for (let step = 0; step < side.length; step++) {
      const nx = cx + dx;
      const ny = cy + dy;
      keys.push(edgeKey(cx, cy, nx, ny));
      cx = nx;
      cy = ny;
    }
    return keys;
  }
  function isPointInPolygon(px, py, vertices) {
    let inside = false;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
      const xi = vertices[i].x;
      const yi = vertices[i].y;
      const xj = vertices[j].x;
      const yj = vertices[j].y;
      const intersect = yi > py !== yj > py && px < (xj - xi) * (py - yi) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }
  function analyzePlayerFence(placedEdges, level) {
    const targetPerimeter = getTargetPerimeter(level);
    const placedCount = placedEdges.size;
    const remaining = targetPerimeter - placedCount;
    const blueprint = getBlueprintEdgeSet(level);
    const adj = /* @__PURE__ */ new Map();
    const addAdj = (u, v) => {
      const list = adj.get(u);
      if (list) list.push(v);
      else adj.set(u, [v]);
    };
    for (const key of placedEdges) {
      const [a, b] = parseEdgeKey(key);
      const ak = `${a.x},${a.y}`;
      const bk = `${b.x},${b.y}`;
      addAdj(ak, bk);
      addAdj(bk, ak);
    }
    const openEndpoints = [];
    let hasBranch = false;
    for (const [vk, neighbors] of adj.entries()) {
      if (neighbors.length === 1) {
        const [x, y] = vk.split(",").map(Number);
        openEndpoints.push({ x, y });
      } else if (neighbors.length > 2) {
        hasBranch = true;
      }
    }
    let isSingleComponent = false;
    if (adj.size > 0) {
      const visited = /* @__PURE__ */ new Set();
      const start = adj.keys().next().value;
      const queue = [start];
      visited.add(start);
      while (queue.length > 0) {
        const cur = queue.shift();
        for (const nxt of adj.get(cur) ?? []) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            queue.push(nxt);
          }
        }
      }
      isSingleComponent = visited.size === adj.size;
    }
    const isClosedLoop = placedCount >= 4 && openEndpoints.length === 0 && !hasBranch && isSingleComponent;
    let loopVertices = [];
    if (isClosedLoop) {
      const start = adj.keys().next().value;
      let prev = "";
      let cur = start;
      do {
        const [x, y] = cur.split(",").map(Number);
        loopVertices.push({ x, y });
        const neighbors = adj.get(cur) ?? [];
        const next = neighbors[0] === prev ? neighbors[1] : neighbors[0];
        prev = cur;
        cur = next;
      } while (cur !== start && loopVertices.length <= placedCount + 1);
    }
    const enclosesAllSheep = isClosedLoop && level.sheep.every((s) => isPointInPolygon(s.x, s.y, loopVertices));
    const avoidsBoulders = isClosedLoop && level.boulders.every((b) => !isPointInPolygon(b.col + 0.5, b.row + 0.5, loopVertices));
    let matchesBlueprint = placedCount === blueprint.size;
    if (matchesBlueprint) {
      for (const k of blueprint) {
        if (!placedEdges.has(k)) {
          matchesBlueprint = false;
          break;
        }
      }
    }
    const isSolved = isClosedLoop && placedCount === targetPerimeter && enclosesAllSheep && avoidsBoulders && (matchesBlueprint || level.missingSideIndices.length > 0);
    if (isSolved) {
      return {
        placedCount,
        targetPerimeter,
        remaining: 0,
        isClosedLoop,
        openEndpoints,
        enclosesAllSheep,
        avoidsBoulders,
        matchesBlueprint,
        isSolved: true,
        feedbackType: "solved",
        feedbackMessage: "\u{1F43E} Woof! Woof! Exact perimeter! Every sheep is safely enclosed!"
      };
    }
    if (hasBranch) {
      return {
        placedCount,
        targetPerimeter,
        remaining,
        isClosedLoop,
        openEndpoints,
        enclosesAllSheep,
        avoidsBoulders,
        matchesBlueprint,
        isSolved: false,
        feedbackType: "extra_branches",
        feedbackMessage: "\u{1F43E} Ruff? There is an extra fence branch! Remove stray segments to make one clean loop."
      };
    }
    if (!isClosedLoop && placedCount > 0) {
      const gapMsg = remaining < 0 ? `\u{1F43E} Ruff! You used ${Math.abs(remaining)} m too much wire and still have a gap!` : "\u{1F43E} Ruff! Watch out\u2014there is a gap in the fence where sheep could wander out!";
      return {
        placedCount,
        targetPerimeter,
        remaining,
        isClosedLoop,
        openEndpoints,
        enclosesAllSheep,
        avoidsBoulders,
        matchesBlueprint,
        isSolved: false,
        feedbackType: "gap",
        feedbackMessage: gapMsg
      };
    }
    if (isClosedLoop && !enclosesAllSheep) {
      return {
        placedCount,
        targetPerimeter,
        remaining,
        isClosedLoop,
        openEndpoints,
        enclosesAllSheep,
        avoidsBoulders,
        matchesBlueprint,
        isSolved: false,
        feedbackType: "sheep_outside",
        feedbackMessage: "\u{1F43E} Baa! One or more sheep are outside your fence! Enclose the whole flock."
      };
    }
    if (isClosedLoop && !avoidsBoulders) {
      return {
        placedCount,
        targetPerimeter,
        remaining,
        isClosedLoop,
        openEndpoints,
        enclosesAllSheep,
        avoidsBoulders,
        matchesBlueprint,
        isSolved: false,
        feedbackType: "boulder_inside",
        feedbackMessage: "\u{1F43E} Ruff! Route the fence around the mossy boulders, not over them!"
      };
    }
    if (remaining < 0) {
      return {
        placedCount,
        targetPerimeter,
        remaining,
        isClosedLoop,
        openEndpoints,
        enclosesAllSheep,
        avoidsBoulders,
        matchesBlueprint,
        isSolved: false,
        feedbackType: "over",
        feedbackMessage: `\u{1F43E} Too much fence! You are ${Math.abs(remaining)} m over the ${targetPerimeter} m budget.`
      };
    }
    return {
      placedCount,
      targetPerimeter,
      remaining,
      isClosedLoop,
      openEndpoints,
      enclosesAllSheep,
      avoidsBoulders,
      matchesBlueprint,
      isSolved: false,
      feedbackType: "under",
      feedbackMessage: `\u{1F43E} Almost! You still have ${remaining} m of fence wire left to match the ${targetPerimeter} m pasture.`
    };
  }
  function formatPerimeterEquation(level) {
    const sides = getLevelSides(level);
    const sum = sides.reduce((acc, s) => acc + s.length, 0);
    return `${sides.map((s) => s.length).join(" + ")} = ${sum}\xA0m`;
  }

  // src/platform.ts
  var STORAGE_KEY = "perimeter_patrol_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    solvedLevels: [],
    highestUnlocked: 5,
    muted: false
  };
  function normalizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, solvedLevels: [] };
    }
    return {
      solvedLevels: Array.isArray(raw.solvedLevels) ? raw.solvedLevels : [],
      highestUnlocked: typeof raw.highestUnlocked === "number" ? raw.highestUnlocked : 5,
      muted: Boolean(raw.muted)
    };
  }
  async function loadSaveData() {
    if (window.pillowfort?.storage) {
      try {
        const val = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 350))
        ]);
        return normalizeSave(val);
      } catch {
        return normalizeSave(memoryStore.get(STORAGE_KEY));
      }
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalizeSave(memoryStore.get(STORAGE_KEY));
      return normalizeSave(JSON.parse(raw));
    } catch {
      return normalizeSave(memoryStore.get(STORAGE_KEY));
    }
  }
  async function persistSaveData(data) {
    const copy = normalizeSave(data);
    memoryStore.set(STORAGE_KEY, copy);
    if (window.pillowfort?.storage) {
      try {
        await window.pillowfort.storage.set(STORAGE_KEY, copy);
        return;
      } catch {
        return;
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
    } catch {
    }
  }

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui.ts
  var GameUI = class extends eventemitter3_default {
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    titleControlsHint = document.getElementById("title-controls-hint");
    hudOverlay = document.getElementById("hud-overlay");
    hudLevelNum = document.getElementById("hud-level-num");
    hudLevelName = document.getElementById("hud-level-name");
    hudPlaced = document.getElementById("hud-placed");
    hudRemaining = document.getElementById("hud-remaining");
    hudMeterFill = document.getElementById("hud-meter-fill");
    collieBubble = document.getElementById("collie-bubble");
    btnToolFence = document.getElementById("btn-tool-fence");
    btnToolRope = document.getElementById("btn-tool-rope");
    btnBlueprint = document.getElementById("btn-blueprint");
    btnHint = document.getElementById("btn-hint");
    btnUndo = document.getElementById("btn-undo");
    btnClear = document.getElementById("btn-clear");
    btnCheck = document.getElementById("btn-check");
    btnLevels = document.getElementById("btn-levels");
    btnMute = document.getElementById("btn-mute");
    victoryModal = document.getElementById("victory-modal");
    victoryTitle = document.getElementById("victory-title");
    victorySubtitle = document.getElementById("victory-subtitle");
    victoryEquation = document.getElementById("victory-equation");
    victoryDeduction = document.getElementById("victory-deduction");
    btnReplayLevel = document.getElementById("btn-replay-level");
    btnNextLevel = document.getElementById("btn-next-level");
    levelsModal = document.getElementById("levels-modal");
    levelGrid = document.getElementById("level-grid");
    btnCloseLevels = document.getElementById("btn-close-levels");
    solvedLevels = [];
    currentLevelIndex = 0;
    constructor() {
      super();
      this.updateDeviceCopy();
      this.bindEvents();
    }
    updateDeviceCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      if (isTouch) {
        this.titleControlsHint.textContent = "Tap or drag grid edges to build fences \u2022 Tap Rope to measure";
      } else {
        this.titleControlsHint.textContent = "Click or drag grid edges to build fences \u2022 R for Measuring Rope";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.emit("start"));
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay && !this.btnStart.disabled) {
          this.emit("start");
        }
      });
      this.btnToolFence.addEventListener("click", () => this.emit("setTool", "fence"));
      this.btnToolRope.addEventListener("click", () => this.emit("setTool", "rope"));
      this.btnBlueprint.addEventListener("click", () => this.emit("toggleBlueprint"));
      this.btnHint.addEventListener("click", () => this.emit("hint"));
      this.btnUndo.addEventListener("click", () => this.emit("undo"));
      this.btnClear.addEventListener("click", () => this.emit("clear"));
      this.btnCheck.addEventListener("click", () => this.emit("check"));
      this.btnMute.addEventListener("click", () => this.emit("toggleMute"));
      this.btnReplayLevel.addEventListener("click", () => {
        this.hideVictory();
        this.emit("replayLevel");
      });
      this.btnNextLevel.addEventListener("click", () => {
        this.hideVictory();
        this.emit("nextLevel");
      });
      this.btnLevels.addEventListener("click", () => this.openLevelsModal());
      this.btnCloseLevels.addEventListener("click", () => this.closeLevelsModal());
      this.levelsModal.addEventListener("click", (e) => {
        if (e.target === this.levelsModal) this.closeLevelsModal();
      });
    }
    setReady() {
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Patrol!";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudOverlay.classList.add("hidden");
      this.victoryModal.classList.add("hidden");
      this.levelsModal.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudOverlay.classList.remove("hidden");
      this.victoryModal.classList.add("hidden");
      this.levelsModal.classList.add("hidden");
    }
    setLevelInfo(index, level, solvedLevels) {
      this.currentLevelIndex = index;
      this.solvedLevels = solvedLevels;
      this.hudLevelNum.textContent = `Pasture ${index + 1}/${LEVELS.length}`;
      this.hudLevelName.textContent = level.name;
      this.setCollieMessage(level.collieIntro, "normal");
    }
    updatePerimeterMeter(analysis) {
      const { placedCount, targetPerimeter, remaining } = analysis;
      this.hudPlaced.textContent = `${placedCount} / ${targetPerimeter} m`;
      this.hudPlaced.classList.remove("exact", "over");
      this.hudRemaining.classList.remove("exact", "over");
      this.hudMeterFill.classList.remove("over");
      if (remaining === 0) {
        this.hudPlaced.classList.add("exact");
        this.hudRemaining.classList.add("exact");
        this.hudRemaining.textContent = "0 m left \u2713";
      } else if (remaining < 0) {
        this.hudPlaced.classList.add("over");
        this.hudRemaining.classList.add("over");
        this.hudMeterFill.classList.add("over");
        this.hudRemaining.textContent = `${Math.abs(remaining)} m over!`;
      } else {
        this.hudRemaining.textContent = `${remaining} m left`;
      }
      const pct = Math.min(100, Math.round(placedCount / Math.max(1, targetPerimeter) * 100));
      this.hudMeterFill.style.width = `${pct}%`;
    }
    setToolMode(mode) {
      if (mode === "fence") {
        this.btnToolFence.classList.add("active-tool");
        this.btnToolFence.classList.remove("secondary");
        this.btnToolRope.classList.remove("active-tool");
        this.btnToolRope.classList.add("secondary");
      } else {
        this.btnToolRope.classList.add("active-tool");
        this.btnToolRope.classList.remove("secondary");
        this.btnToolFence.classList.remove("active-tool");
        this.btnToolFence.classList.add("secondary");
      }
    }
    setBlueprintVisible(visible) {
      this.btnBlueprint.textContent = visible ? "\u{1F4D0} Grid: On" : "\u{1F4D0} Grid: Off";
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    setCollieMessage(text, tone = "normal") {
      this.collieBubble.textContent = text;
      this.collieBubble.classList.remove("success", "alert");
      if (tone === "success") this.collieBubble.classList.add("success");
      else if (tone === "alert") this.collieBubble.classList.add("alert");
    }
    showVictory(levelIndex, level, solvedLevels) {
      this.solvedLevels = solvedLevels;
      const isLast = levelIndex >= LEVELS.length - 1;
      this.victoryTitle.textContent = isLast ? "Sanctuary Complete!" : `Pasture ${level.id} Secured!`;
      this.victorySubtitle.textContent = isLast ? "You mastered perimeter & missing side lengths across all 6 pastures!" : `${level.name} is fenced with exact perimeter\u2014every sheep is safe!`;
      this.victoryEquation.textContent = `Perimeter = ${formatPerimeterEquation(level)}`;
      if (level.victoryDeduction) {
        this.victoryDeduction.textContent = level.victoryDeduction;
        this.victoryDeduction.classList.remove("hidden");
      } else {
        this.victoryDeduction.classList.add("hidden");
      }
      this.btnNextLevel.textContent = isLast ? "Play From Pasture 1" : "Next Pasture \u2192";
      this.victoryModal.classList.remove("hidden");
    }
    hideVictory() {
      this.victoryModal.classList.add("hidden");
    }
    openLevelsModal() {
      this.levelGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const btn = document.createElement("button");
        const solved = this.solvedLevels.includes(lvl.id);
        const isCurrent = idx === this.currentLevelIndex;
        btn.className = `wood-btn level-pick-btn ${isCurrent ? "active-tool" : "secondary"}`;
        const badge = solved ? "\u2605 " : "";
        btn.innerHTML = `<span>${badge}Pasture ${lvl.id}</span><span class="level-pick-sub">${lvl.name}</span>`;
        btn.addEventListener("click", () => {
          this.closeLevelsModal();
          this.emit("selectLevel", idx);
        });
        this.levelGrid.appendChild(btn);
      });
      this.levelsModal.classList.remove("hidden");
    }
    closeLevelsModal() {
      this.levelsModal.classList.add("hidden");
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser2.default.Scene {
    ui;
    saveData = { solvedLevels: [], highestUnlocked: 5, muted: false };
    // Core game state
    screenMode = "title";
    levelIndex = 0;
    score = 0;
    toolMode = "fence";
    blueprintVisible = true;
    levelSolved = false;
    placedEdges = /* @__PURE__ */ new Set();
    undoStack = [];
    highlightedSides = /* @__PURE__ */ new Set();
    highlightTimer = 0;
    gapAlertTimer = 0;
    lastOpenEndpoints = [];
    // Layout metrics
    boardX = 0;
    boardY = 0;
    cellSize = 56;
    simTime = 0;
    // Visual layers
    meadowBg;
    titleHills;
    pastureGfx;
    blueprintGfx;
    fenceRailGfx;
    hoverGfx;
    ropeGfx;
    vfxGfx;
    boulderSprites = [];
    postSprites = /* @__PURE__ */ new Map();
    sideBadges = [];
    ropeLabelBg;
    ropeLabelText;
    // Characters
    sheepActors = [];
    collieSprite;
    collieShadow;
    collieBarking = false;
    rancherSprite;
    rancherShadow;
    // Pointer interaction state
    isDraggingFence = false;
    dragFenceAction = null;
    hoverEdgeKey = null;
    isDraggingRope = false;
    activeRope = null;
    lastRopeDist = 0;
    // Floating particles for celebration
    particles = [];
    resizeHandler;
    keydownHandler;
    constructor() {
      super("GameScene");
    }
    init() {
      this.screenMode = "title";
      this.levelSolved = false;
      this.placedEdges.clear();
      this.undoStack = [];
      this.highlightedSides.clear();
      this.highlightTimer = 0;
      this.gapAlertTimer = 0;
      this.lastOpenEndpoints = [];
      this.isDraggingFence = false;
      this.dragFenceAction = null;
      this.hoverEdgeKey = null;
      this.isDraggingRope = false;
      this.activeRope = null;
      this.particles = [];
      this.boulderSprites = [];
      this.postSprites.clear();
      this.sideBadges = [];
      this.sheepActors = [];
      this.collieBarking = false;
    }
    create() {
      audio.attach(this, this.saveData.muted);
      loadSaveData().then((data) => {
        this.saveData = data;
        this.score = data.solvedLevels.length * 100;
        audio.setMuted(data.muted);
        this.ui?.setMuted(data.muted);
      });
      this.meadowBg = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "meadow_tile").setOrigin(0, 0).setTileScale(0.32, 0.32).setDepth(0);
      this.titleHills = this.add.image(this.scale.width / 2, this.scale.height / 2, "pasture_hills").setDepth(2);
      this.pastureGfx = this.add.graphics().setDepth(4);
      this.blueprintGfx = this.add.graphics().setDepth(6);
      this.fenceRailGfx = this.add.graphics().setDepth(12);
      this.hoverGfx = this.add.graphics().setDepth(16);
      this.ropeGfx = this.add.graphics().setDepth(24);
      this.vfxGfx = this.add.graphics().setDepth(30);
      this.ropeLabelBg = this.add.graphics().setDepth(25);
      this.ropeLabelText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#4a280a"
      }).setOrigin(0.5, 0.5).setDepth(26).setVisible(false);
      this.rancherShadow = this.add.ellipse(0, 0, 44, 14, 1915668, 0.28).setDepth(17);
      this.rancherSprite = this.add.sprite(0, 0, "rancher_idle__f000").setDepth(18);
      this.playAnimWithOrigin(this.rancherSprite, "rancher_idle");
      this.collieShadow = this.add.ellipse(0, 0, 48, 15, 1915668, 0.28).setDepth(17);
      this.collieSprite = this.add.sprite(0, 0, "collie_idle__f000").setDepth(19);
      this.playAnimWithOrigin(this.collieSprite, "collie_idle");
      this.collieSprite.setInteractive({ useHandCursor: true });
      this.collieSprite.on("pointerdown", () => {
        if (this.screenMode === "playing") {
          audio.unlockAndStartBgm();
          this.triggerHint();
        }
      });
      this.ui = new GameUI();
      this.ui.on("start", () => this.startGame());
      this.ui.on("setTool", (mode) => {
        audio.unlockAndStartBgm();
        audio.play("ui_click", 0.45);
        this.setToolMode(mode);
      });
      this.ui.on("toggleBlueprint", () => {
        audio.unlockAndStartBgm();
        audio.play("ui_click", 0.45);
        this.blueprintVisible = !this.blueprintVisible;
        this.ui.setBlueprintVisible(this.blueprintVisible);
        this.redrawBlueprint();
      });
      this.ui.on("hint", () => {
        audio.unlockAndStartBgm();
        this.triggerHint();
      });
      this.ui.on("undo", () => {
        audio.unlockAndStartBgm();
        this.undoLastFence();
      });
      this.ui.on("clear", () => {
        audio.unlockAndStartBgm();
        this.clearAllFences();
      });
      this.ui.on("check", () => {
        audio.unlockAndStartBgm();
        this.checkFenceNow();
      });
      this.ui.on("nextLevel", () => {
        audio.unlockAndStartBgm();
        audio.play("ui_click", 0.5);
        const next = (this.levelIndex + 1) % LEVELS.length;
        this.loadLevel(next);
      });
      this.ui.on("replayLevel", () => {
        audio.unlockAndStartBgm();
        audio.play("ui_click", 0.5);
        this.loadLevel(this.levelIndex);
      });
      this.ui.on("selectLevel", (idx) => {
        audio.unlockAndStartBgm();
        audio.play("ui_click", 0.5);
        this.loadLevel(idx);
      });
      this.ui.on("toggleMute", () => {
        audio.unlockAndStartBgm();
        const muted = !audio.isMuted();
        audio.setMuted(muted);
        this.saveData.muted = muted;
        this.ui.setMuted(muted);
        persistSaveData(this.saveData);
      });
      this.input.on("pointerdown", (p) => this.onPointerDown(p));
      this.input.on("pointermove", (p) => this.onPointerMove(p));
      this.input.on("pointerup", () => this.onPointerUp());
      this.keydownHandler = (ev) => this.onKeyDown(ev);
      window.addEventListener("keydown", this.keydownHandler);
      this.resizeHandler = () => this.relayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.keydownHandler) {
          window.removeEventListener("keydown", this.keydownHandler);
        }
      });
      this.loadLevel(0, false);
      this.enterTitleMode();
      this.ui.setReady();
      this.registerGameHandle();
    }
    getAnimOrigin(key) {
      const data = this.cache.json.get(`${key}__anims`);
      return data?.origin ?? [0.5, 0.96];
    }
    playAnimWithOrigin(sprite, key) {
      const [ox, oy] = this.getAnimOrigin(key);
      sprite.setOrigin(ox, oy);
      sprite.setScale(1);
      if (sprite.anims.currentAnim?.key !== key || !sprite.anims.isPlaying) {
        sprite.play(key);
      }
    }
    enterTitleMode() {
      this.screenMode = "title";
      this.titleHills.setVisible(true);
      this.pastureGfx.setVisible(false);
      this.blueprintGfx.setVisible(false);
      this.fenceRailGfx.setVisible(false);
      this.hoverGfx.setVisible(false);
      this.ropeGfx.setVisible(false);
      this.ropeLabelBg.setVisible(false);
      this.ropeLabelText.setVisible(false);
      for (const b of this.boulderSprites) b.setVisible(false);
      for (const p of this.postSprites.values()) p.setVisible(false);
      for (const sb of this.sideBadges) sb.container.setVisible(false);
      this.ui.showTitle();
      this.relayout();
    }
    startGame() {
      audio.unlockAndStartBgm();
      audio.play("collie_bark", 0.55);
      this.screenMode = "playing";
      this.titleHills.setVisible(false);
      this.pastureGfx.setVisible(true);
      this.blueprintGfx.setVisible(true);
      this.fenceRailGfx.setVisible(true);
      this.hoverGfx.setVisible(true);
      this.ropeGfx.setVisible(true);
      for (const b of this.boulderSprites) b.setVisible(true);
      for (const p of this.postSprites.values()) p.setVisible(true);
      for (const sb of this.sideBadges) sb.container.setVisible(true);
      this.ui.showGameplay();
      this.loadLevel(this.levelIndex, true);
      this.triggerCollieBark();
    }
    loadLevel(index, showUi = true) {
      this.levelIndex = import_phaser2.default.Math.Clamp(index, 0, LEVELS.length - 1);
      const level = this.currentLevel();
      this.levelSolved = false;
      this.placedEdges.clear();
      this.undoStack = [];
      this.highlightedSides.clear();
      this.highlightTimer = 0;
      this.gapAlertTimer = 0;
      this.lastOpenEndpoints = [];
      this.activeRope = null;
      this.isDraggingFence = false;
      this.isDraggingRope = false;
      this.hoverEdgeKey = null;
      this.setToolMode("fence");
      for (const b of this.boulderSprites) b.destroy();
      this.boulderSprites = [];
      for (const p of this.postSprites.values()) p.destroy();
      this.postSprites.clear();
      for (const sb of this.sideBadges) sb.container.destroy();
      this.sideBadges = [];
      for (const s of this.sheepActors) {
        s.sprite.destroy();
        s.shadow.destroy();
      }
      this.sheepActors = [];
      for (const b of level.boulders) {
        const img = this.add.image(0, 0, "boulders", b.variant).setDepth(10);
        img.setData("gridCol", b.col);
        img.setData("gridRow", b.row);
        img.setVisible(this.screenMode === "playing");
        this.boulderSprites.push(img);
      }
      for (let i = 0; i < level.sheep.length; i++) {
        const sp = level.sheep[i];
        const shadow = this.add.ellipse(0, 0, 38, 12, 1982229, 0.25).setDepth(13);
        const sprite = this.add.sprite(0, 0, "sheep_idle__f000").setDepth(14);
        this.playAnimWithOrigin(sprite, "sheep_idle");
        const facingRight = i % 2 === 0;
        sprite.setFlipX(!facingRight);
        this.sheepActors.push({
          sprite,
          shadow,
          gridX: sp.x,
          gridY: sp.y,
          targetX: sp.x,
          targetY: sp.y,
          pauseTimer: 0.8 + i * 0.7,
          speed: 0.55 + i % 3 * 0.12,
          isWanderingToGap: false,
          celebrating: false,
          facingRight
        });
      }
      const sides = getLevelSides(level);
      sides.forEach((side, sIdx) => {
        const container = this.add.container(0, 0).setDepth(20);
        const bg = this.add.graphics();
        const isMissing = Boolean(side.missing);
        const label = this.add.text(0, 0, isMissing ? "?" : `${side.length} m`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: isMissing ? "20px" : "16px",
          color: isMissing ? "#7a2c04" : "#4a280a"
        }).setOrigin(0.5, 0.5);
        container.add([bg, label]);
        const badge = {
          sideIndex: sIdx,
          container,
          bg,
          label,
          isMissing,
          revealed: !isMissing
        };
        this.drawSideBadgeBg(badge);
        if (isMissing) {
          const hitZone = new import_phaser2.default.Geom.Rectangle(-24, -18, 48, 36);
          container.setInteractive(hitZone, import_phaser2.default.Geom.Rectangle.Contains);
          container.on("pointerdown", () => {
            if (this.screenMode === "playing" && !this.levelSolved) {
              audio.unlockAndStartBgm();
              this.triggerHintForSide(sIdx);
            }
          });
        }
        container.setVisible(this.screenMode === "playing");
        this.sideBadges.push(badge);
      });
      if (showUi) {
        this.ui.setLevelInfo(this.levelIndex, level, this.saveData.solvedLevels);
        this.ui.hideVictory();
      }
      this.relayout();
      this.refreshFenceState(false);
    }
    currentLevel() {
      return LEVELS[this.levelIndex];
    }
    drawSideBadgeBg(badge, highlighted = false) {
      badge.bg.clear();
      const w = badge.isMissing && !badge.revealed ? 36 : 48;
      const h = 28;
      let fill = 16775138;
      let stroke = 8210977;
      if (badge.isMissing && !badge.revealed) {
        fill = 16766287;
        stroke = 12079616;
      } else if (badge.isMissing && badge.revealed) {
        fill = 6799688;
        stroke = 2777368;
        badge.label.setColor("#ffffff");
      } else if (highlighted) {
        fill = 16773283;
        stroke = 14251782;
      }
      badge.bg.fillStyle(2890508, 0.22);
      badge.bg.fillRoundedRect(-w / 2, -h / 2 + 2, w, h, 10);
      badge.bg.fillStyle(fill, 0.96);
      badge.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      badge.bg.lineStyle(2.5, stroke, 1);
      badge.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    relayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.meadowBg.setSize(w, h);
      const imgW = this.titleHills.width || 2048;
      const imgH = this.titleHills.height || 1024;
      const coverScale = Math.max(w / imgW, h / imgH);
      this.titleHills.setPosition(w / 2, h / 2).setScale(coverScale);
      const level = this.currentLevel();
      if (this.screenMode === "title") {
        const groundY = h * 0.67;
        this.rancherSprite.setPosition(w * 0.32, groundY).setFlipX(false).setVisible(true);
        this.rancherShadow.setPosition(w * 0.32, groundY - 2).setVisible(true);
        this.collieSprite.setPosition(w * 0.43, groundY + 6).setFlipX(false).setVisible(true);
        this.collieShadow.setPosition(w * 0.43, groundY + 4).setVisible(true);
        this.sheepActors.forEach((s, idx) => {
          const sx = w * (0.58 + idx * 0.09);
          const sy = groundY + (idx % 2 === 0 ? -4 : 10);
          s.sprite.setPosition(sx, sy).setVisible(true);
          s.shadow.setPosition(sx, sy - 2).setVisible(true);
        });
        return;
      }
      const compact = h < 460;
      const topSafe = compact ? 62 : 94;
      const bottomSafe = compact ? 86 : 118;
      const sideSafe = w > 760 ? 84 : 24;
      const availW = Math.max(200, w - sideSafe * 2);
      const availH = Math.max(160, h - topSafe - bottomSafe);
      this.cellSize = Math.floor(Math.min(availW / level.gridCols, availH / level.gridRows, 74));
      const boardW = this.cellSize * level.gridCols;
      const boardH = this.cellSize * level.gridRows;
      this.boardX = Math.round((w - boardW) / 2);
      this.boardY = Math.round(topSafe + (availH - boardH) / 2);
      for (const b of this.boulderSprites) {
        const col = b.getData("gridCol");
        const row = b.getData("gridRow");
        const cx = this.boardX + (col + 0.5) * this.cellSize;
        const cy = this.boardY + (row + 0.5) * this.cellSize;
        const scale = this.cellSize * 0.94 / 256;
        b.setPosition(cx, cy).setScale(scale);
      }
      const compX = this.boardX > 88 ? this.boardX * 0.52 : Math.max(46, this.boardX + this.cellSize * 0.5);
      const compBaseY = this.boardY + boardH * 0.72;
      this.rancherSprite.setPosition(compX, compBaseY - 26).setFlipX(false).setVisible(w >= 620);
      this.rancherShadow.setPosition(compX, compBaseY - 28).setVisible(w >= 620);
      const collieX = this.boardX > 88 ? this.boardX * 0.56 : Math.min(w - 44, this.boardX + boardW + 34);
      const collieY = this.boardY + boardH * 0.72 + (w >= 620 ? 34 : 0);
      this.collieSprite.setPosition(collieX, collieY).setFlipX(collieX > w / 2).setVisible(true);
      this.collieShadow.setPosition(collieX, collieY - 2).setVisible(true);
      for (const s of this.sheepActors) {
        const sx = this.boardX + s.gridX * this.cellSize;
        const sy = this.boardY + s.gridY * this.cellSize;
        s.sprite.setPosition(sx, sy);
        s.shadow.setPosition(sx, sy - 2);
      }
      this.redrawPastureBase();
      this.redrawBlueprint();
      this.redrawFences();
      this.redrawRope();
    }
    gridToScreen(gx, gy) {
      return {
        x: this.boardX + gx * this.cellSize,
        y: this.boardY + gy * this.cellSize
      };
    }
    redrawPastureBase() {
      this.pastureGfx.clear();
      const level = this.currentLevel();
      const boardW = level.gridCols * this.cellSize;
      const boardH = level.gridRows * this.cellSize;
      this.pastureGfx.fillStyle(2641437, 0.22);
      this.pastureGfx.fillRoundedRect(
        this.boardX - 10,
        this.boardY - 10,
        boardW + 20,
        boardH + 20,
        18
      );
      const pts = level.vertices.map((v) => this.gridToScreen(v.x, v.y));
      this.pastureGfx.fillStyle(12052591, 0.36);
      this.pastureGfx.beginPath();
      this.pastureGfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        this.pastureGfx.lineTo(pts[i].x, pts[i].y);
      }
      this.pastureGfx.closePath();
      this.pastureGfx.fillPath();
      this.pastureGfx.lineStyle(1, 2905632, 0.24);
      for (let c = 0; c <= level.gridCols; c++) {
        const x = this.boardX + c * this.cellSize;
        this.pastureGfx.lineBetween(x, this.boardY, x, this.boardY + boardH);
      }
      for (let r = 0; r <= level.gridRows; r++) {
        const y = this.boardY + r * this.cellSize;
        this.pastureGfx.lineBetween(this.boardX, y, this.boardX + boardW, y);
      }
      this.pastureGfx.fillStyle(16777215, 0.42);
      for (let c = 0; c <= level.gridCols; c++) {
        for (let r = 0; r <= level.gridRows; r++) {
          this.pastureGfx.fillCircle(this.boardX + c * this.cellSize, this.boardY + r * this.cellSize, 2.2);
        }
      }
    }
    redrawBlueprint() {
      this.blueprintGfx.clear();
      const level = this.currentLevel();
      const sides = getLevelSides(level);
      sides.forEach((side, idx) => {
        const a = this.gridToScreen(side.from.x, side.from.y);
        const b = this.gridToScreen(side.to.x, side.to.y);
        const isHighlighted = this.highlightedSides.has(idx);
        const isMissing = Boolean(side.missing) && !this.levelSolved;
        if (this.blueprintVisible || isHighlighted) {
          const glowColor = isHighlighted ? 16766287 : isMissing ? 16754470 : 6022143;
          const glowAlpha = isHighlighted ? 0.55 : isMissing ? 0.34 : 0.3;
          this.blueprintGfx.lineStyle(10, glowColor, glowAlpha);
          this.blueprintGfx.lineBetween(a.x, a.y, b.x, b.y);
          const dashColor = isHighlighted ? 16774557 : isMissing ? 16769154 : 14744575;
          this.drawDashedLine(this.blueprintGfx, a.x, a.y, b.x, b.y, 10, 7, 3.2, dashColor, 0.92);
        }
        const badge = this.sideBadges[idx];
        if (badge) {
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          const dx = Math.sign(side.to.x - side.from.x);
          const dy = Math.sign(side.to.y - side.from.y);
          const nx = dy;
          const ny = -dx;
          const offset = Math.max(22, this.cellSize * 0.42);
          badge.container.setPosition(midX + nx * offset, midY + ny * offset);
          badge.container.setVisible(this.screenMode === "playing");
          this.drawSideBadgeBg(badge, isHighlighted);
        }
      });
      if (this.gapAlertTimer > 0 && this.lastOpenEndpoints.length > 0) {
        const pulse = 1 + Math.sin(this.simTime * 10) * 0.22;
        for (const ep of this.lastOpenEndpoints) {
          const p = this.gridToScreen(ep.x, ep.y);
          this.blueprintGfx.lineStyle(4, 16731453, 0.9);
          this.blueprintGfx.strokeCircle(p.x, p.y, 14 * pulse);
        }
      }
    }
    drawDashedLine(gfx, x1, y1, x2, y2, dashLen, gapLen, width, color, alpha) {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      if (dist < 1) return;
      const ux = (x2 - x1) / dist;
      const uy = (y2 - y1) / dist;
      gfx.lineStyle(width, color, alpha);
      let d = 0;
      while (d < dist) {
        const end = Math.min(dist, d + dashLen);
        gfx.lineBetween(x1 + ux * d, y1 + uy * d, x1 + ux * end, y1 + uy * end);
        d += dashLen + gapLen;
      }
    }
    redrawFences() {
      this.fenceRailGfx.clear();
      const activeVertices = /* @__PURE__ */ new Set();
      for (const key of this.placedEdges) {
        const [a, b] = parseEdgeKey(key);
        activeVertices.add(`${a.x},${a.y}`);
        activeVertices.add(`${b.x},${b.y}`);
        const pa = this.gridToScreen(a.x, a.y);
        const pb = this.gridToScreen(b.x, b.y);
        const isHoriz = a.y === b.y;
        if (isHoriz) {
          this.fenceRailGfx.lineStyle(10, 2430728, 0.25);
          this.fenceRailGfx.lineBetween(pa.x, pa.y + 5, pb.x, pb.y + 5);
          this.fenceRailGfx.lineStyle(8, 6042388, 1);
          this.fenceRailGfx.lineBetween(pa.x, pa.y - 6, pb.x, pb.y - 6);
          this.fenceRailGfx.lineBetween(pa.x, pa.y + 2, pb.x, pb.y + 2);
          this.fenceRailGfx.lineStyle(4.5, 14194248, 1);
          this.fenceRailGfx.lineBetween(pa.x, pa.y - 6.5, pb.x, pb.y - 6.5);
          this.fenceRailGfx.lineBetween(pa.x, pa.y + 1.5, pb.x, pb.y + 1.5);
        } else {
          this.fenceRailGfx.lineStyle(10, 2430728, 0.24);
          this.fenceRailGfx.lineBetween(pa.x + 3, pa.y + 3, pb.x + 3, pb.y + 3);
          this.fenceRailGfx.lineStyle(9, 6042388, 1);
          this.fenceRailGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);
          this.fenceRailGfx.lineStyle(5, 14194248, 1);
          this.fenceRailGfx.lineBetween(pa.x - 0.5, pa.y, pb.x - 0.5, pb.y);
        }
      }
      for (const [vk, sprite] of this.postSprites.entries()) {
        if (!activeVertices.has(vk)) {
          sprite.destroy();
          this.postSprites.delete(vk);
        }
      }
      const postScale = this.cellSize * 0.42 / 256;
      for (const vk of activeVertices) {
        const [vx, vy] = vk.split(",").map(Number);
        const pos = this.gridToScreen(vx, vy);
        let post = this.postSprites.get(vk);
        if (!post) {
          post = this.add.image(pos.x, pos.y, "fence_post").setOrigin(0.5, 0.78).setDepth(15);
          this.postSprites.set(vk, post);
        }
        post.setPosition(pos.x, pos.y + 2).setScale(postScale).setVisible(this.screenMode === "playing");
      }
    }
    redrawHover() {
      this.hoverGfx.clear();
      if (this.screenMode !== "playing" || this.toolMode !== "fence" || !this.hoverEdgeKey) return;
      const [a, b] = parseEdgeKey(this.hoverEdgeKey);
      const pa = this.gridToScreen(a.x, a.y);
      const pb = this.gridToScreen(b.x, b.y);
      const exists = this.placedEdges.has(this.hoverEdgeKey);
      this.hoverGfx.lineStyle(10, exists ? 16734791 : 16770168, 0.65);
      this.hoverGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);
    }
    redrawRope() {
      this.ropeGfx.clear();
      this.ropeLabelBg.clear();
      if (this.screenMode !== "playing" || !this.activeRope) {
        this.ropeLabelText.setVisible(false);
        return;
      }
      const { from, to } = this.activeRope;
      const p1 = this.gridToScreen(from.x, from.y);
      const p2 = this.gridToScreen(to.x, to.y);
      this.ropeGfx.lineStyle(8, 6043148, 0.9);
      this.ropeGfx.lineBetween(p1.x, p1.y, p2.x, p2.y);
      this.ropeGfx.lineStyle(4.5, 16173388, 1);
      this.ropeGfx.lineBetween(p1.x, p1.y, p2.x, p2.y);
      const dx = Math.abs(to.x - from.x);
      const dy = Math.abs(to.y - from.y);
      const steps = Math.max(dx, dy);
      if ((dx === 0 || dy === 0) && steps > 0) {
        for (let i = 1; i < steps; i++) {
          const tx = import_phaser2.default.Math.Linear(p1.x, p2.x, i / steps);
          const ty = import_phaser2.default.Math.Linear(p1.y, p2.y, i / steps);
          this.ropeGfx.fillStyle(16775643, 1);
          this.ropeGfx.fillCircle(tx, ty, 3.5);
        }
      }
      this.ropeGfx.fillStyle(9260566, 1);
      this.ropeGfx.fillCircle(p1.x, p1.y, 7);
      this.ropeGfx.fillCircle(p2.x, p2.y, 7);
      this.ropeGfx.fillStyle(16769149, 1);
      this.ropeGfx.fillCircle(p1.x, p1.y, 3.5);
      this.ropeGfx.fillCircle(p2.x, p2.y, 3.5);
      let labelStr = "0 m";
      if (dx === 0 && dy === 0) labelStr = "Drag to measure";
      else if (dy === 0) labelStr = `${dx} m`;
      else if (dx === 0) labelStr = `${dy} m`;
      else labelStr = `${dx} m \u2194, ${dy} m \u2195`;
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2 - 22;
      this.ropeLabelText.setText(labelStr).setPosition(mx, my).setVisible(true);
      const bw = Math.max(54, this.ropeLabelText.width + 20);
      const bh = 30;
      this.ropeLabelBg.fillStyle(16775388, 0.96);
      this.ropeLabelBg.fillRoundedRect(mx - bw / 2, my - bh / 2, bw, bh, 11);
      this.ropeLabelBg.lineStyle(2.5, 9260566, 1);
      this.ropeLabelBg.strokeRoundedRect(mx - bw / 2, my - bh / 2, bw, bh, 11);
      this.ropeLabelBg.setVisible(true);
    }
    findClosestGridEdge(worldX, worldY) {
      const level = this.currentLevel();
      const gx = (worldX - this.boardX) / this.cellSize;
      const gy = (worldY - this.boardY) / this.cellSize;
      if (gx < -0.35 || gx > level.gridCols + 0.35 || gy < -0.35 || gy > level.gridRows + 0.35) {
        return null;
      }
      const nearestCol = import_phaser2.default.Math.Clamp(Math.round(gx), 0, level.gridCols);
      const nearestRow = import_phaser2.default.Math.Clamp(Math.round(gy), 0, level.gridRows);
      const floorCol = import_phaser2.default.Math.Clamp(Math.floor(gx), 0, level.gridCols - 1);
      const floorRow = import_phaser2.default.Math.Clamp(Math.floor(gy), 0, level.gridRows - 1);
      const distToHoriz = Math.abs(gy - nearestRow);
      const distToVert = Math.abs(gx - nearestCol);
      const threshold = 0.36;
      if (distToHoriz <= distToVert && distToHoriz <= threshold) {
        if (gx >= -0.2 && gx <= level.gridCols + 0.2) {
          return edgeKey(floorCol, nearestRow, floorCol + 1, nearestRow);
        }
      } else if (distToVert <= threshold) {
        if (gy >= -0.2 && gy <= level.gridRows + 0.2) {
          return edgeKey(nearestCol, floorRow, nearestCol, floorRow + 1);
        }
      }
      return null;
    }
    findNearestVertex(worldX, worldY) {
      const level = this.currentLevel();
      const gx = (worldX - this.boardX) / this.cellSize;
      const gy = (worldY - this.boardY) / this.cellSize;
      if (gx < -0.5 || gx > level.gridCols + 0.5 || gy < -0.5 || gy > level.gridRows + 0.5) {
        return null;
      }
      return {
        x: import_phaser2.default.Math.Clamp(Math.round(gx), 0, level.gridCols),
        y: import_phaser2.default.Math.Clamp(Math.round(gy), 0, level.gridRows)
      };
    }
    onPointerDown(pointer) {
      if (this.screenMode !== "playing" || this.levelSolved) return;
      audio.unlockAndStartBgm();
      const useRope = this.toolMode === "rope" || pointer.rightButtonDown() || pointer.event?.shiftKey;
      if (useRope) {
        const v = this.findNearestVertex(pointer.x, pointer.y);
        if (v) {
          this.isDraggingRope = true;
          this.activeRope = { from: v, to: v };
          this.lastRopeDist = 0;
          this.redrawRope();
        }
        return;
      }
      const key = this.findClosestGridEdge(pointer.x, pointer.y);
      if (!key) return;
      this.isDraggingFence = true;
      const exists = this.placedEdges.has(key);
      this.dragFenceAction = exists ? "remove" : "add";
      this.applyFenceEdge(key, this.dragFenceAction === "add");
    }
    onPointerMove(pointer) {
      if (this.screenMode !== "playing") return;
      if (this.isDraggingRope && this.activeRope) {
        const v = this.findNearestVertex(pointer.x, pointer.y);
        if (v && (v.x !== this.activeRope.to.x || v.y !== this.activeRope.to.y)) {
          this.activeRope.to = v;
          const dist = Math.abs(v.x - this.activeRope.from.x) + Math.abs(v.y - this.activeRope.from.y);
          if (dist !== this.lastRopeDist) {
            this.lastRopeDist = dist;
            audio.play("rope_stretch", 0.35);
          }
          this.redrawRope();
        }
        return;
      }
      const key = this.findClosestGridEdge(pointer.x, pointer.y);
      if (key !== this.hoverEdgeKey) {
        this.hoverEdgeKey = key;
        this.redrawHover();
      }
      if (this.isDraggingFence && this.dragFenceAction && key && !this.levelSolved) {
        this.applyFenceEdge(key, this.dragFenceAction === "add");
      }
    }
    onPointerUp() {
      this.isDraggingFence = false;
      this.dragFenceAction = null;
      this.isDraggingRope = false;
    }
    onKeyDown(ev) {
      if (this.screenMode === "title") {
        if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          this.startGame();
        }
        return;
      }
      if (this.screenMode !== "playing") return;
      const k = ev.key.toLowerCase();
      if (k === "r") {
        this.setToolMode(this.toolMode === "rope" ? "fence" : "rope");
      } else if (k === "z") {
        this.undoLastFence();
      } else if (k === "c") {
        this.clearAllFences();
      } else if (k === "h") {
        this.triggerHint();
      } else if (ev.code === "Space" || ev.code === "Enter") {
        ev.preventDefault();
        if (this.levelSolved) {
          this.ui.hideVictory();
          this.loadLevel((this.levelIndex + 1) % LEVELS.length);
        } else {
          this.checkFenceNow();
        }
      }
    }
    setToolMode(mode) {
      this.toolMode = mode;
      this.ui?.setToolMode(mode);
      if (mode === "fence") {
        this.activeRope = null;
        this.redrawRope();
      } else {
        this.ui?.setCollieMessage(
          "\u{1F4CF} Measuring Rope active! Drag between any two grid corners to measure distance.",
          "normal"
        );
      }
      this.redrawHover();
    }
    applyFenceEdge(key, add) {
      const has = this.placedEdges.has(key);
      if (add && !has) {
        this.placedEdges.add(key);
        this.undoStack.push({ key, added: true });
        audio.play("fence_place", 0.62);
        this.redrawFences();
        this.refreshFenceState(true);
      } else if (!add && has) {
        this.placedEdges.delete(key);
        this.undoStack.push({ key, added: false });
        audio.play("fence_remove", 0.55);
        this.redrawFences();
        this.refreshFenceState(false);
      }
    }
    undoLastFence() {
      if (this.levelSolved || this.undoStack.length === 0) return;
      const action = this.undoStack.pop();
      if (action.added) {
        this.placedEdges.delete(action.key);
      } else {
        this.placedEdges.add(action.key);
      }
      audio.play("fence_remove", 0.45);
      this.redrawFences();
      this.refreshFenceState(false);
    }
    clearAllFences() {
      if (this.levelSolved || this.placedEdges.size === 0) return;
      this.placedEdges.clear();
      this.undoStack = [];
      this.gapAlertTimer = 0;
      audio.play("fence_remove", 0.5);
      this.redrawFences();
      this.refreshFenceState(false);
      this.ui.setCollieMessage("\u{1F43E} Pasture cleared! Ready to build a fresh fence.", "normal");
    }
    refreshFenceState(checkAutoSolve) {
      const level = this.currentLevel();
      const analysis = analyzePlayerFence(this.placedEdges, level);
      this.ui.updatePerimeterMeter(analysis);
      const sides = getLevelSides(level);
      sides.forEach((side, idx) => {
        const badge = this.sideBadges[idx];
        if (badge && badge.isMissing && !badge.revealed) {
          const keys = getSideEdgeKeys(side);
          if (keys.every((k) => this.placedEdges.has(k)) && analysis.isClosedLoop) {
            badge.revealed = true;
            badge.label.setText(`${side.length} m \u2713`);
            this.drawSideBadgeBg(badge);
            audio.play("deduce_chime", 0.65);
          }
        }
      });
      if (checkAutoSolve && analysis.isSolved && !this.levelSolved) {
        this.handleLevelVictory();
      } else if (analysis.remaining < 0) {
        this.ui.setCollieMessage(
          `\u{1F43E} Heads up! You are ${Math.abs(analysis.remaining)} m over the ${analysis.targetPerimeter} m wire budget.`,
          "alert"
        );
      }
      return analysis;
    }
    checkFenceNow() {
      if (this.levelSolved) return;
      const analysis = analyzePlayerFence(this.placedEdges, this.currentLevel());
      this.ui.updatePerimeterMeter(analysis);
      if (analysis.isSolved) {
        this.handleLevelVictory();
        return;
      }
      audio.play("collie_alert", 0.65);
      this.triggerCollieBark();
      this.ui.setCollieMessage(analysis.feedbackMessage, "alert");
      if (analysis.openEndpoints.length > 0) {
        this.lastOpenEndpoints = analysis.openEndpoints;
        this.gapAlertTimer = 3.2;
        this.redrawBlueprint();
        const gap = analysis.openEndpoints[0];
        if (this.sheepActors.length > 0) {
          const s = this.sheepActors[0];
          s.targetX = import_phaser2.default.Math.Linear(s.gridX, gap.x, 0.65);
          s.targetY = import_phaser2.default.Math.Linear(s.gridY, gap.y, 0.65);
          s.pauseTimer = 0;
          s.isWanderingToGap = true;
          audio.play("sheep_baa", 0.55);
        }
      }
    }
    triggerHint() {
      const level = this.currentLevel();
      const unrevealed = this.sideBadges.find((b) => b.isMissing && !b.revealed);
      if (unrevealed) {
        this.triggerHintForSide(unrevealed.sideIndex);
        return;
      }
      audio.play("collie_bark", 0.55);
      this.triggerCollieBark();
      this.ui.setCollieMessage(
        `\u{1F43E} Perimeter is the sum of all outer edges (${getTargetPerimeter(level)} m). Trace the glowing outline with no gaps!`,
        "normal"
      );
    }
    triggerHintForSide(sideIndex) {
      const level = this.currentLevel();
      const hint = level.deductionHints[sideIndex];
      audio.play("collie_bark", 0.55);
      this.triggerCollieBark();
      this.highlightedSides.clear();
      this.highlightedSides.add(sideIndex);
      if (hint) {
        for (const rel of hint.relatedSides) {
          this.highlightedSides.add(rel);
        }
        this.ui.setCollieMessage(`\u{1F415} Hint: ${hint.text}`, "normal");
      }
      this.highlightTimer = 5;
      this.redrawBlueprint();
    }
    triggerCollieBark() {
      if (this.collieBarking) return;
      this.collieBarking = true;
      this.playAnimWithOrigin(this.collieSprite, "collie_bark");
      this.collieSprite.once("animationcomplete", () => {
        this.collieBarking = false;
        this.playAnimWithOrigin(this.collieSprite, "collie_idle");
      });
    }
    handleLevelVictory() {
      this.levelSolved = true;
      this.gapAlertTimer = 0;
      const level = this.currentLevel();
      const sides = getLevelSides(level);
      this.sideBadges.forEach((badge, idx) => {
        if (badge.isMissing) {
          badge.revealed = true;
          badge.label.setText(`${sides[idx].length} m \u2713`);
          this.drawSideBadgeBg(badge);
        }
      });
      if (!this.saveData.solvedLevels.includes(level.id)) {
        this.saveData.solvedLevels.push(level.id);
        persistSaveData(this.saveData);
      }
      this.score = this.saveData.solvedLevels.length * 100;
      audio.play("collie_bark", 0.72);
      this.time.delayedCall(220, () => audio.play("sheep_baa", 0.55));
      this.time.delayedCall(340, () => audio.play("victory_fanfare", 0.72));
      this.triggerCollieBark();
      this.ui.setCollieMessage(
        "\u{1F43E} Woof! Woof! All side lengths add up and every sheep is safe!",
        "success"
      );
      for (const s of this.sheepActors) {
        s.celebrating = true;
        this.playAnimWithOrigin(s.sprite, "sheep_happy");
        s.sprite.once("animationcomplete", () => {
          s.celebrating = false;
          this.playAnimWithOrigin(s.sprite, "sheep_idle");
        });
      }
      const cx = this.boardX + level.gridCols * this.cellSize / 2;
      const cy = this.boardY + level.gridRows * this.cellSize / 2;
      const colors = [16769126, 7589717, 16747109, 6607615, 16777215];
      for (let i = 0; i < 42; i++) {
        const ang = Math.PI * 2 * i / 42 + Math.random() * 0.2;
        const spd = 90 + Math.random() * 190;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 120,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          color: colors[i % colors.length],
          size: 4 + Math.random() * 5,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.6
        });
      }
      this.time.delayedCall(950, () => {
        if (this.levelSolved && this.screenMode === "playing") {
          this.ui.showVictory(this.levelIndex, level, this.saveData.solvedLevels);
        }
      });
    }
    /** Helper for automated verification & instant test solving */
    solveCurrentLevel() {
      if (this.screenMode !== "playing") {
        this.startGame();
      }
      const blueprint = getBlueprintEdgeSet(this.currentLevel());
      this.placedEdges = new Set(blueprint);
      this.redrawFences();
      this.refreshFenceState(true);
    }
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.highlightTimer > 0) {
        this.highlightTimer -= dt;
        if (this.highlightTimer <= 0) {
          this.highlightedSides.clear();
          this.redrawBlueprint();
        }
      }
      if (this.gapAlertTimer > 0) {
        this.gapAlertTimer -= dt;
        this.redrawBlueprint();
        if (this.gapAlertTimer <= 0) {
          this.lastOpenEndpoints = [];
          this.redrawBlueprint();
        }
      }
      if (this.screenMode === "playing") {
        const level = this.currentLevel();
        for (const s of this.sheepActors) {
          if (s.celebrating) continue;
          const dx = s.targetX - s.gridX;
          const dy = s.targetY - s.gridY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.05) {
            const step = Math.min(dist, s.speed * dt);
            s.gridX += dx / dist * step;
            s.gridY += dy / dist * step;
            s.facingRight = dx >= 0;
            s.sprite.setFlipX(!s.facingRight);
            this.playAnimWithOrigin(s.sprite, "sheep_walk");
          } else {
            this.playAnimWithOrigin(s.sprite, "sheep_idle");
            s.pauseTimer -= dt;
            if (s.pauseTimer <= 0) {
              s.pauseTimer = 1.8 + Math.random() * 2.4;
              if (s.isWanderingToGap) {
                s.isWanderingToGap = false;
                const home = level.sheep[0];
                s.targetX = home.x;
                s.targetY = home.y;
              } else {
                for (let tries = 0; tries < 8; tries++) {
                  const candX = s.gridX + (Math.random() - 0.5) * 1.4;
                  const candY = s.gridY + (Math.random() - 0.5) * 1.2;
                  if (isPointInPolygon(candX, candY, level.vertices) && isPointInPolygon(candX + 0.25, candY, level.vertices) && isPointInPolygon(candX - 0.25, candY, level.vertices) && isPointInPolygon(candX, candY + 0.25, level.vertices) && isPointInPolygon(candX, candY - 0.25, level.vertices)) {
                    s.targetX = candX;
                    s.targetY = candY;
                    break;
                  }
                }
              }
            }
          }
          const sx = this.boardX + s.gridX * this.cellSize;
          const sy = this.boardY + s.gridY * this.cellSize;
          s.sprite.setPosition(sx, sy);
          s.shadow.setPosition(sx, sy - 2);
        }
      }
      if (this.particles.length > 0) {
        this.vfxGfx.clear();
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            this.particles.splice(i, 1);
            continue;
          }
          p.vy += 260 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const alpha = 1 - p.life / p.maxLife;
          this.vfxGfx.fillStyle(p.color, alpha);
          this.vfxGfx.fillCircle(p.x, p.y, p.size);
        }
      } else {
        this.vfxGfx.clear();
      }
    }
    registerGameHandle() {
      const self = this;
      window.game = {
        get state() {
          const lvl = self.currentLevel();
          const target = getTargetPerimeter(lvl);
          return {
            screen: self.screenMode,
            score: self.score,
            lives: 3,
            levelIndex: self.levelIndex,
            levelCount: LEVELS.length,
            placedFence: self.placedEdges.size,
            targetPerimeter: target,
            remainingWire: target - self.placedEdges.size,
            toolMode: self.toolMode,
            blueprintVisible: self.blueprintVisible,
            solvedLevels: [...self.saveData.solvedLevels],
            player: {
              x: Math.round(self.collieSprite?.x ?? 0),
              y: Math.round(self.collieSprite?.y ?? 0)
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.scene.pause();
        },
        resume() {
          self.scene.resume();
        },
        startGame() {
          self.startGame();
        },
        loadLevel(index) {
          if (self.screenMode === "title") {
            self.levelIndex = index;
            self.startGame();
          } else {
            self.loadLevel(index, true);
          }
        },
        solveCurrentLevel() {
          self.solveCurrentLevel();
        },
        setTool(mode) {
          self.setToolMode(mode);
        }
      };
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#5c9b4d",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        game.canvas?.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
        game.canvas?.addEventListener("contextmenu", (e) => {
          e.preventDefault();
        });
      }
    },
    scene: [BootScene, GameScene]
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXVyUTVqSC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Jvb3RTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuXG4vKipcbiAqIFBoYXNlciA0IFRpbGVTcHJpdGUgaGFyZHdhcmUtcmVwZWF0IHBhdGNoIHNvIHRyaWxpbmVhciBtaXBtYXBwaW5nIGRvZXMgbm90XG4gKiBwcm9kdWNlIDEtMnB4IHNlYW1zIGFjcm9zcyByZXBlYXRpbmcgbWVhZG93IGdyYXNzIHRpbGVzLlxuICovXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjNWM5YjRkJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICAgIC8vIFByZXZlbnQgY29udGV4dCBtZW51IG9uIHJpZ2h0LWNsaWNrIG1lYXN1cmluZyByb3BlIHNob3J0Y3V0XG4gICAgICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignY29udGV4dG1lbnUnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgR2FtZVNjZW5lXSxcbn07XG5cbm5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNvbnN0IEFOSU1fUEFDS1MgPSBbXG4gICdjb2xsaWVfaWRsZScsXG4gICdjb2xsaWVfYmFyaycsXG4gICdzaGVlcF9pZGxlJyxcbiAgJ3NoZWVwX3dhbGsnLFxuICAnc2hlZXBfaGFwcHknLFxuICAncmFuY2hlcl9pZGxlJyxcbl0gYXMgY29uc3Q7XG5cbmV4cG9ydCB0eXBlIEFuaW1LZXkgPSAodHlwZW9mIEFOSU1fUEFDS1MpW251bWJlcl07XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzYwLCB3aWR0aCAqIDAuNjUpO1xuICAgIGNvbnN0IGJhckggPSAxODtcbiAgICBjb25zdCBieCA9ICh3aWR0aCAtIGJhclcpIC8gMjtcbiAgICBjb25zdCBieSA9IGhlaWdodCAqIDAuNjI7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIHdpZHRoLCBoZWlnaHQsIDB4NWM5YjRkKTtcbiAgICBjb25zdCB0cmFjayA9IHRoaXMuYWRkLnJlY3RhbmdsZShieCArIGJhclcgLyAyLCBieSwgYmFyVywgYmFySCwgMHgzYjI0MTApLnNldFN0cm9rZVN0eWxlKDMsIDB4ZjhlN2JlKTtcbiAgICBjb25zdCBmaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKGJ4ICsgMywgYnksIDAsIGJhckggLSA2LCAweDdiZDE1OCkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHA6IG51bWJlcikgPT4ge1xuICAgICAgZmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIChiYXJXIC0gNikgKiBwKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbmNlKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJnLmRlc3Ryb3koKTtcbiAgICAgIHRyYWNrLmRlc3Ryb3koKTtcbiAgICAgIGZpbGwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZHMgJiBzdGF0aWMgc3ByaXRlc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVhZG93X3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL21lYWRvd190aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFzdHVyZV9oaWxscycsICdhc3NldHMvYmFja2dyb3VuZHMvcGFzdHVyZV9oaWxscy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZlbmNlX3Bvc3QnLCAnYXNzZXRzL3Nwcml0ZXMvZmVuY2VfcG9zdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2JvdWxkZXJzJywgJ2Fzc2V0cy9zcHJpdGVzL2JvdWxkZXJzXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuXG4gICAgLy8gQ2hhcmFjdGVyIGFuaW1hdGlvbnMgKHBhY2tlZCB3aXRoIGFuaW1hdGlvbi5qc29uICsgcG93ZXItb2YtdHdvIGZyYW1lcylcbiAgICBmb3IgKGNvbnN0IGFuaW1LZXkgb2YgQU5JTV9QQUNLUykge1xuICAgICAgdGhpcy5sb2FkLnBhY2soYCR7YW5pbUtleX1fcGFja2AsIGBhc3NldHMvJHthbmltS2V5fS9wYWNrLmpzb25gKTtcbiAgICB9XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygncGFzdG9yYWxfYmdtJywgJ2Fzc2V0cy9hdWRpby9wYXN0b3JhbF9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdmZW5jZV9wbGFjZScsICdhc3NldHMvYXVkaW8vZmVuY2VfcGxhY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdmZW5jZV9yZW1vdmUnLCAnYXNzZXRzL2F1ZGlvL2ZlbmNlX3JlbW92ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3JvcGVfc3RyZXRjaCcsICdhc3NldHMvYXVkaW8vcm9wZV9zdHJldGNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnY29sbGllX2JhcmsnLCAnYXNzZXRzL2F1ZGlvL2NvbGxpZV9iYXJrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnY29sbGllX2FsZXJ0JywgJ2Fzc2V0cy9hdWRpby9jb2xsaWVfYWxlcnQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzaGVlcF9iYWEnLCAnYXNzZXRzL2F1ZGlvL3NoZWVwX2JhYS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2RlZHVjZV9jaGltZScsICdhc3NldHMvYXVkaW8vZGVkdWNlX2NoaW1lLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygndmljdG9yeV9mYW5mYXJlJywgJ2Fzc2V0cy9hdWRpby92aWN0b3J5X2ZhbmZhcmUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd1aV9jbGljaycsICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnROZXh0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gICAgfTtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKS50aGVuKHN0YXJ0TmV4dCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0TmV4dCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgTEVWRUxTLFxuICBhbmFseXplUGxheWVyRmVuY2UsXG4gIGVkZ2VLZXksXG4gIGdldEJsdWVwcmludEVkZ2VTZXQsXG4gIGdldExldmVsU2lkZXMsXG4gIGdldFNpZGVFZGdlS2V5cyxcbiAgZ2V0VGFyZ2V0UGVyaW1ldGVyLFxuICBpc1BvaW50SW5Qb2x5Z29uLFxuICBwYXJzZUVkZ2VLZXksXG59IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSwgdHlwZSBTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgRmVuY2VBbmFseXNpcywgR3JpZFBvaW50LCBMZXZlbERlZiwgU2NyZWVuTW9kZSwgVG9vbE1vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuLi91aSc7XG5pbXBvcnQgdHlwZSB7IEFuaW1LZXkgfSBmcm9tICcuL0Jvb3RTY2VuZSc7XG5cbmludGVyZmFjZSBTaGVlcEFjdG9yIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBncmlkWDogbnVtYmVyO1xuICBncmlkWTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgcGF1c2VUaW1lcjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBpc1dhbmRlcmluZ1RvR2FwOiBib29sZWFuO1xuICBjZWxlYnJhdGluZzogYm9vbGVhbjtcbiAgZmFjaW5nUmlnaHQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTaWRlQmFkZ2VPYmoge1xuICBzaWRlSW5kZXg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGlzTWlzc2luZzogYm9vbGVhbjtcbiAgcmV2ZWFsZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBSb3BlTWVhc3VyZW1lbnQge1xuICBmcm9tOiBHcmlkUG9pbnQ7XG4gIHRvOiBHcmlkUG9pbnQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHVpITogR2FtZVVJO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgc29sdmVkTGV2ZWxzOiBbXSwgaGlnaGVzdFVubG9ja2VkOiA1LCBtdXRlZDogZmFsc2UgfTtcblxuICAvLyBDb3JlIGdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgdG9vbE1vZGU6IFRvb2xNb2RlID0gJ2ZlbmNlJztcbiAgcHJpdmF0ZSBibHVlcHJpbnRWaXNpYmxlID0gdHJ1ZTtcbiAgcHJpdmF0ZSBsZXZlbFNvbHZlZCA9IGZhbHNlO1xuICBwcml2YXRlIHBsYWNlZEVkZ2VzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgdW5kb1N0YWNrOiBBcnJheTx7IGtleTogc3RyaW5nOyBhZGRlZDogYm9vbGVhbiB9PiA9IFtdO1xuICBwcml2YXRlIGhpZ2hsaWdodGVkU2lkZXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBoaWdobGlnaHRUaW1lciA9IDA7XG4gIHByaXZhdGUgZ2FwQWxlcnRUaW1lciA9IDA7XG4gIHByaXZhdGUgbGFzdE9wZW5FbmRwb2ludHM6IEdyaWRQb2ludFtdID0gW107XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSBib2FyZFggPSAwO1xuICBwcml2YXRlIGJvYXJkWSA9IDA7XG4gIHByaXZhdGUgY2VsbFNpemUgPSA1NjtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgbWVhZG93QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB0aXRsZUhpbGxzITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhc3R1cmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmx1ZXByaW50R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZlbmNlUmFpbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob3ZlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb3BlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGJvdWxkZXJTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHBvc3RTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBzaWRlQmFkZ2VzOiBTaWRlQmFkZ2VPYmpbXSA9IFtdO1xuICBwcml2YXRlIHJvcGVMYWJlbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvcGVMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBDaGFyYWN0ZXJzXG4gIHByaXZhdGUgc2hlZXBBY3RvcnM6IFNoZWVwQWN0b3JbXSA9IFtdO1xuICBwcml2YXRlIGNvbGxpZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgY29sbGllU2hhZG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHByaXZhdGUgY29sbGllQmFya2luZyA9IGZhbHNlO1xuICBwcml2YXRlIHJhbmNoZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHJhbmNoZXJTaGFkb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcblxuICAvLyBQb2ludGVyIGludGVyYWN0aW9uIHN0YXRlXG4gIHByaXZhdGUgaXNEcmFnZ2luZ0ZlbmNlID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ0ZlbmNlQWN0aW9uOiAnYWRkJyB8ICdyZW1vdmUnIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJFZGdlS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nUm9wZSA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZVJvcGU6IFJvcGVNZWFzdXJlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RSb3BlRGlzdCA9IDA7XG5cbiAgLy8gRmxvYXRpbmcgcGFydGljbGVzIGZvciBjZWxlYnJhdGlvblxuICBwcml2YXRlIHBhcnRpY2xlczogQXJyYXk8e1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIGNvbG9yOiBudW1iZXI7XG4gICAgc2l6ZTogbnVtYmVyO1xuICAgIGxpZmU6IG51bWJlcjtcbiAgICBtYXhMaWZlOiBudW1iZXI7XG4gIH0+ID0gW107XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGtleWRvd25IYW5kbGVyPzogKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgICB0aGlzLmxldmVsU29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5wbGFjZWRFZGdlcy5jbGVhcigpO1xuICAgIHRoaXMudW5kb1N0YWNrID0gW107XG4gICAgdGhpcy5oaWdobGlnaHRlZFNpZGVzLmNsZWFyKCk7XG4gICAgdGhpcy5oaWdobGlnaHRUaW1lciA9IDA7XG4gICAgdGhpcy5nYXBBbGVydFRpbWVyID0gMDtcbiAgICB0aGlzLmxhc3RPcGVuRW5kcG9pbnRzID0gW107XG4gICAgdGhpcy5pc0RyYWdnaW5nRmVuY2UgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdGZW5jZUFjdGlvbiA9IG51bGw7XG4gICAgdGhpcy5ob3ZlckVkZ2VLZXkgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZ1JvcGUgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZVJvcGUgPSBudWxsO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5ib3VsZGVyU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMucG9zdFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnNpZGVCYWRnZXMgPSBbXTtcbiAgICB0aGlzLnNoZWVwQWN0b3JzID0gW107XG4gICAgdGhpcy5jb2xsaWVCYXJraW5nID0gZmFsc2U7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgYXVkaW8uYXR0YWNoKHRoaXMsIHRoaXMuc2F2ZURhdGEubXV0ZWQpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBsb2FkU2F2ZURhdGEoKS50aGVuKChkYXRhKSA9PiB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gZGF0YTtcbiAgICAgIHRoaXMuc2NvcmUgPSBkYXRhLnNvbHZlZExldmVscy5sZW5ndGggKiAxMDA7XG4gICAgICBhdWRpby5zZXRNdXRlZChkYXRhLm11dGVkKTtcbiAgICAgIHRoaXMudWk/LnNldE11dGVkKGRhdGEubXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCB0aWxlZCBtZWFkb3cgZ3Jhc3MgKG1pcG1hcC1zYWZlIHZpYSBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQpXG4gICAgdGhpcy5tZWFkb3dCZyA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgJ21lYWRvd190aWxlJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC4zMiwgMC4zMilcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIFRpdGxlIHNjcmVlbiBzdW5ueSByb2xsaW5nIGhpbGxzIHBhbm9yYW1hXG4gICAgdGhpcy50aXRsZUhpbGxzID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLnNjYWxlLndpZHRoIC8gMiwgdGhpcy5zY2FsZS5oZWlnaHQgLyAyLCAncGFzdHVyZV9oaWxscycpXG4gICAgICAuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBHYW1lcGxheSBsYXllcmVkIGdyYXBoaWNzXG4gICAgdGhpcy5wYXN0dXJlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmJsdWVwcmludEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5mZW5jZVJhaWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmhvdmVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5yb3BlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNCk7XG4gICAgdGhpcy52ZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcblxuICAgIC8vIE1lYXN1cmluZyByb3BlIGZsb2F0aW5nIGRpc3RhbmNlIHBpbGxcbiAgICB0aGlzLnJvcGVMYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy5yb3BlTGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM0YTI4MGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBSYW5jaGVyICYgQm9yZGVyIENvbGxpZSBjb21wYW5pb25zXG4gICAgdGhpcy5yYW5jaGVyU2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAwLCA0NCwgMTQsIDB4MWQzYjE0LCAwLjI4KS5zZXREZXB0aCgxNyk7XG4gICAgdGhpcy5yYW5jaGVyU3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdyYW5jaGVyX2lkbGVfX2YwMDAnKS5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy5wbGF5QW5pbVdpdGhPcmlnaW4odGhpcy5yYW5jaGVyU3ByaXRlLCAncmFuY2hlcl9pZGxlJyk7XG5cbiAgICB0aGlzLmNvbGxpZVNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgMCwgNDgsIDE1LCAweDFkM2IxNCwgMC4yOCkuc2V0RGVwdGgoMTcpO1xuICAgIHRoaXMuY29sbGllU3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdjb2xsaWVfaWRsZV9fZjAwMCcpLnNldERlcHRoKDE5KTtcbiAgICB0aGlzLnBsYXlBbmltV2l0aE9yaWdpbih0aGlzLmNvbGxpZVNwcml0ZSwgJ2NvbGxpZV9pZGxlJyk7XG4gICAgdGhpcy5jb2xsaWVTcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuY29sbGllU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnRyaWdnZXJIaW50KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDb25uZWN0IEhUTUwvQ1NTIFVJXG4gICAgdGhpcy51aSA9IG5ldyBHYW1lVUkoKTtcbiAgICB0aGlzLnVpLm9uKCdzdGFydCcsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMudWkub24oJ3NldFRvb2wnLCAobW9kZSkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLnNldFRvb2xNb2RlKG1vZGUpO1xuICAgIH0pO1xuICAgIHRoaXMudWkub24oJ3RvZ2dsZUJsdWVwcmludCcsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNDUpO1xuICAgICAgdGhpcy5ibHVlcHJpbnRWaXNpYmxlID0gIXRoaXMuYmx1ZXByaW50VmlzaWJsZTtcbiAgICAgIHRoaXMudWkuc2V0Qmx1ZXByaW50VmlzaWJsZSh0aGlzLmJsdWVwcmludFZpc2libGUpO1xuICAgICAgdGhpcy5yZWRyYXdCbHVlcHJpbnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpLm9uKCdoaW50JywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHJpZ2dlckhpbnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpLm9uKCd1bmRvJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudW5kb0xhc3RGZW5jZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWkub24oJ2NsZWFyJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuY2xlYXJBbGxGZW5jZXMoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpLm9uKCdjaGVjaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNoZWNrRmVuY2VOb3coKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpLm9uKCduZXh0TGV2ZWwnLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICAgICAgY29uc3QgbmV4dCA9ICh0aGlzLmxldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgICB0aGlzLmxvYWRMZXZlbChuZXh0KTtcbiAgICB9KTtcbiAgICB0aGlzLnVpLm9uKCdyZXBsYXlMZXZlbCcsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgIH0pO1xuICAgIHRoaXMudWkub24oJ3NlbGVjdExldmVsJywgKGlkeCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMubG9hZExldmVsKGlkeCk7XG4gICAgfSk7XG4gICAgdGhpcy51aS5vbigndG9nZ2xlTXV0ZScsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9ICFhdWRpby5pc011dGVkKCk7XG4gICAgICBhdWRpby5zZXRNdXRlZChtdXRlZCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICB0aGlzLnVpLnNldE11dGVkKG11dGVkKTtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICB9KTtcblxuICAgIC8vIElucHV0IGhhbmRsZXJzIG9uIGNhbnZhc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB0aGlzLm9uUG9pbnRlckRvd24ocCkpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB0aGlzLm9uUG9pbnRlck1vdmUocCkpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHRoaXMub25Qb2ludGVyVXAoKSk7XG5cbiAgICB0aGlzLmtleWRvd25IYW5kbGVyID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLm9uS2V5RG93bihldik7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleWRvd25IYW5kbGVyKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0IGxpc3RlbmVyXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5yZWxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMua2V5ZG93bkhhbmRsZXIpIHtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleWRvd25IYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIExvYWQgaW5pdGlhbCBsZXZlbCBpbiBiYWNrZ3JvdW5kIGZvciBsaXZlIHRpdGxlIG1lYWRvdyArIHJlYWR5IENUQVxuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICB0aGlzLmVudGVyVGl0bGVNb2RlKCk7XG4gICAgdGhpcy51aS5zZXRSZWFkeSgpO1xuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFuaW1PcmlnaW4oa2V5OiBBbmltS2V5KTogW251bWJlciwgbnVtYmVyXSB7XG4gICAgY29uc3QgZGF0YSA9IHRoaXMuY2FjaGUuanNvbi5nZXQoYCR7a2V5fV9fYW5pbXNgKSBhcyB7IG9yaWdpbj86IFtudW1iZXIsIG51bWJlcl0gfSB8IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gZGF0YT8ub3JpZ2luID8/IFswLjUsIDAuOTZdO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5QW5pbVdpdGhPcmlnaW4oc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlLCBrZXk6IEFuaW1LZXkpOiB2b2lkIHtcbiAgICBjb25zdCBbb3gsIG95XSA9IHRoaXMuZ2V0QW5pbU9yaWdpbihrZXkpO1xuICAgIHNwcml0ZS5zZXRPcmlnaW4ob3gsIG95KTtcbiAgICBzcHJpdGUuc2V0U2NhbGUoMSk7XG4gICAgaWYgKHNwcml0ZS5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSBrZXkgfHwgIXNwcml0ZS5hbmltcy5pc1BsYXlpbmcpIHtcbiAgICAgIHNwcml0ZS5wbGF5KGtleSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnRlclRpdGxlTW9kZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVIaWxscy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucGFzdHVyZUdmeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJsdWVwcmludEdmeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmZlbmNlUmFpbEdmeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmhvdmVyR2Z4LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucm9wZUdmeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJvcGVMYWJlbEJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucm9wZUxhYmVsVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib3VsZGVyU3ByaXRlcykgYi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb3N0U3ByaXRlcy52YWx1ZXMoKSkgcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBmb3IgKGNvbnN0IHNiIG9mIHRoaXMuc2lkZUJhZGdlcykgc2IuY29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy51aS5zaG93VGl0bGUoKTtcbiAgICB0aGlzLnJlbGF5b3V0KCk7XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5KCdjb2xsaWVfYmFyaycsIDAuNTUpO1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlSGlsbHMuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wYXN0dXJlR2Z4LnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5ibHVlcHJpbnRHZnguc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmZlbmNlUmFpbEdmeC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuaG92ZXJHZnguc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnJvcGVHZnguc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib3VsZGVyU3ByaXRlcykgYi5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBvc3RTcHJpdGVzLnZhbHVlcygpKSBwLnNldFZpc2libGUodHJ1ZSk7XG4gICAgZm9yIChjb25zdCBzYiBvZiB0aGlzLnNpZGVCYWRnZXMpIHNiLmNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICAgIHRoaXMudHJpZ2dlckNvbGxpZUJhcmsoKTtcbiAgfVxuXG4gIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBzaG93VWkgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gUGhhc2VyLk1hdGguQ2xhbXAoaW5kZXgsIDAsIExFVkVMUy5sZW5ndGggLSAxKTtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG5cbiAgICB0aGlzLmxldmVsU29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5wbGFjZWRFZGdlcy5jbGVhcigpO1xuICAgIHRoaXMudW5kb1N0YWNrID0gW107XG4gICAgdGhpcy5oaWdobGlnaHRlZFNpZGVzLmNsZWFyKCk7XG4gICAgdGhpcy5oaWdobGlnaHRUaW1lciA9IDA7XG4gICAgdGhpcy5nYXBBbGVydFRpbWVyID0gMDtcbiAgICB0aGlzLmxhc3RPcGVuRW5kcG9pbnRzID0gW107XG4gICAgdGhpcy5hY3RpdmVSb3BlID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmdGZW5jZSA9IGZhbHNlO1xuICAgIHRoaXMuaXNEcmFnZ2luZ1JvcGUgPSBmYWxzZTtcbiAgICB0aGlzLmhvdmVyRWRnZUtleSA9IG51bGw7XG4gICAgdGhpcy5zZXRUb29sTW9kZSgnZmVuY2UnKTtcblxuICAgIC8vIENsZWFyIG9sZCBzcHJpdGVzICYgYmFkZ2VzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm91bGRlclNwcml0ZXMpIGIuZGVzdHJveSgpO1xuICAgIHRoaXMuYm91bGRlclNwcml0ZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb3N0U3ByaXRlcy52YWx1ZXMoKSkgcC5kZXN0cm95KCk7XG4gICAgdGhpcy5wb3N0U3ByaXRlcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3Qgc2Igb2YgdGhpcy5zaWRlQmFkZ2VzKSBzYi5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIHRoaXMuc2lkZUJhZGdlcyA9IFtdO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNoZWVwQWN0b3JzKSB7XG4gICAgICBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBzLnNoYWRvdy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc2hlZXBBY3RvcnMgPSBbXTtcblxuICAgIC8vIFNwYXduIGJvdWxkZXJzXG4gICAgZm9yIChjb25zdCBiIG9mIGxldmVsLmJvdWxkZXJzKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYm91bGRlcnMnLCBiLnZhcmlhbnQpLnNldERlcHRoKDEwKTtcbiAgICAgIGltZy5zZXREYXRhKCdncmlkQ29sJywgYi5jb2wpO1xuICAgICAgaW1nLnNldERhdGEoJ2dyaWRSb3cnLCBiLnJvdyk7XG4gICAgICBpbWcuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyk7XG4gICAgICB0aGlzLmJvdWxkZXJTcHJpdGVzLnB1c2goaW1nKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBzaGVlcCBpbnNpZGUgcGFzdHVyZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGV2ZWwuc2hlZXAubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwID0gbGV2ZWwuc2hlZXBbaV07XG4gICAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKDAsIDAsIDM4LCAxMiwgMHgxZTNmMTUsIDAuMjUpLnNldERlcHRoKDEzKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnc2hlZXBfaWRsZV9fZjAwMCcpLnNldERlcHRoKDE0KTtcbiAgICAgIHRoaXMucGxheUFuaW1XaXRoT3JpZ2luKHNwcml0ZSwgJ3NoZWVwX2lkbGUnKTtcbiAgICAgIGNvbnN0IGZhY2luZ1JpZ2h0ID0gaSAlIDIgPT09IDA7XG4gICAgICBzcHJpdGUuc2V0RmxpcFgoIWZhY2luZ1JpZ2h0KTtcbiAgICAgIHRoaXMuc2hlZXBBY3RvcnMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgc2hhZG93LFxuICAgICAgICBncmlkWDogc3AueCxcbiAgICAgICAgZ3JpZFk6IHNwLnksXG4gICAgICAgIHRhcmdldFg6IHNwLngsXG4gICAgICAgIHRhcmdldFk6IHNwLnksXG4gICAgICAgIHBhdXNlVGltZXI6IDAuOCArIGkgKiAwLjcsXG4gICAgICAgIHNwZWVkOiAwLjU1ICsgKGkgJSAzKSAqIDAuMTIsXG4gICAgICAgIGlzV2FuZGVyaW5nVG9HYXA6IGZhbHNlLFxuICAgICAgICBjZWxlYnJhdGluZzogZmFsc2UsXG4gICAgICAgIGZhY2luZ1JpZ2h0LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIHNpZGUgbGVuZ3RoIGJhZGdlcyAoY2xpY2thYmxlIG9uIFwiP1wiIHNpZGVzIGZvciBkZWR1Y3Rpb24gaGludClcbiAgICBjb25zdCBzaWRlcyA9IGdldExldmVsU2lkZXMobGV2ZWwpO1xuICAgIHNpZGVzLmZvckVhY2goKHNpZGUsIHNJZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBpc01pc3NpbmcgPSBCb29sZWFuKHNpZGUubWlzc2luZyk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGlzTWlzc2luZyA/ICc/JyA6IGAke3NpZGUubGVuZ3RofSBtYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc01pc3NpbmcgPyAnMjBweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6IGlzTWlzc2luZyA/ICcjN2EyYzA0JyA6ICcjNGEyODBhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbF0pO1xuICAgICAgY29uc3QgYmFkZ2U6IFNpZGVCYWRnZU9iaiA9IHtcbiAgICAgICAgc2lkZUluZGV4OiBzSWR4LFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgaXNNaXNzaW5nLFxuICAgICAgICByZXZlYWxlZDogIWlzTWlzc2luZyxcbiAgICAgIH07XG4gICAgICB0aGlzLmRyYXdTaWRlQmFkZ2VCZyhiYWRnZSk7XG5cbiAgICAgIGlmIChpc01pc3NpbmcpIHtcbiAgICAgICAgY29uc3QgaGl0Wm9uZSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTI0LCAtMTgsIDQ4LCAzNik7XG4gICAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShoaXRab25lLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5sZXZlbFNvbHZlZCkge1xuICAgICAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlckhpbnRGb3JTaWRlKHNJZHgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnRhaW5lci5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMuc2lkZUJhZGdlcy5wdXNoKGJhZGdlKTtcbiAgICB9KTtcblxuICAgIGlmIChzaG93VWkpIHtcbiAgICAgIHRoaXMudWkuc2V0TGV2ZWxJbmZvKHRoaXMubGV2ZWxJbmRleCwgbGV2ZWwsIHRoaXMuc2F2ZURhdGEuc29sdmVkTGV2ZWxzKTtcbiAgICAgIHRoaXMudWkuaGlkZVZpY3RvcnkoKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbGF5b3V0KCk7XG4gICAgdGhpcy5yZWZyZXNoRmVuY2VTdGF0ZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRMZXZlbCgpOiBMZXZlbERlZiB7XG4gICAgcmV0dXJuIExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2lkZUJhZGdlQmcoYmFkZ2U6IFNpZGVCYWRnZU9iaiwgaGlnaGxpZ2h0ZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGJhZGdlLmJnLmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IGJhZGdlLmlzTWlzc2luZyAmJiAhYmFkZ2UucmV2ZWFsZWQgPyAzNiA6IDQ4O1xuICAgIGNvbnN0IGggPSAyODtcbiAgICBsZXQgZmlsbCA9IDB4ZmZmN2UyO1xuICAgIGxldCBzdHJva2UgPSAweDdkNGEyMTtcbiAgICBpZiAoYmFkZ2UuaXNNaXNzaW5nICYmICFiYWRnZS5yZXZlYWxlZCkge1xuICAgICAgZmlsbCA9IDB4ZmZkNTRmO1xuICAgICAgc3Ryb2tlID0gMHhiODUyMDA7XG4gICAgfSBlbHNlIGlmIChiYWRnZS5pc01pc3NpbmcgJiYgYmFkZ2UucmV2ZWFsZWQpIHtcbiAgICAgIGZpbGwgPSAweDY3YzE0ODtcbiAgICAgIHN0cm9rZSA9IDB4MmE2MTE4O1xuICAgICAgYmFkZ2UubGFiZWwuc2V0Q29sb3IoJyNmZmZmZmYnKTtcbiAgICB9IGVsc2UgaWYgKGhpZ2hsaWdodGVkKSB7XG4gICAgICBmaWxsID0gMHhmZmYwYTM7XG4gICAgICBzdHJva2UgPSAweGQ5NzcwNjtcbiAgICB9XG4gICAgYmFkZ2UuYmcuZmlsbFN0eWxlKDB4MmMxYjBjLCAwLjIyKTtcbiAgICBiYWRnZS5iZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyAyLCB3LCBoLCAxMCk7XG4gICAgYmFkZ2UuYmcuZmlsbFN0eWxlKGZpbGwsIDAuOTYpO1xuICAgIGJhZGdlLmJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIGJhZGdlLmJnLmxpbmVTdHlsZSgyLjUsIHN0cm9rZSwgMSk7XG4gICAgYmFkZ2UuYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5tZWFkb3dCZy5zZXRTaXplKHcsIGgpO1xuXG4gICAgLy8gQ292ZXItc2NhbGUgdGl0bGUgaGlsbHMgcGFub3JhbWFcbiAgICBjb25zdCBpbWdXID0gdGhpcy50aXRsZUhpbGxzLndpZHRoIHx8IDIwNDg7XG4gICAgY29uc3QgaW1nSCA9IHRoaXMudGl0bGVIaWxscy5oZWlnaHQgfHwgMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgodyAvIGltZ1csIGggLyBpbWdIKTtcbiAgICB0aGlzLnRpdGxlSGlsbHMuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEFycmFuZ2UgcmFuY2hlciwgY29sbGllLCBhbmQgc2hlZXAgaW4gYSBjaGFybWluZyBzdW5ueSBzY2VuZSBvbiB0aGUgdGl0bGUgbWVhZG93XG4gICAgICBjb25zdCBncm91bmRZID0gaCAqIDAuNjc7XG4gICAgICB0aGlzLnJhbmNoZXJTcHJpdGUuc2V0UG9zaXRpb24odyAqIDAuMzIsIGdyb3VuZFkpLnNldEZsaXBYKGZhbHNlKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5yYW5jaGVyU2hhZG93LnNldFBvc2l0aW9uKHcgKiAwLjMyLCBncm91bmRZIC0gMikuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgdGhpcy5jb2xsaWVTcHJpdGUuc2V0UG9zaXRpb24odyAqIDAuNDMsIGdyb3VuZFkgKyA2KS5zZXRGbGlwWChmYWxzZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuY29sbGllU2hhZG93LnNldFBvc2l0aW9uKHcgKiAwLjQzLCBncm91bmRZICsgNCkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgdGhpcy5zaGVlcEFjdG9ycy5mb3JFYWNoKChzLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3Qgc3ggPSB3ICogKDAuNTggKyBpZHggKiAwLjA5KTtcbiAgICAgICAgY29uc3Qgc3kgPSBncm91bmRZICsgKGlkeCAlIDIgPT09IDAgPyAtNCA6IDEwKTtcbiAgICAgICAgcy5zcHJpdGUuc2V0UG9zaXRpb24oc3gsIHN5KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBzLnNoYWRvdy5zZXRQb3NpdGlvbihzeCwgc3kgLSAyKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gR2FtZXBsYXkgcmVzcG9uc2l2ZSBib2FyZCBzaXppbmcgKHJlc3BlY3QgdG9wIEhVRCAmIGJvdHRvbSB0b29sYmFyIHNhZmUgem9uZXMpXG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGNvbXBhY3QgPyA2MiA6IDk0O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBjb21wYWN0ID8gODYgOiAxMTg7XG4gICAgY29uc3Qgc2lkZVNhZmUgPSB3ID4gNzYwID8gODQgOiAyNDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIwMCwgdyAtIHNpZGVTYWZlICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgdGhpcy5jZWxsU2l6ZSA9IE1hdGguZmxvb3IoTWF0aC5taW4oYXZhaWxXIC8gbGV2ZWwuZ3JpZENvbHMsIGF2YWlsSCAvIGxldmVsLmdyaWRSb3dzLCA3NCkpO1xuICAgIGNvbnN0IGJvYXJkVyA9IHRoaXMuY2VsbFNpemUgKiBsZXZlbC5ncmlkQ29scztcbiAgICBjb25zdCBib2FyZEggPSB0aGlzLmNlbGxTaXplICogbGV2ZWwuZ3JpZFJvd3M7XG5cbiAgICB0aGlzLmJvYXJkWCA9IE1hdGgucm91bmQoKHcgLSBib2FyZFcpIC8gMik7XG4gICAgdGhpcy5ib2FyZFkgPSBNYXRoLnJvdW5kKHRvcFNhZmUgKyAoYXZhaWxIIC0gYm9hcmRIKSAvIDIpO1xuXG4gICAgLy8gUG9zaXRpb24gYm91bGRlcnNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib3VsZGVyU3ByaXRlcykge1xuICAgICAgY29uc3QgY29sID0gYi5nZXREYXRhKCdncmlkQ29sJykgYXMgbnVtYmVyO1xuICAgICAgY29uc3Qgcm93ID0gYi5nZXREYXRhKCdncmlkUm93JykgYXMgbnVtYmVyO1xuICAgICAgY29uc3QgY3ggPSB0aGlzLmJvYXJkWCArIChjb2wgKyAwLjUpICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy5ib2FyZFkgKyAocm93ICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjb25zdCBzY2FsZSA9ICh0aGlzLmNlbGxTaXplICogMC45NCkgLyAyNTY7XG4gICAgICBiLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUoc2NhbGUpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIHJhbmNoZXIgJiBib3JkZXIgY29sbGllIHJpZ2h0IGFsb25nc2lkZSB0aGUgcGFzdHVyZVxuICAgIGNvbnN0IGNvbXBYID1cbiAgICAgIHRoaXMuYm9hcmRYID4gODggPyB0aGlzLmJvYXJkWCAqIDAuNTIgOiBNYXRoLm1heCg0NiwgdGhpcy5ib2FyZFggKyB0aGlzLmNlbGxTaXplICogMC41KTtcbiAgICBjb25zdCBjb21wQmFzZVkgPSB0aGlzLmJvYXJkWSArIGJvYXJkSCAqIDAuNzI7XG4gICAgdGhpcy5yYW5jaGVyU3ByaXRlLnNldFBvc2l0aW9uKGNvbXBYLCBjb21wQmFzZVkgLSAyNikuc2V0RmxpcFgoZmFsc2UpLnNldFZpc2libGUodyA+PSA2MjApO1xuICAgIHRoaXMucmFuY2hlclNoYWRvdy5zZXRQb3NpdGlvbihjb21wWCwgY29tcEJhc2VZIC0gMjgpLnNldFZpc2libGUodyA+PSA2MjApO1xuXG4gICAgY29uc3QgY29sbGllWCA9XG4gICAgICB0aGlzLmJvYXJkWCA+IDg4ID8gdGhpcy5ib2FyZFggKiAwLjU2IDogTWF0aC5taW4odyAtIDQ0LCB0aGlzLmJvYXJkWCArIGJvYXJkVyArIDM0KTtcbiAgICBjb25zdCBjb2xsaWVZID0gdGhpcy5ib2FyZFkgKyBib2FyZEggKiAwLjcyICsgKHcgPj0gNjIwID8gMzQgOiAwKTtcbiAgICB0aGlzLmNvbGxpZVNwcml0ZS5zZXRQb3NpdGlvbihjb2xsaWVYLCBjb2xsaWVZKS5zZXRGbGlwWChjb2xsaWVYID4gdyAvIDIpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5jb2xsaWVTaGFkb3cuc2V0UG9zaXRpb24oY29sbGllWCwgY29sbGllWSAtIDIpLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAvLyBVcGRhdGUgc2hlZXAgc2NyZWVuIHBvc2l0aW9uc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNoZWVwQWN0b3JzKSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuYm9hcmRYICsgcy5ncmlkWCAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuYm9hcmRZICsgcy5ncmlkWSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBzLnNwcml0ZS5zZXRQb3NpdGlvbihzeCwgc3kpO1xuICAgICAgcy5zaGFkb3cuc2V0UG9zaXRpb24oc3gsIHN5IC0gMik7XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdQYXN0dXJlQmFzZSgpO1xuICAgIHRoaXMucmVkcmF3Qmx1ZXByaW50KCk7XG4gICAgdGhpcy5yZWRyYXdGZW5jZXMoKTtcbiAgICB0aGlzLnJlZHJhd1JvcGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ3JpZFRvU2NyZWVuKGd4OiBudW1iZXIsIGd5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmJvYXJkWCArIGd4ICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgIHk6IHRoaXMuYm9hcmRZICsgZ3kgKiB0aGlzLmNlbGxTaXplLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1Bhc3R1cmVCYXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGFzdHVyZUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBib2FyZFcgPSBsZXZlbC5ncmlkQ29scyAqIHRoaXMuY2VsbFNpemU7XG4gICAgY29uc3QgYm9hcmRIID0gbGV2ZWwuZ3JpZFJvd3MgKiB0aGlzLmNlbGxTaXplO1xuXG4gICAgLy8gU29mdCB3b29kZW4gYm9hcmQgZnJhbWUgYmFja2Ryb3BcbiAgICB0aGlzLnBhc3R1cmVHZnguZmlsbFN0eWxlKDB4Mjg0ZTFkLCAwLjIyKTtcbiAgICB0aGlzLnBhc3R1cmVHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5ib2FyZFggLSAxMCxcbiAgICAgIHRoaXMuYm9hcmRZIC0gMTAsXG4gICAgICBib2FyZFcgKyAyMCxcbiAgICAgIGJvYXJkSCArIDIwLFxuICAgICAgMThcbiAgICApO1xuXG4gICAgLy8gU3VubGl0IGNsb3ZlciBwYXN0dXJlIGludGVyaW9yIGZpbGxcbiAgICBjb25zdCBwdHMgPSBsZXZlbC52ZXJ0aWNlcy5tYXAoKHYpID0+IHRoaXMuZ3JpZFRvU2NyZWVuKHYueCwgdi55KSk7XG4gICAgdGhpcy5wYXN0dXJlR2Z4LmZpbGxTdHlsZSgweGI3ZTg2ZiwgMC4zNik7XG4gICAgdGhpcy5wYXN0dXJlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucGFzdHVyZUdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5wYXN0dXJlR2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICB0aGlzLnBhc3R1cmVHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5wYXN0dXJlR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBTdWJ0bGUgZ3JpZCBsaW5lcyBhY3Jvc3MgdGhlIGVudGlyZSBtZWFkb3cgZ3JpZFxuICAgIHRoaXMucGFzdHVyZUdmeC5saW5lU3R5bGUoMSwgMHgyYzU2MjAsIDAuMjQpO1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDw9IGxldmVsLmdyaWRDb2xzOyBjKyspIHtcbiAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkWCArIGMgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgdGhpcy5wYXN0dXJlR2Z4LmxpbmVCZXR3ZWVuKHgsIHRoaXMuYm9hcmRZLCB4LCB0aGlzLmJvYXJkWSArIGJvYXJkSCk7XG4gICAgfVxuICAgIGZvciAobGV0IHIgPSAwOyByIDw9IGxldmVsLmdyaWRSb3dzOyByKyspIHtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmJvYXJkWSArIHIgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgdGhpcy5wYXN0dXJlR2Z4LmxpbmVCZXR3ZWVuKHRoaXMuYm9hcmRYLCB5LCB0aGlzLmJvYXJkWCArIGJvYXJkVywgeSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGdyaWQgaW50ZXJzZWN0aW9uIGRvdHNcbiAgICB0aGlzLnBhc3R1cmVHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjQyKTtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8PSBsZXZlbC5ncmlkQ29sczsgYysrKSB7XG4gICAgICBmb3IgKGxldCByID0gMDsgciA8PSBsZXZlbC5ncmlkUm93czsgcisrKSB7XG4gICAgICAgIHRoaXMucGFzdHVyZUdmeC5maWxsQ2lyY2xlKHRoaXMuYm9hcmRYICsgYyAqIHRoaXMuY2VsbFNpemUsIHRoaXMuYm9hcmRZICsgciAqIHRoaXMuY2VsbFNpemUsIDIuMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCbHVlcHJpbnQoKTogdm9pZCB7XG4gICAgdGhpcy5ibHVlcHJpbnRHZnguY2xlYXIoKTtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgY29uc3Qgc2lkZXMgPSBnZXRMZXZlbFNpZGVzKGxldmVsKTtcblxuICAgIHNpZGVzLmZvckVhY2goKHNpZGUsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHNpZGUuZnJvbS54LCBzaWRlLmZyb20ueSk7XG4gICAgICBjb25zdCBiID0gdGhpcy5ncmlkVG9TY3JlZW4oc2lkZS50by54LCBzaWRlLnRvLnkpO1xuICAgICAgY29uc3QgaXNIaWdobGlnaHRlZCA9IHRoaXMuaGlnaGxpZ2h0ZWRTaWRlcy5oYXMoaWR4KTtcbiAgICAgIGNvbnN0IGlzTWlzc2luZyA9IEJvb2xlYW4oc2lkZS5taXNzaW5nKSAmJiAhdGhpcy5sZXZlbFNvbHZlZDtcblxuICAgICAgaWYgKHRoaXMuYmx1ZXByaW50VmlzaWJsZSB8fCBpc0hpZ2hsaWdodGVkKSB7XG4gICAgICAgIC8vIFNvZnQgb3V0ZXIgYmx1ZXByaW50IGdsb3dcbiAgICAgICAgY29uc3QgZ2xvd0NvbG9yID0gaXNIaWdobGlnaHRlZCA/IDB4ZmZkNTRmIDogaXNNaXNzaW5nID8gMHhmZmE3MjYgOiAweDViZTNmZjtcbiAgICAgICAgY29uc3QgZ2xvd0FscGhhID0gaXNIaWdobGlnaHRlZCA/IDAuNTUgOiBpc01pc3NpbmcgPyAwLjM0IDogMC4zO1xuICAgICAgICB0aGlzLmJsdWVwcmludEdmeC5saW5lU3R5bGUoMTAsIGdsb3dDb2xvciwgZ2xvd0FscGhhKTtcbiAgICAgICAgdGhpcy5ibHVlcHJpbnRHZngubGluZUJldHdlZW4oYS54LCBhLnksIGIueCwgYi55KTtcblxuICAgICAgICAvLyBEYXNoZWQgYmx1ZXByaW50IGxpbmVcbiAgICAgICAgY29uc3QgZGFzaENvbG9yID0gaXNIaWdobGlnaHRlZCA/IDB4ZmZmNTlkIDogaXNNaXNzaW5nID8gMHhmZmUwODIgOiAweGUwZmJmZjtcbiAgICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZSh0aGlzLmJsdWVwcmludEdmeCwgYS54LCBhLnksIGIueCwgYi55LCAxMCwgNywgMy4yLCBkYXNoQ29sb3IsIDAuOTIpO1xuICAgICAgfVxuXG4gICAgICAvLyBQb3NpdGlvbiBzaWRlIGJhZGdlIHNsaWdodGx5IG91dHNpZGUgdGhlIHBhc3R1cmUgZWRnZVxuICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLnNpZGVCYWRnZXNbaWR4XTtcbiAgICAgIGlmIChiYWRnZSkge1xuICAgICAgICBjb25zdCBtaWRYID0gKGEueCArIGIueCkgLyAyO1xuICAgICAgICBjb25zdCBtaWRZID0gKGEueSArIGIueSkgLyAyO1xuICAgICAgICAvLyBPdXR3YXJkIG5vcm1hbCBmb3IgY2xvY2t3aXNlIHBvbHlnb24gaW4gc2NyZWVuIGNvb3JkaW5hdGVzIChZIGRvd24pOlxuICAgICAgICAvLyBFZGdlIHZlY3RvciAoZHgsIGR5KSAtPiBvdXR3YXJkIGxlZnQgbm9ybWFsIGlzIChkeSwgLWR4KVxuICAgICAgICBjb25zdCBkeCA9IE1hdGguc2lnbihzaWRlLnRvLnggLSBzaWRlLmZyb20ueCk7XG4gICAgICAgIGNvbnN0IGR5ID0gTWF0aC5zaWduKHNpZGUudG8ueSAtIHNpZGUuZnJvbS55KTtcbiAgICAgICAgY29uc3QgbnggPSBkeTtcbiAgICAgICAgY29uc3QgbnkgPSAtZHg7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IE1hdGgubWF4KDIyLCB0aGlzLmNlbGxTaXplICogMC40Mik7XG4gICAgICAgIGJhZGdlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihtaWRYICsgbnggKiBvZmZzZXQsIG1pZFkgKyBueSAqIG9mZnNldCk7XG4gICAgICAgIGJhZGdlLmNvbnRhaW5lci5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKTtcbiAgICAgICAgdGhpcy5kcmF3U2lkZUJhZGdlQmcoYmFkZ2UsIGlzSGlnaGxpZ2h0ZWQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUHVsc2Ugb3BlbiBnYXAgZW5kcG9pbnRzIGlmIHBsYXllciByZWNlbnRseSBjaGVja2VkIHdpdGggYSBnYXBcbiAgICBpZiAodGhpcy5nYXBBbGVydFRpbWVyID4gMCAmJiB0aGlzLmxhc3RPcGVuRW5kcG9pbnRzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEwKSAqIDAuMjI7XG4gICAgICBmb3IgKGNvbnN0IGVwIG9mIHRoaXMubGFzdE9wZW5FbmRwb2ludHMpIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuZ3JpZFRvU2NyZWVuKGVwLngsIGVwLnkpO1xuICAgICAgICB0aGlzLmJsdWVwcmludEdmeC5saW5lU3R5bGUoNCwgMHhmZjRkM2QsIDAuOSk7XG4gICAgICAgIHRoaXMuYmx1ZXByaW50R2Z4LnN0cm9rZUNpcmNsZShwLngsIHAueSwgMTQgKiBwdWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICAgIGRhc2hMZW46IG51bWJlcixcbiAgICBnYXBMZW46IG51bWJlcixcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4MiAtIHgxLCB5MiAtIHkxKTtcbiAgICBpZiAoZGlzdCA8IDEpIHJldHVybjtcbiAgICBjb25zdCB1eCA9ICh4MiAtIHgxKSAvIGRpc3Q7XG4gICAgY29uc3QgdXkgPSAoeTIgLSB5MSkgLyBkaXN0O1xuICAgIGdmeC5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgbGV0IGQgPSAwO1xuICAgIHdoaWxlIChkIDwgZGlzdCkge1xuICAgICAgY29uc3QgZW5kID0gTWF0aC5taW4oZGlzdCwgZCArIGRhc2hMZW4pO1xuICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKHgxICsgdXggKiBkLCB5MSArIHV5ICogZCwgeDEgKyB1eCAqIGVuZCwgeTEgKyB1eSAqIGVuZCk7XG4gICAgICBkICs9IGRhc2hMZW4gKyBnYXBMZW47XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdGZW5jZXMoKTogdm9pZCB7XG4gICAgdGhpcy5mZW5jZVJhaWxHZnguY2xlYXIoKTtcblxuICAgIC8vIFRyYWNrIGFjdGl2ZSB2ZXJ0aWNlcyBmb3Igd29vZGVuIGZlbmNlIHBvc3RzXG4gICAgY29uc3QgYWN0aXZlVmVydGljZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIGZvciAoY29uc3Qga2V5IG9mIHRoaXMucGxhY2VkRWRnZXMpIHtcbiAgICAgIGNvbnN0IFthLCBiXSA9IHBhcnNlRWRnZUtleShrZXkpO1xuICAgICAgYWN0aXZlVmVydGljZXMuYWRkKGAke2EueH0sJHthLnl9YCk7XG4gICAgICBhY3RpdmVWZXJ0aWNlcy5hZGQoYCR7Yi54fSwke2IueX1gKTtcblxuICAgICAgY29uc3QgcGEgPSB0aGlzLmdyaWRUb1NjcmVlbihhLngsIGEueSk7XG4gICAgICBjb25zdCBwYiA9IHRoaXMuZ3JpZFRvU2NyZWVuKGIueCwgYi55KTtcblxuICAgICAgY29uc3QgaXNIb3JpeiA9IGEueSA9PT0gYi55O1xuICAgICAgaWYgKGlzSG9yaXopIHtcbiAgICAgICAgLy8gRHJvcCBzaGFkb3dcbiAgICAgICAgdGhpcy5mZW5jZVJhaWxHZngubGluZVN0eWxlKDEwLCAweDI1MTcwOCwgMC4yNSk7XG4gICAgICAgIHRoaXMuZmVuY2VSYWlsR2Z4LmxpbmVCZXR3ZWVuKHBhLngsIHBhLnkgKyA1LCBwYi54LCBwYi55ICsgNSk7XG4gICAgICAgIC8vIFVwcGVyICYgbG93ZXIgd29vZGVuIHJhaWxzIHdpdGggZGFyayBpbmsgb3V0bGluZVxuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lU3R5bGUoOCwgMHg1YzMzMTQsIDEpO1xuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lQmV0d2VlbihwYS54LCBwYS55IC0gNiwgcGIueCwgcGIueSAtIDYpO1xuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lQmV0d2VlbihwYS54LCBwYS55ICsgMiwgcGIueCwgcGIueSArIDIpO1xuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lU3R5bGUoNC41LCAweGQ4OTY0OCwgMSk7XG4gICAgICAgIHRoaXMuZmVuY2VSYWlsR2Z4LmxpbmVCZXR3ZWVuKHBhLngsIHBhLnkgLSA2LjUsIHBiLngsIHBiLnkgLSA2LjUpO1xuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lQmV0d2VlbihwYS54LCBwYS55ICsgMS41LCBwYi54LCBwYi55ICsgMS41KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFZlcnRpY2FsIHdvb2RlbiBmZW5jZSByYWlsXG4gICAgICAgIHRoaXMuZmVuY2VSYWlsR2Z4LmxpbmVTdHlsZSgxMCwgMHgyNTE3MDgsIDAuMjQpO1xuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lQmV0d2VlbihwYS54ICsgMywgcGEueSArIDMsIHBiLnggKyAzLCBwYi55ICsgMyk7XG4gICAgICAgIHRoaXMuZmVuY2VSYWlsR2Z4LmxpbmVTdHlsZSg5LCAweDVjMzMxNCwgMSk7XG4gICAgICAgIHRoaXMuZmVuY2VSYWlsR2Z4LmxpbmVCZXR3ZWVuKHBhLngsIHBhLnksIHBiLngsIHBiLnkpO1xuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lU3R5bGUoNSwgMHhkODk2NDgsIDEpO1xuICAgICAgICB0aGlzLmZlbmNlUmFpbEdmeC5saW5lQmV0d2VlbihwYS54IC0gMC41LCBwYS55LCBwYi54IC0gMC41LCBwYi55KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZW1vdmUgdW51c2VkIGZlbmNlIHBvc3Qgc3ByaXRlc1xuICAgIGZvciAoY29uc3QgW3ZrLCBzcHJpdGVdIG9mIHRoaXMucG9zdFNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZVZlcnRpY2VzLmhhcyh2aykpIHtcbiAgICAgICAgc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3N0U3ByaXRlcy5kZWxldGUodmspO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSAvIHBvc2l0aW9uIGFjdGl2ZSBmZW5jZSBwb3N0c1xuICAgIGNvbnN0IHBvc3RTY2FsZSA9ICh0aGlzLmNlbGxTaXplICogMC40MikgLyAyNTY7XG4gICAgZm9yIChjb25zdCB2ayBvZiBhY3RpdmVWZXJ0aWNlcykge1xuICAgICAgY29uc3QgW3Z4LCB2eV0gPSB2ay5zcGxpdCgnLCcpLm1hcChOdW1iZXIpO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ncmlkVG9TY3JlZW4odngsIHZ5KTtcbiAgICAgIGxldCBwb3N0ID0gdGhpcy5wb3N0U3ByaXRlcy5nZXQodmspO1xuICAgICAgaWYgKCFwb3N0KSB7XG4gICAgICAgIHBvc3QgPSB0aGlzLmFkZC5pbWFnZShwb3MueCwgcG9zLnksICdmZW5jZV9wb3N0Jykuc2V0T3JpZ2luKDAuNSwgMC43OCkuc2V0RGVwdGgoMTUpO1xuICAgICAgICB0aGlzLnBvc3RTcHJpdGVzLnNldCh2aywgcG9zdCk7XG4gICAgICB9XG4gICAgICBwb3N0LnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIDIpLnNldFNjYWxlKHBvc3RTY2FsZSkuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdIb3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLmhvdmVyR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudG9vbE1vZGUgIT09ICdmZW5jZScgfHwgIXRoaXMuaG92ZXJFZGdlS2V5KSByZXR1cm47XG4gICAgY29uc3QgW2EsIGJdID0gcGFyc2VFZGdlS2V5KHRoaXMuaG92ZXJFZGdlS2V5KTtcbiAgICBjb25zdCBwYSA9IHRoaXMuZ3JpZFRvU2NyZWVuKGEueCwgYS55KTtcbiAgICBjb25zdCBwYiA9IHRoaXMuZ3JpZFRvU2NyZWVuKGIueCwgYi55KTtcbiAgICBjb25zdCBleGlzdHMgPSB0aGlzLnBsYWNlZEVkZ2VzLmhhcyh0aGlzLmhvdmVyRWRnZUtleSk7XG4gICAgdGhpcy5ob3ZlckdmeC5saW5lU3R5bGUoMTAsIGV4aXN0cyA/IDB4ZmY1YTQ3IDogMHhmZmU0NzgsIDAuNjUpO1xuICAgIHRoaXMuaG92ZXJHZngubGluZUJldHdlZW4ocGEueCwgcGEueSwgcGIueCwgcGIueSk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1JvcGUoKTogdm9pZCB7XG4gICAgdGhpcy5yb3BlR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5yb3BlTGFiZWxCZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5hY3RpdmVSb3BlKSB7XG4gICAgICB0aGlzLnJvcGVMYWJlbFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgeyBmcm9tLCB0byB9ID0gdGhpcy5hY3RpdmVSb3BlO1xuICAgIGNvbnN0IHAxID0gdGhpcy5ncmlkVG9TY3JlZW4oZnJvbS54LCBmcm9tLnkpO1xuICAgIGNvbnN0IHAyID0gdGhpcy5ncmlkVG9TY3JlZW4odG8ueCwgdG8ueSk7XG5cbiAgICAvLyBCcmFpZGVkIGdvbGRlbiBtZWFzdXJpbmcgcm9wZVxuICAgIHRoaXMucm9wZUdmeC5saW5lU3R5bGUoOCwgMHg1YzM2MGMsIDAuOSk7XG4gICAgdGhpcy5yb3BlR2Z4LmxpbmVCZXR3ZWVuKHAxLngsIHAxLnksIHAyLngsIHAyLnkpO1xuICAgIHRoaXMucm9wZUdmeC5saW5lU3R5bGUoNC41LCAweGY2Yzk0YywgMSk7XG4gICAgdGhpcy5yb3BlR2Z4LmxpbmVCZXR3ZWVuKHAxLngsIHAxLnksIHAyLngsIHAyLnkpO1xuXG4gICAgLy8gVGljayBtYXJrcyBldmVyeSAxIG0gYWxvbmcgb3J0aG9nb25hbCByb3Blc1xuICAgIGNvbnN0IGR4ID0gTWF0aC5hYnModG8ueCAtIGZyb20ueCk7XG4gICAgY29uc3QgZHkgPSBNYXRoLmFicyh0by55IC0gZnJvbS55KTtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KGR4LCBkeSk7XG4gICAgaWYgKChkeCA9PT0gMCB8fCBkeSA9PT0gMCkgJiYgc3RlcHMgPiAwKSB7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdHggPSBQaGFzZXIuTWF0aC5MaW5lYXIocDEueCwgcDIueCwgaSAvIHN0ZXBzKTtcbiAgICAgICAgY29uc3QgdHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIocDEueSwgcDIueSwgaSAvIHN0ZXBzKTtcbiAgICAgICAgdGhpcy5yb3BlR2Z4LmZpbGxTdHlsZSgweGZmZjlkYiwgMSk7XG4gICAgICAgIHRoaXMucm9wZUdmeC5maWxsQ2lyY2xlKHR4LCB0eSwgMy41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBLbm90IGVuZHBvaW50c1xuICAgIHRoaXMucm9wZUdmeC5maWxsU3R5bGUoMHg4ZDRlMTYsIDEpO1xuICAgIHRoaXMucm9wZUdmeC5maWxsQ2lyY2xlKHAxLngsIHAxLnksIDcpO1xuICAgIHRoaXMucm9wZUdmeC5maWxsQ2lyY2xlKHAyLngsIHAyLnksIDcpO1xuICAgIHRoaXMucm9wZUdmeC5maWxsU3R5bGUoMHhmZmUwN2QsIDEpO1xuICAgIHRoaXMucm9wZUdmeC5maWxsQ2lyY2xlKHAxLngsIHAxLnksIDMuNSk7XG4gICAgdGhpcy5yb3BlR2Z4LmZpbGxDaXJjbGUocDIueCwgcDIueSwgMy41KTtcblxuICAgIC8vIERpc3RhbmNlIGxhYmVsXG4gICAgbGV0IGxhYmVsU3RyID0gJzAgbSc7XG4gICAgaWYgKGR4ID09PSAwICYmIGR5ID09PSAwKSBsYWJlbFN0ciA9ICdEcmFnIHRvIG1lYXN1cmUnO1xuICAgIGVsc2UgaWYgKGR5ID09PSAwKSBsYWJlbFN0ciA9IGAke2R4fSBtYDtcbiAgICBlbHNlIGlmIChkeCA9PT0gMCkgbGFiZWxTdHIgPSBgJHtkeX0gbWA7XG4gICAgZWxzZSBsYWJlbFN0ciA9IGAke2R4fSBtIFx1MjE5NCwgJHtkeX0gbSBcdTIxOTVgO1xuXG4gICAgY29uc3QgbXggPSAocDEueCArIHAyLngpIC8gMjtcbiAgICBjb25zdCBteSA9IChwMS55ICsgcDIueSkgLyAyIC0gMjI7XG4gICAgdGhpcy5yb3BlTGFiZWxUZXh0LnNldFRleHQobGFiZWxTdHIpLnNldFBvc2l0aW9uKG14LCBteSkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoNTQsIHRoaXMucm9wZUxhYmVsVGV4dC53aWR0aCArIDIwKTtcbiAgICBjb25zdCBiaCA9IDMwO1xuICAgIHRoaXMucm9wZUxhYmVsQmcuZmlsbFN0eWxlKDB4ZmZmOGRjLCAwLjk2KTtcbiAgICB0aGlzLnJvcGVMYWJlbEJnLmZpbGxSb3VuZGVkUmVjdChteCAtIGJ3IC8gMiwgbXkgLSBiaCAvIDIsIGJ3LCBiaCwgMTEpO1xuICAgIHRoaXMucm9wZUxhYmVsQmcubGluZVN0eWxlKDIuNSwgMHg4ZDRlMTYsIDEpO1xuICAgIHRoaXMucm9wZUxhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QobXggLSBidyAvIDIsIG15IC0gYmggLyAyLCBidywgYmgsIDExKTtcbiAgICB0aGlzLnJvcGVMYWJlbEJnLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRDbG9zZXN0R3JpZEVkZ2Uod29ybGRYOiBudW1iZXIsIHdvcmxkWTogbnVtYmVyKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGd4ID0gKHdvcmxkWCAtIHRoaXMuYm9hcmRYKSAvIHRoaXMuY2VsbFNpemU7XG4gICAgY29uc3QgZ3kgPSAod29ybGRZIC0gdGhpcy5ib2FyZFkpIC8gdGhpcy5jZWxsU2l6ZTtcblxuICAgIGlmIChneCA8IC0wLjM1IHx8IGd4ID4gbGV2ZWwuZ3JpZENvbHMgKyAwLjM1IHx8IGd5IDwgLTAuMzUgfHwgZ3kgPiBsZXZlbC5ncmlkUm93cyArIDAuMzUpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIGNvbnN0IG5lYXJlc3RDb2wgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGd4KSwgMCwgbGV2ZWwuZ3JpZENvbHMpO1xuICAgIGNvbnN0IG5lYXJlc3RSb3cgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGd5KSwgMCwgbGV2ZWwuZ3JpZFJvd3MpO1xuICAgIGNvbnN0IGZsb29yQ29sID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5mbG9vcihneCksIDAsIGxldmVsLmdyaWRDb2xzIC0gMSk7XG4gICAgY29uc3QgZmxvb3JSb3cgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLmZsb29yKGd5KSwgMCwgbGV2ZWwuZ3JpZFJvd3MgLSAxKTtcblxuICAgIGNvbnN0IGRpc3RUb0hvcml6ID0gTWF0aC5hYnMoZ3kgLSBuZWFyZXN0Um93KTtcbiAgICBjb25zdCBkaXN0VG9WZXJ0ID0gTWF0aC5hYnMoZ3ggLSBuZWFyZXN0Q29sKTtcbiAgICBjb25zdCB0aHJlc2hvbGQgPSAwLjM2O1xuXG4gICAgaWYgKGRpc3RUb0hvcml6IDw9IGRpc3RUb1ZlcnQgJiYgZGlzdFRvSG9yaXogPD0gdGhyZXNob2xkKSB7XG4gICAgICBpZiAoZ3ggPj0gLTAuMiAmJiBneCA8PSBsZXZlbC5ncmlkQ29scyArIDAuMikge1xuICAgICAgICByZXR1cm4gZWRnZUtleShmbG9vckNvbCwgbmVhcmVzdFJvdywgZmxvb3JDb2wgKyAxLCBuZWFyZXN0Um93KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGRpc3RUb1ZlcnQgPD0gdGhyZXNob2xkKSB7XG4gICAgICBpZiAoZ3kgPj0gLTAuMiAmJiBneSA8PSBsZXZlbC5ncmlkUm93cyArIDAuMikge1xuICAgICAgICByZXR1cm4gZWRnZUtleShuZWFyZXN0Q29sLCBmbG9vclJvdywgbmVhcmVzdENvbCwgZmxvb3JSb3cgKyAxKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0VmVydGV4KHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcik6IEdyaWRQb2ludCB8IG51bGwge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBneCA9ICh3b3JsZFggLSB0aGlzLmJvYXJkWCkgLyB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IGd5ID0gKHdvcmxkWSAtIHRoaXMuYm9hcmRZKSAvIHRoaXMuY2VsbFNpemU7XG4gICAgaWYgKGd4IDwgLTAuNSB8fCBneCA+IGxldmVsLmdyaWRDb2xzICsgMC41IHx8IGd5IDwgLTAuNSB8fCBneSA+IGxldmVsLmdyaWRSb3dzICsgMC41KSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoZ3gpLCAwLCBsZXZlbC5ncmlkQ29scyksXG4gICAgICB5OiBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGd5KSwgMCwgbGV2ZWwuZ3JpZFJvd3MpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlckRvd24ocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5sZXZlbFNvbHZlZCkgcmV0dXJuO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAvLyBSaWdodC1jbGljayBvciBTaGlmdCBhY3RzIGFzIHF1aWNrIG1lYXN1cmluZyByb3BlIG9uIGRlc2t0b3BcbiAgICBjb25zdCB1c2VSb3BlID1cbiAgICAgIHRoaXMudG9vbE1vZGUgPT09ICdyb3BlJyB8fCBwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpIHx8IHBvaW50ZXIuZXZlbnQ/LnNoaWZ0S2V5O1xuXG4gICAgaWYgKHVzZVJvcGUpIHtcbiAgICAgIGNvbnN0IHYgPSB0aGlzLmZpbmROZWFyZXN0VmVydGV4KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmICh2KSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ1JvcGUgPSB0cnVlO1xuICAgICAgICB0aGlzLmFjdGl2ZVJvcGUgPSB7IGZyb206IHYsIHRvOiB2IH07XG4gICAgICAgIHRoaXMubGFzdFJvcGVEaXN0ID0gMDtcbiAgICAgICAgdGhpcy5yZWRyYXdSb3BlKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qga2V5ID0gdGhpcy5maW5kQ2xvc2VzdEdyaWRFZGdlKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICBpZiAoIWtleSkgcmV0dXJuO1xuXG4gICAgdGhpcy5pc0RyYWdnaW5nRmVuY2UgPSB0cnVlO1xuICAgIGNvbnN0IGV4aXN0cyA9IHRoaXMucGxhY2VkRWRnZXMuaGFzKGtleSk7XG4gICAgdGhpcy5kcmFnRmVuY2VBY3Rpb24gPSBleGlzdHMgPyAncmVtb3ZlJyA6ICdhZGQnO1xuICAgIHRoaXMuYXBwbHlGZW5jZUVkZ2Uoa2V5LCB0aGlzLmRyYWdGZW5jZUFjdGlvbiA9PT0gJ2FkZCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nUm9wZSAmJiB0aGlzLmFjdGl2ZVJvcGUpIHtcbiAgICAgIGNvbnN0IHYgPSB0aGlzLmZpbmROZWFyZXN0VmVydGV4KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmICh2ICYmICh2LnggIT09IHRoaXMuYWN0aXZlUm9wZS50by54IHx8IHYueSAhPT0gdGhpcy5hY3RpdmVSb3BlLnRvLnkpKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlUm9wZS50byA9IHY7XG4gICAgICAgIGNvbnN0IGRpc3QgPVxuICAgICAgICAgIE1hdGguYWJzKHYueCAtIHRoaXMuYWN0aXZlUm9wZS5mcm9tLngpICsgTWF0aC5hYnModi55IC0gdGhpcy5hY3RpdmVSb3BlLmZyb20ueSk7XG4gICAgICAgIGlmIChkaXN0ICE9PSB0aGlzLmxhc3RSb3BlRGlzdCkge1xuICAgICAgICAgIHRoaXMubGFzdFJvcGVEaXN0ID0gZGlzdDtcbiAgICAgICAgICBhdWRpby5wbGF5KCdyb3BlX3N0cmV0Y2gnLCAwLjM1KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlZHJhd1JvcGUoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBrZXkgPSB0aGlzLmZpbmRDbG9zZXN0R3JpZEVkZ2UocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGlmIChrZXkgIT09IHRoaXMuaG92ZXJFZGdlS2V5KSB7XG4gICAgICB0aGlzLmhvdmVyRWRnZUtleSA9IGtleTtcbiAgICAgIHRoaXMucmVkcmF3SG92ZXIoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nRmVuY2UgJiYgdGhpcy5kcmFnRmVuY2VBY3Rpb24gJiYga2V5ICYmICF0aGlzLmxldmVsU29sdmVkKSB7XG4gICAgICB0aGlzLmFwcGx5RmVuY2VFZGdlKGtleSwgdGhpcy5kcmFnRmVuY2VBY3Rpb24gPT09ICdhZGQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlclVwKCk6IHZvaWQge1xuICAgIHRoaXMuaXNEcmFnZ2luZ0ZlbmNlID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnRmVuY2VBY3Rpb24gPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZ1JvcGUgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgb25LZXlEb3duKGV2OiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IGsgPSBldi5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICBpZiAoayA9PT0gJ3InKSB7XG4gICAgICB0aGlzLnNldFRvb2xNb2RlKHRoaXMudG9vbE1vZGUgPT09ICdyb3BlJyA/ICdmZW5jZScgOiAncm9wZScpO1xuICAgIH0gZWxzZSBpZiAoayA9PT0gJ3onKSB7XG4gICAgICB0aGlzLnVuZG9MYXN0RmVuY2UoKTtcbiAgICB9IGVsc2UgaWYgKGsgPT09ICdjJykge1xuICAgICAgdGhpcy5jbGVhckFsbEZlbmNlcygpO1xuICAgIH0gZWxzZSBpZiAoayA9PT0gJ2gnKSB7XG4gICAgICB0aGlzLnRyaWdnZXJIaW50KCk7XG4gICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAodGhpcy5sZXZlbFNvbHZlZCkge1xuICAgICAgICB0aGlzLnVpLmhpZGVWaWN0b3J5KCk7XG4gICAgICAgIHRoaXMubG9hZExldmVsKCh0aGlzLmxldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jaGVja0ZlbmNlTm93KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc2V0VG9vbE1vZGUobW9kZTogVG9vbE1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnRvb2xNb2RlID0gbW9kZTtcbiAgICB0aGlzLnVpPy5zZXRUb29sTW9kZShtb2RlKTtcbiAgICBpZiAobW9kZSA9PT0gJ2ZlbmNlJykge1xuICAgICAgdGhpcy5hY3RpdmVSb3BlID0gbnVsbDtcbiAgICAgIHRoaXMucmVkcmF3Um9wZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnVpPy5zZXRDb2xsaWVNZXNzYWdlKFxuICAgICAgICAnXHVEODNEXHVEQ0NGIE1lYXN1cmluZyBSb3BlIGFjdGl2ZSEgRHJhZyBiZXR3ZWVuIGFueSB0d28gZ3JpZCBjb3JuZXJzIHRvIG1lYXN1cmUgZGlzdGFuY2UuJyxcbiAgICAgICAgJ25vcm1hbCdcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3SG92ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlGZW5jZUVkZ2Uoa2V5OiBzdHJpbmcsIGFkZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGhhcyA9IHRoaXMucGxhY2VkRWRnZXMuaGFzKGtleSk7XG4gICAgaWYgKGFkZCAmJiAhaGFzKSB7XG4gICAgICB0aGlzLnBsYWNlZEVkZ2VzLmFkZChrZXkpO1xuICAgICAgdGhpcy51bmRvU3RhY2sucHVzaCh7IGtleSwgYWRkZWQ6IHRydWUgfSk7XG4gICAgICBhdWRpby5wbGF5KCdmZW5jZV9wbGFjZScsIDAuNjIpO1xuICAgICAgdGhpcy5yZWRyYXdGZW5jZXMoKTtcbiAgICAgIHRoaXMucmVmcmVzaEZlbmNlU3RhdGUodHJ1ZSk7XG4gICAgfSBlbHNlIGlmICghYWRkICYmIGhhcykge1xuICAgICAgdGhpcy5wbGFjZWRFZGdlcy5kZWxldGUoa2V5KTtcbiAgICAgIHRoaXMudW5kb1N0YWNrLnB1c2goeyBrZXksIGFkZGVkOiBmYWxzZSB9KTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2ZlbmNlX3JlbW92ZScsIDAuNTUpO1xuICAgICAgdGhpcy5yZWRyYXdGZW5jZXMoKTtcbiAgICAgIHRoaXMucmVmcmVzaEZlbmNlU3RhdGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5kb0xhc3RGZW5jZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZXZlbFNvbHZlZCB8fCB0aGlzLnVuZG9TdGFjay5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBhY3Rpb24gPSB0aGlzLnVuZG9TdGFjay5wb3AoKSE7XG4gICAgaWYgKGFjdGlvbi5hZGRlZCkge1xuICAgICAgdGhpcy5wbGFjZWRFZGdlcy5kZWxldGUoYWN0aW9uLmtleSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxhY2VkRWRnZXMuYWRkKGFjdGlvbi5rZXkpO1xuICAgIH1cbiAgICBhdWRpby5wbGF5KCdmZW5jZV9yZW1vdmUnLCAwLjQ1KTtcbiAgICB0aGlzLnJlZHJhd0ZlbmNlcygpO1xuICAgIHRoaXMucmVmcmVzaEZlbmNlU3RhdGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbEZlbmNlcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZXZlbFNvbHZlZCB8fCB0aGlzLnBsYWNlZEVkZ2VzLnNpemUgPT09IDApIHJldHVybjtcbiAgICB0aGlzLnBsYWNlZEVkZ2VzLmNsZWFyKCk7XG4gICAgdGhpcy51bmRvU3RhY2sgPSBbXTtcbiAgICB0aGlzLmdhcEFsZXJ0VGltZXIgPSAwO1xuICAgIGF1ZGlvLnBsYXkoJ2ZlbmNlX3JlbW92ZScsIDAuNSk7XG4gICAgdGhpcy5yZWRyYXdGZW5jZXMoKTtcbiAgICB0aGlzLnJlZnJlc2hGZW5jZVN0YXRlKGZhbHNlKTtcbiAgICB0aGlzLnVpLnNldENvbGxpZU1lc3NhZ2UoJ1x1RDgzRFx1REMzRSBQYXN0dXJlIGNsZWFyZWQhIFJlYWR5IHRvIGJ1aWxkIGEgZnJlc2ggZmVuY2UuJywgJ25vcm1hbCcpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoRmVuY2VTdGF0ZShjaGVja0F1dG9Tb2x2ZTogYm9vbGVhbik6IEZlbmNlQW5hbHlzaXMge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBhbmFseXNpcyA9IGFuYWx5emVQbGF5ZXJGZW5jZSh0aGlzLnBsYWNlZEVkZ2VzLCBsZXZlbCk7XG4gICAgdGhpcy51aS51cGRhdGVQZXJpbWV0ZXJNZXRlcihhbmFseXNpcyk7XG5cbiAgICAvLyBDaGVjayBpZiBhbnkgbWlzc2luZyBzaWRlIHdhcyBqdXN0IGZ1bGx5IGJ1aWx0IFx1MjAxNCBwb3AgYSBzdWJ0bGUgY2hpbWUhXG4gICAgY29uc3Qgc2lkZXMgPSBnZXRMZXZlbFNpZGVzKGxldmVsKTtcbiAgICBzaWRlcy5mb3JFYWNoKChzaWRlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5zaWRlQmFkZ2VzW2lkeF07XG4gICAgICBpZiAoYmFkZ2UgJiYgYmFkZ2UuaXNNaXNzaW5nICYmICFiYWRnZS5yZXZlYWxlZCkge1xuICAgICAgICBjb25zdCBrZXlzID0gZ2V0U2lkZUVkZ2VLZXlzKHNpZGUpO1xuICAgICAgICBpZiAoa2V5cy5ldmVyeSgoaykgPT4gdGhpcy5wbGFjZWRFZGdlcy5oYXMoaykpICYmIGFuYWx5c2lzLmlzQ2xvc2VkTG9vcCkge1xuICAgICAgICAgIGJhZGdlLnJldmVhbGVkID0gdHJ1ZTtcbiAgICAgICAgICBiYWRnZS5sYWJlbC5zZXRUZXh0KGAke3NpZGUubGVuZ3RofSBtIFx1MjcxM2ApO1xuICAgICAgICAgIHRoaXMuZHJhd1NpZGVCYWRnZUJnKGJhZGdlKTtcbiAgICAgICAgICBhdWRpby5wbGF5KCdkZWR1Y2VfY2hpbWUnLCAwLjY1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKGNoZWNrQXV0b1NvbHZlICYmIGFuYWx5c2lzLmlzU29sdmVkICYmICF0aGlzLmxldmVsU29sdmVkKSB7XG4gICAgICB0aGlzLmhhbmRsZUxldmVsVmljdG9yeSgpO1xuICAgIH0gZWxzZSBpZiAoYW5hbHlzaXMucmVtYWluaW5nIDwgMCkge1xuICAgICAgdGhpcy51aS5zZXRDb2xsaWVNZXNzYWdlKFxuICAgICAgICBgXHVEODNEXHVEQzNFIEhlYWRzIHVwISBZb3UgYXJlICR7TWF0aC5hYnMoYW5hbHlzaXMucmVtYWluaW5nKX0gbSBvdmVyIHRoZSAke2FuYWx5c2lzLnRhcmdldFBlcmltZXRlcn0gbSB3aXJlIGJ1ZGdldC5gLFxuICAgICAgICAnYWxlcnQnXG4gICAgICApO1xuICAgIH1cblxuICAgIHJldHVybiBhbmFseXNpcztcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tGZW5jZU5vdygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZXZlbFNvbHZlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGFuYWx5c2lzID0gYW5hbHl6ZVBsYXllckZlbmNlKHRoaXMucGxhY2VkRWRnZXMsIHRoaXMuY3VycmVudExldmVsKCkpO1xuICAgIHRoaXMudWkudXBkYXRlUGVyaW1ldGVyTWV0ZXIoYW5hbHlzaXMpO1xuXG4gICAgaWYgKGFuYWx5c2lzLmlzU29sdmVkKSB7XG4gICAgICB0aGlzLmhhbmRsZUxldmVsVmljdG9yeSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEdpdmUgZnJpZW5kbHkgZmVlZGJhY2sgYW5kIGFsZXJ0IGFuaW1hdGlvblxuICAgIGF1ZGlvLnBsYXkoJ2NvbGxpZV9hbGVydCcsIDAuNjUpO1xuICAgIHRoaXMudHJpZ2dlckNvbGxpZUJhcmsoKTtcbiAgICB0aGlzLnVpLnNldENvbGxpZU1lc3NhZ2UoYW5hbHlzaXMuZmVlZGJhY2tNZXNzYWdlLCAnYWxlcnQnKTtcblxuICAgIGlmIChhbmFseXNpcy5vcGVuRW5kcG9pbnRzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMubGFzdE9wZW5FbmRwb2ludHMgPSBhbmFseXNpcy5vcGVuRW5kcG9pbnRzO1xuICAgICAgdGhpcy5nYXBBbGVydFRpbWVyID0gMy4yO1xuICAgICAgdGhpcy5yZWRyYXdCbHVlcHJpbnQoKTtcblxuICAgICAgLy8gU2VuZCBuZWFyZXN0IHNoZWVwIHBsYXlmdWxseSB0cm90dGluZyB0b3dhcmQgdGhlIGdhcCB0aGVuIGJhY2shXG4gICAgICBjb25zdCBnYXAgPSBhbmFseXNpcy5vcGVuRW5kcG9pbnRzWzBdO1xuICAgICAgaWYgKHRoaXMuc2hlZXBBY3RvcnMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBzID0gdGhpcy5zaGVlcEFjdG9yc1swXTtcbiAgICAgICAgcy50YXJnZXRYID0gUGhhc2VyLk1hdGguTGluZWFyKHMuZ3JpZFgsIGdhcC54LCAwLjY1KTtcbiAgICAgICAgcy50YXJnZXRZID0gUGhhc2VyLk1hdGguTGluZWFyKHMuZ3JpZFksIGdhcC55LCAwLjY1KTtcbiAgICAgICAgcy5wYXVzZVRpbWVyID0gMDtcbiAgICAgICAgcy5pc1dhbmRlcmluZ1RvR2FwID0gdHJ1ZTtcbiAgICAgICAgYXVkaW8ucGxheSgnc2hlZXBfYmFhJywgMC41NSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgY29uc3QgdW5yZXZlYWxlZCA9IHRoaXMuc2lkZUJhZGdlcy5maW5kKChiKSA9PiBiLmlzTWlzc2luZyAmJiAhYi5yZXZlYWxlZCk7XG4gICAgaWYgKHVucmV2ZWFsZWQpIHtcbiAgICAgIHRoaXMudHJpZ2dlckhpbnRGb3JTaWRlKHVucmV2ZWFsZWQuc2lkZUluZGV4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgYXVkaW8ucGxheSgnY29sbGllX2JhcmsnLCAwLjU1KTtcbiAgICB0aGlzLnRyaWdnZXJDb2xsaWVCYXJrKCk7XG4gICAgdGhpcy51aS5zZXRDb2xsaWVNZXNzYWdlKFxuICAgICAgYFx1RDgzRFx1REMzRSBQZXJpbWV0ZXIgaXMgdGhlIHN1bSBvZiBhbGwgb3V0ZXIgZWRnZXMgKCR7Z2V0VGFyZ2V0UGVyaW1ldGVyKGxldmVsKX0gbSkuIFRyYWNlIHRoZSBnbG93aW5nIG91dGxpbmUgd2l0aCBubyBnYXBzIWAsXG4gICAgICAnbm9ybWFsJ1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJIaW50Rm9yU2lkZShzaWRlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBoaW50ID0gbGV2ZWwuZGVkdWN0aW9uSGludHNbc2lkZUluZGV4XTtcbiAgICBhdWRpby5wbGF5KCdjb2xsaWVfYmFyaycsIDAuNTUpO1xuICAgIHRoaXMudHJpZ2dlckNvbGxpZUJhcmsoKTtcblxuICAgIHRoaXMuaGlnaGxpZ2h0ZWRTaWRlcy5jbGVhcigpO1xuICAgIHRoaXMuaGlnaGxpZ2h0ZWRTaWRlcy5hZGQoc2lkZUluZGV4KTtcbiAgICBpZiAoaGludCkge1xuICAgICAgZm9yIChjb25zdCByZWwgb2YgaGludC5yZWxhdGVkU2lkZXMpIHtcbiAgICAgICAgdGhpcy5oaWdobGlnaHRlZFNpZGVzLmFkZChyZWwpO1xuICAgICAgfVxuICAgICAgdGhpcy51aS5zZXRDb2xsaWVNZXNzYWdlKGBcdUQ4M0RcdURDMTUgSGludDogJHtoaW50LnRleHR9YCwgJ25vcm1hbCcpO1xuICAgIH1cbiAgICB0aGlzLmhpZ2hsaWdodFRpbWVyID0gNS4wO1xuICAgIHRoaXMucmVkcmF3Qmx1ZXByaW50KCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb2xsaWVCYXJrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbGxpZUJhcmtpbmcpIHJldHVybjtcbiAgICB0aGlzLmNvbGxpZUJhcmtpbmcgPSB0cnVlO1xuICAgIHRoaXMucGxheUFuaW1XaXRoT3JpZ2luKHRoaXMuY29sbGllU3ByaXRlLCAnY29sbGllX2JhcmsnKTtcbiAgICB0aGlzLmNvbGxpZVNwcml0ZS5vbmNlKCdhbmltYXRpb25jb21wbGV0ZScsICgpID0+IHtcbiAgICAgIHRoaXMuY29sbGllQmFya2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5wbGF5QW5pbVdpdGhPcmlnaW4odGhpcy5jb2xsaWVTcHJpdGUsICdjb2xsaWVfaWRsZScpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMZXZlbFZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbFNvbHZlZCA9IHRydWU7XG4gICAgdGhpcy5nYXBBbGVydFRpbWVyID0gMDtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG5cbiAgICAvLyBSZXZlYWwgYWxsIFwiP1wiIGJhZGdlcyB3aXRoIGNlbGVicmF0b3J5IGdyZWVuIGNoZWNrbWFya3NcbiAgICBjb25zdCBzaWRlcyA9IGdldExldmVsU2lkZXMobGV2ZWwpO1xuICAgIHRoaXMuc2lkZUJhZGdlcy5mb3JFYWNoKChiYWRnZSwgaWR4KSA9PiB7XG4gICAgICBpZiAoYmFkZ2UuaXNNaXNzaW5nKSB7XG4gICAgICAgIGJhZGdlLnJldmVhbGVkID0gdHJ1ZTtcbiAgICAgICAgYmFkZ2UubGFiZWwuc2V0VGV4dChgJHtzaWRlc1tpZHhdLmxlbmd0aH0gbSBcdTI3MTNgKTtcbiAgICAgICAgdGhpcy5kcmF3U2lkZUJhZGdlQmcoYmFkZ2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2F2ZSBjb21wbGV0aW9uICYgc2NvcmVcbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEuc29sdmVkTGV2ZWxzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5zb2x2ZWRMZXZlbHMucHVzaChsZXZlbC5pZCk7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgfVxuICAgIHRoaXMuc2NvcmUgPSB0aGlzLnNhdmVEYXRhLnNvbHZlZExldmVscy5sZW5ndGggKiAxMDA7XG5cbiAgICAvLyBBdWRpbyAmIGFuaW1hdGlvbnNcbiAgICBhdWRpby5wbGF5KCdjb2xsaWVfYmFyaycsIDAuNzIpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMjAsICgpID0+IGF1ZGlvLnBsYXkoJ3NoZWVwX2JhYScsIDAuNTUpKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMzQwLCAoKSA9PiBhdWRpby5wbGF5KCd2aWN0b3J5X2ZhbmZhcmUnLCAwLjcyKSk7XG5cbiAgICB0aGlzLnRyaWdnZXJDb2xsaWVCYXJrKCk7XG4gICAgdGhpcy51aS5zZXRDb2xsaWVNZXNzYWdlKFxuICAgICAgJ1x1RDgzRFx1REMzRSBXb29mISBXb29mISBBbGwgc2lkZSBsZW5ndGhzIGFkZCB1cCBhbmQgZXZlcnkgc2hlZXAgaXMgc2FmZSEnLFxuICAgICAgJ3N1Y2Nlc3MnXG4gICAgKTtcblxuICAgIC8vIE1ha2UgZXZlcnkgc2hlZXAgaG9wIGhhcHBpbHkhXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hlZXBBY3RvcnMpIHtcbiAgICAgIHMuY2VsZWJyYXRpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5wbGF5QW5pbVdpdGhPcmlnaW4ocy5zcHJpdGUsICdzaGVlcF9oYXBweScpO1xuICAgICAgcy5zcHJpdGUub25jZSgnYW5pbWF0aW9uY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICAgIHMuY2VsZWJyYXRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5wbGF5QW5pbVdpdGhPcmlnaW4ocy5zcHJpdGUsICdzaGVlcF9pZGxlJyk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCdXJzdCBjaGVlcmZ1bCBjb25mZXR0aSBwZXRhbHNcbiAgICBjb25zdCBjeCA9IHRoaXMuYm9hcmRYICsgKGxldmVsLmdyaWRDb2xzICogdGhpcy5jZWxsU2l6ZSkgLyAyO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5ib2FyZFkgKyAobGV2ZWwuZ3JpZFJvd3MgKiB0aGlzLmNlbGxTaXplKSAvIDI7XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZmZlMDY2LCAweDczY2Y1NSwgMHhmZjhhNjUsIDB4NjRkMmZmLCAweGZmZmZmZl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDQyICsgTWF0aC5yYW5kb20oKSAqIDAuMjtcbiAgICAgIGNvbnN0IHNwZCA9IDkwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEyMCxcbiAgICAgICAgeTogY3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2MCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gOTAsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuMSArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTaG93IFZpY3RvcnkgTW9kYWwgYWZ0ZXIgYnJpZWYgY2VsZWJyYXRpb24gbW9tZW50XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDk1MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubGV2ZWxTb2x2ZWQgJiYgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy51aS5zaG93VmljdG9yeSh0aGlzLmxldmVsSW5kZXgsIGxldmVsLCB0aGlzLnNhdmVEYXRhLnNvbHZlZExldmVscyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvKiogSGVscGVyIGZvciBhdXRvbWF0ZWQgdmVyaWZpY2F0aW9uICYgaW5zdGFudCB0ZXN0IHNvbHZpbmcgKi9cbiAgc29sdmVDdXJyZW50TGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH1cbiAgICBjb25zdCBibHVlcHJpbnQgPSBnZXRCbHVlcHJpbnRFZGdlU2V0KHRoaXMuY3VycmVudExldmVsKCkpO1xuICAgIHRoaXMucGxhY2VkRWRnZXMgPSBuZXcgU2V0KGJsdWVwcmludCk7XG4gICAgdGhpcy5yZWRyYXdGZW5jZXMoKTtcbiAgICB0aGlzLnJlZnJlc2hGZW5jZVN0YXRlKHRydWUpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGFNcyAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuaGlnaGxpZ2h0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmhpZ2hsaWdodFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuaGlnaGxpZ2h0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmhpZ2hsaWdodGVkU2lkZXMuY2xlYXIoKTtcbiAgICAgICAgdGhpcy5yZWRyYXdCbHVlcHJpbnQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5nYXBBbGVydFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5nYXBBbGVydFRpbWVyIC09IGR0O1xuICAgICAgdGhpcy5yZWRyYXdCbHVlcHJpbnQoKTtcbiAgICAgIGlmICh0aGlzLmdhcEFsZXJ0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmxhc3RPcGVuRW5kcG9pbnRzID0gW107XG4gICAgICAgIHRoaXMucmVkcmF3Qmx1ZXByaW50KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGdyYXppbmcgc2hlZXAgbW92ZW1lbnQgZHVyaW5nIGdhbWVwbGF5XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaGVlcEFjdG9ycykge1xuICAgICAgICBpZiAocy5jZWxlYnJhdGluZykgY29udGludWU7XG5cbiAgICAgICAgY29uc3QgZHggPSBzLnRhcmdldFggLSBzLmdyaWRYO1xuICAgICAgICBjb25zdCBkeSA9IHMudGFyZ2V0WSAtIHMuZ3JpZFk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgICAgaWYgKGRpc3QgPiAwLjA1KSB7XG4gICAgICAgICAgY29uc3Qgc3RlcCA9IE1hdGgubWluKGRpc3QsIHMuc3BlZWQgKiBkdCk7XG4gICAgICAgICAgcy5ncmlkWCArPSAoZHggLyBkaXN0KSAqIHN0ZXA7XG4gICAgICAgICAgcy5ncmlkWSArPSAoZHkgLyBkaXN0KSAqIHN0ZXA7XG4gICAgICAgICAgcy5mYWNpbmdSaWdodCA9IGR4ID49IDA7XG4gICAgICAgICAgcy5zcHJpdGUuc2V0RmxpcFgoIXMuZmFjaW5nUmlnaHQpO1xuICAgICAgICAgIHRoaXMucGxheUFuaW1XaXRoT3JpZ2luKHMuc3ByaXRlLCAnc2hlZXBfd2FsaycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGxheUFuaW1XaXRoT3JpZ2luKHMuc3ByaXRlLCAnc2hlZXBfaWRsZScpO1xuICAgICAgICAgIHMucGF1c2VUaW1lciAtPSBkdDtcbiAgICAgICAgICBpZiAocy5wYXVzZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIHMucGF1c2VUaW1lciA9IDEuOCArIE1hdGgucmFuZG9tKCkgKiAyLjQ7XG4gICAgICAgICAgICBpZiAocy5pc1dhbmRlcmluZ1RvR2FwKSB7XG4gICAgICAgICAgICAgIC8vIFJldHVybiBnZW50bHkgaW5zaWRlIHBhc3R1cmVcbiAgICAgICAgICAgICAgcy5pc1dhbmRlcmluZ1RvR2FwID0gZmFsc2U7XG4gICAgICAgICAgICAgIGNvbnN0IGhvbWUgPSBsZXZlbC5zaGVlcFswXTtcbiAgICAgICAgICAgICAgcy50YXJnZXRYID0gaG9tZS54O1xuICAgICAgICAgICAgICBzLnRhcmdldFkgPSBob21lLnk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAvLyBQaWNrIGEgZ2VudGxlIG5lYXJieSBncmF6aW5nIHBvaW50IHN0cmljdGx5IGluc2lkZSB0aGUgcGFzdHVyZSBwb2x5Z29uXG4gICAgICAgICAgICAgIGZvciAobGV0IHRyaWVzID0gMDsgdHJpZXMgPCA4OyB0cmllcysrKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgY2FuZFggPSBzLmdyaWRYICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMS40O1xuICAgICAgICAgICAgICAgIGNvbnN0IGNhbmRZID0gcy5ncmlkWSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuMjtcbiAgICAgICAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAgICAgICBpc1BvaW50SW5Qb2x5Z29uKGNhbmRYLCBjYW5kWSwgbGV2ZWwudmVydGljZXMpICYmXG4gICAgICAgICAgICAgICAgICBpc1BvaW50SW5Qb2x5Z29uKGNhbmRYICsgMC4yNSwgY2FuZFksIGxldmVsLnZlcnRpY2VzKSAmJlxuICAgICAgICAgICAgICAgICAgaXNQb2ludEluUG9seWdvbihjYW5kWCAtIDAuMjUsIGNhbmRZLCBsZXZlbC52ZXJ0aWNlcykgJiZcbiAgICAgICAgICAgICAgICAgIGlzUG9pbnRJblBvbHlnb24oY2FuZFgsIGNhbmRZICsgMC4yNSwgbGV2ZWwudmVydGljZXMpICYmXG4gICAgICAgICAgICAgICAgICBpc1BvaW50SW5Qb2x5Z29uKGNhbmRYLCBjYW5kWSAtIDAuMjUsIGxldmVsLnZlcnRpY2VzKVxuICAgICAgICAgICAgICAgICkge1xuICAgICAgICAgICAgICAgICAgcy50YXJnZXRYID0gY2FuZFg7XG4gICAgICAgICAgICAgICAgICBzLnRhcmdldFkgPSBjYW5kWTtcbiAgICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHN4ID0gdGhpcy5ib2FyZFggKyBzLmdyaWRYICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLmJvYXJkWSArIHMuZ3JpZFkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBzLnNwcml0ZS5zZXRQb3NpdGlvbihzeCwgc3kpO1xuICAgICAgICBzLnNoYWRvdy5zZXRQb3NpdGlvbihzeCwgc3kgLSAyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY2VsZWJyYXRpb24gY29uZmV0dGkgcGFydGljbGVzXG4gICAgaWYgKHRoaXMucGFydGljbGVzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMudmZ4R2Z4LmNsZWFyKCk7XG4gICAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIHAudnkgKz0gMjYwICogZHQ7XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIGNvbnN0IGFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgICAgdGhpcy52ZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgICAgdGhpcy52ZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52ZnhHZnguY2xlYXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgY29uc3QgbHZsID0gc2VsZi5jdXJyZW50TGV2ZWwoKTtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gZ2V0VGFyZ2V0UGVyaW1ldGVyKGx2bCk7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzZWxmLnNjcmVlbk1vZGUsXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgICAgbGV2ZWxJbmRleDogc2VsZi5sZXZlbEluZGV4LFxuICAgICAgICAgIGxldmVsQ291bnQ6IExFVkVMUy5sZW5ndGgsXG4gICAgICAgICAgcGxhY2VkRmVuY2U6IHNlbGYucGxhY2VkRWRnZXMuc2l6ZSxcbiAgICAgICAgICB0YXJnZXRQZXJpbWV0ZXI6IHRhcmdldCxcbiAgICAgICAgICByZW1haW5pbmdXaXJlOiB0YXJnZXQgLSBzZWxmLnBsYWNlZEVkZ2VzLnNpemUsXG4gICAgICAgICAgdG9vbE1vZGU6IHNlbGYudG9vbE1vZGUsXG4gICAgICAgICAgYmx1ZXByaW50VmlzaWJsZTogc2VsZi5ibHVlcHJpbnRWaXNpYmxlLFxuICAgICAgICAgIHNvbHZlZExldmVsczogWy4uLnNlbGYuc2F2ZURhdGEuc29sdmVkTGV2ZWxzXSxcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIHg6IE1hdGgucm91bmQoc2VsZi5jb2xsaWVTcHJpdGU/LnggPz8gMCksXG4gICAgICAgICAgICB5OiBNYXRoLnJvdW5kKHNlbGYuY29sbGllU3ByaXRlPy55ID8/IDApLFxuICAgICAgICAgIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzZWxmLnNjZW5lLnBhdXNlKCk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcikge1xuICAgICAgICBpZiAoc2VsZi5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgc2VsZi5sZXZlbEluZGV4ID0gaW5kZXg7XG4gICAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLmxvYWRMZXZlbChpbmRleCwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnRMZXZlbCgpIHtcbiAgICAgICAgc2VsZi5zb2x2ZUN1cnJlbnRMZXZlbCgpO1xuICAgICAgfSxcbiAgICAgIHNldFRvb2wobW9kZTogVG9vbE1vZGUpIHtcbiAgICAgICAgc2VsZi5zZXRUb29sTW9kZShtb2RlKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnZmVuY2VfcGxhY2UnXG4gIHwgJ2ZlbmNlX3JlbW92ZSdcbiAgfCAncm9wZV9zdHJldGNoJ1xuICB8ICdjb2xsaWVfYmFyaydcbiAgfCAnY29sbGllX2FsZXJ0J1xuICB8ICdzaGVlcF9iYWEnXG4gIHwgJ2RlZHVjZV9jaGltZSdcbiAgfCAndmljdG9yeV9mYW5mYXJlJ1xuICB8ICd1aV9jbGljayc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgYXR0YWNoKHNjZW5lOiBQaGFzZXIuU2NlbmUsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAoc2NlbmUuc291bmQpIHtcbiAgICAgIHNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuc291bmQpIHJldHVybjtcbiAgICBpZiAodGhpcy5zY2VuZS5zb3VuZC5sb2NrZWQpIHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQudW5sb2NrKCk7XG4gICAgfVxuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygncGFzdG9yYWxfYmdtJykpIHtcbiAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ3Bhc3RvcmFsX2JnbScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjMyLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuc2NlbmU/LnNvdW5kKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLnNjZW5lPy5zb3VuZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBibG9ja3MgYmVmb3JlIGdlc3R1cmVcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuIiwgImltcG9ydCB0eXBlIHsgRmVuY2VBbmFseXNpcywgR3JpZFBvaW50LCBMZXZlbERlZiwgUG9seWdvblNpZGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdTdW5ueSBNZWFkb3cnLFxuICAgIHN1YnRpdGxlOiAnRmluZCB0aGUgcGVyaW1ldGVyIG9mIGEgcmVjdGFuZ2xlJyxcbiAgICBncmlkQ29sczogMTAsXG4gICAgZ3JpZFJvd3M6IDcsXG4gICAgLy8gNSB4IDQgcmVjdGFuZ2xlIC0+IFBlcmltZXRlciA9IDUgKyA0ICsgNSArIDQgPSAxOCBtXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogMiwgeTogMSB9LFxuICAgICAgeyB4OiA3LCB5OiAxIH0sXG4gICAgICB7IHg6IDcsIHk6IDUgfSxcbiAgICAgIHsgeDogMiwgeTogNSB9LFxuICAgIF0sXG4gICAgbWlzc2luZ1NpZGVJbmRpY2VzOiBbXSxcbiAgICBkZWR1Y3Rpb25IaW50czoge30sXG4gICAgYm91bGRlcnM6IFtcbiAgICAgIHsgY29sOiA4LCByb3c6IDEsIHZhcmlhbnQ6IDAgfSxcbiAgICAgIHsgY29sOiAxLCByb3c6IDUsIHZhcmlhbnQ6IDEgfSxcbiAgICBdLFxuICAgIHNoZWVwOiBbXG4gICAgICB7IHg6IDMuMywgeTogMi4zIH0sXG4gICAgICB7IHg6IDUuNywgeTogMi42IH0sXG4gICAgICB7IHg6IDQuNSwgeTogNC4wIH0sXG4gICAgXSxcbiAgICBjb2xsaWVJbnRybzogJ1x1RDgzRFx1REMzRSBXb29mISBDbGljayBvciBkcmFnIGFsb25nIHRoZSBnbG93aW5nIGJsdWVwcmludCB0byBlbmNsb3NlIHRoZSBtZWFkb3cgKDE4IG0pIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnQm91bGRlciBCZW5kJyxcbiAgICBzdWJ0aXRsZTogJ1JvdXRlIGFyb3VuZCBhIG1vc3N5IGJvdWxkZXInLFxuICAgIGdyaWRDb2xzOiAxMCxcbiAgICBncmlkUm93czogNyxcbiAgICAvLyBMLXNoYXBlOiA2ICsgMiArIDMgKyAzICsgMyArIDUgPSAyMiBtXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogMiwgeTogMSB9LFxuICAgICAgeyB4OiA4LCB5OiAxIH0sXG4gICAgICB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIHsgeDogNSwgeTogMyB9LFxuICAgICAgeyB4OiA1LCB5OiA2IH0sXG4gICAgICB7IHg6IDIsIHk6IDYgfSxcbiAgICBdLFxuICAgIG1pc3NpbmdTaWRlSW5kaWNlczogW10sXG4gICAgZGVkdWN0aW9uSGludHM6IHt9LFxuICAgIGJvdWxkZXJzOiBbXG4gICAgICB7IGNvbDogNiwgcm93OiA0LCB2YXJpYW50OiAwIH0sXG4gICAgICB7IGNvbDogNywgcm93OiA0LCB2YXJpYW50OiAxIH0sXG4gICAgXSxcbiAgICBzaGVlcDogW1xuICAgICAgeyB4OiAzLjQsIHk6IDIuMCB9LFxuICAgICAgeyB4OiA2LjUsIHk6IDIuMCB9LFxuICAgICAgeyB4OiAzLjUsIHk6IDQuNiB9LFxuICAgIF0sXG4gICAgY29sbGllSW50cm86ICdcdUQ4M0RcdURDM0UgV2F0Y2ggb3V0IGZvciB0aG9zZSBib3VsZGVycyEgRm9sbG93IGFsbCA2IHNpZGVzIG9mIHRoZSBMLXNoYXBlZCBwYXN0dXJlICgyMiBtKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ015c3RlcnkgTWVhZG93JyxcbiAgICBzdWJ0aXRsZTogJ0RlZHVjZSB0aGUgbWlzc2luZyBcIj9cIiBzaWRlIGxlbmd0aCcsXG4gICAgZ3JpZENvbHM6IDEwLFxuICAgIGdyaWRSb3dzOiA3LFxuICAgIC8vIDYgeCAzIHJlY3RhbmdsZSAtPiA2ICsgMyArID8oNikgKyAzID0gMTggbVxuICAgIHZlcnRpY2VzOiBbXG4gICAgICB7IHg6IDIsIHk6IDIgfSxcbiAgICAgIHsgeDogOCwgeTogMiB9LFxuICAgICAgeyB4OiA4LCB5OiA1IH0sXG4gICAgICB7IHg6IDIsIHk6IDUgfSxcbiAgICBdLFxuICAgIG1pc3NpbmdTaWRlSW5kaWNlczogWzJdLFxuICAgIGRlZHVjdGlvbkhpbnRzOiB7XG4gICAgICAyOiB7XG4gICAgICAgIHRleHQ6ICdPcHBvc2l0ZSBzaWRlcyBvZiBhIHJlY3RhbmdsZSBhcmUgZXF1YWwhIFRvcCBpcyA2IG0sIHNvID8gPSA2IG0gKDE4IFx1MjIxMiA2IFx1MjIxMiAzIFx1MjIxMiAzID0gNikuJyxcbiAgICAgICAgcmVsYXRlZFNpZGVzOiBbMF0sXG4gICAgICB9LFxuICAgIH0sXG4gICAgYm91bGRlcnM6IFtcbiAgICAgIHsgY29sOiAxLCByb3c6IDEsIHZhcmlhbnQ6IDEgfSxcbiAgICAgIHsgY29sOiA4LCByb3c6IDUsIHZhcmlhbnQ6IDAgfSxcbiAgICBdLFxuICAgIHNoZWVwOiBbXG4gICAgICB7IHg6IDMuMiwgeTogMy41IH0sXG4gICAgICB7IHg6IDUuMCwgeTogMy4xIH0sXG4gICAgICB7IHg6IDYuOCwgeTogMy45IH0sXG4gICAgXSxcbiAgICBjb2xsaWVJbnRybzogJ1x1RDgzRFx1REMzRSBBIHNpZGUgbGVuZ3RoIGlzIG1pc3NpbmcgKFwiP1wiKSEgQ29tcGFyZSB3aXRoIHRoZSBvcHBvc2l0ZSBlZGdlIG9yIHVzZSB0aGUgUm9wZSB0b29sLicsXG4gICAgdmljdG9yeURlZHVjdGlvbjogJ01pc3Npbmcgc2lkZSBkZWR1Y2VkOiBPcHBvc2l0ZSBvZiA2IG0gPSA2IG0gXHUyNzEzJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdSb2NreSBMLVBhc3R1cmUnLFxuICAgIHN1YnRpdGxlOiAnU3VidHJhY3QgcGFyYWxsZWwgc2lkZXMgdG8gZmluZCBcIj9cIicsXG4gICAgZ3JpZENvbHM6IDExLFxuICAgIGdyaWRSb3dzOiA3LFxuICAgIC8vIEwtc2hhcGU6IHRvcCA3LCByaWdodCAzLCBpbm5lci1ob3J6ID8oNCksIGlubmVyLXZlcnQgMiwgYm90dG9tIDMsIGxlZnQgNSAtPiAyNCBtXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogMiwgeTogMSB9LFxuICAgICAgeyB4OiA5LCB5OiAxIH0sXG4gICAgICB7IHg6IDksIHk6IDQgfSxcbiAgICAgIHsgeDogNSwgeTogNCB9LFxuICAgICAgeyB4OiA1LCB5OiA2IH0sXG4gICAgICB7IHg6IDIsIHk6IDYgfSxcbiAgICBdLFxuICAgIG1pc3NpbmdTaWRlSW5kaWNlczogWzJdLFxuICAgIGRlZHVjdGlvbkhpbnRzOiB7XG4gICAgICAyOiB7XG4gICAgICAgIHRleHQ6ICdUb3AgZWRnZSBpcyA3IG0gYW5kIGJvdHRvbSBlZGdlIGlzIDMgbS4gU28gdGhlIGlubmVyID8gZWRnZSA9IDcgXHUyMjEyIDMgPSA0IG0hJyxcbiAgICAgICAgcmVsYXRlZFNpZGVzOiBbMCwgNF0sXG4gICAgICB9LFxuICAgIH0sXG4gICAgYm91bGRlcnM6IFtcbiAgICAgIHsgY29sOiA2LCByb3c6IDQsIHZhcmlhbnQ6IDAgfSxcbiAgICAgIHsgY29sOiA4LCByb3c6IDUsIHZhcmlhbnQ6IDEgfSxcbiAgICBdLFxuICAgIHNoZWVwOiBbXG4gICAgICB7IHg6IDMuMywgeTogMi4zIH0sXG4gICAgICB7IHg6IDcuMiwgeTogMi41IH0sXG4gICAgICB7IHg6IDMuNCwgeTogNC45IH0sXG4gICAgICB7IHg6IDUuMiwgeTogMi44IH0sXG4gICAgXSxcbiAgICBjb2xsaWVJbnRybzogJ1x1RDgzRFx1REMzRSBDYW4geW91IGZpbmQgdGhlIFwiP1wiIG5vdGNoIGFib3ZlIHRoZSBib3VsZGVycz8gU3VidHJhY3QgdGhlIGJvdHRvbSAoMyBtKSBmcm9tIHRoZSB0b3AgKDcgbSkhJyxcbiAgICB2aWN0b3J5RGVkdWN0aW9uOiAnTWlzc2luZyBzaWRlIGRlZHVjZWQ6IDcgbSBcdTIyMTIgMyBtID0gNCBtIFx1MjcxMycsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnVHdpbiBCb3VsZGVycycsXG4gICAgc3VidGl0bGU6ICdGaW5kIFRXTyBtaXNzaW5nIHNpZGVzIGluIGEgVS1wYXN0dXJlJyxcbiAgICBncmlkQ29sczogMTEsXG4gICAgZ3JpZFJvd3M6IDcsXG4gICAgLy8gVS1zaGFwZTogdG9wIDgsIHJpZ2h0ID8oNSksIGJvdHRvbS1yIDIsIGlubmVyLXVwIDIsIGlubmVyLXRvcCA/KDQpLCBpbm5lci1kb3duIDIsIGJvdHRvbS1sIDIsIGxlZnQgNSAtPiAzMCBtXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogMSwgeTogMSB9LFxuICAgICAgeyB4OiA5LCB5OiAxIH0sXG4gICAgICB7IHg6IDksIHk6IDYgfSxcbiAgICAgIHsgeDogNywgeTogNiB9LFxuICAgICAgeyB4OiA3LCB5OiA0IH0sXG4gICAgICB7IHg6IDMsIHk6IDQgfSxcbiAgICAgIHsgeDogMywgeTogNiB9LFxuICAgICAgeyB4OiAxLCB5OiA2IH0sXG4gICAgXSxcbiAgICBtaXNzaW5nU2lkZUluZGljZXM6IFsxLCA0XSxcbiAgICBkZWR1Y3Rpb25IaW50czoge1xuICAgICAgMToge1xuICAgICAgICB0ZXh0OiAnVGhlIHJpZ2h0IGVkZ2UgbWF0Y2hlcyB0aGUgb3Bwb3NpdGUgbGVmdCBlZGdlOiA1IG0hJyxcbiAgICAgICAgcmVsYXRlZFNpZGVzOiBbN10sXG4gICAgICB9LFxuICAgICAgNDoge1xuICAgICAgICB0ZXh0OiAnVG9wIGlzIDggbSwgYW5kIHRoZSB0d28gYm90dG9tIGZlZXQgYXJlIDIgbSArIDIgbSA9IDQgbS4gU28gaW5uZXIgPyA9IDggXHUyMjEyIDQgPSA0IG0hJyxcbiAgICAgICAgcmVsYXRlZFNpZGVzOiBbMCwgMiwgNl0sXG4gICAgICB9LFxuICAgIH0sXG4gICAgYm91bGRlcnM6IFtcbiAgICAgIHsgY29sOiA0LCByb3c6IDQsIHZhcmlhbnQ6IDAgfSxcbiAgICAgIHsgY29sOiA1LCByb3c6IDUsIHZhcmlhbnQ6IDEgfSxcbiAgICBdLFxuICAgIHNoZWVwOiBbXG4gICAgICB7IHg6IDIuMCwgeTogMi41IH0sXG4gICAgICB7IHg6IDUuMCwgeTogMi40IH0sXG4gICAgICB7IHg6IDguMCwgeTogMi42IH0sXG4gICAgICB7IHg6IDIuMCwgeTogNS4wIH0sXG4gICAgICB7IHg6IDguMCwgeTogNS4wIH0sXG4gICAgXSxcbiAgICBjb2xsaWVJbnRybzogJ1x1RDgzRFx1REMzRSBUd28gc2lkZXMgYXJlIG1pc3NpbmchIFVzZSBvcHBvc2l0ZSBzaWRlcyAmIHRyeSBwdWxsaW5nIHRoZSBNZWFzdXJpbmcgUm9wZSBhY3Jvc3MgdGhlIGJvdWxkZXJzLicsXG4gICAgdmljdG9yeURlZHVjdGlvbjogJ01pc3Npbmcgc2lkZXM6IFJpZ2h0ID0gNSBtLCBDZW50ZXIgTm90Y2ggPSA4IFx1MjIxMiAyIFx1MjIxMiAyID0gNCBtIFx1MjcxMycsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnR3JhbmQgU2FuY3R1YXJ5JyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBwdXp6bGUgd2l0aCBzdGVwcGVkIGNvcm5lcnMnLFxuICAgIGdyaWRDb2xzOiAxMixcbiAgICBncmlkUm93czogOCxcbiAgICAvLyBUL1N0ZXBwZWQgc2hhcGU6XG4gICAgLy8gKDQsMSktPig4LDEpIFs0XSwgKDgsMSktPig4LDMpIFsyXSwgKDgsMyktPigxMSwzKSBbM10sICgxMSwzKS0+KDExLDYpIFszXSxcbiAgICAvLyAoMTEsNiktPigyLDYpIFs/OV0sICgyLDYpLT4oMiwzKSBbM10sICgyLDMpLT4oNCwzKSBbMl0sICg0LDMpLT4oNCwxKSBbPzJdXG4gICAgLy8gVG90YWwgPSA0KzIrMyszKzkrMysyKzIgPSAyOCBtXG4gICAgdmVydGljZXM6IFtcbiAgICAgIHsgeDogNCwgeTogMSB9LFxuICAgICAgeyB4OiA4LCB5OiAxIH0sXG4gICAgICB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIHsgeDogMTEsIHk6IDMgfSxcbiAgICAgIHsgeDogMTEsIHk6IDYgfSxcbiAgICAgIHsgeDogMiwgeTogNiB9LFxuICAgICAgeyB4OiAyLCB5OiAzIH0sXG4gICAgICB7IHg6IDQsIHk6IDMgfSxcbiAgICBdLFxuICAgIG1pc3NpbmdTaWRlSW5kaWNlczogWzQsIDddLFxuICAgIGRlZHVjdGlvbkhpbnRzOiB7XG4gICAgICA0OiB7XG4gICAgICAgIHRleHQ6ICdBZGQgYWxsIHRvcCBob3Jpem9udGFsIHN0ZXBzOiAyIG0gKyA0IG0gKyAzIG0gPSA5IG0gZm9yIHRoZSBib3R0b20gZWRnZSEnLFxuICAgICAgICByZWxhdGVkU2lkZXM6IFswLCAyLCA2XSxcbiAgICAgIH0sXG4gICAgICA3OiB7XG4gICAgICAgIHRleHQ6ICdUaGUgdXBwZXItbGVmdCBzdGVwIG1hdGNoZXMgdGhlIG9wcG9zaXRlIHVwcGVyLXJpZ2h0IHN0ZXA6IDIgbSEnLFxuICAgICAgICByZWxhdGVkU2lkZXM6IFsxXSxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBib3VsZGVyczogW1xuICAgICAgeyBjb2w6IDIsIHJvdzogMSwgdmFyaWFudDogMCB9LFxuICAgICAgeyBjb2w6IDksIHJvdzogMSwgdmFyaWFudDogMSB9LFxuICAgIF0sXG4gICAgc2hlZXA6IFtcbiAgICAgIHsgeDogNi4wLCB5OiAyLjAgfSxcbiAgICAgIHsgeDogMy4yLCB5OiA0LjUgfSxcbiAgICAgIHsgeDogNi41LCB5OiA0LjYgfSxcbiAgICAgIHsgeDogOS41LCB5OiA0LjUgfSxcbiAgICAgIHsgeDogNC44LCB5OiA1LjEgfSxcbiAgICBdLFxuICAgIGNvbGxpZUludHJvOiAnXHVEODNEXHVEQzNFIEZpbmFsIGNoYWxsZW5nZSEgQWRkIHVwIHRoZSB0b3Agc3RlcHMgdG8gZGVkdWNlIHRoZSBsb25nIGJvdHRvbSBcIj9cIiBlZGdlICgyOCBtIHRvdGFsKS4nLFxuICAgIHZpY3RvcnlEZWR1Y3Rpb246ICdNaXNzaW5nIHNpZGVzOiBCb3R0b20gPSAyICsgNCArIDMgPSA5IG0sIFVwcGVyLUxlZnQgPSAyIG0gXHUyNzEzJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBlZGdlS2V5KGF4OiBudW1iZXIsIGF5OiBudW1iZXIsIGJ4OiBudW1iZXIsIGJ5OiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoYXggPCBieCB8fCAoYXggPT09IGJ4ICYmIGF5IDwgYnkpKSB7XG4gICAgcmV0dXJuIGAke2F4fSwke2F5fS0ke2J4fSwke2J5fWA7XG4gIH1cbiAgcmV0dXJuIGAke2J4fSwke2J5fS0ke2F4fSwke2F5fWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUVkZ2VLZXkoa2V5OiBzdHJpbmcpOiBbR3JpZFBvaW50LCBHcmlkUG9pbnRdIHtcbiAgY29uc3QgW3AxLCBwMl0gPSBrZXkuc3BsaXQoJy0nKTtcbiAgY29uc3QgW2F4LCBheV0gPSBwMS5zcGxpdCgnLCcpLm1hcChOdW1iZXIpO1xuICBjb25zdCBbYngsIGJ5XSA9IHAyLnNwbGl0KCcsJykubWFwKE51bWJlcik7XG4gIHJldHVybiBbeyB4OiBheCwgeTogYXkgfSwgeyB4OiBieCwgeTogYnkgfV07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRMZXZlbFNpZGVzKGxldmVsOiBMZXZlbERlZik6IFBvbHlnb25TaWRlW10ge1xuICBjb25zdCBzaWRlczogUG9seWdvblNpZGVbXSA9IFtdO1xuICBjb25zdCBuID0gbGV2ZWwudmVydGljZXMubGVuZ3RoO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGNvbnN0IGZyb20gPSBsZXZlbC52ZXJ0aWNlc1tpXTtcbiAgICBjb25zdCB0byA9IGxldmVsLnZlcnRpY2VzWyhpICsgMSkgJSBuXTtcbiAgICBjb25zdCBsZW5ndGggPSBNYXRoLmFicyh0by54IC0gZnJvbS54KSArIE1hdGguYWJzKHRvLnkgLSBmcm9tLnkpO1xuICAgIGNvbnN0IG1pc3NpbmcgPSBsZXZlbC5taXNzaW5nU2lkZUluZGljZXMuaW5jbHVkZXMoaSk7XG4gICAgY29uc3QgaGludCA9IGxldmVsLmRlZHVjdGlvbkhpbnRzW2ldO1xuICAgIHNpZGVzLnB1c2goe1xuICAgICAgZnJvbSxcbiAgICAgIHRvLFxuICAgICAgbGVuZ3RoLFxuICAgICAgbWlzc2luZyxcbiAgICAgIGhpbnRUZXh0OiBoaW50Py50ZXh0LFxuICAgICAgcmVsYXRlZFNpZGVJbmRpY2VzOiBoaW50Py5yZWxhdGVkU2lkZXMsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuIHNpZGVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VGFyZ2V0UGVyaW1ldGVyKGxldmVsOiBMZXZlbERlZik6IG51bWJlciB7XG4gIHJldHVybiBnZXRMZXZlbFNpZGVzKGxldmVsKS5yZWR1Y2UoKHN1bSwgcykgPT4gc3VtICsgcy5sZW5ndGgsIDApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Qmx1ZXByaW50RWRnZVNldChsZXZlbDogTGV2ZWxEZWYpOiBTZXQ8c3RyaW5nPiB7XG4gIGNvbnN0IHNldCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBzaWRlcyA9IGdldExldmVsU2lkZXMobGV2ZWwpO1xuICBmb3IgKGNvbnN0IHMgb2Ygc2lkZXMpIHtcbiAgICBjb25zdCBkeCA9IE1hdGguc2lnbihzLnRvLnggLSBzLmZyb20ueCk7XG4gICAgY29uc3QgZHkgPSBNYXRoLnNpZ24ocy50by55IC0gcy5mcm9tLnkpO1xuICAgIGxldCBjeCA9IHMuZnJvbS54O1xuICAgIGxldCBjeSA9IHMuZnJvbS55O1xuICAgIGZvciAobGV0IHN0ZXAgPSAwOyBzdGVwIDwgcy5sZW5ndGg7IHN0ZXArKykge1xuICAgICAgY29uc3QgbnggPSBjeCArIGR4O1xuICAgICAgY29uc3QgbnkgPSBjeSArIGR5O1xuICAgICAgc2V0LmFkZChlZGdlS2V5KGN4LCBjeSwgbngsIG55KSk7XG4gICAgICBjeCA9IG54O1xuICAgICAgY3kgPSBueTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHNldDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNpZGVFZGdlS2V5cyhzaWRlOiBQb2x5Z29uU2lkZSk6IHN0cmluZ1tdIHtcbiAgY29uc3Qga2V5czogc3RyaW5nW10gPSBbXTtcbiAgY29uc3QgZHggPSBNYXRoLnNpZ24oc2lkZS50by54IC0gc2lkZS5mcm9tLngpO1xuICBjb25zdCBkeSA9IE1hdGguc2lnbihzaWRlLnRvLnkgLSBzaWRlLmZyb20ueSk7XG4gIGxldCBjeCA9IHNpZGUuZnJvbS54O1xuICBsZXQgY3kgPSBzaWRlLmZyb20ueTtcbiAgZm9yIChsZXQgc3RlcCA9IDA7IHN0ZXAgPCBzaWRlLmxlbmd0aDsgc3RlcCsrKSB7XG4gICAgY29uc3QgbnggPSBjeCArIGR4O1xuICAgIGNvbnN0IG55ID0gY3kgKyBkeTtcbiAgICBrZXlzLnB1c2goZWRnZUtleShjeCwgY3ksIG54LCBueSkpO1xuICAgIGN4ID0gbng7XG4gICAgY3kgPSBueTtcbiAgfVxuICByZXR1cm4ga2V5cztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUG9pbnRJblBvbHlnb24ocHg6IG51bWJlciwgcHk6IG51bWJlciwgdmVydGljZXM6IEdyaWRQb2ludFtdKTogYm9vbGVhbiB7XG4gIGxldCBpbnNpZGUgPSBmYWxzZTtcbiAgZm9yIChsZXQgaSA9IDAsIGogPSB2ZXJ0aWNlcy5sZW5ndGggLSAxOyBpIDwgdmVydGljZXMubGVuZ3RoOyBqID0gaSsrKSB7XG4gICAgY29uc3QgeGkgPSB2ZXJ0aWNlc1tpXS54O1xuICAgIGNvbnN0IHlpID0gdmVydGljZXNbaV0ueTtcbiAgICBjb25zdCB4aiA9IHZlcnRpY2VzW2pdLng7XG4gICAgY29uc3QgeWogPSB2ZXJ0aWNlc1tqXS55O1xuICAgIGNvbnN0IGludGVyc2VjdCA9ICh5aSA+IHB5KSAhPT0gKHlqID4gcHkpICYmIHB4IDwgKCh4aiAtIHhpKSAqIChweSAtIHlpKSkgLyAoeWogLSB5aSkgKyB4aTtcbiAgICBpZiAoaW50ZXJzZWN0KSBpbnNpZGUgPSAhaW5zaWRlO1xuICB9XG4gIHJldHVybiBpbnNpZGU7XG59XG5cbi8qKlxuICogQW5hbHl6ZXMgdGhlIHBsYXllcidzIHBsYWNlZCB1bml0IGZlbmNlIGVkZ2VzIGFnYWluc3QgdGhlIGxldmVsJ3MgcGVyaW1ldGVyIGdvYWwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBhbmFseXplUGxheWVyRmVuY2UocGxhY2VkRWRnZXM6IFNldDxzdHJpbmc+LCBsZXZlbDogTGV2ZWxEZWYpOiBGZW5jZUFuYWx5c2lzIHtcbiAgY29uc3QgdGFyZ2V0UGVyaW1ldGVyID0gZ2V0VGFyZ2V0UGVyaW1ldGVyKGxldmVsKTtcbiAgY29uc3QgcGxhY2VkQ291bnQgPSBwbGFjZWRFZGdlcy5zaXplO1xuICBjb25zdCByZW1haW5pbmcgPSB0YXJnZXRQZXJpbWV0ZXIgLSBwbGFjZWRDb3VudDtcbiAgY29uc3QgYmx1ZXByaW50ID0gZ2V0Qmx1ZXByaW50RWRnZVNldChsZXZlbCk7XG5cbiAgLy8gQnVpbGQgdmVydGV4IGFkamFjZW5jeSBncmFwaFxuICBjb25zdCBhZGogPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nW10+KCk7XG4gIGNvbnN0IGFkZEFkaiA9ICh1OiBzdHJpbmcsIHY6IHN0cmluZykgPT4ge1xuICAgIGNvbnN0IGxpc3QgPSBhZGouZ2V0KHUpO1xuICAgIGlmIChsaXN0KSBsaXN0LnB1c2godik7XG4gICAgZWxzZSBhZGouc2V0KHUsIFt2XSk7XG4gIH07XG5cbiAgZm9yIChjb25zdCBrZXkgb2YgcGxhY2VkRWRnZXMpIHtcbiAgICBjb25zdCBbYSwgYl0gPSBwYXJzZUVkZ2VLZXkoa2V5KTtcbiAgICBjb25zdCBhayA9IGAke2EueH0sJHthLnl9YDtcbiAgICBjb25zdCBiayA9IGAke2IueH0sJHtiLnl9YDtcbiAgICBhZGRBZGooYWssIGJrKTtcbiAgICBhZGRBZGooYmssIGFrKTtcbiAgfVxuXG4gIGNvbnN0IG9wZW5FbmRwb2ludHM6IEdyaWRQb2ludFtdID0gW107XG4gIGxldCBoYXNCcmFuY2ggPSBmYWxzZTtcbiAgZm9yIChjb25zdCBbdmssIG5laWdoYm9yc10gb2YgYWRqLmVudHJpZXMoKSkge1xuICAgIGlmIChuZWlnaGJvcnMubGVuZ3RoID09PSAxKSB7XG4gICAgICBjb25zdCBbeCwgeV0gPSB2ay5zcGxpdCgnLCcpLm1hcChOdW1iZXIpO1xuICAgICAgb3BlbkVuZHBvaW50cy5wdXNoKHsgeCwgeSB9KTtcbiAgICB9IGVsc2UgaWYgKG5laWdoYm9ycy5sZW5ndGggPiAyKSB7XG4gICAgICBoYXNCcmFuY2ggPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIC8vIENoZWNrIHNpbmdsZSBjb25uZWN0ZWQgY29tcG9uZW50XG4gIGxldCBpc1NpbmdsZUNvbXBvbmVudCA9IGZhbHNlO1xuICBpZiAoYWRqLnNpemUgPiAwKSB7XG4gICAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IHN0YXJ0ID0gYWRqLmtleXMoKS5uZXh0KCkudmFsdWUgYXMgc3RyaW5nO1xuICAgIGNvbnN0IHF1ZXVlID0gW3N0YXJ0XTtcbiAgICB2aXNpdGVkLmFkZChzdGFydCk7XG4gICAgd2hpbGUgKHF1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGN1ciA9IHF1ZXVlLnNoaWZ0KCkhO1xuICAgICAgZm9yIChjb25zdCBueHQgb2YgYWRqLmdldChjdXIpID8/IFtdKSB7XG4gICAgICAgIGlmICghdmlzaXRlZC5oYXMobnh0KSkge1xuICAgICAgICAgIHZpc2l0ZWQuYWRkKG54dCk7XG4gICAgICAgICAgcXVldWUucHVzaChueHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlzU2luZ2xlQ29tcG9uZW50ID0gdmlzaXRlZC5zaXplID09PSBhZGouc2l6ZTtcbiAgfVxuXG4gIGNvbnN0IGlzQ2xvc2VkTG9vcCA9IHBsYWNlZENvdW50ID49IDQgJiYgb3BlbkVuZHBvaW50cy5sZW5ndGggPT09IDAgJiYgIWhhc0JyYW5jaCAmJiBpc1NpbmdsZUNvbXBvbmVudDtcblxuICAvLyBUcmFjZSBsb29wIHZlcnRpY2VzIGlmIGNsb3NlZFxuICBsZXQgbG9vcFZlcnRpY2VzOiBHcmlkUG9pbnRbXSA9IFtdO1xuICBpZiAoaXNDbG9zZWRMb29wKSB7XG4gICAgY29uc3Qgc3RhcnQgPSBhZGoua2V5cygpLm5leHQoKS52YWx1ZSBhcyBzdHJpbmc7XG4gICAgbGV0IHByZXYgPSAnJztcbiAgICBsZXQgY3VyID0gc3RhcnQ7XG4gICAgZG8ge1xuICAgICAgY29uc3QgW3gsIHldID0gY3VyLnNwbGl0KCcsJykubWFwKE51bWJlcik7XG4gICAgICBsb29wVmVydGljZXMucHVzaCh7IHgsIHkgfSk7XG4gICAgICBjb25zdCBuZWlnaGJvcnMgPSBhZGouZ2V0KGN1cikgPz8gW107XG4gICAgICBjb25zdCBuZXh0ID0gbmVpZ2hib3JzWzBdID09PSBwcmV2ID8gbmVpZ2hib3JzWzFdIDogbmVpZ2hib3JzWzBdO1xuICAgICAgcHJldiA9IGN1cjtcbiAgICAgIGN1ciA9IG5leHQ7XG4gICAgfSB3aGlsZSAoY3VyICE9PSBzdGFydCAmJiBsb29wVmVydGljZXMubGVuZ3RoIDw9IHBsYWNlZENvdW50ICsgMSk7XG4gIH1cblxuICBjb25zdCBlbmNsb3Nlc0FsbFNoZWVwID1cbiAgICBpc0Nsb3NlZExvb3AgJiYgbGV2ZWwuc2hlZXAuZXZlcnkoKHMpID0+IGlzUG9pbnRJblBvbHlnb24ocy54LCBzLnksIGxvb3BWZXJ0aWNlcykpO1xuICBjb25zdCBhdm9pZHNCb3VsZGVycyA9XG4gICAgaXNDbG9zZWRMb29wICYmXG4gICAgbGV2ZWwuYm91bGRlcnMuZXZlcnkoKGIpID0+ICFpc1BvaW50SW5Qb2x5Z29uKGIuY29sICsgMC41LCBiLnJvdyArIDAuNSwgbG9vcFZlcnRpY2VzKSk7XG5cbiAgbGV0IG1hdGNoZXNCbHVlcHJpbnQgPSBwbGFjZWRDb3VudCA9PT0gYmx1ZXByaW50LnNpemU7XG4gIGlmIChtYXRjaGVzQmx1ZXByaW50KSB7XG4gICAgZm9yIChjb25zdCBrIG9mIGJsdWVwcmludCkge1xuICAgICAgaWYgKCFwbGFjZWRFZGdlcy5oYXMoaykpIHtcbiAgICAgICAgbWF0Y2hlc0JsdWVwcmludCA9IGZhbHNlO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBpc1NvbHZlZCA9XG4gICAgaXNDbG9zZWRMb29wICYmXG4gICAgcGxhY2VkQ291bnQgPT09IHRhcmdldFBlcmltZXRlciAmJlxuICAgIGVuY2xvc2VzQWxsU2hlZXAgJiZcbiAgICBhdm9pZHNCb3VsZGVycyAmJlxuICAgIChtYXRjaGVzQmx1ZXByaW50IHx8IGxldmVsLm1pc3NpbmdTaWRlSW5kaWNlcy5sZW5ndGggPiAwKTtcblxuICBpZiAoaXNTb2x2ZWQpIHtcbiAgICByZXR1cm4ge1xuICAgICAgcGxhY2VkQ291bnQsXG4gICAgICB0YXJnZXRQZXJpbWV0ZXIsXG4gICAgICByZW1haW5pbmc6IDAsXG4gICAgICBpc0Nsb3NlZExvb3AsXG4gICAgICBvcGVuRW5kcG9pbnRzLFxuICAgICAgZW5jbG9zZXNBbGxTaGVlcCxcbiAgICAgIGF2b2lkc0JvdWxkZXJzLFxuICAgICAgbWF0Y2hlc0JsdWVwcmludCxcbiAgICAgIGlzU29sdmVkOiB0cnVlLFxuICAgICAgZmVlZGJhY2tUeXBlOiAnc29sdmVkJyxcbiAgICAgIGZlZWRiYWNrTWVzc2FnZTogJ1x1RDgzRFx1REMzRSBXb29mISBXb29mISBFeGFjdCBwZXJpbWV0ZXIhIEV2ZXJ5IHNoZWVwIGlzIHNhZmVseSBlbmNsb3NlZCEnLFxuICAgIH07XG4gIH1cblxuICBpZiAoaGFzQnJhbmNoKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBsYWNlZENvdW50LFxuICAgICAgdGFyZ2V0UGVyaW1ldGVyLFxuICAgICAgcmVtYWluaW5nLFxuICAgICAgaXNDbG9zZWRMb29wLFxuICAgICAgb3BlbkVuZHBvaW50cyxcbiAgICAgIGVuY2xvc2VzQWxsU2hlZXAsXG4gICAgICBhdm9pZHNCb3VsZGVycyxcbiAgICAgIG1hdGNoZXNCbHVlcHJpbnQsXG4gICAgICBpc1NvbHZlZDogZmFsc2UsXG4gICAgICBmZWVkYmFja1R5cGU6ICdleHRyYV9icmFuY2hlcycsXG4gICAgICBmZWVkYmFja01lc3NhZ2U6ICdcdUQ4M0RcdURDM0UgUnVmZj8gVGhlcmUgaXMgYW4gZXh0cmEgZmVuY2UgYnJhbmNoISBSZW1vdmUgc3RyYXkgc2VnbWVudHMgdG8gbWFrZSBvbmUgY2xlYW4gbG9vcC4nLFxuICAgIH07XG4gIH1cblxuICBpZiAoIWlzQ2xvc2VkTG9vcCAmJiBwbGFjZWRDb3VudCA+IDApIHtcbiAgICBjb25zdCBnYXBNc2cgPVxuICAgICAgcmVtYWluaW5nIDwgMFxuICAgICAgICA/IGBcdUQ4M0RcdURDM0UgUnVmZiEgWW91IHVzZWQgJHtNYXRoLmFicyhyZW1haW5pbmcpfSBtIHRvbyBtdWNoIHdpcmUgYW5kIHN0aWxsIGhhdmUgYSBnYXAhYFxuICAgICAgICA6ICdcdUQ4M0RcdURDM0UgUnVmZiEgV2F0Y2ggb3V0XHUyMDE0dGhlcmUgaXMgYSBnYXAgaW4gdGhlIGZlbmNlIHdoZXJlIHNoZWVwIGNvdWxkIHdhbmRlciBvdXQhJztcbiAgICByZXR1cm4ge1xuICAgICAgcGxhY2VkQ291bnQsXG4gICAgICB0YXJnZXRQZXJpbWV0ZXIsXG4gICAgICByZW1haW5pbmcsXG4gICAgICBpc0Nsb3NlZExvb3AsXG4gICAgICBvcGVuRW5kcG9pbnRzLFxuICAgICAgZW5jbG9zZXNBbGxTaGVlcCxcbiAgICAgIGF2b2lkc0JvdWxkZXJzLFxuICAgICAgbWF0Y2hlc0JsdWVwcmludCxcbiAgICAgIGlzU29sdmVkOiBmYWxzZSxcbiAgICAgIGZlZWRiYWNrVHlwZTogJ2dhcCcsXG4gICAgICBmZWVkYmFja01lc3NhZ2U6IGdhcE1zZyxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGlzQ2xvc2VkTG9vcCAmJiAhZW5jbG9zZXNBbGxTaGVlcCkge1xuICAgIHJldHVybiB7XG4gICAgICBwbGFjZWRDb3VudCxcbiAgICAgIHRhcmdldFBlcmltZXRlcixcbiAgICAgIHJlbWFpbmluZyxcbiAgICAgIGlzQ2xvc2VkTG9vcCxcbiAgICAgIG9wZW5FbmRwb2ludHMsXG4gICAgICBlbmNsb3Nlc0FsbFNoZWVwLFxuICAgICAgYXZvaWRzQm91bGRlcnMsXG4gICAgICBtYXRjaGVzQmx1ZXByaW50LFxuICAgICAgaXNTb2x2ZWQ6IGZhbHNlLFxuICAgICAgZmVlZGJhY2tUeXBlOiAnc2hlZXBfb3V0c2lkZScsXG4gICAgICBmZWVkYmFja01lc3NhZ2U6ICdcdUQ4M0RcdURDM0UgQmFhISBPbmUgb3IgbW9yZSBzaGVlcCBhcmUgb3V0c2lkZSB5b3VyIGZlbmNlISBFbmNsb3NlIHRoZSB3aG9sZSBmbG9jay4nLFxuICAgIH07XG4gIH1cblxuICBpZiAoaXNDbG9zZWRMb29wICYmICFhdm9pZHNCb3VsZGVycykge1xuICAgIHJldHVybiB7XG4gICAgICBwbGFjZWRDb3VudCxcbiAgICAgIHRhcmdldFBlcmltZXRlcixcbiAgICAgIHJlbWFpbmluZyxcbiAgICAgIGlzQ2xvc2VkTG9vcCxcbiAgICAgIG9wZW5FbmRwb2ludHMsXG4gICAgICBlbmNsb3Nlc0FsbFNoZWVwLFxuICAgICAgYXZvaWRzQm91bGRlcnMsXG4gICAgICBtYXRjaGVzQmx1ZXByaW50LFxuICAgICAgaXNTb2x2ZWQ6IGZhbHNlLFxuICAgICAgZmVlZGJhY2tUeXBlOiAnYm91bGRlcl9pbnNpZGUnLFxuICAgICAgZmVlZGJhY2tNZXNzYWdlOiAnXHVEODNEXHVEQzNFIFJ1ZmYhIFJvdXRlIHRoZSBmZW5jZSBhcm91bmQgdGhlIG1vc3N5IGJvdWxkZXJzLCBub3Qgb3ZlciB0aGVtIScsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChyZW1haW5pbmcgPCAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBsYWNlZENvdW50LFxuICAgICAgdGFyZ2V0UGVyaW1ldGVyLFxuICAgICAgcmVtYWluaW5nLFxuICAgICAgaXNDbG9zZWRMb29wLFxuICAgICAgb3BlbkVuZHBvaW50cyxcbiAgICAgIGVuY2xvc2VzQWxsU2hlZXAsXG4gICAgICBhdm9pZHNCb3VsZGVycyxcbiAgICAgIG1hdGNoZXNCbHVlcHJpbnQsXG4gICAgICBpc1NvbHZlZDogZmFsc2UsXG4gICAgICBmZWVkYmFja1R5cGU6ICdvdmVyJyxcbiAgICAgIGZlZWRiYWNrTWVzc2FnZTogYFx1RDgzRFx1REMzRSBUb28gbXVjaCBmZW5jZSEgWW91IGFyZSAke01hdGguYWJzKHJlbWFpbmluZyl9IG0gb3ZlciB0aGUgJHt0YXJnZXRQZXJpbWV0ZXJ9IG0gYnVkZ2V0LmAsXG4gICAgfTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgcGxhY2VkQ291bnQsXG4gICAgdGFyZ2V0UGVyaW1ldGVyLFxuICAgIHJlbWFpbmluZyxcbiAgICBpc0Nsb3NlZExvb3AsXG4gICAgb3BlbkVuZHBvaW50cyxcbiAgICBlbmNsb3Nlc0FsbFNoZWVwLFxuICAgIGF2b2lkc0JvdWxkZXJzLFxuICAgIG1hdGNoZXNCbHVlcHJpbnQsXG4gICAgaXNTb2x2ZWQ6IGZhbHNlLFxuICAgIGZlZWRiYWNrVHlwZTogJ3VuZGVyJyxcbiAgICBmZWVkYmFja01lc3NhZ2U6IGBcdUQ4M0RcdURDM0UgQWxtb3N0ISBZb3Ugc3RpbGwgaGF2ZSAke3JlbWFpbmluZ30gbSBvZiBmZW5jZSB3aXJlIGxlZnQgdG8gbWF0Y2ggdGhlICR7dGFyZ2V0UGVyaW1ldGVyfSBtIHBhc3R1cmUuYCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFBlcmltZXRlckVxdWF0aW9uKGxldmVsOiBMZXZlbERlZik6IHN0cmluZyB7XG4gIGNvbnN0IHNpZGVzID0gZ2V0TGV2ZWxTaWRlcyhsZXZlbCk7XG4gIGNvbnN0IHN1bSA9IHNpZGVzLnJlZHVjZSgoYWNjLCBzKSA9PiBhY2MgKyBzLmxlbmd0aCwgMCk7XG4gIHJldHVybiBgJHtzaWRlcy5tYXAoKHMpID0+IHMubGVuZ3RoKS5qb2luKCcgKyAnKX0gPSAke3N1bX1cXHUwMEEwbWA7XG59XG4iLCAiY29uc3QgU1RPUkFHRV9LRVkgPSAncGVyaW1ldGVyX3BhdHJvbF9zYXZlX3YxJztcblxuZXhwb3J0IGludGVyZmFjZSBTYXZlRGF0YSB7XG4gIHNvbHZlZExldmVsczogbnVtYmVyW107XG4gIGhpZ2hlc3RVbmxvY2tlZDogbnVtYmVyO1xuICBtdXRlZDogYm9vbGVhbjtcbn1cblxuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgU2F2ZURhdGE+KCk7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNvbHZlZExldmVsczogW10sXG4gIGhpZ2hlc3RVbmxvY2tlZDogNSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gbm9ybWFsaXplU2F2ZShyYXc6IFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbCB8IHVuZGVmaW5lZCk6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIHNvbHZlZExldmVsczogW10gfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNvbHZlZExldmVsczogQXJyYXkuaXNBcnJheShyYXcuc29sdmVkTGV2ZWxzKSA/IHJhdy5zb2x2ZWRMZXZlbHMgOiBbXSxcbiAgICBoaWdoZXN0VW5sb2NrZWQ6IHR5cGVvZiByYXcuaGlnaGVzdFVubG9ja2VkID09PSAnbnVtYmVyJyA/IHJhdy5oaWdoZXN0VW5sb2NrZWQgOiA1LFxuICAgIG11dGVkOiBCb29sZWFuKHJhdy5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQ8UGFydGlhbDxTYXZlRGF0YT4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1NBVkUpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAzNTApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUodmFsKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBub3JtYWxpemVTYXZlKG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSkpO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKCFyYXcpIHJldHVybiBub3JtYWxpemVTYXZlKG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSkpO1xuICAgIHJldHVybiBub3JtYWxpemVTYXZlKEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPik7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBub3JtYWxpemVTYXZlKG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSkpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY29weSA9IG5vcm1hbGl6ZVNhdmUoZGF0YSk7XG4gIG1lbW9yeVN0b3JlLnNldChTVE9SQUdFX0tFWSwgY29weSk7XG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY29weSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShjb3B5KSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2sgYWxyZWFkeSBzYXZlZCBpbiBtZW1vcnlTdG9yZVxuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IExFVkVMUywgZm9ybWF0UGVyaW1ldGVyRXF1YXRpb24gfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7IEZlbmNlQW5hbHlzaXMsIExldmVsRGVmLCBUb29sTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJRXZlbnRzIHtcbiAgc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIHNldFRvb2w6IChtb2RlOiBUb29sTW9kZSkgPT4gdm9pZDtcbiAgdG9nZ2xlQmx1ZXByaW50OiAoKSA9PiB2b2lkO1xuICBoaW50OiAoKSA9PiB2b2lkO1xuICB1bmRvOiAoKSA9PiB2b2lkO1xuICBjbGVhcjogKCkgPT4gdm9pZDtcbiAgY2hlY2s6ICgpID0+IHZvaWQ7XG4gIG5leHRMZXZlbDogKCkgPT4gdm9pZDtcbiAgcmVwbGF5TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIHNlbGVjdExldmVsOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgdG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSBleHRlbmRzIEV2ZW50RW1pdHRlcjxVSUV2ZW50cz4ge1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQ29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKSE7XG4gIHByaXZhdGUgaHVkT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBodWRMZXZlbE51bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbnVtJykhO1xuICBwcml2YXRlIGh1ZExldmVsTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtbmFtZScpITtcbiAgcHJpdmF0ZSBodWRQbGFjZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBsYWNlZCcpITtcbiAgcHJpdmF0ZSBodWRSZW1haW5pbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlbWFpbmluZycpITtcbiAgcHJpdmF0ZSBodWRNZXRlckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1ldGVyLWZpbGwnKSE7XG4gIHByaXZhdGUgY29sbGllQnViYmxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbGxpZS1idWJibGUnKSE7XG5cbiAgcHJpdmF0ZSBidG5Ub29sRmVuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvb2wtZmVuY2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub29sUm9wZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9vbC1yb3BlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQmx1ZXByaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ibHVlcHJpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVW5kbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdW5kbycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNsZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNoZWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jaGVjaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmljdG9yeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgdmljdG9yeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgdmljdG9yeVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3VidGl0bGUnKSE7XG4gIHByaXZhdGUgdmljdG9yeUVxdWF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktZXF1YXRpb24nKSE7XG4gIHByaXZhdGUgdmljdG9yeURlZHVjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LWRlZHVjdGlvbicpITtcbiAgcHJpdmF0ZSBidG5SZXBsYXlMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsZXZlbHNNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbHMtbW9kYWwnKSE7XG4gIHByaXZhdGUgbGV2ZWxHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWdyaWQnKSE7XG4gIHByaXZhdGUgYnRuQ2xvc2VMZXZlbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWxldmVscycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc29sdmVkTGV2ZWxzOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIGN1cnJlbnRMZXZlbEluZGV4ID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlQ29weSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID8/IGZhbHNlO1xuICAgIGlmIChpc1RvdWNoKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHNIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RhcCBvciBkcmFnIGdyaWQgZWRnZXMgdG8gYnVpbGQgZmVuY2VzIFx1MjAyMiBUYXAgUm9wZSB0byBtZWFzdXJlJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9XG4gICAgICAgICdDbGljayBvciBkcmFnIGdyaWQgZWRnZXMgdG8gYnVpbGQgZmVuY2VzIFx1MjAyMiBSIGZvciBNZWFzdXJpbmcgUm9wZSc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3N0YXJ0JykpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkgJiYgIXRoaXMuYnRuU3RhcnQuZGlzYWJsZWQpIHtcbiAgICAgICAgdGhpcy5lbWl0KCdzdGFydCcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Ub29sRmVuY2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3NldFRvb2wnLCAnZmVuY2UnKSk7XG4gICAgdGhpcy5idG5Ub29sUm9wZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgnc2V0VG9vbCcsICdyb3BlJykpO1xuICAgIHRoaXMuYnRuQmx1ZXByaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCd0b2dnbGVCbHVlcHJpbnQnKSk7XG4gICAgdGhpcy5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdoaW50JykpO1xuICAgIHRoaXMuYnRuVW5kby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuZW1pdCgndW5kbycpKTtcbiAgICB0aGlzLmJ0bkNsZWFyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdjbGVhcicpKTtcbiAgICB0aGlzLmJ0bkNoZWNrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5lbWl0KCdjaGVjaycpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmVtaXQoJ3RvZ2dsZU11dGUnKSk7XG5cbiAgICB0aGlzLmJ0blJlcGxheUxldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlVmljdG9yeSgpO1xuICAgICAgdGhpcy5lbWl0KCdyZXBsYXlMZXZlbCcpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuTmV4dExldmVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlVmljdG9yeSgpO1xuICAgICAgdGhpcy5lbWl0KCduZXh0TGV2ZWwnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGV2ZWxzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuTGV2ZWxzTW9kYWwoKSk7XG4gICAgdGhpcy5idG5DbG9zZUxldmVscy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VMZXZlbHNNb2RhbCgpKTtcbiAgICB0aGlzLmxldmVsc01vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5sZXZlbHNNb2RhbCkgdGhpcy5jbG9zZUxldmVsc01vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBQYXRyb2whJztcbiAgfVxuXG4gIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNldExldmVsSW5mbyhpbmRleDogbnVtYmVyLCBsZXZlbDogTGV2ZWxEZWYsIHNvbHZlZExldmVsczogbnVtYmVyW10pOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID0gaW5kZXg7XG4gICAgdGhpcy5zb2x2ZWRMZXZlbHMgPSBzb2x2ZWRMZXZlbHM7XG4gICAgdGhpcy5odWRMZXZlbE51bS50ZXh0Q29udGVudCA9IGBQYXN0dXJlICR7aW5kZXggKyAxfS8ke0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZExldmVsTmFtZS50ZXh0Q29udGVudCA9IGxldmVsLm5hbWU7XG4gICAgdGhpcy5zZXRDb2xsaWVNZXNzYWdlKGxldmVsLmNvbGxpZUludHJvLCAnbm9ybWFsJyk7XG4gIH1cblxuICB1cGRhdGVQZXJpbWV0ZXJNZXRlcihhbmFseXNpczogRmVuY2VBbmFseXNpcyk6IHZvaWQge1xuICAgIGNvbnN0IHsgcGxhY2VkQ291bnQsIHRhcmdldFBlcmltZXRlciwgcmVtYWluaW5nIH0gPSBhbmFseXNpcztcbiAgICB0aGlzLmh1ZFBsYWNlZC50ZXh0Q29udGVudCA9IGAke3BsYWNlZENvdW50fSAvICR7dGFyZ2V0UGVyaW1ldGVyfSBtYDtcbiAgICB0aGlzLmh1ZFBsYWNlZC5jbGFzc0xpc3QucmVtb3ZlKCdleGFjdCcsICdvdmVyJyk7XG4gICAgdGhpcy5odWRSZW1haW5pbmcuY2xhc3NMaXN0LnJlbW92ZSgnZXhhY3QnLCAnb3ZlcicpO1xuICAgIHRoaXMuaHVkTWV0ZXJGaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ292ZXInKTtcblxuICAgIGlmIChyZW1haW5pbmcgPT09IDApIHtcbiAgICAgIHRoaXMuaHVkUGxhY2VkLmNsYXNzTGlzdC5hZGQoJ2V4YWN0Jyk7XG4gICAgICB0aGlzLmh1ZFJlbWFpbmluZy5jbGFzc0xpc3QuYWRkKCdleGFjdCcpO1xuICAgICAgdGhpcy5odWRSZW1haW5pbmcudGV4dENvbnRlbnQgPSAnMCBtIGxlZnQgXHUyNzEzJztcbiAgICB9IGVsc2UgaWYgKHJlbWFpbmluZyA8IDApIHtcbiAgICAgIHRoaXMuaHVkUGxhY2VkLmNsYXNzTGlzdC5hZGQoJ292ZXInKTtcbiAgICAgIHRoaXMuaHVkUmVtYWluaW5nLmNsYXNzTGlzdC5hZGQoJ292ZXInKTtcbiAgICAgIHRoaXMuaHVkTWV0ZXJGaWxsLmNsYXNzTGlzdC5hZGQoJ292ZXInKTtcbiAgICAgIHRoaXMuaHVkUmVtYWluaW5nLnRleHRDb250ZW50ID0gYCR7TWF0aC5hYnMocmVtYWluaW5nKX0gbSBvdmVyIWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkUmVtYWluaW5nLnRleHRDb250ZW50ID0gYCR7cmVtYWluaW5nfSBtIGxlZnRgO1xuICAgIH1cblxuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgocGxhY2VkQ291bnQgLyBNYXRoLm1heCgxLCB0YXJnZXRQZXJpbWV0ZXIpKSAqIDEwMCkpO1xuICAgIHRoaXMuaHVkTWV0ZXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICB9XG5cbiAgc2V0VG9vbE1vZGUobW9kZTogVG9vbE1vZGUpOiB2b2lkIHtcbiAgICBpZiAobW9kZSA9PT0gJ2ZlbmNlJykge1xuICAgICAgdGhpcy5idG5Ub29sRmVuY2UuY2xhc3NMaXN0LmFkZCgnYWN0aXZlLXRvb2wnKTtcbiAgICAgIHRoaXMuYnRuVG9vbEZlbmNlLmNsYXNzTGlzdC5yZW1vdmUoJ3NlY29uZGFyeScpO1xuICAgICAgdGhpcy5idG5Ub29sUm9wZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUtdG9vbCcpO1xuICAgICAgdGhpcy5idG5Ub29sUm9wZS5jbGFzc0xpc3QuYWRkKCdzZWNvbmRhcnknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5Ub29sUm9wZS5jbGFzc0xpc3QuYWRkKCdhY3RpdmUtdG9vbCcpO1xuICAgICAgdGhpcy5idG5Ub29sUm9wZS5jbGFzc0xpc3QucmVtb3ZlKCdzZWNvbmRhcnknKTtcbiAgICAgIHRoaXMuYnRuVG9vbEZlbmNlLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZS10b29sJyk7XG4gICAgICB0aGlzLmJ0blRvb2xGZW5jZS5jbGFzc0xpc3QuYWRkKCdzZWNvbmRhcnknKTtcbiAgICB9XG4gIH1cblxuICBzZXRCbHVlcHJpbnRWaXNpYmxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bkJsdWVwcmludC50ZXh0Q29udGVudCA9IHZpc2libGUgPyAnXHVEODNEXHVEQ0QwIEdyaWQ6IE9uJyA6ICdcdUQ4M0RcdURDRDAgR3JpZDogT2ZmJztcbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHNldENvbGxpZU1lc3NhZ2UodGV4dDogc3RyaW5nLCB0b25lOiAnbm9ybWFsJyB8ICdzdWNjZXNzJyB8ICdhbGVydCcgPSAnbm9ybWFsJyk6IHZvaWQge1xuICAgIHRoaXMuY29sbGllQnViYmxlLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmNvbGxpZUJ1YmJsZS5jbGFzc0xpc3QucmVtb3ZlKCdzdWNjZXNzJywgJ2FsZXJ0Jyk7XG4gICAgaWYgKHRvbmUgPT09ICdzdWNjZXNzJykgdGhpcy5jb2xsaWVCdWJibGUuY2xhc3NMaXN0LmFkZCgnc3VjY2VzcycpO1xuICAgIGVsc2UgaWYgKHRvbmUgPT09ICdhbGVydCcpIHRoaXMuY29sbGllQnViYmxlLmNsYXNzTGlzdC5hZGQoJ2FsZXJ0Jyk7XG4gIH1cblxuICBzaG93VmljdG9yeShsZXZlbEluZGV4OiBudW1iZXIsIGxldmVsOiBMZXZlbERlZiwgc29sdmVkTGV2ZWxzOiBudW1iZXJbXSk6IHZvaWQge1xuICAgIHRoaXMuc29sdmVkTGV2ZWxzID0gc29sdmVkTGV2ZWxzO1xuICAgIGNvbnN0IGlzTGFzdCA9IGxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgdGhpcy52aWN0b3J5VGl0bGUudGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnU2FuY3R1YXJ5IENvbXBsZXRlIScgOiBgUGFzdHVyZSAke2xldmVsLmlkfSBTZWN1cmVkIWA7XG4gICAgdGhpcy52aWN0b3J5U3VidGl0bGUudGV4dENvbnRlbnQgPSBpc0xhc3RcbiAgICAgID8gJ1lvdSBtYXN0ZXJlZCBwZXJpbWV0ZXIgJiBtaXNzaW5nIHNpZGUgbGVuZ3RocyBhY3Jvc3MgYWxsIDYgcGFzdHVyZXMhJ1xuICAgICAgOiBgJHtsZXZlbC5uYW1lfSBpcyBmZW5jZWQgd2l0aCBleGFjdCBwZXJpbWV0ZXJcdTIwMTRldmVyeSBzaGVlcCBpcyBzYWZlIWA7XG4gICAgdGhpcy52aWN0b3J5RXF1YXRpb24udGV4dENvbnRlbnQgPSBgUGVyaW1ldGVyID0gJHtmb3JtYXRQZXJpbWV0ZXJFcXVhdGlvbihsZXZlbCl9YDtcbiAgICBpZiAobGV2ZWwudmljdG9yeURlZHVjdGlvbikge1xuICAgICAgdGhpcy52aWN0b3J5RGVkdWN0aW9uLnRleHRDb250ZW50ID0gbGV2ZWwudmljdG9yeURlZHVjdGlvbjtcbiAgICAgIHRoaXMudmljdG9yeURlZHVjdGlvbi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52aWN0b3J5RGVkdWN0aW9uLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgICB0aGlzLmJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdQbGF5IEZyb20gUGFzdHVyZSAxJyA6ICdOZXh0IFBhc3R1cmUgXHUyMTkyJztcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGhpZGVWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTGV2ZWxzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNvbnN0IHNvbHZlZCA9IHRoaXMuc29sdmVkTGV2ZWxzLmluY2x1ZGVzKGx2bC5pZCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBpZHggPT09IHRoaXMuY3VycmVudExldmVsSW5kZXg7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHdvb2QtYnRuIGxldmVsLXBpY2stYnRuICR7aXNDdXJyZW50ID8gJ2FjdGl2ZS10b29sJyA6ICdzZWNvbmRhcnknfWA7XG4gICAgICBjb25zdCBiYWRnZSA9IHNvbHZlZCA/ICdcdTI2MDUgJyA6ICcnO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3Bhbj4ke2JhZGdlfVBhc3R1cmUgJHtsdmwuaWR9PC9zcGFuPjxzcGFuIGNsYXNzPVwibGV2ZWwtcGljay1zdWJcIj4ke2x2bC5uYW1lfTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNsb3NlTGV2ZWxzTW9kYWwoKTtcbiAgICAgICAgdGhpcy5lbWl0KCdzZWxlY3RMZXZlbCcsIGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubGV2ZWxHcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIGNsb3NlTGV2ZWxzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbHNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxNQUFNO0FBQzdCLGFBQUssS0FBSztBQUNWLGFBQUssVUFBVTtBQUNmLGFBQUssT0FBTyxRQUFRO0FBQUEsTUFDdEI7QUFhQSxlQUFTLFlBQVksU0FBUyxPQUFPLElBQUksU0FBUyxNQUFNO0FBQ3RELFlBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsZ0JBQU0sSUFBSSxVQUFVLGlDQUFpQztBQUFBLFFBQ3ZEO0FBRUEsWUFBSSxXQUFXLElBQUksR0FBRyxJQUFJLFdBQVcsU0FBUyxJQUFJLEdBQzlDLE1BQU0sU0FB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SUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLElBQ2pCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULFVBQVUsQ0FBQyxTQUFzQjtBQUMvQix1Q0FBK0IsSUFBSTtBQUNuQyxhQUFLLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDdkQsWUFBRSxlQUFlO0FBQUEsUUFDbkIsQ0FBQztBQUVELGFBQUssUUFBUSxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDbEQsWUFBRSxlQUFlO0FBQUEsUUFDbkIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxTQUFTO0FBQUEsRUFDOUI7QUFFQSxNQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
