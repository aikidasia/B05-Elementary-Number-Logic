import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { PuzzleMode } from './types';

export interface SharedTextures {
  beech: THREE.Texture;
  walnut: THREE.Texture;
  brass: THREE.Texture;
}

interface SparkleParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotSpeed: number;
  life: number;
  maxLife: number;
}

export class WorkshopScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly textures: SharedTextures;

  private readonly canvas: HTMLCanvasElement;
  private readonly dirLight: THREE.DirectionalLight;

  // Articulated GLB actors
  public artisanRoot: THREE.Object3D | null = null;
  private artisanHead: THREE.Object3D | null = null;
  private artisanLeftArm: THREE.Object3D | null = null;
  private artisanRightArm: THREE.Object3D | null = null;
  private artisanWindKey: THREE.Object3D | null = null;
  private artisanChestGear: THREE.Object3D | null = null;
  private artisanBaseY = 0;

  private mouseRoot: THREE.Object3D | null = null;
  private mouseKey: THREE.Object3D | null = null;
  private mouseWheels: THREE.Object3D[] = [];
  private mouseTimer = 2.0;
  private mouseActive = false;
  private mouseProgress = 0;
  private mouseDir = 1;

  private propsGears: Array<{ obj: THREE.Object3D; speed: number }> = [];
  private windingSpring: THREE.Mesh | null = null;

  // Camera framing targets (smooth lerp between 2D mosaic & 3D tower views)
  private camPosCurrent = new THREE.Vector3(0.4, 9.6, 8.6);
  private camPosTarget = new THREE.Vector3(0.4, 9.6, 8.6);
  private camLookCurrent = new THREE.Vector3(0.3, 0.2, 0.2);
  private camLookTarget = new THREE.Vector3(0.3, 0.2, 0.2);
  private currentMode: PuzzleMode = 'mosaic';

  // Celebration & Artisan mood
  private celebrateTimer = 0;
  private nodTimer = 0;
  private elapsed = 0;

  // Pooled celebration sparkles
  private sparkles: SparkleParticle[] = [];
  private sparkleGeo: THREE.OctahedronGeometry;
  private sparkleMats: THREE.MeshStandardMaterial[];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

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
    this.scene.background = new THREE.Color(0x3a2517);
    this.scene.fog = new THREE.Fog(0x3a2517, 22, 42);

    this.camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.2, 60);
    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);

    // Warm sunlit workshop lighting
    const hemi = new THREE.HemisphereLight(0xfff5e0, 0x6b4528, 1.55);
    this.scene.add(hemi);

    this.dirLight = new THREE.DirectionalLight(0xfff2d6, 2.4);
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
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);

    // Soft warm brass rim fill (constant light count!)
    const rimLight = new THREE.DirectionalLight(0xffd28a, 0.65);
    rimLight.position.set(-8, 6, -6);
    this.scene.add(rimLight);

    // Load shared PBR textures
    const texLoader = new THREE.TextureLoader();
    const loadTileTex = (url: string, rx: number, ry: number): THREE.Texture => {
      const t = texLoader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 4;
      return t;
    };
    this.textures = {
      beech: loadTileTex('assets/textures/beechwood_albedo.jpg', 2.5, 2.0),
      walnut: loadTileTex('assets/textures/walnut_albedo.jpg', 2.0, 2.0),
      brass: loadTileTex('assets/textures/brass_albedo.jpg', 1.5, 1.5),
    };

    this.buildWorkbench();

    // Pre-allocate sparkle particle pool (constant meshes for zero runtime allocation)
    this.sparkleGeo = new THREE.OctahedronGeometry(0.11, 0);
    this.sparkleMats = [
      new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xd99b1e, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0xb8292b, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0x4dabf7, emissive: 0x1c5ea8, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0x51cf66, emissive: 0x227a3e, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.2 }),
    ];
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(this.sparkleGeo, this.sparkleMats[i % this.sparkleMats.length]);
      m.visible = false;
      this.scene.add(m);
      this.sparkles.push({
        mesh: m,
        vel: new THREE.Vector3(),
        rotSpeed: 4,
        life: 0,
        maxLife: 1,
      });
    }

    this.handleResize();
  }

  private buildWorkbench(): void {
    const group = new THREE.Group();
    group.name = 'Workbench';

    // Main polished beechwood tabletop (top surface exactly at y = 0)
    const topMat = new THREE.MeshStandardMaterial({
      map: this.textures.beech,
      roughness: 0.44,
      metalness: 0.02,
    });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.7, 9.2), topMat);
    tableTop.position.set(0.3, -0.35, 0.2);
    tableTop.receiveShadow = true;
    tableTop.castShadow = true;
    group.add(tableTop);

    // Rich walnut perimeter trim rails
    const walnutMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut,
      roughness: 0.38,
      metalness: 0.04,
    });
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.95, 0.45), walnutMat);
    backRail.position.set(0.3, -0.18, -4.55);
    backRail.receiveShadow = true;
    backRail.castShadow = true;
    group.add(backRail);

    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.82, 0.35), walnutMat);
    frontRail.position.set(0.3, -0.34, 4.92);
    frontRail.receiveShadow = true;
    group.add(frontRail);

    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.86, 9.6), walnutMat);
    leftRail.position.set(-6.62, -0.32, 0.2);
    leftRail.receiveShadow = true;
    group.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.86, 9.6), walnutMat);
    rightRail.position.set(7.22, -0.32, 0.2);
    rightRail.receiveShadow = true;
    group.add(rightRail);

    // Back wooden workshop wall & shelf backdrop (gives cozy enclosed workshop feel)
    const wallMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut,
      color: 0x8f6241,
      roughness: 0.72,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 12, 0.4), wallMat);
    backWall.position.set(0.3, 4.2, -5.2);
    backWall.receiveShadow = true;
    group.add(backWall);

    // Inlaid brass ruler strip along the front edge of the workbench
    const brassMat = new THREE.MeshStandardMaterial({
      map: this.textures.brass,
      roughness: 0.28,
      metalness: 0.85,
    });
    const ruler = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.02, 0.24), brassMat);
    ruler.position.set(0.2, 0.01, 4.25);
    ruler.receiveShadow = true;
    group.add(ruler);

    // Brass corner plates
    for (const [cx, cz] of [[-6.1, -4.1], [6.7, -4.1], [-6.1, 4.4], [6.7, 4.4]]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.45), brassMat);
      cap.position.set(cx, 0.02, cz);
      group.add(cap);
    }

    // Playful coiled brass winding spring on the back-right corner
    const springPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const ang = t * Math.PI * 8;
      const r = 0.22;
      springPoints.push(new THREE.Vector3(Math.cos(ang) * r, t * 0.72, Math.sin(ang) * r));
    }
    const springCurve = new THREE.CatmullRomCurve3(springPoints);
    const springGeo = new THREE.TubeGeometry(springCurve, 44, 0.036, 8, false);
    this.windingSpring = new THREE.Mesh(springGeo, brassMat);
    this.windingSpring.position.set(5.4, 0.02, -3.2);
    this.windingSpring.castShadow = true;
    group.add(this.windingSpring);

    this.scene.add(group);
  }

  public async loadModels(): Promise<void> {
    const loader = new GLTFLoader();

    const loadOne = (url: string): Promise<THREE.Group | null> =>
      new Promise((resolve) => {
        loader.load(
          url,
          (gltf) => {
            gltf.scene.traverse((obj) => {
              if ((obj as THREE.Mesh).isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
              }
            });
            resolve(gltf.scene);
          },
          undefined,
          () => resolve(null)
        );
      });

    const [artisan, mouse, props] = await Promise.all([
      loadOne('assets/models/artisan.glb'),
      loadOne('assets/models/clockwork_mouse.glb'),
      loadOne('assets/models/workbench_props.glb'),
    ]);

    if (artisan) {
      artisan.scale.setScalar(1.45);
      const box = new THREE.Box3().setFromObject(artisan);
      artisan.position.set(-4.85, -box.min.y, -2.25);
      artisan.rotation.y = Math.PI + 0.52;
      this.artisanBaseY = artisan.position.y;
      this.artisanRoot = artisan;
      this.artisanHead = artisan.getObjectByName('HeadPivot') ?? null;
      this.artisanLeftArm = artisan.getObjectByName('LeftArmPivot') ?? null;
      this.artisanRightArm = artisan.getObjectByName('RightArmPivot') ?? null;
      this.artisanWindKey = artisan.getObjectByName('WindKeyPivot') ?? null;
      this.artisanChestGear = artisan.getObjectByName('ChestGear') ?? null;
      this.scene.add(artisan);
    }

    if (mouse) {
      mouse.scale.setScalar(0.95);
      const box = new THREE.Box3().setFromObject(mouse);
      mouse.position.set(-4.5, -box.min.y, -3.75);
      mouse.rotation.y = Math.PI / 2;
      this.mouseRoot = mouse;
      this.mouseKey = mouse.getObjectByName('MouseKeyPivot') ?? null;
      for (const wn of ['WheelFL', 'WheelFR', 'WheelBL', 'WheelBR']) {
        const w = mouse.getObjectByName(wn);
        if (w) this.mouseWheels.push(w);
      }
      this.scene.add(mouse);
    }

    if (props) {
      props.scale.setScalar(1.15);
      const box = new THREE.Box3().setFromObject(props);
      props.position.set(4.15, -box.min.y, -3.25);
      props.rotation.y = -0.2;
      const ga = props.getObjectByName('GearA');
      const gb = props.getObjectByName('GearB');
      const gc = props.getObjectByName('GearC');
      if (ga) this.propsGears.push({ obj: ga, speed: 0.75 });
      if (gb) this.propsGears.push({ obj: gb, speed: -1.125 });
      if (gc) this.propsGears.push({ obj: gc, speed: 0.9 });
      this.scene.add(props);
    }
  }

  public setModeCamera(mode: PuzzleMode): void {
    this.currentMode = mode;
    this.updateCameraTargets();
  }

  private updateCameraTargets(): void {
    const aspect = Math.max(0.5, this.camera.aspect);
    // Pull back slightly on narrower viewports so the full board + tray stay unobstructed
    const narrowBoost = aspect < 1.35 ? (1.35 - aspect) * 4.4 : 0;

    if (this.currentMode === 'mosaic') {
      this.camPosTarget.set(0.35, 10.6 + narrowBoost * 0.95, 7.2 + narrowBoost * 0.65);
      this.camLookTarget.set(0.35, 0.0, 0.25);
    } else {
      this.camPosTarget.set(0.55, 6.4 + narrowBoost * 0.65, 10.6 + narrowBoost * 0.95);
      this.camLookTarget.set(0.35, 1.35, 0.1);
    }
  }

  public handleResize(): void {
    const parent = this.canvas.parentElement;
    const w = Math.max(1, parent ? parent.clientWidth : window.innerWidth);
    const h = Math.max(1, parent ? parent.clientHeight : window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.updateCameraTargets();
  }

  public triggerArtisanNod(): void {
    this.nodTimer = 0.75;
  }

  public triggerCelebration(origin = new THREE.Vector3(0, 1.2, 0)): void {
    this.celebrateTimer = 3.2;
    this.spawnSparkles(origin, 28);
  }

  public spawnSparkles(origin: THREE.Vector3, count = 12): void {
    let spawned = 0;
    for (const p of this.sparkles) {
      if (spawned >= count) break;
      if (p.life > 0) continue;
      p.mesh.visible = true;
      p.mesh.position.copy(origin);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.8;
      p.vel.set(Math.cos(ang) * spd, 3.0 + Math.random() * 2.6, Math.sin(ang) * spd);
      p.rotSpeed = 5 + Math.random() * 8;
      p.maxLife = 0.75 + Math.random() * 0.6;
      p.life = p.maxLife;
      p.mesh.scale.setScalar(0.8 + Math.random() * 0.6);
      spawned++;
    }
  }

  public update(dt: number): void {
    this.elapsed += dt;

    // Smooth camera transition
    const camLerp = 1 - Math.exp(-dt * 6.5);
    this.camPosCurrent.lerp(this.camPosTarget, camLerp);
    this.camLookCurrent.lerp(this.camLookTarget, camLerp);
    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);

    const gearBoost = this.celebrateTimer > 0 ? 4.2 : 1.0;
    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
    }
    if (this.nodTimer > 0) {
      this.nodTimer = Math.max(0, this.nodTimer - dt);
    }

    // Rotate meshed brass workbench gears
    for (const g of this.propsGears) {
      g.obj.rotation.y += g.speed * gearBoost * dt;
    }

    // Playful coiled brass spring bob
    if (this.windingSpring) {
      const springAmp = this.celebrateTimer > 0 ? 0.16 : 0.04;
      const springFreq = this.celebrateTimer > 0 ? 11 : 2.8;
      this.windingSpring.scale.y = 1 + Math.sin(this.elapsed * springFreq) * springAmp;
    }

    // Animate miniature wooden automaton artisan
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
          // Hold brass calipers attentively toward the workbench
          const caliperWave = this.nodTimer > 0 ? -0.45 : 0;
          this.artisanRightArm.rotation.x = -0.78 + idleBreath * 0.06 + caliperWave;
        }
      }
    }

    // Occasional scurrying clockwork mouse along the back wooden ledge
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
        this.mouseRoot.position.x = THREE.MathUtils.lerp(startX, endX, t);
        this.mouseRoot.rotation.y = this.mouseDir > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (this.mouseKey) {
          this.mouseKey.rotation.y += 9.5 * dt;
        }
        for (const w of this.mouseWheels) {
          w.rotation.x += 12 * dt;
        }
        if (this.mouseProgress >= 1) {
          this.mouseActive = false;
          this.mouseTimer = 4.5 + Math.random() * 5.0;
        }
      }
    }

    // Update celebration sparkles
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

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public getArtisanPosition(): { x: number; y: number; z: number } {
    if (!this.artisanRoot) return { x: -4.85, y: 0, z: -2.25 };
    return {
      x: Math.round(this.artisanRoot.position.x * 100) / 100,
      y: Math.round(this.artisanRoot.position.y * 100) / 100,
      z: Math.round(this.artisanRoot.position.z * 100) / 100,
    };
  }
}
