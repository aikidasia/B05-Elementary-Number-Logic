import { ArchLevel, TankState } from './types';

export const MAX_DENOMINATOR = 24;
export const MIN_DENOMINATOR = 2;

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

export function simplifyFraction(n: number, d: number): { n: number; d: number } {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

export function isLowestTerms(n: number, d: number): boolean {
  return n > 0 && d > 1 && gcd(n, d) === 1;
}

export function areEquivalent(n1: number, d1: number, n2: number, d2: number): boolean {
  return n1 * d2 === n2 * d1;
}

export function isTankGoalMet(
  tank: Pick<TankState, 'numerator' | 'denominator' | 'goalType' | 'targetDenominator'>,
  resN: number,
  resD: number
): boolean {
  if (!areEquivalent(tank.numerator, tank.denominator, resN, resD)) {
    return false;
  }
  if (tank.goalType === 'lowest_terms') {
    return isLowestTerms(tank.numerator, tank.denominator);
  }
  if (tank.goalType === 'exact_denominator' && tank.targetDenominator !== undefined) {
    return tank.denominator === tank.targetDenominator;
  }
  return true;
}

/**
 * Returns a human-readable equation for the Scribe Tablet showing the exact
 * multiplication or division factor between the Reservoir and a Downstream Tank.
 */
export function describeFractionRelation(
  resN: number,
  resD: number,
  tankN: number,
  tankD: number,
  goalType: 'exact_denominator' | 'lowest_terms',
  targetDenominator?: number
): { equation: string; tip: string; balanced: boolean } {
  const equiv = areEquivalent(resN, resD, tankN, tankD);

  if (equiv) {
    if (tankD > resD && tankD % resD === 0) {
      const k = tankD / resD;
      const eq = `${resN}/${resD} × ${k}/${k} = ${tankN}/${tankD}`;
      if (goalType === 'lowest_terms' && !isLowestTerms(tankN, tankD)) {
        const g = gcd(tankN, tankD);
        return {
          equation: `${eq} (Aligned)`,
          tip: `Now simplify to lowest terms by dividing top & bottom by ${g}.`,
          balanced: false,
        };
      }
      if (goalType === 'exact_denominator' && targetDenominator && tankD !== targetDenominator) {
        return {
          equation: `${eq} (Aligned)`,
          tip: `Water height matches! Scale partitions to reach ${targetDenominator} parts.`,
          balanced: false,
        };
      }
      return {
        equation: `${eq} ✓`,
        tip: 'Exact equivalent fraction! Ready to open the main sluice.',
        balanced: true,
      };
    }

    if (resD > tankD && resD % tankD === 0) {
      const k = resD / tankD;
      const eq = `${resN}/${resD} ÷ ${k}/${k} = ${tankN}/${tankD}`;
      if (goalType === 'lowest_terms' && !isLowestTerms(tankN, tankD)) {
        const g = gcd(tankN, tankD);
        return {
          equation: `${eq} (Aligned)`,
          tip: `Divide both by ${g} to finish simplifying to lowest terms.`,
          balanced: false,
        };
      }
      if (goalType === 'exact_denominator' && targetDenominator && tankD !== targetDenominator) {
        return {
          equation: `${eq} (Aligned)`,
          tip: `Water height matches! Scale partitions to reach ${targetDenominator} parts.`,
          balanced: false,
        };
      }
      return {
        equation: `${eq} ✓`,
        tip: goalType === 'lowest_terms'
          ? 'Simplified to lowest terms! Ready to open the sluice.'
          : 'Exact equivalent fraction! Ready to open the sluice.',
        balanced: true,
      };
    }

    // Cross-equivalent (e.g. 4/6 and 6/9)
    const simp = simplifyFraction(resN, resD);
    if (goalType === 'lowest_terms' && !isLowestTerms(tankN, tankD)) {
      const g = gcd(tankN, tankD);
      return {
        equation: `${resN}/${resD} = ${tankN}/${tankD} (Aligned)`,
        tip: `Water matches! Simplify by dividing numerator & denominator by ${g}.`,
        balanced: false,
      };
    }
    if (goalType === 'exact_denominator' && targetDenominator && tankD !== targetDenominator) {
      return {
        equation: `${resN}/${resD} = ${tankN}/${tankD} (Aligned)`,
        tip: `Water matches! Adjust partitions to ${targetDenominator} parts.`,
        balanced: false,
      };
    }
    return {
      equation: `${resN}/${resD} = ${simp.n}/${simp.d} = ${tankN}/${tankD} ✓`,
      tip: 'Equivalent fractions aligned! Ready to open the sluice.',
      balanced: true,
    };
  }

  const resVal = resN / resD;
  const tankVal = tankN / tankD;
  const cmp = tankVal < resVal ? '<' : '>';
  const dir = tankVal < resVal ? 'Raise flow (+)' : 'Lower flow (−)';

  if (goalType === 'exact_denominator' && targetDenominator && tankD === targetDenominator) {
    if (targetDenominator % resD === 0) {
      const k = targetDenominator / resD;
      return {
        equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
        tip: `Hint: ${resD} × ${k} = ${targetDenominator}. Multiply numerator ${resN} by ${k}, or ${dir.toLowerCase()}.`,
        balanced: false,
      };
    }
    if (resD % targetDenominator === 0) {
      const k = resD / targetDenominator;
      return {
        equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
        tip: `Hint: ${resD} ÷ ${k} = ${targetDenominator}. Divide numerator ${resN} by ${k}, or ${dir.toLowerCase()}.`,
        balanced: false,
      };
    }
  }

  if (goalType === 'lowest_terms') {
    return {
      equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
      tip: `${dir} to align water levels, then use ÷2 or ÷3 to simplify to lowest terms.`,
      balanced: false,
    };
  }

  return {
    equation: `${tankN}/${tankD} ${cmp} ${resN}/${resD}`,
    tip: `${dir} until the turquoise water aligns with ${resN}/${resD}.`,
    balanced: false,
  };
}

export const ARCH_LEVELS: ArchLevel[] = [
  {
    id: 1,
    name: 'First Conduit',
    skillTag: 'Equivalent Fractions (×2)',
    hint: 'Raise the flow in Tank 1 so its water height matches 1/2 across 4 parts.',
    reservoirNumerator: 1,
    reservoirDenominator: 2,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 1,
        startDenominator: 4,
        goalType: 'exact_denominator',
        targetDenominator: 4,
      },
    ],
  },
  {
    id: 2,
    name: 'Twin Travertine Arch',
    skillTag: 'Equivalent Fractions (×2)',
    hint: '2/3 multiplied by 2/2 equals how many sixths? Align the water level!',
    reservoirNumerator: 2,
    reservoirDenominator: 3,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 1,
        startDenominator: 6,
        goalType: 'exact_denominator',
        targetDenominator: 6,
      },
    ],
  },
  {
    id: 3,
    name: 'Triple Gate Channel',
    skillTag: 'Scaling Up (×3)',
    hint: 'Match 3/4 using 12 equal partitions (multiply top & bottom by 3).',
    reservoirNumerator: 3,
    reservoirDenominator: 4,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 5,
        startDenominator: 12,
        goalType: 'exact_denominator',
        targetDenominator: 12,
      },
    ],
  },
  {
    id: 4,
    name: 'Simplifying Sluice',
    skillTag: 'Simplifying Fractions (÷2)',
    hint: 'Align Tank 1 to 6/8, then use the ÷2 bronze gate to simplify to lowest terms!',
    reservoirNumerator: 6,
    reservoirDenominator: 8,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 4,
        startDenominator: 8,
        goalType: 'lowest_terms',
      },
    ],
  },
  {
    id: 5,
    name: 'Ancient Cistern',
    skillTag: 'Simplifying Fractions (÷3)',
    hint: 'Match 9/12, then divide numerator and denominator by 3 for lowest terms.',
    reservoirNumerator: 9,
    reservoirDenominator: 12,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 6,
        startDenominator: 12,
        goalType: 'lowest_terms',
      },
    ],
  },
  {
    id: 6,
    name: 'Split Aqueduct',
    skillTag: 'Multi-Tank Equivalence',
    hint: 'Equalize BOTH downstream tanks to 2/5: one in 10 parts, one in 15 parts.',
    reservoirNumerator: 2,
    reservoirDenominator: 5,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 2,
        startDenominator: 10,
        goalType: 'exact_denominator',
        targetDenominator: 10,
      },
      {
        id: 't2',
        label: 'Tank 2',
        startNumerator: 4,
        startDenominator: 15,
        goalType: 'exact_denominator',
        targetDenominator: 15,
      },
    ],
  },
  {
    id: 7,
    name: 'Grand Gorge Cascade',
    skillTag: 'Simplify & Scale Together',
    hint: 'Simplify Tank 1 to lowest terms (÷2) and scale Tank 2 to 12 parts (×2).',
    reservoirNumerator: 4,
    reservoirDenominator: 6,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 2,
        startDenominator: 6,
        goalType: 'lowest_terms',
      },
      {
        id: 't2',
        label: 'Tank 2',
        startNumerator: 5,
        startDenominator: 12,
        goalType: 'exact_denominator',
        targetDenominator: 12,
      },
    ],
  },
  {
    id: 8,
    name: 'Sunstone Summit',
    skillTag: 'Master Engineer Challenge',
    hint: 'Simplify Tank 1 all the way to lowest terms (÷2 twice!) and align Tank 2 in 6 parts.',
    reservoirNumerator: 8,
    reservoirDenominator: 12,
    tanks: [
      {
        id: 't1',
        label: 'Tank 1',
        startNumerator: 5,
        startDenominator: 12,
        goalType: 'lowest_terms',
      },
      {
        id: 't2',
        label: 'Tank 2',
        startNumerator: 2,
        startDenominator: 6,
        goalType: 'exact_denominator',
        targetDenominator: 6,
      },
    ],
  },
];
