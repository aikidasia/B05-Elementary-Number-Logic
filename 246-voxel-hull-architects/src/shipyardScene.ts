import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { getCompositeSolution } from './contracts';
import { analyzeCompositeVoxels, type VoxelCoord } from './validation';
import { warmupShaders } from './shaderWarmup';
import type {
  CompositeSplit,
  ContractDef,
  PrismDims,
  UpgradeState,
  ValidationResult,
} from './types';

// Crisp color-coded layer palette for Single Prism mode (instant layer-slice counting)
const LAYER_COLORS = [
  0x22d3ee, // Layer 1: Cyan
  0xfbbf24, // Layer 2: Amber-Gold
  0x34d399, // Layer 3: Emerald
  0xfb7185, // Layer 4: Coral
  0xa78bfa, // Layer 5: Violet
  0x60a5fa, // Layer 6: Sky Blue
];

// Distinct Prism A (Cyan-Blue) vs Prism B (Amber-Orange) palettes for Composite mode
const PRISM_A_COLORS = [0x06b6d4, 0x22d3ee, 0x67e8f9, 0x38bdf8, 0x0ea5e9, 0x7dd3fc];
const PRISM_B_COLORS = [0xf59e0b, 0xfbbf24, 0xfcd34d, 0xf97316, 0xfb923c, 0xfdba74];

const MAX_INSTANCES = 360;
const VOXEL_SIZE = 1.0;
const VOXEL_GAP = 0.94; // Subtle crisp seam between adjacent unit cubes

interface OverflowCube {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
}

interface BurstParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export interface CraneAnimationCallbacks {
  onCraneStart?: () => void;
  onImpact?: (result: ValidationResult) => void;
  onComplete?: (result: ValidationResult) => void;
}

export interface DeckClickCallback {
  (gridX: number, gridZ: number): void;
}

