import { ClusterChoice, CustomerOrder } from './types';

export const CUSTOMER_NAMES = ['Grandma Rose', 'Leo', 'Mr. Barnaby', 'Clara'];

const FRIENDLY_START_COUNTS = [7, 8, 6, 5, 9];

export function createCustomerOrder(orderIndex: number, prevFilled: number): CustomerOrder {
  const customerFrame = orderIndex % CUSTOMER_NAMES.length;
  const customerName = CUSTOMER_NAMES[customerFrame];

  let filled: number;
  if (orderIndex < 3) {
    const pool = FRIENDLY_START_COUNTS.filter((n) => n !== prevFilled);
    filled = pool[Math.floor(Math.random() * pool.length)];
  } else {
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== prevFilled);
    filled = pool[Math.floor(Math.random() * pool.length)];
  }

  const baseFlavor = Math.floor(Math.random() * 4);
  const muffinFlavors: number[] = [];
  for (let i = 0; i < 10; i++) {
    muffinFlavors.push(i < filled ? baseFlavor : -1);
  }

  // Gentle difficulty ramp that stays cozy and kid-friendly
  const drainRate = Math.min(4.8, 2.2 + orderIndex * 0.16);

  return {
    customerFrame,
    customerName,
    initialFilled: filled,
    currentFilled: filled,
    muffinFlavors,
    patience: 100,
    maxPatience: 100,
    patienceDrainPerSec: drainRate,
    breathsTaken: 0,
  };
}

/**
 * Generates 4 draggable pastry cluster choices for a given needed count (1..9).
 * Always includes the exact complement (`needed`), at least one overfill distractor
 * (when possible), and smaller/varied building blocks so players can either complete
 * the bond in one drag or combine two smaller clusters.
 */
export function generateClusterChoices(needed: number, baseFlavor: number): ClusterChoice[] {
  const counts = new Set<number>();
  counts.add(needed);

  // Add an overfill distractor if needed < 9
  if (needed < 9) {
    const overChoices = [needed + 1, needed + 2].filter((n) => n <= 9);
    counts.add(overChoices[Math.floor(Math.random() * overChoices.length)]);
  }

  // Add a smaller cluster if needed > 1 (allows underfill + combine)
  if (needed > 1) {
    const underChoices: number[] = [];
    for (let c = 1; c < needed; c++) underChoices.push(c);
    counts.add(underChoices[Math.floor(Math.random() * underChoices.length)]);
  }

  // Fill remaining slots up to 4 unique counts in 1..9
  const allCandidates = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  while (counts.size < 4) {
    const pick = allCandidates[Math.floor(Math.random() * allCandidates.length)];
    counts.add(pick);
  }

  const arr = Array.from(counts);
  // Shuffle deterministically-friendly with Fisher-Yates
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr.map((count, idx) => ({
    id: idx,
    count,
    flavor: (baseFlavor + idx + 1) % 4,
    used: false,
  }));
}

/**
 * Returns local (dx, dy) offsets in [-1, 1] for rendering `count` (1..9) muffins
 * neatly on a circular doily plate so kids can easily count / subitize them.
 */
export function getClusterOffsets(count: number): Array<{ x: number; y: number }> {
  switch (count) {
    case 1:
      return [{ x: 0, y: 0 }];
    case 2:
      return [
        { x: -0.34, y: 0 },
        { x: 0.34, y: 0 },
      ];
    case 3:
      return [
        { x: 0, y: -0.34 },
        { x: -0.36, y: 0.28 },
        { x: 0.36, y: 0.28 },
      ];
    case 4:
      return [
        { x: -0.33, y: -0.33 },
        { x: 0.33, y: -0.33 },
        { x: -0.33, y: 0.33 },
        { x: 0.33, y: 0.33 },
      ];
    case 5:
      return [
        { x: -0.44, y: -0.4 },
        { x: 0.44, y: -0.4 },
        { x: 0, y: 0 },
        { x: -0.44, y: 0.4 },
        { x: 0.44, y: 0.4 },
      ];
    case 6:
      return [
        { x: -0.5, y: -0.32 },
        { x: 0, y: -0.32 },
        { x: 0.5, y: -0.32 },
        { x: -0.5, y: 0.32 },
        { x: 0, y: 0.32 },
        { x: 0.5, y: 0.32 },
      ];
    case 7:
      return [
        { x: -0.46, y: -0.48 },
        { x: 0, y: -0.48 },
        { x: 0.46, y: -0.48 },
        { x: -0.5, y: 0.04 },
        { x: 0, y: 0.04 },
        { x: 0.5, y: 0.04 },
        { x: 0, y: 0.52 },
      ];
    case 8:
      return [
        { x: -0.56, y: -0.3 },
        { x: -0.19, y: -0.3 },
        { x: 0.19, y: -0.3 },
        { x: 0.56, y: -0.3 },
        { x: -0.56, y: 0.3 },
        { x: -0.19, y: 0.3 },
        { x: 0.19, y: 0.3 },
        { x: 0.56, y: 0.3 },
      ];
    default: // 9
      return [
        { x: -0.48, y: -0.48 },
        { x: 0, y: -0.48 },
        { x: 0.48, y: -0.48 },
        { x: -0.48, y: 0 },
        { x: 0, y: 0 },
        { x: 0.48, y: 0 },
        { x: -0.48, y: 0.48 },
        { x: 0, y: 0.48 },
        { x: 0.48, y: 0.48 },
      ];
  }
}
