import { ComparisonSymbol, DoveQuestion, HatDefinition, RoundChallenge, SaveData } from '../types';

export const COLORS = {
  ivory: 0xfdf5e6,
  cream: 0xf7e7c4,
  crimson: 0xc0392b,
  crimsonDark: 0x8e241b,
  gold: 0xf1b83e,
  goldBright: 0xffd966,
  mint: 0x7fd1b9,
  mintDark: 0x4ca68d,
  wood: 0xb66e35,
  woodDark: 0x6b3b18,
  ink: 0x3b2114,
  sky: 0x82c4e6,
  rose: 0xe68fa3,
};

export const HEX = {
  ivory: '#fdf5e6',
  cream: '#f7e7c4',
  crimson: '#c0392b',
  crimsonDark: '#8e241b',
  gold: '#f1b83e',
  goldBright: '#ffd966',
  mint: '#7fd1b9',
  woodDark: '#6b3b18',
  ink: '#3b2114',
};

export const HATS: HatDefinition[] = [
  {
    id: 'none',
    name: 'No Hat',
    frame: -1,
    cost: 0,
    description: 'Natural circus style',
    offsetYBear: 0,
    offsetYRingmaster: 0,
    scaleBear: 1,
    scaleRingmaster: 1,
  },
  {
    id: 'top_hat',
    name: 'Top Hat',
    frame: 0,
    cost: 0,
    description: 'Classic ringmaster hat',
    offsetYBear: -50,
    offsetYRingmaster: -126,
    scaleBear: 0.095,
    scaleRingmaster: 0.145,
  },
  {
    id: 'jester',
    name: 'Jester Cap',
    frame: 1,
    cost: 8,
    description: 'Bells & giggles!',
    offsetYBear: -48,
    offsetYRingmaster: -124,
    scaleBear: 0.11,
    scaleRingmaster: 0.16,
  },
  {
    id: 'crown',
    name: 'Star Crown',
    frame: 2,
    cost: 15,
    description: 'Royal balance champ',
    offsetYBear: -48,
    offsetYRingmaster: -124,
    scaleBear: 0.095,
    scaleRingmaster: 0.14,
  },
  {
    id: 'wizard',
    name: 'Star Wizard',
    frame: 3,
    cost: 25,
    description: 'Magical math master',
    offsetYBear: -50,
    offsetYRingmaster: -126,
    scaleBear: 0.11,
    scaleRingmaster: 0.16,
  },
];

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  tickets: 5,
  highScore: 0,
  bestStreak: 0,
  unlockedHats: ['none', 'top_hat'],
  equippedHat: 'top_hat',
  roundsSolved: 0,
};

export function getTrueSymbol(left: number, right: number): ComparisonSymbol {
  if (left < right) return '<';
  if (left > right) return '>';
  return '=';
}

export function generateRound(roundNumber: number): RoundChallenge {
  // Progressive Kindergarten / Grade 1 range:
  // Rounds 1-2: 1..5
  // Rounds 3-5: 1..7
  // Rounds 6+:  1..10
  const maxVal = roundNumber <= 2 ? 5 : roundNumber <= 5 ? 7 : 10;
  const minVal = 1;

  // Every 4th round (starting at round 4) is an "Equalize" spotlight round
  // where players can add/remove bears to make both sides equal (or still lock < / > if they prefer?
  // Wait: in Equalize rounds, the prompt invites them to make both sides EQUAL and lock =!)
  const isEqualize = roundNumber >= 4 && roundNumber % 4 === 0;

  let left = minVal + Math.floor(Math.random() * (maxVal - minVal + 1));
  let right = minVal + Math.floor(Math.random() * (maxVal - minVal + 1));

  if (isEqualize) {
    // Ensure they start unequal by 1..3 so the player gets to add/remove bears
    const diff = 1 + Math.floor(Math.random() * Math.min(3, maxVal - 1));
    if (Math.random() < 0.5) {
      left = Math.min(maxVal, Math.max(1, left));
      right = left + diff <= maxVal ? left + diff : Math.max(1, left - diff);
    } else {
      right = Math.min(maxVal, Math.max(1, right));
      left = right + diff <= maxVal ? right + diff : Math.max(1, right - diff);
    }
    if (left === right) {
      right = left < maxVal ? left + 1 : left - 1;
    }
  } else {
    // Ensure a good mix of <, >, and = (~25% equal)
    const roll = Math.random();
    if (roll < 0.25) {
      right = left;
    } else if (left === right) {
      if (right < maxVal) right += 1;
      else left -= 1;
    }
  }

  // Generous kid-friendly countdown timer
  const timeLimit = Math.max(14, 22 - Math.floor(roundNumber / 3));

  return {
    roundNumber,
    leftCount: left,
    rightCount: right,
    mode: isEqualize ? 'equalize' : 'compare',
    timeLimit,
  };
}

export function generateDoveQuestion(roundNumber: number): DoveQuestion {
  const maxVal = roundNumber <= 3 ? 6 : 10;
  const left = 1 + Math.floor(Math.random() * maxVal);
  let right = 1 + Math.floor(Math.random() * maxVal);
  if (Math.random() < 0.28) {
    right = left;
  }
  return {
    left,
    right,
    answer: getTrueSymbol(left, right),
    reward: 5,
  };
}
