import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

export const SAVE_KEY = 'save_slot_1';
export const HIGH_SCORE_KEY = 'high_score';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  shiftIndex: 0,
  credits: 0,
  score: 0,
  perfectWelds: 0,
  upgrades: {
    calibration: 0,
    clamps: 0,
    workbench: 0,
  },
};

export async function loadProgress(): Promise<{ save: SaveData | null; highScore: number }> {
  const [rawSave, rawBest] = await Promise.all([
    loadState<Partial<SaveData> | null>(SAVE_KEY, null),
    loadState<number>(HIGH_SCORE_KEY, 0),
  ]);

  const highScore = Number.isFinite(rawBest) ? Math.max(0, Math.floor(rawBest)) : 0;

  if (!rawSave || typeof rawSave !== 'object') {
    return { save: null, highScore };
  }

  const rawUpg = rawSave.upgrades && typeof rawSave.upgrades === 'object' ? rawSave.upgrades : ({} as Partial<SaveData['upgrades']>);
  const save: SaveData = {
    schemaVersion: 1,
    shiftIndex: Number.isFinite(rawSave.shiftIndex) ? Math.max(0, Math.min(4, Math.floor(rawSave.shiftIndex!))) : 0,
    credits: Number.isFinite(rawSave.credits) ? Math.max(0, Math.floor(rawSave.credits!)) : 0,
    score: Number.isFinite(rawSave.score) ? Math.max(0, Math.floor(rawSave.score!)) : 0,
    perfectWelds: Number.isFinite(rawSave.perfectWelds) ? Math.max(0, Math.floor(rawSave.perfectWelds!)) : 0,
    upgrades: {
      calibration: Number.isFinite(rawUpg.calibration) ? Math.max(0, Math.min(3, Math.floor(rawUpg.calibration!))) : 0,
      clamps: Number.isFinite(rawUpg.clamps) ? Math.max(0, Math.min(3, Math.floor(rawUpg.clamps!))) : 0,
      workbench: Number.isFinite(rawUpg.workbench) ? Math.max(0, Math.min(3, Math.floor(rawUpg.workbench!))) : 0,
    },
  };

  return { save, highScore };
}

export async function persistProgress(save: SaveData, highScore: number): Promise<void> {
  await Promise.all([
    saveState(SAVE_KEY, save),
    saveState(HIGH_SCORE_KEY, Math.max(highScore, save.score)),
  ]);
}

export async function clearRunSave(): Promise<void> {
  await deleteState(SAVE_KEY);
}

export function bindAutoSave(getSnapshot: () => { save: SaveData; highScore: number }): () => void {
  return registerAutoSave(
    () => {
      const snap = getSnapshot();
      return {
        [SAVE_KEY]: snap.save,
        [HIGH_SCORE_KEY]: Math.max(snap.highScore, snap.save.score),
      };
    },
    { intervalMs: 12000 },
  );
}
