import { SaveData } from './types';

const SAVE_KEY = 'canyon_bridge_weaver_save_v1';
const memoryStore = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestUnlocked: 1,
  starsPerLevel: {},
  bestScore: 0,
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const starsRaw = obj.starsPerLevel && typeof obj.starsPerLevel === 'object'
    ? (obj.starsPerLevel as Record<string, unknown>)
    : {};
  const starsPerLevel: Record<number, number> = {};
  for (const [k, v] of Object.entries(starsRaw)) {
    const idx = Number(k);
    if (Number.isInteger(idx) && Number.isFinite(v)) {
      starsPerLevel[idx] = Math.max(0, Math.min(3, Number(v)));
    }
  }
  return {
    schemaVersion: 1,
    highestUnlocked: Number.isFinite(obj.highestUnlocked)
      ? Math.max(1, Math.min(6, Math.floor(Number(obj.highestUnlocked))))
      : 1,
    starsPerLevel,
    bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(Number(obj.bestScore))) : 0,
    muted: Boolean(obj.muted),
  };
}

export async function loadSave(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const result = await Promise.race([
        storage.get<unknown>(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) return sanitizeSave(JSON.parse(raw));
  } catch {
    // Fallback to in-memory map in sandboxed iframes
    const mem = memoryStore.get(SAVE_KEY);
    if (mem) return sanitizeSave(mem);
  }
  return structuredClone(DEFAULT_SAVE);
}

export function writeSave(data: SaveData): void {
  const clean = sanitizeSave(data);
  memoryStore.set(SAVE_KEY, clean);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set(SAVE_KEY, clean).catch(() => {});
    return;
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore sandboxed storage restriction
  }
}

export function registerAutoSave(getter: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getter()) }), {
      intervalMs: 12000,
    });
  }
  return () => {};
}
