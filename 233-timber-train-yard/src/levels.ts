import { MixedFraction, ShiftConfig, SpecialCarType, WeatherType } from './types';

export function toMixed(numerator: number, denominator: number): MixedFraction {
  const whole = Math.floor(numerator / denominator);
  const rem = numerator % denominator;
  return { whole, rem, denom: denominator };
}

export function formatImproper(numerator: number, denominator: number): string {
  return `${numerator}/${denominator}`;
}

export function formatMixed(numerator: number, denominator: number): string {
  const { whole, rem, denom } = toMixed(numerator, denominator);
  if (whole === 0 && rem === 0) return `0/${denom}`;
  if (whole === 0) return `${rem}/${denom}`;
  if (rem === 0) return `${whole}`;
  return `${whole} ${rem}/${denom}`;
}

export const CAMPAIGN_SHIFTS: ShiftConfig[] = [
  {
    id: 1,
    name: 'Morning Dispatch',
    weather: 'clear',
    special: 'standard',
    weatherLabel: 'Clear Morning — Click or drag 1/4 planks onto the flatbeds',
    steps: [
      {
        mode: 'pack',
        numerator: 7,
        denominator: 4,
        extraDockPlanks: 0,
        label: 'Pack 7/4 into full cars + end-car',
      },
    ],
  },
  {
    id: 2,
    name: 'River Bridge Scale',
    weather: 'clear',
    special: 'standard',
    weatherLabel: 'Clear Morning — Unpack railcars onto the dock to match the bridge tag',
    steps: [
      {
        mode: 'unpack',
        numerator: 7,
        denominator: 3,
        extraDockPlanks: 0,
        label: 'Unpack 2 1/3 onto the dock scale',
      },
    ],
  },
  {
    id: 3,
    name: 'Autumn Leaf Gusts',
    weather: 'wind',
    special: 'standard',
    weatherLabel: 'Autumn Wind Gusts — Watch loose planks nudge on the dock!',
    steps: [
      {
        mode: 'pack',
        numerator: 11,
        denominator: 6,
        extraDockPlanks: 2,
        label: 'Pack exactly 11/6 (leave spare planks)',
      },
    ],
  },
  {
    id: 4,
    name: 'Express Mail Run',
    weather: 'clear',
    special: 'express',
    weatherLabel: 'Express Mail Cars — Beat the 45s dispatch clock for bonus points!',
    timeLimitSeconds: 45,
    steps: [
      {
        mode: 'pack',
        numerator: 13,
        denominator: 5,
        extraDockPlanks: 2,
        label: 'Pack 13/5 onto Express flatbeds',
      },
    ],
  },
  {
    id: 5,
    name: 'Frosty Morning Rails',
    weather: 'frost',
    special: 'standard',
    weatherLabel: 'Icy Rails — Frost makes flatbeds slide gently along the track',
    steps: [
      {
        mode: 'unpack',
        numerator: 11,
        denominator: 4,
        extraDockPlanks: 0,
        label: 'Unpack 2 3/4 into loose 1/4 planks',
      },
    ],
  },
  {
    id: 6,
    name: 'Dusk Yard Shift',
    weather: 'dusk',
    special: 'standard',
    weatherLabel: 'Fading Daylight — Click overhead yard lamps (or L) to light the yard',
    steps: [
      {
        mode: 'pack',
        numerator: 14,
        denominator: 6,
        extraDockPlanks: 3,
        label: 'Pack exactly 14/6 before nightfall',
      },
    ],
  },
  {
    id: 7,
    name: 'Antique Locomotive',
    weather: 'dusk',
    special: 'antique',
    weatherLabel: 'Antique Balance — Fill cars completely left-to-right with no gaps!',
    requireBalancedOrder: true,
    steps: [
      {
        mode: 'pack',
        numerator: 11,
        denominator: 4,
        extraDockPlanks: 3,
        label: 'Balance 11/4 from front car back',
      },
    ],
  },
  {
    id: 8,
    name: 'Oversized Heavy Haul',
    weather: 'storm',
    special: 'oversized',
    weatherLabel: 'Oversized Multi-Step Load — Pack full haul, then trim for bridge limit!',
    requireBalancedOrder: true,
    steps: [
      {
        mode: 'pack',
        numerator: 15,
        denominator: 4,
        extraDockPlanks: 2,
        label: 'Step 1: Pack 15/4 onto heavy flatbeds',
      },
      {
        mode: 'unpack',
        numerator: 11,
        denominator: 4,
        extraDockPlanks: 0,
        label: 'Step 2: Unpack 2 3/4 onto the dock scale',
      },
    ],
  },
];

export function generateEndlessShift(shiftNumber: number): ShiftConfig {
  const denoms = [3, 4, 5, 6, 8];
  const denom = denoms[(shiftNumber * 3 + 1) % denoms.length];
  const whole = 1 + ((shiftNumber * 7) % 3); // 1..3 full cars
  const rem = 1 + ((shiftNumber * 5) % (denom - 1));
  const numerator = whole * denom + rem;

  const mode = shiftNumber % 2 === 0 ? 'unpack' : 'pack';
  const weathers: WeatherType[] = ['clear', 'wind', 'frost', 'dusk', 'storm'];
  const weather = weathers[shiftNumber % weathers.length];
  const specials: SpecialCarType[] = ['standard', 'express', 'antique'];
  const special = specials[shiftNumber % specials.length];

  const weatherLabels: Record<WeatherType, string> = {
    clear: 'Clear Yard — Match the manifest exactly',
    wind: 'Autumn Wind Gusts — Loose dock planks drift in the breeze',
    frost: 'Frosty Rails — Icy flatbeds gently slide along the rails',
    dusk: 'Dusk Shift — Toggle overhead yard lamps to keep the yard lit',
    storm: 'Dusk Wind & Frost — Keep lamps lit and balance carefully',
  };

  return {
    id: shiftNumber,
    name: `Endless Shift #${shiftNumber}`,
    weather,
    special,
    weatherLabel: weatherLabels[weather],
    timeLimitSeconds: special === 'express' ? 50 : undefined,
    requireBalancedOrder: special === 'antique',
    steps: [
      {
        mode,
        numerator,
        denominator: denom,
        extraDockPlanks: mode === 'pack' ? 2 + (shiftNumber % 2) : 0,
        label:
          mode === 'pack'
            ? `Pack ${numerator}/${denom} onto railcars`
            : `Unpack ${formatMixed(numerator, denom)} onto dock`,
      },
    ],
  };
}
