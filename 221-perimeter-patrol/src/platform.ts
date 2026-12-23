const STORAGE_KEY = 'perimeter_patrol_save_v1';

export interface SaveData {
  solvedLevels: number[];
  highestUnlocked: number;
  muted: boolean;
}

const memoryStore = new Map<string, SaveData>();

const DEFAULT_SAVE: SaveData = {
  solvedLevels: [],
  highestUnlocked: 5,
  muted: false,
};

function normalizeSave(raw: Partial<SaveData> | null | undefined): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, solvedLevels: [] };
  }
  return {
    solvedLevels: Array.isArray(raw.solvedLevels) ? raw.solvedLevels : [],
    highestUnlocked: typeof raw.highestUnlocked === 'number' ? raw.highestUnlocked : 5,
    muted: Boolean(raw.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  if (window.pillowfort?.storage) {
    try {
      const val = await Promise.race([
        window.pillowfort.storage.get<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 350)),
      ]);
      return normalizeSave(val);
    } catch {
      return normalizeSave(memoryStore.get(STORAGE_KEY));
    }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeSave(memoryStore.get(STORAGE_KEY));
    return normalizeSave(JSON.parse(raw) as Partial<SaveData>);
  } catch {
    return normalizeSave(memoryStore.get(STORAGE_KEY));
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const copy = normalizeSave(data);
  memoryStore.set(STORAGE_KEY, copy);
  if (window.pillowfort?.storage) {
    try {
      await window.pillowfort.storage.set(STORAGE_KEY, copy);
      return;
    } catch {
      return;
    }
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
  } catch {
    // Sandboxed iframe fallback already saved in memoryStore
  }
}
