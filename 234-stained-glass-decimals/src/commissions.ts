import { Commission, GlassColor } from './types';

export const GLASS_COLORS: GlassColor[] = [
  {
    id: 'ruby',
    name: 'Ruby Red',
    shortName: 'Ruby',
    hex: 0xd9264b,
    cssTop: '#ff5277',
    cssBottom: '#9e1131',
    glowHex: 0xff6b8b,
  },
  {
    id: 'sapphire',
    name: 'Sapphire Blue',
    shortName: 'Sapphire',
    hex: 0x1e78e6,
    cssTop: '#4da6ff',
    cssBottom: '#10469e',
    glowHex: 0x6ec0ff,
  },
  {
    id: 'emerald',
    name: 'Emerald Green',
    shortName: 'Emerald',
    hex: 0x19a868,
    cssTop: '#45db96',
    cssBottom: '#0d6e43',
    glowHex: 0x6bf2b2,
  },
  {
    id: 'amethyst',
    name: 'Amethyst Violet',
    shortName: 'Amethyst',
    hex: 0x8f3fe0,
    cssTop: '#bc78ff',
    cssBottom: '#5a1ea3',
    glowHex: 0xd19eff,
  },
  {
    id: 'amber',
    name: 'Amber Gold',
    shortName: 'Amber',
    hex: 0xe8a41e,
    cssTop: '#ffd15c',
    cssBottom: '#ad6d0b',
    glowHex: 0xffe082,
  },
  {
    id: 'turquoise',
    name: 'Turquoise Teal',
    shortName: 'Teal',
    hex: 0x14b8b8,
    cssTop: '#52eded',
    cssBottom: '#0c757d',
    glowHex: 0x80ffff,
  },
  // Rare glass tiles gifted by grateful townsfolk!
  {
    id: 'rose_quartz',
    name: 'Rose Quartz',
    shortName: 'Rose',
    hex: 0xf263a8,
    cssTop: '#ff9ece',
    cssBottom: '#b83276',
    glowHex: 0xffb8dc,
    rare: true,
  },
  {
    id: 'celestial_opal',
    name: 'Celestial Opal',
    shortName: 'Opal',
    hex: 0x70c7ff,
    cssTop: '#c2ecff',
    cssBottom: '#4385d6',
    glowHex: 0xdbf4ff,
    rare: true,
  },
  {
    id: 'solar_citrine',
    name: 'Solar Citrine',
    shortName: 'Citrine',
    hex: 0xf5d427,
    cssTop: '#fff380',
    cssBottom: '#c2920c',
    glowHex: 0xfff8a6,
    rare: true,
  },
];

export function getColorById(id: string): GlassColor {
  return GLASS_COLORS.find((c) => c.id === id) ?? GLASS_COLORS[0];
}

