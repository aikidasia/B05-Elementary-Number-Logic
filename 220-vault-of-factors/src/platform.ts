import { LifetimeSave } from './types';

const STORAGE_KEY = 'vault_of_factors_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: LifetimeSave = {
  schemaVersion: 1,
  bestScore: 0,
  bestStreak: 0,
  totalUnlocked: 0,
  relicCounts: {},
  muted: false,
};

function safeLocalGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}

function safeLocalSet(key: string, value: unknown): void {
  const encoded = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, encoded);
  } catch {
    memoryFallback.set(key, encoded);
  }
}

export function sanitizeSave(raw: unknown): LifetimeSave {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, relicCounts: {} };
  }
  const obj = raw as Record<string, unknown>;
  const counts: Record<string, number> = {};
  if (obj.relicCounts && typeof obj.relicCounts === 'object') {
    for (const [k, v] of Object.entries(obj.relicCounts as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        counts[k] = Math.floor(v);
      }
    }
  }
  return {
    schemaVersion: 1,
    bestScore: typeof obj.bestScore === 'number' && Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(obj.bestScore)) : 0,
    bestStreak: typeof obj.bestStreak === 'number' && Number.isFinite(obj.bestStreak) ? Math.max(0, Math.floor(obj.bestStreak)) : 0,
    totalUnlocked: typeof obj.totalUnlocked === 'number' && Number.isFinite(obj.totalUnlocked) ? Math.max(0, Math.floor(obj.totalUnlocked)) : 0,
    relicCounts: counts,
    muted: Boolean(obj.muted),
  };
}

export async function loadLifetimeSave(): Promise<LifetimeSave> {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      const result = await Promise.race([
        pf.get<unknown>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    } catch {
      return { ...DEFAULT_SAVE, relicCounts: {} };
    }
  }
  return sanitizeSave(safeLocalGet(STORAGE_KEY));
}

export function saveLifetimeSave(data: LifetimeSave): void {
  const clean = sanitizeSave(data);
  const pf = window.pillowfort?.storage;
  if (pf) {
    pf.set(STORAGE_KEY, clean).catch(() => {});
  } else {
    safeLocalSet(STORAGE_KEY, clean);
  }
}

export function registerAutoSave(getState: () => LifetimeSave): () => void {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    return pf.onAutoSave(() => ({ [STORAGE_KEY]: sanitizeSave(getState()) }), {
      intervalMs: 12000,
    });
  }
  return () => {};
}
