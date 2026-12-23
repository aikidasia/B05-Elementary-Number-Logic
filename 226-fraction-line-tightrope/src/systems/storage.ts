import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from '../types';
import { BALANCE_POLES } from '../data/levels';

const SAVE_KEY = 'fraction_tightrope_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  highestLevel: 0,
  unlockedPoles: ['golden'],
  equippedPoleId: 'golden',
};

const VALID_POLE_IDS = new Set(BALANCE_POLES.map((p) => p.id));

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, unlockedPoles: [...DEFAULT_SAVE.unlockedPoles] };
  }
  const unlocked = Array.isArray(raw.unlockedPoles)
    ? Array.from(new Set(['golden', ...raw.unlockedPoles.filter((id) => VALID_POLE_IDS.has(id))]))
    : ['golden'];

  const equipped =
    typeof raw.equippedPoleId === 'string' && unlocked.includes(raw.equippedPoleId)
      ? raw.equippedPoleId
      : 'golden';

  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
    highestLevel: Number.isFinite(raw.highestLevel) ? Math.max(0, Number(raw.highestLevel)) : 0,
    unlockedPoles: unlocked,
    equippedPoleId: equipped,
  };
}

export async function saveProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
}
