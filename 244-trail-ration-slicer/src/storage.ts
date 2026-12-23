import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveRecord } from './types';

const STORAGE_KEY = 'trail_ration_slicer_records';

const DEFAULT_RECORD: SaveRecord = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  ordersCompleted: 0,
};

export async function loadRecords(): Promise<SaveRecord> {
  const raw = await loadState<Partial<SaveRecord>>(STORAGE_KEY, DEFAULT_RECORD);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_RECORD };
  }
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
    ordersCompleted: Number.isFinite(raw.ordersCompleted) ? Math.max(0, Number(raw.ordersCompleted)) : 0,
  };
}

export async function persistRecords(record: SaveRecord): Promise<void> {
  await saveState(STORAGE_KEY, record);
}

export function attachAutoSave(getRecord: () => SaveRecord): () => void {
  return registerAutoSave(() => ({ [STORAGE_KEY]: getRecord() }), {
    intervalMs: 12000,
  });
}
