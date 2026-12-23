const memoryFallback = new Map<string, string>();

const STORAGE_KEY = 'crate_harvest_market_v1';

export interface SaveData {
  bestScore: number;
  bestDay: number;
  muted: boolean;
}

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  bestDay: 1,
  muted: false,
};

function readLocalFallback(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

function writeLocalFallback(key: string, value: string): void {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe without localStorage access; memoryFallback already updated.
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    let parsed: Partial<SaveData> | null = null;
    if (window.pillowfort?.storage) {
      const stored = await Promise.race([
        window.pillowfort.storage.get<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (stored && typeof stored === 'object') {
        parsed = stored;
      }
    } else {
      const raw = readLocalFallback(STORAGE_KEY);
      if (raw) parsed = JSON.parse(raw) as Partial<SaveData>;
    }
    if (!parsed) return { ...DEFAULT_SAVE };
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestDay: typeof parsed.bestDay === 'number' ? parsed.bestDay : 1,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveGameData(data: SaveData): void {
  if (window.pillowfort?.storage) {
    void window.pillowfort.storage.set(STORAGE_KEY, data).catch(() => {
      writeLocalFallback(STORAGE_KEY, JSON.stringify(data));
    });
  } else {
    writeLocalFallback(STORAGE_KEY, JSON.stringify(data));
  }
}

export function vibrateLight(ms = 12): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore on unsupported devices
  }
}
