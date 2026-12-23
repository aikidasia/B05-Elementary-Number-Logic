import type { ShiftConfig, StrutJob } from './types';

export const SHIFTS: ShiftConfig[] = [
  {
    shiftNumber: 1,
    name: 'West Approach',
    subtitle: 'Align decimal points & annex trailing zeros.',
    hazards: [],
    jobs: [
      {
        id: 's1-1',
        shift: 1,
        spanIndex: 1,
        op: '+',
        termAStr: '12.4',
        termBStr: '3.75',
        initOffsetA: -1,
        initOffsetB: 1,
        baseReward: 100,
      },
      {
        id: 's1-2',
        shift: 1,
        spanIndex: 2,
        op: '-',
        termAStr: '9.6',
        termBStr: '4.25',
        initOffsetA: 1,
        initOffsetB: -1,
        baseReward: 110,
      },
      {
        id: 's1-3',
        shift: 1,
        spanIndex: 3,
        op: '+',
        termAStr: '14.8',
        termBStr: '5.36',
        initOffsetA: -1,
        initOffsetB: 1,
        baseReward: 120,
      },
    ],
  },
  {
    shiftNumber: 2,
    name: 'Sunbaked Arch',
    subtitle: 'Watch for Thermal Expansion shifting strut lengths!',
    hazards: ['thermal'],
    jobs: [
      {
        id: 's2-1',
        shift: 2,
        spanIndex: 1,
        op: '+',
        termAStr: '11.5',
        termBStr: '6.48',
        initOffsetA: 1,
        initOffsetB: -1,
        thermalDriftHundredths: 15,
        thermalTempLabel: '+12°C',
        baseReward: 130,
      },
      {
        id: 's2-2',
        shift: 2,
        spanIndex: 2,
        op: '-',
        termAStr: '18.5',
        termBStr: '6.28',
        initOffsetA: -1,
        initOffsetB: 1,
        thermalDriftHundredths: -10,
        thermalTempLabel: '-8°C',
        baseReward: 140,
      },
      {
        id: 's2-3',
        shift: 2,
        spanIndex: 3,
        op: '+',
        termAStr: '15.75',
        termBStr: '8.6',
        initOffsetA: 1,
        initOffsetB: -1,
        thermalDriftHundredths: 20,
        thermalTempLabel: '+16°C',
        baseReward: 150,
      },
    ],
  },
  {
    shiftNumber: 3,
    name: 'Freight Viaduct',
    subtitle: 'Passing freight trucks trigger Vibration Shocks & High Winds.',
    hazards: ['vibration', 'wind'],
    jobs: [
      {
        id: 's3-1',
        shift: 3,
        spanIndex: 1,
        op: '-',
        termAStr: '21.4',
        termBStr: '7.85',
        initOffsetA: -1,
        initOffsetB: 1,
        baseReward: 150,
      },
      {
        id: 's3-2',
        shift: 3,
        spanIndex: 2,
        op: '+',
        termAStr: '13.9',
        termBStr: '9.47',
        initOffsetA: 1,
        initOffsetB: -1,
        baseReward: 160,
      },
      {
        id: 's3-3',
        shift: 3,
        spanIndex: 3,
        op: '-',
        termAStr: '25.2',
        termBStr: '8.64',
        initOffsetA: -1,
        initOffsetB: 1,
        baseReward: 170,
      },
    ],
  },
  {
    shiftNumber: 4,
    name: 'Night Shift Surge',
    subtitle: 'Power Surges dim the bay — track your arc-welder torch!',
    hazards: ['surge', 'thermal'],
    jobs: [
      {
        id: 's4-1',
        shift: 4,
        spanIndex: 1,
        op: '+',
        termAStr: '16.8',
        termBStr: '12.55',
        initOffsetA: 1,
        initOffsetB: -1,
        thermalDriftHundredths: 10,
        thermalTempLabel: '+9°C',
        baseReward: 180,
      },
      {
        id: 's4-2',
        shift: 4,
        spanIndex: 2,
        op: '-',
        termAStr: '24.0',
        termBStr: '9.36',
        initOffsetA: -1,
        initOffsetB: 1,
        thermalDriftHundredths: -15,
        thermalTempLabel: '-11°C',
        baseReward: 190,
      },
      {
        id: 's4-3',
        shift: 4,
        spanIndex: 3,
        op: '+',
        termAStr: '19.45',
        termBStr: '14.8',
        initOffsetA: 1,
        initOffsetB: -1,
        thermalDriftHundredths: 25,
        thermalTempLabel: '+18°C',
        baseReward: 200,
      },
    ],
  },
  {
    shiftNumber: 5,
    name: 'Center Master Span',
    subtitle: 'Full canyon conditions: Thermal, Vibration, Surge & Wind!',
    hazards: ['thermal', 'vibration', 'surge', 'wind'],
    jobs: [
      {
        id: 's5-1',
        shift: 5,
        spanIndex: 1,
        op: '-',
        termAStr: '30.5',
        termBStr: '14.78',
        initOffsetA: -1,
        initOffsetB: 1,
        thermalDriftHundredths: 12,
        thermalTempLabel: '+10°C',
        baseReward: 210,
      },
      {
        id: 's5-2',
        shift: 5,
        spanIndex: 2,
        op: '+',
        termAStr: '22.6',
        termBStr: '18.95',
        initOffsetA: 1,
        initOffsetB: -1,
        thermalDriftHundredths: -20,
        thermalTempLabel: '-14°C',
        baseReward: 225,
      },
      {
        id: 's5-3',
        shift: 5,
        spanIndex: 3,
        op: '-',
        termAStr: '40.0',
        termBStr: '16.47',
        initOffsetA: -1,
        initOffsetB: 1,
        thermalDriftHundredths: 15,
        thermalTempLabel: '+13°C',
        baseReward: 250,
      },
    ],
  },
];

