import type { SaveData, ToolId } from './types';

const STORAGE_KEY = 'clockwork_woodshop_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  gears: 0,
  completedIds: [],
  unlockedTools: [],
  activeTools: {
    caliper_guide: false,
    auto_align: false,
    golden_finish: false,
  },
  currentPuzzleId: 'mosaic_star',
  muted: false,
};

function normalizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  const validTools: ToolId[] = ['caliper_guide', 'auto_align', 'golden_finish'];
  const unlockedTools = Array.isArray(obj.unlockedTools)
    ? obj.unlockedTools.filter((t): t is ToolId => validTools.includes(t as ToolId))
    : [];
  const rawActive = (obj.activeTools && typeof obj.activeTools === 'object')
    ? obj.activeTools
    : ({} as Partial<Record<ToolId, boolean>>);

  return {
    schemaVersion: 1,
    gears: Number.isFinite(obj.gears) && (obj.gears as number) >= 0 ? Math.floor(obj.gears as number) : 0,
    completedIds: Array.isArray(obj.completedIds)
      ? obj.completedIds.filter((s): s is string => typeof s === 'string')
      : [],
    unlockedTools,
    activeTools: {
      caliper_guide: Boolean(rawActive.caliper_guide) && unlockedTools.includes('caliper_guide'),
      auto_align: Boolean(rawActive.auto_align) && unlockedTools.includes('auto_align'),
      golden_finish: Boolean(rawActive.golden_finish) && unlockedTools.includes('golden_finish'),
    },
    currentPuzzleId: typeof obj.currentPuzzleId === 'string' ? obj.currentPuzzleId : DEFAULT_SAVE.currentPuzzleId,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const race = await Promise.race([
        storage.get<unknown>(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 900)),
      ]);
      return normalizeSave(race);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY) ?? memoryFallback.get(STORAGE_KEY);
    if (!rawStr) return structuredClone(DEFAULT_SAVE);
    return normalizeSave(JSON.parse(rawStr));
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    return mem ? normalizeSave(JSON.parse(mem)) : structuredClone(DEFAULT_SAVE);
  }
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, data).catch(() => {});
    return;
  }
  const serialized = JSON.stringify(data);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe fallback already saved in memoryFallback
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: getSnapshot() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
