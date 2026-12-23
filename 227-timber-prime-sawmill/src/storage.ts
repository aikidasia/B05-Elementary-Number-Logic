import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

const SAVE_KEY = 'timber_prime_sawmill_v1';

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  highestShift: 1,
  totalPrimesStamped: 0,
};

let cachedSave: SaveData = { ...DEFAULT_SAVE };

export async function hydrateSaveData(): Promise<SaveData> {
  try {
    const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    cachedSave = {
      bestScore: typeof loaded?.bestScore === 'number' ? loaded.bestScore : 0,
      highestShift: typeof loaded?.highestShift === 'number' ? Math.max(1, loaded.highestShift) : 1,
      totalPrimesStamped: typeof loaded?.totalPrimesStamped === 'number' ? loaded.totalPrimesStamped : 0,
    };
  } catch {
    cachedSave = { ...DEFAULT_SAVE };
  }
  return cachedSave;
}

export function getSaveData(): SaveData {
  return cachedSave;
}

export function recordProgress(score: number, shiftNumber: number, primesDelta = 0): void {
  let dirty = false;
  if (score > cachedSave.bestScore) {
    cachedSave.bestScore = score;
    dirty = true;
  }
  if (shiftNumber > cachedSave.highestShift) {
    cachedSave.highestShift = shiftNumber;
    dirty = true;
  }
  if (primesDelta > 0) {
    cachedSave.totalPrimesStamped += primesDelta;
    dirty = true;
  }
  if (dirty) {
    void saveState(SAVE_KEY, cachedSave);
  }
}
