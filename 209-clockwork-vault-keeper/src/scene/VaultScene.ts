import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import type { BlockCounts, BlockType } from '../types';
import { warmupShaders } from '../shaderWarmup';

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

export interface VaultSceneCallbacks {
  onTrayClick: (tray: BlockType) => void;
  onDragTransfer: (from: BlockType, to: BlockType | 'off') => void;
}

interface FlyingBlock {
  mesh: THREE.Mesh;
  active: boolean;
  t: number;
  duration: number;
  start: THREE.Vector3;
  end: THREE.Vector3;
  arcHeight: number;
}

interface CogParticle {
  obj: THREE.Object3D;
  active: boolean;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface SteamPuff {
  mesh: THREE.Mesh;
  active: boolean;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
}

const TABLE_Y = 1.15;
const TABLE_Z = 0.65;
const TRAY_X: Record<BlockType, number> = {
  hundred: -2.05,
  ten: 0.0,
  one: 2.05,
};

export class VaultScene {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private callbacks: VaultSceneCallbacks;

  // Textures
  private textures: THREE.Texture[] = [];
  private woodMat!: THREE.MeshStandardMaterial;
  private brassMat!: THREE.MeshStandardMaterial;
  private darkBronzeMat!: THREE.MeshStandardMaterial;
  private turqCoreMat!: THREE.MeshStandardMaterial;
  private tenRodMat!: THREE.MeshStandardMaterial;
  private hundredTopMat!: THREE.MeshStandardMaterial;

  // Dynamic Hero Objects
  private vaultDoorRoot: THREE.Object3D | null = null;
  private doorHinge: THREE.Object3D | null = null;
  private lockWheel: THREE.Object3D | null = null;
  private keeperRoot: THREE.Object3D | null = null;
  private keeperHead: THREE.Object3D | null = null;
  private keeperArmL: THREE.Object3D | null = null;
  private keeperArmR: THREE.Object3D | null = null;
  private keeperChestGear: THREE.Object3D | null = null;
  private tongsRoot: THREE.Object3D | null = null;
  private tongsArmL: THREE.Object3D | null = null;
  private tongsArmR: THREE.Object3D | null = null;
  private springRoot: THREE.Object3D | null = null;
  private decorCogs: THREE.Object3D[] = [];

  // Digit wheels (H, T, O)
  private digitWheels: THREE.Mesh[] = [];
  private wheelAngleCurrent = [0, 0, 0];
  private wheelAngleTarget = [0, 0, 0];

  // Always-visible lights (modulate intensity, never toggle visible!)
  private turquoiseWashLight!: THREE.PointLight;
  private treasureGlowLight!: THREE.PointLight;
  private sconceLights: THREE.PointLight[] = [];

  // Table & Blocks
  private trayHitPlanes: Array<{ tray: BlockType; mesh: THREE.Mesh }> = [];
  private trayHighlightRings: Record<BlockType, THREE.Mesh> = {} as Record<BlockType, THREE.Mesh>;
  private blockGroups: Record<BlockType, THREE.Group> = {
    hundred: new THREE.Group(),
    ten: new THREE.Group(),
    one: new THREE.Group(),
  };
  private blockPools: {
    hundred: THREE.Group[];
    ten: THREE.Group[];
    one: THREE.Group[];
  } = { hundred: [], ten: [], one: [] };
  private currentCounts: BlockCounts = { hundreds: 0, tens: 0, ones: 0 };

  // Pooled VFX
  private flyingBlocks: FlyingBlock[] = [];
  private cogParticles: CogParticle[] = [];
  private steamPuffs: SteamPuff[] = [];
  private pulseRing!: THREE.Mesh;
  private pulseRingTimer = 0;

  // Animation states
  private elapsed = 0;
  private doorOpenTarget = 0;
  private doorOpenCurrent = 0;
  private wheelSpinBoost = 0;
  private turquoiseWashIntensity = 0;
  private springAnimTime = -1;
  private keeperActionTimer = 0;
  private tongsClampTimer = 0;
  private tongsTargetPos = new THREE.Vector3(0, TABLE_Y + 0.85, TABLE_Z);
  private hoveredTray: BlockType | null = null;
  private selectedTray: BlockType | null = null;
  private dragFromTray: BlockType | null = null;
  private dragActive = false;
  private dragStartClient = { x: 0, y: 0 };
  private dragBeam!: THREE.Mesh;

  // Raycaster
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TABLE_Y);
  private rayIntersectPt = new THREE.Vector3();

  // Bound listeners for cleanup
  private onResizeBound: () => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerUpBound: (e: PointerEvent) => void;
  private onContextLostBound: (e: Event) => void;
  private inputEnabled = false;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, callbacks: VaultSceneCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#21150e');
    this.scene.fog = new THREE.Fog('#21150e', 18, 34);

