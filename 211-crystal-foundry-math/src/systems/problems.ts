import { ColumnState, OrderProblem } from '../types';

function splitDigits(n: number): [number, number, number] {
  const h = Math.floor(n / 100) % 10;
  const t = Math.floor(n / 10) % 10;
  const o = n % 10;
  return [h, t, o];
}

const CURATED_ORDERS: Array<{ a: number; b: number; label: string }> = [
  { a: 27, b: 16, label: 'Warm-Up Smelt' },
  { a: 48, b: 35, label: 'Amber Surge Order' },
  { a: 67, b: 58, label: 'Double Carry Batch' },
  { a: 158, b: 167, label: 'Three-Column Alloy' },
  { a: 196, b: 108, label: 'Chain Regrouping!' },
  { a: 274, b: 169, label: 'Master Ore Shipment' },
  { a: 385, b: 247, label: 'Deep Furnace Blend' },
  { a: 469, b: 356, label: 'Royal Crystal Ingot' },
];

export function generateOrder(orderNumber: number): OrderProblem {
  if (orderNumber <= CURATED_ORDERS.length) {
    const pick = CURATED_ORDERS[orderNumber - 1];
    return {
      id: orderNumber,
      a: pick.a,
      b: pick.b,
      sum: pick.a + pick.b,
      digitsA: splitDigits(pick.a),
      digitsB: splitDigits(pick.b),
      label: pick.label,
    };
  }

  // Procedural Grade 2 / Grade 3 multi-digit addition with regrouping (sum <= 999)
  let a = 148;
  let b = 175;
  for (let attempt = 0; attempt < 40; attempt++) {
    const hA = 1 + Math.floor(Math.random() * 4); // 1..4
    const hB = 1 + Math.floor(Math.random() * (8 - hA)); // keep hundreds sum <= 8 so carry stays <= 9
    const tA = 2 + Math.floor(Math.random() * 8); // 2..9
    const tB = 2 + Math.floor(Math.random() * 8);
    const oA = 3 + Math.floor(Math.random() * 7); // 3..9
    const oB = 3 + Math.floor(Math.random() * 7);

    const candA = hA * 100 + tA * 10 + oA;
    const candB = hB * 100 + tB * 10 + oB;
    const sum = candA + candB;
    const onesCarry = oA + oB >= 10;
    const tensCarry = tA + tB + (onesCarry ? 1 : 0) >= 10;

    if (sum <= 999 && (onesCarry || tensCarry)) {
      a = candA;
      b = candB;
      break;
    }
  }

  return {
    id: orderNumber,
    a,
    b,
    sum: a + b,
    digitsA: splitDigits(a),
    digitsB: splitDigits(b),
    label: `Foundry Order #${orderNumber}`,
  };
}

export interface ForgeCheckResult {
  ok: boolean;
  reason: string;
  currentWeight: number;
}

export function checkForgeReadiness(
  columns: ColumnState[],
  targetSum: number,
  slagCount: number,
): ForgeCheckResult {
  const currentWeight =
    columns[0].count * 100 + columns[1].count * 10 + columns[2].count;

  if (slagCount > 0) {
    return {
      ok: false,
      reason: 'Clean up the molten slag first!',
      currentWeight,
    };
  }

  // Check if any column has 10 or more crystals (must regroup!)
  for (let i = 2; i >= 0; i--) {
    const col = columns[i];
    if (col.count >= 10) {
      const nextName = i === 2 ? 'TENS' : 'HUNDREDS';
      return {
        ok: false,
        reason: `${col.name} has ${col.count}! Pull the 10→1 lever to regroup into ${nextName}!`,
        currentWeight,
      };
    }
  }

  // Check if any column still needs pouring
  const unpoured = columns.filter((c) => !c.poured);
  if (unpoured.length > 0) {
    // Recommend rightmost unpoured first (Ones -> Tens -> Hundreds)
    const nextCol = unpoured[unpoured.length - 1];
    return {
      ok: false,
      reason: `Pour the ${nextCol.name} chute first!`,
      currentWeight,
    };
  }

  if (currentWeight !== targetSum) {
    return {
      ok: false,
      reason: `Weight is ${currentWeight}, but order needs ${targetSum}!`,
      currentWeight,
    };
  }

  return {
    ok: true,
    reason: `Exact weight ${targetSum} verified!`,
    currentWeight,
  };
}
