import type { BlockCounts, Order, OrderEvaluation } from './types';

export const CAMPAIGN_ORDERS: Order[] = [
  {
    id: 1,
    type: 'deposit',
    target: 24,
    customerName: 'Lady Clara',
    customerTitle: 'Clockmaker',
    prompt: 'Deposit 24',
    subHint: 'Place 2 Tens and 4 Ones on the table.',
    initialBlocks: { hundreds: 0, tens: 0, ones: 0 },
    requireCanonical: true,
  },
  {
    id: 2,
    type: 'deposit',
    target: 32,
    customerName: 'Prof. Barnaby',
    customerTitle: 'Airship Captain',
    prompt: 'Pack Deposit: 32',
    subHint: 'Bundle 10 Ones into 1 Ten to pack neatly!',
    initialBlocks: { hundreds: 0, tens: 2, ones: 12 },
    requireCanonical: true,
  },
  {
    id: 3,
    type: 'withdrawal',
    target: 26,
    customerName: 'Miss Pippa',
    customerTitle: 'Gearwright',
    prompt: 'Withdraw 26',
    subHint: 'Break 1 Ten into 10 Ones, then remove extras!',
    initialBlocks: { hundreds: 0, tens: 4, ones: 0 },
    requireCanonical: true,
  },
  {
    id: 4,
    type: 'deposit',
    target: 145,
    customerName: 'Baron Finch',
    customerTitle: 'Brass Merchant',
    prompt: 'Deposit 145',
    subHint: 'Place 1 Hundred, 4 Tens, and 5 Ones.',
    initialBlocks: { hundreds: 0, tens: 0, ones: 0 },
    requireCanonical: true,
  },
  {
    id: 5,
    type: 'deposit',
    target: 234,
    customerName: 'Dr. Aurelia',
    customerTitle: 'Steam Chemist',
    prompt: 'Pack Deposit: 234',
    subHint: 'Bundle 10 Tens into 1 Hundred!',
    initialBlocks: { hundreds: 1, tens: 13, ones: 4 },
    requireCanonical: true,
  },
  {
    id: 6,
    type: 'deposit',
    target: 213,
    customerName: 'Capt. Sterling',
    customerTitle: 'Train Conductor',
    prompt: 'Pack Deposit: 213',
    subHint: 'Bundle 10 Ones first, then bundle 10 Tens!',
    initialBlocks: { hundreds: 1, tens: 10, ones: 13 },
    requireCanonical: true,
  },
  {
    id: 7,
    type: 'withdrawal',
    target: 135,
    customerName: 'Duchess Opal',
    customerTitle: 'Jeweler',
    prompt: 'Withdraw 135',
    subHint: 'Break 1 Hundred and 1 Ten, then leave 135!',
    initialBlocks: { hundreds: 2, tens: 0, ones: 0 },
    requireCanonical: true,
  },
  {
    id: 8,
    type: 'deposit',
    target: 352,
    customerName: 'Mayor Cogsworth',
    customerTitle: 'Vault Director',
    prompt: 'Pack Deposit: 352',
    subHint: 'Regroup Ones and Tens into clean base-10!',
    initialBlocks: { hundreds: 2, tens: 14, ones: 12 },
    requireCanonical: true,
  },
];

const ENDLESS_CUSTOMERS: Array<{ name: string; title: string }> = [
  { name: 'Lady Clara', title: 'Clockmaker' },
  { name: 'Prof. Barnaby', title: 'Airship Captain' },
  { name: 'Miss Pippa', title: 'Gearwright' },
  { name: 'Baron Finch', title: 'Brass Merchant' },
  { name: 'Dr. Aurelia', title: 'Steam Chemist' },
  { name: 'Duchess Opal', title: 'Jeweler' },
];

export function getOrderForRound(roundIndex: number): Order {
  if (roundIndex < CAMPAIGN_ORDERS.length) {
    const base = CAMPAIGN_ORDERS[roundIndex];
    return {
      ...base,
      initialBlocks: { ...base.initialBlocks },
    };
  }
  // Endless procedural orders (deterministic seed from roundIndex)
  const seed = (roundIndex + 1) * 7919;
  const cust = ENDLESS_CUSTOMERS[roundIndex % ENDLESS_CUSTOMERS.length];
  const isWithdrawal = roundIndex % 3 === 0;
  const h = 1 + ((seed >> 2) % 4); // 1..4
  const t = 1 + ((seed >> 5) % 8); // 1..8
  const o = 1 + ((seed >> 8) % 8); // 1..8
  const target = h * 100 + t * 10 + o;

  if (isWithdrawal) {
    return {
      id: roundIndex + 1,
      type: 'withdrawal',
      target,
      customerName: cust.name,
      customerTitle: cust.title,
      prompt: `Withdraw ${target}`,
      subHint: 'Break apart larger blocks and leave the exact amount!',
      initialBlocks: { hundreds: h + 1, tens: 0, ones: 0 },
      requireCanonical: true,
    };
  }
  // Unbundled deposit
  return {
    id: roundIndex + 1,
    type: 'deposit',
    target,
    customerName: cust.name,
    customerTitle: cust.title,
    prompt: `Pack Deposit: ${target}`,
    subHint: 'Bundle every group of 10 into the next place value!',
    initialBlocks: {
      hundreds: Math.max(0, h - 1),
      tens: t + 9,
      ones: o + 10,
    },
    requireCanonical: true,
  };
}

export function computeTotal(counts: BlockCounts): number {
  return counts.hundreds * 100 + counts.tens * 10 + counts.ones;
}

export function isCanonicalBaseTen(counts: BlockCounts): boolean {
  return counts.ones < 10 && counts.tens < 10 && counts.hundreds < 10;
}

export function evaluateOrder(order: Order, counts: BlockCounts): OrderEvaluation {
  const total = computeTotal(counts);
  const canonical = isCanonicalBaseTen(counts);

  if (total < order.target) {
    const diff = order.target - total;
    return {
      valid: false,
      total,
      isCanonical: canonical,
      reason: 'wrong_total_low',
      hint: `Need ${diff} more! Table has ${total}, need ${order.target}.`,
    };
  }
  if (total > order.target) {
    const diff = total - order.target;
    return {
      valid: false,
      total,
      isCanonical: canonical,
      reason: 'wrong_total_high',
      hint: `Too high by ${diff}! Remove ${diff} to reach ${order.target}.`,
    };
  }
  if (order.requireCanonical && counts.ones >= 10) {
    return {
      valid: false,
      total,
      isCanonical: false,
      reason: 'not_canonical_ones',
      hint: `Total is ${total}, but bundle 10 Ones into 1 Ten first!`,
    };
  }
  if (order.requireCanonical && counts.tens >= 10) {
    return {
      valid: false,
      total,
      isCanonical: false,
      reason: 'not_canonical_tens',
      hint: `Total is ${total}, but bundle 10 Tens into 1 Hundred first!`,
    };
  }

  return {
    valid: true,
    total,
    isCanonical: true,
    reason: 'ok',
    hint: `Vault Unlocked! ${order.target} packed cleanly!`,
  };
}
