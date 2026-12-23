import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { SOLID_3D_SPECS } from './puzzles';
import type { Solid3DType, TowerPuzzleDef, TowerSlotDef } from './types';
import type { SharedTextures } from './workshopScene';

const PEDESTAL_X = -1.25;
const PEDESTAL_Z = 0.1;
const PEDESTAL_TOP_Y = 0.36;

interface TowerSlotRuntime {
  def: TowerSlotDef;
  worldPos: THREE.Vector3;
  occupiedBy: TowerBlockRuntime | null;
  blueprintWire: THREE.LineSegments;
  blueprintFill: THREE.Mesh;
}

interface TowerBlockRuntime {
  id: string;
  solid: Solid3DType;
  color: number;
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  homePos: THREE.Vector3;
  /** true = flat face down (stable); false = curved side or tipped edge (rolls/wobbles!) */
  flatFaceDown: boolean;
  lockedSlot: TowerSlotRuntime | null;
  fallingBody: RAPIER.RigidBody | null;
  fallingTimer: number;
}

export interface TowerCallbacks {
  onSelectBlock: (label: string, orientationLabel: string, attrs: string) => void;
  onBlockPlaced: (placed: number, total: number, pos: THREE.Vector3) => void;
  onPuzzleSolved: (origin: THREE.Vector3) => void;
  onPlaySfx: (name: 'wood_pick' | 'block_place' | 'block_wobble' | 'wood_rotate') => void;
  onFeedback: (msg: string, tone: 'good' | 'warn' | 'info') => void;
}

function createSolidGeometry(solid: Solid3DType): THREE.BufferGeometry {
  const spec = SOLID_3D_SPECS[solid];
  switch (solid) {
    case 'cube':
      return new THREE.BoxGeometry(spec.width, spec.height, spec.depth);
    case 'rect_prism':
      return new THREE.BoxGeometry(spec.width, spec.height, spec.depth);
    case 'cylinder':
      return new THREE.CylinderGeometry(spec.width * 0.5, spec.width * 0.5, spec.height, 28);
    case 'cone':
      return new THREE.ConeGeometry(spec.width * 0.5, spec.height, 28);
    case 'tri_prism': {
      // Isosceles triangular roof prism centered at (0,0,0), base at -height/2, ridge at +height/2
      const shape = new THREE.Shape();
      const hw = spec.width * 0.5;
      const hh = spec.height * 0.5;
      shape.moveTo(-hw, -hh);
      shape.lineTo(hw, -hh);
      shape.lineTo(0, hh);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: spec.depth,
        bevelEnabled: false,
      });
      geo.translate(0, 0, -spec.depth * 0.5);
      geo.computeVertexNormals();
      return geo;
    }
  }
}

export class TowerController {
  public readonly group = new THREE.Group();
  private readonly textures: SharedTextures;
  private readonly callbacks: TowerCallbacks;

  private rapierReady = false;
  private world: RAPIER.World | null = null;
  private simAccum = 0;

  private puzzle: TowerPuzzleDef | null = null;
  private slots: TowerSlotRuntime[] = [];
  private blocks: TowerBlockRuntime[] = [];
  private selectedBlock: TowerBlockRuntime | null = null;
  private draggingBlock: TowerBlockRuntime | null = null;
  private hoverSlot: TowerSlotRuntime | null = null;

  private caliperGuide = false;
  private autoAlign = false;
  private goldenFinish = false;
  private solved = false;
  private celebrateAge = 0;

