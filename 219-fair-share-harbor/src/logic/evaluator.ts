import type { RoundConfig, RoundEvaluation } from '../types';
import { getPierTier, SEABIRD_LUCKY_BONUS } from '../data/harborData';

export function evaluateDispatch(
  round: RoundConfig,
  dockBarrels: number,
  overflowBarrels: number,
  boatLoads: number[],
  pierTier: number,
  streak: number,
  luckyBoostActive: boolean
): RoundEvaluation {
  const { mode, totalBarrels, boatCount, boatCapacity, expectedQuotient, expectedRemainder } = round;

  const eqBase =
    mode === 'equal_groups'
      ? `${totalBarrels} ÷ ${boatCount} = ${expectedQuotient} each` +
        (expectedRemainder > 0 ? `, R ${expectedRemainder}` : ' (no remainder)')
      : `${totalBarrels} ÷ ${boatCapacity} = ${expectedQuotient} full boats` +
        (expectedRemainder > 0 ? `, R ${expectedRemainder}` : ' (no remainder)');

  // 1. Check if any barrels were left unplaced on the main dock
  if (dockBarrels > 0) {
    const nonEmpty = boatLoads.map((c, i) => (c > 0 ? i : -1)).filter((i) => i >= 0);
    return {
      success: false,
      reason: 'dock_not_empty',
      equationText: `${dockBarrels} barrel${dockBarrels === 1 ? '' : 's'} still on the dock!`,
      headline: 'Cargo Left Behind!',
      explanation:
        'Move every barrel from the Main Dock onto the tugboats or the Overflow Pier before setting sail.',
      capsizeIndices: nonEmpty.length > 0 ? [nonEmpty[0]] : [0],
      coinsEarned: 0,
    };
  }

  if (mode === 'equal_groups') {
    const minLoad = Math.min(...boatLoads);
    const maxLoad = Math.max(...boatLoads);

    // 2. Uneven loads across boats -> capsize the heaviest/uneven boats!
    if (minLoad !== maxLoad) {
      const capsizeIndices: number[] = [];
      boatLoads.forEach((load, i) => {
        if (load === maxLoad || load !== expectedQuotient) {
          capsizeIndices.push(i);
        }
      });
      return {
        success: false,
        reason: 'uneven_boats',
        equationText: `Boats had: ${boatLoads.join(', ')}`,
        headline: 'Tugboat Capsized!',
        explanation: `Every tugboat must carry the exact same number of barrels! Split ${totalBarrels} barrels evenly across ${boatCount} boats (${expectedQuotient} each), and put any leftover (${expectedRemainder}) on the Overflow Pier.`,
        capsizeIndices: capsizeIndices.length > 0 ? capsizeIndices : [0],
        coinsEarned: 0,
      };
    }

    // 3. Equal loads on boats, but too many left on Overflow Pier (could have shared more!)
    if (boatLoads[0] !== expectedQuotient || overflowBarrels !== expectedRemainder) {
      return {
        success: false,
        reason: 'wrong_remainder',
        equationText: `Overflow Pier has ${overflowBarrels} (too many!)`,
        headline: 'Check the Remainder!',
        explanation: `With ${overflowBarrels} barrels on the Overflow Pier, you can still give every one of the ${boatCount} boats another barrel! The exact remainder must be smaller than ${boatCount}.`,
        capsizeIndices: boatLoads.map((_, i) => i),
        coinsEarned: 0,
      };
    }
  } else {
    // Capacity-Fill mode: each used boat must hold exact boatCapacity, unused boats hold 0, remainder on Overflow Pier
    const overIndices: number[] = [];
    const partialIndices: number[] = [];
    let fullCount = 0;

    boatLoads.forEach((load, i) => {
      if (load > boatCapacity) overIndices.push(i);
      else if (load === boatCapacity) fullCount++;
      else if (load > 0) partialIndices.push(i);
    });

    if (overIndices.length > 0) {
      return {
        success: false,
        reason: 'over_capacity',
        equationText: `Max capacity is ${boatCapacity} per boat!`,
        headline: 'Overloaded Boat Capsized!',
        explanation: `Each tugboat can only hold ${boatCapacity} barrels. Take off extra barrels so each full boat has exactly ${boatCapacity}, and park leftovers on the Overflow Pier.`,
        capsizeIndices: overIndices,
        coinsEarned: 0,
      };
    }

    if (partialIndices.length > 0) {
      return {
        success: false,
        reason: 'partial_capacity',
        equationText: `Boats must hold ${boatCapacity} or stay empty (0)`,
        headline: 'Half-Loaded Boat Tipped!',
        explanation: `In Capacity mode, fill each tugboat to exactly ${boatCapacity} barrels. Move the extra ${expectedRemainder} leftover barrel${expectedRemainder === 1 ? '' : 's'} onto the Overflow Pier!`,
        capsizeIndices: partialIndices,
        coinsEarned: 0,
      };
    }

    if (fullCount !== expectedQuotient || overflowBarrels !== expectedRemainder) {
      return {
        success: false,
        reason: 'wrong_remainder',
        equationText: `${overflowBarrels} on Overflow Pier can fill another boat!`,
        headline: 'Room for Another Boat!',
        explanation: `You have ${overflowBarrels} barrels on the Overflow Pier — enough to fill another tugboat of ${boatCapacity}! Only park leftovers smaller than ${boatCapacity}.`,
        capsizeIndices: [0],
        coinsEarned: 0,
      };
    }
  }

  // Success! Calculate gold coin reward
  const tierDef = getPierTier(pierTier);
  const baseCoins = 20 + Math.min(15, Math.floor(totalBarrels / 3));
  const streakBonus = Math.min(15, streak * 3);
  const luckyBonus = luckyBoostActive ? SEABIRD_LUCKY_BONUS : 0;
  const coinsEarned = baseCoins + tierDef.coinBonus + streakBonus + luckyBonus;

  const bonusParts: string[] = [];
  if (tierDef.coinBonus > 0) bonusParts.push(`Pier +${tierDef.coinBonus}`);
  if (streakBonus > 0) bonusParts.push(`Streak +${streakBonus}`);
  if (luckyBonus > 0) bonusParts.push(`Seagull Boost +${luckyBonus}`);

  const bonusLine = bonusParts.length > 0 ? ` (${bonusParts.join(', ')})` : '';

  return {
    success: true,
    reason: 'ok',
    equationText: eqBase,
    headline: 'Fair Share! Smooth Sailing!',
    explanation: `Earned +${coinsEarned} Gold Coins${bonusLine}!`,
    capsizeIndices: [],
    coinsEarned,
  };
}
