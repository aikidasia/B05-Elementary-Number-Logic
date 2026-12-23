import type { ForgeOrder, Fraction, Operation } from '../types';

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(Math.round(a * b)) / gcd(a, b);
}

export function simplify(num: number, den: number): Fraction {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function formatFractionResult(num: number, den: number): {
  raw: string;
  simplified: string | null;
  mixed: string | null;
} {
  const raw = `${num}/${den}`;
  if (num === 0) {
    return { raw, simplified: '0', mixed: null };
  }
  const simp = simplify(num, den);
  let simplified: string | null = null;
  if (simp.den !== den) {
    simplified = simp.den === 1 ? `${simp.num}` : `${simp.num}/${simp.den}`;
  }
  let mixed: string | null = null;
  if (simp.num > simp.den && simp.den > 1) {
    const whole = Math.floor(simp.num / simp.den);
    const rem = simp.num % simp.den;
    mixed = `${whole} ${rem}/${simp.den}`;
  } else if (simp.num === simp.den) {
    simplified = '1';
  }
  return { raw, simplified, mixed };
}

const ORDINAL_NAMES: Record<number, string> = {
  1: 'wholes',
  2: 'halves',
  3: 'thirds',
  4: 'fourths',
  5: 'fifths',
  6: 'sixths',
  7: 'sevenths',
  8: 'eighths',
  9: 'ninths',
  10: 'tenths',
  11: 'elevenths',
  12: 'twelfths',
  14: 'fourteenths',
  15: 'fifteenths',
  16: 'sixteenths',
  18: 'eighteenths',
  20: 'twentieths',
  24: 'twenty-fourths',
  30: 'thirtieths',
  36: 'thirty-sixths',
  40: 'fortieths',
  48: 'forty-eighths',
};

export function denominatorName(den: number): string {
  if (ORDINAL_NAMES[den]) return ORDINAL_NAMES[den];
  const mod100 = den % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${den}ths`;
  const mod10 = den % 10;
  if (mod10 === 1) return `${den}sts`;
  if (mod10 === 2) return `${den}nds`;
  if (mod10 === 3) return `${den}rds`;
  return `${den}ths`;
}

export const FORGE_ORDERS: ForgeOrder[] = [
  {
    id: 1,
    title: 'Apprentice Seam',
    a: { num: 1, den: 2 },
    b: { num: 1, den: 4 },
    op: '+',
    hint: 'Slice the amethyst bar (1/2) horizontally by 2 to match fourths!',
  },
  {
    id: 2,
    title: 'Twelfth-Grid Alloy',
    a: { num: 2, den: 3 },
    b: { num: 1, den: 4 },
    op: '+',
    hint: 'Cut thirds ×4 and fourths ×3 so both bars become twelfths.',
  },
  {
    id: 3,
    title: 'Sapphire Carve',
    a: { num: 3, den: 4 },
    b: { num: 1, den: 3 },
    op: '-',
    hint: 'Match both bars to twelfths, then subtract the sapphire units.',
  },
  {
    id: 4,
    title: 'Tenth-Prism Fuse',
    a: { num: 2, den: 5 },
    b: { num: 1, den: 2 },
    op: '+',
  },
  {
    id: 5,
    title: 'Artisan Trim',
    a: { num: 5, den: 6 },
    b: { num: 1, den: 4 },
    op: '-',
  },
  {
    id: 6,
    title: 'Twentieth Etching',
    a: { num: 3, den: 5 },
    b: { num: 1, den: 4 },
    op: '-',
  },
  {
    id: 7,
    title: 'Overflow Ingot',
    a: { num: 2, den: 3 },
    b: { num: 3, den: 4 },
    op: '+',
  },
  {
    id: 8,
    title: 'Sixth-Facet Cut',
    a: { num: 5, den: 6 },
    b: { num: 1, den: 3 },
    op: '-',
  },
  {
    id: 9,
    title: 'Twin-Bar Crucible',
    a: { num: 3, den: 4 },
    b: { num: 2, den: 5 },
    op: '+',
  },
  {
    id: 10,
    title: 'Master Foundry Seal',
    a: { num: 7, den: 8 },
    b: { num: 1, den: 6 },
    op: '-',
  },
];

const ENDLESS_DENOM_PAIRS: Array<[number, number]> = [
  [2, 3],
  [2, 5],
  [3, 4],
  [3, 5],
  [4, 5],
  [4, 6],
  [3, 8],
  [6, 8],
  [4, 10],
  [5, 6],
];

export function generateEndlessOrder(orderNum: number): ForgeOrder {
  // Deterministic-friendly pseudo-random seeded by orderNum
  const pair = ENDLESS_DENOM_PAIRS[(orderNum * 7 + 3) % ENDLESS_DENOM_PAIRS.length];
  const swap = orderNum % 2 === 1;
  const denA = swap ? pair[1] : pair[0];
  const denB = swap ? pair[0] : pair[1];
  const op: Operation = orderNum % 3 === 0 ? '-' : '+';

  let numA = ((orderNum * 5 + 1) % (denA - 1)) + 1;
  let numB = ((orderNum * 3 + 1) % (denB - 1)) + 1;

  if (op === '-') {
    // Ensure a > b so subtraction result is strictly positive
    if (numA * denB <= numB * denA) {
      numA = denA - 1;
      numB = 1;
      if (numA * denB <= numB * denA) {
        return {
          id: orderNum,
          title: `Master Order #${orderNum}`,
          a: { num: 5, den: 6 },
          b: { num: 1, den: 4 },
          op: '-',
        };
      }
    }
  }

  return {
    id: orderNum,
    title: `Master Order #${orderNum}`,
    a: { num: numA, den: denA },
    b: { num: numB, den: denB },
    op,
  };
}
