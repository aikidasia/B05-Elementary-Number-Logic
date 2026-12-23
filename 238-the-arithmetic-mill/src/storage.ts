import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData, UpgradeId } from './types';
import { STAGES } from './levels';

const SAVE_KEY = 'arithmetic_mill_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentStageIndex: 0,
  unlockedStageIndex: 0,
  goldenGrain: 0,
  completedStages: [],
  upgrades: [],
  muted: false,
};

const VALID_UPGRADES = new Set<UpgradeId>(['polished_cogs', 'auto_feeder', 'hint_glass']);

export async function loadMillSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedStages: [], upgrades: [] };
  }
  const maxStage = STAGES.length - 1;
  const currentStageIndex = Number.isFinite(raw.currentStageIndex)
    ? Math.max(0, Math.min(maxStage, Math.floor(raw.currentStageIndex as number)))
    : 0;
  const unlockedStageIndex = Number.isFinite(raw.unlockedStageIndex)
    ? Math.max(currentStageIndex, Math.min(maxStage, Math.floor(raw.unlockedStageIndex as number)))
    : currentStageIndex;
  const goldenGrain = Number.isFinite(raw.goldenGrain)
    ? Math.max(0, Math.floor(raw.goldenGrain as number))
    : 0;
  const completedStages = Array.isArray(raw.completedStages)
    ? raw.completedStages.filter((n): n is number => Number.isFinite(n) && n >= 0 && n <= maxStage)
    : [];
  const upgrades = Array.isArray(raw.upgrades)
    ? raw.upgrades.filter((u): u is UpgradeId => typeof u === 'string' && VALID_UPGRADES.has(u as UpgradeId))
    : [];

  return {
    schemaVersion: 1,
    currentStageIndex,
    unlockedStageIndex,
    goldenGrain,
    completedStages: Array.from(new Set(completedStages)),
    upgrades: Array.from(new Set(upgrades)),
    muted: Boolean(raw.muted),
  };
}

export async function saveMillSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function startAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
