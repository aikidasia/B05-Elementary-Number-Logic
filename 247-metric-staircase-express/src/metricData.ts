import { BatchConfig, DecimalValue, MetricStepDef, ResyncPromptData, UnitCategory } from './types';

export const METRIC_STEPS: MetricStepDef[] = [
  { index: 0, symbol: 'k', prefix: 'kilo-', power: 3, accentHex: 0x38d9f5, accentCss: '#38d9f5' },
  { index: 1, symbol: 'h', prefix: 'hecto-', power: 2, accentHex: 0x34e0d4, accentCss: '#34e0d4' },
  { index: 2, symbol: 'da', prefix: 'deka-', power: 1, accentHex: 0x45e8b0, accentCss: '#45e8b0' },
  { index: 3, symbol: 'base', prefix: 'base', power: 0, accentHex: 0xffc44d, accentCss: '#ffc44d' },
  { index: 4, symbol: 'd', prefix: 'deci-', power: -1, accentHex: 0x45e8b0, accentCss: '#45e8b0' },
  { index: 5, symbol: 'c', prefix: 'centi-', power: -2, accentHex: 0x34e0d4, accentCss: '#34e0d4' },
  { index: 6, symbol: 'm', prefix: 'milli-', power: -3, accentHex: 0x38d9f5, accentCss: '#38d9f5' },
];

export function getBaseUnitSymbol(category: UnitCategory): string {
  if (category === 'length') return 'm';
  if (category === 'mass') return 'g';
  return 'L';
}

export function getBaseUnitName(category: UnitCategory): string {
  if (category === 'length') return 'meter';
  if (category === 'mass') return 'gram';
  return 'liter';
}

export function getUnitSymbol(tierIndex: number, category: UnitCategory): string {
  const step = METRIC_STEPS[tierIndex];
  const base = getBaseUnitSymbol(category);
  if (!step || step.index === 3) return base;
  return `${step.symbol}${base}`;
}

export function makeDecimal(mantissa: number, exp: number): DecimalValue {
  if (mantissa === 0) return { mantissa: 0, exp: 0 };
  let m = Math.round(Math.abs(mantissa));
  let e = exp;
  while (m > 0 && m % 10 === 0) {
    m = Math.floor(m / 10);
    e += 1;
  }
  return { mantissa: m, exp: e };
}

export function shiftDecimal(val: DecimalValue, deltaExp: number): DecimalValue {
  return makeDecimal(val.mantissa, val.exp + deltaExp);
}

export function decimalsEqual(a: DecimalValue, b: DecimalValue): boolean {
  const na = makeDecimal(a.mantissa, a.exp);
  const nb = makeDecimal(b.mantissa, b.exp);
  return na.mantissa === nb.mantissa && na.exp === nb.exp;
}

export function formatDecimal(val: DecimalValue): string {
  const norm = makeDecimal(val.mantissa, val.exp);
  if (norm.mantissa === 0) return '0';
  const digits = String(norm.mantissa);
  if (norm.exp >= 0) {
    return digits + '0'.repeat(norm.exp);
  }
  const shiftLeft = -norm.exp;
  if (shiftLeft < digits.length) {
    const split = digits.length - shiftLeft;
    return `${digits.slice(0, split)}.${digits.slice(split)}`;
  }
  return `0.${'0'.repeat(shiftLeft - digits.length)}${digits}`;
}

/**
 * Scrambles exactly one non-zero digit of a DecimalValue so a Glitch Drone
 * creates a visibly wrong number of the same order of magnitude.
 */
export function scrambleDecimal(val: DecimalValue): DecimalValue {
  const norm = makeDecimal(val.mantissa, val.exp);
  const digits = String(norm.mantissa).split('');
  const targetIdx = digits.length > 1 ? digits.length - 1 : 0;
  const orig = parseInt(digits[targetIdx], 10);
  const bumped = ((orig + 2) % 9) + 1; // 1..9 and guaranteed != orig
  digits[targetIdx] = String(bumped === orig ? (orig % 9) + 1 : bumped);
  return makeDecimal(parseInt(digits.join(''), 10), norm.exp);
}

/**
 * Generates a 3-choice Re-Sync prompt for repairing a glitched parcel.
 */
export function buildResyncPrompt(
  startValue: DecimalValue,
  startTier: number,
  currentTier: number,
  category: UnitCategory,
  glitchedValue: DecimalValue
): ResyncPromptData {
  const stepsDelta = currentTier - startTier;
  const trueValue = shiftDecimal(startValue, stepsDelta);
  const correctDisplay = formatDecimal(trueValue);
  const glitchedDisplay = formatDecimal(glitchedValue);

  // Build a second plausible distractor (off by 1 power of 10)
  const wrongShiftDir = stepsDelta >= 0 ? -1 : 1;
  let distractor2 = formatDecimal(shiftDecimal(trueValue, wrongShiftDir));
  if (distractor2 === correctDisplay || distractor2 === glitchedDisplay) {
    distractor2 = formatDecimal(shiftDecimal(trueValue, -wrongShiftDir));
  }

  const unit = getUnitSymbol(currentTier, category);
  const rawChoices = [
    { label: `${correctDisplay} ${unit}`, isCorrect: true },
    { label: `${glitchedDisplay} ${unit}`, isCorrect: false },
    { label: `${distractor2} ${unit}`, isCorrect: false },
  ];

  // Deterministic-friendly shuffle using current values so buttons vary position
  const seed = (trueValue.mantissa + currentTier * 7 + startTier * 3) % 3;
  const choices = [
    rawChoices[seed],
    rawChoices[(seed + 1) % 3],
    rawChoices[(seed + 2) % 3],
  ];

  return {
    startDisplay: `${formatDecimal(startValue)} ${getUnitSymbol(startTier, category)}`,
    currentUnit: unit,
    stepsDelta,
    correctDisplay: `${correctDisplay} ${unit}`,
    choices,
  };
}

