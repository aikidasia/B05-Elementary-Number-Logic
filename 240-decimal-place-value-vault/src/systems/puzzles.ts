import type {
  AscendingPuzzle,
  CalibrationMode,
  CalibrationPuzzle,
  GameModeChoice,
  RoundingPuzzle,
  RoundingTarget,
  SpringComponent,
  ZoomLevel,
} from '../types';

const SPRITE_CYCLE: Array<'brass_gear' | 'steel_gear' | 'balance_spring'> = [
  'brass_gear',
  'steel_gear',
  'balance_spring',
];

/** Format an integer thousandths value into a crisp decimal string. */
export function formatThousandths(thousandths: number, minDecimals = 1): string {
  const safe = Math.round(thousandths);
  const whole = Math.floor(safe / 1000);
  const rem = Math.abs(safe % 1000);
  const frac3 = String(rem).padStart(3, '0');
  if (minDecimals >= 3) {
    return `${whole}.${frac3}`;
  }
  // Trim trailing zeros down to minDecimals
  let trimmed = frac3.replace(/0+$/, '');
  while (trimmed.length < minDecimals) {
    trimmed += '0';
  }
  return `${whole}.${trimmed}`;
}

/** Format a number line tick label cleanly for a given zoom level. */
export function formatTickLabel(value: number, zoomLevel: ZoomLevel): string {
  const thousandths = Math.round(value * 1000);
  if (zoomLevel === 0) {
    return `${Math.round(thousandths / 1000)}`;
  }
  return formatThousandths(thousandths, zoomLevel);
}

/** Round an integer thousandths value to the nearest tenth (multiple of 100) or hundredth (multiple of 10). */
export function roundThousandthsToTarget(thousandths: number, target: RoundingTarget): number {
  const unit = target === 'tenth' ? 100 : 10;
  const remainder = thousandths % unit;
  const lower = thousandths - remainder;
  // Standard Grade 5 half-up rounding (>= 5 in the deciding place rounds up)
  if (remainder * 2 >= unit) {
    return lower + unit;
  }
  return lower;
}

/** Return lower and upper benchmark bounds in thousandths for a value and target place. */
export function getRoundingBounds(
  thousandths: number,
  target: RoundingTarget,
): { lower: number; upper: number } {
  const unit = target === 'tenth' ? 100 : 10;
  const lower = Math.floor(thousandths / unit) * unit;
  return { lower, upper: lower + unit };
}

