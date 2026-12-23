import type {
  DenominationDef,
  DenominationId,
  GoodsItem,
  SaveData,
  UpgradeDef,
} from './types';

export const DENOMINATIONS: DenominationDef[] = [
  {
    id: 'penny',
    name: 'Penny',
    shortLabel: '1¢',
    cents: 1,
    textureKey: 'coins_sheet',
    frame: 0,
    scaleFactor: 0.78,
    slotAccent: 0xc87544,
    keyHint: '1',
  },
  {
    id: 'nickel',
    name: 'Nickel',
    shortLabel: '5¢',
    cents: 5,
    textureKey: 'coins_sheet',
    frame: 1,
    scaleFactor: 0.88,
    slotAccent: 0x8e959c,
    keyHint: '2',
  },
  {
    id: 'dime',
    name: 'Dime',
    shortLabel: '10¢',
    cents: 10,
    textureKey: 'coins_sheet',
    frame: 2,
    scaleFactor: 0.72,
    slotAccent: 0xb7c2cc,
    keyHint: '3',
  },
  {
    id: 'quarter',
    name: 'Quarter',
    shortLabel: '25¢',
    cents: 25,
    textureKey: 'coins_sheet',
    frame: 3,
    scaleFactor: 1.0,
    slotAccent: 0xd9a84e,
    keyHint: '4',
  },
  {
    id: 'dollar',
    name: 'Dollar Bill',
    shortLabel: '$1',
    cents: 100,
    textureKey: 'dollar_bill',
    scaleFactor: 1.08,
    slotAccent: 0x5c8a5e,
    keyHint: '5',
  },
];

export const DENOM_BY_ID: Record<DenominationId, DenominationDef> = {
  penny: DENOMINATIONS[0],
  nickel: DENOMINATIONS[1],
  dime: DENOMINATIONS[2],
  quarter: DENOMINATIONS[3],
  dollar: DENOMINATIONS[4],
};

export const GOODS_ITEMS: GoodsItem[] = [
  { id: 'spice', name: 'Spice Pouch', frame: 0, minPrice: 28, maxPrice: 92 },
  { id: 'top', name: 'Wooden Top', frame: 1, minPrice: 35, maxPrice: 125 },
  { id: 'kite', name: 'Painted Kite', frame: 2, minPrice: 45, maxPrice: 165 },
  { id: 'honey', name: 'Honey Jar', frame: 3, minPrice: 55, maxPrice: 185 },
];

export const VIP_GOODS_ITEMS: GoodsItem[] = [
  { id: 'royal_spice', name: 'Royal Saffron Pouch', frame: 0, minPrice: 115, maxPrice: 245 },
  { id: 'royal_honey', name: 'Golden Reserve Honey', frame: 3, minPrice: 135, maxPrice: 265 },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'banners',
    name: 'Display Banners',
    description: 'Festive bunting draws bigger tips (+25% tips per level)',
    maxLevel: 3,
    costs: [60, 140, 260],
    iconEmoji: '⚑',
  },
  {
    id: 'tray_polish',
    name: 'Brass Tray Polish',
    description: 'Gleaming tray delights customers (+15¢ flat tip per level)',
    maxLevel: 3,
    costs: [50, 120, 220],
    iconEmoji: '✦',
  },
  {
    id: 'coin_slots',
    name: 'Extra Coin Slots',
    description: 'Faster drawer restock (+6s Rush timer per level)',
    maxLevel: 3,
    costs: [75, 160, 280],
    iconEmoji: '◫',
  },
];

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  totalServed: 0,
  tipBankCents: 0,
  upgrades: {
    banners: 0,
    tray_polish: 0,
    coin_slots: 0,
  },
};

export const PALETTE = {
  woodDark: 0x3b2213,
  woodMid: 0x5c3721,
  woodWarm: 0x7e4d2c,
  parchment: 0xfbf2df,
  parchmentBorder: 0x8a5a36,
  terracotta: 0xc94f35,
  terracottaDark: 0x93321e,
  saffron: 0xe9a936,
  saffronBright: 0xffcf5c,
  teal: 0x1e6f73,
  tealDark: 0x144e52,
  sage: 0x3c7d48,
  sageBright: 0x52a35e,
  creamText: '#fff9eb',
  inkText: '#331e12',
  mutedInk: '#6b4730',
  goldText: '#ffd76b',
};
