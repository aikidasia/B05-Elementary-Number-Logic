import { BuyerOrder, DayConfig, FRUITS, FruitId, ScaleValue, StallData } from '../types';

export const MAX_CRATES_PER_COLUMN = 7;

const BUYER_NAMES = [
  'Baker Ben',
  'Chef Marco',
  'Grandma Clara',
  'Farmer Leo',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getDayConfig(dayNumber: number): DayConfig {
  if (dayNumber === 1) {
    return {
      dayNumber: 1,
      recommendedScale: 2,
      title: 'Morning Harvest',
      tip: 'Scale 2: Each Full Crate = 2 fruits, Half Crate = 1 fruit!',
      stalls: [
        { fruit: 'apple', target: 8 },
        { fruit: 'pear', target: 5 },
        { fruit: 'orange', target: 11 },
      ],
    };
  }

  if (dayNumber === 2) {
    return {
      dayNumber: 2,
      recommendedScale: 5,
      title: 'Orchard Rush',
      tip: 'Try Scale 5 (or Scale 10 with Half Crates = 5)!',
      stalls: [
        { fruit: 'apple', target: 20 },
        { fruit: 'pear', target: 15 },
        { fruit: 'orange', target: 30 },
        { fruit: 'berry', target: 10 },
      ],
    };
  }

  if (dayNumber === 3) {
    return {
      dayNumber: 3,
      recommendedScale: 10,
      title: 'Bumper Crop',
      tip: 'Big harvest! Use Scale 10: Full Crate = 10, Half Crate = 5.',
      stalls: [
        { fruit: 'apple', target: 45 },
        { fruit: 'pear', target: 30 },
        { fruit: 'orange', target: 55 },
        { fruit: 'berry', target: 25 },
      ],
    };
  }

  // Day 4+: Dynamic procedural market days cycling through scales 2, 5, and 10
  const scales: ScaleValue[] = [2, 5, 10];
  const chosenScale = scales[(dayNumber - 1) % scales.length];
  const fruits: FruitId[] = ['apple', 'pear', 'orange', 'berry'];

  let pool: number[];
  let tip: string;
  let title: string;

  if (chosenScale === 2) {
    // Range 3..13 (mix of even and odd so half crates = 1 are used!)
    pool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    title = 'Small-Batch Stalls';
    tip = 'Scale 2 fits best: Full Crate = 2, Half Crate = 1.';
  } else if (chosenScale === 5) {
    // Range 10..35 in multiples of 5
    pool = [10, 15, 20, 25, 30, 35];
    title = 'Midday Cooperative';
    tip = 'Scale 5 (Full = 5) or Scale 10 (Half = 5) both work!';
  } else {
    // Range 20..65 in multiples of 5 with at least one > 35 so Scale 10 is needed
    pool = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65];
    title = 'Grand Harvest Day';
    tip = 'Scale 10 fits big harvests: Full = 10, Half = 5.';
  }

  const picked = shuffle(pool).slice(0, 4);
  if (chosenScale === 10 && Math.max(...picked) <= 35) {
    picked[0] = 55;
  }
  if (chosenScale === 2 && picked.every((v) => v % 2 === 0)) {
    picked[1] = Math.min(13, picked[1] + 1);
  }

  return {
    dayNumber,
    recommendedScale: chosenScale,
    title,
    tip,
    stalls: fruits.map((fruit, idx) => ({
      fruit,
      target: picked[idx],
    })),
  };
}

function buildNumericChoices(correct: number, scale: ScaleValue, extraTrap?: number): { label: string; value: number }[] {
  const set = new Set<number>([correct]);
  const halfStep = scale === 5 ? 5 : scale / 2;

  const candidates = [
    extraTrap,
    correct + scale,
    correct - scale,
    correct + halfStep,
    correct - halfStep,
    correct + scale * 2,
    correct - scale * 2,
    Math.round(correct / scale),
  ].filter((v): v is number => typeof v === 'number' && v > 0 && Number.isInteger(v) && v !== correct);

  for (const c of shuffle(candidates)) {
    if (set.size >= 4) break;
    set.add(c);
  }

  let fallback = Math.max(1, correct - 2);
  while (set.size < 4) {
    if (fallback > 0 && !set.has(fallback)) set.add(fallback);
    fallback += Math.max(1, halfStep);
  }

  return shuffle(Array.from(set)).map((v) => ({ label: String(v), value: v }));
}

