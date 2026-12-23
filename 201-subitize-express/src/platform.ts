import { SaveData } from './types';

const SAVE_KEY = 'subitize_express_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestLevel: 1,
  bestStreak: 0,
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw != null) return JSON.parse(raw);
  } catch {
    // Sandboxed iframe — use in-memory Map
  }
  const mem = memoryFallback.get(key);
  if (mem != null) {
    try {
      return JSON.parse(mem);
    } catch {
      return null;
    }
  }
  return null;
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  memoryFallback.set(key, serialized);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    // Sandboxed iframe — in-memory fallback already updated
  }
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
    bestLevel: Number.isFinite(obj.bestLevel) ? Math.max(1, Number(obj.bestLevel)) : 1,
    bestStreak: Number.isFinite(obj.bestStreak) ? Math.max(0, Number(obj.bestStreak)) : 0,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
      return hydrateSave(raw);
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  return hydrateSave(readLocalFallback(SAVE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const clean = hydrateSave(data);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set(SAVE_KEY, clean).catch(() => {});
  } else {
    writeLocalFallback(SAVE_KEY, clean);
  }
}

export function registerAutoSave(collector: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: hydrateSave(collector()) }),
      { intervalMs: 10000 }
    );
  }
  return () => {};
}

export function hidePlatformGamepad(): void {
  try {
    window.pillowfort?.gamepad?.hide?.();
  } catch {
    // Ignore if unavailable
  }
}

export function triggerHaptic(ms = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore on unsupported devices
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  } catch {
    return false;
  }
}
