import { SaveData } from './types';

const SAVE_KEY = 'summit_jump_math_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedPeak: 0,
  bestStars: {},
  bestMoves: {},
  muted: false,
  totalSummits: 0,
};

const memFallback = new Map<string, unknown>();

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  const bestStars: Record<number, number> = {};
  if (obj.bestStars && typeof obj.bestStars === 'object') {
    for (const [k, v] of Object.entries(obj.bestStars)) {
      const id = Number(k);
      const val = Number(v);
      if (Number.isFinite(id) && Number.isFinite(val)) {
        bestStars[id] = Math.max(0, Math.min(3, Math.round(val)));
      }
    }
  }
  const bestMoves: Record<number, number> = {};
  if (obj.bestMoves && typeof obj.bestMoves === 'object') {
    for (const [k, v] of Object.entries(obj.bestMoves)) {
      const id = Number(k);
      const val = Number(v);
      if (Number.isFinite(id) && Number.isFinite(val) && val > 0) {
        bestMoves[id] = Math.round(val);
      }
    }
  }
  return {
    schemaVersion: 1,
    unlockedPeak: Number.isFinite(obj.unlockedPeak) ? Math.max(0, Math.min(5, Math.floor(obj.unlockedPeak!))) : 0,
    bestStars,
    bestMoves,
    muted: Boolean(obj.muted),
    totalSummits: Number.isFinite(obj.totalSummits) ? Math.max(0, Math.floor(obj.totalSummits!)) : 0,
  };
}

export async function loadSave(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(raw);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const rawStr = window.localStorage?.getItem(SAVE_KEY);
    if (rawStr) return sanitizeSave(JSON.parse(rawStr));
  } catch {
    const mem = memFallback.get(SAVE_KEY);
    if (mem) return sanitizeSave(mem);
  }
  return structuredClone(DEFAULT_SAVE);
}

export function persistSave(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(SAVE_KEY, clean).catch(() => {});
    return;
  }
  memFallback.set(SAVE_KEY, clean);
  try {
    window.localStorage?.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Sandboxed iframe fallback already saved in memory
  }
}

export function registerAutoSave(getState: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [SAVE_KEY]: sanitizeSave(getState()),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
