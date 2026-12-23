import type { ColumnCell, DecimalValue, PlaceColumn } from '../types';

export const MAX_POWER = 6;  // 1,000,000 (Millions)
export const MIN_POWER = -4; // 0.0001 (Ten-Thousandths)

export const PLACE_COLUMNS: PlaceColumn[] = [
  { power: 6, label: '1,000,000', shortLabel: '1M', powText: '10⁶', isDecimal: false },
  { power: 5, label: '100,000', shortLabel: '100K', powText: '10⁵', isDecimal: false },
  { power: 4, label: '10,000', shortLabel: '10K', powText: '10⁴', isDecimal: false },
  { power: 3, label: '1,000', shortLabel: '1K', powText: '10³', isDecimal: false },
  { power: 2, label: '100', shortLabel: '100', powText: '10²', isDecimal: false },
  { power: 1, label: '10', shortLabel: '10', powText: '10¹', isDecimal: false },
  { power: 0, label: '1', shortLabel: '1', powText: '10⁰', isDecimal: false },
  { power: -1, label: '0.1', shortLabel: '0.1', powText: '10⁻¹', isDecimal: true },
  { power: -2, label: '0.01', shortLabel: '0.01', powText: '10⁻²', isDecimal: true },
  { power: -3, label: '0.001', shortLabel: '0.001', powText: '10⁻³', isDecimal: true },
  { power: -4, label: '0.0001', shortLabel: '.0001', powText: '10⁻⁴', isDecimal: true },
];

/**
 * Parses a positive decimal string (e.g., "4,200", "0.035", "7") into exact DecimalValue.
 */
export function parseDecimal(raw: string): DecimalValue {
  const cleaned = raw.replace(/,/g, '').trim();
  const dotIdx = cleaned.indexOf('.');
  const intPart = dotIdx === -1 ? cleaned : cleaned.slice(0, dotIdx);
  const fracPart = dotIdx === -1 ? '' : cleaned.slice(dotIdx + 1);
  const combined = intPart + fracPart;

  let firstNonZero = -1;
  let lastNonZero = -1;
  for (let i = 0; i < combined.length; i++) {
    if (combined[i] !== '0') {
      if (firstNonZero === -1) firstNonZero = i;
      lastNonZero = i;
    }
  }

  if (firstNonZero === -1) {
    return { sigDigits: '0', leadPower: 0 };
  }

  const sigDigits = combined.slice(firstNonZero, lastNonZero + 1);
  // Index intPart.length - 1 corresponds to power 0 (Ones place)
  const leadPower = intPart.length - 1 - firstNonZero;
  return { sigDigits, leadPower };
}

/**
 * Checks whether shifting `val` by `deltaPower` keeps all significant digits inside [MIN_POWER, MAX_POWER].
 */
export function canShift(val: DecimalValue, deltaPower: number): boolean {
  const newLead = val.leadPower + deltaPower;
  const newTail = newLead - (val.sigDigits.length - 1);
  return newLead <= MAX_POWER && newTail >= MIN_POWER;
}

/**
 * Returns a new DecimalValue shifted by `deltaPower` (+1 = ×10, -2 = ÷100, etc.).
 */
export function shiftDecimal(val: DecimalValue, deltaPower: number): DecimalValue {
  return {
    sigDigits: val.sigDigits,
    leadPower: val.leadPower + deltaPower,
  };
}

/**
 * Exact equality check with zero floating-point drift.
 */
export function isExactMatch(a: DecimalValue, b: DecimalValue): boolean {
  return a.sigDigits === b.sigDigits && a.leadPower === b.leadPower;
}

/**
 * Signed shift needed from `current` to reach `target`.
 * Positive => need to multiply (shift digits LEFT).
 * Negative => need to divide (shift digits RIGHT).
 */
export function getShiftDelta(current: DecimalValue, target: DecimalValue): number {
  return target.leadPower - current.leadPower;
}

/**
 * Minimum number of moves using {±1, ±2, ±3} thrusters.
 */
export function computeParMoves(delta: number): number {
  const abs = Math.abs(delta);
  if (abs === 0) return 0;
  return Math.ceil(abs / 3);
}

/**
 * Computes what sits in each place-value column (6 down to -4), distinguishing
 * significant digits from automatically annexed placeholder zeros!
 */
export function getColumnCells(val: DecimalValue): ColumnCell[] {
  const lead = val.leadPower;
  const tail = lead - (val.sigDigits.length - 1);
  const displayHigh = Math.max(lead, 0);
  const displayLow = Math.min(tail, 0);

  return PLACE_COLUMNS.map((col) => {
    const p = col.power;
    if (p <= lead && p >= tail) {
      const idx = lead - p;
      return {
        power: p,
        kind: 'digit',
        char: val.sigDigits[idx],
        digitIndex: idx,
      };
    }
    if (p <= displayHigh && p >= displayLow) {
      return {
        power: p,
        kind: 'zero',
        char: '0',
        digitIndex: -1,
      };
    }
    return {
      power: p,
      kind: 'empty',
      char: '',
      digitIndex: -1,
    };
  });
}

/**
 * Formats DecimalValue cleanly with thousands commas for whole numbers (e.g. "4,200", "0.035").
 */
export function formatDecimal(val: DecimalValue): string {
  const cells = getColumnCells(val);
  let intStr = '';
  let fracStr = '';

  for (const cell of cells) {
    if (cell.kind === 'empty') continue;
    if (cell.power >= 0) {
      intStr += cell.char;
    } else {
      fracStr += cell.char;
    }
  }

  if (!intStr) intStr = '0';
  // Insert commas into integer part
  const formattedInt = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fracStr.length > 0 ? `${formattedInt}.${fracStr}` : formattedInt;
}
