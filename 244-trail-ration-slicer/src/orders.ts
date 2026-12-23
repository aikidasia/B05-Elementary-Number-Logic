import type { LoafFlavor, OperationMode, OrderDef, ValidationResult } from './types';

export const SHIFT_ORDER_COUNT = 10;

export const CURATED_ORDERS: OrderDef[] = [
  {
    id: 1,
    crewName: 'Pine Ridge Patrol',
    loafFlavor: 'honey',
    mode: 'whole_by_unit',
    wholeCount: 2,
    unitDenom: 2,
    hikerCount: 0,
    prompt: 'Pack 2 whole honey-oat loaves into 1/2-loaf hiking portions.',
  },
  {
    id: 2,
    crewName: 'Cedar Creek Scouts',
    loafFlavor: 'berry',
    mode: 'unit_by_whole',
    wholeCount: 1,
    unitDenom: 2,
    hikerCount: 2,
    prompt: 'Share a leftover 1/2-loaf of wild berry bread evenly among 2 hikers.',
  },
  {
    id: 3,
    crewName: 'Summit Trail Crew',
    loafFlavor: 'maple',
    mode: 'whole_by_unit',
    wholeCount: 3,
    unitDenom: 4,
    hikerCount: 0,
    prompt: 'Pack 3 whole maple-nut loaves into 1/4-loaf hiking portions.',
  },
  {
    id: 4,
    crewName: 'Eagle Peak Team',
    loafFlavor: 'honey',
    mode: 'unit_by_whole',
    wholeCount: 1,
    unitDenom: 3,
    hikerCount: 4,
    prompt: 'Share a leftover 1/3-loaf of honey-oat bread evenly among 4 hikers.',
  },
  {
    id: 5,
    crewName: 'Granite Pass Rangers',
    loafFlavor: 'berry',
    mode: 'whole_by_unit',
    wholeCount: 2,
    unitDenom: 3,
    hikerCount: 0,
    prompt: 'Pack 2 whole wild berry loaves into 1/3-loaf hiking portions.',
  },
  {
    id: 6,
    crewName: 'Timberline Pair',
    loafFlavor: 'maple',
    mode: 'unit_by_whole',
    wholeCount: 1,
    unitDenom: 4,
    hikerCount: 2,
    prompt: 'Share a leftover 1/4-loaf of maple-nut bread evenly among 2 hikers.',
  },
  {
    id: 7,
    crewName: 'Redwood Basecamp',
    loafFlavor: 'honey',
    mode: 'whole_by_unit',
    wholeCount: 4,
    unitDenom: 2,
    hikerCount: 0,
    prompt: 'Pack 4 whole honey-oat loaves into 1/2-loaf hiking portions.',
  },
  {
    id: 8,
    crewName: 'Canyon Overlook Duo',
    loafFlavor: 'berry',
    mode: 'unit_by_whole',
    wholeCount: 1,
    unitDenom: 5,
    hikerCount: 2,
    prompt: 'Share a leftover 1/5-loaf of wild berry bread evenly among 2 hikers.',
  },
  {
    id: 9,
    crewName: 'Alpine Switchback Crew',
    loafFlavor: 'maple',
    mode: 'whole_by_unit',
    wholeCount: 2,
    unitDenom: 5,
    hikerCount: 0,
    prompt: 'Pack 2 whole maple-nut loaves into 1/5-loaf hiking portions.',
  },
  {
    id: 10,
    crewName: 'Glacier Point Trio',
    loafFlavor: 'honey',
    mode: 'unit_by_whole',
    wholeCount: 1,
    unitDenom: 3,
    hikerCount: 3,
    prompt: 'Share a leftover 1/3-loaf of honey-oat bread evenly among 3 hikers.',
  },
];

const CREW_NAMES = [
  'Aspen Ridge Crew',
  'Misty Falls Hikers',
  'Meadow Trail Scouts',
  'North Star Outfitter',
  'Sunset Peak Rangers',
  'Bear Creek Backpackers',
];

const FLAVORS: LoafFlavor[] = ['honey', 'berry', 'maple'];
const FLAVOR_LABELS: Record<LoafFlavor, string> = {
  honey: 'honey-oat',
  berry: 'wild berry',
  maple: 'maple-nut',
};