/** Explain why a rounding answer is correct (Grade 5 place-value feedback). */
export function getRoundingExplanation(thousandths: number, target: RoundingTarget): string {
  const rounded = roundThousandthsToTarget(thousandths, target);
  const { lower } = getRoundingBounds(thousandths, target);
  const decidingDigit =
    target === 'tenth'
      ? Math.floor((thousandths % 100) / 10) // hundredths digit
      : thousandths % 10; // thousandths digit
  const placeName = target === 'tenth' ? 'hundredths' : 'thousandths';
  const dir = rounded > lower ? 'UP' : 'DOWN';
  const cmp = decidingDigit >= 5 ? '≥ 5' : '< 5';
  const formattedTarget = formatThousandths(rounded, target === 'tenth' ? 1 : 2);
  return `Check the ${placeName} digit (${decidingDigit}): ${decidingDigit} ${cmp}, so round ${dir} to ${formattedTarget}.`;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function chooseModeForStage(stage: number, choice: GameModeChoice): CalibrationMode {
  if (choice === 'ascending') return 'ascending';
  if (choice === 'rounding') return 'rounding';
  // Career mode alternates cleanly, starting with Ascending Order on Stage 1
  return stage % 2 === 1 ? 'ascending' : 'rounding';
}

export function generatePuzzle(stage: number, choice: GameModeChoice): CalibrationPuzzle {
  const mode = chooseModeForStage(stage, choice);
  return mode === 'ascending' ? generateAscendingPuzzle(stage) : generateRoundingPuzzle(stage);
}

function generateAscendingPuzzle(stage: number): AscendingPuzzle {
  const whole = randInt(1, 8);
  const count = stage === 1 ? 3 : stage <= 3 ? 4 : 5;
  const values = new Set<number>();

  let recommendedZoom: ZoomLevel = 1;

  if (stage === 1) {
    // Tenths & hundredths within the same whole (e.g., 2.4, 2.04, 2.45)
    const t = randInt(1, 7);
    values.add(whole * 1000 + t * 100); // e.g. 2.4
    values.add(whole * 1000 + t * 10); // e.g. 2.04
    values.add(whole * 1000 + t * 100 + randInt(2, 8) * 10); // e.g. 2.45
    recommendedZoom = 1;
  } else if (stage <= 3) {
    // Hundredths & thousandths within a single tenth (e.g., 4.305, 4.32, 4.312, 4.319)
    const tenth = randInt(1, 8);
    const base = whole * 1000 + tenth * 100;
    const h = randInt(1, 6);
    values.add(base + h * 10 + randInt(1, 9)); // e.g. 4.312
    values.add(base + (h + 1) * 10); // e.g. 4.32 (classic misconception vs 4.319)
    values.add(base + randInt(1, 9)); // e.g. 4.305
    while (values.size < count) {
      values.add(base + randInt(1, 95));
    }
    recommendedZoom = 2;
  } else {
    // Tight thousandths cluster within a narrow hundredths band!
    const tenth = randInt(1, 8);
    const hundredth = randInt(1, 7);
    const base = whole * 1000 + tenth * 100 + hundredth * 10;
    // Include one clean hundredth + several thousandths near it
    values.add(base + 10); // e.g., 5.43
    values.add(base + randInt(1, 4));
    values.add(base + randInt(5, 9));
    while (values.size < count) {
      values.add(base + randInt(11, 28));
    }
    recommendedZoom = 3;
  }

  const shuffledVals = shuffle(Array.from(values)).slice(0, count);

  const springs: SpringComponent[] = shuffledVals.map((val, idx) => {
    // Determine natural display precision (avoid hiding non-zero digits)
    const hasThousandths = val % 10 !== 0;
    const hasHundredths = val % 100 !== 0;
    const displayDecimals = hasThousandths ? 3 : hasHundredths ? 2 : 1;
    return {
      id: `spring_${stage}_${idx}`,
      baseThousandths: val,
      currentThousandths: val,
      displayDecimals,
      spriteKey: SPRITE_CYCLE[idx % SPRITE_CYCLE.length],
      slotIndex: null,
      drifting: false,
      driftDirection: Math.random() < 0.5 ? 1 : -1,
      driftProgress: 0,
      locked: false,
    };
  });

  return {
    mode: 'ascending',
    stage,
    promptTitle: `STAGE ${stage} • ASCENDING ORDER CALIBRATION`,
    promptHint: 'Slot all springs from SMALLEST (left) to LARGEST (right). Zoom the scale to compare thousandths!',
    focusWhole: whole,
    recommendedZoom,
    springs,
  };
}

function generateRoundingPuzzle(stage: number): RoundingPuzzle {
  const whole = randInt(1, 8);
  // Early stages focus on nearest tenth or hundredth; later stages emphasize tricky thousandths -> hundredth
  const targetPlace: RoundingTarget =
    stage <= 2 ? 'tenth' : stage % 2 === 0 ? 'hundredth' : 'tenth';

  let valThousandths: number;
  let displayDecimals: number;

  if (targetPlace === 'tenth') {
    const tenth = randInt(0, 9);
    const hundredth = randInt(1, 9); // avoid .x0 so rounding is meaningful
    const thousandth = stage >= 3 ? randInt(1, 9) : 0;
    valThousandths = whole * 1000 + tenth * 100 + hundredth * 10 + thousandth;
    displayDecimals = thousandth > 0 ? 3 : 2;
  } else {
    const tenth = randInt(0, 9);
    const hundredth = randInt(0, 9);
    const thousandth = randInt(1, 9); // avoid .xx0 so rounding is meaningful
    valThousandths = whole * 1000 + tenth * 100 + hundredth * 10 + thousandth;
    displayDecimals = 3;
  }

  const expected = roundThousandthsToTarget(valThousandths, targetPlace);
  const { lower, upper } = getRoundingBounds(valThousandths, targetPlace);
  const recommendedZoom: ZoomLevel = targetPlace === 'tenth' ? 1 : 2;

  const placeUpper = targetPlace === 'tenth' ? 'TENTH (0.1)' : 'HUNDREDTH (0.01)';

  return {
    mode: 'rounding',
    stage,
    promptTitle: `STAGE ${stage} • ROUND TO NEAREST ${placeUpper}`,
    promptHint: `Zoom in and click the exact ${targetPlace} benchmark notch on the scale.`,
    targetPlace,
    baseThousandths: valThousandths,
    currentThousandths: valThousandths,
    displayDecimals,
    expectedBenchmarkThousandths: expected,
    lowerBenchmarkThousandths: lower,
    upperBenchmarkThousandths: upper,
    focusWhole: Math.floor(valThousandths / 1000),
    recommendedZoom,
    drifting: false,
    driftDirection: Math.random() < 0.5 ? 1 : -1,
    driftProgress: 0,
  };
}
