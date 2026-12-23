import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { DEFAULT_SAVE, HATS } from '../data/gameData';
import { SaveData } from '../types';

const SAVE_KEY = 'balance_beam_bears_save_v1';
const VALID_HAT_IDS = new Set(HATS.map((h) => h.id));

let cachedSave: SaveData = { ...DEFAULT_SAVE, unlockedHats: [...DEFAULT_SAVE.unlockedHats] };

export function getSaveData(): SaveData {
  return cachedSave;
}

export async function hydrateSaveData(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    cachedSave = { ...DEFAULT_SAVE, unlockedHats: [...DEFAULT_SAVE.unlockedHats] };
    return cachedSave;
  }

  const unlocked = Array.isArray(raw.unlockedHats)
    ? raw.unlockedHats.filter((id): id is string => typeof id === 'string' && VALID_HAT_IDS.has(id))
    : [...DEFAULT_SAVE.unlockedHats];
  if (!unlocked.includes('none')) unlocked.unshift('none');
  if (!unlocked.includes('top_hat')) unlocked.push('top_hat');

  const equipped =
    typeof raw.equippedHat === 'string' && unlocked.includes(raw.equippedHat)
      ? raw.equippedHat
      : DEFAULT_SAVE.equippedHat;

  cachedSave = {
    schemaVersion: 1,
    tickets: Number.isFinite(raw.tickets) && (raw.tickets as number) >= 0 ? Math.floor(raw.tickets as number) : DEFAULT_SAVE.tickets,
    highScore: Number.isFinite(raw.highScore) && (raw.highScore as number) >= 0 ? Math.floor(raw.highScore as number) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) && (raw.bestStreak as number) >= 0 ? Math.floor(raw.bestStreak as number) : 0,
    unlockedHats: unlocked,
    equippedHat: equipped,
    roundsSolved: Number.isFinite(raw.roundsSolved) && (raw.roundsSolved as number) >= 0 ? Math.floor(raw.roundsSolved as number) : 0,
  };
  return cachedSave;
}

export function persistSaveData(partial?: Partial<SaveData>): void {
  if (partial) {
    cachedSave = {
      ...cachedSave,
      ...partial,
      unlockedHats: partial.unlockedHats ? [...partial.unlockedHats] : [...cachedSave.unlockedHats],
    };
  }
  void saveState(SAVE_KEY, cachedSave);
}

export function bindAutoSave(): () => void {
  return registerAutoSave(() => cachedSave, {
    key: SAVE_KEY,
    intervalMs: 12000,
  });
}