export function getOrderForIndex(index: number): OrderDef {
  if (index < CURATED_ORDERS.length) {
    return CURATED_ORDERS[index];
  }
  const seed = index + 1;
  const mode: OperationMode = index % 2 === 0 ? 'whole_by_unit' : 'unit_by_whole';
  const loafFlavor = FLAVORS[seed % FLAVORS.length];
  const crewName = CREW_NAMES[seed % CREW_NAMES.length];

  if (mode === 'whole_by_unit') {
    const wholeOptions = [2, 3, 4];
    const denomOptions = [2, 3, 4, 5];
    const wholeCount = wholeOptions[(seed * 3) % wholeOptions.length];
    const unitDenom = denomOptions[(seed * 5) % denomOptions.length];
    return {
      id: seed,
      crewName,
      loafFlavor,
      mode,
      wholeCount,
      unitDenom,
      hikerCount: 0,
      prompt: `Pack ${wholeCount} whole ${FLAVOR_LABELS[loafFlavor]} loaves into 1/${unitDenom}-loaf hiking portions.`,
    };
  } else {
    const denomOptions = [2, 3, 4, 5];
    const hikerOptions = [2, 3, 4];
    const unitDenom = denomOptions[(seed * 7) % denomOptions.length];
    const hikerCount = hikerOptions[(seed * 2) % hikerOptions.length];
    return {
      id: seed,
      crewName,
      loafFlavor,
      mode,
      wholeCount: 1,
      unitDenom,
      hikerCount,
      prompt: `Share a leftover 1/${unitDenom}-loaf of ${FLAVOR_LABELS[loafFlavor]} bread evenly among ${hikerCount} hikers.`,
    };
  }
}

export function getEquationPrompt(order: OrderDef): string {
  if (order.mode === 'whole_by_unit') {
    return `${order.wholeCount} ÷ 1/${order.unitDenom} = ?`;
  }
  return `1/${order.unitDenom} ÷ ${order.hikerCount} = ?`;
}

export function getWrongModeExplanation(order: OrderDef): string {
  if (order.mode === 'unit_by_whole') {
    return `We're splitting a 1/${order.unitDenom} piece among ${order.hikerCount} hikers, so each share gets smaller!`;
  }
  return `We're slicing ${order.wholeCount} whole loaves into 1/${order.unitDenom}-loaf pieces, which makes more portions!`;
}

export function getTargetPartsPerBar(order: OrderDef): number {
  return order.mode === 'whole_by_unit' ? order.unitDenom : order.hikerCount;
}

export function getExpectedPortionCount(order: OrderDef): number {
  return order.mode === 'whole_by_unit'
    ? order.wholeCount * order.unitDenom
    : order.hikerCount;
}

export function getPieceFractionLabel(order: OrderDef, partsInBar: number): string {
  if (order.mode === 'whole_by_unit') {
    return partsInBar <= 1 ? '1' : `1/${partsInBar}`;
  }
  const totalDenom = order.unitDenom * Math.max(1, partsInBar);
  return `1/${totalDenom}`;
}

export function validatePackedOrder(
  order: OrderDef,
  partsPerLoaf: number[],
  packedCount: number
): ValidationResult {
  if (order.mode === 'whole_by_unit') {
    const targetParts = order.unitDenom;
    const expectedTotal = order.wholeCount * order.unitDenom;
    const allMatchSize = partsPerLoaf.every((p) => p === targetParts);

    if (allMatchSize && packedCount === expectedTotal) {
      return {
        ok: true,
        equationText: `${order.wholeCount} ÷ 1/${order.unitDenom} = ${expectedTotal} portions!`,
        explanation: `${order.wholeCount} whole loaves sliced into 1/${order.unitDenom} pieces make ${expectedTotal} trail ration pouches.`,
      };
    }

    const firstParts = partsPerLoaf[0] ?? 1;
    const uniform = partsPerLoaf.every((p) => p === firstParts);
    if (!uniform) {
      return {
        ok: false,
        equationText: '',
        explanation: `Your loaves have different slice sizes! Slice every loaf into ${targetParts} equal pieces (1/${targetParts} each).`,
      };
    }
    return {
      ok: false,
      equationText: '',
      explanation: `Those are 1/${firstParts} pieces (${packedCount} portions), but the order needs 1/${targetParts}-loaf portions. Reset cuts and slice each loaf into ${targetParts} parts!`,
    };
  } else {
    const targetHikers = order.hikerCount;
    const parts = partsPerLoaf[0] ?? 1;
    const resultDenom = order.unitDenom * targetHikers;
    const actualDenom = order.unitDenom * parts;

    if (parts === targetHikers && packedCount === targetHikers) {
      return {
        ok: true,
        equationText: `1/${order.unitDenom} ÷ ${targetHikers} = 1/${resultDenom} loaf each!`,
        explanation: `Subdividing 1/${order.unitDenom} among ${targetHikers} hikers gives each hiker 1/${resultDenom} of a whole loaf.`,
      };
    }

    return {
      ok: false,
      equationText: '',
      explanation: `You made ${parts} pieces of 1/${actualDenom}, but ${targetHikers} hikers need equal shares. Reset cuts and divide the 1/${order.unitDenom} piece into ${targetHikers} equal parts!`,
    };
  }
}
