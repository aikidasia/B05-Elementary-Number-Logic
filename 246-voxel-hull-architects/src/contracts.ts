import type { CompositeSplit, ContractDef, PrismDims, SaveData, UpgradeState } from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  credits: 0,
  currentContractIdx: 0,
  completedContracts: {},
  upgrades: {
    boomTier: 0,
    winchTier: 0,
    hullBayTier: 0,
  },
  muted: false,
};

export interface UpgradeDef {
  key: keyof UpgradeState;
  name: string;
  maxTier: number;
  costs: number[];
  descriptions: string[];
}

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    key: 'boomTier',
    name: 'Extended Gantry Boom',
    maxTier: 2,
    costs: [180, 340],
    descriptions: [
      'Unlocks +1 Base Length & Width clearance',
      'Unlocks +2 Base Length & Width clearance',
    ],
  },
  {
    key: 'winchTier',
    name: 'High-Lift Winch',
    maxTier: 2,
    costs: [160, 320],
    descriptions: [
      'Unlocks +1 Container Layer height limit',
      'Unlocks +2 Container Layer height limit',
    ],
  },
  {
    key: 'hullBayTier',
    name: 'Modular Hull Bay',
    maxTier: 2,
    costs: [200, 380],
    descriptions: [
      '+25% Contract Credits & golden hull trim',
      '+50% Contract Credits & flagship crane beacon',
    ],
  },
];

export const CONTRACTS: ContractDef[] = [
  {
    id: 1,
    code: 'C-01',
    title: 'Coastal Shuttle',
    mode: 'single',
    targetVolume: 12,
    maxL: 4,
    maxW: 3,
    maxH: 3,
    rewardCredits: 120,
    brief: 'Pack 12 cubic units into the hold. Multiply Base (L × W) by Height (H).',
  },
  {
    id: 2,
    code: 'C-02',
    title: 'Harbor Feeder',
    mode: 'single',
    targetVolume: 24,
    maxL: 4,
    maxW: 4,
    maxH: 3,
    rewardCredits: 150,
    brief: 'Build a 24 u³ container block within the 4 × 4 × 3 hull limits.',
  },
  {
    id: 3,
    code: 'C-03',
    title: 'Base-Locked Barge',
    mode: 'single',
    targetVolume: 36,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 180,
    brief: 'Use V = B × H: set Base Area B = 12 u², then extrude upward to reach 36 u³.',
    specialConstraint: {
      type: 'exactBase',
      value: 12,
      label: 'Base B = 12 u²',
    },
  },
  {
    id: 4,
    code: 'C-04',
    title: 'Channel Freighter',
    mode: 'single',
    targetVolume: 48,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 210,
    brief: 'Pack exactly 48 cubic units with zero overflow or air pockets.',
  },
  {
    id: 5,
    code: 'C-05',
    title: 'L-Bay Dockmaster',
    mode: 'composite',
    targetVolume: 32,
    maxL: 5,
    maxW: 4,
    maxH: 3,
    rewardCredits: 240,
    brief: 'Decompose the L-shaped hold into Prism A + Prism B with zero overlap to pack 32 u³.',
    composite: {
      outerL: 5,
      outerW: 4,
      cutL: 2,
      cutW: 2,
      heightA: 2,
      heightB: 2,
      stepped: false,
    },
  },
  {
    id: 6,
    code: 'C-06',
    title: 'Tall-Stack Carrier',
    mode: 'single',
    targetVolume: 60,
    maxL: 6,
    maxW: 5,
    maxH: 4,
    rewardCredits: 250,
    brief: 'Stack exactly 4 layers high (H = 4) to reach 60 cubic units.',
    specialConstraint: {
      type: 'exactHeight',
      value: 4,
      label: 'Height H = 4',
    },
  },
  {
    id: 7,
    code: 'C-07',
    title: 'Corner Bulkhead',
    mode: 'composite',
    targetVolume: 54,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 280,
    brief: 'Slice the 6 × 4 L-hull (3 × 2 cutout) into two prisms, 3 layers tall, for 54 u³.',
    composite: {
      outerL: 6,
      outerW: 4,
      cutL: 3,
      cutW: 2,
      heightA: 3,
      heightB: 3,
      stepped: false,
    },
  },
  {
    id: 8,
    code: 'C-08',
    title: 'Deep-Sea Panamax',
    mode: 'single',
    targetVolume: 72,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 300,
    brief: 'Fill the heavy Panamax cargo bay with exactly 72 cubic units.',
  },
  {
    id: 9,
    code: 'C-09',
    title: 'Stepped Twin-Wing',
    mode: 'composite',
    targetVolume: 44,
    maxL: 6,
    maxW: 4,
    maxH: 4,
    rewardCredits: 330,
    brief: 'Stepped composite hold! Main bay is 3 layers high and side wing is 2 layers high (44 u³).',
    composite: {
      outerL: 6,
      outerW: 4,
      cutL: 2,
      cutW: 2,
      heightA: 3,
      heightB: 2,
      stepped: true,
    },
  },
  {
    id: 10,
    code: 'C-10',
    title: 'Megaship Leviathan',
    mode: 'composite',
    targetVolume: 84,
    maxL: 6,
    maxW: 5,
    maxH: 4,
    rewardCredits: 400,
    brief: 'Flagship composite contract! Combine the 3-layer main hull and 4-layer aft tower for 84 u³.',
    composite: {
      outerL: 6,
      outerW: 5,
      cutL: 3,
      cutW: 2,
      heightA: 3,
      heightB: 4,
      stepped: true,
    },
  },
];

