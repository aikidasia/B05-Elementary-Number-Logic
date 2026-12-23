import { FairnessEvaluation, RectSliceGeo, RoundSliceGeo } from './types';

const TWO_PI = Math.PI * 2;

export function normalizeAngle(rad: number): number {
  let a = rad % TWO_PI;
  if (a < 0) a += TWO_PI;
  return a;
}

/**
 * Snap radial angle to 15-degree increments (PI / 12) when close,
 * or 5-degree increments otherwise so players can cleanly hit 45/60/90/120/180
 * while still being able to make genuinely unequal cuts if they misjudge spacing.
 */
export function snapRadialAngle(rad: number): number {
  const norm = normalizeAngle(rad);
  const step15 = Math.PI / 12; // 15 deg
  const nearest15 = Math.round(norm / step15) * step15;
  if (Math.abs(norm - nearest15) < (Math.PI / 36)) {
    return normalizeAngle(nearest15);
  }
  const step5 = Math.PI / 36; // 5 deg
  return normalizeAngle(Math.round(norm / step5) * step5);
}

/**
 * Snap rectangular cut coordinate (0..1) gently to common fraction ticks
 * (1/2, 1/3, 2/3, 1/4, 3/4, 1/6, 5/6, 1/8, 3/8, 5/8, 7/8) within 0.024
 * so touch/mouse feels crisp without auto-solving unequal placements.
 */
const RECT_SNAP_TICKS = [
  1 / 8, 1 / 6, 1 / 4, 1 / 3, 3 / 8, 1 / 2, 5 / 8, 2 / 3, 3 / 4, 5 / 6, 7 / 8,
];

export function snapRectCoord(t: number): number {
  const clamped = Math.max(0.06, Math.min(0.94, t));
  let best = clamped;
  let bestDist = 0.026;
  for (const tick of RECT_SNAP_TICKS) {
    const d = Math.abs(clamped - tick);
    if (d < bestDist) {
      bestDist = d;
      best = tick;
    }
  }
  return best;
}

export function buildRoundSlices(spokeAngles: number[]): RoundSliceGeo[] {
  if (spokeAngles.length < 2) return [];
  const sorted = [...spokeAngles].map(normalizeAngle).sort((a, b) => a - b);
  const slices: RoundSliceGeo[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const startAngle = sorted[i];
    const nextAngle = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + TWO_PI;
    const span = nextAngle - startAngle;
    slices.push({
      index: i,
      startAngle,
      endAngle: nextAngle,
      span,
      areaRatio: span / TWO_PI,
      midAngle: startAngle + span * 0.5,
    });
  }
  return slices;
}

export function buildRectSlices(vCuts: number[], hCuts: number[]): RectSliceGeo[] {
  const xs = [0, ...vCuts.filter((v) => v > 0.02 && v < 0.98).sort((a, b) => a - b), 1];
  const ys = [0, ...hCuts.filter((h) => h > 0.02 && h < 0.98).sort((a, b) => a - b), 1];
  if (xs.length - 1 === 1 && ys.length - 1 === 1) return [];

  const slices: RectSliceGeo[] = [];
  let idx = 0;
  for (let r = 0; r < ys.length - 1; r++) {
    for (let c = 0; c < xs.length - 1; c++) {
      const x0 = xs[c];
      const x1 = xs[c + 1];
      const y0 = ys[r];
      const y1 = ys[r + 1];
      slices.push({
        index: idx++,
        x0,
        y0,
        x1,
        y1,
        areaRatio: (x1 - x0) * (y1 - y0),
      });
    }
  }
  return slices;
}

export function evaluateFairness(
  areas: number[],
  targetDenominator: number
): FairnessEvaluation {
  const sliceCount = areas.length;
  if (sliceCount < 2) {
    return {
      sliceCount,
      areas,
      minArea: 1,
      maxArea: 1,
      isEqualArea: false,
      isPristine: false,
      matchesDenominator: false,
      unequalIndices: [],
      message: 'Place cuts to partition the pizza!',
    };
  }

  const idealArea = 1 / sliceCount;
  let minArea = Infinity;
  let maxArea = -Infinity;
  let maxRelDev = 0;
  const unequalIndices: number[] = [];

  for (let i = 0; i < areas.length; i++) {
    const a = areas[i];
    if (a < minArea) minArea = a;
    if (a > maxArea) maxArea = a;
    const relDev = Math.abs(a - idealArea) / idealArea;
    if (relDev > maxRelDev) maxRelDev = relDev;
    if (relDev > 0.085) {
      unequalIndices.push(i);
    }
  }

  // Equal-area tolerance: max relative deviation <= 8.5% (and ratio <= 1.18)
  const isEqualArea = maxRelDev <= 0.085 && maxArea / Math.max(minArea, 0.0001) <= 1.18;
  const isPristine = isEqualArea && maxRelDev <= 0.03;
  const matchesDenominator = sliceCount === targetDenominator;

  let message = '';
  if (!isEqualArea) {
    message = `Unequal areas! Slices must all be the same size.`;
  } else if (!matchesDenominator) {
    message = `Equal 1/${sliceCount} slices — order needs 1/${targetDenominator}!`;
  } else if (isPristine) {
    message = `Pristine 1/${targetDenominator} slices! Move to serving plate.`;
  } else {
    message = `Fair 1/${targetDenominator} slices! Move to serving plate.`;
  }

  return {
    sliceCount,
    areas,
    minArea,
    maxArea,
    isEqualArea,
    isPristine,
    matchesDenominator,
    unequalIndices,
    message,
  };
}

export function getIdealRoundSpokes(denominator: number): number[] {
  const spokes: number[] = [];
  const start = -Math.PI / 2;
  for (let i = 0; i < denominator; i++) {
    spokes.push(normalizeAngle(start + (i * TWO_PI) / denominator));
  }
  return spokes;
}

export function getIdealRectCuts(denominator: number): { vCuts: number[]; hCuts: number[] } {
  if (denominator === 2) return { vCuts: [0.5], hCuts: [] };
  if (denominator === 3) return { vCuts: [1 / 3, 2 / 3], hCuts: [] };
  if (denominator === 4) return { vCuts: [0.5], hCuts: [0.5] };
  if (denominator === 6) return { vCuts: [1 / 3, 2 / 3], hCuts: [0.5] };
  if (denominator === 8) return { vCuts: [0.25, 0.5, 0.75], hCuts: [0.5] };
  const vCuts: number[] = [];
  for (let i = 1; i < denominator; i++) vCuts.push(i / denominator);
  return { vCuts, hCuts: [] };
}
