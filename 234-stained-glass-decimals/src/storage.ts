import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SavedProgress } from './types';

const SAVE_KEY = 'stained_glass_decimals_save_v1';

export const DEFAULT_PROGRESS: SavedProgress = {
  schemaVersion: 1,
  commissionIndex: 0,
  completedCount: 0,
  score: 0,
  streak: 0,
  unlockedRareIds: [],
  guideEnabled: true,
};

export async function loadProgress(): Promise<SavedProgress> {
  const raw = await loadState<Partial<SavedProgress> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS, unlockedRareIds: [] };
  }
  return {
    schemaVersion: 1,
    commissionIndex:
      Number.isFinite(raw.commissionIndex) && (raw.commissionIndex as number) >= 0
        ? Math.floor(raw.commissionIndex as number)
        : 0,
    completedCount:
      Number.isFinite(raw.completedCount) && (raw.completedCount as number) >= 0
        ? Math.floor(raw.completedCount as number)
        : 0,
    score:
      Number.isFinite(raw.score) && (raw.score as number) >= 0
        ? Math.floor(raw.score as number)
        : 0,
    streak:
      Number.isFinite(raw.streak) && (raw.streak as number) >= 0
        ? Math.floor(raw.streak as number)
        : 0,
    unlockedRareIds: Array.isArray(raw.unlockedRareIds)
      ? raw.unlockedRareIds.filter((id): id is string => typeof id === 'string')
      : [],
    guideEnabled: typeof raw.guideEnabled === 'boolean' ? raw.guideEnabled : true,
  };
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  await saveState(SAVE_KEY, progress);
}

export function bindAutoSave(getSnapshot: () => SavedProgress): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
  });
}
