import type { BoxSlotId, MultiplicationOrder } from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates Grade 4 multi-digit multiplication orders (2-digit x 2-digit)
 * with non-zero ones digits so all 4 proportional area model regions are meaningful.
 */
export function generateOrder(orderNumber: number): MultiplicationOrder {
  let factorA: number;
  let factorB: number;

  if (orderNumber === 1) {
    // Iconic starter order matching the Grade 4 area model example
    factorA = 24;
    factorB = 36;
  } else if (orderNumber === 2) {
    factorA = 14;
    factorB = 25;
  } else if (orderNumber <= 4) {
    factorA = randInt(1, 3) * 10 + randInt(2, 6);
    factorB = randInt(1, 3) * 10 + randInt(2, 6);
  } else if (orderNumber <= 7) {
    factorA = randInt(2, 5) * 10 + randInt(2, 8);
    factorB = randInt(2, 5) * 10 + randInt(2, 8);
  } else {
    factorA = randInt(3, 8) * 10 + randInt(2, 9);
    factorB = randInt(3, 8) * 10 + randInt(2, 9);
  }

  const topOnes = factorA % 10;
  const topTens = factorA - topOnes;
  const leftOnes = factorB % 10;
  const leftTens = factorB - leftOnes;

  const partials: Record<BoxSlotId, number> = {
    tt: topTens * leftTens,
    ot: topOnes * leftTens,
    to: topTens * leftOnes,
    oo: topOnes * leftOnes,
  };

  return {
    orderNumber,
    factorA,
    factorB,
    topTens,
    topOnes,
    leftTens,
    leftOnes,
    partials,
    total: factorA * factorB,
  };
}

export function getBoxEquation(order: MultiplicationOrder, box: BoxSlotId): string {
  switch (box) {
    case 'tt':
      return `${order.topTens} × ${order.leftTens}`;
    case 'ot':
      return `${order.topOnes} × ${order.leftTens}`;
    case 'to':
      return `${order.topTens} × ${order.leftOnes}`;
    case 'oo':
      return `${order.topOnes} × ${order.leftOnes}`;
  }
}

export function getRailHint(
  slot: 'topTens' | 'topOnes' | 'leftTens' | 'leftOnes',
  entered: number,
  expected: number,
  factor: number
): string {
  if ((slot === 'topTens' || slot === 'leftTens') && entered * 10 === expected) {
    return `Place value check: ${entered} tens = ${expected} (from ${factor})!`;
  }
  if (slot === 'topTens' || slot === 'leftTens') {
    return `Split ${factor} into tens + ones: the tens part is ${expected}.`;
  }
  return `Split ${factor} into tens + ones: the ones part is ${expected}.`;
}
