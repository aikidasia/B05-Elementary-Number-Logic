import type { DispatcherFeedback, Mission, RoundingPlace } from './types';

export function formatNum(n: number): string {
  return n.toLocaleString('en-US');
}

export function roundWholeNumber(value: number, place: RoundingPlace): number {
  return Math.floor((value + place / 2) / place) * place;
}

export function makeMission(index: number, rawValue: number, place: RoundingPlace): Mission {
  const lower = Math.floor(rawValue / place) * place;
  const upper = lower + place;
  const midpoint = lower + place / 2;
  const correct = roundWholeNumber(rawValue, place);
  return {
    index,
    place,
    rawValue,
    lower,
    midpoint,
    upper,
    correct,
    isExactMidpoint: rawValue === midpoint,
    label: `ROUND TO NEAREST ${formatNum(place)}`,
  };
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generates a 10-mission pedagogical tour:
 * - Missions 1-3: Nearest 10 (down, up, exact midpoint)
 * - Missions 4-6: Nearest 100 (down, up, exact midpoint)
 * - Missions 7-8: Nearest 1,000 (clear, exact midpoint)
 * - Missions 9-10: Mixed mastery (boundary carry & close-to-midpoint)
 */
export function buildMissionTour(): Mission[] {
  const specs: Array<{ raw: number; place: RoundingPlace }> = [
    // M1: Nearest 10 (rolls left)
    { raw: pick([23, 42, 63, 74, 82]), place: 10 },
    // M2: Nearest 10 (rolls right)
    { raw: pick([37, 48, 59, 67, 88]), place: 10 },
    // M3: Nearest 10 (EXACT MIDPOINT -> snaps UP!)
    { raw: pick([25, 35, 55, 65, 85]), place: 10 },
    // M4: Nearest 100 (rolls left)
    { raw: pick([220, 330, 440, 625, 738]), place: 100 },
    // M5: Nearest 100 (rolls right)
    { raw: pick([270, 380, 465, 582, 790]), place: 100 },
    // M6: Nearest 100 (EXACT MIDPOINT -> snaps UP!)
    { raw: pick([250, 350, 450, 650, 850]), place: 100 },
    // M7: Nearest 1,000 (clear up or down)
    { raw: pick([2300, 3250, 4780, 5820, 6340]), place: 1000 },
    // M8: Nearest 1,000 (EXACT MIDPOINT -> snaps UP!)
    { raw: pick([1500, 2500, 3500, 4500, 6500]), place: 1000 },
    // M9: Mixed mastery (boundary roll-up or tricky 100s)
    { raw: pick([960, 1240, 1870, 2950]), place: 100 },
    // M10: Grand Finale (close to midpoint or 1,000s midpoint)
    { raw: pick([3490, 5500, 7480, 8500]), place: 1000 },
  ];

  return specs.map((s, idx) => makeMission(idx + 1, s.raw, s.place));
}

export function buildDispatcherFeedback(
  mission: Mission,
  chosenBenchmark: number,
): DispatcherFeedback {
  const outcome: 'sputter' | 'overshoot' =
    chosenBenchmark < mission.correct ? 'sputter' : 'overshoot';

  const badge = outcome === 'sputter' ? 'SPUTTERED SHORT' : 'OVERSHOT ORBIT';
  const rawStr = formatNum(mission.rawValue);
  const midStr = formatNum(mission.midpoint);
  const lowerStr = formatNum(mission.lower);
  const upperStr = formatNum(mission.upper);
  const placeStr = formatNum(mission.place);

  let quote: string;
  if (mission.isExactMidpoint) {
    quote = `Hold it, Officer! ${rawStr} sits right on the midpoint crest! Exact midpoints ALWAYS snap UP and roll right into ${upperStr} L!`;
  } else if (outcome === 'sputter') {
    quote = `Not enough fuel! ${rawStr} is past the midpoint ${midStr}, so it crests the hill and rolls RIGHT to ${upperStr} L — not ${lowerStr} L!`;
  } else {
    quote = `Whoa, too much thrust! ${rawStr} is below the midpoint ${midStr}, so it rolls LEFT down the hill to ${lowerStr} L — not ${upperStr} L!`;
  }

  const ruleText = mission.isExactMidpoint
    ? `${rawStr} = midpoint ${midStr} → rounds UP to ${upperStr} (nearest ${placeStr})`
    : mission.rawValue > mission.midpoint
      ? `${rawStr} > midpoint ${midStr} → rounds UP to ${upperStr} (nearest ${placeStr})`
      : `${rawStr} < midpoint ${midStr} → rounds DOWN to ${lowerStr} (nearest ${placeStr})`;

  return {
    outcome,
    badge,
    quote,
    formula: ruleText,
  };
}