export const BATCHES: BatchConfig[] = [
  {
    id: 1,
    name: 'Length Express',
    subtitle: 'Meters, Centimeters, Millimeters & Kilometers',
    categoryLabel: 'LENGTH',
    droneCount: 1,
    droneSpeed: 95,
    problems: [
      { category: 'length', startTier: 3, targetTier: 5, startValue: makeDecimal(35, -1) }, // 3.5 m -> 350 cm
      { category: 'length', startTier: 3, targetTier: 6, startValue: makeDecimal(45, -1) }, // 4.5 m -> 4500 mm
      { category: 'length', startTier: 5, targetTier: 3, startValue: makeDecimal(240, 0) }, // 240 cm -> 2.4 m
      { category: 'length', startTier: 0, targetTier: 3, startValue: makeDecimal(18, -1) }, // 1.8 km -> 1800 m
      { category: 'length', startTier: 6, targetTier: 5, startValue: makeDecimal(85, 0) }, // 85 mm -> 8.5 cm
    ],
  },
  {
    id: 2,
    name: 'Mass Transit',
    subtitle: 'Kilograms, Grams & Milligrams',
    categoryLabel: 'MASS',
    droneCount: 2,
    droneSpeed: 112,
    problems: [
      { category: 'mass', startTier: 0, targetTier: 3, startValue: makeDecimal(25, -1) }, // 2.5 kg -> 2500 g
      { category: 'mass', startTier: 3, targetTier: 0, startValue: makeDecimal(320, 0) }, // 320 g -> 0.32 kg
      { category: 'mass', startTier: 3, targetTier: 6, startValue: makeDecimal(14, -1) }, // 1.4 g -> 1400 mg
      { category: 'mass', startTier: 6, targetTier: 3, startValue: makeDecimal(650, 0) }, // 650 mg -> 0.65 g
      { category: 'mass', startTier: 0, targetTier: 3, startValue: makeDecimal(72, -2) }, // 0.72 kg -> 720 g
      { category: 'mass', startTier: 3, targetTier: 0, startValue: makeDecimal(4800, 0) }, // 4800 g -> 4.8 kg
    ],
  },
  {
    id: 3,
    name: 'Capacity Pipeline',
    subtitle: 'Kiloliters, Liters & Milliliters',
    categoryLabel: 'CAPACITY',
    droneCount: 2,
    droneSpeed: 122,
    problems: [
      { category: 'capacity', startTier: 3, targetTier: 6, startValue: makeDecimal(24, -1) }, // 2.4 L -> 2400 mL
      { category: 'capacity', startTier: 6, targetTier: 3, startValue: makeDecimal(1500, 0) }, // 1500 mL -> 1.5 L
      { category: 'capacity', startTier: 0, targetTier: 3, startValue: makeDecimal(36, -1) }, // 3.6 kL -> 3600 L
      { category: 'capacity', startTier: 3, targetTier: 5, startValue: makeDecimal(5, -1) }, // 0.5 L -> 50 cL
      { category: 'capacity', startTier: 6, targetTier: 3, startValue: makeDecimal(750, 0) }, // 750 mL -> 0.75 L
      { category: 'capacity', startTier: 3, targetTier: 0, startValue: makeDecimal(900, 0) }, // 900 L -> 0.9 kL
    ],
  },
  {
    id: 4,
    name: 'Master Metric Rush',
    subtitle: 'Full 7-Tier Mixed Length, Mass & Capacity',
    categoryLabel: 'ALL UNITS',
    droneCount: 3,
    droneSpeed: 132,
    problems: [
      { category: 'length', startTier: 1, targetTier: 3, startValue: makeDecimal(42, -1) }, // 4.2 hm -> 420 m
      { category: 'mass', startTier: 2, targetTier: 4, startValue: makeDecimal(65, -1) }, // 6.5 dag -> 650 dg
      { category: 'capacity', startTier: 4, targetTier: 6, startValue: makeDecimal(18, -1) }, // 1.8 dL -> 180 mL
      { category: 'length', startTier: 5, targetTier: 2, startValue: makeDecimal(350, 0) }, // 350 cm -> 0.35 dam
      { category: 'mass', startTier: 0, targetTier: 3, startValue: makeDecimal(64, -2) }, // 0.64 kg -> 640 g
      { category: 'capacity', startTier: 6, targetTier: 4, startValue: makeDecimal(920, 0) }, // 920 mL -> 9.2 dL
      { category: 'length', startTier: 3, targetTier: 0, startValue: makeDecimal(560, 0) }, // 560 m -> 0.56 km
      { category: 'mass', startTier: 3, targetTier: 6, startValue: makeDecimal(32, -1) }, // 3.2 g -> 3200 mg
    ],
  },
];
