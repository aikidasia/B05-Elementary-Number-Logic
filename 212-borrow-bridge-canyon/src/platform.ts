import { SaveData } from './types';

const SAVE_KEY = 'borrow_bridge_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  totalOrdersDispatched: 0,
  bestStreak: 0,
  muted: false,
};

const memoryFallback = new Map<string, unknown>();

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    totalOrdersDispatched: Number.isFinite(obj.totalOrdersDispatched)
      ? Math.max(0, Number(obj.totalOrdersDispatched))
      : 0,
    bestStreak: Number.isFinite(obj.bestStreak) ? Math.max(0, Number(obj.bestStreak)) : 0,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const result = await Promise.race([
        storage.get<SaveData>(SAVE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) {
      return sanitizeSave(JSON.parse(raw));
    }
  } catch {
    const mem = memoryFallback.get(SAVE_KEY);
    if (mem) return sanitizeSave(mem);
  }
  return { ...DEFAULT_SAVE };
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      // Fall through to in-memory fallback
    }
  }

  memoryFallback.set(SAVE_KEY, clean);
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    try {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: sanitizeSave(getSnapshot()) }),
        { intervalMs: 12000 }
      );
    } catch {
      return () => {};
    }
  }
  return () => {};
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)').matches ?? false;
  } catch {
    return false;
  }
}
