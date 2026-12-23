import type { SaveData } from './types';

const STORAGE_KEY = 'soapbox_derby_dash_v1';
const memoryFallback = new Map<string, SaveData>();

export const DEFAULT_SAVE: SaveData = {
  highestLevelUnlocked: 0,
  bestScores: {},
  muted: false,
};

function normalizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, bestScores: {} };
  }
  const parsed = raw as Partial<SaveData>;
  return {
    highestLevelUnlocked: typeof parsed.highestLevelUnlocked === 'number' ? parsed.highestLevelUnlocked : 0,
    bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? { ...parsed.bestScores } : {},
    muted: Boolean(parsed.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  if (window.pillowfort?.storage) {
    try {
      const result = await Promise.race([
        window.pillowfort.storage.get<SaveData | null>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return normalizeSave(result ?? memoryFallback.get(STORAGE_KEY));
    } catch {
      return normalizeSave(memoryFallback.get(STORAGE_KEY));
    }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeSave(memoryFallback.get(STORAGE_KEY));
    return normalizeSave(JSON.parse(raw));
  } catch {
    return normalizeSave(memoryFallback.get(STORAGE_KEY));
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const snapshot: SaveData = {
    highestLevelUnlocked: data.highestLevelUnlocked,
    bestScores: { ...data.bestScores },
    muted: data.muted,
  };
  memoryFallback.set(STORAGE_KEY, snapshot);

  if (window.pillowfort?.storage) {
    try {
      await window.pillowfort.storage.set(STORAGE_KEY, snapshot);
      return;
    } catch {
      // keep in memory fallback
    }
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // sandboxed iframe without localStorage
  }
}

export function vibratePulse(ms = 14): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported environments
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}
