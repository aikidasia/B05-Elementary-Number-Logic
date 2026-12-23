import { DifficultyMode, SubtractionOrder } from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeOrder(
  id: number,
  minuend: number,
  subtrahend: number,
  priority: boolean,
  label: string,
  tier: 1 | 2 | 3
): SubtractionOrder {
  return {
    id,
    minuend,
    subtrahend,
    difference: minuend - subtrahend,
    priority,
    label,
    tier,
  };
}

/**
 * Generates a 2-digit or 3-digit subtraction problem that requires borrowing in Ones.
 */
function genTier1(id: number, priority: boolean): SubtractionOrder {
  if (id === 1) {
    // Clean 2-digit warm-up with 1 borrow (e.g., 52 - 17, 74 - 28)
    const tTop = randInt(4, 8);
    const tBot = randInt(1, tTop - 2);
    const oTop = randInt(1, 5);
    const oBot = randInt(oTop + 2, 9);
    const minuend = tTop * 10 + oTop;
    const subtrahend = tBot * 10 + oBot;
    return makeOrder(id, minuend, subtrahend, priority, 'Timber Pack', 1);
  }
  // 3-digit with 1 borrow in Ones
  const hTop = randInt(2, 6);
  const hBot = randInt(1, hTop - 1);
  const tTop = randInt(3, 8);
  const tBot = randInt(1, tTop - 1);
  const oTop = randInt(1, 5);
  const oBot = randInt(oTop + 2, 9);
  return makeOrder(
    id,
    hTop * 100 + tTop * 10 + oTop,
    hBot * 100 + tBot * 10 + oBot,
    priority,
    'Bridge Bolts',
    1
  );
}

/**
 * Generates a 3-digit subtraction problem requiring double regrouping (Ones & Tens).
 */
function genTier2(id: number, priority: boolean): SubtractionOrder {
  const hTop = randInt(4, 8);
  const hBot = randInt(1, hTop - 2);
  const tTop = randInt(1, 5);
  const tBot = randInt(tTop + 1, 8);
  const oTop = randInt(1, 5);
  const oBot = randInt(oTop + 2, 9);
  const labels = ['Cable Spools', 'Lantern Oil', 'Summit Rations', 'Pulley Gears'];
  return makeOrder(
    id,
    hTop * 100 + tTop * 10 + oTop,
    hBot * 100 + tBot * 10 + oBot,
    priority,
    labels[id % labels.length],
    2
  );
}

/**
 * Generates a 3-digit subtraction problem requiring borrowing ACROSS ZERO (e.g., 302 - 147 or 500 - 236).
 */
function genTier3AcrossZero(id: number, priority: boolean): SubtractionOrder {
  const hTop = randInt(3, 8);
  const hBot = randInt(1, hTop - 2);
  const tTop = 0; // Zero in Tens!
  const tBot = randInt(2, 8);
  const oTop = id % 2 === 0 ? 0 : randInt(1, 4);
  const oBot = randInt(oTop + 2, 9);
  const labels = ['Priority Steel', 'Avalanche Kit', 'Bridge Cables', 'Alpine Express'];
  return makeOrder(
    id,
    hTop * 100 + tTop * 10 + oTop,
    hBot * 100 + tBot * 10 + oBot,
    priority,
    labels[id % labels.length],
    3
  );
}

export function generateShiftOrders(mode: DifficultyMode): SubtractionOrder[] {
  const orders: SubtractionOrder[] = [];
  if (mode === 'zeros') {
    for (let i = 1; i <= 8; i++) {
      const priority = i === 2 || i === 5 || i === 8;
      orders.push(genTier3AcrossZero(i, priority));
    }
    return orders;
  }

  if (mode === 'relaxed') {
    orders.push(genTier1(1, false));
    orders.push(genTier1(2, false));
    orders.push(genTier2(3, false));
    orders.push(genTier2(4, false));
    orders.push(genTier3AcrossZero(5, false));
    orders.push(genTier3AcrossZero(6, false));
    return orders;
  }

  // Standard 8-order progressive shift:
  // 1-2: Simple borrowing (2-digit then 3-digit)
  // 3-5: Double regrouping (order 3 is Priority!)
  // 6-8: Borrowing across zeros (orders 6 and 8 are Priority!)
  orders.push(genTier1(1, false));
  orders.push(genTier1(2, false));
  orders.push(genTier2(3, true));
  orders.push(genTier2(4, false));
  orders.push(genTier2(5, false));
  orders.push(genTier3AcrossZero(6, true));
  orders.push(genTier3AcrossZero(7, false));
  orders.push(genTier3AcrossZero(8, true));
  return orders;
}

export function splitDigits(n: number): [number, number, number] {
  const h = Math.floor(n / 100) % 10;
  const t = Math.floor(n / 10) % 10;
  const o = n % 10;
  return [h, t, o];
}
