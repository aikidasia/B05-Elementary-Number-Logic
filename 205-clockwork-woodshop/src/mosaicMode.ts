import * as THREE from 'three';
import { SHAPE_2D_SPECS } from './puzzles';
import type { MosaicPuzzleDef, MosaicSlotDef, Shape2DType } from './types';
import type { SharedTextures } from './workshopScene';

const PIECE_HEIGHT = 0.24;
const BOARD_OFFSET_X = -1.15;
const BOARD_OFFSET_Z = 0.15;

interface MosaicSlotRuntime {
  def: MosaicSlotDef;
  worldX: number;
  worldZ: number;
  occupiedBy: MosaicPieceRuntime | null;
  outlineLine: THREE.LineLoop;
  highlightMesh: THREE.Mesh;
}

export interface MosaicPieceRuntime {
  id: string;
  shape: Shape2DType;
  color: number;
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  homePos: THREE.Vector3;
  rotDeg: number;
  flipped: boolean;
  snappedSlot: MosaicSlotRuntime | null;
}

export interface MosaicCallbacks {
  onSelectPiece: (label: string, attrs: string) => void;
  onPieceSnapped: (placed: number, total: number, pos: THREE.Vector3) => void;
  onPuzzleSolved: (origin: THREE.Vector3) => void;
  onPlaySfx: (name: 'wood_pick' | 'wood_snap' | 'wood_rotate' | 'wood_flip') => void;
  onFeedback: (msg: string, tone: 'good' | 'warn' | 'info') => void;
}

