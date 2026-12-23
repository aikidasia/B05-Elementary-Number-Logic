import { DENOMINATIONS, GOODS_ITEMS, VIP_GOODS_ITEMS } from './data';
import type {
  ConstraintSpec,
  CustomerOrder,
  DenominationId,
  GameMode,
  MarketEventType,
  TrayCounts,
  UpgradeState,
  ValidationResult,
} from './types';

export function emptyTrayCounts(): TrayCounts {
  return { penny: 0, nickel: 0, dime: 0, quarter: 0, dollar: 0 };
}

export function formatCents(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const sign = cents < 0 ? '-' : '';
  if (abs < 100) {
    return `${sign}${abs}¢`;
  }
  const dollars = Math.floor(abs / 100);
  const rem = abs % 100;
  return `${sign}$${dollars}.${rem.toString().padStart(2, '0')}`;
}

export function formatDollarFull(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const sign = cents < 0 ? '-' : '';
  const dollars = Math.floor(abs / 100);
  const rem = abs % 100;
  return `${sign}$${dollars}.${rem.toString().padStart(2, '0')}`;
}

export function totalTrayCents(counts: TrayCounts): number {
  return (
    counts.penny * 1 +
    counts.nickel * 5 +
    counts.dime * 10 +
    counts.quarter * 25 +
    counts.dollar * 100
  );
}

export function totalTrayCoins(counts: TrayCounts): number {
  return (
    counts.penny +
    counts.nickel +
    counts.dime +
    counts.quarter +
    counts.dollar
  );
}

/**
 * Exact DP minimum coin count for a target cent value given a register constraint.
 * Returns null if impossible.
 */
export function computeOptimalCoinCount(
  targetCents: number,
  constraint: ConstraintSpec
): number | null {
  if (targetCents < 0) return null;
  if (targetCents === 0) {
    if (constraint.type === 'min_nickels' && (constraint.limit ?? 0) > 0) {
      return null;
    }
    return 0;
  }

  const allowed: DenominationId[] = ['penny', 'nickel', 'dime', 'quarter', 'dollar'].filter(
    (id) => {
      if (constraint.type === 'no_quarters' && id === 'quarter') return false;
      if (constraint.type === 'no_dimes' && id === 'dime') return false;
      return true;
    }
  ) as DenominationId[];

  const values: Record<DenominationId, number> = {
    penny: 1,
    nickel: 5,
    dime: 10,
    quarter: 25,
    dollar: 100,
  };

  if (constraint.type === 'min_nickels') {
    const minN = constraint.limit ?? 3;
    const rem = targetCents - minN * 5;
    if (rem < 0) return null;
    const sub = computeUnconstrainedMin(rem, allowed, values);
    return sub === null ? null : minN + sub;
  }

  if (constraint.type === 'max_dimes') {
    const maxD = constraint.limit ?? 2;
    const withoutDimes = allowed.filter((id) => id !== 'dime');
    let best = Infinity;
    for (let d = 0; d <= maxD; d++) {
      const rem = targetCents - d * 10;
      if (rem < 0) break;
      const sub = computeUnconstrainedMin(rem, withoutDimes, values);
      if (sub !== null && d + sub < best) {
        best = d + sub;
      }
    }
    return Number.isFinite(best) ? best : null;
  }

  return computeUnconstrainedMin(targetCents, allowed, values);
}

function computeUnconstrainedMin(
  target: number,
  allowed: DenominationId[],
  values: Record<DenominationId, number>
): number | null {
  const dp = new Int32Array(target + 1);
  dp.fill(999999);
  dp[0] = 0;
  for (const id of allowed) {
    const v = values[id];
    for (let c = v; c <= target; c++) {
      if (dp[c - v] + 1 < dp[c]) {
        dp[c] = dp[c - v] + 1;
      }
    }
  }
  return dp[target] >= 999999 ? null : dp[target];
}

