import type { RecipeOrder, VesselConfig } from './types';

export const CUPS_PER_PINT = 2;
export const CUPS_PER_QUART = 4;
export const CUPS_PER_GALLON = 16;

export const VESSEL_CONFIGS: VesselConfig[] = [
  {
    id: 'kettle',
    label: 'Broth Kettle',
    shortUnit: '∞ Broth',
    capacityCups: 999,
    textureKey: 'broth_kettle',
    isSource: true,
    liquidRect: { x: 0.26, y: 0.42, w: 0.48, h: 0.08 },
    etchings: [],
  },
  {
    id: 'gallon',
    label: 'Gallon Jug',
    shortUnit: '1 gal (16 c)',
    capacityCups: 16,
    textureKey: 'gallon_jug',
    liquidRect: { x: 0.30, y: 0.40, w: 0.32, h: 0.50 },
    etchings: [
      { cups: 4, label: '1 qt' },
      { cups: 8, label: '2 qt' },
      { cups: 12, label: '3 qt' },
      { cups: 16, label: '1 gal' },
    ],
  },
  {
    id: 'quart',
    label: 'Quart Pitcher',
    shortUnit: '1 qt (4 c)',
    capacityCups: 4,
    textureKey: 'quart_pitcher',
    liquidRect: { x: 0.39, y: 0.53, w: 0.28, h: 0.39 },
    etchings: [
      { cups: 1, label: '1 c' },
      { cups: 2, label: '1 pt' },
      { cups: 3, label: '3 c' },
      { cups: 4, label: '1 qt' },
    ],
  },
  {
    id: 'pint',
    label: 'Pint Mug',
    shortUnit: '1 pt (2 c)',
    capacityCups: 2,
    textureKey: 'pint_mug',
    liquidRect: { x: 0.12, y: 0.54, w: 0.52, h: 0.38 },
    etchings: [
      { cups: 1, label: '1 c' },
      { cups: 2, label: '1 pt' },
    ],
  },
  {
    id: 'cup',
    label: 'Cup Ladle',
    shortUnit: '1 c',
    capacityCups: 1,
    textureKey: 'cup_ladle',
    liquidRect: { x: 0.18, y: 0.72, w: 0.64, h: 0.21 },
    etchings: [{ cups: 1, label: '1 c' }],
  },
  {
    id: 'cauldron',
    label: 'Royal Cauldron',
    shortUnit: 'Target',
    capacityCups: 24,
    textureKey: 'royal_cauldron',
    isTarget: true,
    liquidRect: { x: 0.30, y: 0.55, w: 0.40, h: 0.25 },
    etchings: [
      { cups: 4, label: '1 qt' },
      { cups: 8, label: '2 qt' },
      { cups: 12, label: '3 qt' },
      { cups: 16, label: '1 gal' },
      { cups: 20, label: '5 qt' },
      { cups: 24, label: '6 qt' },
    ],
  },
];

interface CuratedRecipe {
  dishName: string;
  expression: string;
  targetCups: number;
  tier: number;
  hint: string;
}

const CURATED_RECIPES: CuratedRecipe[] = [
  // Tier 1: Direct conversions
  {
    dishName: 'Golden Turnip Consomme',
    expression: '1 qt + 1 pt',
    targetCups: 6,
    tier: 1,
    hint: '1 qt = 4 c, 1 pt = 2 c',
  },
  {
    dishName: "King's Barley Broth",
    expression: '2 qt',
    targetCups: 8,
    tier: 1,
    hint: 'Each quart holds 4 cups',
  },
  {
    dishName: 'Hearthside Onion Bisque',
    expression: '3 pt',
    targetCups: 6,
    tier: 1,
    hint: 'Each pint holds 2 cups',
  },
  {
    dishName: 'Honeyed Carrot Soup',
    expression: '1 qt + 3 c',
    targetCups: 7,
    tier: 1,
    hint: '1 qt = 4 c, plus 3 more cups',
  },
  // Tier 2: Mixed additions
  {
    dishName: "Duke's Mushroom Chowder",
    expression: '2 qt + 1 pt + 1 c',
    targetCups: 11,
    tier: 2,
    hint: '2 qt = 8 c, 1 pt = 2 c, + 1 c',
  },
  {
    dishName: "Knight's Marrow Stew",
    expression: '3 qt + 2 c',
    targetCups: 14,
    tier: 2,
    hint: '3 qt = 12 c, plus 2 cups',
  },
  {
    dishName: 'Royal Saffron Veloute',
    expression: '1 gal + 1 qt',
    targetCups: 20,
    tier: 2,
    hint: '1 gal = 16 c, 1 qt = 4 c',
  },
  {
    dishName: "Queen's Herb Potage",
    expression: '1 qt + 3 pt + 1 c',
    targetCups: 11,
    tier: 2,
    hint: '1 qt = 4 c, 3 pt = 6 c, + 1 c',
  },
  // Tier 3: Subtraction & trading
  {
    dishName: "Baron's Spiced Stock",
    expression: '1 gal - 1 qt',
    targetCups: 12,
    tier: 3,
    hint: 'Fill 1 gal, pour out 1 qt into the pitcher!',
  },
  {
    dishName: 'Castle Rosehip Soup',
    expression: '1 gal - 3 pt',
    targetCups: 10,
    tier: 3,
    hint: '1 gal = 16 c, minus 3 pt (6 c)',
  },
  {
    dishName: 'Royal Truffle Broth',
    expression: '2 qt - 1 pt + 3 c',
    targetCups: 9,
    tier: 3,
    hint: '2 qt (8 c) - 1 pt (2 c) + 3 c',
  },
  {
    dishName: 'Grand Feast Consomme',
    expression: '1 gal + 3 pt',
    targetCups: 22,
    tier: 3,
    hint: '1 gal = 16 c, plus 3 pt (6 c)',
  },
];

