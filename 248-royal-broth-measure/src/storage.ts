import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { PersistentRecords } from './types';

const STORAGE_KEY = 'royal_broth_records_v1';

const DEFAULT_RECORDS: PersistentRecords = {
  highScore: 0,
  bestStreak: 0,
  ordersCompleted: 0,
};

export async function loadRecords(): Promise<PersistentRecords> {
  try {
    const raw = await loadState<Partial<PersistentRecords>>(STORAGE_KEY, DEFAULT_RECORDS);
    return {
      highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw?.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
      ordersCompleted: Number.isFinite(raw?.ordersCompleted)
        ? Math.max(0, Number(raw.ordersCompleted))
        : 0,
    };
  } catch {
    return { ...DEFAULT_RECORDS };
  }
}

export async function saveRecords(records: PersistentRecords): Promise<void> {
  try {
    await saveState(STORAGE_KEY, records);
  } catch {
    // Ignore host storage errors in offline preview
  }
}