export function validateTray(
  counts: TrayCounts,
  expectedCents: number,
  constraint: ConstraintSpec
): ValidationResult {
  const total = totalTrayCents(counts);
  const coinCount = totalTrayCoins(counts);
  const optimal = computeOptimalCoinCount(expectedCents, constraint) ?? coinCount;

  // 1. Check exact cent total first
  if (total < expectedCents) {
    const diff = expectedCents - total;
    return {
      ok: false,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: 'short',
      feedbackTitle: `Short by ${formatCents(diff)}!`,
      feedbackDetail: `Tray has ${formatCents(total)}, owed ${formatCents(expectedCents)}. Add ${formatCents(diff)} more.`,
    };
  }
  if (total > expectedCents) {
    const diff = total - expectedCents;
    return {
      ok: false,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: 'over',
      feedbackTitle: `Overpaid by ${formatCents(diff)}!`,
      feedbackDetail: `Tray has ${formatCents(total)}, owed ${formatCents(expectedCents)}. Remove ${formatCents(diff)}.`,
    };
  }

  // 2. Check specific register rule
  if (constraint.type === 'no_quarters' && counts.quarter > 0) {
    return {
      ok: false,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: 'constraint_rule',
      feedbackTitle: 'No Quarters Left!',
      feedbackDetail: `Exact ${formatCents(total)}, but quarters are out of stock. Use other coins!`,
    };
  }
  if (constraint.type === 'no_dimes' && counts.dime > 0) {
    return {
      ok: false,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: 'constraint_rule',
      feedbackTitle: 'No Dimes Left!',
      feedbackDetail: `Exact ${formatCents(total)}, but dimes are out of stock. Swap them out!`,
    };
  }
  if (constraint.type === 'max_dimes' && counts.dime > (constraint.limit ?? 2)) {
    const lim = constraint.limit ?? 2;
    return {
      ok: false,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: 'constraint_rule',
      feedbackTitle: `Max ${lim} Dimes Allowed!`,
      feedbackDetail: `You used ${counts.dime} dimes. Keep dimes to ${lim} or fewer!`,
    };
  }
  if (constraint.type === 'min_nickels' && counts.nickel < (constraint.limit ?? 3)) {
    const lim = constraint.limit ?? 3;
    return {
      ok: false,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: 'constraint_rule',
      feedbackTitle: `Use At Least ${lim} Nickels!`,
      feedbackDetail: `You used ${counts.nickel} nickels. Customer asked for ${lim}+ nickels!`,
    };
  }

  // 3. Check fewest-coins constraint (enforced when constraint is 'fewest')
  if (constraint.type === 'fewest' && coinCount > optimal) {
    return {
      ok: false,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: 'constraint_count',
      feedbackTitle: 'Use Fewer Coins!',
      feedbackDetail: `Exact ${formatCents(total)}, but used ${coinCount} pieces. Fewest is ${optimal}!`,
    };
  }

  const optimalBonus = coinCount === optimal ? 'Optimal count!' : 'Rule satisfied!';
  return {
    ok: true,
    totalCents: total,
    expectedCents,
    coinCount,
    optimalCoinCount: optimal,
    reason: 'exact',
    feedbackTitle: `Exact Change: ${formatCents(total)}!`,
    feedbackDetail: `${optimalBonus} (${coinCount} ${coinCount === 1 ? 'piece' : 'pieces'})`,
  };
}

/** Break a payment amount into a realistic visual pile of bills/coins */
export function buildPaymentBreakdown(paidCents: number): DenominationId[] {
  const result: DenominationId[] = [];
  let rem = paidCents;
  const order: DenominationId[] = ['dollar', 'quarter', 'dime', 'nickel', 'penny'];
  for (const id of order) {
    const val = DENOMINATIONS.find((d) => d.id === id)!.cents;
    while (rem >= val && result.length < 7) {
      result.push(id);
      rem -= val;
    }
  }
  return result;
}

const CUSTOMER_NAMES = [
  'Nadia',
  'Baker Tomas',
  'Royal Envoy',
  'Pip the Bard',
];

