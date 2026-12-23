import { TrainChallenge } from '../types';

export function wrapMinutes(m: number): number {
  return ((Math.round(m) % 720) + 720) % 720;
}

export function formatTime(totalMinutes: number): string {
  const m = wrapMinutes(totalMinutes);
  const hour24 = Math.floor(m / 60);
  const hour12 = hour24 === 0 ? 12 : hour24;
  const mins = m % 60;
  return `${hour12}:${mins.toString().padStart(2, '0')}`;
}

export function formatDuration(deltaMinutes: number): string {
  const abs = Math.abs(Math.round(deltaMinutes));
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  const sign = deltaMinutes >= 0 ? '+' : '-';
  if (hrs > 0 && mins > 0) return `${sign}${hrs} hr ${mins} min`;
  if (hrs > 0) return `${sign}${hrs} hr`;
  return `${sign}${mins} min`;
}

/**
 * Signed shortest distance on a 12-hour dial in [-360, +360].
 * Positive means actual is LATER than target; negative means actual is EARLIER than target.
 */
export function signedDialDiff(actual: number, target: number): number {
  let diff = wrapMinutes(actual) - wrapMinutes(target);
  if (diff > 360) diff -= 720;
  if (diff < -360) diff += 720;
  return diff;
}

export function buildHintMessage(
  actualTimes: number[],
  targetTimes: number[],
  stationNames: string[]
): string {
  const diffs = actualTimes.map((a, i) => signedDialDiff(a, targetTimes[i]));
  const wrongIndices = diffs
    .map((d, i) => ({ d, i }))
    .filter((x) => x.d !== 0);

  if (wrongIndices.length === 0) return 'All clocks synchronized!';

  const formatSingleDiff = (diff: number): string => {
    const abs = Math.abs(diff);
    const hrs = Math.floor(abs / 60);
    const mins = abs % 60;
    const dir = diff < 0 ? 'early' : 'late';
    const action = diff < 0 ? 'Wind forward' : 'Wind back';
    if (hrs > 0 && mins === 0) {
      return `Check the hour hand! ${hrs} hr too ${dir}.`;
    }
    if (hrs === 0) {
      return `${mins} min too ${dir}! ${action}.`;
    }
    return `${hrs} hr ${mins} min too ${dir}! ${action}.`;
  };

  if (actualTimes.length === 1) {
    return formatSingleDiff(diffs[0]);
  }

  if (wrongIndices.length === 1) {
    const { d, i } = wrongIndices[0];
    const other = i === 0 ? stationNames[1] : stationNames[0];
    return `${other} OK! ${stationNames[i]}: ${formatSingleDiff(d)}`;
  }

  return `${stationNames[0]} & ${stationNames[1]} both need adjustment!`;
}

