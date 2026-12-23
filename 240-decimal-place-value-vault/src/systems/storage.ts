import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { VaultSaveData } from '../types';

const SAVE_KEY = 'decimal_vault_save_v1';

export const DEFAULT_SAVE: VaultSaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStage: 1,
  tokens: 0,
  upgrades: {
    precisionLoupe: false,
    thermalStabilizer: false,
    chronometerMainspring: false,
  },
  totalCalibrations: 0,
};

export async function hydrateVaultSave(): Promise<VaultSaveData> {
  const raw = await loadState<Partial<VaultSaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const upg = raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : {};
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore!)) : 0,
    bestStage: Number.isFinite(raw.bestStage) ? Math.max(1, Math.floor(raw.bestStage!)) : 1,
    tokens: Number.isFinite(raw.tokens) ? Math.max(0, Math.floor(raw.tokens!)) : 0,
    upgrades: {
      precisionLoupe: Boolean((upg as Record<string, unknown>).precisionLoupe),
      thermalStabilizer: Boolean((upg as Record<string, unknown>).thermalStabilizer),
      chronometerMainspring: Boolean((upg as Record<string, unknown>).chronometerMainspring),
    },
    totalCalibrations: Number.isFinite(raw.totalCalibrations)
      ? Math.max(0, Math.floor(raw.totalCalibrations!))
      : 0,
  };
}

export async function persistVaultSave(data: VaultSaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindVaultAutoSave(getSnapshot: () => VaultSaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
