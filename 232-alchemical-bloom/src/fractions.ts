import { ElixirColor, Fraction, LevelConfig, MismatchInfo } from './types';

export const ELIXIR_COLORS: ElixirColor[] = [
  {
    name: 'Amber Sun',
    bodyHex: 0xe69524,
    glowHex: 0xffd26a,
    topHex: 0xffe89e,
    cssHex: '#f5a631',
  },
  {
    name: 'Emerald Dew',
    bodyHex: 0x24b56d,
    glowHex: 0x6ff5b3,
    topHex: 0xb8ffdb,
    cssHex: '#4de39a',
  },
  {
    name: 'Golden Honey',
    bodyHex: 0xd9ad26,
    glowHex: 0xffe478,
    topHex: 0xfff3b8,
    cssHex: '#f4cc6c',
  },
  {
    name: 'Jade Nectar',
    bodyHex: 0x1e9b8a,
    glowHex: 0x5ae6d1,
    topHex: 0xaefaf0,
    cssHex: '#43d4be',
  },
  {
    name: 'Citrus Glow',
    bodyHex: 0x94c425,
    glowHex: 0xcff562,
    topHex: 0xeaffad,
    cssHex: '#b4e647',
  },
];

export const GRID_DENOMINATORS = [2, 4, 6, 8, 10, 12, 16, 20];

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
  return Math.abs(a * b) / gcd(a, b);
}

export function lcdOf(fractions: Fraction[]): number {
  return fractions.reduce((acc, f) => lcm(acc, f.den), 1);
}

export function fracValue(f: Fraction): number {
  return f.num / f.den;
}

export function compareFractions(a: Fraction, b: Fraction): number {
  return a.num * b.den - b.num * a.den;
}

export function formatFraction(f: Fraction): string {
  return `${f.num}/${f.den}`;
}

export function isSortedAscending(fractions: Fraction[]): boolean {
  for (let i = 0; i < fractions.length - 1; i++) {
    if (compareFractions(fractions[i], fractions[i + 1]) > 0) {
      return false;
    }
  }
  return true;
}

export function findFirstMismatch(fractions: Fraction[]): MismatchInfo | null {
  for (let i = 0; i < fractions.length - 1; i++) {
    if (compareFractions(fractions[i], fractions[i + 1]) > 0) {
      const left = fractions[i];
      const right = fractions[i + 1];
      const commonDen = lcm(left.den, right.den);
      return {
        leftIndex: i,
        rightIndex: i + 1,
        left,
        right,
        commonDen,
        leftScaled: left.num * (commonDen / left.den),
        rightScaled: right.num * (commonDen / right.den),
      };
    }
  }
  return null;
}

export const LEVELS: LevelConfig[] = [
  {
    round: 1,
    title: 'Benchmark Warm-Up',
    hint: 'Use the 1/2 Benchmark line to compare quarters',
    fractions: [
      { num: 3, den: 4 },
      { num: 1, den: 4 },
    ],
    recommendedGridDen: 4,
  },
  {
    round: 2,
    title: 'The 1/2 Balance',
    hint: 'Which flask is less than 1/2, equal to 1/2, and greater than 1/2?',
    fractions: [
      { num: 3, den: 4 },
      { num: 1, den: 3 },
      { num: 1, den: 2 },
    ],
    recommendedGridDen: 12,
  },
  {
    round: 3,
    title: 'Eighths Around Half',
    hint: 'Compare 3/8, 1/2, and 5/8 using eighths on the grid',
    fractions: [
      { num: 5, den: 8 },
      { num: 3, den: 8 },
      { num: 1, den: 2 },
    ],
    recommendedGridDen: 8,
  },
  {
    round: 4,
    title: 'Twelfths & Sixths',
    hint: 'Try the 12ths grid to compare 2/3 and 5/6 cleanly',
    fractions: [
      { num: 5, den: 6 },
      { num: 1, den: 4 },
      { num: 2, den: 3 },
    ],
    recommendedGridDen: 12,
  },
  {
    round: 5,
    title: 'Tenths & Fifths Elixir',
    hint: 'Align fifths and tenths on the 10ths grid',
    fractions: [
      { num: 7, den: 10 },
      { num: 1, den: 5 },
      { num: 4, den: 5 },
      { num: 1, den: 2 },
    ],
    recommendedGridDen: 10,
  },
  {
    round: 6,
    title: 'Precision Twelfths',
    hint: 'Compare 1/3 (4/12) and 5/12 using the 12ths grid',
    fractions: [
      { num: 5, den: 6 },
      { num: 5, den: 12 },
      { num: 3, den: 4 },
      { num: 1, den: 3 },
    ],
    recommendedGridDen: 12,
  },
  {
    round: 7,
    title: 'Eighths Conservatory',
    hint: 'Order all four flasks from least to greatest',
    fractions: [
      { num: 7, den: 8 },
      { num: 3, den: 8 },
      { num: 5, den: 8 },
      { num: 1, den: 4 },
    ],
    recommendedGridDen: 8,
  },
  {
    round: 8,
    title: 'Master Botanist Scale',
    hint: 'Arrange all five elixirs using 1/2 and 12ths',
    fractions: [
      { num: 5, den: 6 },
      { num: 1, den: 3 },
      { num: 3, den: 4 },
      { num: 1, den: 6 },
      { num: 1, den: 2 },
    ],
    recommendedGridDen: 12,
  },
];

// Deterministic seeded shuffle for endless mastery rounds after Round 8
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getLevelConfig(round: number): LevelConfig {
  if (round >= 1 && round <= LEVELS.length) {
    return LEVELS[round - 1];
  }
  const rng = seededRandom(round * 9301 + 49297);
  const pools: { den: number; items: Fraction[] }[] = [
    {
      den: 12,
      items: [
        { num: 1, den: 6 },
        { num: 1, den: 4 },
        { num: 1, den: 3 },
        { num: 5, den: 12 },
        { num: 1, den: 2 },
        { num: 7, den: 12 },
        { num: 2, den: 3 },
        { num: 3, den: 4 },
        { num: 5, den: 6 },
        { num: 11, den: 12 },
      ],
    },
    {
      den: 10,
      items: [
        { num: 1, den: 5 },
        { num: 3, den: 10 },
        { num: 2, den: 5 },
        { num: 1, den: 2 },
        { num: 3, den: 5 },
        { num: 7, den: 10 },
        { num: 4, den: 5 },
        { num: 9, den: 10 },
      ],
    },
    {
      den: 8,
      items: [
        { num: 1, den: 8 },
        { num: 1, den: 4 },
        { num: 3, den: 8 },
        { num: 1, den: 2 },
        { num: 5, den: 8 },
        { num: 3, den: 4 },
        { num: 7, den: 8 },
      ],
    },
  ];
  const pool = pools[(round - 1) % pools.length];
  const copy = [...pool.items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const count = 5;
  const chosen = copy.slice(0, count);
  // Guarantee not already sorted
  if (isSortedAscending(chosen)) {
    [chosen[0], chosen[chosen.length - 1]] = [chosen[chosen.length - 1], chosen[0]];
  }
  return {
    round,
    title: `Mastery Blend #${round}`,
    hint: `Compare all ${count} flasks using ${pool.den}ths`,
    fractions: chosen,
    recommendedGridDen: pool.den,
  };
}
