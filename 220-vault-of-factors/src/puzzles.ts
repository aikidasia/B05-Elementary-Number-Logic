import { EquationFormat, PuzzleCase, RelicDef, VelvetTheme } from './types';

export const RELICS: RelicDef[] = [
  {
    id: 'crown',
    name: 'Sun Diadem Crown',
    era: 'Solar Dynasty • 1340 BCE',
    textureKey: 'relic_crown',
    imagePath: 'assets/sprites/relic_crown.png',
  },
  {
    id: 'astrolabe',
    name: 'Celestial Astrolabe',
    era: 'Astronomer Guild • 1185 CE',
    textureKey: 'relic_astrolabe',
    imagePath: 'assets/sprites/relic_astrolabe.png',
  },
  {
    id: 'chalice',
    name: 'Emerald Royal Chalice',
    era: 'Sovereign Vault • 1420 CE',
    textureKey: 'relic_chalice',
    imagePath: 'assets/sprites/relic_chalice.png',
  },
  {
    id: 'scarab',
    name: 'Winged Lapis Scarab',
    era: 'Sapphire Tomb • 1510 BCE',
    textureKey: 'relic_scarab',
    imagePath: 'assets/sprites/relic_scarab.png',
  },
  {
    id: 'compass',
    name: "Mariner's Pocket Compass",
    era: 'Great Voyages • 1648 CE',
    textureKey: 'relic_compass',
    imagePath: 'assets/sprites/relic_compass.png',
  },
  {
    id: 'harp',
    name: 'Gilded Swan Lyre',
    era: 'Grand Conservatory • 920 BCE',
    textureKey: 'relic_harp',
    imagePath: 'assets/sprites/relic_harp.png',
  },
];

export const VELVET_THEMES: VelvetTheme[] = [
  { id: 'burgundy', name: 'Royal Burgundy', velvetDark: 0x450d1a, velvetLight: 0x6f1a2d, trimTint: 0xe2b354 },
  { id: 'emerald', name: 'Deep Emerald', velvetDark: 0x0e3326, velvetLight: 0x1a5640, trimTint: 0xdcb45c },
  { id: 'navy', name: 'Midnight Navy', velvetDark: 0x111f3c, velvetLight: 0x1e3562, trimTint: 0xe6be68 },
  { id: 'plum', name: 'Imperial Plum', velvetDark: 0x2f123b, velvetLight: 0x4e2061, trimTint: 0xe7bd60 },
];

const MYSTERY_VELVET: VelvetTheme = {
  id: 'mystery_gold',
  name: 'Gilded Sanctuary',
  velvetDark: 0x3b2608,
  velvetLight: 0x684512,
  trimTint: 0xffe07d,
};

const FORMATS: EquationFormat[] = [
  'unknown_first',
  'unknown_second',
  'unknown_divisor',
  'unknown_quotient',
];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function formatEquation(puzzle: PuzzleCase, slotValue: string | number = '?'): string {
  const s = slotValue === '?' ? '?' : `[ ${slotValue} ]`;
  const k = puzzle.knownFactor;
  const t = puzzle.targetTotal;
  switch (puzzle.format) {
    case 'unknown_first':
      return `${s} × ${k} = ${t}`;
    case 'unknown_second':
      return `${k} × ${s} = ${t}`;
    case 'unknown_divisor':
      return `${t} ÷ ${s} = ${k}`;
    case 'unknown_quotient':
      return `${t} ÷ ${k} = ${s}`;
  }
}

export function generatePuzzle(
  caseNumber: number,
  isMystery: boolean,
  lastPairKey: string
): PuzzleCase {
  // Progressive Grade 3 factor pools (always 1..12)
  let answerPool: number[];
  let knownPool: number[];

  if (isMystery) {
    answerPool = [6, 7, 8, 9, 11, 12];
    knownPool = [4, 6, 7, 8, 9, 12];
  } else if (caseNumber <= 2) {
    answerPool = [2, 3, 4, 5, 6];
    knownPool = [2, 3, 4, 5, 6];
  } else if (caseNumber <= 5) {
    answerPool = [3, 4, 5, 6, 7, 8, 9];
    knownPool = [3, 4, 5, 6, 7, 8];
  } else if (caseNumber <= 9) {
    answerPool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    knownPool = [3, 4, 5, 6, 7, 8, 9, 10];
  } else {
    answerPool = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    knownPool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }

  let unknownAnswer = 7;
  let knownFactor = 6;
  for (let attempt = 0; attempt < 15; attempt++) {
    unknownAnswer = pickRandom(answerPool);
    knownFactor = pickRandom(knownPool);
    const key = `${unknownAnswer}x${knownFactor}`;
    if (key !== lastPairKey) break;
  }

  // First case is always clean multiplication (? × B = P) to teach the array immediately
  let format: EquationFormat;
  if (caseNumber === 1) {
    format = 'unknown_first';
  } else if (caseNumber === 2) {
    format = 'unknown_second';
  } else if (caseNumber === 3) {
    format = 'unknown_divisor';
  } else {
    format = pickRandom(FORMATS);
  }

  const relic = RELICS[(caseNumber - 1) % RELICS.length];
  const velvet = isMystery
    ? MYSTERY_VELVET
    : VELVET_THEMES[(caseNumber - 1) % VELVET_THEMES.length];

  return {
    caseNumber,
    format,
    unknownAnswer,
    knownFactor,
    targetTotal: unknownAnswer * knownFactor,
    relic,
    velvet,
    isMystery,
  };
}