const ROUTES = [
  { train: 'Alpine Express', route: 'Vienna -> Salzburg', a: 'Vienna Stn', b: 'Salzburg Stn' },
  { train: 'Danube Limited', route: 'Prague -> Munich', a: 'Prague Stn', b: 'Munich Stn' },
  { train: 'Emerald Arrow', route: 'Zurich -> Bern', a: 'Zurich Stn', b: 'Bern Stn' },
  { train: 'Golden Orient', route: 'Lyon -> Geneva', a: 'Lyon Stn', b: 'Geneva Stn' },
  { train: 'Rhine Flyer', route: 'Basel -> Milan', a: 'Basel Stn', b: 'Milan Stn' },
  { train: 'Clockwork Local', route: 'Bruges -> Ghent', a: 'Bruges Stn', b: 'Ghent Stn' },
  { train: 'Starlight Coach', route: 'Innsbruck -> Graz', a: 'Innsbruck', b: 'Graz Stn' },
  { train: 'Royal Viaduct', route: 'Dresden -> Linz', a: 'Dresden', b: 'Linz Stn' },
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickDistinctStart(target: number, minOffset = 45): number {
  let candidate = wrapMinutes(target + randInt(minOffset, 300) * (Math.random() < 0.5 ? 1 : -1));
  if (Math.abs(signedDialDiff(candidate, target)) < 25) {
    candidate = wrapMinutes(target + 95);
  }
  return candidate;
}

export function generateChallenge(trainNumber: number): TrainChallenge {
  const route = ROUTES[(trainNumber - 1) % ROUTES.length];

  // Wave 1 (Trains 1-2): Match Schedule to nearest 5 minutes
  if (trainNumber <= 2) {
    const hour = randInt(1, 11);
    const minute = randInt(1, 11) * 5;
    const target = wrapMinutes(hour * 60 + minute);
    const start = wrapMinutes(Math.floor(pickDistinctStart(target) / 5) * 5);
    return {
      id: trainNumber,
      trainName: route.train,
      routeLabel: route.route,
      kind: 'match_5min',
      badgeText: 'MATCH SCHEDULE',
      headline: `Depart at ${formatTime(target)}`,
      subline: 'Wind the station clock to match the departure time.',
      isDual: false,
      clocks: [
        {
          stationName: route.a,
          initialMinutes: start,
          targetMinutes: target,
          promptLabel: `TARGET: ${formatTime(target)}`,
        },
      ],
    };
  }

  // Wave 2 (Trains 3-4): Match Schedule to the exact minute!
  if (trainNumber <= 4) {
    const hour = randInt(1, 12);
    let minute = randInt(1, 59);
    if (minute % 5 === 0) minute = (minute + 2) % 60;
    const target = wrapMinutes(hour * 60 + minute);
    const start = pickDistinctStart(target);
    return {
      id: trainNumber,
      trainName: route.train,
      routeLabel: route.route,
      kind: 'match_exact',
      badgeText: 'EXACT MINUTE',
      headline: `Depart at ${formatTime(target)}`,
      subline: 'Match the exact minute tick on the enamel dial!',
      isDual: false,
      clocks: [
        {
          stationName: route.a,
          initialMinutes: start,
          targetMinutes: target,
          promptLabel: `TARGET: ${formatTime(target)}`,
        },
      ],
    };
  }

  // Wave 3 (Trains 5-6): Forward Elapsed Time (e.g., 2:40 + 1 hr 35 min = 4:15)
  if (trainNumber <= 6) {
    const start =
      trainNumber === 5
        ? wrapMinutes(2 * 60 + 40) // Iconic example from curriculum: 2:40 + 1 hr 35 min
        : wrapMinutes(randInt(1, 10) * 60 + randInt(0, 11) * 5);
    const delta =
      trainNumber === 5
        ? 95 // +1 hr 35 min -> 4:15
        : randInt(1, 2) * 60 + randInt(2, 11) * 5;
    const target = wrapMinutes(start + delta);
    return {
      id: trainNumber,
      trainName: route.train,
      routeLabel: route.route,
      kind: 'elapsed_forward',
      badgeText: 'ELAPSED TIME (+)',
      headline: `${formatTime(start)}  ${formatDuration(delta)}`,
      subline: `Clock starts at ${formatTime(start)}. Wind forward for arrival!`,
      isDual: false,
      clocks: [
        {
          stationName: route.b,
          initialMinutes: start,
          targetMinutes: target,
          promptLabel: `START ${formatTime(start)} (${formatDuration(delta)})`,
        },
      ],
    };
  }

  // Wave 4 (Trains 7-8): Backward Elapsed Time (Rewind!)
  if (trainNumber <= 8) {
    const arrival = wrapMinutes(randInt(2, 11) * 60 + randInt(1, 11) * 5);
    const delta = -(randInt(0, 1) * 60 + randInt(3, 10) * 5); // e.g., -45m or -1h 25m
    const target = wrapMinutes(arrival + delta);
    return {
      id: trainNumber,
      trainName: route.train,
      routeLabel: route.route,
      kind: 'elapsed_backward',
      badgeText: 'REWIND TIME (-)',
      headline: `${formatTime(arrival)}  ${formatDuration(delta)}`,
      subline: `Arrives ${formatTime(arrival)}. Wind BACK to departure time!`,
      isDual: false,
      clocks: [
        {
          stationName: route.a,
          initialMinutes: arrival,
          targetMinutes: target,
          promptLabel: `ARRIVES ${formatTime(arrival)} (${formatDuration(delta)})`,
        },
      ],
    };
  }

  // Wave 5+ (Trains 9+): Dual-Station Synchronization!
  const departTime = wrapMinutes(randInt(1, 10) * 60 + randInt(0, 11) * 5);
  const travelMinutes = randInt(0, 2) * 60 + randInt(3, 11) * 5;
  const arrivalTime = wrapMinutes(departTime + travelMinutes);
  const startA = pickDistinctStart(departTime, 35);
  const startB = departTime; // Station B begins at departure time so player winds forward by travelMinutes

  return {
    id: trainNumber,
    trainName: route.train,
    routeLabel: route.route,
    kind: 'dual_sync',
    badgeText: 'DUAL STATION SYNC',
    headline: `Depart ${formatTime(departTime)} | Travel ${formatDuration(travelMinutes)}`,
    subline: `Sync ${route.a} to depart & ${route.b} to arrival!`,
    isDual: true,
    clocks: [
      {
        stationName: route.a,
        initialMinutes: startA,
        targetMinutes: departTime,
        promptLabel: `DEPART: ${formatTime(departTime)}`,
      },
      {
        stationName: route.b,
        initialMinutes: startB,
        targetMinutes: arrivalTime,
        promptLabel: `ARRIVAL (${formatDuration(travelMinutes)})`,
      },
    ],
  };
}

export function computeTimekeeperRank(trainsCompleted: number, score: number): string {
  if (trainsCompleted >= 10 && score >= 1400) return 'Grand Horologist';
  if (trainsCompleted >= 8) return 'Master Stationkeeper';
  if (trainsCompleted >= 5) return 'Senior Timekeeper';
  if (trainsCompleted >= 2) return 'Junior Conductor';
  return 'Apprentice Wind-Up';
}