export class ShipyardScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;

  private canvas: HTMLCanvasElement;
  private gltfLoader = new GLTFLoader();
  private texLoader = new THREE.TextureLoader();

  // Environment & models
  private shipGroup = new THREE.Group();
  private craneGroup = new THREE.Group();
  private trolleyGroup = new THREE.Group();
  private craneCables: THREE.Mesh[] = [];
  private cranePayloadMesh!: THREE.Mesh;
  private dockGroup = new THREE.Group();
  private waterMat!: THREE.ShaderMaterial;

  // Voxel hold container
  private holdRoot = new THREE.Group();
  private voxelInstanced!: THREE.InstancedMesh;
  private voxelEdgeMesh!: THREE.LineSegments;
  private wireframeGroup = new THREE.Group();
  private airPocketInstanced!: THREE.InstancedMesh;
  private overlapInstanced!: THREE.InstancedMesh;
  private deckPickPlane!: THREE.Mesh;

  // Dynamic VFX
  private overflowCubes: OverflowCube[] = [];
  private overflowGeo = new THREE.BoxGeometry(0.92, 0.92, 0.92);
  private overflowMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.25,
  });

  private burstPoints!: THREE.Points;
  private burstGeo!: THREE.BufferGeometry;
  private burstParticles: BurstParticle[] = [];

  // Raycasting for direct deck clicks
  private raycaster = new THREE.Raycaster();
  private pointerDownPos = new THREE.Vector2();
  private onDeckClick?: DeckClickCallback;

  // State
  private elapsed = 0;
  private titleOrbitMode = true;
  private defaultCamPos = new THREE.Vector3(16.2, 14.2, -16.2);
  private defaultTarget = new THREE.Vector3(0.4, 2.0, 0.8);

  // Hold layout
  private currentContract!: ContractDef;
  private currentLimits = { maxL: 4, maxW: 3, maxH: 3 };
  private currentDimsA: PrismDims = { L: 2, W: 2, H: 1 };
  private currentDimsB: PrismDims = { L: 2, W: 2, H: 1 };
  private currentSplit: CompositeSplit = 'horizontal';
  private showValidationFX: 'none' | 'air_pocket' | 'overlap' | 'overflow' | 'exact' = 'none';
  private lockFlashTimer = 0;

  // Crane animation state
  private craneAnim: {
    active: boolean;
    t: number;
    duration: number;
    impacted: boolean;
    result: ValidationResult;
    callbacks: CraneAnimationCallbacks;
    targetX: number;
    targetZ: number;
    dropY: number;
  } | null = null;

  // Reusable math temporaries
  private dummy = new THREE.Object3D();
  private tmpColor = new THREE.Color();

  constructor(canvas: HTMLCanvasElement, onDeckClick?: DeckClickCallback) {
    this.canvas = canvas;
    this.onDeckClick = onDeckClick;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a1e33);
    this.scene.fog = new THREE.FogExp2(0x0b2239, 0.0115);

    // Narrow FOV (34 deg) produces a crisp architectural 3D isometric look
    this.camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.5, 160);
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

  private setupLighting(): void {
    // Rich maritime blueprint daylight balance: bright sky fill + crisp sun key + cool rim
    const hemi = new THREE.HemisphereLight(0xcce8ff, 0x2b5375, 2.05);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff8eb, 2.75);
    sun.position.set(16, 24, -14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 55;
    sun.shadow.bias = -0.0008;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 1.15);
    rim.position.set(-14, 14, 14);
    this.scene.add(rim);
  }

  private setupWater(): void {
    const waterGeo = new THREE.PlaneGeometry(180, 180, 64, 64);
    waterGeo.rotateX(-Math.PI / 2);

    this.waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color(0x072642) },
        uShallowColor: { value: new THREE.Color(0x0e6b9c) },
        uGridColor: { value: new THREE.Color(0x38bdf8) },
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
      `,
    });

    const water = new THREE.Mesh(waterGeo, this.waterMat);
    water.position.y = -1.28;
    water.receiveShadow = true;
    this.scene.add(water);

    // Subtle subsea floor plane beneath translucent water for depth
    const seabed = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshBasicMaterial({ color: 0x041526 })
    );
    seabed.rotation.x = -Math.PI / 2;
    seabed.position.y = -3.8;
    this.scene.add(seabed);
  }

  private setupVoxelRenderers(): void {
    const containerTex = this.texLoader.load('assets/textures/container_corrugated.jpg');
    containerTex.colorSpace = THREE.SRGBColorSpace;
    containerTex.wrapS = THREE.RepeatWrapping;
    containerTex.wrapT = THREE.RepeatWrapping;

    const cubeGeo = new THREE.BoxGeometry(VOXEL_GAP, VOXEL_GAP, VOXEL_GAP);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: containerTex,
      roughness: 0.38,
      metalness: 0.24,
    });

    this.voxelInstanced = new THREE.InstancedMesh(cubeGeo, cubeMat, MAX_INSTANCES);
    this.voxelInstanced.castShadow = true;
    this.voxelInstanced.receiveShadow = true;
    this.voxelInstanced.count = 0;
    // Initialize instanceColor buffer before shader warmup
    for (let i = 0; i < MAX_INSTANCES; i++) {
      this.voxelInstanced.setColorAt(i, this.tmpColor.setHex(0x22d3ee));
    }
    if (this.voxelInstanced.instanceColor) {
      this.voxelInstanced.instanceColor.needsUpdate = true;
    }
    this.holdRoot.add(this.voxelInstanced);

    // Glowing air-pocket cubes (amber/red translucent wireframe-feel blocks)
    const airGeo = new THREE.BoxGeometry(0.86, 0.86, 0.86);
    const airMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xef4444,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.42,
      roughness: 0.2,
    });
    this.airPocketInstanced = new THREE.InstancedMesh(airGeo, airMat, MAX_INSTANCES);
    this.airPocketInstanced.count = 0;
    this.holdRoot.add(this.airPocketInstanced);

    // Overlapping prism cubes (bright pulsing magenta warning)
    const overlapGeo = new THREE.BoxGeometry(0.98, 0.98, 0.98);
    const overlapMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 1.15,
      transparent: true,
      opacity: 0.72,
      roughness: 0.2,
    });
    this.overlapInstanced = new THREE.InstancedMesh(overlapGeo, overlapMat, MAX_INSTANCES);
    this.overlapInstanced.count = 0;
    this.holdRoot.add(this.overlapInstanced);

    // Crisp blueprint edges for currently placed containers
    this.voxelEdgeMesh = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.52 })
    );
    this.holdRoot.add(this.voxelEdgeMesh);
    this.holdRoot.add(this.wireframeGroup);

    // Invisible interactive deck plane for direct click/tap L/W resizing
    this.deckPickPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.deckPickPlane.rotation.x = -Math.PI / 2;
    this.deckPickPlane.position.y = 0.02;
    this.holdRoot.add(this.deckPickPlane);
  }

  private setupBurstParticles(): void {
    const count = 90;
    const positions = new Float32Array(count * 3);
    this.burstGeo = new THREE.BufferGeometry();
    this.burstGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.26,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.burstPoints = new THREE.Points(this.burstGeo, mat);
    this.scene.add(this.burstPoints);
  }

  private setupPointerEvents(): void {
    this.canvas.addEventListener('pointerdown', (ev) => {
      this.pointerDownPos.set(ev.clientX, ev.clientY);
    });
    this.canvas.addEventListener('pointerup', (ev) => {
      if (this.titleOrbitMode || this.craneAnim?.active || !this.onDeckClick) return;
      const dx = ev.clientX - this.pointerDownPos.x;
      const dy = ev.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return; // Ignore orbit drags

      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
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

  private setupContextLostHandler(): void {
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  async loadAssets(): Promise<void> {
    const [shipGltf, pierGltf, craneGltf, trolleyGltf] = await Promise.all([
      this.gltfLoader.loadAsync('assets/models/cargo_ship.glb'),
      this.gltfLoader.loadAsync('assets/models/dock_pier.glb'),
      this.gltfLoader.loadAsync('assets/models/gantry_crane.glb'),
      this.gltfLoader.loadAsync('assets/models/crane_trolley.glb'),
    ]);

    const enableShadows = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
    };

    // Ship: CargoBayPad top is at local Y = 1.88 -> shift down so cargo floor sits at world Y = 0
    enableShadows(shipGltf.scene);
    shipGltf.scene.position.set(0, -1.88, 0);
    this.shipGroup.add(shipGltf.scene);

    // Dock pier: waterside edge faces -Z, place at Z = +8.3, Y = -1.88 (pier top sits at world Y = 0.54)
    enableShadows(pierGltf.scene);
    pierGltf.scene.position.set(0, -1.88, 8.3);
    this.dockGroup.add(pierGltf.scene);

    // Gantry crane: stands on dock rails at Z = +7.8, Y = +0.54, boom extends over ship (-Z)
    enableShadows(craneGltf.scene);
    this.craneGroup.add(craneGltf.scene);
    this.craneGroup.position.set(0.2, 0.54, 7.8);

    // Trolley & spreader hanging beneath the boom
    enableShadows(trolleyGltf.scene);
    this.trolleyGroup.add(trolleyGltf.scene);
    this.trolleyGroup.position.set(0.2, 7.5, 0.0);

    // Twin hoist cables connecting boom (Y = 9.2) to spreader pulleys
    const cableGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6);
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 });
    for (const sx of [-0.85, 0.85]) {
      const cable = new THREE.Mesh(cableGeo, cableMat);
      cable.position.set(sx, 1.2, 0);
      this.trolleyGroup.add(cable);
      this.craneCables.push(cable);
    }

    // Glowing holographic cargo lift block carried by the spreader during loading
    const liftGeo = new THREE.BoxGeometry(2.1, 0.9, 1.4);
    const liftMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.88,
      roughness: 0.25,
    });
    this.cranePayloadMesh = new THREE.Mesh(liftGeo, liftMat);
    this.cranePayloadMesh.position.set(0, -0.5, 0);
    this.cranePayloadMesh.visible = false;
    this.trolleyGroup.add(this.cranePayloadMesh);

    this.updateCraneCables();

    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
    });
  }

  setTitleMode(active: boolean): void {
    this.titleOrbitMode = active;
    this.controls.enabled = !active;
    if (!active) {
      this.resetView();
    }
  }

  resetView(): void {
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
  }

  orbitBy(deltaAzimuth: number): void {
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), deltaAzimuth);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }

  applyUpgradesVisual(upgrades: UpgradeState): void {
    // Scale boom visual prominence slightly with boom/winch upgrades
    const scaleX = 1.0 + upgrades.boomTier * 0.06;
    const scaleY = 1.0 + upgrades.winchTier * 0.05;
    this.craneGroup.scale.set(scaleX, scaleY, 1.0);
  }

  syncHold(
    contract: ContractDef,
    limits: { maxL: number; maxW: number; maxH: number },
    dimsA: PrismDims,
    dimsB: PrismDims,
    split: CompositeSplit,
    validationFX: 'none' | 'air_pocket' | 'overlap' | 'overflow' | 'exact' = 'none'
  ): void {
    this.currentContract = contract;
    this.currentLimits = limits;
    this.currentDimsA = { ...dimsA };
    this.currentDimsB = { ...dimsB };
    this.currentSplit = split;
    this.showValidationFX = validationFX;

    // Center the hold on the ship's CargoBayPad (X = 0.2, Z = 0.0, Y = 0.02)
    this.holdRoot.position.set(0.2, 0.02, 0.0);
    this.deckPickPlane.scale.set(limits.maxL / 8, limits.maxW / 6, 1);

    this.rebuildBlueprintWireframes(contract, limits, split);
    this.rebuildVoxels(contract, limits, dimsA, dimsB, split);
  }

  private rebuildBlueprintWireframes(
    contract: ContractDef,
    limits: { maxL: number; maxW: number; maxH: number },
    split: CompositeSplit
  ): void {
    while (this.wireframeGroup.children.length > 0) {
      const child = this.wireframeGroup.children.pop()!;
      if (child instanceof THREE.LineSegments || child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }

    const ox = -limits.maxL / 2;
    const oz = -limits.maxW / 2;

    // 1. Glowing holographic deck grid lines (unit squares)
    const gridVerts: number[] = [];
    for (let x = 0; x <= limits.maxL; x++) {
      gridVerts.push(ox + x, 0.01, oz, ox + x, 0.01, oz + limits.maxW);
    }
    for (let z = 0; z <= limits.maxW; z++) {
      gridVerts.push(ox, 0.01, oz + z, ox + limits.maxL, 0.01, oz + z);
    }
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3));
    const gridLines = new THREE.LineSegments(
      gridGeo,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
    );
    this.wireframeGroup.add(gridLines);

    // 2. Outer dimensional cage wireframe (L x W x H limit box)
    const cageGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(limits.maxL, limits.maxH, limits.maxW));
    const cage = new THREE.LineSegments(
      cageGeo,
      new THREE.LineBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.32 })
    );
    cage.position.set(0, limits.maxH / 2, 0);
    this.wireframeGroup.add(cage);

    // 3. In Composite mode, draw glowing holographic target L-hull outline for Prism A & Prism B zones
    if (contract.mode === 'composite' && contract.composite) {
      const sol = getCompositeSolution(contract, split);
      const addZoneOutline = (
        origin: { x: number; z: number },
        dims: PrismDims,
        colorHex: number
      ) => {
        const box = new THREE.EdgesGeometry(new THREE.BoxGeometry(dims.L, dims.H, dims.W));
        const line = new THREE.LineSegments(
          box,
          new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
        );
        line.position.set(
          ox + origin.x + dims.L / 2,
          dims.H / 2,
          oz + origin.z + dims.W / 2
        );
        this.wireframeGroup.add(line);

        // Glowing floor footprint pad
        const pad = new THREE.Mesh(
          new THREE.PlaneGeometry(dims.L - 0.06, dims.W - 0.06),
          new THREE.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
          })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(ox + origin.x + dims.L / 2, 0.02, oz + origin.z + dims.W / 2);
        this.wireframeGroup.add(pad);
      };

      addZoneOutline(sol.originA, sol.targetA, 0x22d3ee);
      addZoneOutline(sol.originB, sol.targetB, 0xfbbf24);
    }
  }

  private rebuildVoxels(
    contract: ContractDef,
    limits: { maxL: number; maxW: number; maxH: number },
    dimsA: PrismDims,
    dimsB: PrismDims,
    split: CompositeSplit
  ): void {
    const ox = -limits.maxL / 2;
    const oz = -limits.maxW / 2;

    let idx = 0;
    const placed: VoxelCoord[] = [];
    let overlapVoxels: VoxelCoord[] = [];
    let airVoxels: VoxelCoord[] = [];

    if (contract.mode === 'single') {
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

      // If air pocket validation triggered on Single Prism, highlight missing top/side ghost layer
      if (this.showValidationFX === 'air_pocket') {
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
      // Show live air pockets in composite mode whenever validation failed or user is actively inspecting
      if (this.showValidationFX === 'air_pocket') {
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

    // Update overlap instances (always live in composite mode so player sees overlap instantly!)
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

    // Update air pocket instances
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

    // Crisp outer cube edge lines for each voxel (makes counting unit cubes effortless)
    const edgeVerts: number[] = [];
    const half = VOXEL_GAP * 0.5;
    for (const v of placed) {
      const cx = ox + v.x + 0.5;
      const cy = v.y + 0.5;
      const cz = oz + v.z + 0.5;
      const x0 = cx - half, x1 = cx + half;
      const y0 = cy - half, y1 = cy + half;
      const z0 = cz - half, z1 = cz + half;
      // Top square & vertical corner ticks (cleaner & faster than all 12 edges)
      edgeVerts.push(
        x0, y1, z0, x1, y1, z0,
        x1, y1, z0, x1, y1, z1,
        x1, y1, z1, x0, y1, z1,
        x0, y1, z1, x0, y1, z0,
        x0, y0, z0, x0, y1, z0,
        x1, y0, z0, x1, y1, z0,
        x1, y0, z1, x1, y1, z1,
        x0, y0, z1, x0, y1, z1
      );
    }
    this.voxelEdgeMesh.geometry.dispose();
    const newEdgeGeo = new THREE.BufferGeometry();
    newEdgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVerts, 3));
    this.voxelEdgeMesh.geometry = newEdgeGeo;
  }

  /** Trigger animated 3D gantry crane lowering sequence and outcome VFX */
  playCraneLoad(result: ValidationResult, callbacks: CraneAnimationCallbacks): void {
    if (this.craneAnim?.active) return;

    const topY =
      this.currentContract.mode === 'single'
        ? this.currentDimsA.H
        : Math.max(this.currentDimsA.H, this.currentDimsB.H);

    this.cranePayloadMesh.visible = true;
    const mat = this.cranePayloadMesh.material as THREE.MeshStandardMaterial;
    if (result.status === 'exact') {
      mat.color.setHex(0x34d399);
      mat.emissive.setHex(0x10b981);
    } else {
      mat.color.setHex(0xf97316);
      mat.emissive.setHex(0xef4444);
    }

    this.craneAnim = {
      active: true,
      t: 0,
      duration: 1.55,
      impacted: false,
      result,
      callbacks,
      targetX: 0.2,
      targetZ: 0.0,
      dropY: Math.max(1.2, topY + 0.55),
    };
    callbacks.onCraneStart?.();
  }

  isCraneBusy(): boolean {
    return Boolean(this.craneAnim?.active);
  }

  private spawnOverflowCubes(count: number): void {
    const n = Math.min(12, Math.max(3, count));
    const topY = Math.max(2.2, this.currentDimsA.H + 0.6);
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(this.overflowGeo, this.overflowMat);
      const angle = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      mesh.position.set(
        0.2 + Math.cos(angle) * 1.4,
        topY + Math.random() * 1.1,
        Math.sin(angle) * 1.2
      );
      mesh.castShadow = true;
      this.scene.add(mesh);
      this.overflowCubes.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * (2.6 + Math.random() * 1.8),
          2.2 + Math.random() * 1.8,
          Math.sin(angle) * (2.6 + Math.random() * 1.8)
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 6
        ),
        life: 2.2,
      });
    }
  }

  private spawnSuccessBurst(): void {
    this.burstParticles = [];
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.8 + Math.random() * 2.6;
      this.burstParticles.push({
        pos: new THREE.Vector3(0.2 + Math.cos(a) * r, 0.8 + Math.random() * 2.2, Math.sin(a) * r),
        vel: new THREE.Vector3(Math.cos(a) * 1.8, 2.5 + Math.random() * 3.0, Math.sin(a) * 1.8),
        life: 1.35,
        maxLife: 1.35,
      });
    }
    (this.burstPoints.material as THREE.PointsMaterial).opacity = 0.95;
  }

  private updateCraneCables(): void {
    // Boom sits around world Y = 9.28
    const boomY = 9.28 * this.craneGroup.scale.y;
    const spreaderTopY = this.trolleyGroup.position.y + 0.65;
    const cableLen = Math.max(0.4, boomY - spreaderTopY);
    for (const cable of this.craneCables) {
      cable.scale.set(1, cableLen, 1);
      cable.position.y = 0.65 + cableLen / 2;
    }
  }

  update(dt: number): void {
    this.elapsed += dt;
    this.waterMat.uniforms.uTime.value = this.elapsed;

    // Gentle ocean bob on ship & hold
    const bob = Math.sin(this.elapsed * 1.15) * 0.06;
    const roll = Math.sin(this.elapsed * 0.85) * 0.008;
    this.shipGroup.position.y = bob;
    this.shipGroup.rotation.z = roll;
    this.holdRoot.position.y = 0.02 + bob;
    this.holdRoot.rotation.z = roll;

    // Title screen slow cinematic isometric orbit
    if (this.titleOrbitMode) {
      const a = this.elapsed * 0.16;
      const rad = 20.5;
      this.camera.position.set(Math.cos(a) * rad, 13.0, Math.sin(a) * rad);
      this.camera.lookAt(this.defaultTarget);
    } else {
      this.controls.update();
    }

    // Pulse air pockets & overlap warnings
    const pulse = 0.45 + 0.35 * Math.sin(this.elapsed * 6.0);
    (this.airPocketInstanced.material as THREE.MeshStandardMaterial).opacity = 0.25 + pulse * 0.38;
    (this.overlapInstanced.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.7 + pulse * 0.8;

    // Lock-in flash
    if (this.lockFlashTimer > 0) {
      this.lockFlashTimer = Math.max(0, this.lockFlashTimer - dt);
      const edgeMat = this.voxelEdgeMesh.material as THREE.LineBasicMaterial;
      edgeMat.opacity = 0.52 + (this.lockFlashTimer / 0.6) * 0.48;
    }

    // Update gantry crane loading animation
    if (this.craneAnim?.active) {
      const anim = this.craneAnim;
      anim.t += dt;
      const p = Math.min(1, anim.t / anim.duration);
      const restY = 7.6;

      if (p < 0.55) {
        // Lowering phase (ease-in-out)
        const k = p / 0.55;
        const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        this.trolleyGroup.position.y = THREE.MathUtils.lerp(restY, anim.dropY, ease);
        this.trolleyGroup.position.z = THREE.MathUtils.lerp(1.6, anim.targetZ, ease);
      } else {
        // Impact right at p >= 0.55
        if (!anim.impacted) {
          anim.impacted = true;
          this.cranePayloadMesh.visible = false;
          if (anim.result.status === 'exact') {
            this.lockFlashTimer = 0.6;
            this.spawnSuccessBurst();
          } else if (anim.result.status === 'overflow') {
            this.spawnOverflowCubes(anim.result.overflowCount);
          } else if (anim.result.status === 'air_pocket') {
            this.showValidationFX = 'air_pocket';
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
        // Retract phase
        const k = (p - 0.55) / 0.45;
        const ease = 1 - Math.pow(1 - k, 3);
        this.trolleyGroup.position.y = THREE.MathUtils.lerp(anim.dropY, restY, ease);
        this.trolleyGroup.position.z = THREE.MathUtils.lerp(anim.targetZ, 1.6, ease);
      }
      this.updateCraneCables();

      if (p >= 1) {
        const res = anim.result;
        const cbs = anim.callbacks;
        this.craneAnim = null;
        cbs.onComplete?.(res);
      }
    } else {
      // Subtle idle crane sway
      this.trolleyGroup.position.z = 1.6 + Math.sin(this.elapsed * 0.7) * 0.25;
      this.updateCraneCables();
    }

    // Update tumbling overflow cubes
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

    // Update celebratory particles
    if (this.burstParticles.length > 0) {
      const posAttr = this.burstGeo.getAttribute('position') as THREE.BufferAttribute;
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
      (this.burstPoints.material as THREE.PointsMaterial).opacity = maxAlpha * 0.95;
      if (alive === 0) this.burstParticles = [];
    }
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  resize(): void {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    // Slight FOV adaptation for narrow portrait/landscape phones so ship stays framed
    this.camera.fov = w / h < 1.2 ? 42 : 34;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  dispose(): void {
    this.controls.dispose();
    this.renderer.dispose();
  }
}