  private readonly raycaster = new THREE.Raycaster();
  private readonly dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -PEDESTAL_Z);

  constructor(textures: SharedTextures, callbacks: TowerCallbacks) {
    this.textures = textures;
    this.callbacks = callbacks;
    this.group.name = 'TowerModeGroup';
  }

  public async initPhysics(): Promise<void> {
    if (this.rapierReady) return;
    await RAPIER.init();
    this.rapierReady = true;
    this.rebuildPhysicsWorld();
  }

  private rebuildPhysicsWorld(): void {
    if (!this.rapierReady) return;
    if (this.world) {
      this.world.free();
      this.world = null;
    }
    this.world = new RAPIER.World({ x: 0, y: -12.5, z: 0 });
    // Workbench floor collider at y = 0
    const floorDesc = RAPIER.ColliderDesc.cuboid(8, 0.25, 6).setTranslation(0, -0.25, 0);
    this.world.createCollider(floorDesc);
    // Pedestal collider
    const pedDesc = RAPIER.ColliderDesc.cuboid(1.65, PEDESTAL_TOP_Y * 0.5, 1.35).setTranslation(
      PEDESTAL_X,
      PEDESTAL_TOP_Y * 0.5,
      PEDESTAL_Z
    );
    this.world.createCollider(pedDesc);
  }

  public setPerks(caliperGuide: boolean, autoAlign: boolean, goldenFinish: boolean): void {
    this.caliperGuide = caliperGuide;
    this.autoAlign = autoAlign;
    this.goldenFinish = goldenFinish;
    this.applyPerkVisuals();
  }

  private applyPerkVisuals(): void {
    for (const s of this.slots) {
      const mat = s.blueprintWire.material as THREE.LineBasicMaterial;
      mat.opacity = this.caliperGuide ? 0.95 : 0.58;
    }
    for (const b of this.blocks) {
      b.material.metalness = this.goldenFinish ? 0.42 : 0.05;
      b.material.roughness = this.goldenFinish ? 0.25 : 0.42;
      b.material.emissive.setHex(this.goldenFinish ? 0x5c3e08 : 0x000000);
      b.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
    }
  }

  public loadPuzzle(puzzle: TowerPuzzleDef): void {
    this.clear();
    this.rebuildPhysicsWorld();
    this.puzzle = puzzle;
    this.solved = false;
    this.celebrateAge = 0;

    // 1. Carved walnut pedestal with brass inlay
    const walnutMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut,
      roughness: 0.4,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      map: this.textures.brass,
      roughness: 0.26,
      metalness: 0.85,
    });

    const pedBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, PEDESTAL_TOP_Y, 2.7), walnutMat);
    pedBase.position.set(PEDESTAL_X, PEDESTAL_TOP_Y * 0.5, PEDESTAL_Z);
    pedBase.receiveShadow = true;
    pedBase.castShadow = true;
    this.group.add(pedBase);

    const pedTrim = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.08, 2.86), brassMat);
    pedTrim.position.set(PEDESTAL_X, 0.04, PEDESTAL_Z);
    this.group.add(pedTrim);

    // 2. Side wooden shelf tray for unplaced 3D solids
    const trayMat = new THREE.MeshStandardMaterial({
      map: this.textures.beech,
      color: 0xd9b382,
      roughness: 0.52,
    });
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 4.4), trayMat);
    shelf.position.set(3.45, 0.05, 0.25);
    shelf.receiveShadow = true;
    this.group.add(shelf);

    // 3. Build blueprint wireframe slots on the pedestal
    for (const slotDef of puzzle.slots) {
      const spec = SOLID_3D_SPECS[slotDef.solid];
      const worldPos = new THREE.Vector3(
        PEDESTAL_X + slotDef.x,
        PEDESTAL_TOP_Y + slotDef.baseY + spec.height * 0.5,
        PEDESTAL_Z + slotDef.z
      );

      const solidGeo = createSolidGeometry(slotDef.solid);
      const edgesGeo = new THREE.EdgesGeometry(solidGeo, 24);
      const wireMat = new THREE.LineBasicMaterial({
        color: 0xffdf7a,
        transparent: true,
        opacity: 0.65,
      });
      const wire = new THREE.LineSegments(edgesGeo, wireMat);
      wire.position.copy(worldPos);
      this.group.add(wire);

      const fillMat = new THREE.MeshStandardMaterial({
        color: 0xffe699,
        emissive: 0xd99b26,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      });
      const fill = new THREE.Mesh(solidGeo, fillMat);
      fill.position.copy(worldPos);
      fill.visible = true;
      this.group.add(fill);

      this.slots.push({
        def: slotDef,
        worldPos,
        occupiedBy: null,
        blueprintWire: wire,
        blueprintFill: fill,
      });
    }

    // 4. Spawn 3D wooden blocks on the right shelf
    // Start cylinders/cones sometimes on their curved side so kids learn to turn flat faces down!
    const cols = 2;
    puzzle.slots.forEach((slotDef, idx) => {
      const spec = SOLID_3D_SPECS[slotDef.solid];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = 2.65 + col * 1.65;
      const bz = -1.1 + row * 1.48;

      const geo = createSolidGeometry(slotDef.solid);
      const mat = new THREE.MeshStandardMaterial({
        map: this.textures.beech,
        color: slotDef.color,
        roughness: 0.4,
        metalness: 0.05,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Start the first cylinder or cone sideways on puzzle 1 & 3 so flat vs curved is immediately discovered!
      const startCurved = (slotDef.solid === 'cylinder' || slotDef.solid === 'cone') && idx % 2 === 0;
      const flatFaceDown = !startCurved;

      const homePos = new THREE.Vector3(bx, 0.1 + spec.height * 0.5, bz);
      const block: TowerBlockRuntime = {
        id: `block_${slotDef.id}`,
        solid: slotDef.solid,
        color: slotDef.color,
        mesh,
        material: mat,
        homePos,
        flatFaceDown,
        lockedSlot: null,
        fallingBody: null,
        fallingTimer: 0,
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

  private applyBlockOrientation(block: TowerBlockRuntime): void {
    if (block.flatFaceDown) {
      block.mesh.rotation.set(0, 0, 0);
    } else {
      // Tipped onto curved side or unstable edge/ridge
      if (block.solid === 'cylinder' || block.solid === 'cone') {
        block.mesh.rotation.set(0, 0, Math.PI / 2);
      } else if (block.solid === 'tri_prism') {
        block.mesh.rotation.set(0, 0, Math.PI);
      } else {
        block.mesh.rotation.set(0, 0, Math.PI / 4);
      }
    }
  }

  public clear(): void {
    this.selectedBlock = null;
    this.draggingBlock = null;
    this.hoverSlot = null;
    this.slots = [];
    this.blocks = [];
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
      const mat = (child as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    }
  }

  public getPlacedCount(): number {
    return this.slots.filter((s) => s.occupiedBy !== null).length;
  }

  public getTotalCount(): number {
    return this.slots.length;
  }

  private selectBlock(block: TowerBlockRuntime | null): void {
    this.selectedBlock = block;
    for (const b of this.blocks) {
      if (b === block && !b.lockedSlot) {
        b.material.emissive.setHex(0x8a5e10);
        b.material.emissiveIntensity = 0.35;
      } else {
        b.material.emissive.setHex(this.goldenFinish ? 0x5c3e08 : 0x000000);
        b.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
      }
    }
    if (block) {
      const spec = SOLID_3D_SPECS[block.solid];
      const orient = block.flatFaceDown ? spec.uprightLabel : spec.tippedLabel;
      this.callbacks.onSelectBlock(spec.label, orient, spec.flatAttributes);
    }
  }

  public toggleFaceSelected(): void {
    if (this.solved) return;
    const b = this.draggingBlock ?? this.selectedBlock;
    if (!b || b.lockedSlot || b.fallingBody) return;
    b.flatFaceDown = !b.flatFaceDown;
    this.applyBlockOrientation(b);
    this.callbacks.onPlaySfx('wood_rotate');
    const spec = SOLID_3D_SPECS[b.solid];
    const orient = b.flatFaceDown ? spec.uprightLabel : spec.tippedLabel;
    this.callbacks.onSelectBlock(spec.label, orient, spec.flatAttributes);
    this.callbacks.onFeedback(`${spec.label}: ${orient}`, b.flatFaceDown ? 'good' : 'info');
  }

  public showHint(): void {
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
    this.callbacks.onFeedback(`Place the ${spec.label} with its flat face down!`, 'info');
    setTimeout(() => {
      if (this.hoverSlot !== openSlot) openSlot.blueprintFill.visible = false;
    }, 1800);
  }

  public resetPuzzle(): void {
    if (this.puzzle) this.loadPuzzle(this.puzzle);
  }

  public solveInstantly(): void {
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

  private getNextBuildableSlots(): TowerSlotRuntime[] {
    const open = this.slots.filter((s) => !s.occupiedBy);
    if (open.length === 0) return [];
    const minLayer = Math.min(...open.map((s) => s.def.layer));
    return open.filter((s) => s.def.layer === minLayer);
  }

  public onPointerDown(ndc: THREE.Vector2, camera: THREE.Camera): boolean {
    if (this.solved) return false;
    this.raycaster.setFromCamera(ndc, camera);
    const meshes = this.blocks.filter((b) => !b.lockedSlot && !b.fallingBody).map((b) => b.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return false;

    const block = hits[0].object.userData.towerBlock as TowerBlockRuntime | undefined;
    if (!block || block.lockedSlot || block.fallingBody) return false;

    this.selectBlock(block);
    this.draggingBlock = block;
    this.callbacks.onPlaySfx('wood_pick');
    return true;
  }

  public onPointerMove(ndc: THREE.Vector2, camera: THREE.Camera): void {
    if (!this.draggingBlock) return;
    this.raycaster.setFromCamera(ndc, camera);
    const hitPt = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.dragPlane, hitPt)) {
      const x = THREE.MathUtils.clamp(hitPt.x, -4.4, 5.2);
      const y = THREE.MathUtils.clamp(hitPt.y, 0.7, 5.2);
      this.draggingBlock.mesh.position.set(x, y, PEDESTAL_Z);
      this.updateHoverHighlight(this.draggingBlock);
    }
  }

  public onPointerUp(): void {
    if (!this.draggingBlock) return;
    const block = this.draggingBlock;
    this.draggingBlock = null;
    this.clearHighlights();

    // Auto-Align perk turns blocks flat-face-down automatically over the pedestal
    const overPedestal = Math.abs(block.mesh.position.x - PEDESTAL_X) < 2.2;
    if (this.autoAlign && overPedestal && !block.flatFaceDown) {
      block.flatFaceDown = true;
      this.applyBlockOrientation(block);
    }

    if (!overPedestal) {
      block.mesh.position.copy(block.homePos);
      return;
    }

    // Check if dropped on curved / tipped face -> real Rapier physics wobble & roll!
    if (!block.flatFaceDown) {
      const spec = SOLID_3D_SPECS[block.solid];
      this.callbacks.onFeedback(spec.curvedWarning, 'warn');
      this.spawnFallingPhysics(block, true);
      return;
    }

    // Check against buildable blueprint slots on the current lowest open layer
    const buildable = this.getNextBuildableSlots();
    let matchedSlot: TowerSlotRuntime | null = null;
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

    // Check if player tried to place a top-only piece (Cone / Roof) too early or wrong shape for this layer
    const anyMatchLater = this.slots.some((s) => !s.occupiedBy && s.def.solid === block.solid);
    if (anyMatchLater) {
      const spec = SOLID_3D_SPECS[block.solid];
      const msg = !spec.canSupportOnTop
        ? `A ${spec.label} has a pointy top — build the lower flat blocks first!`
        : 'Build from the bottom flat layer up first!';
      this.callbacks.onFeedback(msg, 'warn');
      this.spawnFallingPhysics(block, false);
    } else {
      block.mesh.position.copy(block.homePos);
    }
  }

  private spawnFallingPhysics(block: TowerBlockRuntime, curvedRoll: boolean): void {
    this.callbacks.onPlaySfx('block_wobble');
    if (!this.world) {
      block.mesh.position.copy(block.homePos);
      return;
    }

    const spec = SOLID_3D_SPECS[block.solid];
    const p = block.mesh.position;
    const q = block.mesh.quaternion;
    const rbDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(p.x, Math.max(p.y, PEDESTAL_TOP_Y + 0.8), p.z)
      .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w });
    const rb = this.world.createRigidBody(rbDesc);

    let colDesc: RAPIER.ColliderDesc;
    if (block.solid === 'cylinder') {
      colDesc = RAPIER.ColliderDesc.cylinder(spec.height * 0.5, spec.width * 0.5);
    } else if (block.solid === 'cone') {
      colDesc = RAPIER.ColliderDesc.cone(spec.height * 0.5, spec.width * 0.5);
    } else {
      colDesc = RAPIER.ColliderDesc.cuboid(spec.width * 0.5, spec.height * 0.5, spec.depth * 0.5);
    }
    colDesc.setRestitution(0.32).setFriction(0.35);
    this.world.createCollider(colDesc, rb);

    // Give a realistic roll/tip impulse so kids clearly see the curved/unstable face roll off!
    const dir = Math.random() > 0.5 ? 1 : -1;
    rb.applyImpulse({ x: dir * (curvedRoll ? 2.4 : 1.2), y: 0.6, z: 1.4 }, true);
    rb.applyTorqueImpulse({ x: 1.5, y: 0.4, z: dir * (curvedRoll ? 3.2 : 1.6) }, true);

    block.fallingBody = rb;
    block.fallingTimer = 1.45;
  }

  private lockBlockToSlot(block: TowerBlockRuntime, slot: TowerSlotRuntime, playSfx: boolean): void {
    slot.occupiedBy = block;
    slot.blueprintWire.visible = false;
    slot.blueprintFill.visible = false;
    block.lockedSlot = slot;
    block.flatFaceDown = true;
    this.applyBlockOrientation(block);
    block.mesh.position.copy(slot.worldPos);

    // Add static collider to Rapier world so subsequent falling blocks bounce off stacked tower!
    if (this.world) {
      const spec = SOLID_3D_SPECS[block.solid];
      const col = RAPIER.ColliderDesc.cuboid(spec.width * 0.48, spec.height * 0.5, spec.depth * 0.48)
        .setTranslation(slot.worldPos.x, slot.worldPos.y, slot.worldPos.z);
      this.world.createCollider(col);
    }

    if (playSfx) {
      this.callbacks.onPlaySfx('block_place');
      const spec = SOLID_3D_SPECS[block.solid];
      this.callbacks.onFeedback(`Flat faces match! ${spec.label} stands steady.`, 'good');
    }

    this.callbacks.onBlockPlaced(this.getPlacedCount(), this.getTotalCount(), slot.worldPos.clone());
    const next = this.blocks.find((b) => !b.lockedSlot && !b.fallingBody) ?? null;
    this.selectBlock(next);
  }

  private clearHighlights(): void {
    for (const s of this.slots) {
      if (s.occupiedBy) {
        s.blueprintFill.visible = false;
      } else {
        s.blueprintFill.visible = true;
        const m = s.blueprintFill.material as THREE.MeshStandardMaterial;
        m.opacity = 0.22;
        m.emissiveIntensity = 0.45;
      }
    }
    this.hoverSlot = null;
  }

  private updateHoverHighlight(block: TowerBlockRuntime): void {
    this.clearHighlights();
    if (!block.flatFaceDown) return;
    const buildable = this.getNextBuildableSlots();
    const snapRadius = this.caliperGuide ? 1.55 : 1.25;
    for (const slot of buildable) {
      if (slot.def.solid !== block.solid) continue;
      if (block.mesh.position.distanceTo(slot.worldPos) < snapRadius) {
        const m = slot.blueprintFill.material as THREE.MeshStandardMaterial;
        m.opacity = 0.55;
        m.emissiveIntensity = 1.0;
        this.hoverSlot = slot;
        break;
      }
    }
  }

  private checkSolved(): void {
    if (this.solved) return;
    if (this.getPlacedCount() === this.getTotalCount() && this.getTotalCount() > 0) {
      this.solved = true;
      this.celebrateAge = 0;
      this.callbacks.onPuzzleSolved(new THREE.Vector3(PEDESTAL_X, 2.2, PEDESTAL_Z));
    }
  }

  public update(dt: number): void {
    // Fixed 60 Hz Rapier physics step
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
      // Gentle celebratory clockwork shimmer on the completed tower
      for (let i = 0; i < this.blocks.length; i++) {
        const b = this.blocks[i];
        if (!b.lockedSlot) continue;
        const bounce = Math.sin(this.celebrateAge * 4.8 + i * 0.45) * 0.04;
        b.mesh.position.y = b.lockedSlot.worldPos.y + Math.max(0, bounce);
      }
    }
  }
}
