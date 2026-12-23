import type { AnchorPlacement, LevelPuzzle, PuzzleClue } from '../types';
import { RACERS } from './racers';

export function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

interface ClueSpec {
  targetOrdinal: number;
  clueHtml: string;
  cluePlain: string;
}

/**
 * Generates a clear, unambiguous Kindergarten / Grade 1 positional clue
 * referencing a given anchor ordinal (or direct place) that resolves to `target`.
 */
function buildRelativeClue(target: number, totalSlots: number, anchorSet: Set<number>, seed: number): ClueSpec {
  const candidates: ClueSpec[] = [];

  // 1. Direct ordinal for 1st or last place (great for early confidence)
  if (target === 1) {
    candidates.push({
      targetOrdinal: 1,
      clueHtml: `Crossed in <strong>1st place</strong>!`,
      cluePlain: `Crossed in 1st place!`,
    });
  }
  if (target === totalSlots) {
    candidates.push({
      targetOrdinal: target,
      clueHtml: `Finished in <strong>${formatOrdinal(target)}</strong> (last place)!`,
      cluePlain: `Finished in ${formatOrdinal(target)} (last place)!`,
    });
  }

  // 2. Directly before an anchor (target = anchor - 1)
  if (anchorSet.has(target + 1)) {
    const ref = formatOrdinal(target + 1);
    candidates.push({
      targetOrdinal: target,
      clueHtml: `<strong>Directly before</strong> the <strong>${ref}</strong> car.`,
      cluePlain: `Directly before the ${ref} car.`,
    });
  }

  // 3. Directly after / behind an anchor (target = anchor + 1)
  if (anchorSet.has(target - 1)) {
    const ref = formatOrdinal(target - 1);
    candidates.push({
      targetOrdinal: target,
      clueHtml: `<strong>Directly behind</strong> the <strong>${ref}</strong> car.`,
      cluePlain: `Directly behind the ${ref} car.`,
    });
  }

  // 4. Right between two anchors (target - 1 and target + 1)
  if (anchorSet.has(target - 1) && anchorSet.has(target + 1)) {
    const before = formatOrdinal(target - 1);
    const after = formatOrdinal(target + 1);
    candidates.push({
      targetOrdinal: target,
      clueHtml: `Right <strong>between ${before} and ${after}</strong>.`,
      cluePlain: `Right between ${before} and ${after}.`,
    });
  }

  // 5. K spots behind an anchor (2nd or 3rd behind)
  for (const offset of [2, 3]) {
    if (anchorSet.has(target - offset)) {
      const ref = formatOrdinal(target - offset);
      const ordOff = formatOrdinal(offset);
      candidates.push({
        targetOrdinal: target,
        clueHtml: `<strong>${ordOff} behind</strong> the <strong>${ref}</strong> car.`,
        cluePlain: `${ordOff} behind the ${ref} car.`,
      });
    }
  }

  // 6. K spots before an anchor (2 spots before)
  if (anchorSet.has(target + 2)) {
    const ref = formatOrdinal(target + 2);
    candidates.push({
      targetOrdinal: target,
      clueHtml: `<strong>2 spots before</strong> the <strong>${ref}</strong> car.`,
      cluePlain: `2 spots before the ${ref} car.`,
    });
  }

  if (candidates.length === 0) {
    return {
      targetOrdinal: target,
      clueHtml: `Finished in <strong>${formatOrdinal(target)}</strong> place.`,
      cluePlain: `Finished in ${formatOrdinal(target)} place.`,
    };
  }

  return candidates[Math.abs(seed) % candidates.length];
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed | 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) | 0;
    const j = Math.abs(s) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Curated progressive levels (1–4) scaling from 1st–5th up to 1st–20th,
 * plus endless randomized 1st–20th Championship Remix heats for levelIndex >= 4.
 */
