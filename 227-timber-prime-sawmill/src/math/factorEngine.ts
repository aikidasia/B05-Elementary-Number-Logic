import type { FactorPairOption, ShiftConfig } from '../types';

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function primeFactorization(n: number): number[] {
  const factors: number[] = [];
  let rem = n;
  let d = 2;
  while (d * d <= rem) {
    while (rem % d === 0) {
      factors.push(d);
      rem = Math.floor(rem / d);
    }
    d += d === 2 ? 1 : 2;
  }
  if (rem > 1) factors.push(rem);
  return factors;
}

/**
 * Tough wood knots are composite numbers that require at least 2 splits
 * (i.e. 3 or more prime factors, such as 12, 18, 24, 36, 48, 60, 72...).
 */
export function isKnottyNumber(n: number): boolean {
  if (isPrime(n) || n < 12) return false;
  return primeFactorization(n).length >= 3;
}

/**
 * Returns all unique non-trivial factor pairs [a, b] with 2 <= a <= b and a * b === n.
 */
export function getValidFactorPairs(n: number): Array<[number, number]> {
  const pairs: Array<[number, number]> = [];
  const limit = Math.floor(Math.sqrt(n));
  for (let a = 2; a <= limit; a++) {
    if (n % a === 0) {
      pairs.push([a, n / a]);
    }
  }
  return pairs;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates 4 factor pair choices for a composite number n:
 * - Includes 1 or 2 valid factor pairs (if multiple exist, up to 2 valid pairs)
 * - Fills the remaining slots with plausible Grade-4 multiplication distractors
 *   where a >= 2, b >= 2, and a * b !== n.
 */
export function generateFactorOptions(n: number): FactorPairOption[] {
  const valid = shuffle(getValidFactorPairs(n));
  const numValid = valid.length >= 2 ? 2 : 1;
  const chosenValid: FactorPairOption[] = valid.slice(0, numValid).map(([a, b]) => ({
    a,
    b,
    isValid: true,
  }));

  const usedKeys = new Set<string>(
    chosenValid.map((p) => `${Math.min(p.a, p.b)}x${Math.max(p.a, p.b)}`)
  );

  // Build candidate distractors close in product to n
  const candidates: Array<[number, number]> = [];
  const maxFactor = Math.min(Math.max(12, Math.ceil(n / 2)), 20);

  // Near-miss perturbations from valid pairs first (great pedagogical distractors)
  for (const [va, vb] of valid) {
    const deltas = [
      [va, vb + 1],
      [va, vb - 1],
      [va + 1, vb],
      [va - 1, vb],
      [va + 1, vb - 1],
      [va - 1, vb + 1],
      [va, vb + 2],
      [va + 2, vb - 1],
    ];
    for (const [ca, cb] of deltas) {
      if (ca >= 2 && cb >= 2 && ca * cb !== n) {
        const lo = Math.min(ca, cb);
        const hi = Math.max(ca, cb);
        candidates.push([lo, hi]);
      }
    }
  }

  // Fallback sweep near n if still short
  for (let a = 2; a <= maxFactor; a++) {
    const approxB = Math.max(2, Math.round(n / a));
    for (let db = -2; db <= 2; db++) {
      const b = approxB + db;
      if (b >= 2 && a * b !== n && Math.abs(a * b - n) <= Math.max(6, Math.floor(n * 0.35))) {
        candidates.push([Math.min(a, b), Math.max(a, b)]);
      }
    }
  }

  const distractors: FactorPairOption[] = [];
  for (const [a, b] of shuffle(candidates)) {
    if (distractors.length >= 4 - chosenValid.length) break;
    const key = `${a}x${b}`;
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      distractors.push({ a, b, isValid: false });
    }
  }

  // Absolute safety fallback for very small numbers like 4
  let safetyA = 2;
  let safetyB = 3;
  while (distractors.length < 4 - chosenValid.length) {
    if (safetyA * safetyB !== n) {
      const lo = Math.min(safetyA, safetyB);
      const hi = Math.max(safetyA, safetyB);
      const key = `${lo}x${hi}`;
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        distractors.push({ a: lo, b: hi, isValid: false });
      }
    }
    safetyB++;
    if (safetyB > 9) {
      safetyA++;
      safetyB = safetyA;
    }
  }

  return shuffle([...chosenValid, ...distractors]);
}

export const SHIFTS: ShiftConfig[] = [
  {
    shiftNumber: 1,
    title: 'Morning Cedar Run',
    logs: [12, 9, 7, 15, 16],
  },
  {
    shiftNumber: 2,
    title: 'Twin-Blade Timber',
    logs: [18, 11, 20, 21, 24],
  },
  {
    shiftNumber: 3,
    title: 'Knotty Redwood',
    logs: [28, 13, 30, 32, 36],
  },
  {
    shiftNumber: 4,
    title: 'Ironbark Rush',
    logs: [40, 17, 42, 45, 48],
  },
  {
    shiftNumber: 5,
    title: 'Old Growth Giants',
    logs: [54, 19, 56, 60, 64, 72],
  },
  {
    shiftNumber: 6,
    title: 'Master Millwright',
    logs: [81, 23, 84, 90, 96, 100],
  },
];

const OVERTIME_COMPOSITES = [24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 72, 75, 80, 81, 84, 90, 96, 98, 100];
const OVERTIME_PRIMES = [13, 17, 19, 23, 29, 31, 37, 41, 43];

export function getShiftConfig(shiftNumber: number): ShiftConfig {
  const preset = SHIFTS[shiftNumber - 1];
  if (preset) return preset;

  const logs: number[] = [];
  const compPool = shuffle(OVERTIME_COMPOSITES);
  const primePool = shuffle(OVERTIME_PRIMES);
  logs.push(compPool[0], compPool[1], primePool[0], compPool[2], compPool[3], compPool[4]);
  return {
    shiftNumber,
    title: `Overtime Shift #${shiftNumber}`,
    logs,
  };
}
