import { SaveData } from './types';

const STORAGE_KEY = 'clocktower_synchronizer_save_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  bestTrains: 0,
  muted: false,
};

function safeReadLocal(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Sandboxed iframe fallback
  }
  return memoryStore.get(key) ?? null;
}

function safeWriteLocal(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Sandboxed iframe fallback
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    const pfStorage = window.pillowfort?.storage;
    let raw: string | null = null;
    if (pfStorage?.getItem) {
      raw = await Promise.race([
        Promise.resolve(pfStorage.getItem(STORAGE_KEY)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = safeReadLocal(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestTrains: typeof parsed.bestTrains === 'number' ? parsed.bestTrains : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveData(data: SaveData): void {
  const payload = JSON.stringify(data);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.setItem) {
      void Promise.resolve(pfStorage.setItem(STORAGE_KEY, payload)).catch(() => {});
      return;
    }
  } catch {
    // Fallback below
  }
  safeWriteLocal(STORAGE_KEY, payload);
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia?.('(pointer: coarse)').matches ?? false;
  } catch {
    return false;
  }
}

export function pulseHaptic(ms = 12): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore unsupported platforms
  }
}
