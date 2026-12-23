import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';

export interface VaultSaveRecord {
  schemaVersion: number;
  highScore: number;
  highestVaultCleared: number;
}

const DEFAULT_RECORD: VaultSaveRecord = {
  schemaVersion: 1,
  highScore: 0,
  highestVaultCleared: 0,
};

const STORAGE_KEY = 'neon_laser_vault_records_v1';

export async function loadVaultRecords(): Promise<VaultSaveRecord> {
  try {
    const raw = await loadState<Partial<VaultSaveRecord>>(STORAGE_KEY, DEFAULT_RECORD);
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      highestVaultCleared: Number.isFinite(raw?.highestVaultCleared)
        ? Math.max(0, Number(raw.highestVaultCleared))
        : 0,
    };
  } catch {
    return { ...DEFAULT_RECORD };
  }
}

export async function persistVaultRecords(record: VaultSaveRecord): Promise<void> {
  try {
    await saveState(STORAGE_KEY, record);
  } catch {
    // Non-fatal in restricted previews
  }
}

export function bindVaultAutoSave(getRecord: () => VaultSaveRecord): () => void {
  return registerAutoSave(
    () => ({ [STORAGE_KEY]: getRecord() }),
    { intervalMs: 12000 },
  );
}