export function generateOrder(
  orderNumber: number,
  mode: GameMode,
  activeEvent: MarketEventType,
  upgrades: UpgradeState
): CustomerOrder {
  const isVip = activeEvent === 'vip';
  const isMusician = activeEvent === 'musician';

  const pool = isVip ? VIP_GOODS_ITEMS : GOODS_ITEMS;
  const item = pool[Math.floor(Math.random() * pool.length)];

  // Choose customer portrait
  let customerFrame = Math.random() < 0.5 ? 0 : 1;
  if (isVip) customerFrame = 2;
  else if (isMusician) customerFrame = 3;

  // Difficulty scales smoothly with orderNumber
  let priceCents: number;
  let paidCents: number;

  if (isVip) {
    // Royal VIP pays with $3.00 or $4.00 for a fancy item
    const steps = [125, 135, 142, 158, 165, 173, 185, 215, 232, 248];
    priceCents = steps[Math.floor(Math.random() * steps.length)];
    paidCents = priceCents < 200 ? 300 : 400;
  } else if (orderNumber <= 2) {
    // Friendly warm-up orders: clean 5c multiples paid with $1.00 or 75c
    const easyPrices = [35, 45, 55, 60, 65, 70, 75, 80, 85];
    priceCents = easyPrices[Math.floor(Math.random() * easyPrices.length)];
    paidCents = 100;
  } else if (orderNumber <= 5) {
    // Introduce pennies and $1.25 / $1.50 / $2.00 payments
    priceCents = 25 + Math.floor(Math.random() * 115); // 25..139
    if (priceCents < 75 && Math.random() < 0.4) {
      paidCents = 100;
    } else if (priceCents < 100) {
      paidCents = Math.random() < 0.7 ? 100 : 125;
    } else {
      paidCents = Math.random() < 0.6 ? 150 : 200;
    }
  } else {
    // Full Grade 2/3 bazaar challenge: exact cents up to $2.00+
    priceCents = 32 + Math.floor(Math.random() * 155); // 32..186
    if (priceCents < 100) {
      paidCents = Math.random() < 0.5 ? 100 : 150;
    } else {
      paidCents = Math.random() < 0.55 ? 200 : 250;
    }
  }

  // Ensure non-zero change
  if (paidCents <= priceCents) {
    paidCents = Math.ceil((priceCents + 15) / 50) * 50;
  }
  const changeOwedCents = paidCents - priceCents;

  // Pick a coin constraint (order 1 & 2 are always Fewest Coins)
  let constraint: ConstraintSpec = {
    type: 'fewest',
    label: 'Fewest Coins',
    shortHint: 'Use the minimum number of coins/bills',
  };

  if (orderNumber >= 3 && Math.random() < 0.48) {
    const candidates: ConstraintSpec[] = [];
    if (changeOwedCents >= 25 && changeOwedCents <= 115) {
      candidates.push({
        type: 'no_quarters',
        label: 'No Quarters Left!',
        shortHint: 'Quarter slot empty — use dimes, nickels & pennies',
      });
    }
    if (changeOwedCents >= 20 && changeOwedCents <= 95) {
      candidates.push({
        type: 'no_dimes',
        label: 'No Dimes Left!',
        shortHint: 'Dime slot empty — use quarters, nickels & pennies',
      });
    }
    if (changeOwedCents >= 25 && changeOwedCents <= 140) {
      candidates.push({
        type: 'max_dimes',
        limit: 1,
        label: 'Max 1 Dime',
        shortHint: 'Use at most 1 dime in your change',
      });
    }
    if (changeOwedCents >= 20 && changeOwedCents <= 90) {
      candidates.push({
        type: 'min_nickels',
        limit: 3,
        label: 'Use 3+ Nickels',
        shortHint: 'Include at least 3 nickels in the tray',
      });
    }
    if (candidates.length > 0) {
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      if (computeOptimalCoinCount(changeOwedCents, picked) !== null) {
        constraint = picked;
      }
    }
  }

  const optimalCoinCount = computeOptimalCoinCount(changeOwedCents, constraint) ?? 1;
  const baseTime = mode === 'rush' ? Math.max(18, 30 - Math.floor(orderNumber / 3) * 2) : 0;
  const bonusTime = upgrades.coin_slots * 6;

  return {
    orderNumber,
    customerFrame,
    customerName: CUSTOMER_NAMES[customerFrame],
    item,
    priceCents,
    paidCents,
    changeOwedCents,
    paymentBreakdown: buildPaymentBreakdown(paidCents),
    constraint,
    event: activeEvent,
    timeLimitSec: mode === 'rush' ? baseTime + bonusTime : 0,
    optimalCoinCount,
  };
}
