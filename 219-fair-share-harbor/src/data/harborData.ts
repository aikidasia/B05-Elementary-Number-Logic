import type { PaintJobDef, PierTierDef, RoundConfig, RoundMode } from '../types';

export const PAINT_JOBS: PaintJobDef[] = [
  {
    id: 'classic',
    name: 'Classic Oak',
    cost: 0,
    tint: 0xffffff,
    swatchHex: '#d96b38',
    pennantHex: 0xef5350,
    description: 'Traditional warm harbor wood and red trim.',
  },
  {
    id: 'sunburst',
    name: 'Sunburst Gold',
    cost: 40,
    tint: 0xffe484,
    swatchHex: '#ffca28',
    pennantHex: 0xffa000,
    description: 'Bright golden hull that gleams in island sun.',
  },
  {
    id: 'mint',
    name: 'Lagoon Mint',
    cost: 60,
    tint: 0xaef6e2,
    swatchHex: '#4fd1c5',
    pennantHex: 0x00897b,
    description: 'Cool seafoam breeze finish for smooth waves.',
  },
  {
    id: 'cobalt',
    name: 'Royal Cobalt',
    cost: 85,
    tint: 0xa8d4ff,
    swatchHex: '#4299e1',
    pennantHex: 0x1e88e5,
    description: 'Deep harbor blue with crisp captain accents.',
  },
  {
    id: 'berry',
    name: 'Sunset Coral',
    cost: 110,
    tint: 0xffb3c6,
    swatchHex: '#f687b3',
    pennantHex: 0xd81b60,
    description: 'Festive tropical pink for master dispatchers.',
  },
];

export const PIER_TIERS: PierTierDef[] = [
  {
    tier: 1,
    name: 'Cozy Cove Pier',
    cost: 0,
    maxBoats: 3,
    maxBarrels: 22,
    coinBonus: 0,
    description: 'Up to 3 tugboats and friendly Grade 3 shipments.',
  },
  {
    tier: 2,
    name: 'Pelican Wharf',
    cost: 75,
    maxBoats: 4,
    maxBarrels: 34,
    coinBonus: 10,
    description: 'Unlocks 4 tugboats, bigger cargo arrays, and +10 coins per dispatch!',
  },
  {
    tier: 3,
    name: 'Grand Lighthouse Pier',
    cost: 150,
    maxBoats: 5,
    maxBarrels: 48,
    coinBonus: 20,
    description: 'Unlocks 5 tugboats, Grade 4 master shipments, and +20 coins per dispatch!',
  },
];

export const SEABIRD_TREAT_COST = 25;
export const SEABIRD_LUCKY_BONUS = 15;

export function getPaintJob(id: string): PaintJobDef {
  return PAINT_JOBS.find((p) => p.id === id) ?? PAINT_JOBS[0];
}

export function getPierTier(tier: number): PierTierDef {
  return PIER_TIERS.find((p) => p.tier === tier) ?? PIER_TIERS[0];
}

interface PresetRound {
  mode: RoundMode;
  totalBarrels: number;
  boatCount: number;
  boatCapacity: number;
}

// Carefully sequenced introductory Grade 3/4 rounds so the first 6 shipments teach both modes & remainders smoothly
const INTRO_ROUNDS: PresetRound[] = [
  { mode: 'equal_groups', totalBarrels: 12, boatCount: 3, boatCapacity: 0 }, // 12 ÷ 3 = 4 R 0
  { mode: 'equal_groups', totalBarrels: 14, boatCount: 3, boatCapacity: 0 }, // 14 ÷ 3 = 4 R 2
  { mode: 'capacity_fill', totalBarrels: 11, boatCount: 3, boatCapacity: 4 }, // 11, cap 4 -> 2 boats R 3
  { mode: 'equal_groups', totalBarrels: 17, boatCount: 3, boatCapacity: 0 }, // 17 ÷ 3 = 5 R 2 (slippery possible)
  { mode: 'capacity_fill', totalBarrels: 19, boatCount: 4, boatCapacity: 5 }, // 19, cap 5 -> 3 boats R 4
  { mode: 'equal_groups', totalBarrels: 15, boatCount: 4, boatCapacity: 0 }, // 15 ÷ 4 = 3 R 3
];

