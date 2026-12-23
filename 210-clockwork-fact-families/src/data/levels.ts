import { DriveOperator, EquationDef, PuzzleLevel, TriadSlots } from '../types';

export const ORNAMENT_NAMES = [
  'Brass Astrolabe',
  'Copper Hourglass',
  'Clockwork Songbird',
  'Celestial Pendulum',
] as const;

export const PUZZLE_LEVELS: PuzzleLevel[] = [
  {
    id: 1,
    title: 'Morning Chime',
    tier: 'Within 10',
    target: { a: 2, b: 3, c: 5 },
    tray: [2, 5, 8, 3, 9],
    ornamentFrame: 0,
    ornamentName: ORNAMENT_NAMES[0],
  },
  {
    id: 2,
    title: 'Copper Trio',
    tier: 'Within 10',
    target: { a: 3, b: 4, c: 7 },
    tray: [7, 3, 9, 4, 2],
    ornamentFrame: 1,
    ornamentName: ORNAMENT_NAMES[1],
  },
  {
    id: 3,
    title: 'Belfry Beat',
    tier: 'Within 10',
    target: { a: 2, b: 6, c: 8 },
    tray: [6, 9, 2, 5, 8],
    ornamentFrame: 2,
    ornamentName: ORNAMENT_NAMES[2],
  },
  {
    id: 4,
    title: 'Sunlit Gears',
    tier: 'Within 10',
    target: { a: 4, b: 5, c: 9 },
    tray: [4, 7, 9, 2, 5],
    ornamentFrame: 3,
    ornamentName: ORNAMENT_NAMES[3],
  },
  {
    id: 5,
    title: 'Ten-Toll Bell',
    tier: 'Within 10',
    target: { a: 3, b: 7, c: 10 },
    tray: [10, 4, 3, 8, 7],
    ornamentFrame: 0,
    ornamentName: ORNAMENT_NAMES[0],
  },
  {
    id: 6,
    title: 'Eleven O’Clock',
    tier: 'Within 20',
    target: { a: 5, b: 6, c: 11 },
    tray: [6, 11, 4, 5, 13],
    ornamentFrame: 1,
    ornamentName: ORNAMENT_NAMES[1],
  },
  {
    id: 7,
    title: 'Noon Harmony',
    tier: 'Within 20',
    target: { a: 4, b: 8, c: 12 },
    tray: [12, 5, 8, 15, 4],
    ornamentFrame: 2,
    ornamentName: ORNAMENT_NAMES[2],
  },
  {
    id: 8,
    title: 'Brass Balance',
    tier: 'Within 20',
    target: { a: 6, b: 7, c: 13 },
    tray: [7, 10, 13, 6, 16],
    ornamentFrame: 3,
    ornamentName: ORNAMENT_NAMES[3],
  },
  {
    id: 9,
    title: 'Tower Cadence',
    tier: 'Within 20',
    target: { a: 5, b: 9, c: 14 },
    tray: [9, 14, 7, 5, 17],
    ornamentFrame: 0,
    ornamentName: ORNAMENT_NAMES[0],
  },
  {
    id: 10,
    title: 'Golden Escapement',
    tier: 'Within 20',
    target: { a: 7, b: 8, c: 15 },
    tray: [15, 6, 8, 18, 7],
    ornamentFrame: 1,
    ornamentName: ORNAMENT_NAMES[1],
  },
  {
    id: 11,
    title: 'Belfry Crescendo',
    tier: 'Within 20',
    target: { a: 7, b: 9, c: 16 },
    tray: [9, 12, 16, 7, 19],
    ornamentFrame: 2,
    ornamentName: ORNAMENT_NAMES[2],
  },
  {
    id: 12,
    title: 'Grand Carillon',
    tier: 'Within 20',
    target: { a: 8, b: 11, c: 19 },
    tray: [11, 6, 19, 8, 15],
    ornamentFrame: 3,
    ornamentName: ORNAMENT_NAMES[3],
  },
];

export function makeEquationKey(
  left: number,
  op: DriveOperator,
  right: number,
  result: number,
): string {
  return `${left}${op}${right}=${result}`;
}

export function formatEquationDisplay(eq: EquationDef): string {
  const sym = eq.op === '-' ? '−' : '+';
  return `${eq.left} ${sym} ${eq.right} = ${eq.result}`;
}

export function isValidTriad(triad: TriadSlots): boolean {
  if (triad.whole === null || triad.left === null || triad.right === null) {
    return false;
  }
  if (triad.left === triad.right) {
    return false;
  }
  return triad.left + triad.right === triad.whole;
}

export function getFactFamilyEquations(triad: TriadSlots): EquationDef[] {
  if (triad.whole === null || triad.left === null || triad.right === null) {
    return [];
  }
  const a = Math.min(triad.left, triad.right);
  const b = Math.max(triad.left, triad.right);
  const c = triad.whole;
  return [
    { op: '+', left: a, right: b, result: c, key: makeEquationKey(a, '+', b, c) },
    { op: '+', left: b, right: a, result: c, key: makeEquationKey(b, '+', a, c) },
    { op: '-', left: c, right: a, result: b, key: makeEquationKey(c, '-', a, b) },
    { op: '-', left: c, right: b, result: a, key: makeEquationKey(c, '-', b, a) },
  ];
}

export function evaluateEquationAttempt(
  nums: number[],
  op: DriveOperator,
  expected: EquationDef[],
  solvedKeys: Set<string>,
): { status: 'valid' | 'duplicate' | 'invalid'; matched?: EquationDef; hint?: string } {
  if (nums.length !== 3) {
    return { status: 'invalid', hint: 'Tap three gears to complete the equation.' };
  }
  const [n1, n2, n3] = nums;
  const key = makeEquationKey(n1, op, n2, n3);
  const matched = expected.find((e) => e.key === key);
  if (matched) {
    if (solvedKeys.has(matched.key)) {
      return {
        status: 'duplicate',
        matched,
        hint:
          op === '+'
            ? 'Already unlocked! Try swapping the two parts.'
            : 'Already unlocked! Try subtracting the other part.',
      };
    }
    return { status: 'valid', matched };
  }

  // Provide a gentle Grade 1/2 math hint
  const whole = expected[0]?.result ?? 0;
  if (op === '+') {
    if (n1 + n2 === n3) {
      return { status: 'invalid', hint: 'Use each gear once in the equation!' };
    }
    return {
      status: 'invalid',
      hint: `In addition, the two Parts add up to the Whole (${whole})!`,
    };
  } else {
    if (n1 !== whole) {
      return {
        status: 'invalid',
        hint: `In subtraction, start with the Whole (${whole}) first!`,
      };
    }
    return {
      status: 'invalid',
      hint: `Check your subtraction: ${n1} − ${n2} = ${n1 - n2}, not ${n3}!`,
    };
  }
}
