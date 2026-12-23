import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { PaintJobId, SaveData } from '../types';
import { PAINT_JOBS, PIER_TIERS } from '../data/harborData';

const SAVE_KEY = 'fair_share_harbor_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  coins: 20,
  roundsCompleted: 0,
  streak: 0,
  pierTier: 1,
  unlockedPaints: ['classic'],
  equippedPaint: 'classic',
  seabirdsFed: 0,
  luckyBoostActive: false,
};

const VALID_PAINTS = new Set<string>(PAINT_JOBS.map((p) => p.id));

export async function loadHarborSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, unlockedPaints: [...DEFAULT_SAVE.unlockedPaints] };
  }

  const unlocked: PaintJobId[] = Array.isArray(raw.unlockedPaints)
    ? raw.unlockedPaints.filter((p): p is PaintJobId => typeof p === 'string' && VALID_PAINTS.has(p))
    : ['classic'];
  if (!unlocked.includes('classic')) unlocked.unshift('classic');

  const equipped: PaintJobId =
    typeof raw.equippedPaint === 'string' && unlocked.includes(raw.equippedPaint as PaintJobId)
      ? (raw.equippedPaint as PaintJobId)
      : 'classic';

  const maxTier = PIER_TIERS[PIER_TIERS.length - 1].tier;
  const pierTier = Number.isFinite(raw.pierTier)
    ? Math.max(1, Math.min(maxTier, Math.floor(raw.pierTier!)))
    : 1;

  return {
    schemaVersion: 1,
    coins: Number.isFinite(raw.coins) && raw.coins! >= 0 ? Math.floor(raw.coins!) : DEFAULT_SAVE.coins,
    roundsCompleted:
      Number.isFinite(raw.roundsCompleted) && raw.roundsCompleted! >= 0
        ? Math.floor(raw.roundsCompleted!)
        : 0,
    streak: Number.isFinite(raw.streak) && raw.streak! >= 0 ? Math.floor(raw.streak!) : 0,
    pierTier,
    unlockedPaints: unlocked,
    equippedPaint: equipped,
    seabirdsFed:
      Number.isFinite(raw.seabirdsFed) && raw.seabirdsFed! >= 0 ? Math.floor(raw.seabirdsFed!) : 0,
    luckyBoostActive: Boolean(raw.luckyBoostActive),
  };
}

export async function saveHarborProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function attachHarborAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
