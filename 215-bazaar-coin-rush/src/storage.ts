import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { DEFAULT_SAVE } from './data';
import type { SaveData } from './types';

const SAVE_KEY = 'bazaar_coin_rush_save_v1';

let cachedSave: SaveData = structuredClone(DEFAULT_SAVE);

export async function hydrateSave(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      cachedSave = structuredClone(DEFAULT_SAVE);
      return cachedSave;
    }
    const up = raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : {};
    cachedSave = {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      totalServed: Number.isFinite(raw.totalServed) ? Math.max(0, Number(raw.totalServed)) : 0,
      tipBankCents: Number.isFinite(raw.tipBankCents) ? Math.max(0, Number(raw.tipBankCents)) : 0,
      upgrades: {
        banners: Number.isFinite((up as Record<string, unknown>).banners)
          ? Math.min(3, Math.max(0, Number((up as Record<string, unknown>).banners)))
          : 0,
        tray_polish: Number.isFinite((up as Record<string, unknown>).tray_polish)
          ? Math.min(3, Math.max(0, Number((up as Record<string, unknown>).tray_polish)))
          : 0,
        coin_slots: Number.isFinite((up as Record<string, unknown>).coin_slots)
          ? Math.min(3, Math.max(0, Number((up as Record<string, unknown>).coin_slots)))
          : 0,
      },
    };
  } catch {
    cachedSave = structuredClone(DEFAULT_SAVE);
  }
  return cachedSave;
}

export function getSave(): SaveData {
  return cachedSave;
}

export async function persistSave(next: SaveData): Promise<void> {
  cachedSave = {
    ...next,
    upgrades: { ...next.upgrades },
  };
  try {
    await saveState(SAVE_KEY, cachedSave);
  } catch {
    // Fallback ignored in offline/headless previews
  }
}