const ENDLESS_DISH_NAMES = [
  'Sovereign Golden Bisque',
  'Crown Jewel Broth',
  'Banquet Rosemary Stew',
  'Hearthfire Parsnip Soup',
  'Archduke Garlic Potage',
  'Chancellor Leek Veloute',
  'Court Jester Pepper Broth',
  'Imperial Chestnut Chowder',
];

export function generateRecipe(orderNumber: number): RecipeOrder {
  if (orderNumber <= CURATED_RECIPES.length) {
    const r = CURATED_RECIPES[orderNumber - 1];
    return {
      id: orderNumber,
      dishName: r.dishName,
      expression: r.expression,
      targetCups: r.targetCups,
      tier: r.tier,
      hint: r.hint,
    };
  }

  // Deterministic-friendly procedural Grade 5 mixed customary order (3..22 cups)
  const seed = orderNumber * 2654435761;
  const pick = Math.abs(seed) % 4;
  const dishName = ENDLESS_DISH_NAMES[orderNumber % ENDLESS_DISH_NAMES.length];

  if (pick === 0) {
    const qt = 1 + (Math.abs(seed >> 3) % 3); // 1..3
    const pt = 1 + (Math.abs(seed >> 6) % 3); // 1..3
    const c = 1 + (Math.abs(seed >> 9) % 2); // 1..2
    const target = qt * 4 + pt * 2 + c;
    return {
      id: orderNumber,
      dishName,
      expression: `${qt} qt + ${pt} pt + ${c} c`,
      targetCups: target,
      tier: 4,
      hint: `${qt} qt = ${qt * 4} c, ${pt} pt = ${pt * 2} c, + ${c} c`,
    };
  } else if (pick === 1) {
    const subQt = 1 + (Math.abs(seed >> 4) % 2); // 1..2
    const addPt = 1 + (Math.abs(seed >> 7) % 2); // 1..2
    const target = 16 - subQt * 4 + addPt * 2;
    return {
      id: orderNumber,
      dishName,
      expression: `1 gal - ${subQt} qt + ${addPt} pt`,
      targetCups: target,
      tier: 4,
      hint: `16 c - ${subQt * 4} c + ${addPt * 2} c`,
    };
  } else if (pick === 2) {
    const subPt = 1 + (Math.abs(seed >> 5) % 4); // 1..4
    const subC = Math.abs(seed >> 8) % 2; // 0..1
    const target = 16 - subPt * 2 - subC;
    return {
      id: orderNumber,
      dishName,
      expression: subC > 0 ? `1 gal - ${subPt} pt - ${subC} c` : `1 gal - ${subPt} pt`,
      targetCups: target,
      tier: 4,
      hint: `1 gal = 16 c; subtract ${subPt * 2 + subC} c`,
    };
  } else {
    const addPt = 1 + (Math.abs(seed >> 4) % 3); // 1..3
    const addC = Math.abs(seed >> 7) % 2; // 0..1
    const target = 16 + addPt * 2 + addC;
    return {
      id: orderNumber,
      dishName,
      expression: addC > 0 ? `1 gal + ${addPt} pt + ${addC} c` : `1 gal + ${addPt} pt`,
      targetCups: target,
      tier: 4,
      hint: `1 gal = 16 c; add ${addPt * 2 + addC} c`,
    };
  }
}

export function formatCupsVerbose(cups: number): string {
  if (cups === 0) return '0 c';
  const parts: string[] = [];
  let rem = cups;
  if (rem >= 16) {
    const g = Math.floor(rem / 16);
    parts.push(`${g} gal`);
    rem %= 16;
  }
  if (rem >= 4) {
    const q = Math.floor(rem / 4);
    parts.push(`${q} qt`);
    rem %= 4;
  }
  if (rem >= 2) {
    const p = Math.floor(rem / 2);
    parts.push(`${p} pt`);
    rem %= 2;
  }
  if (rem > 0) {
    parts.push(`${rem} c`);
  }
  return parts.join(' ');
}
