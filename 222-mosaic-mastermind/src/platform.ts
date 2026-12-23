import { ROOM_LEVELS, TILE_SHOP_ITEMS, TRIM_SHOP_ITEMS } from './data';
import { SaveData, TileStyleId, WallTrimId } from './types';

const SAVE_KEY = 'mosaic_mastermind_save_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  coins: 0,
  currentLevelIndex: 0,
  completedLevels: [],
  unlockedTiles: ['terracotta'],
  unlockedTrims: ['sandstone'],
  equippedTile: 'terracotta',
  equippedTrim: 'sandstone',
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  const validTileIds = new Set<TileStyleId>(TILE_SHOP_ITEMS.map((t) => t.id));
  const validTrimIds = new Set<WallTrimId>(TRIM_SHOP_ITEMS.map((t) => t.id));
  const validLevelIds = new Set<string>(ROOM_LEVELS.map((l) => l.id));

  const unlockedTiles = Array.isArray(obj.unlockedTiles)
    ? obj.unlockedTiles.filter((id): id is TileStyleId => validTileIds.has(id))
    : [];
  if (!unlockedTiles.includes('terracotta')) unlockedTiles.unshift('terracotta');

  const unlockedTrims = Array.isArray(obj.unlockedTrims)
    ? obj.unlockedTrims.filter((id): id is WallTrimId => validTrimIds.has(id))
    : [];
  if (!unlockedTrims.includes('sandstone')) unlockedTrims.unshift('sandstone');

  const equippedTile: TileStyleId =
    obj.equippedTile && unlockedTiles.includes(obj.equippedTile)
      ? obj.equippedTile
      : 'terracotta';

  const equippedTrim: WallTrimId =
    obj.equippedTrim && unlockedTrims.includes(obj.equippedTrim)
      ? obj.equippedTrim
      : 'sandstone';

  const levelIdx =
    typeof obj.currentLevelIndex === 'number' && Number.isFinite(obj.currentLevelIndex)
      ? Math.max(0, Math.min(ROOM_LEVELS.length - 1, Math.floor(obj.currentLevelIndex)))
      : 0;

  return {
    schemaVersion: 1,
    coins:
      typeof obj.coins === 'number' && Number.isFinite(obj.coins) && obj.coins >= 0
        ? Math.floor(obj.coins)
        : 0,
    currentLevelIndex: levelIdx,
    completedLevels: Array.isArray(obj.completedLevels)
      ? obj.completedLevels.filter((id): id is string => validLevelIds.has(id))
      : [],
    unlockedTiles,
    unlockedTrims,
    equippedTile,
    equippedTrim,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
      return sanitizeSave(raw);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  try {
    const rawStr = window.localStorage.getItem(SAVE_KEY);
    if (rawStr) return sanitizeSave(JSON.parse(rawStr));
  } catch {
    if (memoryFallback.has(SAVE_KEY)) {
      return sanitizeSave(memoryFallback.get(SAVE_KEY));
    }
  }
  return structuredClone(DEFAULT_SAVE);
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      // ignore IPC errors
    }
  }
  memoryFallback.set(SAVE_KEY, clean);
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // sandboxed iframe without localStorage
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