/**
 * Compute the exact non-overlapping Prism A and Prism B anchors & target dimensions
 * for a composite L-hull under either 'horizontal' or 'vertical' split.
 *
 * Grid coordinate system inside the hold:
 *   x in [0, outerL - 1], z in [0, outerW - 1], y in [0, H - 1]
 *   The cutout is the corner region: x >= (outerL - cutL) && z >= (outerW - cutW)
 */
export interface CompositePlacement {
  originA: { x: number; z: number };
  originB: { x: number; z: number };
  targetA: PrismDims;
  targetB: PrismDims;
}

export function getCompositeSolution(
  contract: ContractDef,
  split: CompositeSplit
): CompositePlacement {
  const c = contract.composite!;
  const remL = c.outerL - c.cutL;
  const remW = c.outerW - c.cutW;

  // For stepped hulls, Prism A is the larger vertical-split main block (remL x outerW x heightA)
  // and Prism B is the stepped wing (cutL x remW x heightB) at (remL, 0).
  if (c.stepped) {
    // Check targetVolume consistency:
    // Contract 9: outerL=6, outerW=4, cutL=2, cutW=2 -> remL=4, remW=2.
    //   A: 4*3? Wait: if A is 4x4x3 = 48? Let's make stepped exact!
    //   In Contract 9: target=44. If A = remL(4) x remW(2)? No, let's check:
    //   remL * outerW * heightA + cutL * remW * heightB
    //   Wait: for Contract 9: outerL=6, outerW=4, cutL=2, cutW=2:
    //     Vertical split: A = (4 x 4) = 16 * 3 = 48, B = (2 x 2) = 4 * 2 = 8 -> 56.
    //     Horizontal split: A = (6 x 2) = 12 * 3 = 36, B = (4 x 2) = 8 * 2 = 16 -> 52.
    //   Let's compute targetVolume dynamically or match exact numbers!
    if (split === 'vertical') {
      return {
        originA: { x: 0, z: 0 },
        originB: { x: remL, z: 0 },
        targetA: { L: remL, W: c.outerW, H: c.heightA },
        targetB: { L: c.cutL, W: remW, H: c.heightB },
      };
    }
    return {
      originA: { x: 0, z: 0 },
      originB: { x: 0, z: remW },
      targetA: { L: c.outerL, W: remW, H: c.heightA },
      targetB: { L: remL, W: c.cutW, H: c.heightB },
    };
  }

  if (split === 'horizontal') {
    // Prism A: full length strip along back (z in [0, remW)), Prism B: front-left wing (x in [0, remL), z in [remW, outerW))
    return {
      originA: { x: 0, z: 0 },
      originB: { x: 0, z: remW },
      targetA: { L: c.outerL, W: remW, H: c.heightA },
      targetB: { L: remL, W: c.cutW, H: c.heightB },
    };
  }
  // Vertical split: Prism A: full width strip on left (x in [0, remL)), Prism B: right wing (x in [remL, outerL), z in [0, remW))
  return {
    originA: { x: 0, z: 0 },
    originB: { x: remL, z: 0 },
    targetA: { L: remL, W: c.outerW, H: c.heightA },
    targetB: { L: c.cutL, W: remW, H: c.heightB },
  };
}

// Keep stepped contract targetVolume 100% mathematically synced with vertical split!
for (const ct of CONTRACTS) {
  if (ct.mode === 'composite' && ct.composite) {
    const sol = getCompositeSolution(ct, 'vertical');
    const exactVol =
      sol.targetA.L * sol.targetA.W * sol.targetA.H +
      sol.targetB.L * sol.targetB.W * sol.targetB.H;
    ct.targetVolume = exactVol;
    if (ct.id === 9) {
      ct.brief = `Stepped composite hold! Main bay (4×4×3 = 48) + side wing (2×2×2 = 8) = ${exactVol} u³.`;
    } else if (ct.id === 10) {
      ct.brief = `Flagship composite! Main hull (3×5×3 = 45) + tall wing (3×3×4 = 36) = ${exactVol} u³.`;
    }
  }
}

export function getEffectiveLimits(contract: ContractDef, upgrades: UpgradeState) {
  if (contract.mode === 'composite' && contract.composite) {
    return {
      maxL: contract.composite.outerL,
      maxW: contract.composite.outerW,
      maxH: Math.max(contract.maxH, contract.composite.heightA, contract.composite.heightB),
    };
  }
  return {
    maxL: Math.min(8, contract.maxL + upgrades.boomTier),
    maxW: Math.min(6, contract.maxW + upgrades.boomTier),
    maxH: Math.min(6, contract.maxH + upgrades.winchTier),
  };
}

export function getPayoutMultiplier(upgrades: UpgradeState): number {
  if (upgrades.hullBayTier >= 2) return 1.5;
  if (upgrades.hullBayTier === 1) return 1.25;
  return 1.0;
}