export function buildLevelPuzzle(levelIndex: number): LevelPuzzle {
  if (levelIndex === 0) {
    // Heat 1: 1st–5th (3 active cars, 2 anchors at 2nd and 4th)
    return {
      levelIndex: 0,
      heatNumber: 1,
      title: 'Warm-Up Heat',
      rangeLabel: '1st–5th',
      totalSlots: 5,
      anchors: [
        { racerId: 4, ordinal: 2 },
        { racerId: 5, ordinal: 4 },
      ],
      clues: [
        {
          racerId: 1,
          targetOrdinal: 1,
          clueHtml: `Finished in <strong>1st place</strong> (Winner!).`,
          cluePlain: `Finished in 1st place (Winner!).`,
        },
        {
          racerId: 2,
          targetOrdinal: 3,
          clueHtml: `Right <strong>between 2nd and 4th</strong>.`,
          cluePlain: `Right between 2nd and 4th.`,
        },
        {
          racerId: 3,
          targetOrdinal: 5,
          clueHtml: `<strong>Directly behind</strong> the <strong>4th</strong> car.`,
          cluePlain: `Directly behind the 4th car.`,
        },
      ],
    };
  }

  if (levelIndex === 1) {
    // Heat 2: 1st–10th (4 active cars: 1st, 4th, 8th, 9th; 6 anchors: 2,3,5,6,7,10)
    return {
      levelIndex: 1,
      heatNumber: 2,
      title: 'Grandstand Sprint',
      rangeLabel: '1st–10th',
      totalSlots: 10,
      anchors: [
        { racerId: 5, ordinal: 2 },
        { racerId: 6, ordinal: 3 },
        { racerId: 7, ordinal: 5 },
        { racerId: 8, ordinal: 6 },
        { racerId: 9, ordinal: 7 },
        { racerId: 10, ordinal: 10 },
      ],
      clues: [
        {
          racerId: 1,
          targetOrdinal: 1,
          clueHtml: `<strong>Directly before</strong> the <strong>2nd</strong> car.`,
          cluePlain: `Directly before the 2nd car.`,
        },
        {
          racerId: 2,
          targetOrdinal: 4,
          clueHtml: `<strong>2nd behind</strong> the <strong>2nd</strong> car.`,
          cluePlain: `2nd behind the 2nd car.`,
        },
        {
          racerId: 3,
          targetOrdinal: 8,
          clueHtml: `<strong>3rd behind</strong> the <strong>5th</strong> car.`,
          cluePlain: `3rd behind the 5th car.`,
        },
        {
          racerId: 4,
          targetOrdinal: 9,
          clueHtml: `<strong>Directly before</strong> the <strong>10th</strong> car.`,
          cluePlain: `Directly before the 10th car.`,
        },
      ],
    };
  }

  if (levelIndex === 2) {
    // Heat 3: 1st–15th (5 active cars: 2nd, 6th, 11th, 13th, 15th; 10 anchors)
    const activeOrdinals = new Set([2, 6, 11, 13, 15]);
    const anchors: AnchorPlacement[] = [];
    let anchorRacer = 6;
    for (let ord = 1; ord <= 15; ord++) {
      if (!activeOrdinals.has(ord)) {
        anchors.push({ racerId: anchorRacer++, ordinal: ord });
      }
    }
    return {
      levelIndex: 2,
      heatNumber: 3,
      title: 'Soapbox Classic',
      rangeLabel: '1st–15th',
      totalSlots: 15,
      anchors,
      clues: [
        {
          racerId: 1,
          targetOrdinal: 2,
          clueHtml: `<strong>Directly behind</strong> the <strong>1st</strong> car.`,
          cluePlain: `Directly behind the 1st car.`,
        },
        {
          racerId: 2,
          targetOrdinal: 6,
          clueHtml: `<strong>2nd behind</strong> the <strong>4th</strong> car.`,
          cluePlain: `2nd behind the 4th car.`,
        },
        {
          racerId: 3,
          targetOrdinal: 11,
          clueHtml: `<strong>Directly before</strong> the <strong>12th</strong> car.`,
          cluePlain: `Directly before the 12th car.`,
        },
        {
          racerId: 4,
          targetOrdinal: 13,
          clueHtml: `<strong>3rd behind</strong> the <strong>10th</strong> car.`,
          cluePlain: `3rd behind the 10th car.`,
        },
        {
          racerId: 5,
          targetOrdinal: 15,
          clueHtml: `<strong>Directly behind</strong> the <strong>14th</strong> car.`,
          cluePlain: `Directly behind the 14th car.`,
        },
      ],
    };
  }

  if (levelIndex === 3) {
    // Heat 4: Grand Derby Finale 1st–20th (6 active cars, 14 anchors -> all 20 racers!)
    const activeOrdinals = new Set([1, 8, 11, 15, 18, 20]);
    const anchors: AnchorPlacement[] = [];
    let anchorRacer = 7;
    for (let ord = 1; ord <= 20; ord++) {
      if (!activeOrdinals.has(ord)) {
        anchors.push({ racerId: anchorRacer++, ordinal: ord });
      }
    }
    return {
      levelIndex: 3,
      heatNumber: 4,
      title: 'Grand Derby Finale',
      rangeLabel: '1st–20th',
      totalSlots: 20,
      anchors,
      clues: [
        {
          racerId: 1,
          targetOrdinal: 1,
          clueHtml: `Crossed in <strong>1st place</strong> (Champion!).`,
          cluePlain: `Crossed in 1st place (Champion!).`,
        },
        {
          racerId: 2,
          targetOrdinal: 8,
          clueHtml: `<strong>3rd behind</strong> the <strong>5th</strong> car.`,
          cluePlain: `3rd behind the 5th car.`,
        },
        {
          racerId: 3,
          targetOrdinal: 11,
          clueHtml: `<strong>Directly before</strong> the <strong>12th</strong> car.`,
          cluePlain: `Directly before the 12th car.`,
        },
        {
          racerId: 4,
          targetOrdinal: 15,
          clueHtml: `<strong>2nd behind</strong> the <strong>13th</strong> car.`,
          cluePlain: `2nd behind the 13th car.`,
        },
        {
          racerId: 5,
          targetOrdinal: 18,
          clueHtml: `Right <strong>between 17th and 19th</strong>.`,
          cluePlain: `Right between 17th and 19th.`,
        },
        {
          racerId: 6,
          targetOrdinal: 20,
          clueHtml: `<strong>Directly behind</strong> the <strong>19th</strong> car.`,
          cluePlain: `Directly behind the 19th car.`,
        },
      ],
    };
  }

  // Heat 5+: Procedural 20-racer Championship Remix!
  const seed = (levelIndex + 1) * 7919 + Date.now() % 10000;
  const totalSlots = 20;
  const activeCount = 6;
  const allOrdinals = Array.from({ length: totalSlots }, (_, i) => i + 1);
  const shuffledOrdinals = seededShuffle(allOrdinals, seed);
  const chosenTargets = shuffledOrdinals.slice(0, activeCount).sort((a, b) => a - b);
  const targetSet = new Set(chosenTargets);
  const anchorSet = new Set(allOrdinals.filter((o) => !targetSet.has(o)));

  const shuffledRacers = seededShuffle(RACERS.map((r) => r.id), seed + 37);
  const activeRacerIds = shuffledRacers.slice(0, activeCount);
  const anchorRacerIds = shuffledRacers.slice(activeCount, totalSlots);

  const anchors: AnchorPlacement[] = [];
  let ai = 0;
  for (let ord = 1; ord <= totalSlots; ord++) {
    if (anchorSet.has(ord)) {
      anchors.push({ racerId: anchorRacerIds[ai++], ordinal: ord });
    }
  }

  const clues: PuzzleClue[] = chosenTargets.map((targetOrd, idx) => {
    const spec = buildRelativeClue(targetOrd, totalSlots, anchorSet, seed + idx * 13);
    return {
      racerId: activeRacerIds[idx],
      targetOrdinal: spec.targetOrdinal,
      clueHtml: spec.clueHtml,
      cluePlain: spec.cluePlain,
    };
  });

  return {
    levelIndex,
    heatNumber: levelIndex + 1,
    title: `Derby Remix #${levelIndex - 3}`,
    rangeLabel: '1st–20th',
    totalSlots,
    anchors,
    clues,
  };
}