export const CURATED_COMMISSIONS: Commission[] = [
  {
    id: 1,
    tier: 'Apprentice',
    patron: 'Village Baker',
    note: 'Paint three tenths of warm morning light.',
    terms: [{ kind: 'decimal', text: '0.3' }],
    targetHundredths: 30,
  },
  {
    id: 2,
    tier: 'Apprentice',
    patron: 'Bell Tower Keeper',
    note: 'Six tenths across the tall bell window.',
    terms: [{ kind: 'fraction', num: 6, den: 10 }],
    targetHundredths: 60,
    giftColorId: 'rose_quartz',
    giftMessage: 'The townsfolk gifted you Rare Rose Quartz glass!',
  },
  {
    id: 3,
    tier: 'Apprentice',
    patron: 'Herb Gardener',
    note: 'Twenty-five hundredths of jewel glass.',
    terms: [{ kind: 'decimal', text: '0.25' }],
    targetHundredths: 25,
  },
  {
    id: 4,
    tier: 'Apprentice',
    patron: 'Cathedral Librarian',
    note: 'Forty-eight hundredths for the quiet alcove.',
    terms: [{ kind: 'fraction', num: 48, den: 100 }],
    targetHundredths: 48,
  },
  {
    id: 5,
    tier: 'Journeyman',
    patron: 'Clockmaker',
    note: 'Mind the zero! Eight hundredths of gleaming glass.',
    terms: [{ kind: 'decimal', text: '0.08' }],
    targetHundredths: 8,
    giftColorId: 'celestial_opal',
    giftMessage: 'The Clockmaker gifted you Rare Celestial Opal glass!',
  },
  {
    id: 6,
    tier: 'Journeyman',
    patron: 'Flower Merchant',
    note: 'Combine 3 tenths and 5 hundredths.',
    terms: [
      { kind: 'fraction', num: 3, den: 10 },
      { kind: 'fraction', num: 5, den: 100 },
    ],
    targetHundredths: 35,
  },
  {
    id: 7,
    tier: 'Journeyman',
    patron: 'Choir Director',
    note: 'Seven tenths glowing above the choir loft.',
    terms: [{ kind: 'decimal', text: '0.7' }],
    targetHundredths: 70,
  },
  {
    id: 8,
    tier: 'Journeyman',
    patron: 'Town Cartographer',
    note: 'Convert tenths to hundredths and combine!',
    terms: [
      { kind: 'fraction', num: 3, den: 10 },
      { kind: 'fraction', num: 45, den: 100 },
    ],
    targetHundredths: 75,
    giftColorId: 'solar_citrine',
    giftMessage: 'The Cartographer gifted you Rare Solar Citrine glass!',
  },
  {
    id: 9,
    tier: 'Journeyman',
    patron: 'Apothecary',
    note: 'Just nine hundredths for the lantern niche.',
    terms: [{ kind: 'fraction', num: 9, den: 100 }],
    targetHundredths: 9,
  },
  {
    id: 10,
    tier: 'Artisan',
    patron: 'Master Weaver',
    note: 'Combine 2 tenths and 34 hundredths.',
    terms: [
      { kind: 'fraction', num: 2, den: 10 },
      { kind: 'fraction', num: 34, den: 100 },
    ],
    targetHundredths: 54,
  },
  {
    id: 11,
    tier: 'Artisan',
    patron: 'Stone Mason',
    note: 'Sixty-four hundredths in your favorite hues.',
    terms: [{ kind: 'decimal', text: '0.64' }],
    targetHundredths: 64,
  },
  {
    id: 12,
    tier: 'Artisan',
    patron: 'Guild Treasurer',
    note: 'Add 5 tenths and 32 hundredths together.',
    terms: [
      { kind: 'fraction', num: 5, den: 10 },
      { kind: 'fraction', num: 32, den: 100 },
    ],
    targetHundredths: 82,
  },
  {
    id: 13,
    tier: 'Master',
    patron: 'Royal Astronomer',
    note: 'Four tenths plus fifty hundredths.',
    terms: [
      { kind: 'fraction', num: 4, den: 10 },
      { kind: 'fraction', num: 50, den: 100 },
    ],
    targetHundredths: 90,
  },
  {
    id: 14,
    tier: 'Master',
    patron: 'Abbey Scribe',
    note: 'One tenth plus seven hundredths.',
    terms: [
      { kind: 'fraction', num: 1, den: 10 },
      { kind: 'fraction', num: 7, den: 100 },
    ],
    targetHundredths: 17,
  },
  {
    id: 15,
    tier: 'Master',
    patron: 'Cathedral Mayor',
    note: 'Grand window finale: 6 tenths + 38 hundredths!',
    terms: [
      { kind: 'fraction', num: 6, den: 10 },
      { kind: 'fraction', num: 38, den: 100 },
    ],
    targetHundredths: 98,
  },
];

const ENDLESS_PATRONS = [
  'Village Baker',
  'Cathedral Librarian',
  'Royal Astronomer',
  'Master Weaver',
  'Flower Merchant',
  'Town Cartographer',
  'Clockmaker',
  'Choir Director',
];

/** Deterministic endless commission generator for index >= CURATED_COMMISSIONS.length */
export function getCommission(index: number): Commission {
  if (index < CURATED_COMMISSIONS.length) {
    return CURATED_COMMISSIONS[index];
  }
  const seed = (index + 1) * 2654435761;
  const patron = ENDLESS_PATRONS[index % ENDLESS_PATRONS.length];
  const mode = index % 3;
  if (mode === 0) {
    const tenths = 1 + ((seed >>> 4) % 6);
    const hundredths = 5 + ((seed >>> 12) % Math.min(35, 99 - tenths * 10));
    const target = tenths * 10 + hundredths;
    return {
      id: index + 1,
      tier: 'Grand Master',
      patron,
      note: 'Combine tenths and hundredths to restore this rose window.',
      terms: [
        { kind: 'fraction', num: tenths, den: 10 },
        { kind: 'fraction', num: hundredths, den: 100 },
      ],
      targetHundredths: target,
    };
  }
  if (mode === 1) {
    const target = 6 + ((seed >>> 8) % 92);
    const dec = (target / 100).toFixed(target % 10 === 0 ? 1 : 2);
    return {
      id: index + 1,
      tier: 'Grand Master',
      patron,
      note: 'Match this exact decimal value in glowing glass.',
      terms: [{ kind: 'decimal', text: dec }],
      targetHundredths: target,
    };
  }
  const target = 12 + ((seed >>> 6) % 85);
  return {
    id: index + 1,
    tier: 'Grand Master',
    patron,
    note: 'Fill the exact hundredths fraction requested.',
    terms: [{ kind: 'fraction', num: target, den: 100 }],
    targetHundredths: target,
  };
}

export function formatDecimal(hundredths: number): string {
  return (hundredths / 100).toFixed(2);
}

export function formatEquationSummary(commission: Commission): string {
  const lhs = commission.terms
    .map((t) => (t.kind === 'decimal' ? t.text! : `${t.num}/${t.den}`))
    .join(' + ');
  const dec = formatDecimal(commission.targetHundredths);
  return `${lhs} = ${commission.targetHundredths}/100 = ${dec}`;
}
