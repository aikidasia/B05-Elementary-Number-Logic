import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { FoundryStats } from '../types';

const STATS_KEY = 'crystal_foundry_stats_v1';

const DEFAULT_STATS: FoundryStats = {
  highScore: 0,
  bestStreak: 0,
  ordersForged: 0,
};

export async function loadFoundryStats(): Promise<FoundryStats> {
  const raw = await loadState<Partial<FoundryStats>>(STATS_KEY, DEFAULT_STATS);
  return {
    highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    bestStreak: Number.isFinite(raw?.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
    ordersForged: Number.isFinite(raw?.ordersForged) ? Math.max(0, Number(raw.ordersForged)) : 0,
  };
}

export async function saveFoundryStats(stats: FoundryStats): Promise<void> {
  await saveState(STATS_KEY, {
    highScore: Math.max(0, Math.floor(stats.highScore)),
    bestStreak: Math.max(0, Math.floor(stats.bestStreak)),
    ordersForged: Math.max(0, Math.floor(stats.ordersForged)),
  });
}