export function generateRound(roundNumber: number, pierTier: number): RoundConfig {
  const tierDef = getPierTier(pierTier);

  if (roundNumber <= INTRO_ROUNDS.length) {
    const preset = INTRO_ROUNDS[roundNumber - 1];
    const boatCount = Math.min(preset.boatCount, Math.max(3, tierDef.maxBoats));
    if (preset.mode === 'equal_groups') {
      const q = Math.floor(preset.totalBarrels / boatCount);
      const r = preset.totalBarrels % boatCount;
      return {
        roundNumber,
        mode: 'equal_groups',
        totalBarrels: preset.totalBarrels,
        boatCount,
        boatCapacity: 0,
        expectedQuotient: q,
        expectedRemainder: r,
        allowSlipperyDeck: roundNumber >= 4,
      };
    } else {
      const q = Math.floor(preset.totalBarrels / preset.boatCapacity);
      const r = preset.totalBarrels % preset.boatCapacity;
      const mooredBoats = Math.max(q + 1, Math.min(tierDef.maxBoats, q + 1));
      return {
        roundNumber,
        mode: 'capacity_fill',
        totalBarrels: preset.totalBarrels,
        boatCount: Math.min(tierDef.maxBoats, Math.max(mooredBoats, 3)),
        boatCapacity: preset.boatCapacity,
        expectedQuotient: q,
        expectedRemainder: r,
        allowSlipperyDeck: roundNumber >= 4,
      };
    }
  }

  // Procedural Grade 3 / Grade 4 division problems scaled by Pier Tier
  const mode: RoundMode = roundNumber % 3 === 0 ? 'capacity_fill' : 'equal_groups';
  const maxBoats = tierDef.maxBoats;

  if (mode === 'equal_groups') {
    const minBoats = pierTier >= 3 ? 3 : 2;
    const boatCount = minBoats + Math.floor(Math.random() * (maxBoats - minBoats + 1));
    const maxPerBoat = Math.min(9, Math.floor((tierDef.maxBarrels - boatCount) / boatCount));
    const minPerBoat = 3;
    const q = minPerBoat + Math.floor(Math.random() * Math.max(1, maxPerBoat - minPerBoat + 1));
    // 75% chance of non-zero remainder so Overflow Pier stays meaningful
    const hasRemainder = Math.random() < 0.78;
    const r = hasRemainder ? 1 + Math.floor(Math.random() * (boatCount - 1)) : 0;
    const totalBarrels = boatCount * q + r;
    return {
      roundNumber,
      mode: 'equal_groups',
      totalBarrels,
      boatCount,
      boatCapacity: 0,
      expectedQuotient: q,
      expectedRemainder: r,
      allowSlipperyDeck: true,
    };
  } else {
    // Capacity-fill mode: fill boats of capacity C
    const maxFullBoats = Math.max(2, maxBoats - 1);
    const fullBoats = 2 + Math.floor(Math.random() * (maxFullBoats - 1));
    const minCap = 3;
    const maxCap = Math.min(8, Math.floor((tierDef.maxBarrels - 2) / fullBoats));
    const cap = minCap + Math.floor(Math.random() * Math.max(1, maxCap - minCap + 1));
    const hasRemainder = Math.random() < 0.8;
    const r = hasRemainder ? 1 + Math.floor(Math.random() * (cap - 1)) : 0;
    const totalBarrels = fullBoats * cap + r;
    const mooredBoats = Math.min(maxBoats, fullBoats + 1);
    return {
      roundNumber,
      mode: 'capacity_fill',
      totalBarrels,
      boatCount: mooredBoats,
      boatCapacity: cap,
      expectedQuotient: fullBoats,
      expectedRemainder: r,
      allowSlipperyDeck: true,
    };
  }
}
