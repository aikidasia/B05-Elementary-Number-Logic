import { SaveData } from './types';

const STORAGE_KEY = 'ten_frame_bakery_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  bestOrders: 0,
  muted: false,
};

const memoryFallback = new Map<string, string>();

function localGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}

function localSet(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  let raw: unknown = null;
  try {
    if (storage) {
      raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = localGet(STORAGE_KEY);
    }
  } catch {
    raw = null;
  }

  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }

  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
    bestOrders: Number.isFinite(obj.bestOrders) ? Math.max(0, Number(obj.bestOrders)) : 0,
    muted: Boolean(obj.muted),
  };
}

export function persistSaveData(data: SaveData): void {
  const clean: SaveData = {
    schemaVersion: 1,
    bestScore: Number.isFinite(data.bestScore) ? Math.max(0, Math.floor(data.bestScore)) : 0,
    bestOrders: Number.isFinite(data.bestOrders) ? Math.max(0, Math.floor(data.bestOrders)) : 0,
    muted: Boolean(data.muted),
  };
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(STORAGE_KEY, clean).catch(() => {
      // Ignore transient storage errors
    });
  } else {
    localSet(STORAGE_KEY, clean);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: getSnapshot(),
      }),
      { intervalMs: 10000 }
    );
  }
  return () => {};
}
