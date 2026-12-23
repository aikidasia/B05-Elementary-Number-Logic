import type { BalancePoleDef, LevelDef } from '../types';

export const BALANCE_POLES: BalancePoleDef[] = [
  {
    id: 'golden',
    name: 'Golden Pole',
    description: 'A classic gilded carnival pole with warm lantern tips.',
    primaryColor: 0xffd166,
    glowColor: 0xffb703,
    tipColor: 0xfff3c4,
    cssGradient: 'linear-gradient(90deg, #fff3c4, #ffd166, #ff9f1c, #ffd166, #fff3c4)',
    swatchHex: '#ffd166',
  },
  {
    id: 'neon_star',
    name: 'Neon Star Pole',
    description: 'Crackling cyan starlight for fearless tightrope walkers!',
    primaryColor: 0x5ce1e6,
    glowColor: 0x00b4d8,
    tipColor: 0xe0fbff,
    cssGradient: 'linear-gradient(90deg, #e0fbff, #5ce1e6, #0077b6, #5ce1e6, #e0fbff)',
    swatchHex: '#5ce1e6',
  },
  {
    id: 'twin_flame',
    name: 'Twin-Flame Pole',
    description: 'Blazing ruby-and-ember flares at both ends of the wire!',
    primaryColor: 0xff5d73,
    glowColor: 0xff9f1c,
    tipColor: 0xffe66d,
    cssGradient: 'linear-gradient(90deg, #ffe66d, #ff5d73, #c9184a, #ff5d73, #ffe66d)',
    swatchHex: '#ff5d73',
  },
  {
    id: 'prism_arc',
    name: 'Prism Arc Pole',
    description: 'Shimmering rainbow-violet crystal arc for beyond-1 masters!',
    primaryColor: 0xc77dff,
    glowColor: 0x38d996,
    tipColor: 0xffd166,
    cssGradient: 'linear-gradient(90deg, #5ce1e6, #c77dff, #ff5d73, #ffd166, #38d996)',
    swatchHex: '#c77dff',
  },
  {
    id: 'cosmic_ribbon',
    name: 'Cosmic Ribbon Pole',
    description: 'Legendary starlit grand-finale pole of the Canyon Carnival!',
    primaryColor: 0x38d996,
    glowColor: 0xffd166,
    tipColor: 0xffffff,
    cssGradient: 'linear-gradient(90deg, #ffffff, #38d996, #ffd166, #5ce1e6, #ffffff)',
    swatchHex: '#38d996',
  },
];

export function getPoleById(id: string): BalancePoleDef {
  return BALANCE_POLES.find((p) => p.id === id) ?? BALANCE_POLES[0];
}

export const CAMPAIGN_LEVELS: LevelDef[] = [
  // Act 1: 0 to 1 (Halves, Thirds, Fourths)
  { id: 1, numerator: 1, denominator: 2, maxWhole: 1, actTitle: '0 to 1 Wire' },
  { id: 2, numerator: 1, denominator: 3, maxWhole: 1, actTitle: '0 to 1 Wire' },
  { id: 3, numerator: 3, denominator: 4, maxWhole: 1, actTitle: '0 to 1 Wire', unlocksPoleId: 'neon_star' },
  { id: 4, numerator: 2, denominator: 3, maxWhole: 1, actTitle: '0 to 1 Wire' },

  // Act 2: 0 to 1 (Fifths, Sixths, Eighths)
  { id: 5, numerator: 2, denominator: 5, maxWhole: 1, actTitle: '0 to 1 Wire' },
  { id: 6, numerator: 5, denominator: 6, maxWhole: 1, actTitle: '0 to 1 Wire', unlocksPoleId: 'twin_flame' },
  { id: 7, numerator: 5, denominator: 8, maxWhole: 1, actTitle: '0 to 1 Wire' },
  { id: 8, numerator: 3, denominator: 5, maxWhole: 1, actTitle: '0 to 1 Wire' },

  // Act 3: Beyond 1 (0 to 2 Wire)
  { id: 9, numerator: 3, denominator: 2, maxWhole: 2, actTitle: '0 to 2 Wire (Beyond 1)' },
  { id: 10, numerator: 5, denominator: 4, maxWhole: 2, actTitle: '0 to 2 Wire (Beyond 1)', unlocksPoleId: 'prism_arc' },
  { id: 11, numerator: 5, denominator: 3, maxWhole: 2, actTitle: '0 to 2 Wire (Beyond 1)' },
  { id: 12, numerator: 7, denominator: 4, maxWhole: 2, actTitle: '0 to 2 Wire (Beyond 1)', unlocksPoleId: 'cosmic_ribbon' },
];

export function generateEndlessLevel(roundNumber: number): LevelDef {
  const dens = [2, 3, 4, 5, 6, 8];
  const den = dens[(roundNumber * 5 + 3) % dens.length];
  const maxWhole: 1 | 2 = roundNumber % 3 === 0 ? 1 : 2;
  const minNum = maxWhole === 2 ? den + 1 : 1;
  const maxNum = maxWhole === 2 ? den * 2 - 1 : den - 1;
  const span = Math.max(1, maxNum - minNum + 1);
  const numerator = minNum + ((roundNumber * 7 + 2) % span);
  return {
    id: roundNumber,
    numerator,
    denominator: den,
    maxWhole,
    actTitle: maxWhole === 2 ? 'Encore: 0 to 2 Wire' : 'Encore: 0 to 1 Wire',
  };
}

export function getLevelDef(levelIndex: number): LevelDef {
  if (levelIndex < CAMPAIGN_LEVELS.length) {
    return CAMPAIGN_LEVELS[levelIndex];
  }
  return generateEndlessLevel(levelIndex + 1);
}
