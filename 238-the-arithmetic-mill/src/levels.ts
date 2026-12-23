import type { GearOp, OpType, StageConfig, UpgradeDef } from './types';

function makeGear(op: OpType, value: number): GearOp {
  return {
    id: `${op}${value}`,
    op,
    value,
    label: `${op} ${value}`,
  };
}

export function applyOperation(input: number, op: OpType, value: number): number {
  switch (op) {
    case '+':
      return input + value;
    case '-':
      return input - value;
    case '×':
      return input * value;
    case '÷':
      return Math.round((input / value) * 100) / 100;
  }
}

export function evaluateRule(
  input: number,
  steps: Array<{ op: OpType; value: number } | null>,
): number | null {
  let acc = input;
  let hasStep = false;
  for (const step of steps) {
    if (!step) return null;
    hasStep = true;
    acc = applyOperation(acc, step.op, step.value);
  }
  return hasStep ? acc : null;
}

export function formatRuleSteps(steps: Array<{ op: OpType; value: number }>): string {
  return steps.map((s) => `${s.op} ${s.value}`).join(' , then ');
}

export const STAGES: StageConfig[] = [
  {
    id: 1,
    name: 'The Acorn Adder',
    subtitle: 'One hidden brass gear turns each acorn.',
    slots: 1,
    hiddenRule: [{ op: '+', value: 5 }],
    acornInputs: [1, 2, 3, 4, 5, 8],
    minTestsRequired: 3,
    gearTray: [
      makeGear('+', 2),
      makeGear('+', 3),
      makeGear('+', 4),
      makeGear('+', 5),
      makeGear('×', 2),
      makeGear('-', 1),
    ],
    grainReward: 20,
  },
  {
    id: 2,
    name: 'Triple Grain Mill',
    subtitle: 'Watch how fast the output tokens grow!',
    slots: 1,
    hiddenRule: [{ op: '×', value: 3 }],
    acornInputs: [1, 2, 3, 4, 5, 7],
    minTestsRequired: 3,
    gearTray: [
      makeGear('+', 3),
      makeGear('+', 6),
      makeGear('×', 2),
      makeGear('×', 3),
      makeGear('×', 4),
      makeGear('-', 2),
    ],
    grainReward: 25,
  },
  {
    id: 3,
    name: 'Double & Dash',
    subtitle: 'Two gears work in order: Step 1, then Step 2.',
    slots: 2,
    hiddenRule: [
      { op: '×', value: 2 },
      { op: '+', value: 1 },
    ],
    acornInputs: [1, 2, 3, 4, 5, 10],
    minTestsRequired: 3,
    gearTray: [
      makeGear('×', 2),
      makeGear('×', 3),
      makeGear('+', 1),
      makeGear('+', 2),
      makeGear('+', 3),
      makeGear('-', 1),
    ],
    grainReward: 30,
  },
  {
    id: 4,
    name: 'Threefold Trim',
    subtitle: 'Multiply first, then trim a little off.',
    slots: 2,
    hiddenRule: [
      { op: '×', value: 3 },
      { op: '-', value: 2 },
    ],
    acornInputs: [1, 2, 3, 4, 5, 8],
    minTestsRequired: 3,
    gearTray: [
      makeGear('×', 2),
      makeGear('×', 3),
      makeGear('×', 4),
      makeGear('+', 2),
      makeGear('-', 1),
      makeGear('-', 2),
    ],
    grainReward: 35,
  },
  {
    id: 5,
    name: 'Quadruple Harvest',
    subtitle: 'Big jumps between outputs mean a strong multiplier.',
    slots: 2,
    hiddenRule: [
      { op: '×', value: 4 },
      { op: '+', value: 3 },
    ],
    acornInputs: [1, 2, 3, 4, 5, 10],
    minTestsRequired: 3,
    gearTray: [
      makeGear('×', 2),
      makeGear('×', 3),
      makeGear('×', 4),
      makeGear('+', 2),
      makeGear('+', 3),
      makeGear('+', 5),
    ],
    grainReward: 40,
  },
  {
    id: 6,
    name: 'Half-Stream Hopper',
    subtitle: 'Even acorns split cleanly before the second gear!',
    slots: 2,
    hiddenRule: [
      { op: '÷', value: 2 },
      { op: '+', value: 4 },
    ],
    acornInputs: [2, 4, 6, 8, 10, 12],
    minTestsRequired: 3,
    gearTray: [
      makeGear('÷', 2),
      makeGear('×', 2),
      makeGear('+', 2),
      makeGear('+', 3),
      makeGear('+', 4),
      makeGear('-', 2),
    ],
    grainReward: 50,
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'polished_cogs',
    name: 'Polished Brass Cogs',
    description: 'Gears spin faster with a golden shimmer during mill tests.',
    cost: 25,
  },
  {
    id: 'hint_glass',
    name: "Millwright's Hint Glass",
    description: 'Adds a Hint button that reveals one gear of the hidden rule.',
    cost: 30,
  },
  {
    id: 'auto_feeder',
    name: 'Auto-Acorn Feeder',
    description: 'Adds a "Drop 3" button to test three acorns at once.',
    cost: 40,
  },
];