    this.camera = new THREE.PerspectiveCamera(31, 16 / 9, 0.2, 60);
    this.updateCameraFraming(window.innerWidth, window.innerHeight);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.30, // modest selective bloom
      0.42, // tight radius
      0.88  // high threshold so only emissive turquoise & lamps bloom
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.onResizeBound = this.handleResize.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
    };
  }

  async init(): Promise<void> {
    this.setupLights();
    this.setupEnvironmentTextures();
    this.buildBankInterior();
    this.buildSortingTable();
    this.buildDigitWheels();
    this.buildBlockPools();
    this.buildVfxPools();
    await this.loadGlbModels();

    this.handleResize();
    window.addEventListener('resize', this.onResizeBound);
    this.canvas.addEventListener('pointermove', this.onPointerMoveBound);
    this.canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    this.canvas.addEventListener('webglcontextlost', this.onContextLostBound, false);

    // Pre-compile WebGL2 shaders asynchronously before gameplay
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      textures: this.textures,
    });
  }

  setInputEnabled(enabled: boolean): void {
    this.inputEnabled = enabled;
    if (!enabled) {
      this.dragActive = false;
      this.dragFromTray = null;
      if (this.dragBeam) this.dragBeam.visible = false;
    }
  }

  getPlayerPosition(): { x: number; y: number; z: number; selectedTray: BlockType | null } {
    return {
      x: Number(this.tongsTargetPos.x.toFixed(2)),
      y: Number(this.tongsTargetPos.y.toFixed(2)),
      z: Number(this.tongsTargetPos.z.toFixed(2)),
      selectedTray: this.selectedTray,
    };
  }

  private setupLights(): void {
    // Warm bank interior hemisphere fill
    const hemi = new THREE.HemisphereLight('#ffe5b8', '#422818', 1.35);
    this.scene.add(hemi);

    // Warm key directional light casting crisp isometric shadows
    const key = new THREE.DirectionalLight('#fff0d2', 2.45);
    key.position.set(6.5, 11.5, 7.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 28;
    key.shadow.camera.left = -7.5;
    key.shadow.camera.right = 7.5;
    key.shadow.camera.top = 7.5;
    key.shadow.camera.bottom = -7.5;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    // Cool-warm rim/fill from left-back so brass catches rich specular highlights
    const fill = new THREE.DirectionalLight('#9ad8d8', 0.65);
    fill.position.set(-7, 6, -4);
    this.scene.add(fill);

    // Warm overhead bank chandelier PointLight (keeps total visible PointLights <= 2 for mobile!)
    const warmLamp = new THREE.PointLight('#ffba66', 11, 20, 2);
    warmLamp.position.set(0, 4.8, 1.8);
    this.scene.add(warmLamp);
    this.sconceLights.push(warmLamp);

    // Always-visible turquoise celebration wash light (intensity driven from 0 -> 28)
    this.turquoiseWashLight = new THREE.PointLight('#14f5d6', 0, 18, 2);
    this.turquoiseWashLight.position.set(0, 3.4, -0.8);
    this.scene.add(this.turquoiseWashLight);
  }

  private loadTexture(url: string, repeatX = 1, repeatY = 1): THREE.Texture {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    this.textures.push(tex);
    return tex;
  }

  private setupEnvironmentTextures(): void {
    const woodTex = this.loadTexture('assets/textures/wood_mahogany.jpg', 2, 1);
    const brassTex = this.loadTexture('assets/textures/brass_brushed.jpg', 2, 2);

    this.woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.45,
      metalness: 0.08,
    });

    this.brassMat = new THREE.MeshStandardMaterial({
      map: brassTex,
      color: new THREE.Color('#f4c96b'),
      roughness: 0.28,
      metalness: 0.86,
    });

    this.darkBronzeMat = new THREE.MeshStandardMaterial({
      map: brassTex,
      color: new THREE.Color('#6a4a2e'),
      roughness: 0.44,
      metalness: 0.78,
    });

    this.turqCoreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#14d8be'),
      emissive: new THREE.Color('#0bb8a2'),
      emissiveIntensity: 0.65,
      roughness: 0.24,
      metalness: 0.18,
    });

    // Procedural crisp 10-segment texture for Ten-rods
    const rodTex = this.createTenRodTexture();
    this.tenRodMat = new THREE.MeshStandardMaterial({
      map: rodTex,
      emissiveMap: rodTex,
      emissive: new THREE.Color('#0ec2ab'),
      emissiveIntensity: 0.48,
      roughness: 0.26,
      metalness: 0.32,
    });

    // Procedural crisp 10x10 grid texture for Hundred-flats
    const hunTex = this.createHundredGridTexture();
    this.hundredTopMat = new THREE.MeshStandardMaterial({
      map: hunTex,
      emissiveMap: hunTex,
      emissive: new THREE.Color('#0ec2ab'),
      emissiveIntensity: 0.48,
      roughness: 0.26,
      metalness: 0.30,
    });
  }

  private createTenRodTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#704914';
    ctx.fillRect(0, 0, 64, 512);
    const segH = 512 / 10;
    for (let i = 0; i < 10; i++) {
      const y = i * segH;
      ctx.fillStyle = '#14dbc2';
      ctx.fillRect(8, y + 5, 48, segH - 10);
      ctx.strokeStyle = '#e8b954';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, y + 5, 48, segH - 10);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }

  private createHundredGridTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#754e16';
    ctx.fillRect(0, 0, 512, 512);
    const pad = 16;
    const inner = 512 - pad * 2;
    const cell = inner / 10;
    for (let r = 0; r < 10; r++) {
      for (let col = 0; col < 10; col++) {
        const x = pad + col * cell;
        const y = pad + r * cell;
        ctx.fillStyle = '#14dbc2';
        ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
        ctx.strokeStyle = '#e8b954';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }

  private createPlaqueTexture(title: string, valueLabel: string): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    // Dark bronze background with brass border
    ctx.fillStyle = '#26180f';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#e5b856';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 500, 116);
    // Corner rivets
    ctx.fillStyle = '#f2cc6e';
    for (const [rx, ry] of [[24, 24], [488, 24], [24, 104], [488, 104]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe7a8';
    ctx.font = 'bold 42px "Spectral", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 48);
    ctx.fillStyle = '#33f2d6';
    ctx.font = 'bold 34px "SpaceMono", monospace';
    ctx.fillText(valueLabel, 256, 94);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }

  private createDigitDrumTexture(): THREE.CanvasTexture {
    // CylinderGeometry wraps U (horizontal X) around circumference and V (vertical Y) along axis.
    // After rotateZ(PI/2), axis is +X -> -X, so drawing digits horizontally along U rotated +90 deg
    // makes every digit stand upright facing +Z toward the player!
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext('2d')!;

    // Warm ivory band with brass edge trim along V (top & bottom of canvas = left & right rim of wheel)
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#9a6d26');
    grad.addColorStop(0.14, '#f8ebd0');
    grad.addColorStop(0.86, '#f8ebd0');
    grad.addColorStop(1, '#9a6d26');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);

    const step = 1024 / 10;
    for (let d = 0; d < 10; d++) {
      const cx = d * step + step * 0.5;
      // Brass divider line between digits
      ctx.strokeStyle = '#7d561d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(d * step, 14);
      ctx.lineTo(d * step, 242);
      ctx.stroke();

      // Draw upright digit rotated so it reads cleanly facing +Z on the horizontal wheel
      ctx.save();
      ctx.translate(cx, 128);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#201108';
      ctx.font = 'bold 92px "SpaceMono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(d), 0, 4);
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    this.textures.push(tex);
    return tex;
  }

  private buildBankInterior(): void {
    const floorTex = this.loadTexture('assets/textures/bank_floor.jpg', 5, 4);
    const wallTex = this.loadTexture('assets/textures/vault_wall.jpg', 4, 2);

    // Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 16),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.1 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Back wall (with dark vault alcove behind door)
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.55, metalness: 0.12 });
    const leftWallSeg = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.5, 0.5), wallMat);
    leftWallSeg.position.set(-5.3, 3.75, -3.9);
    leftWallSeg.receiveShadow = true;
    this.scene.add(leftWallSeg);

    const rightWallSeg = new THREE.Mesh(new THREE.BoxGeometry(7.2, 7.5, 0.5), wallMat);
    rightWallSeg.position.set(5.3, 3.75, -3.9);
    rightWallSeg.receiveShadow = true;
    this.scene.add(rightWallSeg);

    const topWallSeg = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.8, 0.5), wallMat);
    topWallSeg.position.set(0, 5.65, -3.9);
    topWallSeg.receiveShadow = true;
    this.scene.add(topWallSeg);

    // Side walls for warm enclosed isometric room
    const sideWallL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.5, 14), wallMat);
    sideWallL.position.set(-8.6, 3.75, 2.5);
    sideWallL.receiveShadow = true;
    this.scene.add(sideWallL);

    // Brass chair-rail moldings
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.62), this.brassMat);
    trimL.position.set(-5.3, 2.4, -3.85);
    this.scene.add(trimL);
    const trimR = trimL.clone();
    trimR.position.x = 5.3;
    this.scene.add(trimR);

    // Recessed Golden Treasure Chamber behind Vault Door
    const alcoveBack = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 4.2, 0.3),
      new THREE.MeshStandardMaterial({
        color: '#4e3315',
        emissive: '#9c6414',
        emissiveIntensity: 0.55,
        roughness: 0.4,
        metalness: 0.7,
      })
    );
    alcoveBack.position.set(0, 2.1, -5.6);
    this.scene.add(alcoveBack);

    // Stacked gold bullion bars inside the vault chamber
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#ffd652',
      emissive: '#ffaa18',
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.95,
    });
    const barGeo = new THREE.BoxGeometry(0.65, 0.24, 0.32);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4 - row; col++) {
        const bar = new THREE.Mesh(barGeo, goldMat);
        bar.position.set((col - (3 - row) * 0.5) * 0.72, 0.32 + row * 0.25, -4.85);
        this.scene.add(bar);
      }
    }

    // Steam pipes flanking the vault door (vent steam on mistake / unlock)
    for (const sx of [-2.45, 2.45]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 5.2, 16), this.darkBronzeMat);
      pipe.position.set(sx, 2.6, -3.45);
      pipe.castShadow = true;
      this.scene.add(pipe);

      // Nozzle pointing forward-downward
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.38, 16), this.brassMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(sx, 2.35, -3.22);
      this.scene.add(nozzle);

      // Brass pressure gauge ring
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.04, 10, 18), this.brassMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(sx, 3.2, -3.45);
      this.scene.add(collar);
    }

    // Warm wall gas lamps
    const lampGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff2cc',
      emissive: '#ffb84d',
      emissiveIntensity: 2.0,
      roughness: 0.15,
    });
    for (const sx of [-4.2, 4.2]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.35), this.darkBronzeMat);
      bracket.position.set(sx, 3.55, -3.55);
      this.scene.add(bracket);

      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), lampGlowMat);
      globe.position.set(sx, 3.82, -3.38);
      this.scene.add(globe);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 16), this.brassMat);
      cap.position.set(sx, 4.06, -3.38);
      this.scene.add(cap);
    }
  }

  private buildSortingTable(): void {
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0, TABLE_Z);

    // Main mahogany tabletop slab
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 3.2), this.woodMat);
    topSlab.position.set(0, TABLE_Y - 0.11, 0);
    topSlab.castShadow = true;
    topSlab.receiveShadow = true;
    tableGroup.add(topSlab);

    // Brass perimeter edge rails
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(6.72, 0.26, 0.10), this.brassMat);
    frontRail.position.set(0, TABLE_Y - 0.10, 1.62);
    tableGroup.add(frontRail);

    const backRail = frontRail.clone();
    backRail.position.z = -1.62;
    tableGroup.add(backRail);

    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.26, 3.34), this.brassMat);
    leftRail.position.set(-3.32, TABLE_Y - 0.10, 0);
    tableGroup.add(leftRail);

    const rightRail = leftRail.clone();
    rightRail.position.x = 3.32;
    tableGroup.add(rightRail);

    // 4 Sturdy Legs with brass feet
    const legGeo = new THREE.CylinderGeometry(0.14, 0.11, TABLE_Y - 0.18, 14);
    const footGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.16, 14);
    for (const [lx, lz] of [[-2.95, -1.25], [2.95, -1.25], [-2.95, 1.25], [2.95, 1.25]]) {
      const leg = new THREE.Mesh(legGeo, this.woodMat);
      leg.position.set(lx, (TABLE_Y - 0.18) * 0.5, lz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      tableGroup.add(leg);

      const foot = new THREE.Mesh(footGeo, this.brassMat);
      foot.position.set(lx, 0.08, lz);
      tableGroup.add(foot);
    }

    // Three place-value sorting trays (Hundreds, Tens, Ones)
    const trayConfigs: Array<{ key: BlockType; title: string; value: string }> = [
      { key: 'hundred', title: 'HUNDREDS', value: '100' },
      { key: 'ten', title: 'TENS', value: '10' },
      { key: 'one', title: 'ONES', value: '1' },
    ];

    const trayFeltMat = new THREE.MeshStandardMaterial({
      color: '#173836',
      roughness: 0.82,
      metalness: 0.05,
    });

    for (const cfg of trayConfigs) {
      const tx = TRAY_X[cfg.key];

      // Inset dark teal velvet/felt mat for high contrast under glowing turquoise blocks
      const felt = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.03, 2.35), trayFeltMat);
      felt.position.set(tx, TABLE_Y + 0.015, -0.05);
      felt.receiveShadow = true;
      tableGroup.add(felt);

      // Brass tray border bars
      const bTop = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.06, 0.07), this.brassMat);
      bTop.position.set(tx, TABLE_Y + 0.03, -1.23);
      tableGroup.add(bTop);
      const bBot = bTop.clone();
      bBot.position.z = 1.13;
      tableGroup.add(bBot);

      const bSideL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 2.42), this.brassMat);
      bSideL.position.set(tx - 0.92, TABLE_Y + 0.03, -0.05);
      tableGroup.add(bSideL);
      const bSideR = bSideL.clone();
      bSideR.position.x = tx + 0.92;
      tableGroup.add(bSideR);

      // Front brass label plaque
      const plaqueTex = this.createPlaqueTexture(cfg.title, cfg.value);
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(1.62, 0.36),
        new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35, metalness: 0.3 })
      );
      plaque.rotation.x = -Math.PI * 0.40;
      plaque.position.set(tx, TABLE_Y + 0.05, 1.38);
      tableGroup.add(plaque);

      // Subtle glowing turquoise hover/selection highlight frame
      const hlMat = new THREE.MeshBasicMaterial({
        color: '#22ffe0',
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const hl = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 2.44), hlMat);
      hl.rotation.x = -Math.PI / 2;
      hl.position.set(tx, TABLE_Y + 0.035, TABLE_Z - 0.05);
      this.scene.add(hl);
      this.trayHighlightRings[cfg.key] = hl;

      // Invisible raycast hit plane for reliable click/drag
      const hitPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.98, 2.75),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitPlane.rotation.x = -Math.PI / 2;
      hitPlane.position.set(tx, TABLE_Y + 0.05, TABLE_Z);
      this.scene.add(hitPlane);
      this.trayHitPlanes.push({ tray: cfg.key, mesh: hitPlane });
    }

    this.scene.add(tableGroup);

    // Block container groups
    this.scene.add(this.blockGroups.hundred);
    this.scene.add(this.blockGroups.ten);
    this.scene.add(this.blockGroups.one);

    // Drag guide beam
    this.dragBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1, 10),
      new THREE.MeshBasicMaterial({ color: '#32ffe6', transparent: true, opacity: 0.7 })
    );
    this.dragBeam.visible = false;
    this.scene.add(this.dragBeam);
  }

  private buildDigitWheels(): void {
    // Riveted brass digit-wheel housing mounted right above the vault door
    const housing = new THREE.Group();
    housing.position.set(0, 4.45, -3.28);

    const boxBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.25, 0.72), this.darkBronzeMat);
    boxBack.castShadow = true;
    housing.add(boxBack);

    const brassTrimTop = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.14, 0.84), this.brassMat);
    brassTrimTop.position.y = 0.64;
    housing.add(brassTrimTop);

    const brassTrimBot = brassTrimTop.clone();
    brassTrimBot.position.y = -0.64;
    housing.add(brassTrimBot);

    // Turquoise glowing indicator bar across center of the 3 wheels
    const pointerL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), this.turqCoreMat);
    pointerL.rotation.z = -Math.PI / 2;
    pointerL.position.set(-1.62, 0, 0.44);
    housing.add(pointerL);

    const pointerR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), this.turqCoreMat);
    pointerR.rotation.z = Math.PI / 2;
    pointerR.position.set(1.62, 0, 0.44);
    housing.add(pointerR);

    const drumTex = this.createDigitDrumTexture();
    const drumMat = new THREE.MeshStandardMaterial({
      map: drumTex,
      roughness: 0.35,
      metalness: 0.15,
    });
    const sideCapMat = this.brassMat;

    // 3 spinning wheels: Hundreds (-0.95), Tens (0), Ones (+0.95)
    const wheelGeo = new THREE.CylinderGeometry(0.50, 0.50, 0.76, 30, 1, false);
    wheelGeo.rotateZ(Math.PI / 2); // cylinder axis along X so rotating around X spins digits vertically!

    const xs = [-0.96, 0, 0.96];
    for (let i = 0; i < 3; i++) {
      const wheel = new THREE.Mesh(wheelGeo, [drumMat, sideCapMat, sideCapMat]);
      wheel.position.set(xs[i], 0, 0.12);
      housing.add(wheel);
      this.digitWheels.push(wheel);

      // Divider ring between wheels
      if (i < 2) {
        const div = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.16, 0.82), this.brassMat);
        div.position.set(xs[i] + 0.48, 0, 0.06);
        housing.add(div);
      }
    }

    this.scene.add(housing);
    this.setDigitTarget(0, true);
  }

  private createOneBlockMesh(): THREE.Group {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), this.brassMat);
    frame.position.y = 0.125;
    frame.castShadow = true;
    frame.receiveShadow = true;
    g.add(frame);

    const core = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.27, 0.20), this.turqCoreMat);
    core.position.y = 0.135;
    g.add(core);

    const coreX = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.20, 0.20), this.turqCoreMat);
    coreX.position.y = 0.125;
    g.add(coreX);

    const coreZ = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.27), this.turqCoreMat);
    coreZ.position.y = 0.125;
    g.add(coreZ);
    return g;
  }

  private createTenRodMesh(): THREE.Group {
    const g = new THREE.Group();
    // Main segmented rod lying along Z (length 1.56)
    const rod = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.17, 1.54),
      [this.tenRodMat, this.tenRodMat, this.tenRodMat, this.tenRodMat, this.brassMat, this.brassMat]
    );
    rod.position.y = 0.085;
    rod.castShadow = true;
    rod.receiveShadow = true;
    g.add(rod);

    // Brass end clasps
    const capGeo = new THREE.BoxGeometry(0.19, 0.19, 0.08);
    const capF = new THREE.Mesh(capGeo, this.brassMat);
    capF.position.set(0, 0.095, 0.78);
    g.add(capF);
    const capB = capF.clone();
    capB.position.z = -0.78;
    g.add(capB);
    return g;
  }

  private createHundredFlatMesh(): THREE.Group {
    const g = new THREE.Group();
    // Outer brass rim frame
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.13, 1.42),
      [this.brassMat, this.brassMat, this.hundredTopMat, this.brassMat, this.brassMat, this.brassMat]
    );
    plate.position.y = 0.065;
    plate.castShadow = true;
    plate.receiveShadow = true;
    g.add(plate);
    return g;
  }

  private buildBlockPools(): void {
    for (let i = 0; i < 12; i++) {
      const m = this.createHundredFlatMesh();
      m.visible = false;
      this.blockGroups.hundred.add(m);
      this.blockPools.hundred.push(m);
    }
    for (let i = 0; i < 24; i++) {
      const m = this.createTenRodMesh();
      m.visible = false;
      this.blockGroups.ten.add(m);
      this.blockPools.ten.push(m);
    }
    for (let i = 0; i < 30; i++) {
      const m = this.createOneBlockMesh();
      m.visible = false;
      this.blockGroups.one.add(m);
      this.blockPools.one.push(m);
    }
  }

  private buildVfxPools(): void {
    // 14 pooled flying blocks for bundle / break-apart arcs
    const flyGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(flyGeo, this.turqCoreMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.flyingBlocks.push({
        mesh,
        active: false,
        t: 0,
        duration: 0.45,
        start: new THREE.Vector3(),
        end: new THREE.Vector3(),
        arcHeight: 1.0,
      });
    }

    // 32 pooled steam puffs
    const steamGeo = new THREE.SphereGeometry(0.22, 10, 8);
    const steamMat = new THREE.MeshStandardMaterial({
      color: '#f5efe6',
      transparent: true,
      opacity: 0.65,
      roughness: 0.95,
      depthWrite: false,
    });
    for (let i = 0; i < 32; i++) {
      const mesh = new THREE.Mesh(steamGeo, steamMat.clone());
      mesh.visible = false;
      this.scene.add(mesh);
      this.steamPuffs.push({
        mesh,
        active: false,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1.0,
        baseScale: 1.0,
      });
    }

    // Turquoise expanding pulse ring on tabletop
    this.pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.55, 32),
      new THREE.MeshBasicMaterial({
        color: '#20ffe0',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.position.set(0, TABLE_Y + 0.06, TABLE_Z);
    this.pulseRing.visible = false;
    this.scene.add(this.pulseRing);
  }

  private async loadGlbModels(): Promise<void> {
    const loader = new GLTFLoader();
    const [doorGltf, keeperGltf, tongsGltf, springGltf, cogGltf] = await Promise.all([
      loader.loadAsync('assets/models/vault_door.glb'),
      loader.loadAsync('assets/models/vault_keeper.glb'),
      loader.loadAsync('assets/models/brass_tongs.glb'),
      loader.loadAsync('assets/models/spring_assistant.glb'),
      loader.loadAsync('assets/models/brass_cog.glb'),
    ]);

    const enableShadows = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    };

    // 1. Vault Door
    this.vaultDoorRoot = doorGltf.scene;
    enableShadows(this.vaultDoorRoot);
    this.vaultDoorRoot.position.set(0, 0.04, -3.55);
    this.doorHinge = this.vaultDoorRoot.getObjectByName('DoorHinge') ?? null;
    this.lockWheel = this.vaultDoorRoot.getObjectByName('LockWheel') ?? null;
    this.scene.add(this.vaultDoorRoot);

    // 2. Clockwork Vault Keeper standing attentively behind left-center of sorting table
    this.keeperRoot = keeperGltf.scene;
    enableShadows(this.keeperRoot);
    this.keeperRoot.scale.setScalar(1.22);
    this.keeperRoot.position.set(-2.55, 0.0, -1.65);
    this.keeperRoot.rotation.y = 0.28;
    this.keeperHead = this.keeperRoot.getObjectByName('HeadPivot') ?? null;
    this.keeperArmL = this.keeperRoot.getObjectByName('ArmLeftPivot') ?? null;
    this.keeperArmR = this.keeperRoot.getObjectByName('ArmRightPivot') ?? null;
    this.keeperChestGear = this.keeperRoot.getObjectByName('ChestGear') ?? null;
    this.scene.add(this.keeperRoot);

    // 3. Brass Tongs cursor tool hovering over the sorting table
    this.tongsRoot = tongsGltf.scene;
    enableShadows(this.tongsRoot);
    this.tongsRoot.scale.setScalar(0.88);
    this.tongsRoot.position.copy(this.tongsTargetPos);
    this.tongsArmL = this.tongsRoot.getObjectByName('ArmLeftPivot') ?? null;
    this.tongsArmR = this.tongsRoot.getObjectByName('ArmRightPivot') ?? null;
    this.scene.add(this.tongsRoot);

    // 4. Mechanical Spring Assistant tucked on right side of table
    this.springRoot = springGltf.scene;
    enableShadows(this.springRoot);
    this.springRoot.scale.set(1.15, 0.15, 1.15);
    this.springRoot.position.set(3.45, TABLE_Y - 0.12, TABLE_Z + 0.15);
    this.springRoot.visible = false;
    this.scene.add(this.springRoot);

    // 5. Decorative rotating wall cogs + 36 pooled firework cogs
    const cogBase = cogGltf.scene;
    enableShadows(cogBase);

    const wallCogSpecs = [
      { x: -3.25, y: 4.15, z: -3.55, s: 1.35 },
      { x: -4.15, y: 3.15, z: -3.55, s: 0.95 },
      { x: 3.25, y: 4.15, z: -3.55, s: 1.35 },
      { x: 4.15, y: 3.15, z: -3.55, s: 0.95 },
    ];
    for (const sp of wallCogSpecs) {
      const c = cogBase.clone(true);
      c.rotation.x = Math.PI / 2;
      c.scale.setScalar(sp.s);
      c.position.set(sp.x, sp.y, sp.z);
      this.scene.add(c);
      this.decorCogs.push(c);
    }

    for (let i = 0; i < 36; i++) {
      const c = cogBase.clone(true);
      c.scale.setScalar(0.32 + (i % 3) * 0.10);
      c.visible = false;
      this.scene.add(c);
      this.cogParticles.push({
        obj: c,
        active: false,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        life: 0,
        maxLife: 1.8,
      });
    }
  }

  // --- Public gameplay visual sync methods ---

  syncBlocks(counts: BlockCounts): void {
    this.currentCounts = { ...counts };

    // Hundreds: neatly stacked flat plates in left tray
    const hMax = Math.min(counts.hundreds, this.blockPools.hundred.length);
    for (let i = 0; i < this.blockPools.hundred.length; i++) {
      const m = this.blockPools.hundred[i];
      if (i < hMax) {
        m.visible = true;
        // Stack vertically with slight alternating offset for tactile depth
        const stackIdx = i;
        const jitterX = (stackIdx % 2 === 0 ? -0.02 : 0.02);
        const jitterZ = (stackIdx % 3 === 0 ? -0.02 : 0.02);
        m.position.set(
          TRAY_X.hundred + jitterX,
          TABLE_Y + 0.035 + stackIdx * 0.145,
          TABLE_Z - 0.05 + jitterZ
        );
      } else {
        m.visible = false;
      }
    }

    // Tens: rows of 5 rods (up to 4 layers high, neatly visible)
    const tMax = Math.min(counts.tens, this.blockPools.ten.length);
    for (let i = 0; i < this.blockPools.ten.length; i++) {
      const m = this.blockPools.ten[i];
      if (i < tMax) {
        m.visible = true;
        const col = i % 5;
        const layer = Math.floor(i / 5);
        const xOff = (col - 2) * 0.31;
        const yOff = TABLE_Y + 0.035 + layer * 0.19;
        const zOff = TABLE_Z - 0.05 + (layer % 2 === 1 ? 0.04 : 0);
        m.position.set(TRAY_X.ten + xOff, yOff, zOff);
      } else {
        m.visible = false;
      }
    }

    // Ones: crisp 5-wide grid (rows of 5 so 10 Ones clearly form 2 full rows!)
    const oMax = Math.min(counts.ones, this.blockPools.one.length);
    for (let i = 0; i < this.blockPools.one.length; i++) {
      const m = this.blockPools.one[i];
      if (i < oMax) {
        m.visible = true;
        const col = i % 5;
        const row = Math.floor(i / 5) % 5;
        const layer = Math.floor(i / 25);
        const xOff = (col - 2) * 0.33;
        const zOff = (row - 2) * 0.38;
        const yOff = TABLE_Y + 0.035 + layer * 0.27;
        m.position.set(TRAY_X.one + xOff, yOff, TABLE_Z - 0.05 + zOff);
      } else {
        m.visible = false;
      }
    }

    const total = counts.hundreds * 100 + counts.tens * 10 + counts.ones;
    this.setDigitTarget(total, false);
  }

  setDigitTarget(value: number, instant = false): void {
    const clamped = Math.max(0, Math.min(999, Math.floor(value)));
    const h = Math.floor(clamped / 100);
    const t = Math.floor((clamped % 100) / 10);
    const o = clamped % 10;
    const digits = [h, t, o];
    const step = (Math.PI * 2) / 10;

    for (let i = 0; i < 3; i++) {
      // Align digit d (centered at u = (d + 0.5)/10) to face +Z directly toward the camera
      const target = (digits[i] + 0.5) * step;
      this.wheelAngleTarget[i] = target;
      if (instant) {
        this.wheelAngleCurrent[i] = target;
        if (this.digitWheels[i]) {
          this.digitWheels[i].rotation.x = target;
        }
      }
    }
  }

  triggerBlockAction(tray: BlockType): void {
    this.tongsTargetPos.set(TRAY_X[tray], TABLE_Y + 0.78, TABLE_Z);
    this.tongsClampTimer = 0.22;
    this.keeperActionTimer = 0.35;
  }

  triggerBundleEffect(from: 'one' | 'ten'): void {
    const to: BlockType = from === 'one' ? 'ten' : 'hundred';
    const startX = TRAY_X[from];
    const endX = TRAY_X[to];
    let launched = 0;
    for (const fb of this.flyingBlocks) {
      if (launched >= 10) break;
      fb.active = true;
      fb.t = -launched * 0.025;
      fb.duration = 0.38;
      fb.start.set(startX + ((launched % 5) - 2) * 0.26, TABLE_Y + 0.18, TABLE_Z + (launched >= 5 ? 0.3 : -0.3));
      fb.end.set(endX, TABLE_Y + 0.25, TABLE_Z);
      fb.arcHeight = 0.95 + (launched % 3) * 0.18;
      fb.mesh.scale.setScalar(from === 'one' ? 0.9 : 1.3);
      fb.mesh.visible = true;
      launched++;
    }
    this.triggerPulseRing(endX, TABLE_Z);
    this.triggerBlockAction(to);
    this.turquoiseWashIntensity = Math.max(this.turquoiseWashIntensity, 10);
  }

  triggerBreakEffect(from: 'ten' | 'hundred'): void {
    const to: BlockType = from === 'hundred' ? 'ten' : 'one';
    const startX = TRAY_X[from];
    const endX = TRAY_X[to];
    let launched = 0;
    for (const fb of this.flyingBlocks) {
      if (launched >= 10) break;
      fb.active = true;
      fb.t = -launched * 0.02;
      fb.duration = 0.36;
      fb.start.set(startX, TABLE_Y + 0.25, TABLE_Z);
      fb.end.set(endX + ((launched % 5) - 2) * 0.28, TABLE_Y + 0.18, TABLE_Z + (launched >= 5 ? 0.3 : -0.3));
      fb.arcHeight = 0.85 + (launched % 3) * 0.15;
      fb.mesh.scale.setScalar(to === 'one' ? 0.85 : 1.25);
      fb.mesh.visible = true;
      launched++;
    }
    this.triggerPulseRing(endX, TABLE_Z);
    this.triggerBlockAction(to);
  }

  triggerVaultUnlock(): void {
    this.doorOpenTarget = 1.0;
    this.wheelSpinBoost = 12.0;
    this.turquoiseWashIntensity = 30.0;
    this.keeperActionTimer = 1.2;
    this.spawnSteamBurst(14);
    this.spawnCogFireworks();
    this.triggerPulseRing(0, TABLE_Z);
  }

  resetVaultDoor(): void {
    this.doorOpenTarget = 0.0;
  }

  triggerMistakeEffects(): void {
    this.spawnSteamBurst(24);
    this.springAnimTime = 0;
    if (this.springRoot) {
      this.springRoot.visible = true;
    }
  }

  private triggerPulseRing(x: number, z: number): void {
    this.pulseRing.position.set(x, TABLE_Y + 0.06, z);
    this.pulseRing.scale.setScalar(0.5);
    this.pulseRing.visible = true;
    this.pulseRingTimer = 0.55;
  }

  private spawnSteamBurst(count: number): void {
    let spawned = 0;
    for (const p of this.steamPuffs) {
      if (spawned >= count) break;
      if (p.active) continue;
      const side = spawned % 2 === 0 ? -1 : 1;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.85 + (spawned % 5) * 0.14;
      p.baseScale = 0.65 + (spawned % 4) * 0.22;
      p.mesh.position.set(side * 2.45, 2.32, -3.05);
      p.vel.set(
        side * (0.4 + ((spawned * 37) % 10) * 0.08),
        0.55 + ((spawned * 19) % 10) * 0.09,
        1.65 + ((spawned * 23) % 10) * 0.14
      );
      p.mesh.scale.setScalar(0.35);
      p.mesh.visible = true;
      spawned++;
    }
  }

  private spawnCogFireworks(): void {
    for (let i = 0; i < this.cogParticles.length; i++) {
      const cp = this.cogParticles[i];
      cp.active = true;
      cp.life = 0;
      cp.maxLife = 1.6 + (i % 5) * 0.22;
      cp.obj.position.set(
        ((i % 7) - 3) * 0.35,
        2.1 + (i % 4) * 0.25,
        -2.85
      );
      const ang = (i / this.cogParticles.length) * Math.PI * 2;
      const spd = 2.2 + (i % 5) * 0.65;
      cp.vel.set(
        Math.cos(ang) * spd,
        3.8 + (i % 6) * 0.75,
        1.8 + Math.sin(ang) * 1.4
      );
      cp.rotVel.set(4 + (i % 4) * 2, 5 + (i % 3) * 2, 6 + (i % 5) * 2);
      cp.obj.visible = true;
    }
  }

  // --- Pointer Interaction ---

  private raycastTray(clientX: number, clientY: number): { tray: BlockType | null; point: THREE.Vector3 | null } {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObjects(this.trayHitPlanes.map((t) => t.mesh), false);
    const planeHit = this.raycaster.ray.intersectPlane(this.tablePlane, this.rayIntersectPt)
      ? this.rayIntersectPt.clone()
      : null;

    if (hits.length > 0) {
      const hitObj = hits[0].object;
      const found = this.trayHitPlanes.find((t) => t.mesh === hitObj);
      return { tray: found ? found.tray : null, point: hits[0].point };
    }
    return { tray: null, point: planeHit };
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.inputEnabled) return;
    const { tray, point } = this.raycastTray(e.clientX, e.clientY);
    this.hoveredTray = tray;

    if (point) {
      const cx = THREE.MathUtils.clamp(point.x, -3.1, 3.1);
      const cz = THREE.MathUtils.clamp(point.z, TABLE_Z - 1.3, TABLE_Z + 1.3);
      this.tongsTargetPos.set(cx, TABLE_Y + (this.dragActive ? 0.95 : 0.78), cz);
    }

    if (this.dragFromTray) {
      const dx = e.clientX - this.dragStartClient.x;
      const dy = e.clientY - this.dragStartClient.y;
      if (Math.hypot(dx, dy) > 16) {
        this.dragActive = true;
      }
    }

    if (this.dragActive && this.dragFromTray && point) {
      const start = new THREE.Vector3(TRAY_X[this.dragFromTray], TABLE_Y + 0.35, TABLE_Z);
      const end = new THREE.Vector3(
        THREE.MathUtils.clamp(point.x, -3.5, 3.5),
        TABLE_Y + 0.35,
        THREE.MathUtils.clamp(point.z, TABLE_Z - 1.5, TABLE_Z + 1.8)
      );
      const dir = end.clone().sub(start);
      const len = dir.length();
      if (len > 0.1) {
        this.dragBeam.visible = true;
        this.dragBeam.position.copy(start).addScaledVector(dir, 0.5);
        this.dragBeam.scale.set(1, len, 1);
        this.dragBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      }
    } else {
      this.dragBeam.visible = false;
    }
  }

  private handlePointerDown(e: PointerEvent): void {
    if (!this.inputEnabled) return;
    if (e.button !== 0) return;
    const { tray } = this.raycastTray(e.clientX, e.clientY);
    if (tray) {
      this.dragFromTray = tray;
      this.dragActive = false;
      this.dragStartClient = { x: e.clientX, y: e.clientY };
      this.selectedTray = tray;
      this.tongsClampTimer = 0.25;
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.inputEnabled || !this.dragFromTray) return;
    const from = this.dragFromTray;
    const wasDrag = this.dragActive;
    this.dragFromTray = null;
    this.dragActive = false;
    this.dragBeam.visible = false;

    const { tray, point } = this.raycastTray(e.clientX, e.clientY);
    if (!wasDrag) {
      this.callbacks.onTrayClick(from);
      return;
    }

    if (tray && tray !== from) {
      this.callbacks.onDragTransfer(from, tray);
    } else if (!tray && point && (Math.abs(point.x) > 3.2 || point.z > TABLE_Z + 1.45)) {
      this.callbacks.onDragTransfer(from, 'off');
    }
  }

  // --- Frame Update & Rendering ---

  update(dt: number): void {
    if (this.disposed) return;
    this.elapsed += dt;

    // 1. Decorative wall gears rotate steadily
    for (let i = 0; i < this.decorCogs.length; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      this.decorCogs[i].rotation.y += dir * dt * 0.45;
    }

    // 2. Mechanical digit wheels smoothly spring toward target angle
    for (let i = 0; i < 3; i++) {
      const w = this.digitWheels[i];
      if (!w) continue;
      const diff = this.wheelAngleTarget[i] - this.wheelAngleCurrent[i];
      this.wheelAngleCurrent[i] += diff * Math.min(1, dt * 11.5);
      w.rotation.x = this.wheelAngleCurrent[i];
    }

    // 3. Vault door opening & locking wheel spin
    this.doorOpenCurrent += (this.doorOpenTarget - this.doorOpenCurrent) * Math.min(1, dt * 3.2);
    if (this.doorHinge) {
      this.doorHinge.rotation.y = this.doorOpenCurrent * 1.45;
    }
    if (this.lockWheel) {
      this.wheelSpinBoost = Math.max(0, this.wheelSpinBoost - dt * 6.5);
      this.lockWheel.rotation.z += (0.15 + this.wheelSpinBoost) * dt;
    }

    // 4. Turquoise celebration wash light & warm sconce flicker
    this.turquoiseWashIntensity = Math.max(0, this.turquoiseWashIntensity - dt * 10.5);
    this.turquoiseWashLight.intensity = this.turquoiseWashIntensity;
    for (let i = 0; i < this.sconceLights.length; i++) {
      this.sconceLights[i].intensity = 11.5 + Math.sin(this.elapsed * 5.2 + i * 2.1) * 0.9;
    }

    // 5. Clockwork Vault Keeper animation
    if (this.keeperRoot) {
      this.keeperRoot.position.y = Math.sin(this.elapsed * 2.2) * 0.035;
      if (this.keeperChestGear) {
        this.keeperChestGear.rotation.z += dt * (1.2 + (this.keeperActionTimer > 0 ? 4.0 : 0));
      }
      if (this.keeperHead) {
        const lookYaw = THREE.MathUtils.clamp((this.tongsTargetPos.x + 2.55) * 0.14 - 0.35, -0.55, 0.55);
        this.keeperHead.rotation.y += (lookYaw - this.keeperHead.rotation.y) * Math.min(1, dt * 6);
      }
      if (this.keeperActionTimer > 0) {
        this.keeperActionTimer = Math.max(0, this.keeperActionTimer - dt);
        const wave = Math.sin(this.keeperActionTimer * 18) * 0.25;
        if (this.keeperArmL) this.keeperArmL.rotation.x = -0.35 + wave;
        if (this.keeperArmR) this.keeperArmR.rotation.x = -0.35 - wave;
      } else {
        if (this.keeperArmL) this.keeperArmL.rotation.x *= 0.9;
        if (this.keeperArmR) this.keeperArmR.rotation.x *= 0.9;
      }
    }

    // 6. Brass Tongs cursor smoothing & clamp animation
    if (this.tongsRoot) {
      this.tongsRoot.position.lerp(this.tongsTargetPos, Math.min(1, dt * 14));
      this.tongsRoot.position.y += Math.sin(this.elapsed * 3.4) * 0.012;
      this.tongsClampTimer = Math.max(0, this.tongsClampTimer - dt);
      const clamp = (this.tongsClampTimer > 0 || this.dragActive) ? 0.22 : 0.0;
      if (this.tongsArmL) this.tongsArmL.rotation.z = -clamp;
      if (this.tongsArmR) this.tongsArmR.rotation.z = clamp;
    }

    // 7. Tray highlight glow
    for (const key of ['hundred', 'ten', 'one'] as BlockType[]) {
      const ring = this.trayHighlightRings[key];
      const mat = ring.material as THREE.MeshBasicMaterial;
      const isActive = this.hoveredTray === key || this.selectedTray === key;
      const targetOp = isActive ? 0.18 : 0.0;
      mat.opacity += (targetOp - mat.opacity) * Math.min(1, dt * 10);
    }

    // 8. Spring Assistant pop-out & sweep animation (3.0s mistake duration)
    if (this.springAnimTime >= 0 && this.springRoot) {
      this.springAnimTime += dt;
      const t = this.springAnimTime;
      if (t < 2.8) {
        // Springy boing pop-up + sweeping rotation across table
        const pop = Math.min(1, t * 4.5);
        const bounce = 1 + Math.sin(t * 18) * Math.exp(-t * 2.5) * 0.28;
        this.springRoot.scale.set(1.15, Math.max(0.15, pop * bounce * 1.15), 1.15);
        this.springRoot.rotation.y = Math.sin(t * 7.5) * 0.65;
      } else if (t < 3.15) {
        const retract = Math.max(0.12, 1 - (t - 2.8) / 0.35);
        this.springRoot.scale.set(1.15, retract * 1.15, 1.15);
        this.springRoot.rotation.y *= 0.85;
      } else {
        this.springAnimTime = -1;
        this.springRoot.visible = false;
      }
    }

    // 9. Flying regrouping blocks
    for (const fb of this.flyingBlocks) {
      if (!fb.active) continue;
      fb.t += dt;
      if (fb.t < 0) continue;
      const u = Math.min(1, fb.t / fb.duration);
      fb.mesh.position.lerpVectors(fb.start, fb.end, u);
      fb.mesh.position.y += Math.sin(u * Math.PI) * fb.arcHeight;
      fb.mesh.rotation.y += dt * 8;
      if (u >= 1) {
        fb.active = false;
        fb.mesh.visible = false;
      }
    }

    // 10. Brass Cog Fireworks
    for (const cp of this.cogParticles) {
      if (!cp.active) continue;
      cp.life += dt;
      cp.vel.y -= 7.8 * dt;
      cp.obj.position.addScaledVector(cp.vel, dt);
      cp.obj.rotation.x += cp.rotVel.x * dt;
      cp.obj.rotation.y += cp.rotVel.y * dt;
      cp.obj.rotation.z += cp.rotVel.z * dt;
      if (cp.life >= cp.maxLife || cp.obj.position.y < 0.05) {
        cp.active = false;
        cp.obj.visible = false;
      }
    }

    // 11. Steam Puffs
    for (const p of this.steamPuffs) {
      if (!p.active) continue;
      p.life += dt;
      const u = p.life / p.maxLife;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(0.96);
      const sc = p.baseScale * (0.45 + u * 1.9);
      p.mesh.scale.setScalar(sc);
      const mat = p.mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.max(0, (1 - u) * 0.62);
      if (u >= 1) {
        p.active = false;
        p.mesh.visible = false;
      }
    }

    // 12. Tabletop turquoise pulse ring
    if (this.pulseRingTimer > 0) {
      this.pulseRingTimer = Math.max(0, this.pulseRingTimer - dt);
      const u = 1 - this.pulseRingTimer / 0.55;
      this.pulseRing.scale.setScalar(0.6 + u * 2.6);
      (this.pulseRing.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.75;
      if (this.pulseRingTimer <= 0) {
        this.pulseRing.visible = false;
      }
    }
  }

  render(): void {
    if (this.disposed) return;
    this.composer.render();
  }

  private updateCameraFraming(width: number, height: number): void {
    const aspect = Math.max(0.5, width / Math.max(1, height));
    this.camera.aspect = aspect;
    // Pull camera back gracefully on narrower viewports so the entire table & vault fit cleanly
    const pull = aspect < 1.35 ? 1.35 / aspect : 1.0;
    const dist = Math.min(1.55, pull);
    this.camera.position.set(0.0, 6.9 * dist, 11.6 * dist);
    this.camera.lookAt(0, 1.75, -0.55);
    this.camera.updateProjectionMatrix();
  }

  private handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
    this.updateCameraFraming(w, h);
  }

  dispose(): void {
    this.disposed = true;
    window.removeEventListener('resize', this.onResizeBound);
    this.canvas.removeEventListener('pointermove', this.onPointerMoveBound);
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.renderer.dispose();
  }
}
