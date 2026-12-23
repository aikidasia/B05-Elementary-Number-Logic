import { getCompositeSolution } from './contracts';
import type {
  CompositeSplit,
  ContractDef,
  PrismDims,
  ValidationResult,
} from './types';

export interface VoxelCoord {
  x: number;
  y: number;
  z: number;
}

export interface CompositeVoxelAnalysis {
  voxelsA: VoxelCoord[];
  voxelsB: VoxelCoord[];
  overlapVoxels: VoxelCoord[];
  airPocketVoxels: VoxelCoord[];
  overflowVoxels: VoxelCoord[];
  targetVoxels: VoxelCoord[];
}

function key(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

/**
 * Compute exact 3D voxel breakdown for a composite L-shaped hull contract:
 * - Target L-hull occupancy
 * - Prism A occupancy (anchored at originA)
 * - Prism B occupancy (anchored at originB)
 * - Overlapping voxels (in both A and B)
 * - Overflow voxels (placed outside the target L-hull)
 * - Air pocket voxels (inside target L-hull but uncovered)
 */
export function analyzeCompositeVoxels(
  contract: ContractDef,
  dimsA: PrismDims,
  dimsB: PrismDims,
  split: CompositeSplit
): CompositeVoxelAnalysis {
  const c = contract.composite!;
  const sol = getCompositeSolution(contract, split);
  const targetMap = new Map<string, VoxelCoord>();

  // Build exact target L-hull voxel set using the canonical vertical split heights
  const canonical = getCompositeSolution(contract, 'vertical');
  for (let x = 0; x < canonical.targetA.L; x++) {
    for (let z = 0; z < canonical.targetA.W; z++) {
      for (let y = 0; y < canonical.targetA.H; y++) {
        const vx = canonical.originA.x + x;
        const vz = canonical.originA.z + z;
        targetMap.set(key(vx, y, vz), { x: vx, y, z: vz });
      }
    }
  }
  for (let x = 0; x < canonical.targetB.L; x++) {
    for (let z = 0; z < canonical.targetB.W; z++) {
      for (let y = 0; y < canonical.targetB.H; y++) {
        const vx = canonical.originB.x + x;
        const vz = canonical.originB.z + z;
        targetMap.set(key(vx, y, vz), { x: vx, y, z: vz });
      }
    }
  }

  const mapA = new Map<string, VoxelCoord>();
  const mapB = new Map<string, VoxelCoord>();
  const voxelsA: VoxelCoord[] = [];
  const voxelsB: VoxelCoord[] = [];

  for (let x = 0; x < dimsA.L; x++) {
    for (let z = 0; z < dimsA.W; z++) {
      for (let y = 0; y < dimsA.H; y++) {
        const coord = { x: sol.originA.x + x, y, z: sol.originA.z + z };
        mapA.set(key(coord.x, coord.y, coord.z), coord);
        voxelsA.push(coord);
      }
    }
  }

  for (let x = 0; x < dimsB.L; x++) {
    for (let z = 0; z < dimsB.W; z++) {
      for (let y = 0; y < dimsB.H; y++) {
        const coord = { x: sol.originB.x + x, y, z: sol.originB.z + z };
        mapB.set(key(coord.x, coord.y, coord.z), coord);
        voxelsB.push(coord);
      }
    }
  }

  const overlapVoxels: VoxelCoord[] = [];
  for (const [k, v] of mapB.entries()) {
    if (mapA.has(k)) overlapVoxels.push(v);
  }

  const overflowVoxels: VoxelCoord[] = [];
  const unionSet = new Set<string>([...mapA.keys(), ...mapB.keys()]);
  for (const k of unionSet) {
    if (!targetMap.has(k)) {
      const v = mapA.get(k) ?? mapB.get(k)!;
      overflowVoxels.push(v);
    }
  }

  const airPocketVoxels: VoxelCoord[] = [];
  for (const [k, v] of targetMap.entries()) {
    if (!unionSet.has(k)) {
      airPocketVoxels.push(v);
    }
  }

  // Ensure c is referenced cleanly
  void c;

  return {
    voxelsA,
    voxelsB,
    overlapVoxels,
    airPocketVoxels,
    overflowVoxels,
    targetVoxels: Array.from(targetMap.values()),
  };
}

export function validateContract(
  contract: ContractDef,
  dimsA: PrismDims,
  dimsB: PrismDims,
  split: CompositeSplit
): ValidationResult {
  if (contract.mode === 'single') {
    const base = dimsA.L * dimsA.W;
    const built = base * dimsA.H;
    const target = contract.targetVolume;
    const diff = built - target;

    if (contract.specialConstraint) {
      const sc = contract.specialConstraint;
      if (sc.type === 'exactBase' && base !== sc.value) {
        return {
          status: 'constraint_mismatch',
          builtVolume: built,
          targetVolume: target,
          diff,
          overlapCount: 0,
          airPocketCount: diff < 0 ? Math.abs(diff) : 0,
          overflowCount: diff > 0 ? diff : 0,
          message: `BASE AREA REQUIRED: ${sc.value} u²`,
          detail: `Current Base B = ${dimsA.L} × ${dimsA.W} = ${base} u². Adjust L and W so B = ${sc.value} u², then set H.`,
        };
      }
      if (sc.type === 'exactHeight' && dimsA.H !== sc.value) {
        return {
          status: 'constraint_mismatch',
          builtVolume: built,
          targetVolume: target,
          diff,
          overlapCount: 0,
          airPocketCount: diff < 0 ? Math.abs(diff) : 0,
          overflowCount: diff > 0 ? diff : 0,
          message: `STACK HEIGHT REQUIRED: H = ${sc.value}`,
          detail: `Current Height H = ${dimsA.H}. Extrude to exactly ${sc.value} layers high.`,
        };
      }
    }

    if (diff === 0) {
      return {
        status: 'exact',
        builtVolume: built,
        targetVolume: target,
        diff: 0,
        overlapCount: 0,
        airPocketCount: 0,
        overflowCount: 0,
        message: 'CARGO LOCKED — EXACT VOLUME!',
        detail: `V = (${dimsA.L} × ${dimsA.W}) × ${dimsA.H} = ${base} × ${dimsA.H} = ${built} u³.`,
      };
    }

    if (diff > 0) {
      return {
        status: 'overflow',
        builtVolume: built,
        targetVolume: target,
        diff,
        overlapCount: 0,
        airPocketCount: 0,
        overflowCount: diff,
        message: `DECK OVERFLOW! +${diff} u³ OVER`,
        detail: `Built ${built} u³ (${dimsA.L}×${dimsA.W}×${dimsA.H}) vs target ${target} u³. Reduce L, W, or H by ${diff} u³.`,
      };
    }

    const short = Math.abs(diff);
    return {
      status: 'air_pocket',
      builtVolume: built,
      targetVolume: target,
      diff,
      overlapCount: 0,
      airPocketCount: short,
      overflowCount: 0,
      message: `AIR POCKETS! ${short} u³ SHORT`,
      detail: `Built ${built} u³ (${dimsA.L}×${dimsA.W}×${dimsA.H}) vs target ${target} u³. Add ${short} more cubic units.`,
    };
  }

  // Composite L-Shaped Hull mode
  const analysis = analyzeCompositeVoxels(contract, dimsA, dimsB, split);
  const volA = dimsA.L * dimsA.W * dimsA.H;
  const volB = dimsB.L * dimsB.W * dimsB.H;
  const built = volA + volB;
  const target = contract.targetVolume;
  const diff = built - target;

  if (analysis.overlapVoxels.length > 0) {
    return {
      status: 'overlap',
      builtVolume: built,
      targetVolume: target,
      diff,
      overlapCount: analysis.overlapVoxels.length,
      airPocketCount: analysis.airPocketVoxels.length,
      overflowCount: analysis.overflowVoxels.length,
      message: `PRISM OVERLAP! ${analysis.overlapVoxels.length} u³ COLLISION`,
      detail: `Prism A and Prism B share ${analysis.overlapVoxels.length} voxels. Resize them into non-overlapping blocks.`,
    };
  }

  if (analysis.overflowVoxels.length > 0) {
    return {
      status: 'overflow',
      builtVolume: built,
      targetVolume: target,
      diff,
      overlapCount: 0,
      airPocketCount: analysis.airPocketVoxels.length,
      overflowCount: analysis.overflowVoxels.length,
      message: `DECK OVERFLOW! ${analysis.overflowVoxels.length} u³ OUTSIDE HULL`,
      detail: `V₁ (${volA}) + V₂ (${volB}) = ${built} u³ extends outside the L-shaped blueprint.`,
    };
  }

  if (analysis.airPocketVoxels.length > 0) {
    return {
      status: 'air_pocket',
      builtVolume: built,
      targetVolume: target,
      diff,
      overlapCount: 0,
      airPocketCount: analysis.airPocketVoxels.length,
      overflowCount: 0,
      message: `AIR POCKETS! ${analysis.airPocketVoxels.length} u³ UNFILLED`,
      detail: `V₁ (${volA}) + V₂ (${volB}) = ${built} u³. Fill the remaining ${analysis.airPocketVoxels.length} glowing spaces.`,
    };
  }

  return {
    status: 'exact',
    builtVolume: built,
    targetVolume: target,
    diff: 0,
    overlapCount: 0,
    airPocketCount: 0,
    overflowCount: 0,
    message: 'COMPOSITE HULL LOCKED!',
    detail: `V = V₁ + V₂ = ${volA} + ${volB} = ${built} u³ with zero overlap!`,
  };
}