/** Convert a decimal string like "12.4" to exact integer hundredths (1240). */
export function parseHundredths(str: string): number {
  const clean = str.trim();
  const neg = clean.startsWith('-');
  const body = neg ? clean.slice(1) : clean;
  const [wholePart = '0', fracPart = ''] = body.split('.');
  const whole = parseInt(wholePart || '0', 10);
  const fracPadded = (fracPart + '00').slice(0, 2);
  const frac = parseInt(fracPadded, 10);
  const total = whole * 100 + frac;
  return neg ? -total : total;
}

/** Format integer hundredths (e.g. 1240) to string with 2 decimals ("12.40"). */
export function formatHundredths(h: number, keepTrailingZero = true): string {
  const neg = h < 0;
  const abs = Math.abs(Math.round(h));
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  const fracStr = frac.toString().padStart(2, '0');
  const raw = `${neg ? '-' : ''}${whole}.${fracStr}`;
  if (!keepTrailingZero && fracStr.endsWith('0')) {
    return `${neg ? '-' : ''}${whole}.${fracStr[0]}`;
  }
  return raw;
}

/** Compute exact target answer in hundredths for a job + applied thermal drift. */
export function computeTargetHundredths(job: StrutJob, appliedDriftHundredths: number): number {
  const a = parseHundredths(job.termAStr) + appliedDriftHundredths;
  const b = parseHundredths(job.termBStr);
  return job.op === '+' ? a + b : a - b;
}

export interface UpgradeSpec {
  key: 'calibration' | 'clamps' | 'workbench';
  name: string;
  description: string;
  costs: [number, number, number];
  levelLabels: [string, string, string, string];
}

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'calibration',
    name: 'Precision Calibration',
    description: 'Widens laser cutter safety tolerance margin while keeping Perfect Weld bonuses.',
    costs: [140, 240, 360],
    levelLabels: ['±0.00 m', '±0.01 m', '±0.02 m', '±0.03 m'],
  },
  {
    key: 'clamps',
    name: 'Automated Clamps',
    description: 'Faster magnetic rail lock; Lv 2 auto-clamps Row A, Lv 3 auto-clamps both rows.',
    costs: [120, 220, 340],
    levelLabels: ['Manual', 'Fast Snap', 'Auto Row A', 'Full Auto'],
  },
  {
    key: 'workbench',
    name: 'Reinforced Workbench',
    description: 'Heavy damping insulation that suppresses freight truck vibration shock interference.',
    costs: [130, 230, 350],
    levelLabels: ['0% Damp', '35% Damp', '65% Damp', '90% Damp'],
  },
];