function buildExtrudedShapeGeometry(shapeType: Shape2DType, thickness: number): THREE.ExtrudeGeometry {
  const spec = SHAPE_2D_SPECS[shapeType];
  const shape = new THREE.Shape();
  // THREE.Shape is in XY; when we rotateX(Math.PI / 2), local (x, y) maps to (x, z) on the workbench!
  spec.vertices.forEach(([vx, vz], idx) => {
    // Slightly inset by 0.015 so adjacent wooden tiles have a crisp bevel seam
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
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  // After rotateX(+PI/2), extrude depth goes from 0 down to -thickness; translate so bottom is at y = 0
  geo.translate(0, thickness, 0);
  geo.computeVertexNormals();
  return geo;
}

function buildFlatPolygonGeometry(shapeType: Shape2DType, scale = 0.99): THREE.ShapeGeometry {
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

function buildOutlineLoop(shapeType: Shape2DType, color: number): THREE.LineLoop {
  const spec = SHAPE_2D_SPECS[shapeType];
  const pts = spec.vertices.map(([vx, vz]) => new THREE.Vector3(vx, 0, vz));
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.72 });
  return new THREE.LineLoop(geo, mat);
}

function angleDiffMod(aDeg: number, bDeg: number, periodDeg: number): number {
  const diff = (((aDeg - bDeg) % periodDeg) + periodDeg) % periodDeg;
  return Math.min(diff, periodDeg - diff);
}

export class MosaicController {
  public readonly group = new THREE.Group();
  private readonly textures: SharedTextures;
  private readonly callbacks: MosaicCallbacks;

  private puzzle: MosaicPuzzleDef | null = null;
  private slots: MosaicSlotRuntime[] = [];
  private pieces: MosaicPieceRuntime[] = [];
  private selectedPiece: MosaicPieceRuntime | null = null;
  private draggingPiece: MosaicPieceRuntime | null = null;
  private dragOffset = new THREE.Vector3();
  private hoverSlot: MosaicSlotRuntime | null = null;

  private caliperGuide = false;
  private autoAlign = false;
  private goldenFinish = false;
  private solved = false;
  private celebrateAge = 0;

  private readonly dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.18);
  private readonly raycaster = new THREE.Raycaster();

  constructor(textures: SharedTextures, callbacks: MosaicCallbacks) {
    this.textures = textures;
    this.callbacks = callbacks;
    this.group.name = 'MosaicModeGroup';
  }

  public setPerks(caliperGuide: boolean, autoAlign: boolean, goldenFinish: boolean): void {
    this.caliperGuide = caliperGuide;
    this.autoAlign = autoAlign;
    this.goldenFinish = goldenFinish;
    this.applyPerkVisuals();
  }

  private applyPerkVisuals(): void {
    for (const s of this.slots) {
      const mat = s.outlineLine.material as THREE.LineBasicMaterial;
      mat.opacity = this.caliperGuide ? 0.92 : 0.32;
      mat.color.setHex(this.caliperGuide ? 0xffdf6b : 0xcfa97e);
    }
    for (const p of this.pieces) {
      p.material.metalness = this.goldenFinish ? 0.42 : 0.05;
      p.material.roughness = this.goldenFinish ? 0.26 : 0.42;
      p.material.emissive.setHex(this.goldenFinish ? 0x5c3e08 : 0x000000);
      p.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
    }
  }

  public loadPuzzle(puzzle: MosaicPuzzleDef): void {
    this.clear();
    this.puzzle = puzzle;
    this.solved = false;
    this.celebrateAge = 0;

    // 1. Build recessed wooden puzzle board backing under the silhouette
    const boardMat = new THREE.MeshStandardMaterial({
      map: this.textures.walnut,
      roughness: 0.48,
      metalness: 0.04,
    });
    const boardPlate = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 5.4), boardMat);
    boardPlate.position.set(BOARD_OFFSET_X, 0.07, BOARD_OFFSET_Z);
    boardPlate.receiveShadow = true;
    boardPlate.castShadow = true;
    this.group.add(boardPlate);

    // Subtle brass border around the mosaic board
    const brassFrameMat = new THREE.MeshStandardMaterial({
      map: this.textures.brass,
      roughness: 0.3,
      metalness: 0.82,
    });
    const frameRim = new THREE.Mesh(new THREE.BoxGeometry(5.76, 0.08, 5.56), brassFrameMat);
    frameRim.position.set(BOARD_OFFSET_X, 0.04, BOARD_OFFSET_Z);
    frameRim.receiveShadow = true;
    this.group.add(frameRim);

    // 2. Build wooden tray on the right side for unplaced pieces
    const trayMat = new THREE.MeshStandardMaterial({
      map: this.textures.beech,
      color: 0xd9b382,
      roughness: 0.55,
    });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 5.4), trayMat);
    tray.position.set(3.85, 0.04, BOARD_OFFSET_Z);
    tray.receiveShadow = true;
    this.group.add(tray);

    // 3. Build target silhouette recesses + snap preview overlays
    const recessMat = new THREE.MeshStandardMaterial({
      color: 0xe6cfa8,
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    for (const slotDef of puzzle.slots) {
      const worldX = BOARD_OFFSET_X + slotDef.x;
      const worldZ = BOARD_OFFSET_Z + slotDef.z;
      const rotRad = -THREE.MathUtils.degToRad(slotDef.rotDeg);
      const flipScaleX = slotDef.flipped ? -1 : 1;

      // High-contrast recessed maple/parchment silhouette cavity inside the walnut board
      const recessGeo = buildFlatPolygonGeometry(slotDef.shape, 1.005);
      const recess = new THREE.Mesh(recessGeo, recessMat);
      recess.position.set(worldX, 0.146, worldZ);
      recess.rotation.y = rotRad;
      recess.scale.x = flipScaleX;
      recess.receiveShadow = true;
      this.group.add(recess);

      // Subtle slot outline (brighter with Caliper Snap Guide)
      const outline = buildOutlineLoop(slotDef.shape, 0x8f5b2c);
      outline.position.set(worldX, 0.156, worldZ);
      outline.rotation.y = rotRad;
      outline.scale.x = flipScaleX;
      this.group.add(outline);

      // Glowing brass snap preview mesh (shown when hovering with compatible piece)
      const hiGeo = buildFlatPolygonGeometry(slotDef.shape, 0.98);
      const hiMat = new THREE.MeshStandardMaterial({
        color: 0xffe066,
        emissive: 0xf4b942,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.65,
        roughness: 0.3,
        side: THREE.DoubleSide,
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
        highlightMesh: hiMesh,
      });
    }

    // 4. Spawn draggable painted wooden pieces neatly in the right-side tray
    const cols = 2;
    const rows = Math.ceil(puzzle.slots.length / cols);
    puzzle.slots.forEach((slotDef, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const trayX = 3.05 + col * 1.65;
      const trayZ = BOARD_OFFSET_Z - ((rows - 1) * 1.45) / 2 + row * 1.45;

      const geo = buildExtrudedShapeGeometry(slotDef.shape, PIECE_HEIGHT);
      const mat = new THREE.MeshStandardMaterial({
        map: this.textures.beech,
        color: slotDef.color,
        roughness: 0.42,
        metalness: 0.05,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Start pieces rotated off by 1 or 2 steps so rotating is engaging right away
      const startRotOffset = ((idx % 3) + 1) * puzzle.rotStepDeg;
      const initRot = (slotDef.rotDeg + startRotOffset) % 360;
      const initFlip = false;

      const homePos = new THREE.Vector3(trayX, 0.08, trayZ);
      mesh.position.copy(homePos);
      mesh.rotation.y = -THREE.MathUtils.degToRad(initRot);
      mesh.scale.x = initFlip ? -1 : 1;

      const piece: MosaicPieceRuntime = {
        id: `piece_${slotDef.id}`,
        shape: slotDef.shape,
        color: slotDef.color,
        mesh,
        material: mat,
        homePos,
        rotDeg: initRot,
        flipped: initFlip,
        snappedSlot: null,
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

  public clear(): void {
    this.selectedPiece = null;
    this.draggingPiece = null;
    this.hoverSlot = null;
    this.slots = [];
    this.pieces = [];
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

  private selectPiece(piece: MosaicPieceRuntime | null): void {
    this.selectedPiece = piece;
    for (const p of this.pieces) {
      if (p === piece && !p.snappedSlot) {
        p.material.emissive.setHex(0x8a5e10);
        p.material.emissiveIntensity = 0.35;
      } else {
        p.material.emissive.setHex(this.goldenFinish ? 0x5c3e08 : 0x000000);
        p.material.emissiveIntensity = this.goldenFinish ? 0.22 : 0;
      }
    }
    if (piece) {
      const spec = SHAPE_2D_SPECS[piece.shape];
      this.callbacks.onSelectPiece(spec.label, spec.attributes);
    }
  }

  public rotateSelected(dir = 1): void {
    if (this.solved || !this.puzzle) return;
    const p = this.draggingPiece ?? this.selectedPiece;
    if (!p || p.snappedSlot) return;
    p.rotDeg = (p.rotDeg + dir * this.puzzle.rotStepDeg + 360) % 360;
    p.mesh.rotation.y = -THREE.MathUtils.degToRad(p.rotDeg);
    this.callbacks.onPlaySfx('wood_rotate');
    this.updateHoverHighlight(p);
  }

  public flipSelected(): void {
    if (this.solved) return;
    const p = this.draggingPiece ?? this.selectedPiece;
    if (!p || p.snappedSlot) return;
    p.flipped = !p.flipped;
    p.mesh.scale.x = p.flipped ? -1 : 1;
    this.callbacks.onPlaySfx('wood_flip');
    this.updateHoverHighlight(p);
  }

  public showHint(): void {
    if (this.solved) return;
    const openSlot = this.slots.find((s) => !s.occupiedBy);
    if (!openSlot) return;
    const matchingPiece = this.pieces.find((p) => !p.snappedSlot && p.shape === openSlot.def.shape);
    if (matchingPiece) {
      this.selectPiece(matchingPiece);
      // Align piece to target rotation/flip as a helpful hint
      matchingPiece.rotDeg = openSlot.def.rotDeg;
      matchingPiece.flipped = Boolean(openSlot.def.flipped);
      matchingPiece.mesh.rotation.y = -THREE.MathUtils.degToRad(matchingPiece.rotDeg);
      matchingPiece.mesh.scale.x = matchingPiece.flipped ? -1 : 1;
    }
    openSlot.highlightMesh.visible = true;
    const spec = SHAPE_2D_SPECS[openSlot.def.shape];
    this.callbacks.onFeedback(`Try placing the ${spec.label} in the glowing slot!`, 'info');
    setTimeout(() => {
      if (this.hoverSlot !== openSlot) openSlot.highlightMesh.visible = false;
    }, 1800);
  }

  public resetPuzzle(): void {
    if (this.puzzle) {
      this.loadPuzzle(this.puzzle);
    }
  }

  public solveInstantly(): void {
    if (!this.puzzle || this.solved) return;
    for (const slot of this.slots) {
      if (slot.occupiedBy) continue;
      const piece = this.pieces.find((p) => !p.snappedSlot && p.shape === slot.def.shape);
      if (!piece) continue;
      this.snapPieceToSlot(piece, slot, false);
    }
    this.checkSolved();
  }

  public onPointerDown(ndc: THREE.Vector2, camera: THREE.Camera): boolean {
    if (this.solved) return false;
    this.raycaster.setFromCamera(ndc, camera);
    const meshes = this.pieces.filter((p) => !p.snappedSlot).map((p) => p.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return false;

    const piece = hits[0].object.userData.mosaicPiece as MosaicPieceRuntime | undefined;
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
    this.callbacks.onPlaySfx('wood_pick');
    return true;
  }

  public onPointerMove(ndc: THREE.Vector2, camera: THREE.Camera): void {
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

  public onPointerUp(): void {
    if (!this.draggingPiece) return;
    const piece = this.draggingPiece;
    this.draggingPiece = null;

    const match = this.findMatchingSlot(piece);
    this.clearHighlights();

    if (match.slot && match.angleOk) {
      this.snapPieceToSlot(piece, match.slot, true);
      this.checkSolved();
    } else if (match.slot && !match.angleOk) {
      // Close to the right shape slot, but wrong angle/flip — teach real angle constraints!
      piece.mesh.position.y = 0.16;
      const spec = SHAPE_2D_SPECS[piece.shape];
      const msg = spec.flipInvariant
        ? 'Close! Press Rotate (R) so the edges & corners match.'
        : 'Almost! Try Rotate (R) or Flip (F) to line up the square corner.';
      this.callbacks.onFeedback(msg, 'warn');
    } else {
      // Return gently to workbench height (if still on board) or home tray if outside
      if (piece.mesh.position.x < 1.8) {
        piece.mesh.position.copy(piece.homePos);
      } else {
        piece.mesh.position.y = 0.08;
      }
    }
  }

  private clearHighlights(): void {
    for (const s of this.slots) {
      s.highlightMesh.visible = false;
    }
    this.hoverSlot = null;
  }

  private isOrientationValid(piece: MosaicPieceRuntime, slot: MosaicSlotRuntime): boolean {
    const spec = SHAPE_2D_SPECS[piece.shape];
    if (spec.flipInvariant) {
      return angleDiffMod(piece.rotDeg, slot.def.rotDeg, spec.symmetryDeg) < 12;
    }
    // For right_triangle: flipping across X maps (-0.5,0.5),(0.5,0.5),(-0.5,-0.5)
    // to (0.5,0.5),(-0.5,0.5),(0.5,-0.5), which is ALSO a -90 deg rotation!
    // Check both direct flip match and geometric equivalence:
    const targetFlip = Boolean(slot.def.flipped);
    if (piece.flipped === targetFlip) {
      return angleDiffMod(piece.rotDeg, slot.def.rotDeg, 360) < 12;
    }
    // Geometric mirror equivalence for 45-45-90 right triangle:
    // Flipping X and rotating by +90 deg matches unflipped at 0 deg (and vice versa)
    const equivRot = targetFlip ? (slot.def.rotDeg + 90) % 360 : (slot.def.rotDeg + 270) % 360;
    return angleDiffMod(piece.rotDeg, equivRot, 360) < 12;
  }

  private findMatchingSlot(piece: MosaicPieceRuntime): { slot: MosaicSlotRuntime | null; angleOk: boolean } {
    const snapRadius = this.caliperGuide ? 1.15 : 0.85;
    let bestSlot: MosaicSlotRuntime | null = null;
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

    // Auto-Align Ratchet perk automatically aligns orientation when hovering near a matching slot!
    if (this.autoAlign && !this.isOrientationValid(piece, bestSlot)) {
      piece.rotDeg = bestSlot.def.rotDeg;
      piece.flipped = Boolean(bestSlot.def.flipped);
      piece.mesh.rotation.y = -THREE.MathUtils.degToRad(piece.rotDeg);
      piece.mesh.scale.x = piece.flipped ? -1 : 1;
    }

    return { slot: bestSlot, angleOk: this.isOrientationValid(piece, bestSlot) };
  }

  private updateHoverHighlight(piece: MosaicPieceRuntime): void {
    this.clearHighlights();
    const match = this.findMatchingSlot(piece);
    if (match.slot && match.angleOk) {
      match.slot.highlightMesh.visible = true;
      this.hoverSlot = match.slot;
    }
  }

  private snapPieceToSlot(piece: MosaicPieceRuntime, slot: MosaicSlotRuntime, playSfx: boolean): void {
    slot.occupiedBy = piece;
    piece.snappedSlot = slot;
    piece.rotDeg = slot.def.rotDeg;
    piece.flipped = Boolean(slot.def.flipped);
    piece.mesh.position.set(slot.worldX, 0.145, slot.worldZ);
    piece.mesh.rotation.y = -THREE.MathUtils.degToRad(slot.def.rotDeg);
    piece.mesh.scale.x = piece.flipped ? -1 : 1;

    if (playSfx) {
      this.callbacks.onPlaySfx('wood_snap');
    }

    const placed = this.getPlacedCount();
    const total = this.getTotalCount();
    this.callbacks.onPieceSnapped(placed, total, piece.mesh.position.clone());

    // Auto-select next unplaced piece
    const next = this.pieces.find((p) => !p.snappedSlot) ?? null;
    this.selectPiece(next);
  }

  private checkSolved(): void {
    if (this.solved) return;
    if (this.getPlacedCount() === this.getTotalCount() && this.getTotalCount() > 0) {
      this.solved = true;
      this.celebrateAge = 0;
      this.callbacks.onPuzzleSolved(new THREE.Vector3(BOARD_OFFSET_X, 0.6, BOARD_OFFSET_Z));
    }
  }

  public update(dt: number): void {
    if (this.solved) {
      this.celebrateAge += dt;
      // Joyful floating clockwork wave on the completed wooden mosaic toy!
      for (let i = 0; i < this.pieces.length; i++) {
        const p = this.pieces[i];
        const wave = Math.sin(this.celebrateAge * 5.2 + i * 0.6) * 0.08;
        p.mesh.position.y = 0.24 + Math.max(0, wave);
      }
    }
  }
}
