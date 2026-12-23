const memoryStore = new Map<string, string>();
const PREFIX = 'solar_grid_slicer_v1_';

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe without localStorage access; memoryStore fallback holds state.
  }
}

export async function loadSavedValue(key: string): Promise<string | null> {
  const fullKey = PREFIX + key;
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.getItem) {
    try {
      const result = await Promise.race([
        Promise.resolve(pfStorage.getItem(fullKey)),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result !== null && result !== undefined) {
        memoryStore.set(fullKey, String(result));
        return String(result);
      }
    } catch {
      // Fallback below
    }
  }
  return safeLocalGet(fullKey);
}

export function saveValue(key: string, value: string): void {
  const fullKey = PREFIX + key;
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.setItem) {
    try {
      Promise.resolve(pfStorage.setItem(fullKey, value)).catch(() => {});
    } catch {
      // Fallback below
    }
  }
  safeLocalSet(fullKey, value);
}