export function generateOrdersForDay(stalls: StallData[], scale: ScaleValue, dayNumber: number): BuyerOrder[] {
  const orders: BuyerOrder[] = [];
  const buyers = shuffle([0, 1, 2, 3]);
  const basePatience = Math.max(24, 34 - Math.min(dayNumber - 1, 5) * 1.5);

  // Sort stalls by target value for clean comparisons
  const sorted = [...stalls].sort((a, b) => b.target - a.target);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];

  // Order 1: Difference comparison between two stalls
  const pair = shuffle([...stalls]).slice(0, 2);
  const [bigger, smaller] = pair[0].target >= pair[1].target ? [pair[0], pair[1]] : [pair[1], pair[0]];
  const diff = bigger.target - smaller.target;
  const askMore = Math.random() > 0.45;
  const fBig = FRUITS[bigger.fruit];
  const fSmall = FRUITS[smaller.fruit];

  const diffPromptHtml = askMore
    ? `How many <strong>more</strong> <span class="fruit-tag" style="color:${fBig.color}">${fBig.name}</span> than <span class="fruit-tag" style="color:${fSmall.color}">${fSmall.name}</span>?`
    : `How many <strong>fewer</strong> <span class="fruit-tag" style="color:${fSmall.color}">${fSmall.name}</span> than <span class="fruit-tag" style="color:${fBig.color}">${fBig.name}</span>?`;
  const diffPromptText = askMore
    ? `How many more ${fBig.name} than ${fSmall.name}?`
    : `How many fewer ${fSmall.name} than ${fBig.name}?`;

  orders.push({
    id: `day${dayNumber}_ord1`,
    buyerIndex: buyers[0],
    buyerName: BUYER_NAMES[buyers[0]],
    kind: 'difference',
    promptHtml: diffPromptHtml,
    promptText: diffPromptText,
    choices: buildNumericChoices(diff, scale, bigger.target + smaller.target),
    correctValue: diff,
    highlightFruits: [bigger.fruit, smaller.fruit],
    maxPatience: basePatience,
    patience: basePatience,
  });

  // Order 2: Combined total of two stalls
  const totalPair = shuffle([...stalls]).slice(0, 2);
  const fA = FRUITS[totalPair[0].fruit];
  const fB = FRUITS[totalPair[1].fruit];
  const sum = totalPair[0].target + totalPair[1].target;

  orders.push({
    id: `day${dayNumber}_ord2`,
    buyerIndex: buyers[1],
    buyerName: BUYER_NAMES[buyers[1]],
    kind: 'total',
    promptHtml: `What is the <strong>total</strong> of <span class="fruit-tag" style="color:${fA.color}">${fA.name}</span> and <span class="fruit-tag" style="color:${fB.color}">${fB.name}</span>?`,
    promptText: `What is the total of ${fA.name} and ${fB.name}?`,
    choices: buildNumericChoices(sum, scale, Math.abs(totalPair[0].target - totalPair[1].target)),
    correctValue: sum,
    highlightFruits: [totalPair[0].fruit, totalPair[1].fruit],
    maxPatience: basePatience,
    patience: basePatience,
  });

  // Order 3: Either "Which stall has N fruits?" or "Difference between tallest and shortest"
  if (dayNumber % 2 === 1) {
    const picked = stalls[Math.floor(Math.random() * stalls.length)];
    const fruitChoices = shuffle(stalls).map((s) => ({
      label: FRUITS[s.fruit].name,
      value: s.fruit,
    }));
    // If only 3 stalls on Day 1, keep 3 choices (all distinct fruits on the graph!)
    orders.push({
      id: `day${dayNumber}_ord3`,
      buyerIndex: buyers[2],
      buyerName: BUYER_NAMES[buyers[2]],
      kind: 'lookup_fruit',
      promptHtml: `Which stall has exactly <strong>${picked.target}</strong> fruits?`,
      promptText: `Which stall has exactly ${picked.target} fruits?`,
      choices: fruitChoices,
      correctValue: picked.fruit,
      highlightFruits: [picked.fruit],
      maxPatience: basePatience,
      patience: basePatience,
    });
  } else {
    const extremeDiff = highest.target - lowest.target;
    orders.push({
      id: `day${dayNumber}_ord3`,
      buyerIndex: buyers[2],
      buyerName: BUYER_NAMES[buyers[2]],
      kind: 'extreme_diff',
      promptHtml: `What is the difference between the <strong>most</strong> and <strong>least</strong> stocked stalls?`,
      promptText: `What is the difference between the most and least stocked stalls?`,
      choices: buildNumericChoices(extremeDiff, scale, highest.target),
      correctValue: extremeDiff,
      highlightFruits: [highest.fruit, lowest.fruit],
      maxPatience: basePatience,
      patience: basePatience,
    });
  }

  return orders;
}

export function getStackedValue(halfUnits: number, scale: ScaleValue): number {
  return (halfUnits * scale) / 2;
}

export function formatNumber(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}
