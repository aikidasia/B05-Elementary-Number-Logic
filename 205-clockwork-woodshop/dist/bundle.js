// src/main.ts
import * as THREE5 from "three";

// src/audio.ts
var SFX_FILES = {
  wood_pick: "assets/audio/wood_pick.wav",
  wood_snap: "assets/audio/wood_snap.wav",
  wood_rotate: "assets/audio/wood_rotate.wav",
  wood_flip: "assets/audio/wood_flip.wav",
  block_place: "assets/audio/block_place.wav",
  block_wobble: "assets/audio/block_wobble.wav",
  celebrate: "assets/audio/celebrate.wav",
  gear_unlock: "assets/audio/gear_unlock.wav",
  ui_click: "assets/audio/ui_click.wav"
};
var WorkshopAudio = class {
  ctx = null;
  masterGain = null;
  sfxBuffers = /* @__PURE__ */ new Map();
  bgmEl = null;
  unlocked = false;
  muted = false;
  loadingStarted = false;
  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }
  isMuted() {
    return this.muted;
  }
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
      });
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadSfx();
    }
    if (!this.bgmEl) {
      const audio = new Audio("assets/audio/bgm_woodshop.mp3");
      audio.loop = true;
      audio.volume = this.muted ? 0 : 0.28;
      this.bgmEl = audio;
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
  }
  async preloadSfx() {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES);
    await Promise.all(
      entries.map(async ([name, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.sfxBuffers.set(name, decoded);
        } catch {
        }
      })
    );
  }
  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : 0.85;
    }
    if (this.bgmEl) {
      this.bgmEl.volume = muted ? 0 : 0.28;
      if (muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
  }
  play(name, volume = 0.85, pitchJitter = 0.04) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const buf = this.sfxBuffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.masterGain);
      src.start();
    } catch {
    }
  }
};

// src/mosaicMode.ts
import * as THREE from "three";

// src/puzzles.ts
var TRI_H = Math.sqrt(3) / 2;
var COLORS = {
  crimson: 15877704,
  cobalt: 3903210,
  sunshine: 16763938,
  forest: 3455076,
  tangerine: 16745523,
  plum: 10900136,
  beech: 15454375
};
var SHAPE_2D_SPECS = {
  eq_triangle: {
    type: "eq_triangle",
    label: "Triangle",
    attributes: "3 equal sides \u2022 3 corners",
    vertices: [
      [0, -2 * TRI_H / 3],
      [0.5, TRI_H / 3],
      [-0.5, TRI_H / 3]
    ],
    symmetryDeg: 120,
    flipInvariant: true,
    defaultColor: COLORS.forest
  },
  rhombus: {
    type: "rhombus",
    label: "Rhombus",
    attributes: "4 equal sides \u2022 2 sharp & 2 wide corners",
    vertices: [
      [-TRI_H, 0],
      [0, -0.5],
      [TRI_H, 0],
      [0, 0.5]
    ],
    symmetryDeg: 180,
    flipInvariant: true,
    defaultColor: COLORS.cobalt
  },
  trapezoid: {
    type: "trapezoid",
    label: "Trapezoid",
    attributes: "4 sides \u2022 1 long base & 1 short top",
    vertices: [
      [-1, TRI_H / 2],
      [1, TRI_H / 2],
      [0.5, -TRI_H / 2],
      [-0.5, -TRI_H / 2]
    ],
    symmetryDeg: 360,
    flipInvariant: true,
    defaultColor: COLORS.crimson
  },
  hexagon: {
    type: "hexagon",
    label: "Hexagon",
    attributes: "6 equal sides \u2022 6 corners",
    vertices: [
      [1, 0],
      [0.5, TRI_H],
      [-0.5, TRI_H],
      [-1, 0],
      [-0.5, -TRI_H],
      [0.5, -TRI_H]
    ],
    symmetryDeg: 60,
    flipInvariant: true,
    defaultColor: COLORS.sunshine
  },
  square: {
    type: "square",
    label: "Square",
    attributes: "4 equal sides \u2022 4 square corners",
    vertices: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5]
    ],
    symmetryDeg: 90,
    flipInvariant: true,
    defaultColor: COLORS.tangerine
  },
  right_triangle: {
    type: "right_triangle",
    label: "Right Triangle",
    attributes: "3 sides \u2022 1 square L-corner",
    vertices: [
      [-0.5, 0.5],
      [0.5, 0.5],
      [-0.5, -0.5]
    ],
    symmetryDeg: 360,
    flipInvariant: false,
    defaultColor: COLORS.crimson
  }
};
var SOLID_3D_SPECS = {
  cube: {
    type: "cube",
    label: "Cube",
    flatAttributes: "6 flat square faces \u2014 stacks great!",
    curvedWarning: "Balanced on a corner! Set flat face down.",
    width: 1,
    height: 1,
    depth: 1,
    canSupportOnTop: true,
    hasCurvedOrPointyMode: true,
    uprightLabel: "Flat Face Down",
    tippedLabel: "Tipped on Corner",
    defaultColor: COLORS.crimson
  },
  rect_prism: {
    type: "rect_prism",
    label: "Prism Beam",
    flatAttributes: "6 flat rectangular faces \u2014 sturdy bridge!",
    curvedWarning: "Tipped on edge! Lay flat face down.",
    width: 2.2,
    height: 0.72,
    depth: 1,
    canSupportOnTop: true,
    hasCurvedOrPointyMode: true,
    uprightLabel: "Flat Base Down",
    tippedLabel: "Tipped on Edge",
    defaultColor: COLORS.cobalt
  },
  cylinder: {
    type: "cylinder",
    label: "Cylinder",
    flatAttributes: "2 flat circular bases \u2014 stands & stacks!",
    curvedWarning: "Curved side rolls! Turn flat circle base down.",
    width: 0.96,
    height: 1.05,
    depth: 0.96,
    canSupportOnTop: true,
    hasCurvedOrPointyMode: true,
    uprightLabel: "Flat Circle Down",
    tippedLabel: "Curved Side (Rolls!)",
    defaultColor: COLORS.sunshine
  },
  cone: {
    type: "cone",
    label: "Cone",
    flatAttributes: "1 flat circle base & 1 pointy tip \u2014 top roof!",
    curvedWarning: "Curved cone side rolls! Turn flat circle base down.",
    width: 1.04,
    height: 1.15,
    depth: 1.04,
    canSupportOnTop: false,
    hasCurvedOrPointyMode: true,
    uprightLabel: "Flat Base Down",
    tippedLabel: "Curved Side (Rolls!)",
    defaultColor: COLORS.forest
  },
  tri_prism: {
    type: "tri_prism",
    label: "Roof Prism",
    flatAttributes: "Flat bottom base & sloped roof \u2014 top piece!",
    curvedWarning: "Roof ridge wobbles! Turn flat bottom down.",
    width: 2.2,
    height: 0.95,
    depth: 1,
    canSupportOnTop: false,
    hasCurvedOrPointyMode: true,
    uprightLabel: "Flat Base Down",
    tippedLabel: "Upside-Down Ridge",
    defaultColor: COLORS.tangerine
  }
};
var MOSAIC_PUZZLES = [
  {
    id: "mosaic_star",
    mode: "mosaic",
    name: "Brass Star",
    subtitle: "2 Trapezoids make a Hexagon! Add 3 Triangles for star points.",
    mathTip: "2 Trapezoids = 1 Hexagon!",
    rotStepDeg: 60,
    rewardGears: 3,
    slots: [
      { id: "s0", shape: "trapezoid", x: 0, z: -TRI_H / 2, rotDeg: 0, color: COLORS.crimson },
      { id: "s1", shape: "trapezoid", x: 0, z: TRI_H / 2, rotDeg: 180, color: COLORS.crimson },
      { id: "s2", shape: "eq_triangle", x: 0, z: -TRI_H - TRI_H / 3, rotDeg: 0, color: COLORS.sunshine },
      { id: "s3", shape: "eq_triangle", x: 1, z: 2 * TRI_H / 3, rotDeg: 240, color: COLORS.forest },
      { id: "s4", shape: "eq_triangle", x: -1, z: 2 * TRI_H / 3, rotDeg: 120, color: COLORS.cobalt }
    ]
  },
  {
    id: "mosaic_bird",
    mode: "mosaic",
    name: "Clockwork Bird",
    subtitle: "Compose a Hexagon body, Trapezoid tail, Rhombus wings & Triangle head!",
    mathTip: "Match 60\xB0 & 120\xB0 corners to fit!",
    rotStepDeg: 60,
    rewardGears: 3,
    slots: [
      { id: "b0", shape: "hexagon", x: 0, z: 0, rotDeg: 0, color: COLORS.sunshine },
      { id: "b1", shape: "eq_triangle", x: 1, z: -2 * TRI_H / 3, rotDeg: 300, color: COLORS.forest },
      { id: "b2", shape: "eq_triangle", x: 1.5, z: -TRI_H / 3, rotDeg: 240, color: COLORS.tangerine },
      { id: "b3", shape: "trapezoid", x: -1.25, z: TRI_H / 2, rotDeg: 120, color: COLORS.crimson },
      { id: "b4", shape: "rhombus", x: 0, z: -TRI_H - 0.5, rotDeg: 90, color: COLORS.cobalt },
      { id: "b5", shape: "eq_triangle", x: 0, z: TRI_H + TRI_H / 3, rotDeg: 180, color: COLORS.forest }
    ]
  },
  {
    id: "mosaic_train",
    mode: "mosaic",
    name: "Toy Train",
    subtitle: "Snap Squares, Right Triangles & a Hexagon wheel! Try Flip (F) too.",
    mathTip: "Squares have 4 right corners!",
    rotStepDeg: 45,
    rewardGears: 4,
    slots: [
      { id: "t0", shape: "square", x: -0.5, z: 0, rotDeg: 0, color: COLORS.cobalt },
      { id: "t1", shape: "square", x: 0.5, z: 0, rotDeg: 0, color: COLORS.crimson },
      { id: "t2", shape: "right_triangle", x: 1.5, z: 0, rotDeg: 0, flipped: false, color: COLORS.sunshine },
      { id: "t3", shape: "right_triangle", x: -0.5, z: -1, rotDeg: 0, flipped: true, color: COLORS.forest },
      { id: "t4", shape: "square", x: 0.5, z: -1, rotDeg: 0, color: COLORS.tangerine }
    ]
  },
  {
    id: "mosaic_owl",
    mode: "mosaic",
    name: "Wooden Owl",
    subtitle: "Build a wise owl using 2 Trapezoids, 2 Rhombuses, a Hexagon & Triangles!",
    mathTip: "Combine shapes to make bigger shapes!",
    rotStepDeg: 60,
    rewardGears: 4,
    slots: [
      { id: "o0", shape: "hexagon", x: 0, z: -TRI_H, rotDeg: 0, color: COLORS.sunshine },
      { id: "o1", shape: "trapezoid", x: 0, z: TRI_H / 2, rotDeg: 0, color: COLORS.crimson },
      { id: "o2", shape: "trapezoid", x: 0, z: 3 * TRI_H / 2, rotDeg: 180, color: COLORS.tangerine },
      { id: "o3", shape: "eq_triangle", x: -1, z: -TRI_H - 2 * TRI_H / 3, rotDeg: 60, color: COLORS.forest },
      { id: "o4", shape: "eq_triangle", x: 1, z: -TRI_H - 2 * TRI_H / 3, rotDeg: 300, color: COLORS.forest },
      { id: "o5", shape: "rhombus", x: -1.5, z: TRI_H, rotDeg: 90, color: COLORS.cobalt },
      { id: "o6", shape: "rhombus", x: 1.5, z: TRI_H, rotDeg: 90, color: COLORS.cobalt }
    ]
  }
];
var TOWER_PUZZLES = [
  {
    id: "tower_lighthouse",
    mode: "tower",
    name: "Toy Lighthouse",
    subtitle: "Stack Cylinders on flat circular bases, then cap with a Cone!",
    mathTip: "Flat bases stack \u2014 curved sides roll!",
    rewardGears: 3,
    slots: [
      { id: "l0", solid: "cylinder", x: 0, baseY: 0, z: 0, layer: 0, color: COLORS.crimson },
      { id: "l1", solid: "cylinder", x: 0, baseY: 1.05, z: 0, layer: 1, color: COLORS.sunshine },
      { id: "l2", solid: "cone", x: 0, baseY: 2.1, z: 0, layer: 2, color: COLORS.cobalt }
    ]
  },
  {
    id: "tower_castle",
    mode: "tower",
    name: "Castle Gate",
    subtitle: "Set 2 Cubes as pillars, lay a flat Prism Beam, then add the Roof!",
    mathTip: "Flat faces hold heavy bridges steady!",
    rewardGears: 3,
    slots: [
      { id: "c0", solid: "cube", x: -0.62, baseY: 0, z: 0, layer: 0, color: COLORS.crimson },
      { id: "c1", solid: "cube", x: 0.62, baseY: 0, z: 0, layer: 0, color: COLORS.crimson },
      { id: "c2", solid: "rect_prism", x: 0, baseY: 1, z: 0, layer: 1, color: COLORS.cobalt },
      { id: "c3", solid: "tri_prism", x: 0, baseY: 1.72, z: 0, layer: 2, color: COLORS.tangerine }
    ]
  },
  {
    id: "tower_rocket",
    mode: "tower",
    name: "Clockwork Rocket",
    subtitle: "Start with a wide Prism base, stack Cube & Cylinder, top with a Cone!",
    mathTip: "Cones have a pointy tip \u2014 always place on top!",
    rewardGears: 4,
    slots: [
      { id: "r0", solid: "rect_prism", x: 0, baseY: 0, z: 0, layer: 0, color: COLORS.cobalt },
      { id: "r1", solid: "cube", x: 0, baseY: 0.72, z: 0, layer: 1, color: COLORS.crimson },
      { id: "r2", solid: "cylinder", x: 0, baseY: 1.72, z: 0, layer: 2, color: COLORS.sunshine },
      { id: "r3", solid: "cone", x: 0, baseY: 2.77, z: 0, layer: 3, color: COLORS.forest }
    ]
  },
  {
    id: "tower_bell",
    mode: "tower",
    name: "Grand Bell Tower",
    subtitle: "Build a tall clockwork tower with Cubes, a Beam, a Cylinder & Cone!",
    mathTip: "Check every flat face before dropping!",
    rewardGears: 5,
    slots: [
      { id: "g0", solid: "cube", x: -0.62, baseY: 0, z: 0, layer: 0, color: COLORS.cobalt },
      { id: "g1", solid: "cube", x: 0.62, baseY: 0, z: 0, layer: 0, color: COLORS.cobalt },
      { id: "g2", solid: "rect_prism", x: 0, baseY: 1, z: 0, layer: 1, color: COLORS.crimson },
      { id: "g3", solid: "cylinder", x: 0, baseY: 1.72, z: 0, layer: 2, color: COLORS.sunshine },
      { id: "g4", solid: "cone", x: 0, baseY: 2.77, z: 0, layer: 3, color: COLORS.forest }
    ]
  }
];
var ALL_PUZZLES = [...MOSAIC_PUZZLES, ...TOWER_PUZZLES];
var WORKBENCH_TOOLS = [
  {
    id: "caliper_guide",
    name: "Caliper Snap Guide",
    description: "Shows brass slot outlines and adds gentle magnetic snapping.",
    cost: 3
  },
  {
    id: "auto_align",
    name: "Auto-Align Ratchet",
    description: "Automatically turns dragged pieces to match nearby slots!",
    cost: 5
  },
  {
    id: "golden_finish",
    name: "Golden Wood Finish",
    description: "Upgrades your wooden shapes with gilded brass shimmer.",
    cost: 6
  }
];
function getPuzzleById(id) {
  return ALL_PUZZLES.find((p) => p.id === id) ?? ALL_PUZZLES[0];
}

// src/mosaicMode.ts
var PIECE_HEIGHT = 0.24;
var BOARD_OFFSET_X = -1.15;
var BOARD_OFFSET_Z = 0.15;
function buildExtrudedShapeGeometry(shapeType, thickness) {
  const spec = SHAPE_2D_SPECS[shapeType];
  const shape = new THREE.Shape();
  spec.vertices.forEach(([vx, vz], idx) => {
    const sx = vx * 0.985;
    const sz = vz * 0.985;
    if (idx === 0) shape.moveTo(sx, sz);
    else shape.lineTo(sx, sz);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2
  });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, thickness, 0);
  geo.computeVertexNormals();
  return geo;
}
function buildFlatPolygonGeometry(shapeType, scale = 0.99) {
  const spec = SHAPE_2D_SPECS[shapeType];
  const shape = new THREE.Shape();
  spec.vertices.forEach(([vx, vz], idx) => {
    if (idx === 0) shape.moveTo(vx * scale, vz * scale);
    else shape.lineTo(vx * scale, vz * scale);
  });
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(Math.PI / 2);
  return geo;
}
function buildOutlineLoop(shapeType, color) {
  const spec = SHAPE_2D_SPECS[shapeType];
  const pts = spec.vertices.map(([vx, vz]) => new THREE.Vector3(vx, 0, vz));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.72 });
  return new THREE.LineLoop(geo, mat);
}
function angleDiffMod(aDeg, bDeg, periodDeg) {
  const diff = ((aDeg - bDeg) % periodDeg + periodDeg) % periodDeg;
  return Math.min(diff, periodDeg - diff);
}
var MosaicController = class {
  group = new THREE.Group();
  textures;
  callbacks;
  puzzle = null;
  slots = [];
  pieces = [];
  selectedPiece = null;
  draggingPiece = null;
  dragOffset = new THREE.Vector3();
  hoverSlot = null;
  caliperGuide = false;
  autoAlign = false;
  goldenFinish = false;
  solved = false;
  celebrateAge = 0;
  dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.18);
  raycaster = new THREE.Raycaster();
  constructor(textures, callbacks) {
    this.textures = textures;
    this.callbacks = callbacks;
    this.group.name = "MosaicModeGroup";
  }
  setPerks(caliperGuide, autoAlign, goldenFinish) {
    this.caliperGuide = caliperGuide;
    this.autoAlign = autoAlign;
    this.goldenFinish = goldenFinish;
    this.applyPerkVisuals();
  }
  applyPerkVisuals() {
    for (const s of this.slots) {
      const mat = s.outlineLine.material;
      mat.opacity = this.caliperGuide ? 0.92 : 0.32;
      mat.color.setHex(this.caliperGuide ? 16768875 : 13609342);
    }
    for (const p of this.pieces) {
      p.material.metalness = this.goldenFinish ? 0.42 : 0.05;
      p.material.roughness = this.goldenFinish ? 0.26 : 0.42;
      p.material.emissive.setHex(this.goldenFinish ? 6045192 : 0);
      p.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
    }
  }
  loadPuzzle(puzzle) {
    this.clear();
    this.puzzle = puzzle;
    this.solved = false;
    this.celebrateAge = 0;
    const boardMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut,
      roughness: 0.48,
      metalness: 0.04
    });
    const boardPlate = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 5.4), boardMat);
    boardPlate.position.set(BOARD_OFFSET_X, 0.07, BOARD_OFFSET_Z);
    boardPlate.receiveShadow = true;
    boardPlate.castShadow = true;
    this.group.add(boardPlate);
    const brassFrameMat = new THREE.MeshStandardMaterial({
      map: this.textures.brass,
      roughness: 0.3,
      metalness: 0.82
    });
    const frameRim = new THREE.Mesh(new THREE.BoxGeometry(5.76, 0.08, 5.56), brassFrameMat);
    frameRim.position.set(BOARD_OFFSET_X, 0.04, BOARD_OFFSET_Z);
    frameRim.receiveShadow = true;
    this.group.add(frameRim);
    const trayMat = new THREE.MeshStandardMaterial({
      map: this.textures.beech,
      color: 14267266,
      roughness: 0.55
    });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 5.4), trayMat);
    tray.position.set(3.85, 0.04, BOARD_OFFSET_Z);
    tray.receiveShadow = true;
    this.group.add(tray);
    const recessMat = new THREE.MeshStandardMaterial({
      color: 15126440,
      roughness: 0.78,
      metalness: 0,
      side: THREE.DoubleSide
    });
    for (const slotDef of puzzle.slots) {
      const worldX = BOARD_OFFSET_X + slotDef.x;
      const worldZ = BOARD_OFFSET_Z + slotDef.z;
      const rotRad = -THREE.MathUtils.degToRad(slotDef.rotDeg);
      const flipScaleX = slotDef.flipped ? -1 : 1;
      const recessGeo = buildFlatPolygonGeometry(slotDef.shape, 1.005);
      const recess = new THREE.Mesh(recessGeo, recessMat);
      recess.position.set(worldX, 0.146, worldZ);
      recess.rotation.y = rotRad;
      recess.scale.x = flipScaleX;
      recess.receiveShadow = true;
      this.group.add(recess);
      const outline = buildOutlineLoop(slotDef.shape, 9394988);
      outline.position.set(worldX, 0.156, worldZ);
      outline.rotation.y = rotRad;
      outline.scale.x = flipScaleX;
      this.group.add(outline);
      const hiGeo = buildFlatPolygonGeometry(slotDef.shape, 0.98);
      const hiMat = new THREE.MeshStandardMaterial({
        color: 16769126,
        emissive: 16038210,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.65,
        roughness: 0.3,
        side: THREE.DoubleSide
      });
      const hiMesh = new THREE.Mesh(hiGeo, hiMat);
      hiMesh.position.set(worldX, 0.162, worldZ);
      hiMesh.rotation.y = rotRad;
      hiMesh.scale.x = flipScaleX;
      hiMesh.visible = false;
      this.group.add(hiMesh);
      this.slots.push({
        def: slotDef,
        worldX,
        worldZ,
        occupiedBy: null,
        outlineLine: outline,
        highlightMesh: hiMesh
      });
    }
    const cols = 2;
    const rows = Math.ceil(puzzle.slots.length / cols);
    puzzle.slots.forEach((slotDef, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const trayX = 3.05 + col * 1.65;
      const trayZ = BOARD_OFFSET_Z - (rows - 1) * 1.45 / 2 + row * 1.45;
      const geo = buildExtrudedShapeGeometry(slotDef.shape, PIECE_HEIGHT);
      const mat = new THREE.MeshStandardMaterial({
        map: this.textures.beech,
        color: slotDef.color,
        roughness: 0.42,
        metalness: 0.05
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const startRotOffset = (idx % 3 + 1) * puzzle.rotStepDeg;
      const initRot = (slotDef.rotDeg + startRotOffset) % 360;
      const initFlip = false;
      const homePos = new THREE.Vector3(trayX, 0.08, trayZ);
      mesh.position.copy(homePos);
      mesh.rotation.y = -THREE.MathUtils.degToRad(initRot);
      mesh.scale.x = initFlip ? -1 : 1;
      const piece = {
        id: `piece_${slotDef.id}`,
        shape: slotDef.shape,
        color: slotDef.color,
        mesh,
        material: mat,
        homePos,
        rotDeg: initRot,
        flipped: initFlip,
        snappedSlot: null
      };
      mesh.userData.mosaicPiece = piece;
      this.group.add(mesh);
      this.pieces.push(piece);
    });
    this.applyPerkVisuals();
    if (this.pieces.length > 0) {
      this.selectPiece(this.pieces[0]);
    }
  }
  clear() {
    this.selectedPiece = null;
    this.draggingPiece = null;
    this.hoverSlot = null;
    this.slots = [];
    this.pieces = [];
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      if (child.geometry) child.geometry.dispose();
      const mat = child.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    }
  }
  getPlacedCount() {
    return this.slots.filter((s) => s.occupiedBy !== null).length;
  }
  getTotalCount() {
    return this.slots.length;
  }
  selectPiece(piece) {
    this.selectedPiece = piece;
    for (const p of this.pieces) {
      if (p === piece && !p.snappedSlot) {
        p.material.emissive.setHex(9068048);
        p.material.emissiveIntensity = 0.35;
      } else {
        p.material.emissive.setHex(this.goldenFinish ? 6045192 : 0);
        p.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
      }
    }
    if (piece) {
      const spec = SHAPE_2D_SPECS[piece.shape];
      this.callbacks.onSelectPiece(spec.label, spec.attributes);
    }
  }
  rotateSelected(dir = 1) {
    if (this.solved || !this.puzzle) return;
    const p = this.draggingPiece ?? this.selectedPiece;
    if (!p || p.snappedSlot) return;
    p.rotDeg = (p.rotDeg + dir * this.puzzle.rotStepDeg + 360) % 360;
    p.mesh.rotation.y = -THREE.MathUtils.degToRad(p.rotDeg);
    this.callbacks.onPlaySfx("wood_rotate");
    this.updateHoverHighlight(p);
  }
  flipSelected() {
    if (this.solved) return;
    const p = this.draggingPiece ?? this.selectedPiece;
    if (!p || p.snappedSlot) return;
    p.flipped = !p.flipped;
    p.mesh.scale.x = p.flipped ? -1 : 1;
    this.callbacks.onPlaySfx("wood_flip");
    this.updateHoverHighlight(p);
  }
  showHint() {
    if (this.solved) return;
    const openSlot = this.slots.find((s) => !s.occupiedBy);
    if (!openSlot) return;
    const matchingPiece = this.pieces.find((p) => !p.snappedSlot && p.shape === openSlot.def.shape);
    if (matchingPiece) {
      this.selectPiece(matchingPiece);
      matchingPiece.rotDeg = openSlot.def.rotDeg;
      matchingPiece.flipped = Boolean(openSlot.def.flipped);
      matchingPiece.mesh.rotation.y = -THREE.MathUtils.degToRad(matchingPiece.rotDeg);
      matchingPiece.mesh.scale.x = matchingPiece.flipped ? -1 : 1;
    }
    openSlot.highlightMesh.visible = true;
    const spec = SHAPE_2D_SPECS[openSlot.def.shape];
    this.callbacks.onFeedback(`Try placing the ${spec.label} in the glowing slot!`, "info");
    setTimeout(() => {
      if (this.hoverSlot !== openSlot) openSlot.highlightMesh.visible = false;
    }, 1800);
  }
  resetPuzzle() {
    if (this.puzzle) {
      this.loadPuzzle(this.puzzle);
    }
  }
  solveInstantly() {
    if (!this.puzzle || this.solved) return;
    for (const slot of this.slots) {
      if (slot.occupiedBy) continue;
      const piece = this.pieces.find((p) => !p.snappedSlot && p.shape === slot.def.shape);
      if (!piece) continue;
      this.snapPieceToSlot(piece, slot, false);
    }
    this.checkSolved();
  }
  onPointerDown(ndc, camera) {
    if (this.solved) return false;
    this.raycaster.setFromCamera(ndc, camera);
    const meshes = this.pieces.filter((p) => !p.snappedSlot).map((p) => p.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return false;
    const piece = hits[0].object.userData.mosaicPiece;
    if (!piece || piece.snappedSlot) return false;
    this.selectPiece(piece);
    this.draggingPiece = piece;
    const hitPt = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.dragPlane, hitPt)) {
      this.dragOffset.copy(piece.mesh.position).sub(hitPt);
      this.dragOffset.y = 0;
    } else {
      this.dragOffset.set(0, 0, 0);
    }
    piece.mesh.position.y = 0.42;
    this.callbacks.onPlaySfx("wood_pick");
    return true;
  }
  onPointerMove(ndc, camera) {
    if (!this.draggingPiece) return;
    this.raycaster.setFromCamera(ndc, camera);
    const hitPt = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.dragPlane, hitPt)) {
      const nx = THREE.MathUtils.clamp(hitPt.x + this.dragOffset.x, -5.2, 5.8);
      const nz = THREE.MathUtils.clamp(hitPt.z + this.dragOffset.z, -3.5, 3.6);
      this.draggingPiece.mesh.position.set(nx, 0.42, nz);
      this.updateHoverHighlight(this.draggingPiece);
    }
  }
  onPointerUp() {
    if (!this.draggingPiece) return;
    const piece = this.draggingPiece;
    this.draggingPiece = null;
    const match = this.findMatchingSlot(piece);
    this.clearHighlights();
    if (match.slot && match.angleOk) {
      this.snapPieceToSlot(piece, match.slot, true);
      this.checkSolved();
    } else if (match.slot && !match.angleOk) {
      piece.mesh.position.y = 0.16;
      const spec = SHAPE_2D_SPECS[piece.shape];
      const msg = spec.flipInvariant ? "Close! Press Rotate (R) so the edges & corners match." : "Almost! Try Rotate (R) or Flip (F) to line up the square corner.";
      this.callbacks.onFeedback(msg, "warn");
    } else {
      if (piece.mesh.position.x < 1.8) {
        piece.mesh.position.copy(piece.homePos);
      } else {
        piece.mesh.position.y = 0.08;
      }
    }
  }
  clearHighlights() {
    for (const s of this.slots) {
      s.highlightMesh.visible = false;
    }
    this.hoverSlot = null;
  }
  isOrientationValid(piece, slot) {
    const spec = SHAPE_2D_SPECS[piece.shape];
    if (spec.flipInvariant) {
      return angleDiffMod(piece.rotDeg, slot.def.rotDeg, spec.symmetryDeg) < 12;
    }
    const targetFlip = Boolean(slot.def.flipped);
    if (piece.flipped === targetFlip) {
      return angleDiffMod(piece.rotDeg, slot.def.rotDeg, 360) < 12;
    }
    const equivRot = targetFlip ? (slot.def.rotDeg + 90) % 360 : (slot.def.rotDeg + 270) % 360;
    return angleDiffMod(piece.rotDeg, equivRot, 360) < 12;
  }
  findMatchingSlot(piece) {
    const snapRadius = this.caliperGuide ? 1.15 : 0.85;
    let bestSlot = null;
    let bestDist = Infinity;
    for (const slot of this.slots) {
      if (slot.occupiedBy) continue;
      if (slot.def.shape !== piece.shape) continue;
      const dx = piece.mesh.position.x - slot.worldX;
      const dz = piece.mesh.position.z - slot.worldZ;
      const dist = Math.hypot(dx, dz);
      if (dist < snapRadius && dist < bestDist) {
        bestDist = dist;
        bestSlot = slot;
      }
    }
    if (!bestSlot) return { slot: null, angleOk: false };
    if (this.autoAlign && !this.isOrientationValid(piece, bestSlot)) {
      piece.rotDeg = bestSlot.def.rotDeg;
      piece.flipped = Boolean(bestSlot.def.flipped);
      piece.mesh.rotation.y = -THREE.MathUtils.degToRad(piece.rotDeg);
      piece.mesh.scale.x = piece.flipped ? -1 : 1;
    }
    return { slot: bestSlot, angleOk: this.isOrientationValid(piece, bestSlot) };
  }
  updateHoverHighlight(piece) {
    this.clearHighlights();
    const match = this.findMatchingSlot(piece);
    if (match.slot && match.angleOk) {
      match.slot.highlightMesh.visible = true;
      this.hoverSlot = match.slot;
    }
  }
  snapPieceToSlot(piece, slot, playSfx) {
    slot.occupiedBy = piece;
    piece.snappedSlot = slot;
    piece.rotDeg = slot.def.rotDeg;
    piece.flipped = Boolean(slot.def.flipped);
    piece.mesh.position.set(slot.worldX, 0.145, slot.worldZ);
    piece.mesh.rotation.y = -THREE.MathUtils.degToRad(slot.def.rotDeg);
    piece.mesh.scale.x = piece.flipped ? -1 : 1;
    if (playSfx) {
      this.callbacks.onPlaySfx("wood_snap");
    }
    const placed = this.getPlacedCount();
    const total = this.getTotalCount();
    this.callbacks.onPieceSnapped(placed, total, piece.mesh.position.clone());
    const next = this.pieces.find((p) => !p.snappedSlot) ?? null;
    this.selectPiece(next);
  }
  checkSolved() {
    if (this.solved) return;
    if (this.getPlacedCount() === this.getTotalCount() && this.getTotalCount() > 0) {
      this.solved = true;
      this.celebrateAge = 0;
      this.callbacks.onPuzzleSolved(new THREE.Vector3(BOARD_OFFSET_X, 0.6, BOARD_OFFSET_Z));
    }
  }
  update(dt) {
    if (this.solved) {
      this.celebrateAge += dt;
      for (let i = 0; i < this.pieces.length; i++) {
        const p = this.pieces[i];
        const wave = Math.sin(this.celebrateAge * 5.2 + i * 0.6) * 0.08;
        p.mesh.position.y = 0.24 + Math.max(0, wave);
      }
    }
  }
};

// src/platform.ts
var STORAGE_KEY = "clockwork_woodshop_save_v1";
var memoryFallback = /* @__PURE__ */ new Map();
var DEFAULT_SAVE = {
  schemaVersion: 1,
  gears: 0,
  completedIds: [],
  unlockedTools: [],
  activeTools: {
    caliper_guide: false,
    auto_align: false,
    golden_finish: false
  },
  currentPuzzleId: "mosaic_star",
  muted: false
};
function normalizeSave(raw) {
  if (!raw || typeof raw !== "object") {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw;
  const validTools = ["caliper_guide", "auto_align", "golden_finish"];
  const unlockedTools = Array.isArray(obj.unlockedTools) ? obj.unlockedTools.filter((t) => validTools.includes(t)) : [];
  const rawActive = obj.activeTools && typeof obj.activeTools === "object" ? obj.activeTools : {};
  return {
    schemaVersion: 1,
    gears: Number.isFinite(obj.gears) && obj.gears >= 0 ? Math.floor(obj.gears) : 0,
    completedIds: Array.isArray(obj.completedIds) ? obj.completedIds.filter((s) => typeof s === "string") : [],
    unlockedTools,
    activeTools: {
      caliper_guide: Boolean(rawActive.caliper_guide) && unlockedTools.includes("caliper_guide"),
      auto_align: Boolean(rawActive.auto_align) && unlockedTools.includes("auto_align"),
      golden_finish: Boolean(rawActive.golden_finish) && unlockedTools.includes("golden_finish")
    },
    currentPuzzleId: typeof obj.currentPuzzleId === "string" ? obj.currentPuzzleId : DEFAULT_SAVE.currentPuzzleId,
    muted: Boolean(obj.muted)
  };
}
async function loadSaveData() {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const race = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 900))
      ]);
      return normalizeSave(race);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY) ?? memoryFallback.get(STORAGE_KEY);
    if (!rawStr) return structuredClone(DEFAULT_SAVE);
    return normalizeSave(JSON.parse(rawStr));
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    return mem ? normalizeSave(JSON.parse(mem)) : structuredClone(DEFAULT_SAVE);
  }
}
function persistSaveData(data) {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, data).catch(() => {
    });
    return;
  }
  const serialized = JSON.stringify(data);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
  }
}
function registerAutoSave(getSnapshot) {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: getSnapshot() }),
      { intervalMs: 12e3 }
    );
  }
  return () => {
  };
}

// src/shaderWarmup.ts
import * as THREE2 from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE2.Light) liveVisibleLights.add(obj);
  });
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE2.Light) {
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
      if (obj instanceof THREE2.Camera) return;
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
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
  }
}

// src/towerMode.ts
import * as THREE3 from "three";
import RAPIER from "@dimforge/rapier3d-compat";
var PEDESTAL_X = -1.25;
var PEDESTAL_Z = 0.1;
var PEDESTAL_TOP_Y = 0.36;
function createSolidGeometry(solid) {
  const spec = SOLID_3D_SPECS[solid];
  switch (solid) {
    case "cube":
      return new THREE3.BoxGeometry(spec.width, spec.height, spec.depth);
    case "rect_prism":
      return new THREE3.BoxGeometry(spec.width, spec.height, spec.depth);
    case "cylinder":
      return new THREE3.CylinderGeometry(spec.width * 0.5, spec.width * 0.5, spec.height, 28);
    case "cone":
      return new THREE3.ConeGeometry(spec.width * 0.5, spec.height, 28);
    case "tri_prism": {
      const shape = new THREE3.Shape();
      const hw = spec.width * 0.5;
      const hh = spec.height * 0.5;
      shape.moveTo(-hw, -hh);
      shape.lineTo(hw, -hh);
      shape.lineTo(0, hh);
      shape.closePath();
      const geo = new THREE3.ExtrudeGeometry(shape, {
        depth: spec.depth,
        bevelEnabled: false
      });
      geo.translate(0, 0, -spec.depth * 0.5);
      geo.computeVertexNormals();
      return geo;
    }
  }
}
var TowerController = class {
  group = new THREE3.Group();
  textures;
  callbacks;
  rapierReady = false;
  world = null;
  simAccum = 0;
  puzzle = null;
  slots = [];
  blocks = [];
  selectedBlock = null;
  draggingBlock = null;
  hoverSlot = null;
  caliperGuide = false;
  autoAlign = false;
  goldenFinish = false;
  solved = false;
  celebrateAge = 0;
  raycaster = new THREE3.Raycaster();
  dragPlane = new THREE3.Plane(new THREE3.Vector3(0, 0, 1), -PEDESTAL_Z);
  constructor(textures, callbacks) {
    this.textures = textures;
    this.callbacks = callbacks;
    this.group.name = "TowerModeGroup";
  }
  async initPhysics() {
    if (this.rapierReady) return;
    await RAPIER.init();
    this.rapierReady = true;
    this.rebuildPhysicsWorld();
  }
  rebuildPhysicsWorld() {
    if (!this.rapierReady) return;
    if (this.world) {
      this.world.free();
      this.world = null;
    }
    this.world = new RAPIER.World({ x: 0, y: -12.5, z: 0 });
    const floorDesc = RAPIER.ColliderDesc.cuboid(8, 0.25, 6).setTranslation(0, -0.25, 0);
    this.world.createCollider(floorDesc);
    const pedDesc = RAPIER.ColliderDesc.cuboid(1.65, PEDESTAL_TOP_Y * 0.5, 1.35).setTranslation(
      PEDESTAL_X,
      PEDESTAL_TOP_Y * 0.5,
      PEDESTAL_Z
    );
    this.world.createCollider(pedDesc);
  }
  setPerks(caliperGuide, autoAlign, goldenFinish) {
    this.caliperGuide = caliperGuide;
    this.autoAlign = autoAlign;
    this.goldenFinish = goldenFinish;
    this.applyPerkVisuals();
  }
  applyPerkVisuals() {
    for (const s of this.slots) {
      const mat = s.blueprintWire.material;
      mat.opacity = this.caliperGuide ? 0.95 : 0.58;
    }
    for (const b of this.blocks) {
      b.material.metalness = this.goldenFinish ? 0.42 : 0.05;
      b.material.roughness = this.goldenFinish ? 0.25 : 0.42;
      b.material.emissive.setHex(this.goldenFinish ? 6045192 : 0);
      b.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
    }
  }
  loadPuzzle(puzzle) {
    this.clear();
    this.rebuildPhysicsWorld();
    this.puzzle = puzzle;
    this.solved = false;
    this.celebrateAge = 0;
    const walnutMat = new THREE3.MeshStandardMaterial({
      map: this.textures.walnut,
      roughness: 0.4
    });
    const brassMat = new THREE3.MeshStandardMaterial({
      map: this.textures.brass,
      roughness: 0.26,
      metalness: 0.85
    });
    const pedBase = new THREE3.Mesh(new THREE3.BoxGeometry(3.4, PEDESTAL_TOP_Y, 2.7), walnutMat);
    pedBase.position.set(PEDESTAL_X, PEDESTAL_TOP_Y * 0.5, PEDESTAL_Z);
    pedBase.receiveShadow = true;
    pedBase.castShadow = true;
    this.group.add(pedBase);
    const pedTrim = new THREE3.Mesh(new THREE3.BoxGeometry(3.56, 0.08, 2.86), brassMat);
    pedTrim.position.set(PEDESTAL_X, 0.04, PEDESTAL_Z);
    this.group.add(pedTrim);
    const trayMat = new THREE3.MeshStandardMaterial({
      map: this.textures.beech,
      color: 14267266,
      roughness: 0.52
    });
    const shelf = new THREE3.Mesh(new THREE3.BoxGeometry(3.8, 0.1, 4.4), trayMat);
    shelf.position.set(3.45, 0.05, 0.25);
    shelf.receiveShadow = true;
    this.group.add(shelf);
    for (const slotDef of puzzle.slots) {
      const spec = SOLID_3D_SPECS[slotDef.solid];
      const worldPos = new THREE3.Vector3(
        PEDESTAL_X + slotDef.x,
        PEDESTAL_TOP_Y + slotDef.baseY + spec.height * 0.5,
        PEDESTAL_Z + slotDef.z
      );
      const solidGeo = createSolidGeometry(slotDef.solid);
      const edgesGeo = new THREE3.EdgesGeometry(solidGeo, 24);
      const wireMat = new THREE3.LineBasicMaterial({
        color: 16768890,
        transparent: true,
        opacity: 0.65
      });
      const wire = new THREE3.LineSegments(edgesGeo, wireMat);
      wire.position.copy(worldPos);
      this.group.add(wire);
      const fillMat = new THREE3.MeshStandardMaterial({
        color: 16770713,
        emissive: 14261030,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      });
      const fill = new THREE3.Mesh(solidGeo, fillMat);
      fill.position.copy(worldPos);
      fill.visible = true;
      this.group.add(fill);
      this.slots.push({
        def: slotDef,
        worldPos,
        occupiedBy: null,
        blueprintWire: wire,
        blueprintFill: fill
      });
    }
    const cols = 2;
    puzzle.slots.forEach((slotDef, idx) => {
      const spec = SOLID_3D_SPECS[slotDef.solid];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = 2.65 + col * 1.65;
      const bz = -1.1 + row * 1.48;
      const geo = createSolidGeometry(slotDef.solid);
      const mat = new THREE3.MeshStandardMaterial({
        map: this.textures.beech,
        color: slotDef.color,
        roughness: 0.4,
        metalness: 0.05
      });
      const mesh = new THREE3.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const startCurved = (slotDef.solid === "cylinder" || slotDef.solid === "cone") && idx % 2 === 0;
      const flatFaceDown = !startCurved;
      const homePos = new THREE3.Vector3(bx, 0.1 + spec.height * 0.5, bz);
      const block = {
        id: `block_${slotDef.id}`,
        solid: slotDef.solid,
        color: slotDef.color,
        mesh,
        material: mat,
        homePos,
        flatFaceDown,
        lockedSlot: null,
        fallingBody: null,
        fallingTimer: 0
      };
      this.applyBlockOrientation(block);
      mesh.position.copy(homePos);
      mesh.userData.towerBlock = block;
      this.group.add(mesh);
      this.blocks.push(block);
    });
    this.applyPerkVisuals();
    if (this.blocks.length > 0) {
      this.selectBlock(this.blocks[0]);
    }
  }
  applyBlockOrientation(block) {
    if (block.flatFaceDown) {
      block.mesh.rotation.set(0, 0, 0);
    } else {
      if (block.solid === "cylinder" || block.solid === "cone") {
        block.mesh.rotation.set(0, 0, Math.PI / 2);
      } else if (block.solid === "tri_prism") {
        block.mesh.rotation.set(0, 0, Math.PI);
      } else {
        block.mesh.rotation.set(0, 0, Math.PI / 4);
      }
    }
  }
  clear() {
    this.selectedBlock = null;
    this.draggingBlock = null;
    this.hoverSlot = null;
    this.slots = [];
    this.blocks = [];
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      if (child.geometry) child.geometry.dispose();
      const mat = child.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    }
  }
  getPlacedCount() {
    return this.slots.filter((s) => s.occupiedBy !== null).length;
  }
  getTotalCount() {
    return this.slots.length;
  }
  selectBlock(block) {
    this.selectedBlock = block;
    for (const b of this.blocks) {
      if (b === block && !b.lockedSlot) {
        b.material.emissive.setHex(9068048);
        b.material.emissiveIntensity = 0.35;
      } else {
        b.material.emissive.setHex(this.goldenFinish ? 6045192 : 0);
        b.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
      }
    }
    if (block) {
      const spec = SOLID_3D_SPECS[block.solid];
      const orient = block.flatFaceDown ? spec.uprightLabel : spec.tippedLabel;
      this.callbacks.onSelectBlock(spec.label, orient, spec.flatAttributes);
    }
  }
  toggleFaceSelected() {
    if (this.solved) return;
    const b = this.draggingBlock ?? this.selectedBlock;
    if (!b || b.lockedSlot || b.fallingBody) return;
    b.flatFaceDown = !b.flatFaceDown;
    this.applyBlockOrientation(b);
    this.callbacks.onPlaySfx("wood_rotate");
    const spec = SOLID_3D_SPECS[b.solid];
    const orient = b.flatFaceDown ? spec.uprightLabel : spec.tippedLabel;
    this.callbacks.onSelectBlock(spec.label, orient, spec.flatAttributes);
    this.callbacks.onFeedback(`${spec.label}: ${orient}`, b.flatFaceDown ? "good" : "info");
  }
  showHint() {
    if (this.solved) return;
    const openSlot = this.getNextBuildableSlots()[0];
    if (!openSlot) return;
    const matching = this.blocks.find((b) => !b.lockedSlot && !b.fallingBody && b.solid === openSlot.def.solid);
    if (matching) {
      this.selectBlock(matching);
      if (!matching.flatFaceDown) {
        matching.flatFaceDown = true;
        this.applyBlockOrientation(matching);
      }
    }
    openSlot.blueprintFill.visible = true;
    const spec = SOLID_3D_SPECS[openSlot.def.solid];
    this.callbacks.onFeedback(`Place the ${spec.label} with its flat face down!`, "info");
    setTimeout(() => {
      if (this.hoverSlot !== openSlot) openSlot.blueprintFill.visible = false;
    }, 1800);
  }
  resetPuzzle() {
    if (this.puzzle) this.loadPuzzle(this.puzzle);
  }
  solveInstantly() {
    if (!this.puzzle || this.solved) return;
    const sorted = [...this.slots].sort((a, b) => a.def.layer - b.def.layer);
    for (const slot of sorted) {
      if (slot.occupiedBy) continue;
      const block = this.blocks.find((b) => !b.lockedSlot && b.solid === slot.def.solid);
      if (!block) continue;
      block.flatFaceDown = true;
      this.applyBlockOrientation(block);
      this.lockBlockToSlot(block, slot, false);
    }
    this.checkSolved();
  }
  getNextBuildableSlots() {
    const open = this.slots.filter((s) => !s.occupiedBy);
    if (open.length === 0) return [];
    const minLayer = Math.min(...open.map((s) => s.def.layer));
    return open.filter((s) => s.def.layer === minLayer);
  }
  onPointerDown(ndc, camera) {
    if (this.solved) return false;
    this.raycaster.setFromCamera(ndc, camera);
    const meshes = this.blocks.filter((b) => !b.lockedSlot && !b.fallingBody).map((b) => b.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return false;
    const block = hits[0].object.userData.towerBlock;
    if (!block || block.lockedSlot || block.fallingBody) return false;
    this.selectBlock(block);
    this.draggingBlock = block;
    this.callbacks.onPlaySfx("wood_pick");
    return true;
  }
  onPointerMove(ndc, camera) {
    if (!this.draggingBlock) return;
    this.raycaster.setFromCamera(ndc, camera);
    const hitPt = new THREE3.Vector3();
    if (this.raycaster.ray.intersectPlane(this.dragPlane, hitPt)) {
      const x = THREE3.MathUtils.clamp(hitPt.x, -4.4, 5.2);
      const y = THREE3.MathUtils.clamp(hitPt.y, 0.7, 5.2);
      this.draggingBlock.mesh.position.set(x, y, PEDESTAL_Z);
      this.updateHoverHighlight(this.draggingBlock);
    }
  }
  onPointerUp() {
    if (!this.draggingBlock) return;
    const block = this.draggingBlock;
    this.draggingBlock = null;
    this.clearHighlights();
    const overPedestal = Math.abs(block.mesh.position.x - PEDESTAL_X) < 2.2;
    if (this.autoAlign && overPedestal && !block.flatFaceDown) {
      block.flatFaceDown = true;
      this.applyBlockOrientation(block);
    }
    if (!overPedestal) {
      block.mesh.position.copy(block.homePos);
      return;
    }
    if (!block.flatFaceDown) {
      const spec = SOLID_3D_SPECS[block.solid];
      this.callbacks.onFeedback(spec.curvedWarning, "warn");
      this.spawnFallingPhysics(block, true);
      return;
    }
    const buildable = this.getNextBuildableSlots();
    let matchedSlot = null;
    let bestDist = Infinity;
    const snapRadius = this.caliperGuide ? 1.55 : 1.25;
    for (const slot of buildable) {
      if (slot.def.solid !== block.solid) continue;
      const dist = block.mesh.position.distanceTo(slot.worldPos);
      if (dist < snapRadius && dist < bestDist) {
        bestDist = dist;
        matchedSlot = slot;
      }
    }
    if (matchedSlot) {
      this.lockBlockToSlot(block, matchedSlot, true);
      this.checkSolved();
      return;
    }
    const anyMatchLater = this.slots.some((s) => !s.occupiedBy && s.def.solid === block.solid);
    if (anyMatchLater) {
      const spec = SOLID_3D_SPECS[block.solid];
      const msg = !spec.canSupportOnTop ? `A ${spec.label} has a pointy top \u2014 build the lower flat blocks first!` : "Build from the bottom flat layer up first!";
      this.callbacks.onFeedback(msg, "warn");
      this.spawnFallingPhysics(block, false);
    } else {
      block.mesh.position.copy(block.homePos);
    }
  }
  spawnFallingPhysics(block, curvedRoll) {
    this.callbacks.onPlaySfx("block_wobble");
    if (!this.world) {
      block.mesh.position.copy(block.homePos);
      return;
    }
    const spec = SOLID_3D_SPECS[block.solid];
    const p = block.mesh.position;
    const q = block.mesh.quaternion;
    const rbDesc = RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, Math.max(p.y, PEDESTAL_TOP_Y + 0.8), p.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w });
    const rb = this.world.createRigidBody(rbDesc);
    let colDesc;
    if (block.solid === "cylinder") {
      colDesc = RAPIER.ColliderDesc.cylinder(spec.height * 0.5, spec.width * 0.5);
    } else if (block.solid === "cone") {
      colDesc = RAPIER.ColliderDesc.cone(spec.height * 0.5, spec.width * 0.5);
    } else {
      colDesc = RAPIER.ColliderDesc.cuboid(spec.width * 0.5, spec.height * 0.5, spec.depth * 0.5);
    }
    colDesc.setRestitution(0.32).setFriction(0.35);
    this.world.createCollider(colDesc, rb);
    const dir = Math.random() > 0.5 ? 1 : -1;
    rb.applyImpulse({ x: dir * (curvedRoll ? 2.4 : 1.2), y: 0.6, z: 1.4 }, true);
    rb.applyTorqueImpulse({ x: 1.5, y: 0.4, z: dir * (curvedRoll ? 3.2 : 1.6) }, true);
    block.fallingBody = rb;
    block.fallingTimer = 1.45;
  }
  lockBlockToSlot(block, slot, playSfx) {
    slot.occupiedBy = block;
    slot.blueprintWire.visible = false;
    slot.blueprintFill.visible = false;
    block.lockedSlot = slot;
    block.flatFaceDown = true;
    this.applyBlockOrientation(block);
    block.mesh.position.copy(slot.worldPos);
    if (this.world) {
      const spec = SOLID_3D_SPECS[block.solid];
      const col = RAPIER.ColliderDesc.cuboid(spec.width * 0.48, spec.height * 0.5, spec.depth * 0.48).setTranslation(slot.worldPos.x, slot.worldPos.y, slot.worldPos.z);
      this.world.createCollider(col);
    }
    if (playSfx) {
      this.callbacks.onPlaySfx("block_place");
      const spec = SOLID_3D_SPECS[block.solid];
      this.callbacks.onFeedback(`Flat faces match! ${spec.label} stands steady.`, "good");
    }
    this.callbacks.onBlockPlaced(this.getPlacedCount(), this.getTotalCount(), slot.worldPos.clone());
    const next = this.blocks.find((b) => !b.lockedSlot && !b.fallingBody) ?? null;
    this.selectBlock(next);
  }
  clearHighlights() {
    for (const s of this.slots) {
      if (s.occupiedBy) {
        s.blueprintFill.visible = false;
      } else {
        s.blueprintFill.visible = true;
        const m = s.blueprintFill.material;
        m.opacity = 0.22;
        m.emissiveIntensity = 0.45;
      }
    }
    this.hoverSlot = null;
  }
  updateHoverHighlight(block) {
    this.clearHighlights();
    if (!block.flatFaceDown) return;
    const buildable = this.getNextBuildableSlots();
    const snapRadius = this.caliperGuide ? 1.55 : 1.25;
    for (const slot of buildable) {
      if (slot.def.solid !== block.solid) continue;
      if (block.mesh.position.distanceTo(slot.worldPos) < snapRadius) {
        const m = slot.blueprintFill.material;
        m.opacity = 0.55;
        m.emissiveIntensity = 1;
        this.hoverSlot = slot;
        break;
      }
    }
  }
  checkSolved() {
    if (this.solved) return;
    if (this.getPlacedCount() === this.getTotalCount() && this.getTotalCount() > 0) {
      this.solved = true;
      this.celebrateAge = 0;
      this.callbacks.onPuzzleSolved(new THREE3.Vector3(PEDESTAL_X, 2.2, PEDESTAL_Z));
    }
  }
  update(dt) {
    if (this.world) {
      this.simAccum = Math.min(this.simAccum + dt, 0.1);
      const fixedDt = 1 / 60;
      while (this.simAccum >= fixedDt) {
        this.world.step();
        this.simAccum -= fixedDt;
      }
    }
    for (const block of this.blocks) {
      if (!block.fallingBody) continue;
      const t = block.fallingBody.translation();
      const q = block.fallingBody.rotation();
      block.mesh.position.set(t.x, t.y, t.z);
      block.mesh.quaternion.set(q.x, q.y, q.z, q.w);
      block.fallingTimer -= dt;
      if (block.fallingTimer <= 0) {
        if (this.world) {
          this.world.removeRigidBody(block.fallingBody);
        }
        block.fallingBody = null;
        block.mesh.position.copy(block.homePos);
        this.applyBlockOrientation(block);
      }
    }
    if (this.solved) {
      this.celebrateAge += dt;
      for (let i = 0; i < this.blocks.length; i++) {
        const b = this.blocks[i];
        if (!b.lockedSlot) continue;
        const bounce = Math.sin(this.celebrateAge * 4.8 + i * 0.45) * 0.04;
        b.mesh.position.y = b.lockedSlot.worldPos.y + Math.max(0, bounce);
      }
    }
  }
};

// src/ui.ts
var WorkshopUI = class {
  cb;
  titleOverlay = document.getElementById("title-overlay");
  btnStart = document.getElementById("btn-start");
  hudTop = document.getElementById("hud-top");
  hudBottom = document.getElementById("hud-bottom");
  goalTitle = document.getElementById("goal-title");
  goalSubtitle = document.getElementById("goal-subtitle");
  gearCount = document.getElementById("gear-count");
  btnMute = document.getElementById("btn-mute");
  selectedLabel = document.getElementById("selected-label");
  btnRotate = document.getElementById("btn-rotate");
  btnFlip = document.getElementById("btn-flip");
  progressText = document.getElementById("progress-text");
  toastEl = document.getElementById("feedback-toast");
  toastTimeout = null;
  celebrateOverlay = document.getElementById("celebrate-overlay");
  celebrateTitle = document.getElementById("celebrate-title");
  celebrateSub = document.getElementById("celebrate-sub");
  modalPuzzles = document.getElementById("modal-puzzles");
  mosaicGrid = document.getElementById("mosaic-puzzle-grid");
  towerGrid = document.getElementById("tower-puzzle-grid");
  modalTools = document.getElementById("modal-tools");
  toolsList = document.getElementById("tools-list");
  toolsGearCount = document.getElementById("tools-gear-count");
  isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  constructor(callbacks) {
    this.cb = callbacks;
    this.btnStart.addEventListener("click", () => this.cb.onStartGame());
    this.titleOverlay.addEventListener("click", (e) => {
      if (e.target === this.titleOverlay && !this.btnStart.disabled) {
        this.cb.onStartGame();
      }
    });
    document.getElementById("btn-puzzles").addEventListener("click", () => this.openPuzzlesModal());
    document.getElementById("btn-close-puzzles").addEventListener("click", () => this.closeModals());
    document.getElementById("btn-tools").addEventListener("click", () => this.openToolsModal());
    document.getElementById("btn-close-tools").addEventListener("click", () => this.closeModals());
    document.getElementById("btn-open-tools-after").addEventListener("click", () => this.openToolsModal());
    this.modalPuzzles.addEventListener("click", (e) => {
      if (e.target === this.modalPuzzles) this.closeModals();
    });
    this.modalTools.addEventListener("click", (e) => {
      if (e.target === this.modalTools) this.closeModals();
    });
    this.btnRotate.addEventListener("click", () => this.cb.onRotate());
    this.btnFlip.addEventListener("click", () => this.cb.onFlip());
    document.getElementById("btn-hint").addEventListener("click", () => this.cb.onHint());
    document.getElementById("btn-reset").addEventListener("click", () => this.cb.onReset());
    this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
    document.getElementById("btn-next-puzzle").addEventListener("click", () => this.cb.onNextPuzzle());
    document.getElementById("btn-replay-puzzle").addEventListener("click", () => this.cb.onReplayPuzzle());
  }
  setReady() {
    this.titleOverlay.setAttribute("data-gate", "ready");
    this.btnStart.disabled = false;
    this.btnStart.textContent = "Start Building";
  }
  showGameplay() {
    this.titleOverlay.classList.add("hidden");
    this.hudTop.classList.remove("hidden");
    this.hudBottom.classList.remove("hidden");
    this.celebrateOverlay.classList.add("hidden");
  }
  isModalOpen() {
    return !this.modalPuzzles.classList.contains("hidden") || !this.modalTools.classList.contains("hidden");
  }
  closeModals() {
    this.modalPuzzles.classList.add("hidden");
    this.modalTools.classList.add("hidden");
  }
  openPuzzlesModal() {
    this.modalTools.classList.add("hidden");
    this.modalPuzzles.classList.remove("hidden");
  }
  openToolsModal() {
    this.modalPuzzles.classList.add("hidden");
    this.modalTools.classList.remove("hidden");
  }
  syncPuzzleHeader(puzzle, placed, total) {
    this.goalTitle.textContent = `${puzzle.name} (${puzzle.mode === "mosaic" ? "2D Mosaic" : "3D Tower"})`;
    this.goalSubtitle.textContent = puzzle.subtitle;
    this.progressText.textContent = `${placed} / ${total} Placed`;
    if (puzzle.mode === "mosaic") {
      this.btnRotate.textContent = this.isCoarsePointer ? "\u21BB Rotate" : "\u21BB Rotate (R)";
      this.btnFlip.style.display = "inline-flex";
      this.btnFlip.textContent = this.isCoarsePointer ? "\u21C4 Flip" : "\u21C4 Flip (F)";
    } else {
      this.btnRotate.textContent = this.isCoarsePointer ? "\u27F3 Turn Face" : "\u27F3 Turn Face (R)";
      this.btnFlip.style.display = "none";
    }
  }
  updateProgress(placed, total) {
    this.progressText.textContent = `${placed} / ${total} Placed`;
  }
  updateSelected(label) {
    this.selectedLabel.textContent = label;
  }
  updateGearsAndMute(save) {
    this.gearCount.textContent = String(save.gears);
    this.toolsGearCount.textContent = String(save.gears);
    this.btnMute.textContent = save.muted ? "\u{1F507}" : "\u{1F50A}";
  }
  renderModals(save, activePuzzleId) {
    this.updateGearsAndMute(save);
    const buildCards = (container, list) => {
      container.innerHTML = "";
      for (const p of list) {
        const done = save.completedIds.includes(p.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `puzzle-card${p.id === activePuzzleId ? " active" : ""}`;
        card.innerHTML = `
          <div class="puzzle-card-name">${p.name}</div>
          <div class="puzzle-card-meta">${p.slots.length} pieces \u2022 \u2699+${p.rewardGears}</div>
          <div class="puzzle-card-status">${done ? "\u2605 Restored" : "Ready to Build"}</div>
        `;
        card.addEventListener("click", () => {
          this.closeModals();
          this.cb.onSelectPuzzle(p.id);
        });
        container.appendChild(card);
      }
    };
    buildCards(this.mosaicGrid, MOSAIC_PUZZLES);
    buildCards(this.towerGrid, TOWER_PUZZLES);
    this.toolsList.innerHTML = "";
    for (const tool of WORKBENCH_TOOLS) {
      const unlocked = save.unlockedTools.includes(tool.id);
      const active = save.activeTools[tool.id];
      const canAfford = save.gears >= tool.cost;
      const row = document.createElement("div");
      row.className = "tool-row";
      row.innerHTML = `
        <div class="tool-info">
          <div class="tool-name">${tool.name}</div>
          <div class="tool-desc">${tool.description}</div>
        </div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      if (unlocked) {
        btn.className = `brass-btn ${active ? "primary-green" : "wood-style"}`;
        btn.textContent = active ? "Active \u2713" : "Enable";
      } else {
        btn.className = "brass-btn";
        btn.textContent = `Unlock \u2699${tool.cost}`;
        btn.disabled = !canAfford;
      }
      btn.addEventListener("click", () => this.cb.onBuyOrToggleTool(tool.id));
      row.appendChild(btn);
      this.toolsList.appendChild(row);
    }
  }
  hideToast() {
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
    this.toastEl.classList.remove("show");
  }
  showToast(msg, tone = "info") {
    this.toastEl.textContent = msg;
    this.toastEl.className = `show ${tone}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove("show");
    }, 2400);
  }
  showCelebration(puzzle, earnedGears) {
    this.hudBottom.classList.add("hidden");
    this.celebrateTitle.textContent = `${puzzle.name} Restored!`;
    this.celebrateSub.textContent = `${puzzle.mathTip}  \u2022  Earned +${earnedGears} Brass Gears!`;
    this.celebrateOverlay.classList.remove("hidden");
  }
  hideCelebration() {
    this.celebrateOverlay.classList.add("hidden");
    if (this.titleOverlay.classList.contains("hidden")) {
      this.hudBottom.classList.remove("hidden");
    }
  }
};

// src/workshopScene.ts
import * as THREE4 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
var WorkshopScene = class {
  renderer;
  scene;
  camera;
  textures;
  canvas;
  dirLight;
  // Articulated GLB actors
  artisanRoot = null;
  artisanHead = null;
  artisanLeftArm = null;
  artisanRightArm = null;
  artisanWindKey = null;
  artisanChestGear = null;
  artisanBaseY = 0;
  mouseRoot = null;
  mouseKey = null;
  mouseWheels = [];
  mouseTimer = 2;
  mouseActive = false;
  mouseProgress = 0;
  mouseDir = 1;
  propsGears = [];
  windingSpring = null;
  // Camera framing targets (smooth lerp between 2D mosaic & 3D tower views)
  camPosCurrent = new THREE4.Vector3(0.4, 9.6, 8.6);
  camPosTarget = new THREE4.Vector3(0.4, 9.6, 8.6);
  camLookCurrent = new THREE4.Vector3(0.3, 0.2, 0.2);
  camLookTarget = new THREE4.Vector3(0.3, 0.2, 0.2);
  currentMode = "mosaic";
  // Celebration & Artisan mood
  celebrateTimer = 0;
  nodTimer = 0;
  elapsed = 0;
  // Pooled celebration sparkles
  sparkles = [];
  sparkleGeo;
  sparkleMats;
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE4.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE4.SRGBColorSpace;
    this.renderer.toneMapping = THREE4.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE4.PCFShadowMap;
    this.scene = new THREE4.Scene();
    this.scene.background = new THREE4.Color(3810583);
    this.scene.fog = new THREE4.Fog(3810583, 22, 42);
    this.camera = new THREE4.PerspectiveCamera(30, 16 / 9, 0.2, 60);
    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);
    const hemi = new THREE4.HemisphereLight(16774624, 7030056, 1.55);
    this.scene.add(hemi);
    this.dirLight = new THREE4.DirectionalLight(16773846, 2.4);
    this.dirLight.position.set(7.5, 13.5, 6.5);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 30;
    const d = 8.5;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -5e-4;
    this.scene.add(this.dirLight);
    const rimLight = new THREE4.DirectionalLight(16765578, 0.65);
    rimLight.position.set(-8, 6, -6);
    this.scene.add(rimLight);
    const texLoader = new THREE4.TextureLoader();
    const loadTileTex = (url, rx, ry) => {
      const t = texLoader.load(url);
      t.colorSpace = THREE4.SRGBColorSpace;
      t.wrapS = THREE4.RepeatWrapping;
      t.wrapT = THREE4.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 4;
      return t;
    };
    this.textures = {
      beech: loadTileTex("assets/textures/beechwood_albedo.jpg", 2.5, 2),
      walnut: loadTileTex("assets/textures/walnut_albedo.jpg", 2, 2),
      brass: loadTileTex("assets/textures/brass_albedo.jpg", 1.5, 1.5)
    };
    this.buildWorkbench();
    this.sparkleGeo = new THREE4.OctahedronGeometry(0.11, 0);
    this.sparkleMats = [
      new THREE4.MeshStandardMaterial({ color: 16769126, emissive: 14261022, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.8 }),
      new THREE4.MeshStandardMaterial({ color: 16739179, emissive: 12069163, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.2 }),
      new THREE4.MeshStandardMaterial({ color: 5090295, emissive: 1859240, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.2 }),
      new THREE4.MeshStandardMaterial({ color: 5361510, emissive: 2259518, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.2 })
    ];
    for (let i = 0; i < 36; i++) {
      const m = new THREE4.Mesh(this.sparkleGeo, this.sparkleMats[i % this.sparkleMats.length]);
      m.visible = false;
      this.scene.add(m);
      this.sparkles.push({
        mesh: m,
        vel: new THREE4.Vector3(),
        rotSpeed: 4,
        life: 0,
        maxLife: 1
      });
    }
    this.handleResize();
  }
  buildWorkbench() {
    const group = new THREE4.Group();
    group.name = "Workbench";
    const topMat = new THREE4.MeshStandardMaterial({
      map: this.textures.beech,
      roughness: 0.44,
      metalness: 0.02
    });
    const tableTop = new THREE4.Mesh(new THREE4.BoxGeometry(13.6, 0.7, 9.2), topMat);
    tableTop.position.set(0.3, -0.35, 0.2);
    tableTop.receiveShadow = true;
    tableTop.castShadow = true;
    group.add(tableTop);
    const walnutMat = new THREE4.MeshStandardMaterial({
      map: this.textures.walnut,
      roughness: 0.38,
      metalness: 0.04
    });
    const backRail = new THREE4.Mesh(new THREE4.BoxGeometry(14.2, 0.95, 0.45), walnutMat);
    backRail.position.set(0.3, -0.18, -4.55);
    backRail.receiveShadow = true;
    backRail.castShadow = true;
    group.add(backRail);
    const frontRail = new THREE4.Mesh(new THREE4.BoxGeometry(14.2, 0.82, 0.35), walnutMat);
    frontRail.position.set(0.3, -0.34, 4.92);
    frontRail.receiveShadow = true;
    group.add(frontRail);
    const leftRail = new THREE4.Mesh(new THREE4.BoxGeometry(0.38, 0.86, 9.6), walnutMat);
    leftRail.position.set(-6.62, -0.32, 0.2);
    leftRail.receiveShadow = true;
    group.add(leftRail);
    const rightRail = new THREE4.Mesh(new THREE4.BoxGeometry(0.38, 0.86, 9.6), walnutMat);
    rightRail.position.set(7.22, -0.32, 0.2);
    rightRail.receiveShadow = true;
    group.add(rightRail);
    const wallMat = new THREE4.MeshStandardMaterial({
      map: this.textures.walnut,
      color: 9396801,
      roughness: 0.72
    });
    const backWall = new THREE4.Mesh(new THREE4.BoxGeometry(24, 12, 0.4), wallMat);
    backWall.position.set(0.3, 4.2, -5.2);
    backWall.receiveShadow = true;
    group.add(backWall);
    const brassMat = new THREE4.MeshStandardMaterial({
      map: this.textures.brass,
      roughness: 0.28,
      metalness: 0.85
    });
    const ruler = new THREE4.Mesh(new THREE4.BoxGeometry(11.6, 0.02, 0.24), brassMat);
    ruler.position.set(0.2, 0.01, 4.25);
    ruler.receiveShadow = true;
    group.add(ruler);
    for (const [cx, cz] of [[-6.1, -4.1], [6.7, -4.1], [-6.1, 4.4], [6.7, 4.4]]) {
      const cap = new THREE4.Mesh(new THREE4.BoxGeometry(0.45, 0.04, 0.45), brassMat);
      cap.position.set(cx, 0.02, cz);
      group.add(cap);
    }
    const springPoints = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const ang = t * Math.PI * 8;
      const r = 0.22;
      springPoints.push(new THREE4.Vector3(Math.cos(ang) * r, t * 0.72, Math.sin(ang) * r));
    }
    const springCurve = new THREE4.CatmullRomCurve3(springPoints);
    const springGeo = new THREE4.TubeGeometry(springCurve, 44, 0.036, 8, false);
    this.windingSpring = new THREE4.Mesh(springGeo, brassMat);
    this.windingSpring.position.set(5.4, 0.02, -3.2);
    this.windingSpring.castShadow = true;
    group.add(this.windingSpring);
    this.scene.add(group);
  }
  async loadModels() {
    const loader = new GLTFLoader();
    const loadOne = (url) => new Promise((resolve) => {
      loader.load(
        url,
        (gltf) => {
          gltf.scene.traverse((obj) => {
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
          resolve(gltf.scene);
        },
        void 0,
        () => resolve(null)
      );
    });
    const [artisan, mouse, props] = await Promise.all([
      loadOne("assets/models/artisan.glb"),
      loadOne("assets/models/clockwork_mouse.glb"),
      loadOne("assets/models/workbench_props.glb")
    ]);
    if (artisan) {
      artisan.scale.setScalar(1.45);
      const box = new THREE4.Box3().setFromObject(artisan);
      artisan.position.set(-4.85, -box.min.y, -2.25);
      artisan.rotation.y = Math.PI + 0.52;
      this.artisanBaseY = artisan.position.y;
      this.artisanRoot = artisan;
      this.artisanHead = artisan.getObjectByName("HeadPivot") ?? null;
      this.artisanLeftArm = artisan.getObjectByName("LeftArmPivot") ?? null;
      this.artisanRightArm = artisan.getObjectByName("RightArmPivot") ?? null;
      this.artisanWindKey = artisan.getObjectByName("WindKeyPivot") ?? null;
      this.artisanChestGear = artisan.getObjectByName("ChestGear") ?? null;
      this.scene.add(artisan);
    }
    if (mouse) {
      mouse.scale.setScalar(0.95);
      const box = new THREE4.Box3().setFromObject(mouse);
      mouse.position.set(-4.5, -box.min.y, -3.75);
      mouse.rotation.y = Math.PI / 2;
      this.mouseRoot = mouse;
      this.mouseKey = mouse.getObjectByName("MouseKeyPivot") ?? null;
      for (const wn of ["WheelFL", "WheelFR", "WheelBL", "WheelBR"]) {
        const w = mouse.getObjectByName(wn);
        if (w) this.mouseWheels.push(w);
      }
      this.scene.add(mouse);
    }
    if (props) {
      props.scale.setScalar(1.15);
      const box = new THREE4.Box3().setFromObject(props);
      props.position.set(4.15, -box.min.y, -3.25);
      props.rotation.y = -0.2;
      const ga = props.getObjectByName("GearA");
      const gb = props.getObjectByName("GearB");
      const gc = props.getObjectByName("GearC");
      if (ga) this.propsGears.push({ obj: ga, speed: 0.75 });
      if (gb) this.propsGears.push({ obj: gb, speed: -1.125 });
      if (gc) this.propsGears.push({ obj: gc, speed: 0.9 });
      this.scene.add(props);
    }
  }
  setModeCamera(mode) {
    this.currentMode = mode;
    this.updateCameraTargets();
  }
  updateCameraTargets() {
    const aspect = Math.max(0.5, this.camera.aspect);
    const narrowBoost = aspect < 1.35 ? (1.35 - aspect) * 4.4 : 0;
    if (this.currentMode === "mosaic") {
      this.camPosTarget.set(0.35, 10.6 + narrowBoost * 0.95, 7.2 + narrowBoost * 0.65);
      this.camLookTarget.set(0.35, 0, 0.25);
    } else {
      this.camPosTarget.set(0.55, 6.4 + narrowBoost * 0.65, 10.6 + narrowBoost * 0.95);
      this.camLookTarget.set(0.35, 1.35, 0.1);
    }
  }
  handleResize() {
    const parent = this.canvas.parentElement;
    const w = Math.max(1, parent ? parent.clientWidth : window.innerWidth);
    const h = Math.max(1, parent ? parent.clientHeight : window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.updateCameraTargets();
  }
  triggerArtisanNod() {
    this.nodTimer = 0.75;
  }
  triggerCelebration(origin = new THREE4.Vector3(0, 1.2, 0)) {
    this.celebrateTimer = 3.2;
    this.spawnSparkles(origin, 28);
  }
  spawnSparkles(origin, count = 12) {
    let spawned = 0;
    for (const p of this.sparkles) {
      if (spawned >= count) break;
      if (p.life > 0) continue;
      p.mesh.visible = true;
      p.mesh.position.copy(origin);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.8;
      p.vel.set(Math.cos(ang) * spd, 3 + Math.random() * 2.6, Math.sin(ang) * spd);
      p.rotSpeed = 5 + Math.random() * 8;
      p.maxLife = 0.75 + Math.random() * 0.6;
      p.life = p.maxLife;
      p.mesh.scale.setScalar(0.8 + Math.random() * 0.6);
      spawned++;
    }
  }
  update(dt) {
    this.elapsed += dt;
    const camLerp = 1 - Math.exp(-dt * 6.5);
    this.camPosCurrent.lerp(this.camPosTarget, camLerp);
    this.camLookCurrent.lerp(this.camLookTarget, camLerp);
    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);
    const gearBoost = this.celebrateTimer > 0 ? 4.2 : 1;
    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
    }
    if (this.nodTimer > 0) {
      this.nodTimer = Math.max(0, this.nodTimer - dt);
    }
    for (const g of this.propsGears) {
      g.obj.rotation.y += g.speed * gearBoost * dt;
    }
    if (this.windingSpring) {
      const springAmp = this.celebrateTimer > 0 ? 0.16 : 0.04;
      const springFreq = this.celebrateTimer > 0 ? 11 : 2.8;
      this.windingSpring.scale.y = 1 + Math.sin(this.elapsed * springFreq) * springAmp;
    }
    if (this.artisanRoot) {
      if (this.artisanWindKey) {
        this.artisanWindKey.rotation.z += 2.2 * gearBoost * dt;
      }
      if (this.artisanChestGear) {
        this.artisanChestGear.rotation.y -= 1.8 * gearBoost * dt;
      }
      if (this.celebrateTimer > 0) {
        const hop = Math.abs(Math.sin(this.elapsed * 9.5)) * 0.42;
        this.artisanRoot.position.y = this.artisanBaseY + hop;
        if (this.artisanLeftArm) {
          this.artisanLeftArm.rotation.x = -2.1 + Math.sin(this.elapsed * 14) * 0.35;
        }
        if (this.artisanRightArm) {
          this.artisanRightArm.rotation.x = -2.2 + Math.cos(this.elapsed * 14) * 0.35;
        }
        if (this.artisanHead) {
          this.artisanHead.rotation.z = Math.sin(this.elapsed * 10) * 0.16;
          this.artisanHead.rotation.x = -0.1;
        }
      } else {
        this.artisanRoot.position.y = this.artisanBaseY;
        const idleBreath = Math.sin(this.elapsed * 2.2);
        if (this.artisanHead) {
          const nod = this.nodTimer > 0 ? Math.sin(this.nodTimer * Math.PI * 4) * 0.28 : 0;
          this.artisanHead.rotation.x = 0.05 + idleBreath * 0.04 + nod;
          this.artisanHead.rotation.z = Math.sin(this.elapsed * 1.1) * 0.05;
        }
        if (this.artisanLeftArm) {
          this.artisanLeftArm.rotation.x = -0.25 + idleBreath * 0.08;
        }
        if (this.artisanRightArm) {
          const caliperWave = this.nodTimer > 0 ? -0.45 : 0;
          this.artisanRightArm.rotation.x = -0.78 + idleBreath * 0.06 + caliperWave;
        }
      }
    }
    if (this.mouseRoot) {
      if (!this.mouseActive) {
        this.mouseTimer -= dt;
        if (this.mouseTimer <= 0) {
          this.mouseActive = true;
          this.mouseProgress = 0;
          this.mouseDir = this.mouseRoot.position.x < 0 ? 1 : -1;
        }
      } else {
        this.mouseProgress += dt * 0.34;
        const t = Math.min(1, this.mouseProgress);
        const startX = this.mouseDir > 0 ? -4.2 : 2.3;
        const endX = this.mouseDir > 0 ? 2.3 : -4.2;
        this.mouseRoot.position.x = THREE4.MathUtils.lerp(startX, endX, t);
        this.mouseRoot.rotation.y = this.mouseDir > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (this.mouseKey) {
          this.mouseKey.rotation.y += 9.5 * dt;
        }
        for (const w of this.mouseWheels) {
          w.rotation.x += 12 * dt;
        }
        if (this.mouseProgress >= 1) {
          this.mouseActive = false;
          this.mouseTimer = 4.5 + Math.random() * 5;
        }
      }
    }
    for (const p of this.sparkles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= 9.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotSpeed * dt;
      p.mesh.rotation.y += p.rotSpeed * 0.8 * dt;
      const frac = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.setScalar(frac);
    }
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  getArtisanPosition() {
    if (!this.artisanRoot) return { x: -4.85, y: 0, z: -2.25 };
    return {
      x: Math.round(this.artisanRoot.position.x * 100) / 100,
      y: Math.round(this.artisanRoot.position.y * 100) / 100,
      z: Math.round(this.artisanRoot.position.z * 100) / 100
    };
  }
};

// src/main.ts
var ClockworkWoodshopGame = class {
  canvas = document.getElementById("game-canvas");
  sceneCtrl;
  audio;
  mosaicCtrl;
  towerCtrl;
  ui;
  save = structuredClone(DEFAULT_SAVE);
  currentPuzzle = ALL_PUZZLES[0];
  screen = "title";
  paused = false;
  rafId = 0;
  timer = new THREE5.Timer();
  ndc = new THREE5.Vector2();
  pointerDown = false;
  prevGamepadButtons = [];
  unsubscribeAutoSave = () => {
  };
  state = {
    screen: "title",
    score: 0,
    lives: 3,
    gears: 0,
    puzzleId: ALL_PUZZLES[0].id,
    mode: ALL_PUZZLES[0].mode,
    placedCount: 0,
    totalCount: ALL_PUZZLES[0].slots.length,
    completedCount: 0,
    player: { x: -4.85, y: 0, z: -2.25 }
  };
  constructor() {
    this.sceneCtrl = new WorkshopScene(this.canvas);
    this.audio = new WorkshopAudio(false);
    this.mosaicCtrl = new MosaicController(this.sceneCtrl.textures, {
      onSelectPiece: (label, attrs) => {
        this.ui.updateSelected(label);
        if (this.screen === "playing") {
          this.ui.showToast(`${label}: ${attrs}`, "info");
        }
      },
      onPieceSnapped: (placed, total, pos) => {
        this.sceneCtrl.triggerArtisanNod();
        this.sceneCtrl.spawnSparkles(pos, 10);
        this.ui.updateProgress(placed, total);
        this.syncStateSnapshot();
      },
      onPuzzleSolved: (origin) => this.handlePuzzleSolved(origin),
      onPlaySfx: (name) => this.audio.play(name),
      onFeedback: (msg, tone) => this.ui.showToast(msg, tone)
    });
    this.towerCtrl = new TowerController(this.sceneCtrl.textures, {
      onSelectBlock: (label, orient) => {
        this.ui.updateSelected(`${label} (${orient.split(" ")[0]})`);
      },
      onBlockPlaced: (placed, total, pos) => {
        this.sceneCtrl.triggerArtisanNod();
        this.sceneCtrl.spawnSparkles(pos, 12);
        this.ui.updateProgress(placed, total);
        this.syncStateSnapshot();
      },
      onPuzzleSolved: (origin) => this.handlePuzzleSolved(origin),
      onPlaySfx: (name) => this.audio.play(name),
      onFeedback: (msg, tone) => this.ui.showToast(msg, tone)
    });
    this.sceneCtrl.scene.add(this.mosaicCtrl.group);
    this.sceneCtrl.scene.add(this.towerCtrl.group);
    this.ui = new WorkshopUI({
      onStartGame: () => this.startGame(),
      onSelectPuzzle: (id) => {
        this.audio.play("ui_click");
        this.loadPuzzleById(id);
      },
      onNextPuzzle: () => {
        this.audio.play("ui_click");
        const idx = ALL_PUZZLES.findIndex((p) => p.id === this.currentPuzzle.id);
        const next = ALL_PUZZLES[(idx + 1) % ALL_PUZZLES.length];
        this.loadPuzzleById(next.id);
      },
      onReplayPuzzle: () => {
        this.audio.play("ui_click");
        this.loadPuzzleById(this.currentPuzzle.id);
      },
      onRotate: () => {
        this.audio.unlock();
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.rotateSelected(1);
        else this.towerCtrl.toggleFaceSelected();
      },
      onFlip: () => {
        this.audio.unlock();
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.flipSelected();
      },
      onHint: () => {
        this.audio.unlock();
        this.audio.play("ui_click");
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.showHint();
        else this.towerCtrl.showHint();
      },
      onReset: () => {
        this.audio.unlock();
        this.audio.play("ui_click");
        this.ui.hideCelebration();
        if (this.screen === "celebrating") this.screen = "playing";
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.resetPuzzle();
        else this.towerCtrl.resetPuzzle();
        this.syncHeaderAndState();
      },
      onToggleMute: () => {
        this.audio.unlock();
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.save.muted = next;
        this.ui.updateGearsAndMute(this.save);
        persistSaveData(this.save);
      },
      onBuyOrToggleTool: (toolId) => this.handleToolAction(toolId)
    });
    this.bindEvents();
    this.registerWindowHandle();
  }
  async boot() {
    const [loadedSave] = await Promise.all([
      loadSaveData(),
      this.sceneCtrl.loadModels(),
      this.towerCtrl.initPhysics()
    ]);
    this.save = loadedSave;
    this.audio.setMuted(this.save.muted);
    this.applyPerksToControllers();
    this.loadPuzzleById(this.save.currentPuzzleId || ALL_PUZZLES[0].id, false);
    await warmupShaders({
      renderer: this.sceneCtrl.renderer,
      scene: this.sceneCtrl.scene,
      camera: this.sceneCtrl.camera,
      textures: [
        this.sceneCtrl.textures.beech,
        this.sceneCtrl.textures.walnut,
        this.sceneCtrl.textures.brass
      ]
    });
    this.unsubscribeAutoSave = registerAutoSave(() => ({ ...this.save }));
    this.ui.setReady();
    this.ui.renderModals(this.save, this.currentPuzzle.id);
    this.timer.reset();
    this.loop(performance.now());
  }
  startGame() {
    this.audio.unlock();
    this.audio.play("ui_click");
    this.screen = "playing";
    this.ui.showGameplay();
    this.syncHeaderAndState();
  }
  applyPerksToControllers() {
    const a = this.save.activeTools;
    this.mosaicCtrl.setPerks(a.caliper_guide, a.auto_align, a.golden_finish);
    this.towerCtrl.setPerks(a.caliper_guide, a.auto_align, a.golden_finish);
  }
  loadPuzzleById(puzzleId, switchToPlaying = true) {
    const puzzle = getPuzzleById(puzzleId);
    this.currentPuzzle = puzzle;
    this.save.currentPuzzleId = puzzle.id;
    this.ui.hideCelebration();
    this.ui.hideToast();
    if (switchToPlaying && this.screen !== "title") {
      this.screen = "playing";
    }
    this.sceneCtrl.setModeCamera(puzzle.mode);
    if (puzzle.mode === "mosaic") {
      this.towerCtrl.group.visible = false;
      this.mosaicCtrl.group.visible = true;
      this.mosaicCtrl.loadPuzzle(puzzle);
    } else {
      this.mosaicCtrl.group.visible = false;
      this.towerCtrl.group.visible = true;
      this.towerCtrl.loadPuzzle(puzzle);
    }
    this.applyPerksToControllers();
    this.ui.renderModals(this.save, puzzle.id);
    this.syncHeaderAndState();
    persistSaveData(this.save);
  }
  handlePuzzleSolved(origin) {
    this.screen = "celebrating";
    const firstClear = !this.save.completedIds.includes(this.currentPuzzle.id);
    const earned = firstClear ? this.currentPuzzle.rewardGears : 1;
    if (firstClear) {
      this.save.completedIds.push(this.currentPuzzle.id);
    }
    this.save.gears += earned;
    persistSaveData(this.save);
    this.audio.play("celebrate", 0.9, 0.01);
    this.sceneCtrl.triggerCelebration(origin);
    this.ui.renderModals(this.save, this.currentPuzzle.id);
    this.ui.showCelebration(this.currentPuzzle, earned);
    this.syncStateSnapshot();
  }
  handleToolAction(toolId) {
    this.audio.unlock();
    const def = WORKBENCH_TOOLS.find((t) => t.id === toolId);
    if (!def) return;
    if (this.save.unlockedTools.includes(toolId)) {
      this.save.activeTools[toolId] = !this.save.activeTools[toolId];
      this.audio.play("ui_click");
      this.ui.showToast(
        `${def.name} ${this.save.activeTools[toolId] ? "enabled!" : "turned off."}`,
        "info"
      );
    } else if (this.save.gears >= def.cost) {
      this.save.gears -= def.cost;
      this.save.unlockedTools.push(toolId);
      this.save.activeTools[toolId] = true;
      this.audio.play("gear_unlock");
      this.sceneCtrl.triggerArtisanNod();
      this.ui.showToast(`Unlocked ${def.name}!`, "good");
    }
    this.applyPerksToControllers();
    this.ui.renderModals(this.save, this.currentPuzzle.id);
    persistSaveData(this.save);
    this.syncStateSnapshot();
  }
  syncHeaderAndState() {
    const placed = this.currentPuzzle.mode === "mosaic" ? this.mosaicCtrl.getPlacedCount() : this.towerCtrl.getPlacedCount();
    const total = this.currentPuzzle.mode === "mosaic" ? this.mosaicCtrl.getTotalCount() : this.towerCtrl.getTotalCount();
    this.ui.syncPuzzleHeader(this.currentPuzzle, placed, total);
    this.syncStateSnapshot();
  }
  syncStateSnapshot() {
    const placed = this.currentPuzzle.mode === "mosaic" ? this.mosaicCtrl.getPlacedCount() : this.towerCtrl.getPlacedCount();
    const total = this.currentPuzzle.mode === "mosaic" ? this.mosaicCtrl.getTotalCount() : this.towerCtrl.getTotalCount();
    this.state.screen = this.screen;
    this.state.gears = this.save.gears;
    this.state.score = this.save.gears * 10 + placed * 5;
    this.state.puzzleId = this.currentPuzzle.id;
    this.state.mode = this.currentPuzzle.mode;
    this.state.placedCount = placed;
    this.state.totalCount = total;
    this.state.completedCount = this.save.completedIds.length;
    this.state.player = this.sceneCtrl.getArtisanPosition();
  }
  updateNdcFromClient(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = (clientX - rect.left) / Math.max(1, rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
  }
  bindEvents() {
    window.addEventListener("resize", () => this.sceneCtrl.handleResize());
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.paused = true;
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.paused = false;
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      this.audio.unlock();
      if (this.screen !== "playing" || this.ui.isModalOpen()) return;
      this.updateNdcFromClient(e.clientX, e.clientY);
      const picked = this.currentPuzzle.mode === "mosaic" ? this.mosaicCtrl.onPointerDown(this.ndc, this.sceneCtrl.camera) : this.towerCtrl.onPointerDown(this.ndc, this.sceneCtrl.camera);
      if (picked) {
        this.pointerDown = true;
        this.canvas.classList.add("dragging");
        this.canvas.setPointerCapture(e.pointerId);
      }
    });
    this.canvas.addEventListener("pointermove", (e) => {
      if (!this.pointerDown || this.screen !== "playing") return;
      this.updateNdcFromClient(e.clientX, e.clientY);
      if (this.currentPuzzle.mode === "mosaic") {
        this.mosaicCtrl.onPointerMove(this.ndc, this.sceneCtrl.camera);
      } else {
        this.towerCtrl.onPointerMove(this.ndc, this.sceneCtrl.camera);
      }
    });
    const releaseDrag = () => {
      if (!this.pointerDown) return;
      this.pointerDown = false;
      this.canvas.classList.remove("dragging");
      if (this.currentPuzzle.mode === "mosaic") {
        this.mosaicCtrl.onPointerUp();
      } else {
        this.towerCtrl.onPointerUp();
      }
    };
    this.canvas.addEventListener("pointerup", releaseDrag);
    this.canvas.addEventListener("pointercancel", releaseDrag);
    window.addEventListener("keydown", (e) => {
      if (this.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        this.startGame();
        return;
      }
      if (this.screen !== "playing" || this.ui.isModalOpen()) return;
      if (e.code === "KeyR" || e.code === "ArrowRight") {
        e.preventDefault();
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.rotateSelected(1);
        else this.towerCtrl.toggleFaceSelected();
      } else if (e.code === "KeyQ" || e.code === "ArrowLeft") {
        e.preventDefault();
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.rotateSelected(-1);
        else this.towerCtrl.toggleFaceSelected();
      } else if (e.code === "KeyF") {
        e.preventDefault();
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.flipSelected();
      } else if (e.code === "KeyH") {
        e.preventDefault();
        if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.showHint();
        else this.towerCtrl.showHint();
      }
    });
    window.addEventListener("beforeunload", () => {
      this.unsubscribeAutoSave();
      persistSaveData(this.save);
    });
  }
  pollGamepad() {
    if (this.screen !== "playing" || this.ui.isModalOpen()) return;
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (!pad) return;
    const pressed = (idx) => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.prevGamepadButtons[idx]);
      this.prevGamepadButtons[idx] = now;
      return now && !prev;
    };
    if (pressed(0) || pressed(5)) {
      if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.rotateSelected(1);
      else this.towerCtrl.toggleFaceSelected();
    }
    if (pressed(2)) {
      if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.flipSelected();
    }
    if (pressed(3)) {
      if (this.currentPuzzle.mode === "mosaic") this.mosaicCtrl.showHint();
      else this.towerCtrl.showHint();
    }
  }
  stepSimulation(dt) {
    this.pollGamepad();
    this.sceneCtrl.update(dt);
    if (this.currentPuzzle.mode === "mosaic") {
      this.mosaicCtrl.update(dt);
    } else {
      this.towerCtrl.update(dt);
    }
    this.syncStateSnapshot();
  }
  loop = (now) => {
    this.rafId = requestAnimationFrame(this.loop);
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
      this.sceneCtrl.render();
    }
  };
  registerWindowHandle() {
    window.game = {
      state: this.state,
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(1 / 60);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      selectPuzzle: (puzzleId) => {
        if (this.screen === "title") {
          this.startGame();
        }
        this.loadPuzzleById(puzzleId, true);
      },
      solveCurrent: () => {
        if (this.screen === "title") {
          this.startGame();
        }
        if (this.currentPuzzle.mode === "mosaic") {
          this.mosaicCtrl.solveInstantly();
        } else {
          this.towerCtrl.solveInstantly();
        }
      }
    };
  }
};
var app = new ClockworkWoodshopGame();
void app.boot();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9tb3NhaWNNb2RlLnRzIiwgIi4uL3NyYy9wdXp6bGVzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2hhZGVyV2FybXVwLnRzIiwgIi4uL3NyYy90b3dlck1vZGUudHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy93b3Jrc2hvcFNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBXb3Jrc2hvcEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBNb3NhaWNDb250cm9sbGVyIH0gZnJvbSAnLi9tb3NhaWNNb2RlJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCBERUZBVUxUX1NBVkUgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IEFMTF9QVVpaTEVTLCBnZXRQdXp6bGVCeUlkLCBXT1JLQkVOQ0hfVE9PTFMgfSBmcm9tICcuL3B1enpsZXMnO1xuaW1wb3J0IHsgd2FybXVwU2hhZGVycyB9IGZyb20gJy4vc2hhZGVyV2FybXVwJztcbmltcG9ydCB7IFRvd2VyQ29udHJvbGxlciB9IGZyb20gJy4vdG93ZXJNb2RlJztcbmltcG9ydCB0eXBlIHsgR2FtZVNjcmVlbiwgR2FtZVN0YXRlU25hcHNob3QsIFB1enpsZURlZiwgU2F2ZURhdGEsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgV29ya3Nob3BVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgV29ya3Nob3BTY2VuZSB9IGZyb20gJy4vd29ya3Nob3BTY2VuZSc7XG5cbmNsYXNzIENsb2Nrd29ya1dvb2RzaG9wR2FtZSB7XG4gIHByaXZhdGUgcmVhZG9ubHkgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2NlbmVDdHJsOiBXb3Jrc2hvcFNjZW5lO1xuICBwcml2YXRlIHJlYWRvbmx5IGF1ZGlvOiBXb3Jrc2hvcEF1ZGlvO1xuICBwcml2YXRlIHJlYWRvbmx5IG1vc2FpY0N0cmw6IE1vc2FpY0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgcmVhZG9ubHkgdG93ZXJDdHJsOiBUb3dlckNvbnRyb2xsZXI7XG4gIHByaXZhdGUgcmVhZG9ubHkgdWk6IFdvcmtzaG9wVUk7XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGN1cnJlbnRQdXp6bGU6IFB1enpsZURlZiA9IEFMTF9QVVpaTEVTWzBdO1xuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIHJlYWRvbmx5IHRpbWVyID0gbmV3IFRIUkVFLlRpbWVyKCk7XG4gIHByaXZhdGUgcmVhZG9ubHkgbmRjID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCkgPT4gdm9pZCA9ICgpID0+IHt9O1xuXG4gIHB1YmxpYyByZWFkb25seSBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIGdlYXJzOiAwLFxuICAgIHB1enpsZUlkOiBBTExfUFVaWkxFU1swXS5pZCxcbiAgICBtb2RlOiBBTExfUFVaWkxFU1swXS5tb2RlLFxuICAgIHBsYWNlZENvdW50OiAwLFxuICAgIHRvdGFsQ291bnQ6IEFMTF9QVVpaTEVTWzBdLnNsb3RzLmxlbmd0aCxcbiAgICBjb21wbGV0ZWRDb3VudDogMCxcbiAgICBwbGF5ZXI6IHsgeDogLTQuODUsIHk6IDAsIHo6IC0yLjI1IH0sXG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zY2VuZUN0cmwgPSBuZXcgV29ya3Nob3BTY2VuZSh0aGlzLmNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBXb3Jrc2hvcEF1ZGlvKGZhbHNlKTtcblxuICAgIHRoaXMubW9zYWljQ3RybCA9IG5ldyBNb3NhaWNDb250cm9sbGVyKHRoaXMuc2NlbmVDdHJsLnRleHR1cmVzLCB7XG4gICAgICBvblNlbGVjdFBpZWNlOiAobGFiZWwsIGF0dHJzKSA9PiB7XG4gICAgICAgIHRoaXMudWkudXBkYXRlU2VsZWN0ZWQobGFiZWwpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGAke2xhYmVsfTogJHthdHRyc31gLCAnaW5mbycpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25QaWVjZVNuYXBwZWQ6IChwbGFjZWQsIHRvdGFsLCBwb3MpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZUN0cmwudHJpZ2dlckFydGlzYW5Ob2QoKTtcbiAgICAgICAgdGhpcy5zY2VuZUN0cmwuc3Bhd25TcGFya2xlcyhwb3MsIDEwKTtcbiAgICAgICAgdGhpcy51aS51cGRhdGVQcm9ncmVzcyhwbGFjZWQsIHRvdGFsKTtcbiAgICAgICAgdGhpcy5zeW5jU3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIG9uUHV6emxlU29sdmVkOiAob3JpZ2luKSA9PiB0aGlzLmhhbmRsZVB1enpsZVNvbHZlZChvcmlnaW4pLFxuICAgICAgb25QbGF5U2Z4OiAobmFtZSkgPT4gdGhpcy5hdWRpby5wbGF5KG5hbWUpLFxuICAgICAgb25GZWVkYmFjazogKG1zZywgdG9uZSkgPT4gdGhpcy51aS5zaG93VG9hc3QobXNnLCB0b25lKSxcbiAgICB9KTtcblxuICAgIHRoaXMudG93ZXJDdHJsID0gbmV3IFRvd2VyQ29udHJvbGxlcih0aGlzLnNjZW5lQ3RybC50ZXh0dXJlcywge1xuICAgICAgb25TZWxlY3RCbG9jazogKGxhYmVsLCBvcmllbnQpID0+IHtcbiAgICAgICAgdGhpcy51aS51cGRhdGVTZWxlY3RlZChgJHtsYWJlbH0gKCR7b3JpZW50LnNwbGl0KCcgJylbMF19KWApO1xuICAgICAgfSxcbiAgICAgIG9uQmxvY2tQbGFjZWQ6IChwbGFjZWQsIHRvdGFsLCBwb3MpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZUN0cmwudHJpZ2dlckFydGlzYW5Ob2QoKTtcbiAgICAgICAgdGhpcy5zY2VuZUN0cmwuc3Bhd25TcGFya2xlcyhwb3MsIDEyKTtcbiAgICAgICAgdGhpcy51aS51cGRhdGVQcm9ncmVzcyhwbGFjZWQsIHRvdGFsKTtcbiAgICAgICAgdGhpcy5zeW5jU3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIG9uUHV6emxlU29sdmVkOiAob3JpZ2luKSA9PiB0aGlzLmhhbmRsZVB1enpsZVNvbHZlZChvcmlnaW4pLFxuICAgICAgb25QbGF5U2Z4OiAobmFtZSkgPT4gdGhpcy5hdWRpby5wbGF5KG5hbWUpLFxuICAgICAgb25GZWVkYmFjazogKG1zZywgdG9uZSkgPT4gdGhpcy51aS5zaG93VG9hc3QobXNnLCB0b25lKSxcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmVDdHJsLnNjZW5lLmFkZCh0aGlzLm1vc2FpY0N0cmwuZ3JvdXApO1xuICAgIHRoaXMuc2NlbmVDdHJsLnNjZW5lLmFkZCh0aGlzLnRvd2VyQ3RybC5ncm91cCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IFdvcmtzaG9wVUkoe1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblNlbGVjdFB1enpsZTogKGlkKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5sb2FkUHV6emxlQnlJZChpZCk7XG4gICAgICB9LFxuICAgICAgb25OZXh0UHV6emxlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgY29uc3QgaWR4ID0gQUxMX1BVWlpMRVMuZmluZEluZGV4KChwKSA9PiBwLmlkID09PSB0aGlzLmN1cnJlbnRQdXp6bGUuaWQpO1xuICAgICAgICBjb25zdCBuZXh0ID0gQUxMX1BVWlpMRVNbKGlkeCArIDEpICUgQUxMX1BVWlpMRVMubGVuZ3RoXTtcbiAgICAgICAgdGhpcy5sb2FkUHV6emxlQnlJZChuZXh0LmlkKTtcbiAgICAgIH0sXG4gICAgICBvblJlcGxheVB1enpsZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMubG9hZFB1enpsZUJ5SWQodGhpcy5jdXJyZW50UHV6emxlLmlkKTtcbiAgICAgIH0sXG4gICAgICBvblJvdGF0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50UHV6emxlLm1vZGUgPT09ICdtb3NhaWMnKSB0aGlzLm1vc2FpY0N0cmwucm90YXRlU2VsZWN0ZWQoMSk7XG4gICAgICAgIGVsc2UgdGhpcy50b3dlckN0cmwudG9nZ2xlRmFjZVNlbGVjdGVkKCk7XG4gICAgICB9LFxuICAgICAgb25GbGlwOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRQdXp6bGUubW9kZSA9PT0gJ21vc2FpYycpIHRoaXMubW9zYWljQ3RybC5mbGlwU2VsZWN0ZWQoKTtcbiAgICAgIH0sXG4gICAgICBvbkhpbnQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50UHV6emxlLm1vZGUgPT09ICdtb3NhaWMnKSB0aGlzLm1vc2FpY0N0cmwuc2hvd0hpbnQoKTtcbiAgICAgICAgZWxzZSB0aGlzLnRvd2VyQ3RybC5zaG93SGludCgpO1xuICAgICAgfSxcbiAgICAgIG9uUmVzZXQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnVpLmhpZGVDZWxlYnJhdGlvbigpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdjZWxlYnJhdGluZycpIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50UHV6emxlLm1vZGUgPT09ICdtb3NhaWMnKSB0aGlzLm1vc2FpY0N0cmwucmVzZXRQdXp6bGUoKTtcbiAgICAgICAgZWxzZSB0aGlzLnRvd2VyQ3RybC5yZXNldFB1enpsZSgpO1xuICAgICAgICB0aGlzLnN5bmNIZWFkZXJBbmRTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBjb25zdCBuZXh0ID0gIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKG5leHQpO1xuICAgICAgICB0aGlzLnNhdmUubXV0ZWQgPSBuZXh0O1xuICAgICAgICB0aGlzLnVpLnVwZGF0ZUdlYXJzQW5kTXV0ZSh0aGlzLnNhdmUpO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICAgIH0sXG4gICAgICBvbkJ1eU9yVG9nZ2xlVG9vbDogKHRvb2xJZCkgPT4gdGhpcy5oYW5kbGVUb29sQWN0aW9uKHRvb2xJZCksXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBIeWRyYXRlIHNhdmVkIHN0YXRlIHdpdGhvdXQgYmxvY2tpbmcgc3RhcnR1cCBsb25nXG4gICAgY29uc3QgW2xvYWRlZFNhdmVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZFNhdmVEYXRhKCksXG4gICAgICB0aGlzLnNjZW5lQ3RybC5sb2FkTW9kZWxzKCksXG4gICAgICB0aGlzLnRvd2VyQ3RybC5pbml0UGh5c2ljcygpLFxuICAgIF0pO1xuXG4gICAgdGhpcy5zYXZlID0gbG9hZGVkU2F2ZTtcbiAgICB0aGlzLmF1ZGlvLnNldE11dGVkKHRoaXMuc2F2ZS5tdXRlZCk7XG4gICAgdGhpcy5hcHBseVBlcmtzVG9Db250cm9sbGVycygpO1xuXG4gICAgLy8gTG9hZCBpbml0aWFsIHB1enpsZSBvbnRvIHRoZSBsaXZlIHdvcmtiZW5jaCBiZWhpbmQgdGhlIFRpdGxlIG92ZXJsYXlcbiAgICB0aGlzLmxvYWRQdXp6bGVCeUlkKHRoaXMuc2F2ZS5jdXJyZW50UHV6emxlSWQgfHwgQUxMX1BVWlpMRVNbMF0uaWQsIGZhbHNlKTtcblxuICAgIC8vIFdhcm0gdXAgV2ViR0wyIHNoYWRlcnMgYmVoaW5kIHRoZSBsb2FkaW5nIFN0YXJ0IGdhdGVcbiAgICBhd2FpdCB3YXJtdXBTaGFkZXJzKHtcbiAgICAgIHJlbmRlcmVyOiB0aGlzLnNjZW5lQ3RybC5yZW5kZXJlcixcbiAgICAgIHNjZW5lOiB0aGlzLnNjZW5lQ3RybC5zY2VuZSxcbiAgICAgIGNhbWVyYTogdGhpcy5zY2VuZUN0cmwuY2FtZXJhLFxuICAgICAgdGV4dHVyZXM6IFtcbiAgICAgICAgdGhpcy5zY2VuZUN0cmwudGV4dHVyZXMuYmVlY2gsXG4gICAgICAgIHRoaXMuc2NlbmVDdHJsLnRleHR1cmVzLndhbG51dCxcbiAgICAgICAgdGhpcy5zY2VuZUN0cmwudGV4dHVyZXMuYnJhc3MsXG4gICAgICBdLFxuICAgIH0pO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyAuLi50aGlzLnNhdmUgfSkpO1xuICAgIHRoaXMudWkuc2V0UmVhZHkoKTtcbiAgICB0aGlzLnVpLnJlbmRlck1vZGFscyh0aGlzLnNhdmUsIHRoaXMuY3VycmVudFB1enpsZS5pZCk7XG5cbiAgICB0aGlzLnRpbWVyLnJlc2V0KCk7XG4gICAgdGhpcy5sb29wKHBlcmZvcm1hbmNlLm5vdygpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2hvd0dhbWVwbGF5KCk7XG4gICAgdGhpcy5zeW5jSGVhZGVyQW5kU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQZXJrc1RvQ29udHJvbGxlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuc2F2ZS5hY3RpdmVUb29scztcbiAgICB0aGlzLm1vc2FpY0N0cmwuc2V0UGVya3MoYS5jYWxpcGVyX2d1aWRlLCBhLmF1dG9fYWxpZ24sIGEuZ29sZGVuX2ZpbmlzaCk7XG4gICAgdGhpcy50b3dlckN0cmwuc2V0UGVya3MoYS5jYWxpcGVyX2d1aWRlLCBhLmF1dG9fYWxpZ24sIGEuZ29sZGVuX2ZpbmlzaCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRQdXp6bGVCeUlkKHB1enpsZUlkOiBzdHJpbmcsIHN3aXRjaFRvUGxheWluZyA9IHRydWUpOiB2b2lkIHtcbiAgICBjb25zdCBwdXp6bGUgPSBnZXRQdXp6bGVCeUlkKHB1enpsZUlkKTtcbiAgICB0aGlzLmN1cnJlbnRQdXp6bGUgPSBwdXp6bGU7XG4gICAgdGhpcy5zYXZlLmN1cnJlbnRQdXp6bGVJZCA9IHB1enpsZS5pZDtcbiAgICB0aGlzLnVpLmhpZGVDZWxlYnJhdGlvbigpO1xuICAgIHRoaXMudWkuaGlkZVRvYXN0KCk7XG4gICAgaWYgKHN3aXRjaFRvUGxheWluZyAmJiB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgfVxuXG4gICAgdGhpcy5zY2VuZUN0cmwuc2V0TW9kZUNhbWVyYShwdXp6bGUubW9kZSk7XG4gICAgaWYgKHB1enpsZS5tb2RlID09PSAnbW9zYWljJykge1xuICAgICAgdGhpcy50b3dlckN0cmwuZ3JvdXAudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5tb3NhaWNDdHJsLmdyb3VwLnZpc2libGUgPSB0cnVlO1xuICAgICAgdGhpcy5tb3NhaWNDdHJsLmxvYWRQdXp6bGUocHV6emxlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb3NhaWNDdHJsLmdyb3VwLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMudG93ZXJDdHJsLmdyb3VwLnZpc2libGUgPSB0cnVlO1xuICAgICAgdGhpcy50b3dlckN0cmwubG9hZFB1enpsZShwdXp6bGUpO1xuICAgIH1cblxuICAgIHRoaXMuYXBwbHlQZXJrc1RvQ29udHJvbGxlcnMoKTtcbiAgICB0aGlzLnVpLnJlbmRlck1vZGFscyh0aGlzLnNhdmUsIHB1enpsZS5pZCk7XG4gICAgdGhpcy5zeW5jSGVhZGVyQW5kU3RhdGUoKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUHV6emxlU29sdmVkKG9yaWdpbjogVEhSRUUuVmVjdG9yMyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2NlbGVicmF0aW5nJztcbiAgICBjb25zdCBmaXJzdENsZWFyID0gIXRoaXMuc2F2ZS5jb21wbGV0ZWRJZHMuaW5jbHVkZXModGhpcy5jdXJyZW50UHV6emxlLmlkKTtcbiAgICBjb25zdCBlYXJuZWQgPSBmaXJzdENsZWFyID8gdGhpcy5jdXJyZW50UHV6emxlLnJld2FyZEdlYXJzIDogMTtcblxuICAgIGlmIChmaXJzdENsZWFyKSB7XG4gICAgICB0aGlzLnNhdmUuY29tcGxldGVkSWRzLnB1c2godGhpcy5jdXJyZW50UHV6emxlLmlkKTtcbiAgICB9XG4gICAgdGhpcy5zYXZlLmdlYXJzICs9IGVhcm5lZDtcbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheSgnY2VsZWJyYXRlJywgMC45LCAwLjAxKTtcbiAgICB0aGlzLnNjZW5lQ3RybC50cmlnZ2VyQ2VsZWJyYXRpb24ob3JpZ2luKTtcbiAgICB0aGlzLnVpLnJlbmRlck1vZGFscyh0aGlzLnNhdmUsIHRoaXMuY3VycmVudFB1enpsZS5pZCk7XG4gICAgdGhpcy51aS5zaG93Q2VsZWJyYXRpb24odGhpcy5jdXJyZW50UHV6emxlLCBlYXJuZWQpO1xuICAgIHRoaXMuc3luY1N0YXRlU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVG9vbEFjdGlvbih0b29sSWQ6IFRvb2xJZCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgZGVmID0gV09SS0JFTkNIX1RPT0xTLmZpbmQoKHQpID0+IHQuaWQgPT09IHRvb2xJZCk7XG4gICAgaWYgKCFkZWYpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNhdmUudW5sb2NrZWRUb29scy5pbmNsdWRlcyh0b29sSWQpKSB7XG4gICAgICB0aGlzLnNhdmUuYWN0aXZlVG9vbHNbdG9vbElkXSA9ICF0aGlzLnNhdmUuYWN0aXZlVG9vbHNbdG9vbElkXTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KFxuICAgICAgICBgJHtkZWYubmFtZX0gJHt0aGlzLnNhdmUuYWN0aXZlVG9vbHNbdG9vbElkXSA/ICdlbmFibGVkIScgOiAndHVybmVkIG9mZi4nfWAsXG4gICAgICAgICdpbmZvJ1xuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2F2ZS5nZWFycyA+PSBkZWYuY29zdCkge1xuICAgICAgdGhpcy5zYXZlLmdlYXJzIC09IGRlZi5jb3N0O1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkVG9vbHMucHVzaCh0b29sSWQpO1xuICAgICAgdGhpcy5zYXZlLmFjdGl2ZVRvb2xzW3Rvb2xJZF0gPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdnZWFyX3VubG9jaycpO1xuICAgICAgdGhpcy5zY2VuZUN0cmwudHJpZ2dlckFydGlzYW5Ob2QoKTtcbiAgICAgIHRoaXMudWkuc2hvd1RvYXN0KGBVbmxvY2tlZCAke2RlZi5uYW1lfSFgLCAnZ29vZCcpO1xuICAgIH1cblxuICAgIHRoaXMuYXBwbHlQZXJrc1RvQ29udHJvbGxlcnMoKTtcbiAgICB0aGlzLnVpLnJlbmRlck1vZGFscyh0aGlzLnNhdmUsIHRoaXMuY3VycmVudFB1enpsZS5pZCk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5zeW5jU3RhdGVTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGVhZGVyQW5kU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgcGxhY2VkID1cbiAgICAgIHRoaXMuY3VycmVudFB1enpsZS5tb2RlID09PSAnbW9zYWljJ1xuICAgICAgICA/IHRoaXMubW9zYWljQ3RybC5nZXRQbGFjZWRDb3VudCgpXG4gICAgICAgIDogdGhpcy50b3dlckN0cmwuZ2V0UGxhY2VkQ291bnQoKTtcbiAgICBjb25zdCB0b3RhbCA9XG4gICAgICB0aGlzLmN1cnJlbnRQdXp6bGUubW9kZSA9PT0gJ21vc2FpYydcbiAgICAgICAgPyB0aGlzLm1vc2FpY0N0cmwuZ2V0VG90YWxDb3VudCgpXG4gICAgICAgIDogdGhpcy50b3dlckN0cmwuZ2V0VG90YWxDb3VudCgpO1xuXG4gICAgdGhpcy51aS5zeW5jUHV6emxlSGVhZGVyKHRoaXMuY3VycmVudFB1enpsZSwgcGxhY2VkLCB0b3RhbCk7XG4gICAgdGhpcy5zeW5jU3RhdGVTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU3RhdGVTbmFwc2hvdCgpOiB2b2lkIHtcbiAgICBjb25zdCBwbGFjZWQgPVxuICAgICAgdGhpcy5jdXJyZW50UHV6emxlLm1vZGUgPT09ICdtb3NhaWMnXG4gICAgICAgID8gdGhpcy5tb3NhaWNDdHJsLmdldFBsYWNlZENvdW50KClcbiAgICAgICAgOiB0aGlzLnRvd2VyQ3RybC5nZXRQbGFjZWRDb3VudCgpO1xuICAgIGNvbnN0IHRvdGFsID1cbiAgICAgIHRoaXMuY3VycmVudFB1enpsZS5tb2RlID09PSAnbW9zYWljJ1xuICAgICAgICA/IHRoaXMubW9zYWljQ3RybC5nZXRUb3RhbENvdW50KClcbiAgICAgICAgOiB0aGlzLnRvd2VyQ3RybC5nZXRUb3RhbENvdW50KCk7XG5cbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHRoaXMuc3RhdGUuZ2VhcnMgPSB0aGlzLnNhdmUuZ2VhcnM7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSA9IHRoaXMuc2F2ZS5nZWFycyAqIDEwICsgcGxhY2VkICogNTtcbiAgICB0aGlzLnN0YXRlLnB1enpsZUlkID0gdGhpcy5jdXJyZW50UHV6emxlLmlkO1xuICAgIHRoaXMuc3RhdGUubW9kZSA9IHRoaXMuY3VycmVudFB1enpsZS5tb2RlO1xuICAgIHRoaXMuc3RhdGUucGxhY2VkQ291bnQgPSBwbGFjZWQ7XG4gICAgdGhpcy5zdGF0ZS50b3RhbENvdW50ID0gdG90YWw7XG4gICAgdGhpcy5zdGF0ZS5jb21wbGV0ZWRDb3VudCA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRJZHMubGVuZ3RoO1xuICAgIHRoaXMuc3RhdGUucGxheWVyID0gdGhpcy5zY2VuZUN0cmwuZ2V0QXJ0aXNhblBvc2l0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU5kY0Zyb21DbGllbnQoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5uZGMueCA9ICgoY2xpZW50WCAtIHJlY3QubGVmdCkgLyBNYXRoLm1heCgxLCByZWN0LndpZHRoKSkgKiAyIC0gMTtcbiAgICB0aGlzLm5kYy55ID0gLSgoY2xpZW50WSAtIHJlY3QudG9wKSAvIE1hdGgubWF4KDEsIHJlY3QuaGVpZ2h0KSkgKiAyICsgMTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4gdGhpcy5zY2VuZUN0cmwuaGFuZGxlUmVzaXplKCkpO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgfSk7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudWkuaXNNb2RhbE9wZW4oKSkgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVOZGNGcm9tQ2xpZW50KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGNvbnN0IHBpY2tlZCA9XG4gICAgICAgIHRoaXMuY3VycmVudFB1enpsZS5tb2RlID09PSAnbW9zYWljJ1xuICAgICAgICAgID8gdGhpcy5tb3NhaWNDdHJsLm9uUG9pbnRlckRvd24odGhpcy5uZGMsIHRoaXMuc2NlbmVDdHJsLmNhbWVyYSlcbiAgICAgICAgICA6IHRoaXMudG93ZXJDdHJsLm9uUG9pbnRlckRvd24odGhpcy5uZGMsIHRoaXMuc2NlbmVDdHJsLmNhbWVyYSk7XG4gICAgICBpZiAocGlja2VkKSB7XG4gICAgICAgIHRoaXMucG9pbnRlckRvd24gPSB0cnVlO1xuICAgICAgICB0aGlzLmNhbnZhcy5jbGFzc0xpc3QuYWRkKCdkcmFnZ2luZycpO1xuICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZShlLnBvaW50ZXJJZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMucG9pbnRlckRvd24gfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVOZGNGcm9tQ2xpZW50KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRQdXp6bGUubW9kZSA9PT0gJ21vc2FpYycpIHtcbiAgICAgICAgdGhpcy5tb3NhaWNDdHJsLm9uUG9pbnRlck1vdmUodGhpcy5uZGMsIHRoaXMuc2NlbmVDdHJsLmNhbWVyYSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRvd2VyQ3RybC5vblBvaW50ZXJNb3ZlKHRoaXMubmRjLCB0aGlzLnNjZW5lQ3RybC5jYW1lcmEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgcmVsZWFzZURyYWcgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMucG9pbnRlckRvd24pIHJldHVybjtcbiAgICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICAgIHRoaXMuY2FudmFzLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWdnaW5nJyk7XG4gICAgICBpZiAodGhpcy5jdXJyZW50UHV6emxlLm1vZGUgPT09ICdtb3NhaWMnKSB7XG4gICAgICAgIHRoaXMubW9zYWljQ3RybC5vblBvaW50ZXJVcCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50b3dlckN0cmwub25Qb2ludGVyVXAoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIHJlbGVhc2VEcmFnKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgcmVsZWFzZURyYWcpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnVpLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdLZXlSJyB8fCBlLmNvZGUgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRQdXp6bGUubW9kZSA9PT0gJ21vc2FpYycpIHRoaXMubW9zYWljQ3RybC5yb3RhdGVTZWxlY3RlZCgxKTtcbiAgICAgICAgZWxzZSB0aGlzLnRvd2VyQ3RybC50b2dnbGVGYWNlU2VsZWN0ZWQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UScgfHwgZS5jb2RlID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRQdXp6bGUubW9kZSA9PT0gJ21vc2FpYycpIHRoaXMubW9zYWljQ3RybC5yb3RhdGVTZWxlY3RlZCgtMSk7XG4gICAgICAgIGVsc2UgdGhpcy50b3dlckN0cmwudG9nZ2xlRmFjZVNlbGVjdGVkKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUYnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudFB1enpsZS5tb2RlID09PSAnbW9zYWljJykgdGhpcy5tb3NhaWNDdHJsLmZsaXBTZWxlY3RlZCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlIJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRQdXp6bGUubW9kZSA9PT0gJ21vc2FpYycpIHRoaXMubW9zYWljQ3RybC5zaG93SGludCgpO1xuICAgICAgICBlbHNlIHRoaXMudG93ZXJDdHJsLnNob3dIaW50KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgKCkgPT4ge1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy51aS5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBjb25zdCBub3cgPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgcHJldiA9IEJvb2xlYW4odGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XSk7XG4gICAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdID0gbm93O1xuICAgICAgcmV0dXJuIG5vdyAmJiAhcHJldjtcbiAgICB9O1xuXG4gICAgaWYgKHByZXNzZWQoMCkgfHwgcHJlc3NlZCg1KSkge1xuICAgICAgLy8gQSBvciBSQjogUm90YXRlIC8gVHVybiBGYWNlXG4gICAgICBpZiAodGhpcy5jdXJyZW50UHV6emxlLm1vZGUgPT09ICdtb3NhaWMnKSB0aGlzLm1vc2FpY0N0cmwucm90YXRlU2VsZWN0ZWQoMSk7XG4gICAgICBlbHNlIHRoaXMudG93ZXJDdHJsLnRvZ2dsZUZhY2VTZWxlY3RlZCgpO1xuICAgIH1cbiAgICBpZiAocHJlc3NlZCgyKSkge1xuICAgICAgLy8gWDogRmxpcFxuICAgICAgaWYgKHRoaXMuY3VycmVudFB1enpsZS5tb2RlID09PSAnbW9zYWljJykgdGhpcy5tb3NhaWNDdHJsLmZsaXBTZWxlY3RlZCgpO1xuICAgIH1cbiAgICBpZiAocHJlc3NlZCgzKSkge1xuICAgICAgLy8gWTogSGludFxuICAgICAgaWYgKHRoaXMuY3VycmVudFB1enpsZS5tb2RlID09PSAnbW9zYWljJykgdGhpcy5tb3NhaWNDdHJsLnNob3dIaW50KCk7XG4gICAgICBlbHNlIHRoaXMudG93ZXJDdHJsLnNob3dIaW50KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgIHRoaXMuc2NlbmVDdHJsLnVwZGF0ZShkdCk7XG4gICAgaWYgKHRoaXMuY3VycmVudFB1enpsZS5tb2RlID09PSAnbW9zYWljJykge1xuICAgICAgdGhpcy5tb3NhaWNDdHJsLnVwZGF0ZShkdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudG93ZXJDdHJsLnVwZGF0ZShkdCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1N0YXRlU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9IChub3c6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgICB0aGlzLnRpbWVyLnVwZGF0ZShub3cpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4odGhpcy50aW1lci5nZXREZWx0YSgpLCAwLjA1KTtcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHRoaXMuc2NlbmVDdHJsLnJlbmRlcigpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKDEgLyA2MCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2VsZWN0UHV6emxlOiAocHV6emxlSWQ6IHN0cmluZykgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMubG9hZFB1enpsZUJ5SWQocHV6emxlSWQsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIHNvbHZlQ3VycmVudDogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRQdXp6bGUubW9kZSA9PT0gJ21vc2FpYycpIHtcbiAgICAgICAgICB0aGlzLm1vc2FpY0N0cmwuc29sdmVJbnN0YW50bHkoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRvd2VyQ3RybC5zb2x2ZUluc3RhbnRseSgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IENsb2Nrd29ya1dvb2RzaG9wR2FtZSgpO1xudm9pZCBhcHAuYm9vdCgpO1xuIiwgImV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICd3b29kX3BpY2snXG4gIHwgJ3dvb2Rfc25hcCdcbiAgfCAnd29vZF9yb3RhdGUnXG4gIHwgJ3dvb2RfZmxpcCdcbiAgfCAnYmxvY2tfcGxhY2UnXG4gIHwgJ2Jsb2NrX3dvYmJsZSdcbiAgfCAnY2VsZWJyYXRlJ1xuICB8ICdnZWFyX3VubG9jaydcbiAgfCAndWlfY2xpY2snO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhOYW1lLCBzdHJpbmc+ID0ge1xuICB3b29kX3BpY2s6ICdhc3NldHMvYXVkaW8vd29vZF9waWNrLndhdicsXG4gIHdvb2Rfc25hcDogJ2Fzc2V0cy9hdWRpby93b29kX3NuYXAud2F2JyxcbiAgd29vZF9yb3RhdGU6ICdhc3NldHMvYXVkaW8vd29vZF9yb3RhdGUud2F2JyxcbiAgd29vZF9mbGlwOiAnYXNzZXRzL2F1ZGlvL3dvb2RfZmxpcC53YXYnLFxuICBibG9ja19wbGFjZTogJ2Fzc2V0cy9hdWRpby9ibG9ja19wbGFjZS53YXYnLFxuICBibG9ja193b2JibGU6ICdhc3NldHMvYXVkaW8vYmxvY2tfd29iYmxlLndhdicsXG4gIGNlbGVicmF0ZTogJ2Fzc2V0cy9hdWRpby9jZWxlYnJhdGUud2F2JyxcbiAgZ2Vhcl91bmxvY2s6ICdhc3NldHMvYXVkaW8vZ2Vhcl91bmxvY2sud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcEF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4QnVmZmVycyA9IG5ldyBNYXA8U2Z4TmFtZSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgdGhpcy5tYXN0ZXJHYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICB0aGlzLm1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IHRoaXMubXV0ZWQgPyAwIDogMC44NTtcbiAgICAgICAgdGhpcy5tYXN0ZXJHYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtRWwpIHtcbiAgICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX3dvb2RzaG9wLm1wMycpO1xuICAgICAgYXVkaW8ubG9vcCA9IHRydWU7XG4gICAgICBhdWRpby52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjg7XG4gICAgICB0aGlzLmJnbUVsID0gYXVkaW87XG4gICAgfVxuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9GSUxFUykgYXMgQXJyYXk8W1NmeE5hbWUsIHN0cmluZ10+O1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgZW50cmllcy5tYXAoYXN5bmMgKFtuYW1lLCB1cmxdKSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgICBpZiAoIXJlcy5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5zZnhCdWZmZXJzLnNldChuYW1lLCBkZWNvZGVkKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gSWdub3JlIGluZGl2aWR1YWwgYXVkaW8gZmV0Y2ggZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgICAgICB9XG4gICAgICB9KVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMubWFzdGVyR2Fpbikge1xuICAgICAgdGhpcy5tYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAwLjg1O1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgdGhpcy5iZ21FbC52b2x1bWUgPSBtdXRlZCA/IDAgOiAwLjI4O1xuICAgICAgaWYgKG11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgdm9sdW1lID0gMC44NSwgcGl0Y2hKaXR0ZXIgPSAwLjA0KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4pIHJldHVybjtcbiAgICBjb25zdCBidWYgPSB0aGlzLnNmeEJ1ZmZlcnMuZ2V0KG5hbWUpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIHNyYy5wbGF5YmFja1JhdGUudmFsdWUgPSAxICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBwaXRjaEppdHRlcjtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLm1hc3RlckdhaW4pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYWZlIG5vLW9wIGlmIGF1ZGlvIGNvbnRleHQgaXMgdW5hdmFpbGFibGVcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBTSEFQRV8yRF9TUEVDUyB9IGZyb20gJy4vcHV6emxlcyc7XG5pbXBvcnQgdHlwZSB7IE1vc2FpY1B1enpsZURlZiwgTW9zYWljU2xvdERlZiwgU2hhcGUyRFR5cGUgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgU2hhcmVkVGV4dHVyZXMgfSBmcm9tICcuL3dvcmtzaG9wU2NlbmUnO1xuXG5jb25zdCBQSUVDRV9IRUlHSFQgPSAwLjI0O1xuY29uc3QgQk9BUkRfT0ZGU0VUX1ggPSAtMS4xNTtcbmNvbnN0IEJPQVJEX09GRlNFVF9aID0gMC4xNTtcblxuaW50ZXJmYWNlIE1vc2FpY1Nsb3RSdW50aW1lIHtcbiAgZGVmOiBNb3NhaWNTbG90RGVmO1xuICB3b3JsZFg6IG51bWJlcjtcbiAgd29ybGRaOiBudW1iZXI7XG4gIG9jY3VwaWVkQnk6IE1vc2FpY1BpZWNlUnVudGltZSB8IG51bGw7XG4gIG91dGxpbmVMaW5lOiBUSFJFRS5MaW5lTG9vcDtcbiAgaGlnaGxpZ2h0TWVzaDogVEhSRUUuTWVzaDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNb3NhaWNQaWVjZVJ1bnRpbWUge1xuICBpZDogc3RyaW5nO1xuICBzaGFwZTogU2hhcGUyRFR5cGU7XG4gIGNvbG9yOiBudW1iZXI7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIG1hdGVyaWFsOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbDtcbiAgaG9tZVBvczogVEhSRUUuVmVjdG9yMztcbiAgcm90RGVnOiBudW1iZXI7XG4gIGZsaXBwZWQ6IGJvb2xlYW47XG4gIHNuYXBwZWRTbG90OiBNb3NhaWNTbG90UnVudGltZSB8IG51bGw7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTW9zYWljQ2FsbGJhY2tzIHtcbiAgb25TZWxlY3RQaWVjZTogKGxhYmVsOiBzdHJpbmcsIGF0dHJzOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uUGllY2VTbmFwcGVkOiAocGxhY2VkOiBudW1iZXIsIHRvdGFsOiBudW1iZXIsIHBvczogVEhSRUUuVmVjdG9yMykgPT4gdm9pZDtcbiAgb25QdXp6bGVTb2x2ZWQ6IChvcmlnaW46IFRIUkVFLlZlY3RvcjMpID0+IHZvaWQ7XG4gIG9uUGxheVNmeDogKG5hbWU6ICd3b29kX3BpY2snIHwgJ3dvb2Rfc25hcCcgfCAnd29vZF9yb3RhdGUnIHwgJ3dvb2RfZmxpcCcpID0+IHZvaWQ7XG4gIG9uRmVlZGJhY2s6IChtc2c6IHN0cmluZywgdG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2luZm8nKSA9PiB2b2lkO1xufVxuXG5mdW5jdGlvbiBidWlsZEV4dHJ1ZGVkU2hhcGVHZW9tZXRyeShzaGFwZVR5cGU6IFNoYXBlMkRUeXBlLCB0aGlja25lc3M6IG51bWJlcik6IFRIUkVFLkV4dHJ1ZGVHZW9tZXRyeSB7XG4gIGNvbnN0IHNwZWMgPSBTSEFQRV8yRF9TUEVDU1tzaGFwZVR5cGVdO1xuICBjb25zdCBzaGFwZSA9IG5ldyBUSFJFRS5TaGFwZSgpO1xuICAvLyBUSFJFRS5TaGFwZSBpcyBpbiBYWTsgd2hlbiB3ZSByb3RhdGVYKE1hdGguUEkgLyAyKSwgbG9jYWwgKHgsIHkpIG1hcHMgdG8gKHgsIHopIG9uIHRoZSB3b3JrYmVuY2ghXG4gIHNwZWMudmVydGljZXMuZm9yRWFjaCgoW3Z4LCB2el0sIGlkeCkgPT4ge1xuICAgIC8vIFNsaWdodGx5IGluc2V0IGJ5IDAuMDE1IHNvIGFkamFjZW50IHdvb2RlbiB0aWxlcyBoYXZlIGEgY3Jpc3AgYmV2ZWwgc2VhbVxuICAgIGNvbnN0IHN4ID0gdnggKiAwLjk4NTtcbiAgICBjb25zdCBzeiA9IHZ6ICogMC45ODU7XG4gICAgaWYgKGlkeCA9PT0gMCkgc2hhcGUubW92ZVRvKHN4LCBzeik7XG4gICAgZWxzZSBzaGFwZS5saW5lVG8oc3gsIHN6KTtcbiAgfSk7XG4gIHNoYXBlLmNsb3NlUGF0aCgpO1xuXG4gIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5FeHRydWRlR2VvbWV0cnkoc2hhcGUsIHtcbiAgICBkZXB0aDogdGhpY2tuZXNzLFxuICAgIGJldmVsRW5hYmxlZDogdHJ1ZSxcbiAgICBiZXZlbFRoaWNrbmVzczogMC4wMjUsXG4gICAgYmV2ZWxTaXplOiAwLjAyLFxuICAgIGJldmVsU2VnbWVudHM6IDIsXG4gIH0pO1xuICBnZW8ucm90YXRlWChNYXRoLlBJIC8gMik7XG4gIC8vIEFmdGVyIHJvdGF0ZVgoK1BJLzIpLCBleHRydWRlIGRlcHRoIGdvZXMgZnJvbSAwIGRvd24gdG8gLXRoaWNrbmVzczsgdHJhbnNsYXRlIHNvIGJvdHRvbSBpcyBhdCB5ID0gMFxuICBnZW8udHJhbnNsYXRlKDAsIHRoaWNrbmVzcywgMCk7XG4gIGdlby5jb21wdXRlVmVydGV4Tm9ybWFscygpO1xuICByZXR1cm4gZ2VvO1xufVxuXG5mdW5jdGlvbiBidWlsZEZsYXRQb2x5Z29uR2VvbWV0cnkoc2hhcGVUeXBlOiBTaGFwZTJEVHlwZSwgc2NhbGUgPSAwLjk5KTogVEhSRUUuU2hhcGVHZW9tZXRyeSB7XG4gIGNvbnN0IHNwZWMgPSBTSEFQRV8yRF9TUEVDU1tzaGFwZVR5cGVdO1xuICBjb25zdCBzaGFwZSA9IG5ldyBUSFJFRS5TaGFwZSgpO1xuICBzcGVjLnZlcnRpY2VzLmZvckVhY2goKFt2eCwgdnpdLCBpZHgpID0+IHtcbiAgICBpZiAoaWR4ID09PSAwKSBzaGFwZS5tb3ZlVG8odnggKiBzY2FsZSwgdnogKiBzY2FsZSk7XG4gICAgZWxzZSBzaGFwZS5saW5lVG8odnggKiBzY2FsZSwgdnogKiBzY2FsZSk7XG4gIH0pO1xuICBzaGFwZS5jbG9zZVBhdGgoKTtcbiAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLlNoYXBlR2VvbWV0cnkoc2hhcGUpO1xuICBnZW8ucm90YXRlWChNYXRoLlBJIC8gMik7XG4gIHJldHVybiBnZW87XG59XG5cbmZ1bmN0aW9uIGJ1aWxkT3V0bGluZUxvb3Aoc2hhcGVUeXBlOiBTaGFwZTJEVHlwZSwgY29sb3I6IG51bWJlcik6IFRIUkVFLkxpbmVMb29wIHtcbiAgY29uc3Qgc3BlYyA9IFNIQVBFXzJEX1NQRUNTW3NoYXBlVHlwZV07XG4gIGNvbnN0IHB0cyA9IHNwZWMudmVydGljZXMubWFwKChbdngsIHZ6XSkgPT4gbmV3IFRIUkVFLlZlY3RvcjModngsIDAsIHZ6KSk7XG4gIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpLnNldEZyb21Qb2ludHMocHRzKTtcbiAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLkxpbmVCYXNpY01hdGVyaWFsKHsgY29sb3IsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjcyIH0pO1xuICByZXR1cm4gbmV3IFRIUkVFLkxpbmVMb29wKGdlbywgbWF0KTtcbn1cblxuZnVuY3Rpb24gYW5nbGVEaWZmTW9kKGFEZWc6IG51bWJlciwgYkRlZzogbnVtYmVyLCBwZXJpb2REZWc6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGRpZmYgPSAoKChhRGVnIC0gYkRlZykgJSBwZXJpb2REZWcpICsgcGVyaW9kRGVnKSAlIHBlcmlvZERlZztcbiAgcmV0dXJuIE1hdGgubWluKGRpZmYsIHBlcmlvZERlZyAtIGRpZmYpO1xufVxuXG5leHBvcnQgY2xhc3MgTW9zYWljQ29udHJvbGxlciB7XG4gIHB1YmxpYyByZWFkb25seSBncm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBwcml2YXRlIHJlYWRvbmx5IHRleHR1cmVzOiBTaGFyZWRUZXh0dXJlcztcbiAgcHJpdmF0ZSByZWFkb25seSBjYWxsYmFja3M6IE1vc2FpY0NhbGxiYWNrcztcblxuICBwcml2YXRlIHB1enpsZTogTW9zYWljUHV6emxlRGVmIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2xvdHM6IE1vc2FpY1Nsb3RSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBwaWVjZXM6IE1vc2FpY1BpZWNlUnVudGltZVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRQaWVjZTogTW9zYWljUGllY2VSdW50aW1lIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdQaWVjZTogTW9zYWljUGllY2VSdW50aW1lIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ09mZnNldCA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gIHByaXZhdGUgaG92ZXJTbG90OiBNb3NhaWNTbG90UnVudGltZSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgY2FsaXBlckd1aWRlID0gZmFsc2U7XG4gIHByaXZhdGUgYXV0b0FsaWduID0gZmFsc2U7XG4gIHByaXZhdGUgZ29sZGVuRmluaXNoID0gZmFsc2U7XG4gIHByaXZhdGUgc29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgY2VsZWJyYXRlQWdlID0gMDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGRyYWdQbGFuZSA9IG5ldyBUSFJFRS5QbGFuZShuZXcgVEhSRUUuVmVjdG9yMygwLCAxLCAwKSwgLTAuMTgpO1xuICBwcml2YXRlIHJlYWRvbmx5IHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcblxuICBjb25zdHJ1Y3Rvcih0ZXh0dXJlczogU2hhcmVkVGV4dHVyZXMsIGNhbGxiYWNrczogTW9zYWljQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy50ZXh0dXJlcyA9IHRleHR1cmVzO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuZ3JvdXAubmFtZSA9ICdNb3NhaWNNb2RlR3JvdXAnO1xuICB9XG5cbiAgcHVibGljIHNldFBlcmtzKGNhbGlwZXJHdWlkZTogYm9vbGVhbiwgYXV0b0FsaWduOiBib29sZWFuLCBnb2xkZW5GaW5pc2g6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNhbGlwZXJHdWlkZSA9IGNhbGlwZXJHdWlkZTtcbiAgICB0aGlzLmF1dG9BbGlnbiA9IGF1dG9BbGlnbjtcbiAgICB0aGlzLmdvbGRlbkZpbmlzaCA9IGdvbGRlbkZpbmlzaDtcbiAgICB0aGlzLmFwcGx5UGVya1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQZXJrVmlzdWFscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgY29uc3QgbWF0ID0gcy5vdXRsaW5lTGluZS5tYXRlcmlhbCBhcyBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbDtcbiAgICAgIG1hdC5vcGFjaXR5ID0gdGhpcy5jYWxpcGVyR3VpZGUgPyAwLjkyIDogMC4zMjtcbiAgICAgIG1hdC5jb2xvci5zZXRIZXgodGhpcy5jYWxpcGVyR3VpZGUgPyAweGZmZGY2YiA6IDB4Y2ZhOTdlKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGllY2VzKSB7XG4gICAgICBwLm1hdGVyaWFsLm1ldGFsbmVzcyA9IHRoaXMuZ29sZGVuRmluaXNoID8gMC40MiA6IDAuMDU7XG4gICAgICBwLm1hdGVyaWFsLnJvdWdobmVzcyA9IHRoaXMuZ29sZGVuRmluaXNoID8gMC4yNiA6IDAuNDI7XG4gICAgICBwLm1hdGVyaWFsLmVtaXNzaXZlLnNldEhleCh0aGlzLmdvbGRlbkZpbmlzaCA/IDB4NWMzZTA4IDogMHgwMDAwMDApO1xuICAgICAgcC5tYXRlcmlhbC5lbWlzc2l2ZUludGVuc2l0eSA9IHRoaXMuZ29sZGVuRmluaXNoID8gMC4yMiA6IDA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxvYWRQdXp6bGUocHV6emxlOiBNb3NhaWNQdXp6bGVEZWYpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyKCk7XG4gICAgdGhpcy5wdXp6bGUgPSBwdXp6bGU7XG4gICAgdGhpcy5zb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNlbGVicmF0ZUFnZSA9IDA7XG5cbiAgICAvLyAxLiBCdWlsZCByZWNlc3NlZCB3b29kZW4gcHV6emxlIGJvYXJkIGJhY2tpbmcgdW5kZXIgdGhlIHNpbGhvdWV0dGVcbiAgICBjb25zdCBib2FyZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHRoaXMudGV4dHVyZXMud2FsbnV0LFxuICAgICAgcm91Z2huZXNzOiAwLjQ4LFxuICAgICAgbWV0YWxuZXNzOiAwLjA0LFxuICAgIH0pO1xuICAgIGNvbnN0IGJvYXJkUGxhdGUgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoNS42LCAwLjE0LCA1LjQpLCBib2FyZE1hdCk7XG4gICAgYm9hcmRQbGF0ZS5wb3NpdGlvbi5zZXQoQk9BUkRfT0ZGU0VUX1gsIDAuMDcsIEJPQVJEX09GRlNFVF9aKTtcbiAgICBib2FyZFBsYXRlLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIGJvYXJkUGxhdGUuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5ncm91cC5hZGQoYm9hcmRQbGF0ZSk7XG5cbiAgICAvLyBTdWJ0bGUgYnJhc3MgYm9yZGVyIGFyb3VuZCB0aGUgbW9zYWljIGJvYXJkXG4gICAgY29uc3QgYnJhc3NGcmFtZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHRoaXMudGV4dHVyZXMuYnJhc3MsXG4gICAgICByb3VnaG5lc3M6IDAuMyxcbiAgICAgIG1ldGFsbmVzczogMC44MixcbiAgICB9KTtcbiAgICBjb25zdCBmcmFtZVJpbSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSg1Ljc2LCAwLjA4LCA1LjU2KSwgYnJhc3NGcmFtZU1hdCk7XG4gICAgZnJhbWVSaW0ucG9zaXRpb24uc2V0KEJPQVJEX09GRlNFVF9YLCAwLjA0LCBCT0FSRF9PRkZTRVRfWik7XG4gICAgZnJhbWVSaW0ucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5ncm91cC5hZGQoZnJhbWVSaW0pO1xuXG4gICAgLy8gMi4gQnVpbGQgd29vZGVuIHRyYXkgb24gdGhlIHJpZ2h0IHNpZGUgZm9yIHVucGxhY2VkIHBpZWNlc1xuICAgIGNvbnN0IHRyYXlNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiB0aGlzLnRleHR1cmVzLmJlZWNoLFxuICAgICAgY29sb3I6IDB4ZDliMzgyLFxuICAgICAgcm91Z2huZXNzOiAwLjU1LFxuICAgIH0pO1xuICAgIGNvbnN0IHRyYXkgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMy44LCAwLjA4LCA1LjQpLCB0cmF5TWF0KTtcbiAgICB0cmF5LnBvc2l0aW9uLnNldCgzLjg1LCAwLjA0LCBCT0FSRF9PRkZTRVRfWik7XG4gICAgdHJheS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLmdyb3VwLmFkZCh0cmF5KTtcblxuICAgIC8vIDMuIEJ1aWxkIHRhcmdldCBzaWxob3VldHRlIHJlY2Vzc2VzICsgc25hcCBwcmV2aWV3IG92ZXJsYXlzXG4gICAgY29uc3QgcmVjZXNzTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGU2Y2ZhOCxcbiAgICAgIHJvdWdobmVzczogMC43OCxcbiAgICAgIG1ldGFsbmVzczogMC4wLFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3Qgc2xvdERlZiBvZiBwdXp6bGUuc2xvdHMpIHtcbiAgICAgIGNvbnN0IHdvcmxkWCA9IEJPQVJEX09GRlNFVF9YICsgc2xvdERlZi54O1xuICAgICAgY29uc3Qgd29ybGRaID0gQk9BUkRfT0ZGU0VUX1ogKyBzbG90RGVmLno7XG4gICAgICBjb25zdCByb3RSYWQgPSAtVEhSRUUuTWF0aFV0aWxzLmRlZ1RvUmFkKHNsb3REZWYucm90RGVnKTtcbiAgICAgIGNvbnN0IGZsaXBTY2FsZVggPSBzbG90RGVmLmZsaXBwZWQgPyAtMSA6IDE7XG5cbiAgICAgIC8vIEhpZ2gtY29udHJhc3QgcmVjZXNzZWQgbWFwbGUvcGFyY2htZW50IHNpbGhvdWV0dGUgY2F2aXR5IGluc2lkZSB0aGUgd2FsbnV0IGJvYXJkXG4gICAgICBjb25zdCByZWNlc3NHZW8gPSBidWlsZEZsYXRQb2x5Z29uR2VvbWV0cnkoc2xvdERlZi5zaGFwZSwgMS4wMDUpO1xuICAgICAgY29uc3QgcmVjZXNzID0gbmV3IFRIUkVFLk1lc2gocmVjZXNzR2VvLCByZWNlc3NNYXQpO1xuICAgICAgcmVjZXNzLnBvc2l0aW9uLnNldCh3b3JsZFgsIDAuMTQ2LCB3b3JsZFopO1xuICAgICAgcmVjZXNzLnJvdGF0aW9uLnkgPSByb3RSYWQ7XG4gICAgICByZWNlc3Muc2NhbGUueCA9IGZsaXBTY2FsZVg7XG4gICAgICByZWNlc3MucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB0aGlzLmdyb3VwLmFkZChyZWNlc3MpO1xuXG4gICAgICAvLyBTdWJ0bGUgc2xvdCBvdXRsaW5lIChicmlnaHRlciB3aXRoIENhbGlwZXIgU25hcCBHdWlkZSlcbiAgICAgIGNvbnN0IG91dGxpbmUgPSBidWlsZE91dGxpbmVMb29wKHNsb3REZWYuc2hhcGUsIDB4OGY1YjJjKTtcbiAgICAgIG91dGxpbmUucG9zaXRpb24uc2V0KHdvcmxkWCwgMC4xNTYsIHdvcmxkWik7XG4gICAgICBvdXRsaW5lLnJvdGF0aW9uLnkgPSByb3RSYWQ7XG4gICAgICBvdXRsaW5lLnNjYWxlLnggPSBmbGlwU2NhbGVYO1xuICAgICAgdGhpcy5ncm91cC5hZGQob3V0bGluZSk7XG5cbiAgICAgIC8vIEdsb3dpbmcgYnJhc3Mgc25hcCBwcmV2aWV3IG1lc2ggKHNob3duIHdoZW4gaG92ZXJpbmcgd2l0aCBjb21wYXRpYmxlIHBpZWNlKVxuICAgICAgY29uc3QgaGlHZW8gPSBidWlsZEZsYXRQb2x5Z29uR2VvbWV0cnkoc2xvdERlZi5zaGFwZSwgMC45OCk7XG4gICAgICBjb25zdCBoaU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmZTA2NixcbiAgICAgICAgZW1pc3NpdmU6IDB4ZjRiOTQyLFxuICAgICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC45LFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC42NSxcbiAgICAgICAgcm91Z2huZXNzOiAwLjMsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGhpTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGhpR2VvLCBoaU1hdCk7XG4gICAgICBoaU1lc2gucG9zaXRpb24uc2V0KHdvcmxkWCwgMC4xNjIsIHdvcmxkWik7XG4gICAgICBoaU1lc2gucm90YXRpb24ueSA9IHJvdFJhZDtcbiAgICAgIGhpTWVzaC5zY2FsZS54ID0gZmxpcFNjYWxlWDtcbiAgICAgIGhpTWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLmdyb3VwLmFkZChoaU1lc2gpO1xuXG4gICAgICB0aGlzLnNsb3RzLnB1c2goe1xuICAgICAgICBkZWY6IHNsb3REZWYsXG4gICAgICAgIHdvcmxkWCxcbiAgICAgICAgd29ybGRaLFxuICAgICAgICBvY2N1cGllZEJ5OiBudWxsLFxuICAgICAgICBvdXRsaW5lTGluZTogb3V0bGluZSxcbiAgICAgICAgaGlnaGxpZ2h0TWVzaDogaGlNZXNoLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNC4gU3Bhd24gZHJhZ2dhYmxlIHBhaW50ZWQgd29vZGVuIHBpZWNlcyBuZWF0bHkgaW4gdGhlIHJpZ2h0LXNpZGUgdHJheVxuICAgIGNvbnN0IGNvbHMgPSAyO1xuICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwocHV6emxlLnNsb3RzLmxlbmd0aCAvIGNvbHMpO1xuICAgIHB1enpsZS5zbG90cy5mb3JFYWNoKChzbG90RGVmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbCA9IGlkeCAlIGNvbHM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGlkeCAvIGNvbHMpO1xuICAgICAgY29uc3QgdHJheVggPSAzLjA1ICsgY29sICogMS42NTtcbiAgICAgIGNvbnN0IHRyYXlaID0gQk9BUkRfT0ZGU0VUX1ogLSAoKHJvd3MgLSAxKSAqIDEuNDUpIC8gMiArIHJvdyAqIDEuNDU7XG5cbiAgICAgIGNvbnN0IGdlbyA9IGJ1aWxkRXh0cnVkZWRTaGFwZUdlb21ldHJ5KHNsb3REZWYuc2hhcGUsIFBJRUNFX0hFSUdIVCk7XG4gICAgICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICBtYXA6IHRoaXMudGV4dHVyZXMuYmVlY2gsXG4gICAgICAgIGNvbG9yOiBzbG90RGVmLmNvbG9yLFxuICAgICAgICByb3VnaG5lc3M6IDAuNDIsXG4gICAgICAgIG1ldGFsbmVzczogMC4wNSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTtcbiAgICAgIG1lc2guY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICBtZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuXG4gICAgICAvLyBTdGFydCBwaWVjZXMgcm90YXRlZCBvZmYgYnkgMSBvciAyIHN0ZXBzIHNvIHJvdGF0aW5nIGlzIGVuZ2FnaW5nIHJpZ2h0IGF3YXlcbiAgICAgIGNvbnN0IHN0YXJ0Um90T2Zmc2V0ID0gKChpZHggJSAzKSArIDEpICogcHV6emxlLnJvdFN0ZXBEZWc7XG4gICAgICBjb25zdCBpbml0Um90ID0gKHNsb3REZWYucm90RGVnICsgc3RhcnRSb3RPZmZzZXQpICUgMzYwO1xuICAgICAgY29uc3QgaW5pdEZsaXAgPSBmYWxzZTtcblxuICAgICAgY29uc3QgaG9tZVBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKHRyYXlYLCAwLjA4LCB0cmF5Wik7XG4gICAgICBtZXNoLnBvc2l0aW9uLmNvcHkoaG9tZVBvcyk7XG4gICAgICBtZXNoLnJvdGF0aW9uLnkgPSAtVEhSRUUuTWF0aFV0aWxzLmRlZ1RvUmFkKGluaXRSb3QpO1xuICAgICAgbWVzaC5zY2FsZS54ID0gaW5pdEZsaXAgPyAtMSA6IDE7XG5cbiAgICAgIGNvbnN0IHBpZWNlOiBNb3NhaWNQaWVjZVJ1bnRpbWUgPSB7XG4gICAgICAgIGlkOiBgcGllY2VfJHtzbG90RGVmLmlkfWAsXG4gICAgICAgIHNoYXBlOiBzbG90RGVmLnNoYXBlLFxuICAgICAgICBjb2xvcjogc2xvdERlZi5jb2xvcixcbiAgICAgICAgbWVzaCxcbiAgICAgICAgbWF0ZXJpYWw6IG1hdCxcbiAgICAgICAgaG9tZVBvcyxcbiAgICAgICAgcm90RGVnOiBpbml0Um90LFxuICAgICAgICBmbGlwcGVkOiBpbml0RmxpcCxcbiAgICAgICAgc25hcHBlZFNsb3Q6IG51bGwsXG4gICAgICB9O1xuICAgICAgbWVzaC51c2VyRGF0YS5tb3NhaWNQaWVjZSA9IHBpZWNlO1xuICAgICAgdGhpcy5ncm91cC5hZGQobWVzaCk7XG4gICAgICB0aGlzLnBpZWNlcy5wdXNoKHBpZWNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYXBwbHlQZXJrVmlzdWFscygpO1xuICAgIGlmICh0aGlzLnBpZWNlcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNlbGVjdFBpZWNlKHRoaXMucGllY2VzWzBdKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFBpZWNlID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nUGllY2UgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJTbG90ID0gbnVsbDtcbiAgICB0aGlzLnNsb3RzID0gW107XG4gICAgdGhpcy5waWVjZXMgPSBbXTtcbiAgICB3aGlsZSAodGhpcy5ncm91cC5jaGlsZHJlbi5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjaGlsZCA9IHRoaXMuZ3JvdXAuY2hpbGRyZW5bMF07XG4gICAgICB0aGlzLmdyb3VwLnJlbW92ZShjaGlsZCk7XG4gICAgICBpZiAoKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmdlb21ldHJ5KSAoY2hpbGQgYXMgVEhSRUUuTWVzaCkuZ2VvbWV0cnkuZGlzcG9zZSgpO1xuICAgICAgY29uc3QgbWF0ID0gKGNoaWxkIGFzIFRIUkVFLk1lc2gpLm1hdGVyaWFsO1xuICAgICAgaWYgKEFycmF5LmlzQXJyYXkobWF0KSkgbWF0LmZvckVhY2goKG0pID0+IG0uZGlzcG9zZSgpKTtcbiAgICAgIGVsc2UgaWYgKG1hdCkgbWF0LmRpc3Bvc2UoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0UGxhY2VkQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zbG90cy5maWx0ZXIoKHMpID0+IHMub2NjdXBpZWRCeSAhPT0gbnVsbCkubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGdldFRvdGFsQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zbG90cy5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFBpZWNlKHBpZWNlOiBNb3NhaWNQaWVjZVJ1bnRpbWUgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFBpZWNlID0gcGllY2U7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGllY2VzKSB7XG4gICAgICBpZiAocCA9PT0gcGllY2UgJiYgIXAuc25hcHBlZFNsb3QpIHtcbiAgICAgICAgcC5tYXRlcmlhbC5lbWlzc2l2ZS5zZXRIZXgoMHg4YTVlMTApO1xuICAgICAgICBwLm1hdGVyaWFsLmVtaXNzaXZlSW50ZW5zaXR5ID0gMC4zNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAubWF0ZXJpYWwuZW1pc3NpdmUuc2V0SGV4KHRoaXMuZ29sZGVuRmluaXNoID8gMHg1YzNlMDggOiAweDAwMDAwMCk7XG4gICAgICAgIHAubWF0ZXJpYWwuZW1pc3NpdmVJbnRlbnNpdHkgPSB0aGlzLmdvbGRlbkZpbmlzaCA/IDAuMjIgOiAwO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAocGllY2UpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBTSEFQRV8yRF9TUEVDU1twaWVjZS5zaGFwZV07XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFBpZWNlKHNwZWMubGFiZWwsIHNwZWMuYXR0cmlidXRlcyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJvdGF0ZVNlbGVjdGVkKGRpciA9IDEpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQgfHwgIXRoaXMucHV6emxlKSByZXR1cm47XG4gICAgY29uc3QgcCA9IHRoaXMuZHJhZ2dpbmdQaWVjZSA/PyB0aGlzLnNlbGVjdGVkUGllY2U7XG4gICAgaWYgKCFwIHx8IHAuc25hcHBlZFNsb3QpIHJldHVybjtcbiAgICBwLnJvdERlZyA9IChwLnJvdERlZyArIGRpciAqIHRoaXMucHV6emxlLnJvdFN0ZXBEZWcgKyAzNjApICUgMzYwO1xuICAgIHAubWVzaC5yb3RhdGlvbi55ID0gLVRIUkVFLk1hdGhVdGlscy5kZWdUb1JhZChwLnJvdERlZyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25QbGF5U2Z4KCd3b29kX3JvdGF0ZScpO1xuICAgIHRoaXMudXBkYXRlSG92ZXJIaWdobGlnaHQocCk7XG4gIH1cblxuICBwdWJsaWMgZmxpcFNlbGVjdGVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvbHZlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHAgPSB0aGlzLmRyYWdnaW5nUGllY2UgPz8gdGhpcy5zZWxlY3RlZFBpZWNlO1xuICAgIGlmICghcCB8fCBwLnNuYXBwZWRTbG90KSByZXR1cm47XG4gICAgcC5mbGlwcGVkID0gIXAuZmxpcHBlZDtcbiAgICBwLm1lc2guc2NhbGUueCA9IHAuZmxpcHBlZCA/IC0xIDogMTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlTZngoJ3dvb2RfZmxpcCcpO1xuICAgIHRoaXMudXBkYXRlSG92ZXJIaWdobGlnaHQocCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0hpbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc29sdmVkKSByZXR1cm47XG4gICAgY29uc3Qgb3BlblNsb3QgPSB0aGlzLnNsb3RzLmZpbmQoKHMpID0+ICFzLm9jY3VwaWVkQnkpO1xuICAgIGlmICghb3BlblNsb3QpIHJldHVybjtcbiAgICBjb25zdCBtYXRjaGluZ1BpZWNlID0gdGhpcy5waWVjZXMuZmluZCgocCkgPT4gIXAuc25hcHBlZFNsb3QgJiYgcC5zaGFwZSA9PT0gb3BlblNsb3QuZGVmLnNoYXBlKTtcbiAgICBpZiAobWF0Y2hpbmdQaWVjZSkge1xuICAgICAgdGhpcy5zZWxlY3RQaWVjZShtYXRjaGluZ1BpZWNlKTtcbiAgICAgIC8vIEFsaWduIHBpZWNlIHRvIHRhcmdldCByb3RhdGlvbi9mbGlwIGFzIGEgaGVscGZ1bCBoaW50XG4gICAgICBtYXRjaGluZ1BpZWNlLnJvdERlZyA9IG9wZW5TbG90LmRlZi5yb3REZWc7XG4gICAgICBtYXRjaGluZ1BpZWNlLmZsaXBwZWQgPSBCb29sZWFuKG9wZW5TbG90LmRlZi5mbGlwcGVkKTtcbiAgICAgIG1hdGNoaW5nUGllY2UubWVzaC5yb3RhdGlvbi55ID0gLVRIUkVFLk1hdGhVdGlscy5kZWdUb1JhZChtYXRjaGluZ1BpZWNlLnJvdERlZyk7XG4gICAgICBtYXRjaGluZ1BpZWNlLm1lc2guc2NhbGUueCA9IG1hdGNoaW5nUGllY2UuZmxpcHBlZCA/IC0xIDogMTtcbiAgICB9XG4gICAgb3BlblNsb3QuaGlnaGxpZ2h0TWVzaC52aXNpYmxlID0gdHJ1ZTtcbiAgICBjb25zdCBzcGVjID0gU0hBUEVfMkRfU1BFQ1Nbb3BlblNsb3QuZGVmLnNoYXBlXTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkZlZWRiYWNrKGBUcnkgcGxhY2luZyB0aGUgJHtzcGVjLmxhYmVsfSBpbiB0aGUgZ2xvd2luZyBzbG90IWAsICdpbmZvJyk7XG4gICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ob3ZlclNsb3QgIT09IG9wZW5TbG90KSBvcGVuU2xvdC5oaWdobGlnaHRNZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICB9LCAxODAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFB1enpsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wdXp6bGUpIHtcbiAgICAgIHRoaXMubG9hZFB1enpsZSh0aGlzLnB1enpsZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNvbHZlSW5zdGFudGx5KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wdXp6bGUgfHwgdGhpcy5zb2x2ZWQpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zbG90cykge1xuICAgICAgaWYgKHNsb3Qub2NjdXBpZWRCeSkgY29udGludWU7XG4gICAgICBjb25zdCBwaWVjZSA9IHRoaXMucGllY2VzLmZpbmQoKHApID0+ICFwLnNuYXBwZWRTbG90ICYmIHAuc2hhcGUgPT09IHNsb3QuZGVmLnNoYXBlKTtcbiAgICAgIGlmICghcGllY2UpIGNvbnRpbnVlO1xuICAgICAgdGhpcy5zbmFwUGllY2VUb1Nsb3QocGllY2UsIHNsb3QsIGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5jaGVja1NvbHZlZCgpO1xuICB9XG5cbiAgcHVibGljIG9uUG9pbnRlckRvd24obmRjOiBUSFJFRS5WZWN0b3IyLCBjYW1lcmE6IFRIUkVFLkNhbWVyYSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNvbHZlZCkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEobmRjLCBjYW1lcmEpO1xuICAgIGNvbnN0IG1lc2hlcyA9IHRoaXMucGllY2VzLmZpbHRlcigocCkgPT4gIXAuc25hcHBlZFNsb3QpLm1hcCgocCkgPT4gcC5tZXNoKTtcbiAgICBjb25zdCBoaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyhtZXNoZXMsIGZhbHNlKTtcbiAgICBpZiAoaGl0cy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IHBpZWNlID0gaGl0c1swXS5vYmplY3QudXNlckRhdGEubW9zYWljUGllY2UgYXMgTW9zYWljUGllY2VSdW50aW1lIHwgdW5kZWZpbmVkO1xuICAgIGlmICghcGllY2UgfHwgcGllY2Uuc25hcHBlZFNsb3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2VsZWN0UGllY2UocGllY2UpO1xuICAgIHRoaXMuZHJhZ2dpbmdQaWVjZSA9IHBpZWNlO1xuXG4gICAgY29uc3QgaGl0UHQgPSBuZXcgVEhSRUUuVmVjdG9yMygpO1xuICAgIGlmICh0aGlzLnJheWNhc3Rlci5yYXkuaW50ZXJzZWN0UGxhbmUodGhpcy5kcmFnUGxhbmUsIGhpdFB0KSkge1xuICAgICAgdGhpcy5kcmFnT2Zmc2V0LmNvcHkocGllY2UubWVzaC5wb3NpdGlvbikuc3ViKGhpdFB0KTtcbiAgICAgIHRoaXMuZHJhZ09mZnNldC55ID0gMDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmFnT2Zmc2V0LnNldCgwLCAwLCAwKTtcbiAgICB9XG5cbiAgICBwaWVjZS5tZXNoLnBvc2l0aW9uLnkgPSAwLjQyO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheVNmeCgnd29vZF9waWNrJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyTW92ZShuZGM6IFRIUkVFLlZlY3RvcjIsIGNhbWVyYTogVEhSRUUuQ2FtZXJhKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nUGllY2UpIHJldHVybjtcbiAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKG5kYywgY2FtZXJhKTtcbiAgICBjb25zdCBoaXRQdCA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gICAgaWYgKHRoaXMucmF5Y2FzdGVyLnJheS5pbnRlcnNlY3RQbGFuZSh0aGlzLmRyYWdQbGFuZSwgaGl0UHQpKSB7XG4gICAgICBjb25zdCBueCA9IFRIUkVFLk1hdGhVdGlscy5jbGFtcChoaXRQdC54ICsgdGhpcy5kcmFnT2Zmc2V0LngsIC01LjIsIDUuOCk7XG4gICAgICBjb25zdCBueiA9IFRIUkVFLk1hdGhVdGlscy5jbGFtcChoaXRQdC56ICsgdGhpcy5kcmFnT2Zmc2V0LnosIC0zLjUsIDMuNik7XG4gICAgICB0aGlzLmRyYWdnaW5nUGllY2UubWVzaC5wb3NpdGlvbi5zZXQobngsIDAuNDIsIG56KTtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXJIaWdobGlnaHQodGhpcy5kcmFnZ2luZ1BpZWNlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyVXAoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nUGllY2UpIHJldHVybjtcbiAgICBjb25zdCBwaWVjZSA9IHRoaXMuZHJhZ2dpbmdQaWVjZTtcbiAgICB0aGlzLmRyYWdnaW5nUGllY2UgPSBudWxsO1xuXG4gICAgY29uc3QgbWF0Y2ggPSB0aGlzLmZpbmRNYXRjaGluZ1Nsb3QocGllY2UpO1xuICAgIHRoaXMuY2xlYXJIaWdobGlnaHRzKCk7XG5cbiAgICBpZiAobWF0Y2guc2xvdCAmJiBtYXRjaC5hbmdsZU9rKSB7XG4gICAgICB0aGlzLnNuYXBQaWVjZVRvU2xvdChwaWVjZSwgbWF0Y2guc2xvdCwgdHJ1ZSk7XG4gICAgICB0aGlzLmNoZWNrU29sdmVkKCk7XG4gICAgfSBlbHNlIGlmIChtYXRjaC5zbG90ICYmICFtYXRjaC5hbmdsZU9rKSB7XG4gICAgICAvLyBDbG9zZSB0byB0aGUgcmlnaHQgc2hhcGUgc2xvdCwgYnV0IHdyb25nIGFuZ2xlL2ZsaXAgXHUyMDE0IHRlYWNoIHJlYWwgYW5nbGUgY29uc3RyYWludHMhXG4gICAgICBwaWVjZS5tZXNoLnBvc2l0aW9uLnkgPSAwLjE2O1xuICAgICAgY29uc3Qgc3BlYyA9IFNIQVBFXzJEX1NQRUNTW3BpZWNlLnNoYXBlXTtcbiAgICAgIGNvbnN0IG1zZyA9IHNwZWMuZmxpcEludmFyaWFudFxuICAgICAgICA/ICdDbG9zZSEgUHJlc3MgUm90YXRlIChSKSBzbyB0aGUgZWRnZXMgJiBjb3JuZXJzIG1hdGNoLidcbiAgICAgICAgOiAnQWxtb3N0ISBUcnkgUm90YXRlIChSKSBvciBGbGlwIChGKSB0byBsaW5lIHVwIHRoZSBzcXVhcmUgY29ybmVyLic7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkZlZWRiYWNrKG1zZywgJ3dhcm4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmV0dXJuIGdlbnRseSB0byB3b3JrYmVuY2ggaGVpZ2h0IChpZiBzdGlsbCBvbiBib2FyZCkgb3IgaG9tZSB0cmF5IGlmIG91dHNpZGVcbiAgICAgIGlmIChwaWVjZS5tZXNoLnBvc2l0aW9uLnggPCAxLjgpIHtcbiAgICAgICAgcGllY2UubWVzaC5wb3NpdGlvbi5jb3B5KHBpZWNlLmhvbWVQb3MpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcGllY2UubWVzaC5wb3NpdGlvbi55ID0gMC4wODtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFySGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgcy5oaWdobGlnaHRNZXNoLnZpc2libGUgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5ob3ZlclNsb3QgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBpc09yaWVudGF0aW9uVmFsaWQocGllY2U6IE1vc2FpY1BpZWNlUnVudGltZSwgc2xvdDogTW9zYWljU2xvdFJ1bnRpbWUpOiBib29sZWFuIHtcbiAgICBjb25zdCBzcGVjID0gU0hBUEVfMkRfU1BFQ1NbcGllY2Uuc2hhcGVdO1xuICAgIGlmIChzcGVjLmZsaXBJbnZhcmlhbnQpIHtcbiAgICAgIHJldHVybiBhbmdsZURpZmZNb2QocGllY2Uucm90RGVnLCBzbG90LmRlZi5yb3REZWcsIHNwZWMuc3ltbWV0cnlEZWcpIDwgMTI7XG4gICAgfVxuICAgIC8vIEZvciByaWdodF90cmlhbmdsZTogZmxpcHBpbmcgYWNyb3NzIFggbWFwcyAoLTAuNSwwLjUpLCgwLjUsMC41KSwoLTAuNSwtMC41KVxuICAgIC8vIHRvICgwLjUsMC41KSwoLTAuNSwwLjUpLCgwLjUsLTAuNSksIHdoaWNoIGlzIEFMU08gYSAtOTAgZGVnIHJvdGF0aW9uIVxuICAgIC8vIENoZWNrIGJvdGggZGlyZWN0IGZsaXAgbWF0Y2ggYW5kIGdlb21ldHJpYyBlcXVpdmFsZW5jZTpcbiAgICBjb25zdCB0YXJnZXRGbGlwID0gQm9vbGVhbihzbG90LmRlZi5mbGlwcGVkKTtcbiAgICBpZiAocGllY2UuZmxpcHBlZCA9PT0gdGFyZ2V0RmxpcCkge1xuICAgICAgcmV0dXJuIGFuZ2xlRGlmZk1vZChwaWVjZS5yb3REZWcsIHNsb3QuZGVmLnJvdERlZywgMzYwKSA8IDEyO1xuICAgIH1cbiAgICAvLyBHZW9tZXRyaWMgbWlycm9yIGVxdWl2YWxlbmNlIGZvciA0NS00NS05MCByaWdodCB0cmlhbmdsZTpcbiAgICAvLyBGbGlwcGluZyBYIGFuZCByb3RhdGluZyBieSArOTAgZGVnIG1hdGNoZXMgdW5mbGlwcGVkIGF0IDAgZGVnIChhbmQgdmljZSB2ZXJzYSlcbiAgICBjb25zdCBlcXVpdlJvdCA9IHRhcmdldEZsaXAgPyAoc2xvdC5kZWYucm90RGVnICsgOTApICUgMzYwIDogKHNsb3QuZGVmLnJvdERlZyArIDI3MCkgJSAzNjA7XG4gICAgcmV0dXJuIGFuZ2xlRGlmZk1vZChwaWVjZS5yb3REZWcsIGVxdWl2Um90LCAzNjApIDwgMTI7XG4gIH1cblxuICBwcml2YXRlIGZpbmRNYXRjaGluZ1Nsb3QocGllY2U6IE1vc2FpY1BpZWNlUnVudGltZSk6IHsgc2xvdDogTW9zYWljU2xvdFJ1bnRpbWUgfCBudWxsOyBhbmdsZU9rOiBib29sZWFuIH0ge1xuICAgIGNvbnN0IHNuYXBSYWRpdXMgPSB0aGlzLmNhbGlwZXJHdWlkZSA/IDEuMTUgOiAwLjg1O1xuICAgIGxldCBiZXN0U2xvdDogTW9zYWljU2xvdFJ1bnRpbWUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBpZiAoc2xvdC5vY2N1cGllZEJ5KSBjb250aW51ZTtcbiAgICAgIGlmIChzbG90LmRlZi5zaGFwZSAhPT0gcGllY2Uuc2hhcGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZHggPSBwaWVjZS5tZXNoLnBvc2l0aW9uLnggLSBzbG90LndvcmxkWDtcbiAgICAgIGNvbnN0IGR6ID0gcGllY2UubWVzaC5wb3NpdGlvbi56IC0gc2xvdC53b3JsZFo7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHopO1xuICAgICAgaWYgKGRpc3QgPCBzbmFwUmFkaXVzICYmIGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICAgIGJlc3RTbG90ID0gc2xvdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIWJlc3RTbG90KSByZXR1cm4geyBzbG90OiBudWxsLCBhbmdsZU9rOiBmYWxzZSB9O1xuXG4gICAgLy8gQXV0by1BbGlnbiBSYXRjaGV0IHBlcmsgYXV0b21hdGljYWxseSBhbGlnbnMgb3JpZW50YXRpb24gd2hlbiBob3ZlcmluZyBuZWFyIGEgbWF0Y2hpbmcgc2xvdCFcbiAgICBpZiAodGhpcy5hdXRvQWxpZ24gJiYgIXRoaXMuaXNPcmllbnRhdGlvblZhbGlkKHBpZWNlLCBiZXN0U2xvdCkpIHtcbiAgICAgIHBpZWNlLnJvdERlZyA9IGJlc3RTbG90LmRlZi5yb3REZWc7XG4gICAgICBwaWVjZS5mbGlwcGVkID0gQm9vbGVhbihiZXN0U2xvdC5kZWYuZmxpcHBlZCk7XG4gICAgICBwaWVjZS5tZXNoLnJvdGF0aW9uLnkgPSAtVEhSRUUuTWF0aFV0aWxzLmRlZ1RvUmFkKHBpZWNlLnJvdERlZyk7XG4gICAgICBwaWVjZS5tZXNoLnNjYWxlLnggPSBwaWVjZS5mbGlwcGVkID8gLTEgOiAxO1xuICAgIH1cblxuICAgIHJldHVybiB7IHNsb3Q6IGJlc3RTbG90LCBhbmdsZU9rOiB0aGlzLmlzT3JpZW50YXRpb25WYWxpZChwaWVjZSwgYmVzdFNsb3QpIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhvdmVySGlnaGxpZ2h0KHBpZWNlOiBNb3NhaWNQaWVjZVJ1bnRpbWUpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFySGlnaGxpZ2h0cygpO1xuICAgIGNvbnN0IG1hdGNoID0gdGhpcy5maW5kTWF0Y2hpbmdTbG90KHBpZWNlKTtcbiAgICBpZiAobWF0Y2guc2xvdCAmJiBtYXRjaC5hbmdsZU9rKSB7XG4gICAgICBtYXRjaC5zbG90LmhpZ2hsaWdodE1lc2gudmlzaWJsZSA9IHRydWU7XG4gICAgICB0aGlzLmhvdmVyU2xvdCA9IG1hdGNoLnNsb3Q7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzbmFwUGllY2VUb1Nsb3QocGllY2U6IE1vc2FpY1BpZWNlUnVudGltZSwgc2xvdDogTW9zYWljU2xvdFJ1bnRpbWUsIHBsYXlTZng6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBzbG90Lm9jY3VwaWVkQnkgPSBwaWVjZTtcbiAgICBwaWVjZS5zbmFwcGVkU2xvdCA9IHNsb3Q7XG4gICAgcGllY2Uucm90RGVnID0gc2xvdC5kZWYucm90RGVnO1xuICAgIHBpZWNlLmZsaXBwZWQgPSBCb29sZWFuKHNsb3QuZGVmLmZsaXBwZWQpO1xuICAgIHBpZWNlLm1lc2gucG9zaXRpb24uc2V0KHNsb3Qud29ybGRYLCAwLjE0NSwgc2xvdC53b3JsZFopO1xuICAgIHBpZWNlLm1lc2gucm90YXRpb24ueSA9IC1USFJFRS5NYXRoVXRpbHMuZGVnVG9SYWQoc2xvdC5kZWYucm90RGVnKTtcbiAgICBwaWVjZS5tZXNoLnNjYWxlLnggPSBwaWVjZS5mbGlwcGVkID8gLTEgOiAxO1xuXG4gICAgaWYgKHBsYXlTZngpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheVNmeCgnd29vZF9zbmFwJyk7XG4gICAgfVxuXG4gICAgY29uc3QgcGxhY2VkID0gdGhpcy5nZXRQbGFjZWRDb3VudCgpO1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5nZXRUb3RhbENvdW50KCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25QaWVjZVNuYXBwZWQocGxhY2VkLCB0b3RhbCwgcGllY2UubWVzaC5wb3NpdGlvbi5jbG9uZSgpKTtcblxuICAgIC8vIEF1dG8tc2VsZWN0IG5leHQgdW5wbGFjZWQgcGllY2VcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5waWVjZXMuZmluZCgocCkgPT4gIXAuc25hcHBlZFNsb3QpID8/IG51bGw7XG4gICAgdGhpcy5zZWxlY3RQaWVjZShuZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tTb2x2ZWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc29sdmVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZ2V0UGxhY2VkQ291bnQoKSA9PT0gdGhpcy5nZXRUb3RhbENvdW50KCkgJiYgdGhpcy5nZXRUb3RhbENvdW50KCkgPiAwKSB7XG4gICAgICB0aGlzLnNvbHZlZCA9IHRydWU7XG4gICAgICB0aGlzLmNlbGVicmF0ZUFnZSA9IDA7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblB1enpsZVNvbHZlZChuZXcgVEhSRUUuVmVjdG9yMyhCT0FSRF9PRkZTRVRfWCwgMC42LCBCT0FSRF9PRkZTRVRfWikpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvbHZlZCkge1xuICAgICAgdGhpcy5jZWxlYnJhdGVBZ2UgKz0gZHQ7XG4gICAgICAvLyBKb3lmdWwgZmxvYXRpbmcgY2xvY2t3b3JrIHdhdmUgb24gdGhlIGNvbXBsZXRlZCB3b29kZW4gbW9zYWljIHRveSFcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5waWVjZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMucGllY2VzW2ldO1xuICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odGhpcy5jZWxlYnJhdGVBZ2UgKiA1LjIgKyBpICogMC42KSAqIDAuMDg7XG4gICAgICAgIHAubWVzaC5wb3NpdGlvbi55ID0gMC4yNCArIE1hdGgubWF4KDAsIHdhdmUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgTW9zYWljUHV6emxlRGVmLFxuICBQdXp6bGVEZWYsXG4gIFNoYXBlMkRUeXBlLFxuICBTb2xpZDNEVHlwZSxcbiAgVG9vbERlZixcbiAgVG93ZXJQdXp6bGVEZWYsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVU5JVF9TID0gMS4wO1xuZXhwb3J0IGNvbnN0IFRSSV9IID0gTWF0aC5zcXJ0KDMpIC8gMjsgLy8gfjAuODY2MDI1NFxuXG5leHBvcnQgY29uc3QgQ09MT1JTID0ge1xuICBjcmltc29uOiAweGYyNDY0OCxcbiAgY29iYWx0OiAweDNiOGVlYSxcbiAgc3Vuc2hpbmU6IDB4ZmZjYzIyLFxuICBmb3Jlc3Q6IDB4MzRiODY0LFxuICB0YW5nZXJpbmU6IDB4ZmY4NDMzLFxuICBwbHVtOiAweGE2NTJhOCxcbiAgYmVlY2g6IDB4ZWJkMGE3LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBTaGFwZTJEU3BlYyB7XG4gIHR5cGU6IFNoYXBlMkRUeXBlO1xuICBsYWJlbDogc3RyaW5nO1xuICBhdHRyaWJ1dGVzOiBzdHJpbmc7XG4gIC8qKiAyRCBwb2x5Z29uIHZlcnRpY2VzIGluIGxvY2FsIFhaIGNvb3JkaW5hdGVzIChjb3VudGVyLWNsb2Nrd2lzZSBvciBjbG9ja3dpc2UpICovXG4gIHZlcnRpY2VzOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPjtcbiAgLyoqIFJvdGF0aW9uYWwgc3ltbWV0cnkgcGVyaW9kIGluIGRlZ3JlZXMgKGUuZy4gNjAgZm9yIGhleGFnb24sIDEyMCBmb3IgZXFfdHJpYW5nbGUpICovXG4gIHN5bW1ldHJ5RGVnOiBudW1iZXI7XG4gIC8qKiBUcnVlIGlmIGhvcml6b250YWwgZmxpcCBpcyBpZGVudGljYWwgdG8gc29tZSByb3RhdGlvbiAqL1xuICBmbGlwSW52YXJpYW50OiBib29sZWFuO1xuICBkZWZhdWx0Q29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IFNIQVBFXzJEX1NQRUNTOiBSZWNvcmQ8U2hhcGUyRFR5cGUsIFNoYXBlMkRTcGVjPiA9IHtcbiAgZXFfdHJpYW5nbGU6IHtcbiAgICB0eXBlOiAnZXFfdHJpYW5nbGUnLFxuICAgIGxhYmVsOiAnVHJpYW5nbGUnLFxuICAgIGF0dHJpYnV0ZXM6ICczIGVxdWFsIHNpZGVzIFx1MjAyMiAzIGNvcm5lcnMnLFxuICAgIHZlcnRpY2VzOiBbXG4gICAgICBbMCwgKC0yICogVFJJX0gpIC8gM10sXG4gICAgICBbMC41LCBUUklfSCAvIDNdLFxuICAgICAgWy0wLjUsIFRSSV9IIC8gM10sXG4gICAgXSxcbiAgICBzeW1tZXRyeURlZzogMTIwLFxuICAgIGZsaXBJbnZhcmlhbnQ6IHRydWUsXG4gICAgZGVmYXVsdENvbG9yOiBDT0xPUlMuZm9yZXN0LFxuICB9LFxuICByaG9tYnVzOiB7XG4gICAgdHlwZTogJ3Job21idXMnLFxuICAgIGxhYmVsOiAnUmhvbWJ1cycsXG4gICAgYXR0cmlidXRlczogJzQgZXF1YWwgc2lkZXMgXHUyMDIyIDIgc2hhcnAgJiAyIHdpZGUgY29ybmVycycsXG4gICAgdmVydGljZXM6IFtcbiAgICAgIFstVFJJX0gsIDBdLFxuICAgICAgWzAsIC0wLjVdLFxuICAgICAgW1RSSV9ILCAwXSxcbiAgICAgIFswLCAwLjVdLFxuICAgIF0sXG4gICAgc3ltbWV0cnlEZWc6IDE4MCxcbiAgICBmbGlwSW52YXJpYW50OiB0cnVlLFxuICAgIGRlZmF1bHRDb2xvcjogQ09MT1JTLmNvYmFsdCxcbiAgfSxcbiAgdHJhcGV6b2lkOiB7XG4gICAgdHlwZTogJ3RyYXBlem9pZCcsXG4gICAgbGFiZWw6ICdUcmFwZXpvaWQnLFxuICAgIGF0dHJpYnV0ZXM6ICc0IHNpZGVzIFx1MjAyMiAxIGxvbmcgYmFzZSAmIDEgc2hvcnQgdG9wJyxcbiAgICB2ZXJ0aWNlczogW1xuICAgICAgWy0xLjAsIFRSSV9IIC8gMl0sXG4gICAgICBbMS4wLCBUUklfSCAvIDJdLFxuICAgICAgWzAuNSwgLVRSSV9IIC8gMl0sXG4gICAgICBbLTAuNSwgLVRSSV9IIC8gMl0sXG4gICAgXSxcbiAgICBzeW1tZXRyeURlZzogMzYwLFxuICAgIGZsaXBJbnZhcmlhbnQ6IHRydWUsXG4gICAgZGVmYXVsdENvbG9yOiBDT0xPUlMuY3JpbXNvbixcbiAgfSxcbiAgaGV4YWdvbjoge1xuICAgIHR5cGU6ICdoZXhhZ29uJyxcbiAgICBsYWJlbDogJ0hleGFnb24nLFxuICAgIGF0dHJpYnV0ZXM6ICc2IGVxdWFsIHNpZGVzIFx1MjAyMiA2IGNvcm5lcnMnLFxuICAgIHZlcnRpY2VzOiBbXG4gICAgICBbMS4wLCAwXSxcbiAgICAgIFswLjUsIFRSSV9IXSxcbiAgICAgIFstMC41LCBUUklfSF0sXG4gICAgICBbLTEuMCwgMF0sXG4gICAgICBbLTAuNSwgLVRSSV9IXSxcbiAgICAgIFswLjUsIC1UUklfSF0sXG4gICAgXSxcbiAgICBzeW1tZXRyeURlZzogNjAsXG4gICAgZmxpcEludmFyaWFudDogdHJ1ZSxcbiAgICBkZWZhdWx0Q29sb3I6IENPTE9SUy5zdW5zaGluZSxcbiAgfSxcbiAgc3F1YXJlOiB7XG4gICAgdHlwZTogJ3NxdWFyZScsXG4gICAgbGFiZWw6ICdTcXVhcmUnLFxuICAgIGF0dHJpYnV0ZXM6ICc0IGVxdWFsIHNpZGVzIFx1MjAyMiA0IHNxdWFyZSBjb3JuZXJzJyxcbiAgICB2ZXJ0aWNlczogW1xuICAgICAgWy0wLjUsIC0wLjVdLFxuICAgICAgWzAuNSwgLTAuNV0sXG4gICAgICBbMC41LCAwLjVdLFxuICAgICAgWy0wLjUsIDAuNV0sXG4gICAgXSxcbiAgICBzeW1tZXRyeURlZzogOTAsXG4gICAgZmxpcEludmFyaWFudDogdHJ1ZSxcbiAgICBkZWZhdWx0Q29sb3I6IENPTE9SUy50YW5nZXJpbmUsXG4gIH0sXG4gIHJpZ2h0X3RyaWFuZ2xlOiB7XG4gICAgdHlwZTogJ3JpZ2h0X3RyaWFuZ2xlJyxcbiAgICBsYWJlbDogJ1JpZ2h0IFRyaWFuZ2xlJyxcbiAgICBhdHRyaWJ1dGVzOiAnMyBzaWRlcyBcdTIwMjIgMSBzcXVhcmUgTC1jb3JuZXInLFxuICAgIHZlcnRpY2VzOiBbXG4gICAgICBbLTAuNSwgMC41XSxcbiAgICAgIFswLjUsIDAuNV0sXG4gICAgICBbLTAuNSwgLTAuNV0sXG4gICAgXSxcbiAgICBzeW1tZXRyeURlZzogMzYwLFxuICAgIGZsaXBJbnZhcmlhbnQ6IGZhbHNlLFxuICAgIGRlZmF1bHRDb2xvcjogQ09MT1JTLmNyaW1zb24sXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFNvbGlkM0RTcGVjIHtcbiAgdHlwZTogU29saWQzRFR5cGU7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGZsYXRBdHRyaWJ1dGVzOiBzdHJpbmc7XG4gIGN1cnZlZFdhcm5pbmc6IHN0cmluZztcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGRlcHRoOiBudW1iZXI7XG4gIC8qKiBXaGV0aGVyIGZsYXQgdXByaWdodCBvcmllbnRhdGlvbiBjYW4gc3VwcG9ydCBhbm90aGVyIGJsb2NrIG9uIHRvcCAqL1xuICBjYW5TdXBwb3J0T25Ub3A6IGJvb2xlYW47XG4gIC8qKiBXaGV0aGVyIHRpcHBpbmcvdHVybmluZyBleHBvc2VzIGEgY3VydmVkIG9yIHBvaW50eSBzdXJmYWNlIHRoYXQgcm9sbHMvZmFsbHMgKi9cbiAgaGFzQ3VydmVkT3JQb2ludHlNb2RlOiBib29sZWFuO1xuICB1cHJpZ2h0TGFiZWw6IHN0cmluZztcbiAgdGlwcGVkTGFiZWw6IHN0cmluZztcbiAgZGVmYXVsdENvbG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBTT0xJRF8zRF9TUEVDUzogUmVjb3JkPFNvbGlkM0RUeXBlLCBTb2xpZDNEU3BlYz4gPSB7XG4gIGN1YmU6IHtcbiAgICB0eXBlOiAnY3ViZScsXG4gICAgbGFiZWw6ICdDdWJlJyxcbiAgICBmbGF0QXR0cmlidXRlczogJzYgZmxhdCBzcXVhcmUgZmFjZXMgXHUyMDE0IHN0YWNrcyBncmVhdCEnLFxuICAgIGN1cnZlZFdhcm5pbmc6ICdCYWxhbmNlZCBvbiBhIGNvcm5lciEgU2V0IGZsYXQgZmFjZSBkb3duLicsXG4gICAgd2lkdGg6IDEuMCxcbiAgICBoZWlnaHQ6IDEuMCxcbiAgICBkZXB0aDogMS4wLFxuICAgIGNhblN1cHBvcnRPblRvcDogdHJ1ZSxcbiAgICBoYXNDdXJ2ZWRPclBvaW50eU1vZGU6IHRydWUsXG4gICAgdXByaWdodExhYmVsOiAnRmxhdCBGYWNlIERvd24nLFxuICAgIHRpcHBlZExhYmVsOiAnVGlwcGVkIG9uIENvcm5lcicsXG4gICAgZGVmYXVsdENvbG9yOiBDT0xPUlMuY3JpbXNvbixcbiAgfSxcbiAgcmVjdF9wcmlzbToge1xuICAgIHR5cGU6ICdyZWN0X3ByaXNtJyxcbiAgICBsYWJlbDogJ1ByaXNtIEJlYW0nLFxuICAgIGZsYXRBdHRyaWJ1dGVzOiAnNiBmbGF0IHJlY3Rhbmd1bGFyIGZhY2VzIFx1MjAxNCBzdHVyZHkgYnJpZGdlIScsXG4gICAgY3VydmVkV2FybmluZzogJ1RpcHBlZCBvbiBlZGdlISBMYXkgZmxhdCBmYWNlIGRvd24uJyxcbiAgICB3aWR0aDogMi4yLFxuICAgIGhlaWdodDogMC43MixcbiAgICBkZXB0aDogMS4wLFxuICAgIGNhblN1cHBvcnRPblRvcDogdHJ1ZSxcbiAgICBoYXNDdXJ2ZWRPclBvaW50eU1vZGU6IHRydWUsXG4gICAgdXByaWdodExhYmVsOiAnRmxhdCBCYXNlIERvd24nLFxuICAgIHRpcHBlZExhYmVsOiAnVGlwcGVkIG9uIEVkZ2UnLFxuICAgIGRlZmF1bHRDb2xvcjogQ09MT1JTLmNvYmFsdCxcbiAgfSxcbiAgY3lsaW5kZXI6IHtcbiAgICB0eXBlOiAnY3lsaW5kZXInLFxuICAgIGxhYmVsOiAnQ3lsaW5kZXInLFxuICAgIGZsYXRBdHRyaWJ1dGVzOiAnMiBmbGF0IGNpcmN1bGFyIGJhc2VzIFx1MjAxNCBzdGFuZHMgJiBzdGFja3MhJyxcbiAgICBjdXJ2ZWRXYXJuaW5nOiAnQ3VydmVkIHNpZGUgcm9sbHMhIFR1cm4gZmxhdCBjaXJjbGUgYmFzZSBkb3duLicsXG4gICAgd2lkdGg6IDAuOTYsXG4gICAgaGVpZ2h0OiAxLjA1LFxuICAgIGRlcHRoOiAwLjk2LFxuICAgIGNhblN1cHBvcnRPblRvcDogdHJ1ZSxcbiAgICBoYXNDdXJ2ZWRPclBvaW50eU1vZGU6IHRydWUsXG4gICAgdXByaWdodExhYmVsOiAnRmxhdCBDaXJjbGUgRG93bicsXG4gICAgdGlwcGVkTGFiZWw6ICdDdXJ2ZWQgU2lkZSAoUm9sbHMhKScsXG4gICAgZGVmYXVsdENvbG9yOiBDT0xPUlMuc3Vuc2hpbmUsXG4gIH0sXG4gIGNvbmU6IHtcbiAgICB0eXBlOiAnY29uZScsXG4gICAgbGFiZWw6ICdDb25lJyxcbiAgICBmbGF0QXR0cmlidXRlczogJzEgZmxhdCBjaXJjbGUgYmFzZSAmIDEgcG9pbnR5IHRpcCBcdTIwMTQgdG9wIHJvb2YhJyxcbiAgICBjdXJ2ZWRXYXJuaW5nOiAnQ3VydmVkIGNvbmUgc2lkZSByb2xscyEgVHVybiBmbGF0IGNpcmNsZSBiYXNlIGRvd24uJyxcbiAgICB3aWR0aDogMS4wNCxcbiAgICBoZWlnaHQ6IDEuMTUsXG4gICAgZGVwdGg6IDEuMDQsXG4gICAgY2FuU3VwcG9ydE9uVG9wOiBmYWxzZSxcbiAgICBoYXNDdXJ2ZWRPclBvaW50eU1vZGU6IHRydWUsXG4gICAgdXByaWdodExhYmVsOiAnRmxhdCBCYXNlIERvd24nLFxuICAgIHRpcHBlZExhYmVsOiAnQ3VydmVkIFNpZGUgKFJvbGxzISknLFxuICAgIGRlZmF1bHRDb2xvcjogQ09MT1JTLmZvcmVzdCxcbiAgfSxcbiAgdHJpX3ByaXNtOiB7XG4gICAgdHlwZTogJ3RyaV9wcmlzbScsXG4gICAgbGFiZWw6ICdSb29mIFByaXNtJyxcbiAgICBmbGF0QXR0cmlidXRlczogJ0ZsYXQgYm90dG9tIGJhc2UgJiBzbG9wZWQgcm9vZiBcdTIwMTQgdG9wIHBpZWNlIScsXG4gICAgY3VydmVkV2FybmluZzogJ1Jvb2YgcmlkZ2Ugd29iYmxlcyEgVHVybiBmbGF0IGJvdHRvbSBkb3duLicsXG4gICAgd2lkdGg6IDIuMixcbiAgICBoZWlnaHQ6IDAuOTUsXG4gICAgZGVwdGg6IDEuMCxcbiAgICBjYW5TdXBwb3J0T25Ub3A6IGZhbHNlLFxuICAgIGhhc0N1cnZlZE9yUG9pbnR5TW9kZTogdHJ1ZSxcbiAgICB1cHJpZ2h0TGFiZWw6ICdGbGF0IEJhc2UgRG93bicsXG4gICAgdGlwcGVkTGFiZWw6ICdVcHNpZGUtRG93biBSaWRnZScsXG4gICAgZGVmYXVsdENvbG9yOiBDT0xPUlMudGFuZ2VyaW5lLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1PU0FJQ19QVVpaTEVTOiBNb3NhaWNQdXp6bGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbW9zYWljX3N0YXInLFxuICAgIG1vZGU6ICdtb3NhaWMnLFxuICAgIG5hbWU6ICdCcmFzcyBTdGFyJyxcbiAgICBzdWJ0aXRsZTogJzIgVHJhcGV6b2lkcyBtYWtlIGEgSGV4YWdvbiEgQWRkIDMgVHJpYW5nbGVzIGZvciBzdGFyIHBvaW50cy4nLFxuICAgIG1hdGhUaXA6ICcyIFRyYXBlem9pZHMgPSAxIEhleGFnb24hJyxcbiAgICByb3RTdGVwRGVnOiA2MCxcbiAgICByZXdhcmRHZWFyczogMyxcbiAgICBzbG90czogW1xuICAgICAgeyBpZDogJ3MwJywgc2hhcGU6ICd0cmFwZXpvaWQnLCB4OiAwLCB6OiAtVFJJX0ggLyAyLCByb3REZWc6IDAsIGNvbG9yOiBDT0xPUlMuY3JpbXNvbiB9LFxuICAgICAgeyBpZDogJ3MxJywgc2hhcGU6ICd0cmFwZXpvaWQnLCB4OiAwLCB6OiBUUklfSCAvIDIsIHJvdERlZzogMTgwLCBjb2xvcjogQ09MT1JTLmNyaW1zb24gfSxcbiAgICAgIHsgaWQ6ICdzMicsIHNoYXBlOiAnZXFfdHJpYW5nbGUnLCB4OiAwLCB6OiAtVFJJX0ggLSBUUklfSCAvIDMsIHJvdERlZzogMCwgY29sb3I6IENPTE9SUy5zdW5zaGluZSB9LFxuICAgICAgeyBpZDogJ3MzJywgc2hhcGU6ICdlcV90cmlhbmdsZScsIHg6IDEuMCwgejogKDIgKiBUUklfSCkgLyAzLCByb3REZWc6IDI0MCwgY29sb3I6IENPTE9SUy5mb3Jlc3QgfSxcbiAgICAgIHsgaWQ6ICdzNCcsIHNoYXBlOiAnZXFfdHJpYW5nbGUnLCB4OiAtMS4wLCB6OiAoMiAqIFRSSV9IKSAvIDMsIHJvdERlZzogMTIwLCBjb2xvcjogQ09MT1JTLmNvYmFsdCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vc2FpY19iaXJkJyxcbiAgICBtb2RlOiAnbW9zYWljJyxcbiAgICBuYW1lOiAnQ2xvY2t3b3JrIEJpcmQnLFxuICAgIHN1YnRpdGxlOiAnQ29tcG9zZSBhIEhleGFnb24gYm9keSwgVHJhcGV6b2lkIHRhaWwsIFJob21idXMgd2luZ3MgJiBUcmlhbmdsZSBoZWFkIScsXG4gICAgbWF0aFRpcDogJ01hdGNoIDYwXHUwMEIwICYgMTIwXHUwMEIwIGNvcm5lcnMgdG8gZml0IScsXG4gICAgcm90U3RlcERlZzogNjAsXG4gICAgcmV3YXJkR2VhcnM6IDMsXG4gICAgc2xvdHM6IFtcbiAgICAgIHsgaWQ6ICdiMCcsIHNoYXBlOiAnaGV4YWdvbicsIHg6IDAsIHo6IDAsIHJvdERlZzogMCwgY29sb3I6IENPTE9SUy5zdW5zaGluZSB9LFxuICAgICAgeyBpZDogJ2IxJywgc2hhcGU6ICdlcV90cmlhbmdsZScsIHg6IDEuMCwgejogKC0yICogVFJJX0gpIC8gMywgcm90RGVnOiAzMDAsIGNvbG9yOiBDT0xPUlMuZm9yZXN0IH0sXG4gICAgICB7IGlkOiAnYjInLCBzaGFwZTogJ2VxX3RyaWFuZ2xlJywgeDogMS41LCB6OiAtVFJJX0ggLyAzLCByb3REZWc6IDI0MCwgY29sb3I6IENPTE9SUy50YW5nZXJpbmUgfSxcbiAgICAgIHsgaWQ6ICdiMycsIHNoYXBlOiAndHJhcGV6b2lkJywgeDogLTEuMjUsIHo6IFRSSV9IIC8gMiwgcm90RGVnOiAxMjAsIGNvbG9yOiBDT0xPUlMuY3JpbXNvbiB9LFxuICAgICAgeyBpZDogJ2I0Jywgc2hhcGU6ICdyaG9tYnVzJywgeDogMCwgejogLVRSSV9IIC0gMC41LCByb3REZWc6IDkwLCBjb2xvcjogQ09MT1JTLmNvYmFsdCB9LFxuICAgICAgeyBpZDogJ2I1Jywgc2hhcGU6ICdlcV90cmlhbmdsZScsIHg6IDAsIHo6IFRSSV9IICsgVFJJX0ggLyAzLCByb3REZWc6IDE4MCwgY29sb3I6IENPTE9SUy5mb3Jlc3QgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb3NhaWNfdHJhaW4nLFxuICAgIG1vZGU6ICdtb3NhaWMnLFxuICAgIG5hbWU6ICdUb3kgVHJhaW4nLFxuICAgIHN1YnRpdGxlOiAnU25hcCBTcXVhcmVzLCBSaWdodCBUcmlhbmdsZXMgJiBhIEhleGFnb24gd2hlZWwhIFRyeSBGbGlwIChGKSB0b28uJyxcbiAgICBtYXRoVGlwOiAnU3F1YXJlcyBoYXZlIDQgcmlnaHQgY29ybmVycyEnLFxuICAgIHJvdFN0ZXBEZWc6IDQ1LFxuICAgIHJld2FyZEdlYXJzOiA0LFxuICAgIHNsb3RzOiBbXG4gICAgICB7IGlkOiAndDAnLCBzaGFwZTogJ3NxdWFyZScsIHg6IC0wLjUsIHo6IDAsIHJvdERlZzogMCwgY29sb3I6IENPTE9SUy5jb2JhbHQgfSxcbiAgICAgIHsgaWQ6ICd0MScsIHNoYXBlOiAnc3F1YXJlJywgeDogMC41LCB6OiAwLCByb3REZWc6IDAsIGNvbG9yOiBDT0xPUlMuY3JpbXNvbiB9LFxuICAgICAgeyBpZDogJ3QyJywgc2hhcGU6ICdyaWdodF90cmlhbmdsZScsIHg6IDEuNSwgejogMCwgcm90RGVnOiAwLCBmbGlwcGVkOiBmYWxzZSwgY29sb3I6IENPTE9SUy5zdW5zaGluZSB9LFxuICAgICAgeyBpZDogJ3QzJywgc2hhcGU6ICdyaWdodF90cmlhbmdsZScsIHg6IC0wLjUsIHo6IC0xLjAsIHJvdERlZzogMCwgZmxpcHBlZDogdHJ1ZSwgY29sb3I6IENPTE9SUy5mb3Jlc3QgfSxcbiAgICAgIHsgaWQ6ICd0NCcsIHNoYXBlOiAnc3F1YXJlJywgeDogMC41LCB6OiAtMS4wLCByb3REZWc6IDAsIGNvbG9yOiBDT0xPUlMudGFuZ2VyaW5lIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9zYWljX293bCcsXG4gICAgbW9kZTogJ21vc2FpYycsXG4gICAgbmFtZTogJ1dvb2RlbiBPd2wnLFxuICAgIHN1YnRpdGxlOiAnQnVpbGQgYSB3aXNlIG93bCB1c2luZyAyIFRyYXBlem9pZHMsIDIgUmhvbWJ1c2VzLCBhIEhleGFnb24gJiBUcmlhbmdsZXMhJyxcbiAgICBtYXRoVGlwOiAnQ29tYmluZSBzaGFwZXMgdG8gbWFrZSBiaWdnZXIgc2hhcGVzIScsXG4gICAgcm90U3RlcERlZzogNjAsXG4gICAgcmV3YXJkR2VhcnM6IDQsXG4gICAgc2xvdHM6IFtcbiAgICAgIHsgaWQ6ICdvMCcsIHNoYXBlOiAnaGV4YWdvbicsIHg6IDAsIHo6IC1UUklfSCwgcm90RGVnOiAwLCBjb2xvcjogQ09MT1JTLnN1bnNoaW5lIH0sXG4gICAgICB7IGlkOiAnbzEnLCBzaGFwZTogJ3RyYXBlem9pZCcsIHg6IDAsIHo6IFRSSV9IIC8gMiwgcm90RGVnOiAwLCBjb2xvcjogQ09MT1JTLmNyaW1zb24gfSxcbiAgICAgIHsgaWQ6ICdvMicsIHNoYXBlOiAndHJhcGV6b2lkJywgeDogMCwgejogKDMgKiBUUklfSCkgLyAyLCByb3REZWc6IDE4MCwgY29sb3I6IENPTE9SUy50YW5nZXJpbmUgfSxcbiAgICAgIHsgaWQ6ICdvMycsIHNoYXBlOiAnZXFfdHJpYW5nbGUnLCB4OiAtMS4wLCB6OiAtVFJJX0ggLSAoMiAqIFRSSV9IKSAvIDMsIHJvdERlZzogNjAsIGNvbG9yOiBDT0xPUlMuZm9yZXN0IH0sXG4gICAgICB7IGlkOiAnbzQnLCBzaGFwZTogJ2VxX3RyaWFuZ2xlJywgeDogMS4wLCB6OiAtVFJJX0ggLSAoMiAqIFRSSV9IKSAvIDMsIHJvdERlZzogMzAwLCBjb2xvcjogQ09MT1JTLmZvcmVzdCB9LFxuICAgICAgeyBpZDogJ281Jywgc2hhcGU6ICdyaG9tYnVzJywgeDogLTEuNSwgejogVFJJX0gsIHJvdERlZzogOTAsIGNvbG9yOiBDT0xPUlMuY29iYWx0IH0sXG4gICAgICB7IGlkOiAnbzYnLCBzaGFwZTogJ3Job21idXMnLCB4OiAxLjUsIHo6IFRSSV9ILCByb3REZWc6IDkwLCBjb2xvcjogQ09MT1JTLmNvYmFsdCB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVE9XRVJfUFVaWkxFUzogVG93ZXJQdXp6bGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAndG93ZXJfbGlnaHRob3VzZScsXG4gICAgbW9kZTogJ3Rvd2VyJyxcbiAgICBuYW1lOiAnVG95IExpZ2h0aG91c2UnLFxuICAgIHN1YnRpdGxlOiAnU3RhY2sgQ3lsaW5kZXJzIG9uIGZsYXQgY2lyY3VsYXIgYmFzZXMsIHRoZW4gY2FwIHdpdGggYSBDb25lIScsXG4gICAgbWF0aFRpcDogJ0ZsYXQgYmFzZXMgc3RhY2sgXHUyMDE0IGN1cnZlZCBzaWRlcyByb2xsIScsXG4gICAgcmV3YXJkR2VhcnM6IDMsXG4gICAgc2xvdHM6IFtcbiAgICAgIHsgaWQ6ICdsMCcsIHNvbGlkOiAnY3lsaW5kZXInLCB4OiAwLCBiYXNlWTogMCwgejogMCwgbGF5ZXI6IDAsIGNvbG9yOiBDT0xPUlMuY3JpbXNvbiB9LFxuICAgICAgeyBpZDogJ2wxJywgc29saWQ6ICdjeWxpbmRlcicsIHg6IDAsIGJhc2VZOiAxLjA1LCB6OiAwLCBsYXllcjogMSwgY29sb3I6IENPTE9SUy5zdW5zaGluZSB9LFxuICAgICAgeyBpZDogJ2wyJywgc29saWQ6ICdjb25lJywgeDogMCwgYmFzZVk6IDIuMTAsIHo6IDAsIGxheWVyOiAyLCBjb2xvcjogQ09MT1JTLmNvYmFsdCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rvd2VyX2Nhc3RsZScsXG4gICAgbW9kZTogJ3Rvd2VyJyxcbiAgICBuYW1lOiAnQ2FzdGxlIEdhdGUnLFxuICAgIHN1YnRpdGxlOiAnU2V0IDIgQ3ViZXMgYXMgcGlsbGFycywgbGF5IGEgZmxhdCBQcmlzbSBCZWFtLCB0aGVuIGFkZCB0aGUgUm9vZiEnLFxuICAgIG1hdGhUaXA6ICdGbGF0IGZhY2VzIGhvbGQgaGVhdnkgYnJpZGdlcyBzdGVhZHkhJyxcbiAgICByZXdhcmRHZWFyczogMyxcbiAgICBzbG90czogW1xuICAgICAgeyBpZDogJ2MwJywgc29saWQ6ICdjdWJlJywgeDogLTAuNjIsIGJhc2VZOiAwLCB6OiAwLCBsYXllcjogMCwgY29sb3I6IENPTE9SUy5jcmltc29uIH0sXG4gICAgICB7IGlkOiAnYzEnLCBzb2xpZDogJ2N1YmUnLCB4OiAwLjYyLCBiYXNlWTogMCwgejogMCwgbGF5ZXI6IDAsIGNvbG9yOiBDT0xPUlMuY3JpbXNvbiB9LFxuICAgICAgeyBpZDogJ2MyJywgc29saWQ6ICdyZWN0X3ByaXNtJywgeDogMCwgYmFzZVk6IDEuMCwgejogMCwgbGF5ZXI6IDEsIGNvbG9yOiBDT0xPUlMuY29iYWx0IH0sXG4gICAgICB7IGlkOiAnYzMnLCBzb2xpZDogJ3RyaV9wcmlzbScsIHg6IDAsIGJhc2VZOiAxLjcyLCB6OiAwLCBsYXllcjogMiwgY29sb3I6IENPTE9SUy50YW5nZXJpbmUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0b3dlcl9yb2NrZXQnLFxuICAgIG1vZGU6ICd0b3dlcicsXG4gICAgbmFtZTogJ0Nsb2Nrd29yayBSb2NrZXQnLFxuICAgIHN1YnRpdGxlOiAnU3RhcnQgd2l0aCBhIHdpZGUgUHJpc20gYmFzZSwgc3RhY2sgQ3ViZSAmIEN5bGluZGVyLCB0b3Agd2l0aCBhIENvbmUhJyxcbiAgICBtYXRoVGlwOiAnQ29uZXMgaGF2ZSBhIHBvaW50eSB0aXAgXHUyMDE0IGFsd2F5cyBwbGFjZSBvbiB0b3AhJyxcbiAgICByZXdhcmRHZWFyczogNCxcbiAgICBzbG90czogW1xuICAgICAgeyBpZDogJ3IwJywgc29saWQ6ICdyZWN0X3ByaXNtJywgeDogMCwgYmFzZVk6IDAsIHo6IDAsIGxheWVyOiAwLCBjb2xvcjogQ09MT1JTLmNvYmFsdCB9LFxuICAgICAgeyBpZDogJ3IxJywgc29saWQ6ICdjdWJlJywgeDogMCwgYmFzZVk6IDAuNzIsIHo6IDAsIGxheWVyOiAxLCBjb2xvcjogQ09MT1JTLmNyaW1zb24gfSxcbiAgICAgIHsgaWQ6ICdyMicsIHNvbGlkOiAnY3lsaW5kZXInLCB4OiAwLCBiYXNlWTogMS43MiwgejogMCwgbGF5ZXI6IDIsIGNvbG9yOiBDT0xPUlMuc3Vuc2hpbmUgfSxcbiAgICAgIHsgaWQ6ICdyMycsIHNvbGlkOiAnY29uZScsIHg6IDAsIGJhc2VZOiAyLjc3LCB6OiAwLCBsYXllcjogMywgY29sb3I6IENPTE9SUy5mb3Jlc3QgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0b3dlcl9iZWxsJyxcbiAgICBtb2RlOiAndG93ZXInLFxuICAgIG5hbWU6ICdHcmFuZCBCZWxsIFRvd2VyJyxcbiAgICBzdWJ0aXRsZTogJ0J1aWxkIGEgdGFsbCBjbG9ja3dvcmsgdG93ZXIgd2l0aCBDdWJlcywgYSBCZWFtLCBhIEN5bGluZGVyICYgQ29uZSEnLFxuICAgIG1hdGhUaXA6ICdDaGVjayBldmVyeSBmbGF0IGZhY2UgYmVmb3JlIGRyb3BwaW5nIScsXG4gICAgcmV3YXJkR2VhcnM6IDUsXG4gICAgc2xvdHM6IFtcbiAgICAgIHsgaWQ6ICdnMCcsIHNvbGlkOiAnY3ViZScsIHg6IC0wLjYyLCBiYXNlWTogMCwgejogMCwgbGF5ZXI6IDAsIGNvbG9yOiBDT0xPUlMuY29iYWx0IH0sXG4gICAgICB7IGlkOiAnZzEnLCBzb2xpZDogJ2N1YmUnLCB4OiAwLjYyLCBiYXNlWTogMCwgejogMCwgbGF5ZXI6IDAsIGNvbG9yOiBDT0xPUlMuY29iYWx0IH0sXG4gICAgICB7IGlkOiAnZzInLCBzb2xpZDogJ3JlY3RfcHJpc20nLCB4OiAwLCBiYXNlWTogMS4wLCB6OiAwLCBsYXllcjogMSwgY29sb3I6IENPTE9SUy5jcmltc29uIH0sXG4gICAgICB7IGlkOiAnZzMnLCBzb2xpZDogJ2N5bGluZGVyJywgeDogMCwgYmFzZVk6IDEuNzIsIHo6IDAsIGxheWVyOiAyLCBjb2xvcjogQ09MT1JTLnN1bnNoaW5lIH0sXG4gICAgICB7IGlkOiAnZzQnLCBzb2xpZDogJ2NvbmUnLCB4OiAwLCBiYXNlWTogMi43NywgejogMCwgbGF5ZXI6IDMsIGNvbG9yOiBDT0xPUlMuZm9yZXN0IH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBBTExfUFVaWkxFUzogUHV6emxlRGVmW10gPSBbLi4uTU9TQUlDX1BVWlpMRVMsIC4uLlRPV0VSX1BVWlpMRVNdO1xuXG5leHBvcnQgY29uc3QgV09SS0JFTkNIX1RPT0xTOiBUb29sRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2NhbGlwZXJfZ3VpZGUnLFxuICAgIG5hbWU6ICdDYWxpcGVyIFNuYXAgR3VpZGUnLFxuICAgIGRlc2NyaXB0aW9uOiAnU2hvd3MgYnJhc3Mgc2xvdCBvdXRsaW5lcyBhbmQgYWRkcyBnZW50bGUgbWFnbmV0aWMgc25hcHBpbmcuJyxcbiAgICBjb3N0OiAzLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhdXRvX2FsaWduJyxcbiAgICBuYW1lOiAnQXV0by1BbGlnbiBSYXRjaGV0JyxcbiAgICBkZXNjcmlwdGlvbjogJ0F1dG9tYXRpY2FsbHkgdHVybnMgZHJhZ2dlZCBwaWVjZXMgdG8gbWF0Y2ggbmVhcmJ5IHNsb3RzIScsXG4gICAgY29zdDogNSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ29sZGVuX2ZpbmlzaCcsXG4gICAgbmFtZTogJ0dvbGRlbiBXb29kIEZpbmlzaCcsXG4gICAgZGVzY3JpcHRpb246ICdVcGdyYWRlcyB5b3VyIHdvb2RlbiBzaGFwZXMgd2l0aCBnaWxkZWQgYnJhc3Mgc2hpbW1lci4nLFxuICAgIGNvc3Q6IDYsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UHV6emxlQnlJZChpZDogc3RyaW5nKTogUHV6emxlRGVmIHtcbiAgcmV0dXJuIEFMTF9QVVpaTEVTLmZpbmQoKHApID0+IHAuaWQgPT09IGlkKSA/PyBBTExfUFVaWkxFU1swXTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhLCBUb29sSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnY2xvY2t3b3JrX3dvb2RzaG9wX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgZ2VhcnM6IDAsXG4gIGNvbXBsZXRlZElkczogW10sXG4gIHVubG9ja2VkVG9vbHM6IFtdLFxuICBhY3RpdmVUb29sczoge1xuICAgIGNhbGlwZXJfZ3VpZGU6IGZhbHNlLFxuICAgIGF1dG9fYWxpZ246IGZhbHNlLFxuICAgIGdvbGRlbl9maW5pc2g6IGZhbHNlLFxuICB9LFxuICBjdXJyZW50UHV6emxlSWQ6ICdtb3NhaWNfc3RhcicsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIG5vcm1hbGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIGNvbnN0IHZhbGlkVG9vbHM6IFRvb2xJZFtdID0gWydjYWxpcGVyX2d1aWRlJywgJ2F1dG9fYWxpZ24nLCAnZ29sZGVuX2ZpbmlzaCddO1xuICBjb25zdCB1bmxvY2tlZFRvb2xzID0gQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWRUb29scylcbiAgICA/IG9iai51bmxvY2tlZFRvb2xzLmZpbHRlcigodCk6IHQgaXMgVG9vbElkID0+IHZhbGlkVG9vbHMuaW5jbHVkZXModCBhcyBUb29sSWQpKVxuICAgIDogW107XG4gIGNvbnN0IHJhd0FjdGl2ZSA9IChvYmouYWN0aXZlVG9vbHMgJiYgdHlwZW9mIG9iai5hY3RpdmVUb29scyA9PT0gJ29iamVjdCcpXG4gICAgPyBvYmouYWN0aXZlVG9vbHNcbiAgICA6ICh7fSBhcyBQYXJ0aWFsPFJlY29yZDxUb29sSWQsIGJvb2xlYW4+Pik7XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGdlYXJzOiBOdW1iZXIuaXNGaW5pdGUob2JqLmdlYXJzKSAmJiAob2JqLmdlYXJzIGFzIG51bWJlcikgPj0gMCA/IE1hdGguZmxvb3Iob2JqLmdlYXJzIGFzIG51bWJlcikgOiAwLFxuICAgIGNvbXBsZXRlZElkczogQXJyYXkuaXNBcnJheShvYmouY29tcGxldGVkSWRzKVxuICAgICAgPyBvYmouY29tcGxldGVkSWRzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgdW5sb2NrZWRUb29scyxcbiAgICBhY3RpdmVUb29sczoge1xuICAgICAgY2FsaXBlcl9ndWlkZTogQm9vbGVhbihyYXdBY3RpdmUuY2FsaXBlcl9ndWlkZSkgJiYgdW5sb2NrZWRUb29scy5pbmNsdWRlcygnY2FsaXBlcl9ndWlkZScpLFxuICAgICAgYXV0b19hbGlnbjogQm9vbGVhbihyYXdBY3RpdmUuYXV0b19hbGlnbikgJiYgdW5sb2NrZWRUb29scy5pbmNsdWRlcygnYXV0b19hbGlnbicpLFxuICAgICAgZ29sZGVuX2ZpbmlzaDogQm9vbGVhbihyYXdBY3RpdmUuZ29sZGVuX2ZpbmlzaCkgJiYgdW5sb2NrZWRUb29scy5pbmNsdWRlcygnZ29sZGVuX2ZpbmlzaCcpLFxuICAgIH0sXG4gICAgY3VycmVudFB1enpsZUlkOiB0eXBlb2Ygb2JqLmN1cnJlbnRQdXp6bGVJZCA9PT0gJ3N0cmluZycgPyBvYmouY3VycmVudFB1enpsZUlkIDogREVGQVVMVF9TQVZFLmN1cnJlbnRQdXp6bGVJZCxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYWNlID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8dW5rbm93bj4oU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA5MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUocmFjZSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3U3RyID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKSA/PyBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIGlmICghcmF3U3RyKSByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUoSlNPTi5wYXJzZShyYXdTdHIpKTtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKTtcbiAgICByZXR1cm4gbWVtID8gbm9ybWFsaXplU2F2ZShKU09OLnBhcnNlKG1lbSkpIDogc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGRhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgICByZXR1cm47XG4gIH1cbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KGRhdGEpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2sgYWxyZWFkeSBzYXZlZCBpbiBtZW1vcnlGYWxsYmFja1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldFNuYXBzaG90KCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2FybXVwT3B0aW9ucyB7XG4gIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIGNhbWVyYTogVEhSRUUuQ2FtZXJhO1xuICB0ZXh0dXJlcz86IFRIUkVFLlRleHR1cmVbXTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHdhcm11cFNoYWRlcnMoe1xuICByZW5kZXJlcixcbiAgc2NlbmUsXG4gIGNhbWVyYSxcbiAgdGV4dHVyZXMgPSBbXSxcbn06IFdhcm11cE9wdGlvbnMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2F2ZWRTdGF0ZTogQXJyYXk8e1xuICAgIG9iajogVEhSRUUuT2JqZWN0M0Q7XG4gICAgdmlzaWJsZTogYm9vbGVhbjtcbiAgICBmcnVzdHVtQ3VsbGVkOiBib29sZWFuO1xuICB9PiA9IFtdO1xuXG4gIGNvbnN0IGxpdmVWaXNpYmxlTGlnaHRzID0gbmV3IFNldDxUSFJFRS5MaWdodD4oKTtcbiAgc2NlbmUudHJhdmVyc2VWaXNpYmxlKChvYmopID0+IHtcbiAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuTGlnaHQpIGxpdmVWaXNpYmxlTGlnaHRzLmFkZChvYmopO1xuICB9KTtcblxuICB0cnkge1xuICAgIHNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkge1xuICAgICAgICBpZiAob2JqLnZpc2libGUgJiYgIWxpdmVWaXNpYmxlTGlnaHRzLmhhcyhvYmopKSB7XG4gICAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICAgIG9iaixcbiAgICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgb2JqLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuQ2FtZXJhKSByZXR1cm47XG4gICAgICBpZiAoIW9iai52aXNpYmxlIHx8IG9iai5mcnVzdHVtQ3VsbGVkKSB7XG4gICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgb2JqLFxuICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICB9KTtcbiAgICAgICAgb2JqLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBvYmouZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0ZXggb2YgdGV4dHVyZXMpIHJlbmRlcmVyLmluaXRUZXh0dXJlKHRleCk7XG4gICAgYXdhaXQgcmVuZGVyZXIuY29tcGlsZUFzeW5jKHNjZW5lLCBjYW1lcmEpO1xuICAgIHJlbmRlcmVyLnJlbmRlcihzY2VuZSwgY2FtZXJhKTtcbiAgICBhd2FpdCBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHJlc29sdmUoKSkpO1xuICB9IGZpbmFsbHkge1xuICAgIGZvciAoY29uc3QgZW50cnkgb2Ygc2F2ZWRTdGF0ZSkge1xuICAgICAgZW50cnkub2JqLnZpc2libGUgPSBlbnRyeS52aXNpYmxlO1xuICAgICAgZW50cnkub2JqLmZydXN0dW1DdWxsZWQgPSBlbnRyeS5mcnVzdHVtQ3VsbGVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCBSQVBJRVIgZnJvbSAnQGRpbWZvcmdlL3JhcGllcjNkLWNvbXBhdCc7XG5pbXBvcnQgeyBTT0xJRF8zRF9TUEVDUyB9IGZyb20gJy4vcHV6emxlcyc7XG5pbXBvcnQgdHlwZSB7IFNvbGlkM0RUeXBlLCBUb3dlclB1enpsZURlZiwgVG93ZXJTbG90RGVmIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNoYXJlZFRleHR1cmVzIH0gZnJvbSAnLi93b3Jrc2hvcFNjZW5lJztcblxuY29uc3QgUEVERVNUQUxfWCA9IC0xLjI1O1xuY29uc3QgUEVERVNUQUxfWiA9IDAuMTtcbmNvbnN0IFBFREVTVEFMX1RPUF9ZID0gMC4zNjtcblxuaW50ZXJmYWNlIFRvd2VyU2xvdFJ1bnRpbWUge1xuICBkZWY6IFRvd2VyU2xvdERlZjtcbiAgd29ybGRQb3M6IFRIUkVFLlZlY3RvcjM7XG4gIG9jY3VwaWVkQnk6IFRvd2VyQmxvY2tSdW50aW1lIHwgbnVsbDtcbiAgYmx1ZXByaW50V2lyZTogVEhSRUUuTGluZVNlZ21lbnRzO1xuICBibHVlcHJpbnRGaWxsOiBUSFJFRS5NZXNoO1xufVxuXG5pbnRlcmZhY2UgVG93ZXJCbG9ja1J1bnRpbWUge1xuICBpZDogc3RyaW5nO1xuICBzb2xpZDogU29saWQzRFR5cGU7XG4gIGNvbG9yOiBudW1iZXI7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIG1hdGVyaWFsOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbDtcbiAgaG9tZVBvczogVEhSRUUuVmVjdG9yMztcbiAgLyoqIHRydWUgPSBmbGF0IGZhY2UgZG93biAoc3RhYmxlKTsgZmFsc2UgPSBjdXJ2ZWQgc2lkZSBvciB0aXBwZWQgZWRnZSAocm9sbHMvd29iYmxlcyEpICovXG4gIGZsYXRGYWNlRG93bjogYm9vbGVhbjtcbiAgbG9ja2VkU2xvdDogVG93ZXJTbG90UnVudGltZSB8IG51bGw7XG4gIGZhbGxpbmdCb2R5OiBSQVBJRVIuUmlnaWRCb2R5IHwgbnVsbDtcbiAgZmFsbGluZ1RpbWVyOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVG93ZXJDYWxsYmFja3Mge1xuICBvblNlbGVjdEJsb2NrOiAobGFiZWw6IHN0cmluZywgb3JpZW50YXRpb25MYWJlbDogc3RyaW5nLCBhdHRyczogc3RyaW5nKSA9PiB2b2lkO1xuICBvbkJsb2NrUGxhY2VkOiAocGxhY2VkOiBudW1iZXIsIHRvdGFsOiBudW1iZXIsIHBvczogVEhSRUUuVmVjdG9yMykgPT4gdm9pZDtcbiAgb25QdXp6bGVTb2x2ZWQ6IChvcmlnaW46IFRIUkVFLlZlY3RvcjMpID0+IHZvaWQ7XG4gIG9uUGxheVNmeDogKG5hbWU6ICd3b29kX3BpY2snIHwgJ2Jsb2NrX3BsYWNlJyB8ICdibG9ja193b2JibGUnIHwgJ3dvb2Rfcm90YXRlJykgPT4gdm9pZDtcbiAgb25GZWVkYmFjazogKG1zZzogc3RyaW5nLCB0b25lOiAnZ29vZCcgfCAnd2FybicgfCAnaW5mbycpID0+IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZVNvbGlkR2VvbWV0cnkoc29saWQ6IFNvbGlkM0RUeXBlKTogVEhSRUUuQnVmZmVyR2VvbWV0cnkge1xuICBjb25zdCBzcGVjID0gU09MSURfM0RfU1BFQ1Nbc29saWRdO1xuICBzd2l0Y2ggKHNvbGlkKSB7XG4gICAgY2FzZSAnY3ViZSc6XG4gICAgICByZXR1cm4gbmV3IFRIUkVFLkJveEdlb21ldHJ5KHNwZWMud2lkdGgsIHNwZWMuaGVpZ2h0LCBzcGVjLmRlcHRoKTtcbiAgICBjYXNlICdyZWN0X3ByaXNtJzpcbiAgICAgIHJldHVybiBuZXcgVEhSRUUuQm94R2VvbWV0cnkoc3BlYy53aWR0aCwgc3BlYy5oZWlnaHQsIHNwZWMuZGVwdGgpO1xuICAgIGNhc2UgJ2N5bGluZGVyJzpcbiAgICAgIHJldHVybiBuZXcgVEhSRUUuQ3lsaW5kZXJHZW9tZXRyeShzcGVjLndpZHRoICogMC41LCBzcGVjLndpZHRoICogMC41LCBzcGVjLmhlaWdodCwgMjgpO1xuICAgIGNhc2UgJ2NvbmUnOlxuICAgICAgcmV0dXJuIG5ldyBUSFJFRS5Db25lR2VvbWV0cnkoc3BlYy53aWR0aCAqIDAuNSwgc3BlYy5oZWlnaHQsIDI4KTtcbiAgICBjYXNlICd0cmlfcHJpc20nOiB7XG4gICAgICAvLyBJc29zY2VsZXMgdHJpYW5ndWxhciByb29mIHByaXNtIGNlbnRlcmVkIGF0ICgwLDAsMCksIGJhc2UgYXQgLWhlaWdodC8yLCByaWRnZSBhdCAraGVpZ2h0LzJcbiAgICAgIGNvbnN0IHNoYXBlID0gbmV3IFRIUkVFLlNoYXBlKCk7XG4gICAgICBjb25zdCBodyA9IHNwZWMud2lkdGggKiAwLjU7XG4gICAgICBjb25zdCBoaCA9IHNwZWMuaGVpZ2h0ICogMC41O1xuICAgICAgc2hhcGUubW92ZVRvKC1odywgLWhoKTtcbiAgICAgIHNoYXBlLmxpbmVUbyhodywgLWhoKTtcbiAgICAgIHNoYXBlLmxpbmVUbygwLCBoaCk7XG4gICAgICBzaGFwZS5jbG9zZVBhdGgoKTtcbiAgICAgIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5FeHRydWRlR2VvbWV0cnkoc2hhcGUsIHtcbiAgICAgICAgZGVwdGg6IHNwZWMuZGVwdGgsXG4gICAgICAgIGJldmVsRW5hYmxlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICAgIGdlby50cmFuc2xhdGUoMCwgMCwgLXNwZWMuZGVwdGggKiAwLjUpO1xuICAgICAgZ2VvLmNvbXB1dGVWZXJ0ZXhOb3JtYWxzKCk7XG4gICAgICByZXR1cm4gZ2VvO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVG93ZXJDb250cm9sbGVyIHtcbiAgcHVibGljIHJlYWRvbmx5IGdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGV4dHVyZXM6IFNoYXJlZFRleHR1cmVzO1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbGxiYWNrczogVG93ZXJDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSByYXBpZXJSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHdvcmxkOiBSQVBJRVIuV29ybGQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaW1BY2N1bSA9IDA7XG5cbiAgcHJpdmF0ZSBwdXp6bGU6IFRvd2VyUHV6emxlRGVmIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2xvdHM6IFRvd2VyU2xvdFJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIGJsb2NrczogVG93ZXJCbG9ja1J1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkQmxvY2s6IFRvd2VyQmxvY2tSdW50aW1lIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdCbG9jazogVG93ZXJCbG9ja1J1bnRpbWUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlclNsb3Q6IFRvd2VyU2xvdFJ1bnRpbWUgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGNhbGlwZXJHdWlkZSA9IGZhbHNlO1xuICBwcml2YXRlIGF1dG9BbGlnbiA9IGZhbHNlO1xuICBwcml2YXRlIGdvbGRlbkZpbmlzaCA9IGZhbHNlO1xuICBwcml2YXRlIHNvbHZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNlbGVicmF0ZUFnZSA9IDA7XG5cbiAgcHJpdmF0ZSByZWFkb25seSByYXljYXN0ZXIgPSBuZXcgVEhSRUUuUmF5Y2FzdGVyKCk7XG4gIHByaXZhdGUgcmVhZG9ubHkgZHJhZ1BsYW5lID0gbmV3IFRIUkVFLlBsYW5lKG5ldyBUSFJFRS5WZWN0b3IzKDAsIDAsIDEpLCAtUEVERVNUQUxfWik7XG5cbiAgY29uc3RydWN0b3IodGV4dHVyZXM6IFNoYXJlZFRleHR1cmVzLCBjYWxsYmFja3M6IFRvd2VyQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy50ZXh0dXJlcyA9IHRleHR1cmVzO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuZ3JvdXAubmFtZSA9ICdUb3dlck1vZGVHcm91cCc7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdFBoeXNpY3MoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMucmFwaWVyUmVhZHkpIHJldHVybjtcbiAgICBhd2FpdCBSQVBJRVIuaW5pdCgpO1xuICAgIHRoaXMucmFwaWVyUmVhZHkgPSB0cnVlO1xuICAgIHRoaXMucmVidWlsZFBoeXNpY3NXb3JsZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUGh5c2ljc1dvcmxkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yYXBpZXJSZWFkeSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLndvcmxkKSB7XG4gICAgICB0aGlzLndvcmxkLmZyZWUoKTtcbiAgICAgIHRoaXMud29ybGQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLndvcmxkID0gbmV3IFJBUElFUi5Xb3JsZCh7IHg6IDAsIHk6IC0xMi41LCB6OiAwIH0pO1xuICAgIC8vIFdvcmtiZW5jaCBmbG9vciBjb2xsaWRlciBhdCB5ID0gMFxuICAgIGNvbnN0IGZsb29yRGVzYyA9IFJBUElFUi5Db2xsaWRlckRlc2MuY3Vib2lkKDgsIDAuMjUsIDYpLnNldFRyYW5zbGF0aW9uKDAsIC0wLjI1LCAwKTtcbiAgICB0aGlzLndvcmxkLmNyZWF0ZUNvbGxpZGVyKGZsb29yRGVzYyk7XG4gICAgLy8gUGVkZXN0YWwgY29sbGlkZXJcbiAgICBjb25zdCBwZWREZXNjID0gUkFQSUVSLkNvbGxpZGVyRGVzYy5jdWJvaWQoMS42NSwgUEVERVNUQUxfVE9QX1kgKiAwLjUsIDEuMzUpLnNldFRyYW5zbGF0aW9uKFxuICAgICAgUEVERVNUQUxfWCxcbiAgICAgIFBFREVTVEFMX1RPUF9ZICogMC41LFxuICAgICAgUEVERVNUQUxfWlxuICAgICk7XG4gICAgdGhpcy53b3JsZC5jcmVhdGVDb2xsaWRlcihwZWREZXNjKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQZXJrcyhjYWxpcGVyR3VpZGU6IGJvb2xlYW4sIGF1dG9BbGlnbjogYm9vbGVhbiwgZ29sZGVuRmluaXNoOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jYWxpcGVyR3VpZGUgPSBjYWxpcGVyR3VpZGU7XG4gICAgdGhpcy5hdXRvQWxpZ24gPSBhdXRvQWxpZ247XG4gICAgdGhpcy5nb2xkZW5GaW5pc2ggPSBnb2xkZW5GaW5pc2g7XG4gICAgdGhpcy5hcHBseVBlcmtWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UGVya1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGNvbnN0IG1hdCA9IHMuYmx1ZXByaW50V2lyZS5tYXRlcmlhbCBhcyBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbDtcbiAgICAgIG1hdC5vcGFjaXR5ID0gdGhpcy5jYWxpcGVyR3VpZGUgPyAwLjk1IDogMC41ODtcbiAgICB9XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmxvY2tzKSB7XG4gICAgICBiLm1hdGVyaWFsLm1ldGFsbmVzcyA9IHRoaXMuZ29sZGVuRmluaXNoID8gMC40MiA6IDAuMDU7XG4gICAgICBiLm1hdGVyaWFsLnJvdWdobmVzcyA9IHRoaXMuZ29sZGVuRmluaXNoID8gMC4yNSA6IDAuNDI7XG4gICAgICBiLm1hdGVyaWFsLmVtaXNzaXZlLnNldEhleCh0aGlzLmdvbGRlbkZpbmlzaCA/IDB4NWMzZTA4IDogMHgwMDAwMDApO1xuICAgICAgYi5tYXRlcmlhbC5lbWlzc2l2ZUludGVuc2l0eSA9IHRoaXMuZ29sZGVuRmluaXNoID8gMC4yMiA6IDA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxvYWRQdXp6bGUocHV6emxlOiBUb3dlclB1enpsZURlZik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXIoKTtcbiAgICB0aGlzLnJlYnVpbGRQaHlzaWNzV29ybGQoKTtcbiAgICB0aGlzLnB1enpsZSA9IHB1enpsZTtcbiAgICB0aGlzLnNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2VsZWJyYXRlQWdlID0gMDtcblxuICAgIC8vIDEuIENhcnZlZCB3YWxudXQgcGVkZXN0YWwgd2l0aCBicmFzcyBpbmxheVxuICAgIGNvbnN0IHdhbG51dE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHRoaXMudGV4dHVyZXMud2FsbnV0LFxuICAgICAgcm91Z2huZXNzOiAwLjQsXG4gICAgfSk7XG4gICAgY29uc3QgYnJhc3NNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiB0aGlzLnRleHR1cmVzLmJyYXNzLFxuICAgICAgcm91Z2huZXNzOiAwLjI2LFxuICAgICAgbWV0YWxuZXNzOiAwLjg1LFxuICAgIH0pO1xuXG4gICAgY29uc3QgcGVkQmFzZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgzLjQsIFBFREVTVEFMX1RPUF9ZLCAyLjcpLCB3YWxudXRNYXQpO1xuICAgIHBlZEJhc2UucG9zaXRpb24uc2V0KFBFREVTVEFMX1gsIFBFREVTVEFMX1RPUF9ZICogMC41LCBQRURFU1RBTF9aKTtcbiAgICBwZWRCYXNlLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHBlZEJhc2UuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5ncm91cC5hZGQocGVkQmFzZSk7XG5cbiAgICBjb25zdCBwZWRUcmltID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDMuNTYsIDAuMDgsIDIuODYpLCBicmFzc01hdCk7XG4gICAgcGVkVHJpbS5wb3NpdGlvbi5zZXQoUEVERVNUQUxfWCwgMC4wNCwgUEVERVNUQUxfWik7XG4gICAgdGhpcy5ncm91cC5hZGQocGVkVHJpbSk7XG5cbiAgICAvLyAyLiBTaWRlIHdvb2RlbiBzaGVsZiB0cmF5IGZvciB1bnBsYWNlZCAzRCBzb2xpZHNcbiAgICBjb25zdCB0cmF5TWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogdGhpcy50ZXh0dXJlcy5iZWVjaCxcbiAgICAgIGNvbG9yOiAweGQ5YjM4MixcbiAgICAgIHJvdWdobmVzczogMC41MixcbiAgICB9KTtcbiAgICBjb25zdCBzaGVsZiA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgzLjgsIDAuMSwgNC40KSwgdHJheU1hdCk7XG4gICAgc2hlbGYucG9zaXRpb24uc2V0KDMuNDUsIDAuMDUsIDAuMjUpO1xuICAgIHNoZWxmLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuZ3JvdXAuYWRkKHNoZWxmKTtcblxuICAgIC8vIDMuIEJ1aWxkIGJsdWVwcmludCB3aXJlZnJhbWUgc2xvdHMgb24gdGhlIHBlZGVzdGFsXG4gICAgZm9yIChjb25zdCBzbG90RGVmIG9mIHB1enpsZS5zbG90cykge1xuICAgICAgY29uc3Qgc3BlYyA9IFNPTElEXzNEX1NQRUNTW3Nsb3REZWYuc29saWRdO1xuICAgICAgY29uc3Qgd29ybGRQb3MgPSBuZXcgVEhSRUUuVmVjdG9yMyhcbiAgICAgICAgUEVERVNUQUxfWCArIHNsb3REZWYueCxcbiAgICAgICAgUEVERVNUQUxfVE9QX1kgKyBzbG90RGVmLmJhc2VZICsgc3BlYy5oZWlnaHQgKiAwLjUsXG4gICAgICAgIFBFREVTVEFMX1ogKyBzbG90RGVmLnpcbiAgICAgICk7XG5cbiAgICAgIGNvbnN0IHNvbGlkR2VvID0gY3JlYXRlU29saWRHZW9tZXRyeShzbG90RGVmLnNvbGlkKTtcbiAgICAgIGNvbnN0IGVkZ2VzR2VvID0gbmV3IFRIUkVFLkVkZ2VzR2VvbWV0cnkoc29saWRHZW8sIDI0KTtcbiAgICAgIGNvbnN0IHdpcmVNYXQgPSBuZXcgVEhSRUUuTGluZUJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmRmN2EsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjY1LFxuICAgICAgfSk7XG4gICAgICBjb25zdCB3aXJlID0gbmV3IFRIUkVFLkxpbmVTZWdtZW50cyhlZGdlc0dlbywgd2lyZU1hdCk7XG4gICAgICB3aXJlLnBvc2l0aW9uLmNvcHkod29ybGRQb3MpO1xuICAgICAgdGhpcy5ncm91cC5hZGQod2lyZSk7XG5cbiAgICAgIGNvbnN0IGZpbGxNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmU2OTksXG4gICAgICAgIGVtaXNzaXZlOiAweGQ5OWIyNixcbiAgICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuNDUsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjIyLFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgZmlsbCA9IG5ldyBUSFJFRS5NZXNoKHNvbGlkR2VvLCBmaWxsTWF0KTtcbiAgICAgIGZpbGwucG9zaXRpb24uY29weSh3b3JsZFBvcyk7XG4gICAgICBmaWxsLnZpc2libGUgPSB0cnVlO1xuICAgICAgdGhpcy5ncm91cC5hZGQoZmlsbCk7XG5cbiAgICAgIHRoaXMuc2xvdHMucHVzaCh7XG4gICAgICAgIGRlZjogc2xvdERlZixcbiAgICAgICAgd29ybGRQb3MsXG4gICAgICAgIG9jY3VwaWVkQnk6IG51bGwsXG4gICAgICAgIGJsdWVwcmludFdpcmU6IHdpcmUsXG4gICAgICAgIGJsdWVwcmludEZpbGw6IGZpbGwsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA0LiBTcGF3biAzRCB3b29kZW4gYmxvY2tzIG9uIHRoZSByaWdodCBzaGVsZlxuICAgIC8vIFN0YXJ0IGN5bGluZGVycy9jb25lcyBzb21ldGltZXMgb24gdGhlaXIgY3VydmVkIHNpZGUgc28ga2lkcyBsZWFybiB0byB0dXJuIGZsYXQgZmFjZXMgZG93biFcbiAgICBjb25zdCBjb2xzID0gMjtcbiAgICBwdXp6bGUuc2xvdHMuZm9yRWFjaCgoc2xvdERlZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzcGVjID0gU09MSURfM0RfU1BFQ1Nbc2xvdERlZi5zb2xpZF07XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSBjb2xzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgIGNvbnN0IGJ4ID0gMi42NSArIGNvbCAqIDEuNjU7XG4gICAgICBjb25zdCBieiA9IC0xLjEgKyByb3cgKiAxLjQ4O1xuXG4gICAgICBjb25zdCBnZW8gPSBjcmVhdGVTb2xpZEdlb21ldHJ5KHNsb3REZWYuc29saWQpO1xuICAgICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgICAgbWFwOiB0aGlzLnRleHR1cmVzLmJlZWNoLFxuICAgICAgICBjb2xvcjogc2xvdERlZi5jb2xvcixcbiAgICAgICAgcm91Z2huZXNzOiAwLjQsXG4gICAgICAgIG1ldGFsbmVzczogMC4wNSxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTtcbiAgICAgIG1lc2guY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICBtZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuXG4gICAgICAvLyBTdGFydCB0aGUgZmlyc3QgY3lsaW5kZXIgb3IgY29uZSBzaWRld2F5cyBvbiBwdXp6bGUgMSAmIDMgc28gZmxhdCB2cyBjdXJ2ZWQgaXMgaW1tZWRpYXRlbHkgZGlzY292ZXJlZCFcbiAgICAgIGNvbnN0IHN0YXJ0Q3VydmVkID0gKHNsb3REZWYuc29saWQgPT09ICdjeWxpbmRlcicgfHwgc2xvdERlZi5zb2xpZCA9PT0gJ2NvbmUnKSAmJiBpZHggJSAyID09PSAwO1xuICAgICAgY29uc3QgZmxhdEZhY2VEb3duID0gIXN0YXJ0Q3VydmVkO1xuXG4gICAgICBjb25zdCBob21lUG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoYngsIDAuMSArIHNwZWMuaGVpZ2h0ICogMC41LCBieik7XG4gICAgICBjb25zdCBibG9jazogVG93ZXJCbG9ja1J1bnRpbWUgPSB7XG4gICAgICAgIGlkOiBgYmxvY2tfJHtzbG90RGVmLmlkfWAsXG4gICAgICAgIHNvbGlkOiBzbG90RGVmLnNvbGlkLFxuICAgICAgICBjb2xvcjogc2xvdERlZi5jb2xvcixcbiAgICAgICAgbWVzaCxcbiAgICAgICAgbWF0ZXJpYWw6IG1hdCxcbiAgICAgICAgaG9tZVBvcyxcbiAgICAgICAgZmxhdEZhY2VEb3duLFxuICAgICAgICBsb2NrZWRTbG90OiBudWxsLFxuICAgICAgICBmYWxsaW5nQm9keTogbnVsbCxcbiAgICAgICAgZmFsbGluZ1RpbWVyOiAwLFxuICAgICAgfTtcbiAgICAgIHRoaXMuYXBwbHlCbG9ja09yaWVudGF0aW9uKGJsb2NrKTtcbiAgICAgIG1lc2gucG9zaXRpb24uY29weShob21lUG9zKTtcbiAgICAgIG1lc2gudXNlckRhdGEudG93ZXJCbG9jayA9IGJsb2NrO1xuICAgICAgdGhpcy5ncm91cC5hZGQobWVzaCk7XG4gICAgICB0aGlzLmJsb2Nrcy5wdXNoKGJsb2NrKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYXBwbHlQZXJrVmlzdWFscygpO1xuICAgIGlmICh0aGlzLmJsb2Nrcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNlbGVjdEJsb2NrKHRoaXMuYmxvY2tzWzBdKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5QmxvY2tPcmllbnRhdGlvbihibG9jazogVG93ZXJCbG9ja1J1bnRpbWUpOiB2b2lkIHtcbiAgICBpZiAoYmxvY2suZmxhdEZhY2VEb3duKSB7XG4gICAgICBibG9jay5tZXNoLnJvdGF0aW9uLnNldCgwLCAwLCAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVGlwcGVkIG9udG8gY3VydmVkIHNpZGUgb3IgdW5zdGFibGUgZWRnZS9yaWRnZVxuICAgICAgaWYgKGJsb2NrLnNvbGlkID09PSAnY3lsaW5kZXInIHx8IGJsb2NrLnNvbGlkID09PSAnY29uZScpIHtcbiAgICAgICAgYmxvY2subWVzaC5yb3RhdGlvbi5zZXQoMCwgMCwgTWF0aC5QSSAvIDIpO1xuICAgICAgfSBlbHNlIGlmIChibG9jay5zb2xpZCA9PT0gJ3RyaV9wcmlzbScpIHtcbiAgICAgICAgYmxvY2subWVzaC5yb3RhdGlvbi5zZXQoMCwgMCwgTWF0aC5QSSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBibG9jay5tZXNoLnJvdGF0aW9uLnNldCgwLCAwLCBNYXRoLlBJIC8gNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRCbG9jayA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2luZ0Jsb2NrID0gbnVsbDtcbiAgICB0aGlzLmhvdmVyU2xvdCA9IG51bGw7XG4gICAgdGhpcy5zbG90cyA9IFtdO1xuICAgIHRoaXMuYmxvY2tzID0gW107XG4gICAgd2hpbGUgKHRoaXMuZ3JvdXAuY2hpbGRyZW4ubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY2hpbGQgPSB0aGlzLmdyb3VwLmNoaWxkcmVuWzBdO1xuICAgICAgdGhpcy5ncm91cC5yZW1vdmUoY2hpbGQpO1xuICAgICAgaWYgKChjaGlsZCBhcyBUSFJFRS5NZXNoKS5nZW9tZXRyeSkgKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmdlb21ldHJ5LmRpc3Bvc2UoKTtcbiAgICAgIGNvbnN0IG1hdCA9IChjaGlsZCBhcyBUSFJFRS5NZXNoKS5tYXRlcmlhbDtcbiAgICAgIGlmIChBcnJheS5pc0FycmF5KG1hdCkpIG1hdC5mb3JFYWNoKChtKSA9PiBtLmRpc3Bvc2UoKSk7XG4gICAgICBlbHNlIGlmIChtYXQpIG1hdC5kaXNwb3NlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFBsYWNlZENvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLm9jY3VwaWVkQnkgIT09IG51bGwpLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUb3RhbENvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc2xvdHMubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RCbG9jayhibG9jazogVG93ZXJCbG9ja1J1bnRpbWUgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZEJsb2NrID0gYmxvY2s7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmxvY2tzKSB7XG4gICAgICBpZiAoYiA9PT0gYmxvY2sgJiYgIWIubG9ja2VkU2xvdCkge1xuICAgICAgICBiLm1hdGVyaWFsLmVtaXNzaXZlLnNldEhleCgweDhhNWUxMCk7XG4gICAgICAgIGIubWF0ZXJpYWwuZW1pc3NpdmVJbnRlbnNpdHkgPSAwLjM1O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYi5tYXRlcmlhbC5lbWlzc2l2ZS5zZXRIZXgodGhpcy5nb2xkZW5GaW5pc2ggPyAweDVjM2UwOCA6IDB4MDAwMDAwKTtcbiAgICAgICAgYi5tYXRlcmlhbC5lbWlzc2l2ZUludGVuc2l0eSA9IHRoaXMuZ29sZGVuRmluaXNoID8gMC4yMiA6IDA7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChibG9jaykge1xuICAgICAgY29uc3Qgc3BlYyA9IFNPTElEXzNEX1NQRUNTW2Jsb2NrLnNvbGlkXTtcbiAgICAgIGNvbnN0IG9yaWVudCA9IGJsb2NrLmZsYXRGYWNlRG93biA/IHNwZWMudXByaWdodExhYmVsIDogc3BlYy50aXBwZWRMYWJlbDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0QmxvY2soc3BlYy5sYWJlbCwgb3JpZW50LCBzcGVjLmZsYXRBdHRyaWJ1dGVzKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlRmFjZVNlbGVjdGVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvbHZlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGIgPSB0aGlzLmRyYWdnaW5nQmxvY2sgPz8gdGhpcy5zZWxlY3RlZEJsb2NrO1xuICAgIGlmICghYiB8fCBiLmxvY2tlZFNsb3QgfHwgYi5mYWxsaW5nQm9keSkgcmV0dXJuO1xuICAgIGIuZmxhdEZhY2VEb3duID0gIWIuZmxhdEZhY2VEb3duO1xuICAgIHRoaXMuYXBwbHlCbG9ja09yaWVudGF0aW9uKGIpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheVNmeCgnd29vZF9yb3RhdGUnKTtcbiAgICBjb25zdCBzcGVjID0gU09MSURfM0RfU1BFQ1NbYi5zb2xpZF07XG4gICAgY29uc3Qgb3JpZW50ID0gYi5mbGF0RmFjZURvd24gPyBzcGVjLnVwcmlnaHRMYWJlbCA6IHNwZWMudGlwcGVkTGFiZWw7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RCbG9jayhzcGVjLmxhYmVsLCBvcmllbnQsIHNwZWMuZmxhdEF0dHJpYnV0ZXMpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uRmVlZGJhY2soYCR7c3BlYy5sYWJlbH06ICR7b3JpZW50fWAsIGIuZmxhdEZhY2VEb3duID8gJ2dvb2QnIDogJ2luZm8nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93SGludCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybjtcbiAgICBjb25zdCBvcGVuU2xvdCA9IHRoaXMuZ2V0TmV4dEJ1aWxkYWJsZVNsb3RzKClbMF07XG4gICAgaWYgKCFvcGVuU2xvdCkgcmV0dXJuO1xuICAgIGNvbnN0IG1hdGNoaW5nID0gdGhpcy5ibG9ja3MuZmluZCgoYikgPT4gIWIubG9ja2VkU2xvdCAmJiAhYi5mYWxsaW5nQm9keSAmJiBiLnNvbGlkID09PSBvcGVuU2xvdC5kZWYuc29saWQpO1xuICAgIGlmIChtYXRjaGluZykge1xuICAgICAgdGhpcy5zZWxlY3RCbG9jayhtYXRjaGluZyk7XG4gICAgICBpZiAoIW1hdGNoaW5nLmZsYXRGYWNlRG93bikge1xuICAgICAgICBtYXRjaGluZy5mbGF0RmFjZURvd24gPSB0cnVlO1xuICAgICAgICB0aGlzLmFwcGx5QmxvY2tPcmllbnRhdGlvbihtYXRjaGluZyk7XG4gICAgICB9XG4gICAgfVxuICAgIG9wZW5TbG90LmJsdWVwcmludEZpbGwudmlzaWJsZSA9IHRydWU7XG4gICAgY29uc3Qgc3BlYyA9IFNPTElEXzNEX1NQRUNTW29wZW5TbG90LmRlZi5zb2xpZF07XG4gICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFjayhgUGxhY2UgdGhlICR7c3BlYy5sYWJlbH0gd2l0aCBpdHMgZmxhdCBmYWNlIGRvd24hYCwgJ2luZm8nKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmICh0aGlzLmhvdmVyU2xvdCAhPT0gb3BlblNsb3QpIG9wZW5TbG90LmJsdWVwcmludEZpbGwudmlzaWJsZSA9IGZhbHNlO1xuICAgIH0sIDE4MDApO1xuICB9XG5cbiAgcHVibGljIHJlc2V0UHV6emxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnB1enpsZSkgdGhpcy5sb2FkUHV6emxlKHRoaXMucHV6emxlKTtcbiAgfVxuXG4gIHB1YmxpYyBzb2x2ZUluc3RhbnRseSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucHV6emxlIHx8IHRoaXMuc29sdmVkKSByZXR1cm47XG4gICAgY29uc3Qgc29ydGVkID0gWy4uLnRoaXMuc2xvdHNdLnNvcnQoKGEsIGIpID0+IGEuZGVmLmxheWVyIC0gYi5kZWYubGF5ZXIpO1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiBzb3J0ZWQpIHtcbiAgICAgIGlmIChzbG90Lm9jY3VwaWVkQnkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYmxvY2sgPSB0aGlzLmJsb2Nrcy5maW5kKChiKSA9PiAhYi5sb2NrZWRTbG90ICYmIGIuc29saWQgPT09IHNsb3QuZGVmLnNvbGlkKTtcbiAgICAgIGlmICghYmxvY2spIGNvbnRpbnVlO1xuICAgICAgYmxvY2suZmxhdEZhY2VEb3duID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXBwbHlCbG9ja09yaWVudGF0aW9uKGJsb2NrKTtcbiAgICAgIHRoaXMubG9ja0Jsb2NrVG9TbG90KGJsb2NrLCBzbG90LCBmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMuY2hlY2tTb2x2ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TmV4dEJ1aWxkYWJsZVNsb3RzKCk6IFRvd2VyU2xvdFJ1bnRpbWVbXSB7XG4gICAgY29uc3Qgb3BlbiA9IHRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiAhcy5vY2N1cGllZEJ5KTtcbiAgICBpZiAob3Blbi5sZW5ndGggPT09IDApIHJldHVybiBbXTtcbiAgICBjb25zdCBtaW5MYXllciA9IE1hdGgubWluKC4uLm9wZW4ubWFwKChzKSA9PiBzLmRlZi5sYXllcikpO1xuICAgIHJldHVybiBvcGVuLmZpbHRlcigocykgPT4gcy5kZWYubGF5ZXIgPT09IG1pbkxheWVyKTtcbiAgfVxuXG4gIHB1YmxpYyBvblBvaW50ZXJEb3duKG5kYzogVEhSRUUuVmVjdG9yMiwgY2FtZXJhOiBUSFJFRS5DYW1lcmEpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKG5kYywgY2FtZXJhKTtcbiAgICBjb25zdCBtZXNoZXMgPSB0aGlzLmJsb2Nrcy5maWx0ZXIoKGIpID0+ICFiLmxvY2tlZFNsb3QgJiYgIWIuZmFsbGluZ0JvZHkpLm1hcCgoYikgPT4gYi5tZXNoKTtcbiAgICBjb25zdCBoaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyhtZXNoZXMsIGZhbHNlKTtcbiAgICBpZiAoaGl0cy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGJsb2NrID0gaGl0c1swXS5vYmplY3QudXNlckRhdGEudG93ZXJCbG9jayBhcyBUb3dlckJsb2NrUnVudGltZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAoIWJsb2NrIHx8IGJsb2NrLmxvY2tlZFNsb3QgfHwgYmxvY2suZmFsbGluZ0JvZHkpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2VsZWN0QmxvY2soYmxvY2spO1xuICAgIHRoaXMuZHJhZ2dpbmdCbG9jayA9IGJsb2NrO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheVNmeCgnd29vZF9waWNrJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyTW92ZShuZGM6IFRIUkVFLlZlY3RvcjIsIGNhbWVyYTogVEhSRUUuQ2FtZXJhKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nQmxvY2spIHJldHVybjtcbiAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKG5kYywgY2FtZXJhKTtcbiAgICBjb25zdCBoaXRQdCA9IG5ldyBUSFJFRS5WZWN0b3IzKCk7XG4gICAgaWYgKHRoaXMucmF5Y2FzdGVyLnJheS5pbnRlcnNlY3RQbGFuZSh0aGlzLmRyYWdQbGFuZSwgaGl0UHQpKSB7XG4gICAgICBjb25zdCB4ID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKGhpdFB0LngsIC00LjQsIDUuMik7XG4gICAgICBjb25zdCB5ID0gVEhSRUUuTWF0aFV0aWxzLmNsYW1wKGhpdFB0LnksIDAuNywgNS4yKTtcbiAgICAgIHRoaXMuZHJhZ2dpbmdCbG9jay5tZXNoLnBvc2l0aW9uLnNldCh4LCB5LCBQRURFU1RBTF9aKTtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXJIaWdobGlnaHQodGhpcy5kcmFnZ2luZ0Jsb2NrKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgb25Qb2ludGVyVXAoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nQmxvY2spIHJldHVybjtcbiAgICBjb25zdCBibG9jayA9IHRoaXMuZHJhZ2dpbmdCbG9jaztcbiAgICB0aGlzLmRyYWdnaW5nQmxvY2sgPSBudWxsO1xuICAgIHRoaXMuY2xlYXJIaWdobGlnaHRzKCk7XG5cbiAgICAvLyBBdXRvLUFsaWduIHBlcmsgdHVybnMgYmxvY2tzIGZsYXQtZmFjZS1kb3duIGF1dG9tYXRpY2FsbHkgb3ZlciB0aGUgcGVkZXN0YWxcbiAgICBjb25zdCBvdmVyUGVkZXN0YWwgPSBNYXRoLmFicyhibG9jay5tZXNoLnBvc2l0aW9uLnggLSBQRURFU1RBTF9YKSA8IDIuMjtcbiAgICBpZiAodGhpcy5hdXRvQWxpZ24gJiYgb3ZlclBlZGVzdGFsICYmICFibG9jay5mbGF0RmFjZURvd24pIHtcbiAgICAgIGJsb2NrLmZsYXRGYWNlRG93biA9IHRydWU7XG4gICAgICB0aGlzLmFwcGx5QmxvY2tPcmllbnRhdGlvbihibG9jayk7XG4gICAgfVxuXG4gICAgaWYgKCFvdmVyUGVkZXN0YWwpIHtcbiAgICAgIGJsb2NrLm1lc2gucG9zaXRpb24uY29weShibG9jay5ob21lUG9zKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBkcm9wcGVkIG9uIGN1cnZlZCAvIHRpcHBlZCBmYWNlIC0+IHJlYWwgUmFwaWVyIHBoeXNpY3Mgd29iYmxlICYgcm9sbCFcbiAgICBpZiAoIWJsb2NrLmZsYXRGYWNlRG93bikge1xuICAgICAgY29uc3Qgc3BlYyA9IFNPTElEXzNEX1NQRUNTW2Jsb2NrLnNvbGlkXTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRmVlZGJhY2soc3BlYy5jdXJ2ZWRXYXJuaW5nLCAnd2FybicpO1xuICAgICAgdGhpcy5zcGF3bkZhbGxpbmdQaHlzaWNzKGJsb2NrLCB0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBhZ2FpbnN0IGJ1aWxkYWJsZSBibHVlcHJpbnQgc2xvdHMgb24gdGhlIGN1cnJlbnQgbG93ZXN0IG9wZW4gbGF5ZXJcbiAgICBjb25zdCBidWlsZGFibGUgPSB0aGlzLmdldE5leHRCdWlsZGFibGVTbG90cygpO1xuICAgIGxldCBtYXRjaGVkU2xvdDogVG93ZXJTbG90UnVudGltZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGNvbnN0IHNuYXBSYWRpdXMgPSB0aGlzLmNhbGlwZXJHdWlkZSA/IDEuNTUgOiAxLjI1O1xuXG4gICAgZm9yIChjb25zdCBzbG90IG9mIGJ1aWxkYWJsZSkge1xuICAgICAgaWYgKHNsb3QuZGVmLnNvbGlkICE9PSBibG9jay5zb2xpZCkgY29udGludWU7XG4gICAgICBjb25zdCBkaXN0ID0gYmxvY2subWVzaC5wb3NpdGlvbi5kaXN0YW5jZVRvKHNsb3Qud29ybGRQb3MpO1xuICAgICAgaWYgKGRpc3QgPCBzbmFwUmFkaXVzICYmIGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICAgIG1hdGNoZWRTbG90ID0gc2xvdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAobWF0Y2hlZFNsb3QpIHtcbiAgICAgIHRoaXMubG9ja0Jsb2NrVG9TbG90KGJsb2NrLCBtYXRjaGVkU2xvdCwgdHJ1ZSk7XG4gICAgICB0aGlzLmNoZWNrU29sdmVkKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgcGxheWVyIHRyaWVkIHRvIHBsYWNlIGEgdG9wLW9ubHkgcGllY2UgKENvbmUgLyBSb29mKSB0b28gZWFybHkgb3Igd3Jvbmcgc2hhcGUgZm9yIHRoaXMgbGF5ZXJcbiAgICBjb25zdCBhbnlNYXRjaExhdGVyID0gdGhpcy5zbG90cy5zb21lKChzKSA9PiAhcy5vY2N1cGllZEJ5ICYmIHMuZGVmLnNvbGlkID09PSBibG9jay5zb2xpZCk7XG4gICAgaWYgKGFueU1hdGNoTGF0ZXIpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBTT0xJRF8zRF9TUEVDU1tibG9jay5zb2xpZF07XG4gICAgICBjb25zdCBtc2cgPSAhc3BlYy5jYW5TdXBwb3J0T25Ub3BcbiAgICAgICAgPyBgQSAke3NwZWMubGFiZWx9IGhhcyBhIHBvaW50eSB0b3AgXHUyMDE0IGJ1aWxkIHRoZSBsb3dlciBmbGF0IGJsb2NrcyBmaXJzdCFgXG4gICAgICAgIDogJ0J1aWxkIGZyb20gdGhlIGJvdHRvbSBmbGF0IGxheWVyIHVwIGZpcnN0ISc7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkZlZWRiYWNrKG1zZywgJ3dhcm4nKTtcbiAgICAgIHRoaXMuc3Bhd25GYWxsaW5nUGh5c2ljcyhibG9jaywgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICBibG9jay5tZXNoLnBvc2l0aW9uLmNvcHkoYmxvY2suaG9tZVBvcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZhbGxpbmdQaHlzaWNzKGJsb2NrOiBUb3dlckJsb2NrUnVudGltZSwgY3VydmVkUm9sbDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheVNmeCgnYmxvY2tfd29iYmxlJyk7XG4gICAgaWYgKCF0aGlzLndvcmxkKSB7XG4gICAgICBibG9jay5tZXNoLnBvc2l0aW9uLmNvcHkoYmxvY2suaG9tZVBvcyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlYyA9IFNPTElEXzNEX1NQRUNTW2Jsb2NrLnNvbGlkXTtcbiAgICBjb25zdCBwID0gYmxvY2subWVzaC5wb3NpdGlvbjtcbiAgICBjb25zdCBxID0gYmxvY2subWVzaC5xdWF0ZXJuaW9uO1xuICAgIGNvbnN0IHJiRGVzYyA9IFJBUElFUi5SaWdpZEJvZHlEZXNjLmR5bmFtaWMoKVxuICAgICAgLnNldFRyYW5zbGF0aW9uKHAueCwgTWF0aC5tYXgocC55LCBQRURFU1RBTF9UT1BfWSArIDAuOCksIHAueilcbiAgICAgIC5zZXRSb3RhdGlvbih7IHg6IHEueCwgeTogcS55LCB6OiBxLnosIHc6IHEudyB9KTtcbiAgICBjb25zdCByYiA9IHRoaXMud29ybGQuY3JlYXRlUmlnaWRCb2R5KHJiRGVzYyk7XG5cbiAgICBsZXQgY29sRGVzYzogUkFQSUVSLkNvbGxpZGVyRGVzYztcbiAgICBpZiAoYmxvY2suc29saWQgPT09ICdjeWxpbmRlcicpIHtcbiAgICAgIGNvbERlc2MgPSBSQVBJRVIuQ29sbGlkZXJEZXNjLmN5bGluZGVyKHNwZWMuaGVpZ2h0ICogMC41LCBzcGVjLndpZHRoICogMC41KTtcbiAgICB9IGVsc2UgaWYgKGJsb2NrLnNvbGlkID09PSAnY29uZScpIHtcbiAgICAgIGNvbERlc2MgPSBSQVBJRVIuQ29sbGlkZXJEZXNjLmNvbmUoc3BlYy5oZWlnaHQgKiAwLjUsIHNwZWMud2lkdGggKiAwLjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb2xEZXNjID0gUkFQSUVSLkNvbGxpZGVyRGVzYy5jdWJvaWQoc3BlYy53aWR0aCAqIDAuNSwgc3BlYy5oZWlnaHQgKiAwLjUsIHNwZWMuZGVwdGggKiAwLjUpO1xuICAgIH1cbiAgICBjb2xEZXNjLnNldFJlc3RpdHV0aW9uKDAuMzIpLnNldEZyaWN0aW9uKDAuMzUpO1xuICAgIHRoaXMud29ybGQuY3JlYXRlQ29sbGlkZXIoY29sRGVzYywgcmIpO1xuXG4gICAgLy8gR2l2ZSBhIHJlYWxpc3RpYyByb2xsL3RpcCBpbXB1bHNlIHNvIGtpZHMgY2xlYXJseSBzZWUgdGhlIGN1cnZlZC91bnN0YWJsZSBmYWNlIHJvbGwgb2ZmIVxuICAgIGNvbnN0IGRpciA9IE1hdGgucmFuZG9tKCkgPiAwLjUgPyAxIDogLTE7XG4gICAgcmIuYXBwbHlJbXB1bHNlKHsgeDogZGlyICogKGN1cnZlZFJvbGwgPyAyLjQgOiAxLjIpLCB5OiAwLjYsIHo6IDEuNCB9LCB0cnVlKTtcbiAgICByYi5hcHBseVRvcnF1ZUltcHVsc2UoeyB4OiAxLjUsIHk6IDAuNCwgejogZGlyICogKGN1cnZlZFJvbGwgPyAzLjIgOiAxLjYpIH0sIHRydWUpO1xuXG4gICAgYmxvY2suZmFsbGluZ0JvZHkgPSByYjtcbiAgICBibG9jay5mYWxsaW5nVGltZXIgPSAxLjQ1O1xuICB9XG5cbiAgcHJpdmF0ZSBsb2NrQmxvY2tUb1Nsb3QoYmxvY2s6IFRvd2VyQmxvY2tSdW50aW1lLCBzbG90OiBUb3dlclNsb3RSdW50aW1lLCBwbGF5U2Z4OiBib29sZWFuKTogdm9pZCB7XG4gICAgc2xvdC5vY2N1cGllZEJ5ID0gYmxvY2s7XG4gICAgc2xvdC5ibHVlcHJpbnRXaXJlLnZpc2libGUgPSBmYWxzZTtcbiAgICBzbG90LmJsdWVwcmludEZpbGwudmlzaWJsZSA9IGZhbHNlO1xuICAgIGJsb2NrLmxvY2tlZFNsb3QgPSBzbG90O1xuICAgIGJsb2NrLmZsYXRGYWNlRG93biA9IHRydWU7XG4gICAgdGhpcy5hcHBseUJsb2NrT3JpZW50YXRpb24oYmxvY2spO1xuICAgIGJsb2NrLm1lc2gucG9zaXRpb24uY29weShzbG90LndvcmxkUG9zKTtcblxuICAgIC8vIEFkZCBzdGF0aWMgY29sbGlkZXIgdG8gUmFwaWVyIHdvcmxkIHNvIHN1YnNlcXVlbnQgZmFsbGluZyBibG9ja3MgYm91bmNlIG9mZiBzdGFja2VkIHRvd2VyIVxuICAgIGlmICh0aGlzLndvcmxkKSB7XG4gICAgICBjb25zdCBzcGVjID0gU09MSURfM0RfU1BFQ1NbYmxvY2suc29saWRdO1xuICAgICAgY29uc3QgY29sID0gUkFQSUVSLkNvbGxpZGVyRGVzYy5jdWJvaWQoc3BlYy53aWR0aCAqIDAuNDgsIHNwZWMuaGVpZ2h0ICogMC41LCBzcGVjLmRlcHRoICogMC40OClcbiAgICAgICAgLnNldFRyYW5zbGF0aW9uKHNsb3Qud29ybGRQb3MueCwgc2xvdC53b3JsZFBvcy55LCBzbG90LndvcmxkUG9zLnopO1xuICAgICAgdGhpcy53b3JsZC5jcmVhdGVDb2xsaWRlcihjb2wpO1xuICAgIH1cblxuICAgIGlmIChwbGF5U2Z4KSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblBsYXlTZngoJ2Jsb2NrX3BsYWNlJyk7XG4gICAgICBjb25zdCBzcGVjID0gU09MSURfM0RfU1BFQ1NbYmxvY2suc29saWRdO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25GZWVkYmFjayhgRmxhdCBmYWNlcyBtYXRjaCEgJHtzcGVjLmxhYmVsfSBzdGFuZHMgc3RlYWR5LmAsICdnb29kJyk7XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3Mub25CbG9ja1BsYWNlZCh0aGlzLmdldFBsYWNlZENvdW50KCksIHRoaXMuZ2V0VG90YWxDb3VudCgpLCBzbG90LndvcmxkUG9zLmNsb25lKCkpO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmJsb2Nrcy5maW5kKChiKSA9PiAhYi5sb2NrZWRTbG90ICYmICFiLmZhbGxpbmdCb2R5KSA/PyBudWxsO1xuICAgIHRoaXMuc2VsZWN0QmxvY2sobmV4dCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFySGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgaWYgKHMub2NjdXBpZWRCeSkge1xuICAgICAgICBzLmJsdWVwcmludEZpbGwudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcy5ibHVlcHJpbnRGaWxsLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBjb25zdCBtID0gcy5ibHVlcHJpbnRGaWxsLm1hdGVyaWFsIGFzIFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsO1xuICAgICAgICBtLm9wYWNpdHkgPSAwLjIyO1xuICAgICAgICBtLmVtaXNzaXZlSW50ZW5zaXR5ID0gMC40NTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5ob3ZlclNsb3QgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlckhpZ2hsaWdodChibG9jazogVG93ZXJCbG9ja1J1bnRpbWUpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFySGlnaGxpZ2h0cygpO1xuICAgIGlmICghYmxvY2suZmxhdEZhY2VEb3duKSByZXR1cm47XG4gICAgY29uc3QgYnVpbGRhYmxlID0gdGhpcy5nZXROZXh0QnVpbGRhYmxlU2xvdHMoKTtcbiAgICBjb25zdCBzbmFwUmFkaXVzID0gdGhpcy5jYWxpcGVyR3VpZGUgPyAxLjU1IDogMS4yNTtcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgYnVpbGRhYmxlKSB7XG4gICAgICBpZiAoc2xvdC5kZWYuc29saWQgIT09IGJsb2NrLnNvbGlkKSBjb250aW51ZTtcbiAgICAgIGlmIChibG9jay5tZXNoLnBvc2l0aW9uLmRpc3RhbmNlVG8oc2xvdC53b3JsZFBvcykgPCBzbmFwUmFkaXVzKSB7XG4gICAgICAgIGNvbnN0IG0gPSBzbG90LmJsdWVwcmludEZpbGwubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7XG4gICAgICAgIG0ub3BhY2l0eSA9IDAuNTU7XG4gICAgICAgIG0uZW1pc3NpdmVJbnRlbnNpdHkgPSAxLjA7XG4gICAgICAgIHRoaXMuaG92ZXJTbG90ID0gc2xvdDtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1NvbHZlZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5nZXRQbGFjZWRDb3VudCgpID09PSB0aGlzLmdldFRvdGFsQ291bnQoKSAmJiB0aGlzLmdldFRvdGFsQ291bnQoKSA+IDApIHtcbiAgICAgIHRoaXMuc29sdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2VsZWJyYXRlQWdlID0gMDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUHV6emxlU29sdmVkKG5ldyBUSFJFRS5WZWN0b3IzKFBFREVTVEFMX1gsIDIuMiwgUEVERVNUQUxfWikpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEZpeGVkIDYwIEh6IFJhcGllciBwaHlzaWNzIHN0ZXBcbiAgICBpZiAodGhpcy53b3JsZCkge1xuICAgICAgdGhpcy5zaW1BY2N1bSA9IE1hdGgubWluKHRoaXMuc2ltQWNjdW0gKyBkdCwgMC4xKTtcbiAgICAgIGNvbnN0IGZpeGVkRHQgPSAxIC8gNjA7XG4gICAgICB3aGlsZSAodGhpcy5zaW1BY2N1bSA+PSBmaXhlZER0KSB7XG4gICAgICAgIHRoaXMud29ybGQuc3RlcCgpO1xuICAgICAgICB0aGlzLnNpbUFjY3VtIC09IGZpeGVkRHQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBibG9jayBvZiB0aGlzLmJsb2Nrcykge1xuICAgICAgaWYgKCFibG9jay5mYWxsaW5nQm9keSkgY29udGludWU7XG4gICAgICBjb25zdCB0ID0gYmxvY2suZmFsbGluZ0JvZHkudHJhbnNsYXRpb24oKTtcbiAgICAgIGNvbnN0IHEgPSBibG9jay5mYWxsaW5nQm9keS5yb3RhdGlvbigpO1xuICAgICAgYmxvY2subWVzaC5wb3NpdGlvbi5zZXQodC54LCB0LnksIHQueik7XG4gICAgICBibG9jay5tZXNoLnF1YXRlcm5pb24uc2V0KHEueCwgcS55LCBxLnosIHEudyk7XG4gICAgICBibG9jay5mYWxsaW5nVGltZXIgLT0gZHQ7XG4gICAgICBpZiAoYmxvY2suZmFsbGluZ1RpbWVyIDw9IDApIHtcbiAgICAgICAgaWYgKHRoaXMud29ybGQpIHtcbiAgICAgICAgICB0aGlzLndvcmxkLnJlbW92ZVJpZ2lkQm9keShibG9jay5mYWxsaW5nQm9keSk7XG4gICAgICAgIH1cbiAgICAgICAgYmxvY2suZmFsbGluZ0JvZHkgPSBudWxsO1xuICAgICAgICBibG9jay5tZXNoLnBvc2l0aW9uLmNvcHkoYmxvY2suaG9tZVBvcyk7XG4gICAgICAgIHRoaXMuYXBwbHlCbG9ja09yaWVudGF0aW9uKGJsb2NrKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zb2x2ZWQpIHtcbiAgICAgIHRoaXMuY2VsZWJyYXRlQWdlICs9IGR0O1xuICAgICAgLy8gR2VudGxlIGNlbGVicmF0b3J5IGNsb2Nrd29yayBzaGltbWVyIG9uIHRoZSBjb21wbGV0ZWQgdG93ZXJcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ibG9ja3MubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuYmxvY2tzW2ldO1xuICAgICAgICBpZiAoIWIubG9ja2VkU2xvdCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGJvdW5jZSA9IE1hdGguc2luKHRoaXMuY2VsZWJyYXRlQWdlICogNC44ICsgaSAqIDAuNDUpICogMC4wNDtcbiAgICAgICAgYi5tZXNoLnBvc2l0aW9uLnkgPSBiLmxvY2tlZFNsb3Qud29ybGRQb3MueSArIE1hdGgubWF4KDAsIGJvdW5jZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTU9TQUlDX1BVWlpMRVMsIFRPV0VSX1BVWlpMRVMsIFdPUktCRU5DSF9UT09MUyB9IGZyb20gJy4vcHV6emxlcyc7XG5pbXBvcnQgdHlwZSB7IFB1enpsZURlZiwgU2F2ZURhdGEsIFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0UHV6emxlOiAocHV6emxlSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25OZXh0UHV6emxlOiAoKSA9PiB2b2lkO1xuICBvblJlcGxheVB1enpsZTogKCkgPT4gdm9pZDtcbiAgb25Sb3RhdGU6ICgpID0+IHZvaWQ7XG4gIG9uRmxpcDogKCkgPT4gdm9pZDtcbiAgb25IaW50OiAoKSA9PiB2b2lkO1xuICBvblJlc2V0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uQnV5T3JUb2dnbGVUb29sOiAodG9vbElkOiBUb29sSWQpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcFVJIHtcbiAgcHJpdmF0ZSByZWFkb25seSBjYjogVUlDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IGdvYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb2FsLXRpdGxlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdvYWxTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnb2FsLXN1YnRpdGxlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdlYXJDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnZWFyLWNvdW50JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IHNlbGVjdGVkTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsZWN0ZWQtbGFiZWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUm90YXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yb3RhdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5GbGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mbGlwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcHJvZ3Jlc3NUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb2dyZXNzLXRleHQnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB0b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRvYXN0JykhO1xuICBwcml2YXRlIHRvYXN0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBjZWxlYnJhdGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbGVicmF0ZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGNlbGVicmF0ZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbGVicmF0ZS10aXRsZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjZWxlYnJhdGVTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2VsZWJyYXRlLXN1YicpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IG1vZGFsUHV6emxlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1wdXp6bGVzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IG1vc2FpY0dyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9zYWljLXB1enpsZS1ncmlkJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHRvd2VyR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3dlci1wdXp6bGUtZ3JpZCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IG1vZGFsVG9vbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdG9vbHMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdG9vbHNMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2xzLWxpc3QnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdG9vbHNHZWFyQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbHMtZ2Vhci1jb3VudCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IGlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRHYW1lKCkpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkgJiYgIXRoaXMuYnRuU3RhcnQuZGlzYWJsZWQpIHtcbiAgICAgICAgdGhpcy5jYi5vblN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wdXp6bGVzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuUHV6emxlc01vZGFsKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtcHV6emxlcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbHMoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10b29scycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3BlblRvb2xzTW9kYWwoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS10b29scycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xvc2VNb2RhbHMoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vcGVuLXRvb2xzLWFmdGVyJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuVG9vbHNNb2RhbCgpKTtcblxuICAgIHRoaXMubW9kYWxQdXp6bGVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbFB1enpsZXMpIHRoaXMuY2xvc2VNb2RhbHMoKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsVG9vbHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLm1vZGFsVG9vbHMpIHRoaXMuY2xvc2VNb2RhbHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUm90YXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJvdGF0ZSgpKTtcbiAgICB0aGlzLmJ0bkZsaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uRmxpcCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uSGludCgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlc2V0KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXB1enpsZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25OZXh0UHV6emxlKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LXB1enpsZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXBsYXlQdXp6bGUoKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0QXR0cmlidXRlKCdkYXRhLWdhdGUnLCAncmVhZHknKTtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTdGFydCBCdWlsZGluZyc7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2VsZWJyYXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBpc01vZGFsT3BlbigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgIXRoaXMubW9kYWxQdXp6bGVzLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgfHxcbiAgICAgICF0aGlzLm1vZGFsVG9vbHMuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VNb2RhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFB1enpsZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFRvb2xzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIG9wZW5QdXp6bGVzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRvb2xzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxQdXp6bGVzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIG9wZW5Ub29sc01vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxQdXp6bGVzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxUb29scy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jUHV6emxlSGVhZGVyKHB1enpsZTogUHV6emxlRGVmLCBwbGFjZWQ6IG51bWJlciwgdG90YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ29hbFRpdGxlLnRleHRDb250ZW50ID0gYCR7cHV6emxlLm5hbWV9ICgke3B1enpsZS5tb2RlID09PSAnbW9zYWljJyA/ICcyRCBNb3NhaWMnIDogJzNEIFRvd2VyJ30pYDtcbiAgICB0aGlzLmdvYWxTdWJ0aXRsZS50ZXh0Q29udGVudCA9IHB1enpsZS5zdWJ0aXRsZTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dC50ZXh0Q29udGVudCA9IGAke3BsYWNlZH0gLyAke3RvdGFsfSBQbGFjZWRgO1xuXG4gICAgaWYgKHB1enpsZS5tb2RlID09PSAnbW9zYWljJykge1xuICAgICAgdGhpcy5idG5Sb3RhdGUudGV4dENvbnRlbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICdcdTIxQkIgUm90YXRlJyA6ICdcdTIxQkIgUm90YXRlIChSKSc7XG4gICAgICB0aGlzLmJ0bkZsaXAuc3R5bGUuZGlzcGxheSA9ICdpbmxpbmUtZmxleCc7XG4gICAgICB0aGlzLmJ0bkZsaXAudGV4dENvbnRlbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICdcdTIxQzQgRmxpcCcgOiAnXHUyMUM0IEZsaXAgKEYpJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5Sb3RhdGUudGV4dENvbnRlbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICdcdTI3RjMgVHVybiBGYWNlJyA6ICdcdTI3RjMgVHVybiBGYWNlIChSKSc7XG4gICAgICB0aGlzLmJ0bkZsaXAuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUHJvZ3Jlc3MocGxhY2VkOiBudW1iZXIsIHRvdGFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnByb2dyZXNzVGV4dC50ZXh0Q29udGVudCA9IGAke3BsYWNlZH0gLyAke3RvdGFsfSBQbGFjZWRgO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVNlbGVjdGVkKGxhYmVsOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkTGFiZWwudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVHZWFyc0FuZE11dGUoc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmdlYXJDb3VudC50ZXh0Q29udGVudCA9IFN0cmluZyhzYXZlLmdlYXJzKTtcbiAgICB0aGlzLnRvb2xzR2VhckNvdW50LnRleHRDb250ZW50ID0gU3RyaW5nKHNhdmUuZ2VhcnMpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHNhdmUubXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHVibGljIHJlbmRlck1vZGFscyhzYXZlOiBTYXZlRGF0YSwgYWN0aXZlUHV6emxlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudXBkYXRlR2VhcnNBbmRNdXRlKHNhdmUpO1xuXG4gICAgY29uc3QgYnVpbGRDYXJkcyA9IChjb250YWluZXI6IEhUTUxFbGVtZW50LCBsaXN0OiBQdXp6bGVEZWZbXSkgPT4ge1xuICAgICAgY29udGFpbmVyLmlubmVySFRNTCA9ICcnO1xuICAgICAgZm9yIChjb25zdCBwIG9mIGxpc3QpIHtcbiAgICAgICAgY29uc3QgZG9uZSA9IHNhdmUuY29tcGxldGVkSWRzLmluY2x1ZGVzKHAuaWQpO1xuICAgICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9IGBwdXp6bGUtY2FyZCR7cC5pZCA9PT0gYWN0aXZlUHV6emxlSWQgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHV6emxlLWNhcmQtbmFtZVwiPiR7cC5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwdXp6bGUtY2FyZC1tZXRhXCI+JHtwLnNsb3RzLmxlbmd0aH0gcGllY2VzIFx1MjAyMiBcdTI2OTkrJHtwLnJld2FyZEdlYXJzfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwdXp6bGUtY2FyZC1zdGF0dXNcIj4ke2RvbmUgPyAnXHUyNjA1IFJlc3RvcmVkJyA6ICdSZWFkeSB0byBCdWlsZCd9PC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jbG9zZU1vZGFscygpO1xuICAgICAgICAgIHRoaXMuY2Iub25TZWxlY3RQdXp6bGUocC5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICBjb250YWluZXIuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGJ1aWxkQ2FyZHModGhpcy5tb3NhaWNHcmlkLCBNT1NBSUNfUFVaWkxFUyk7XG4gICAgYnVpbGRDYXJkcyh0aGlzLnRvd2VyR3JpZCwgVE9XRVJfUFVaWkxFUyk7XG5cbiAgICAvLyBXb3JrYmVuY2ggVG9vbHMgRHJhd2VyXG4gICAgdGhpcy50b29sc0xpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCB0b29sIG9mIFdPUktCRU5DSF9UT09MUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBzYXZlLnVubG9ja2VkVG9vbHMuaW5jbHVkZXModG9vbC5pZCk7XG4gICAgICBjb25zdCBhY3RpdmUgPSBzYXZlLmFjdGl2ZVRvb2xzW3Rvb2wuaWRdO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gc2F2ZS5nZWFycyA+PSB0b29sLmNvc3Q7XG5cbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICd0b29sLXJvdyc7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidG9vbC1pbmZvXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvb2wtbmFtZVwiPiR7dG9vbC5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0b29sLWRlc2NcIj4ke3Rvb2wuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gYGJyYXNzLWJ0biAke2FjdGl2ZSA/ICdwcmltYXJ5LWdyZWVuJyA6ICd3b29kLXN0eWxlJ31gO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBhY3RpdmUgPyAnQWN0aXZlIFx1MjcxMycgOiAnRW5hYmxlJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnJhc3MtYnRuJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gYFVubG9jayBcdTI2OTkke3Rvb2wuY29zdH1gO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgfVxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkJ1eU9yVG9nZ2xlVG9vbCh0b29sLmlkKSk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudG9vbHNMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGhpZGVUb2FzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgICAgdGhpcy50b2FzdFRpbWVvdXQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtc2c6IHN0cmluZywgdG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2luZm8nID0gJ2luZm8nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEVsLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc05hbWUgPSBgc2hvdyAke3RvbmV9YDtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwgMjQwMCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0NlbGVicmF0aW9uKHB1enpsZTogUHV6emxlRGVmLCBlYXJuZWRHZWFyczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jZWxlYnJhdGVUaXRsZS50ZXh0Q29udGVudCA9IGAke3B1enpsZS5uYW1lfSBSZXN0b3JlZCFgO1xuICAgIHRoaXMuY2VsZWJyYXRlU3ViLnRleHRDb250ZW50ID0gYCR7cHV6emxlLm1hdGhUaXB9ICBcdTIwMjIgIEVhcm5lZCArJHtlYXJuZWRHZWFyc30gQnJhc3MgR2VhcnMhYDtcbiAgICB0aGlzLmNlbGVicmF0ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZUNlbGVicmF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuY2VsZWJyYXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgR0xURkxvYWRlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9sb2FkZXJzL0dMVEZMb2FkZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBQdXp6bGVNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2hhcmVkVGV4dHVyZXMge1xuICBiZWVjaDogVEhSRUUuVGV4dHVyZTtcbiAgd2FsbnV0OiBUSFJFRS5UZXh0dXJlO1xuICBicmFzczogVEhSRUUuVGV4dHVyZTtcbn1cblxuaW50ZXJmYWNlIFNwYXJrbGVQYXJ0aWNsZSB7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIHZlbDogVEhSRUUuVmVjdG9yMztcbiAgcm90U3BlZWQ6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcFNjZW5lIHtcbiAgcHVibGljIHJlYWRvbmx5IHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwdWJsaWMgcmVhZG9ubHkgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwdWJsaWMgcmVhZG9ubHkgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHVibGljIHJlYWRvbmx5IHRleHR1cmVzOiBTaGFyZWRUZXh0dXJlcztcblxuICBwcml2YXRlIHJlYWRvbmx5IGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlyTGlnaHQ6IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQ7XG5cbiAgLy8gQXJ0aWN1bGF0ZWQgR0xCIGFjdG9yc1xuICBwdWJsaWMgYXJ0aXNhblJvb3Q6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYXJ0aXNhbkhlYWQ6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYXJ0aXNhbkxlZnRBcm06IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYXJ0aXNhblJpZ2h0QXJtOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFydGlzYW5XaW5kS2V5OiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGFydGlzYW5DaGVzdEdlYXI6IFRIUkVFLk9iamVjdDNEIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYXJ0aXNhbkJhc2VZID0gMDtcblxuICBwcml2YXRlIG1vdXNlUm9vdDogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtb3VzZUtleTogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtb3VzZVdoZWVsczogVEhSRUUuT2JqZWN0M0RbXSA9IFtdO1xuICBwcml2YXRlIG1vdXNlVGltZXIgPSAyLjA7XG4gIHByaXZhdGUgbW91c2VBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtb3VzZVByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBtb3VzZURpciA9IDE7XG5cbiAgcHJpdmF0ZSBwcm9wc0dlYXJzOiBBcnJheTx7IG9iajogVEhSRUUuT2JqZWN0M0Q7IHNwZWVkOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSB3aW5kaW5nU3ByaW5nOiBUSFJFRS5NZXNoIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ2FtZXJhIGZyYW1pbmcgdGFyZ2V0cyAoc21vb3RoIGxlcnAgYmV0d2VlbiAyRCBtb3NhaWMgJiAzRCB0b3dlciB2aWV3cylcbiAgcHJpdmF0ZSBjYW1Qb3NDdXJyZW50ID0gbmV3IFRIUkVFLlZlY3RvcjMoMC40LCA5LjYsIDguNik7XG4gIHByaXZhdGUgY2FtUG9zVGFyZ2V0ID0gbmV3IFRIUkVFLlZlY3RvcjMoMC40LCA5LjYsIDguNik7XG4gIHByaXZhdGUgY2FtTG9va0N1cnJlbnQgPSBuZXcgVEhSRUUuVmVjdG9yMygwLjMsIDAuMiwgMC4yKTtcbiAgcHJpdmF0ZSBjYW1Mb29rVGFyZ2V0ID0gbmV3IFRIUkVFLlZlY3RvcjMoMC4zLCAwLjIsIDAuMik7XG4gIHByaXZhdGUgY3VycmVudE1vZGU6IFB1enpsZU1vZGUgPSAnbW9zYWljJztcblxuICAvLyBDZWxlYnJhdGlvbiAmIEFydGlzYW4gbW9vZFxuICBwcml2YXRlIGNlbGVicmF0ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBub2RUaW1lciA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgLy8gUG9vbGVkIGNlbGVicmF0aW9uIHNwYXJrbGVzXG4gIHByaXZhdGUgc3BhcmtsZXM6IFNwYXJrbGVQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtsZUdlbzogVEhSRUUuT2N0YWhlZHJvbkdlb21ldHJ5O1xuICBwcml2YXRlIHNwYXJrbGVNYXRzOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbFtdO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcblxuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVEhSRUUuV2ViR0xSZW5kZXJlcih7XG4gICAgICBjYW52YXMsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgICB9KTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFBpeGVsUmF0aW8oTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMikpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4wODtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC50eXBlID0gVEhSRUUuUENGU2hhZG93TWFwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBUSFJFRS5TY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IG5ldyBUSFJFRS5Db2xvcigweDNhMjUxNyk7XG4gICAgdGhpcy5zY2VuZS5mb2cgPSBuZXcgVEhSRUUuRm9nKDB4M2EyNTE3LCAyMiwgNDIpO1xuXG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoMzAsIDE2IC8gOSwgMC4yLCA2MCk7XG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weSh0aGlzLmNhbVBvc0N1cnJlbnQpO1xuICAgIHRoaXMuY2FtZXJhLmxvb2tBdCh0aGlzLmNhbUxvb2tDdXJyZW50KTtcblxuICAgIC8vIFdhcm0gc3VubGl0IHdvcmtzaG9wIGxpZ2h0aW5nXG4gICAgY29uc3QgaGVtaSA9IG5ldyBUSFJFRS5IZW1pc3BoZXJlTGlnaHQoMHhmZmY1ZTAsIDB4NmI0NTI4LCAxLjU1KTtcbiAgICB0aGlzLnNjZW5lLmFkZChoZW1pKTtcblxuICAgIHRoaXMuZGlyTGlnaHQgPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgweGZmZjJkNiwgMi40KTtcbiAgICB0aGlzLmRpckxpZ2h0LnBvc2l0aW9uLnNldCg3LjUsIDEzLjUsIDYuNSk7XG4gICAgdGhpcy5kaXJMaWdodC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5tYXBTaXplLnNldCgxMDI0LCAxMDI0KTtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEubmVhciA9IDI7XG4gICAgdGhpcy5kaXJMaWdodC5zaGFkb3cuY2FtZXJhLmZhciA9IDMwO1xuICAgIGNvbnN0IGQgPSA4LjU7XG4gICAgdGhpcy5kaXJMaWdodC5zaGFkb3cuY2FtZXJhLmxlZnQgPSAtZDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5jYW1lcmEucmlnaHQgPSBkO1xuICAgIHRoaXMuZGlyTGlnaHQuc2hhZG93LmNhbWVyYS50b3AgPSBkO1xuICAgIHRoaXMuZGlyTGlnaHQuc2hhZG93LmNhbWVyYS5ib3R0b20gPSAtZDtcbiAgICB0aGlzLmRpckxpZ2h0LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRpckxpZ2h0KTtcblxuICAgIC8vIFNvZnQgd2FybSBicmFzcyByaW0gZmlsbCAoY29uc3RhbnQgbGlnaHQgY291bnQhKVxuICAgIGNvbnN0IHJpbUxpZ2h0ID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoMHhmZmQyOGEsIDAuNjUpO1xuICAgIHJpbUxpZ2h0LnBvc2l0aW9uLnNldCgtOCwgNiwgLTYpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHJpbUxpZ2h0KTtcblxuICAgIC8vIExvYWQgc2hhcmVkIFBCUiB0ZXh0dXJlc1xuICAgIGNvbnN0IHRleExvYWRlciA9IG5ldyBUSFJFRS5UZXh0dXJlTG9hZGVyKCk7XG4gICAgY29uc3QgbG9hZFRpbGVUZXggPSAodXJsOiBzdHJpbmcsIHJ4OiBudW1iZXIsIHJ5OiBudW1iZXIpOiBUSFJFRS5UZXh0dXJlID0+IHtcbiAgICAgIGNvbnN0IHQgPSB0ZXhMb2FkZXIubG9hZCh1cmwpO1xuICAgICAgdC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgICB0LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgICB0LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgICB0LnJlcGVhdC5zZXQocngsIHJ5KTtcbiAgICAgIHQuYW5pc290cm9weSA9IDQ7XG4gICAgICByZXR1cm4gdDtcbiAgICB9O1xuICAgIHRoaXMudGV4dHVyZXMgPSB7XG4gICAgICBiZWVjaDogbG9hZFRpbGVUZXgoJ2Fzc2V0cy90ZXh0dXJlcy9iZWVjaHdvb2RfYWxiZWRvLmpwZycsIDIuNSwgMi4wKSxcbiAgICAgIHdhbG51dDogbG9hZFRpbGVUZXgoJ2Fzc2V0cy90ZXh0dXJlcy93YWxudXRfYWxiZWRvLmpwZycsIDIuMCwgMi4wKSxcbiAgICAgIGJyYXNzOiBsb2FkVGlsZVRleCgnYXNzZXRzL3RleHR1cmVzL2JyYXNzX2FsYmVkby5qcGcnLCAxLjUsIDEuNSksXG4gICAgfTtcblxuICAgIHRoaXMuYnVpbGRXb3JrYmVuY2goKTtcblxuICAgIC8vIFByZS1hbGxvY2F0ZSBzcGFya2xlIHBhcnRpY2xlIHBvb2wgKGNvbnN0YW50IG1lc2hlcyBmb3IgemVybyBydW50aW1lIGFsbG9jYXRpb24pXG4gICAgdGhpcy5zcGFya2xlR2VvID0gbmV3IFRIUkVFLk9jdGFoZWRyb25HZW9tZXRyeSgwLjExLCAwKTtcbiAgICB0aGlzLnNwYXJrbGVNYXRzID0gW1xuICAgICAgbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6IDB4ZmZlMDY2LCBlbWlzc2l2ZTogMHhkOTliMWUsIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjcsIHJvdWdobmVzczogMC4yNSwgbWV0YWxuZXNzOiAwLjggfSksXG4gICAgICBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyBjb2xvcjogMHhmZjZiNmIsIGVtaXNzaXZlOiAweGI4MjkyYiwgZW1pc3NpdmVJbnRlbnNpdHk6IDAuNSwgcm91Z2huZXNzOiAwLjM1LCBtZXRhbG5lc3M6IDAuMiB9KSxcbiAgICAgIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7IGNvbG9yOiAweDRkYWJmNywgZW1pc3NpdmU6IDB4MWM1ZWE4LCBlbWlzc2l2ZUludGVuc2l0eTogMC41LCByb3VnaG5lc3M6IDAuMzUsIG1ldGFsbmVzczogMC4yIH0pLFxuICAgICAgbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgY29sb3I6IDB4NTFjZjY2LCBlbWlzc2l2ZTogMHgyMjdhM2UsIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjUsIHJvdWdobmVzczogMC4zNSwgbWV0YWxuZXNzOiAwLjIgfSksXG4gICAgXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSBuZXcgVEhSRUUuTWVzaCh0aGlzLnNwYXJrbGVHZW8sIHRoaXMuc3BhcmtsZU1hdHNbaSAlIHRoaXMuc3BhcmtsZU1hdHMubGVuZ3RoXSk7XG4gICAgICBtLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKG0pO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgbWVzaDogbSxcbiAgICAgICAgdmVsOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgICAgICByb3RTcGVlZDogNCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkV29ya2JlbmNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgZ3JvdXAubmFtZSA9ICdXb3JrYmVuY2gnO1xuXG4gICAgLy8gTWFpbiBwb2xpc2hlZCBiZWVjaHdvb2QgdGFibGV0b3AgKHRvcCBzdXJmYWNlIGV4YWN0bHkgYXQgeSA9IDApXG4gICAgY29uc3QgdG9wTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogdGhpcy50ZXh0dXJlcy5iZWVjaCxcbiAgICAgIHJvdWdobmVzczogMC40NCxcbiAgICAgIG1ldGFsbmVzczogMC4wMixcbiAgICB9KTtcbiAgICBjb25zdCB0YWJsZVRvcCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgxMy42LCAwLjcsIDkuMiksIHRvcE1hdCk7XG4gICAgdGFibGVUb3AucG9zaXRpb24uc2V0KDAuMywgLTAuMzUsIDAuMik7XG4gICAgdGFibGVUb3AucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGFibGVUb3AuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgZ3JvdXAuYWRkKHRhYmxlVG9wKTtcblxuICAgIC8vIFJpY2ggd2FsbnV0IHBlcmltZXRlciB0cmltIHJhaWxzXG4gICAgY29uc3Qgd2FsbnV0TWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogdGhpcy50ZXh0dXJlcy53YWxudXQsXG4gICAgICByb3VnaG5lc3M6IDAuMzgsXG4gICAgICBtZXRhbG5lc3M6IDAuMDQsXG4gICAgfSk7XG4gICAgY29uc3QgYmFja1JhaWwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMTQuMiwgMC45NSwgMC40NSksIHdhbG51dE1hdCk7XG4gICAgYmFja1JhaWwucG9zaXRpb24uc2V0KDAuMywgLTAuMTgsIC00LjU1KTtcbiAgICBiYWNrUmFpbC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICBiYWNrUmFpbC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBncm91cC5hZGQoYmFja1JhaWwpO1xuXG4gICAgY29uc3QgZnJvbnRSYWlsID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDE0LjIsIDAuODIsIDAuMzUpLCB3YWxudXRNYXQpO1xuICAgIGZyb250UmFpbC5wb3NpdGlvbi5zZXQoMC4zLCAtMC4zNCwgNC45Mik7XG4gICAgZnJvbnRSYWlsLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIGdyb3VwLmFkZChmcm9udFJhaWwpO1xuXG4gICAgY29uc3QgbGVmdFJhaWwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC4zOCwgMC44NiwgOS42KSwgd2FsbnV0TWF0KTtcbiAgICBsZWZ0UmFpbC5wb3NpdGlvbi5zZXQoLTYuNjIsIC0wLjMyLCAwLjIpO1xuICAgIGxlZnRSYWlsLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIGdyb3VwLmFkZChsZWZ0UmFpbCk7XG5cbiAgICBjb25zdCByaWdodFJhaWwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMC4zOCwgMC44NiwgOS42KSwgd2FsbnV0TWF0KTtcbiAgICByaWdodFJhaWwucG9zaXRpb24uc2V0KDcuMjIsIC0wLjMyLCAwLjIpO1xuICAgIHJpZ2h0UmFpbC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICBncm91cC5hZGQocmlnaHRSYWlsKTtcblxuICAgIC8vIEJhY2sgd29vZGVuIHdvcmtzaG9wIHdhbGwgJiBzaGVsZiBiYWNrZHJvcCAoZ2l2ZXMgY296eSBlbmNsb3NlZCB3b3Jrc2hvcCBmZWVsKVxuICAgIGNvbnN0IHdhbGxNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiB0aGlzLnRleHR1cmVzLndhbG51dCxcbiAgICAgIGNvbG9yOiAweDhmNjI0MSxcbiAgICAgIHJvdWdobmVzczogMC43MixcbiAgICB9KTtcbiAgICBjb25zdCBiYWNrV2FsbCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgyNCwgMTIsIDAuNCksIHdhbGxNYXQpO1xuICAgIGJhY2tXYWxsLnBvc2l0aW9uLnNldCgwLjMsIDQuMiwgLTUuMik7XG4gICAgYmFja1dhbGwucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgZ3JvdXAuYWRkKGJhY2tXYWxsKTtcblxuICAgIC8vIElubGFpZCBicmFzcyBydWxlciBzdHJpcCBhbG9uZyB0aGUgZnJvbnQgZWRnZSBvZiB0aGUgd29ya2JlbmNoXG4gICAgY29uc3QgYnJhc3NNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiB0aGlzLnRleHR1cmVzLmJyYXNzLFxuICAgICAgcm91Z2huZXNzOiAwLjI4LFxuICAgICAgbWV0YWxuZXNzOiAwLjg1LFxuICAgIH0pO1xuICAgIGNvbnN0IHJ1bGVyID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDExLjYsIDAuMDIsIDAuMjQpLCBicmFzc01hdCk7XG4gICAgcnVsZXIucG9zaXRpb24uc2V0KDAuMiwgMC4wMSwgNC4yNSk7XG4gICAgcnVsZXIucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgZ3JvdXAuYWRkKHJ1bGVyKTtcblxuICAgIC8vIEJyYXNzIGNvcm5lciBwbGF0ZXNcbiAgICBmb3IgKGNvbnN0IFtjeCwgY3pdIG9mIFtbLTYuMSwgLTQuMV0sIFs2LjcsIC00LjFdLCBbLTYuMSwgNC40XSwgWzYuNywgNC40XV0pIHtcbiAgICAgIGNvbnN0IGNhcCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgwLjQ1LCAwLjA0LCAwLjQ1KSwgYnJhc3NNYXQpO1xuICAgICAgY2FwLnBvc2l0aW9uLnNldChjeCwgMC4wMiwgY3opO1xuICAgICAgZ3JvdXAuYWRkKGNhcCk7XG4gICAgfVxuXG4gICAgLy8gUGxheWZ1bCBjb2lsZWQgYnJhc3Mgd2luZGluZyBzcHJpbmcgb24gdGhlIGJhY2stcmlnaHQgY29ybmVyXG4gICAgY29uc3Qgc3ByaW5nUG9pbnRzOiBUSFJFRS5WZWN0b3IzW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSA0ODsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIDQ4O1xuICAgICAgY29uc3QgYW5nID0gdCAqIE1hdGguUEkgKiA4O1xuICAgICAgY29uc3QgciA9IDAuMjI7XG4gICAgICBzcHJpbmdQb2ludHMucHVzaChuZXcgVEhSRUUuVmVjdG9yMyhNYXRoLmNvcyhhbmcpICogciwgdCAqIDAuNzIsIE1hdGguc2luKGFuZykgKiByKSk7XG4gICAgfVxuICAgIGNvbnN0IHNwcmluZ0N1cnZlID0gbmV3IFRIUkVFLkNhdG11bGxSb21DdXJ2ZTMoc3ByaW5nUG9pbnRzKTtcbiAgICBjb25zdCBzcHJpbmdHZW8gPSBuZXcgVEhSRUUuVHViZUdlb21ldHJ5KHNwcmluZ0N1cnZlLCA0NCwgMC4wMzYsIDgsIGZhbHNlKTtcbiAgICB0aGlzLndpbmRpbmdTcHJpbmcgPSBuZXcgVEhSRUUuTWVzaChzcHJpbmdHZW8sIGJyYXNzTWF0KTtcbiAgICB0aGlzLndpbmRpbmdTcHJpbmcucG9zaXRpb24uc2V0KDUuNCwgMC4wMiwgLTMuMik7XG4gICAgdGhpcy53aW5kaW5nU3ByaW5nLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIGdyb3VwLmFkZCh0aGlzLndpbmRpbmdTcHJpbmcpO1xuXG4gICAgdGhpcy5zY2VuZS5hZGQoZ3JvdXApO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGxvYWRNb2RlbHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZGVyID0gbmV3IEdMVEZMb2FkZXIoKTtcblxuICAgIGNvbnN0IGxvYWRPbmUgPSAodXJsOiBzdHJpbmcpOiBQcm9taXNlPFRIUkVFLkdyb3VwIHwgbnVsbD4gPT5cbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgIGxvYWRlci5sb2FkKFxuICAgICAgICAgIHVybCxcbiAgICAgICAgICAoZ2x0ZikgPT4ge1xuICAgICAgICAgICAgZ2x0Zi5zY2VuZS50cmF2ZXJzZSgob2JqKSA9PiB7XG4gICAgICAgICAgICAgIGlmICgob2JqIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkge1xuICAgICAgICAgICAgICAgIG9iai5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBvYmoucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgcmVzb2x2ZShnbHRmLnNjZW5lKTtcbiAgICAgICAgICB9LFxuICAgICAgICAgIHVuZGVmaW5lZCxcbiAgICAgICAgICAoKSA9PiByZXNvbHZlKG51bGwpXG4gICAgICAgICk7XG4gICAgICB9KTtcblxuICAgIGNvbnN0IFthcnRpc2FuLCBtb3VzZSwgcHJvcHNdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZE9uZSgnYXNzZXRzL21vZGVscy9hcnRpc2FuLmdsYicpLFxuICAgICAgbG9hZE9uZSgnYXNzZXRzL21vZGVscy9jbG9ja3dvcmtfbW91c2UuZ2xiJyksXG4gICAgICBsb2FkT25lKCdhc3NldHMvbW9kZWxzL3dvcmtiZW5jaF9wcm9wcy5nbGInKSxcbiAgICBdKTtcblxuICAgIGlmIChhcnRpc2FuKSB7XG4gICAgICBhcnRpc2FuLnNjYWxlLnNldFNjYWxhcigxLjQ1KTtcbiAgICAgIGNvbnN0IGJveCA9IG5ldyBUSFJFRS5Cb3gzKCkuc2V0RnJvbU9iamVjdChhcnRpc2FuKTtcbiAgICAgIGFydGlzYW4ucG9zaXRpb24uc2V0KC00Ljg1LCAtYm94Lm1pbi55LCAtMi4yNSk7XG4gICAgICBhcnRpc2FuLnJvdGF0aW9uLnkgPSBNYXRoLlBJICsgMC41MjtcbiAgICAgIHRoaXMuYXJ0aXNhbkJhc2VZID0gYXJ0aXNhbi5wb3NpdGlvbi55O1xuICAgICAgdGhpcy5hcnRpc2FuUm9vdCA9IGFydGlzYW47XG4gICAgICB0aGlzLmFydGlzYW5IZWFkID0gYXJ0aXNhbi5nZXRPYmplY3RCeU5hbWUoJ0hlYWRQaXZvdCcpID8/IG51bGw7XG4gICAgICB0aGlzLmFydGlzYW5MZWZ0QXJtID0gYXJ0aXNhbi5nZXRPYmplY3RCeU5hbWUoJ0xlZnRBcm1QaXZvdCcpID8/IG51bGw7XG4gICAgICB0aGlzLmFydGlzYW5SaWdodEFybSA9IGFydGlzYW4uZ2V0T2JqZWN0QnlOYW1lKCdSaWdodEFybVBpdm90JykgPz8gbnVsbDtcbiAgICAgIHRoaXMuYXJ0aXNhbldpbmRLZXkgPSBhcnRpc2FuLmdldE9iamVjdEJ5TmFtZSgnV2luZEtleVBpdm90JykgPz8gbnVsbDtcbiAgICAgIHRoaXMuYXJ0aXNhbkNoZXN0R2VhciA9IGFydGlzYW4uZ2V0T2JqZWN0QnlOYW1lKCdDaGVzdEdlYXInKSA/PyBudWxsO1xuICAgICAgdGhpcy5zY2VuZS5hZGQoYXJ0aXNhbik7XG4gICAgfVxuXG4gICAgaWYgKG1vdXNlKSB7XG4gICAgICBtb3VzZS5zY2FsZS5zZXRTY2FsYXIoMC45NSk7XG4gICAgICBjb25zdCBib3ggPSBuZXcgVEhSRUUuQm94MygpLnNldEZyb21PYmplY3QobW91c2UpO1xuICAgICAgbW91c2UucG9zaXRpb24uc2V0KC00LjUsIC1ib3gubWluLnksIC0zLjc1KTtcbiAgICAgIG1vdXNlLnJvdGF0aW9uLnkgPSBNYXRoLlBJIC8gMjtcbiAgICAgIHRoaXMubW91c2VSb290ID0gbW91c2U7XG4gICAgICB0aGlzLm1vdXNlS2V5ID0gbW91c2UuZ2V0T2JqZWN0QnlOYW1lKCdNb3VzZUtleVBpdm90JykgPz8gbnVsbDtcbiAgICAgIGZvciAoY29uc3Qgd24gb2YgWydXaGVlbEZMJywgJ1doZWVsRlInLCAnV2hlZWxCTCcsICdXaGVlbEJSJ10pIHtcbiAgICAgICAgY29uc3QgdyA9IG1vdXNlLmdldE9iamVjdEJ5TmFtZSh3bik7XG4gICAgICAgIGlmICh3KSB0aGlzLm1vdXNlV2hlZWxzLnB1c2godyk7XG4gICAgICB9XG4gICAgICB0aGlzLnNjZW5lLmFkZChtb3VzZSk7XG4gICAgfVxuXG4gICAgaWYgKHByb3BzKSB7XG4gICAgICBwcm9wcy5zY2FsZS5zZXRTY2FsYXIoMS4xNSk7XG4gICAgICBjb25zdCBib3ggPSBuZXcgVEhSRUUuQm94MygpLnNldEZyb21PYmplY3QocHJvcHMpO1xuICAgICAgcHJvcHMucG9zaXRpb24uc2V0KDQuMTUsIC1ib3gubWluLnksIC0zLjI1KTtcbiAgICAgIHByb3BzLnJvdGF0aW9uLnkgPSAtMC4yO1xuICAgICAgY29uc3QgZ2EgPSBwcm9wcy5nZXRPYmplY3RCeU5hbWUoJ0dlYXJBJyk7XG4gICAgICBjb25zdCBnYiA9IHByb3BzLmdldE9iamVjdEJ5TmFtZSgnR2VhckInKTtcbiAgICAgIGNvbnN0IGdjID0gcHJvcHMuZ2V0T2JqZWN0QnlOYW1lKCdHZWFyQycpO1xuICAgICAgaWYgKGdhKSB0aGlzLnByb3BzR2VhcnMucHVzaCh7IG9iajogZ2EsIHNwZWVkOiAwLjc1IH0pO1xuICAgICAgaWYgKGdiKSB0aGlzLnByb3BzR2VhcnMucHVzaCh7IG9iajogZ2IsIHNwZWVkOiAtMS4xMjUgfSk7XG4gICAgICBpZiAoZ2MpIHRoaXMucHJvcHNHZWFycy5wdXNoKHsgb2JqOiBnYywgc3BlZWQ6IDAuOSB9KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRkKHByb3BzKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TW9kZUNhbWVyYShtb2RlOiBQdXp6bGVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TW9kZSA9IG1vZGU7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFUYXJnZXRzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbWVyYVRhcmdldHMoKTogdm9pZCB7XG4gICAgY29uc3QgYXNwZWN0ID0gTWF0aC5tYXgoMC41LCB0aGlzLmNhbWVyYS5hc3BlY3QpO1xuICAgIC8vIFB1bGwgYmFjayBzbGlnaHRseSBvbiBuYXJyb3dlciB2aWV3cG9ydHMgc28gdGhlIGZ1bGwgYm9hcmQgKyB0cmF5IHN0YXkgdW5vYnN0cnVjdGVkXG4gICAgY29uc3QgbmFycm93Qm9vc3QgPSBhc3BlY3QgPCAxLjM1ID8gKDEuMzUgLSBhc3BlY3QpICogNC40IDogMDtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRNb2RlID09PSAnbW9zYWljJykge1xuICAgICAgdGhpcy5jYW1Qb3NUYXJnZXQuc2V0KDAuMzUsIDEwLjYgKyBuYXJyb3dCb29zdCAqIDAuOTUsIDcuMiArIG5hcnJvd0Jvb3N0ICogMC42NSk7XG4gICAgICB0aGlzLmNhbUxvb2tUYXJnZXQuc2V0KDAuMzUsIDAuMCwgMC4yNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtUG9zVGFyZ2V0LnNldCgwLjU1LCA2LjQgKyBuYXJyb3dCb29zdCAqIDAuNjUsIDEwLjYgKyBuYXJyb3dCb29zdCAqIDAuOTUpO1xuICAgICAgdGhpcy5jYW1Mb29rVGFyZ2V0LnNldCgwLjM1LCAxLjM1LCAwLjEpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcGFyZW50ID0gdGhpcy5jYW52YXMucGFyZW50RWxlbWVudDtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMSwgcGFyZW50ID8gcGFyZW50LmNsaWVudFdpZHRoIDogd2luZG93LmlubmVyV2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgxLCBwYXJlbnQgPyBwYXJlbnQuY2xpZW50SGVpZ2h0IDogd2luZG93LmlubmVySGVpZ2h0KTtcbiAgICB0aGlzLmNhbWVyYS5hc3BlY3QgPSB3IC8gaDtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYVRhcmdldHMoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQXJ0aXNhbk5vZCgpOiB2b2lkIHtcbiAgICB0aGlzLm5vZFRpbWVyID0gMC43NTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ2VsZWJyYXRpb24ob3JpZ2luID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMS4yLCAwKSk6IHZvaWQge1xuICAgIHRoaXMuY2VsZWJyYXRlVGltZXIgPSAzLjI7XG4gICAgdGhpcy5zcGF3blNwYXJrbGVzKG9yaWdpbiwgMjgpO1xuICB9XG5cbiAgcHVibGljIHNwYXduU3BhcmtsZXMob3JpZ2luOiBUSFJFRS5WZWN0b3IzLCBjb3VudCA9IDEyKTogdm9pZCB7XG4gICAgbGV0IHNwYXduZWQgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBpZiAoc3Bhd25lZCA+PSBjb3VudCkgYnJlYWs7XG4gICAgICBpZiAocC5saWZlID4gMCkgY29udGludWU7XG4gICAgICBwLm1lc2gudmlzaWJsZSA9IHRydWU7XG4gICAgICBwLm1lc2gucG9zaXRpb24uY29weShvcmlnaW4pO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMS42ICsgTWF0aC5yYW5kb20oKSAqIDIuODtcbiAgICAgIHAudmVsLnNldChNYXRoLmNvcyhhbmcpICogc3BkLCAzLjAgKyBNYXRoLnJhbmRvbSgpICogMi42LCBNYXRoLnNpbihhbmcpICogc3BkKTtcbiAgICAgIHAucm90U3BlZWQgPSA1ICsgTWF0aC5yYW5kb20oKSAqIDg7XG4gICAgICBwLm1heExpZmUgPSAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuNjtcbiAgICAgIHAubGlmZSA9IHAubWF4TGlmZTtcbiAgICAgIHAubWVzaC5zY2FsZS5zZXRTY2FsYXIoMC44ICsgTWF0aC5yYW5kb20oKSAqIDAuNik7XG4gICAgICBzcGF3bmVkKys7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gU21vb3RoIGNhbWVyYSB0cmFuc2l0aW9uXG4gICAgY29uc3QgY2FtTGVycCA9IDEgLSBNYXRoLmV4cCgtZHQgKiA2LjUpO1xuICAgIHRoaXMuY2FtUG9zQ3VycmVudC5sZXJwKHRoaXMuY2FtUG9zVGFyZ2V0LCBjYW1MZXJwKTtcbiAgICB0aGlzLmNhbUxvb2tDdXJyZW50LmxlcnAodGhpcy5jYW1Mb29rVGFyZ2V0LCBjYW1MZXJwKTtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KHRoaXMuY2FtUG9zQ3VycmVudCk7XG4gICAgdGhpcy5jYW1lcmEubG9va0F0KHRoaXMuY2FtTG9va0N1cnJlbnQpO1xuXG4gICAgY29uc3QgZ2VhckJvb3N0ID0gdGhpcy5jZWxlYnJhdGVUaW1lciA+IDAgPyA0LjIgOiAxLjA7XG4gICAgaWYgKHRoaXMuY2VsZWJyYXRlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNlbGVicmF0ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jZWxlYnJhdGVUaW1lciAtIGR0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMubm9kVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLm5vZFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5ub2RUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBSb3RhdGUgbWVzaGVkIGJyYXNzIHdvcmtiZW5jaCBnZWFyc1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLnByb3BzR2VhcnMpIHtcbiAgICAgIGcub2JqLnJvdGF0aW9uLnkgKz0gZy5zcGVlZCAqIGdlYXJCb29zdCAqIGR0O1xuICAgIH1cblxuICAgIC8vIFBsYXlmdWwgY29pbGVkIGJyYXNzIHNwcmluZyBib2JcbiAgICBpZiAodGhpcy53aW5kaW5nU3ByaW5nKSB7XG4gICAgICBjb25zdCBzcHJpbmdBbXAgPSB0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCA/IDAuMTYgOiAwLjA0O1xuICAgICAgY29uc3Qgc3ByaW5nRnJlcSA9IHRoaXMuY2VsZWJyYXRlVGltZXIgPiAwID8gMTEgOiAyLjg7XG4gICAgICB0aGlzLndpbmRpbmdTcHJpbmcuc2NhbGUueSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiBzcHJpbmdGcmVxKSAqIHNwcmluZ0FtcDtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlIG1pbmlhdHVyZSB3b29kZW4gYXV0b21hdG9uIGFydGlzYW5cbiAgICBpZiAodGhpcy5hcnRpc2FuUm9vdCkge1xuICAgICAgaWYgKHRoaXMuYXJ0aXNhbldpbmRLZXkpIHtcbiAgICAgICAgdGhpcy5hcnRpc2FuV2luZEtleS5yb3RhdGlvbi56ICs9IDIuMiAqIGdlYXJCb29zdCAqIGR0O1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYXJ0aXNhbkNoZXN0R2Vhcikge1xuICAgICAgICB0aGlzLmFydGlzYW5DaGVzdEdlYXIucm90YXRpb24ueSAtPSAxLjggKiBnZWFyQm9vc3QgKiBkdDtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuY2VsZWJyYXRlVGltZXIgPiAwKSB7XG4gICAgICAgIGNvbnN0IGhvcCA9IE1hdGguYWJzKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDkuNSkpICogMC40MjtcbiAgICAgICAgdGhpcy5hcnRpc2FuUm9vdC5wb3NpdGlvbi55ID0gdGhpcy5hcnRpc2FuQmFzZVkgKyBob3A7XG4gICAgICAgIGlmICh0aGlzLmFydGlzYW5MZWZ0QXJtKSB7XG4gICAgICAgICAgdGhpcy5hcnRpc2FuTGVmdEFybS5yb3RhdGlvbi54ID0gLTIuMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDE0KSAqIDAuMzU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuYXJ0aXNhblJpZ2h0QXJtKSB7XG4gICAgICAgICAgdGhpcy5hcnRpc2FuUmlnaHRBcm0ucm90YXRpb24ueCA9IC0yLjIgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAxNCkgKiAwLjM1O1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLmFydGlzYW5IZWFkKSB7XG4gICAgICAgICAgdGhpcy5hcnRpc2FuSGVhZC5yb3RhdGlvbi56ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTApICogMC4xNjtcbiAgICAgICAgICB0aGlzLmFydGlzYW5IZWFkLnJvdGF0aW9uLnggPSAtMC4xO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFydGlzYW5Sb290LnBvc2l0aW9uLnkgPSB0aGlzLmFydGlzYW5CYXNlWTtcbiAgICAgICAgY29uc3QgaWRsZUJyZWF0aCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMik7XG4gICAgICAgIGlmICh0aGlzLmFydGlzYW5IZWFkKSB7XG4gICAgICAgICAgY29uc3Qgbm9kID0gdGhpcy5ub2RUaW1lciA+IDAgPyBNYXRoLnNpbih0aGlzLm5vZFRpbWVyICogTWF0aC5QSSAqIDQpICogMC4yOCA6IDA7XG4gICAgICAgICAgdGhpcy5hcnRpc2FuSGVhZC5yb3RhdGlvbi54ID0gMC4wNSArIGlkbGVCcmVhdGggKiAwLjA0ICsgbm9kO1xuICAgICAgICAgIHRoaXMuYXJ0aXNhbkhlYWQucm90YXRpb24ueiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuMSkgKiAwLjA1O1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLmFydGlzYW5MZWZ0QXJtKSB7XG4gICAgICAgICAgdGhpcy5hcnRpc2FuTGVmdEFybS5yb3RhdGlvbi54ID0gLTAuMjUgKyBpZGxlQnJlYXRoICogMC4wODtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5hcnRpc2FuUmlnaHRBcm0pIHtcbiAgICAgICAgICAvLyBIb2xkIGJyYXNzIGNhbGlwZXJzIGF0dGVudGl2ZWx5IHRvd2FyZCB0aGUgd29ya2JlbmNoXG4gICAgICAgICAgY29uc3QgY2FsaXBlcldhdmUgPSB0aGlzLm5vZFRpbWVyID4gMCA/IC0wLjQ1IDogMDtcbiAgICAgICAgICB0aGlzLmFydGlzYW5SaWdodEFybS5yb3RhdGlvbi54ID0gLTAuNzggKyBpZGxlQnJlYXRoICogMC4wNiArIGNhbGlwZXJXYXZlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT2NjYXNpb25hbCBzY3VycnlpbmcgY2xvY2t3b3JrIG1vdXNlIGFsb25nIHRoZSBiYWNrIHdvb2RlbiBsZWRnZVxuICAgIGlmICh0aGlzLm1vdXNlUm9vdCkge1xuICAgICAgaWYgKCF0aGlzLm1vdXNlQWN0aXZlKSB7XG4gICAgICAgIHRoaXMubW91c2VUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMubW91c2VUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5tb3VzZUFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5tb3VzZVByb2dyZXNzID0gMDtcbiAgICAgICAgICB0aGlzLm1vdXNlRGlyID0gdGhpcy5tb3VzZVJvb3QucG9zaXRpb24ueCA8IDAgPyAxIDogLTE7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubW91c2VQcm9ncmVzcyArPSBkdCAqIDAuMzQ7XG4gICAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCB0aGlzLm1vdXNlUHJvZ3Jlc3MpO1xuICAgICAgICBjb25zdCBzdGFydFggPSB0aGlzLm1vdXNlRGlyID4gMCA/IC00LjIgOiAyLjM7XG4gICAgICAgIGNvbnN0IGVuZFggPSB0aGlzLm1vdXNlRGlyID4gMCA/IDIuMyA6IC00LjI7XG4gICAgICAgIHRoaXMubW91c2VSb290LnBvc2l0aW9uLnggPSBUSFJFRS5NYXRoVXRpbHMubGVycChzdGFydFgsIGVuZFgsIHQpO1xuICAgICAgICB0aGlzLm1vdXNlUm9vdC5yb3RhdGlvbi55ID0gdGhpcy5tb3VzZURpciA+IDAgPyBNYXRoLlBJIC8gMiA6IC1NYXRoLlBJIC8gMjtcbiAgICAgICAgaWYgKHRoaXMubW91c2VLZXkpIHtcbiAgICAgICAgICB0aGlzLm1vdXNlS2V5LnJvdGF0aW9uLnkgKz0gOS41ICogZHQ7XG4gICAgICAgIH1cbiAgICAgICAgZm9yIChjb25zdCB3IG9mIHRoaXMubW91c2VXaGVlbHMpIHtcbiAgICAgICAgICB3LnJvdGF0aW9uLnggKz0gMTIgKiBkdDtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5tb3VzZVByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0aGlzLm1vdXNlQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5tb3VzZVRpbWVyID0gNC41ICsgTWF0aC5yYW5kb20oKSAqIDUuMDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjZWxlYnJhdGlvbiBzcGFya2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBpZiAocC5saWZlIDw9IDApIGNvbnRpbnVlO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHAubWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52ZWwueSAtPSA5LjUgKiBkdDtcbiAgICAgIHAubWVzaC5wb3NpdGlvbi5hZGRTY2FsZWRWZWN0b3IocC52ZWwsIGR0KTtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi54ICs9IHAucm90U3BlZWQgKiBkdDtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi55ICs9IHAucm90U3BlZWQgKiAwLjggKiBkdDtcbiAgICAgIGNvbnN0IGZyYWMgPSBNYXRoLm1heCgwLjAxLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgcC5tZXNoLnNjYWxlLnNldFNjYWxhcihmcmFjKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2NlbmUsIHRoaXMuY2FtZXJhKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBcnRpc2FuUG9zaXRpb24oKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICAgIGlmICghdGhpcy5hcnRpc2FuUm9vdCkgcmV0dXJuIHsgeDogLTQuODUsIHk6IDAsIHo6IC0yLjI1IH07XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5hcnRpc2FuUm9vdC5wb3NpdGlvbi54ICogMTAwKSAvIDEwMCxcbiAgICAgIHk6IE1hdGgucm91bmQodGhpcy5hcnRpc2FuUm9vdC5wb3NpdGlvbi55ICogMTAwKSAvIDEwMCxcbiAgICAgIHo6IE1hdGgucm91bmQodGhpcy5hcnRpc2FuUm9vdC5wb3NpdGlvbi56ICogMTAwKSAvIDEwMCxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQUEsWUFBWUEsWUFBVzs7O0FDV3ZCLElBQU0sWUFBcUM7QUFBQSxFQUN6QyxXQUFXO0FBQUEsRUFDWCxXQUFXO0FBQUEsRUFDWCxhQUFhO0FBQUEsRUFDYixXQUFXO0FBQUEsRUFDWCxhQUFhO0FBQUEsRUFDYixjQUFjO0FBQUEsRUFDZCxXQUFXO0FBQUEsRUFDWCxhQUFhO0FBQUEsRUFDYixVQUFVO0FBQ1o7QUFFTyxJQUFNLGdCQUFOLE1BQW9CO0FBQUEsRUFDakIsTUFBMkI7QUFBQSxFQUMzQixhQUE4QjtBQUFBLEVBQzlCLGFBQWEsb0JBQUksSUFBMEI7QUFBQSxFQUMzQyxRQUFpQztBQUFBLEVBQ2pDLFdBQVc7QUFBQSxFQUNYLFFBQVE7QUFBQSxFQUNSLGlCQUFpQjtBQUFBLEVBRXpCLFlBQVksZUFBZSxPQUFPO0FBQ2hDLFNBQUssUUFBUTtBQUFBLEVBQ2Y7QUFBQSxFQUVPLFVBQW1CO0FBQ3hCLFdBQU8sS0FBSztBQUFBLEVBQ2Q7QUFBQSxFQUVPLFNBQWU7QUFDcEIsUUFBSSxDQUFDLEtBQUssS0FBSztBQUNiLFlBQU0sV0FBVyxPQUFPLGdCQUFpQixPQUFrRTtBQUMzRyxVQUFJLFVBQVU7QUFDWixhQUFLLE1BQU0sSUFBSSxTQUFTO0FBQ3hCLGFBQUssYUFBYSxLQUFLLElBQUksV0FBVztBQUN0QyxhQUFLLFdBQVcsS0FBSyxRQUFRLEtBQUssUUFBUSxJQUFJO0FBQzlDLGFBQUssV0FBVyxRQUFRLEtBQUssSUFBSSxXQUFXO0FBQUEsTUFDOUM7QUFBQSxJQUNGO0FBQ0EsUUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUM5QyxXQUFLLElBQUksT0FBTyxFQUFFLE1BQU0sTUFBTTtBQUFBLE1BQUMsQ0FBQztBQUFBLElBQ2xDO0FBQ0EsUUFBSSxDQUFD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
