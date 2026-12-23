import type { SaveProgress } from './types';

const STORAGE_KEY = 'array_architect_progress_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_PROGRESS: SaveProgress = {
  schemaVersion: 1,
  completed: {},
  totalScore: 0,
  muted: false,
};

let cachedProgress: SaveProgress = structuredClone(DEFAULT_PROGRESS);

function sanitizeProgress(raw: unknown): SaveProgress {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_PROGRESS);
  }
  const obj = raw as Record<string, unknown>;
  const completed: SaveProgress['completed'] = {};
  if (obj.completed && typeof obj.completed === 'object') {
    for (const [k, v] of Object.entries(obj.completed as Record<string, unknown>)) {
      const id = Number(k);
      if (!Number.isFinite(id) || !v || typeof v !== 'object') continue;
      const entry = v as Record<string, unknown>;
      completed[id] = {
        stars: Number.isFinite(entry.stars) ? Math.max(1, Math.min(3, Number(entry.stars))) : 1,
        bestScore: Number.isFinite(entry.bestScore) ? Math.max(0, Number(entry.bestScore)) : 0,
        bestTimeSec: Number.isFinite(entry.bestTimeSec) ? Math.max(0, Number(entry.bestTimeSec)) : 0,
      };
    }
  }
  return {
    schemaVersion: 1,
    completed,
    totalScore: Number.isFinite(obj.totalScore) ? Math.max(0, Number(obj.totalScore)) : 0,
    muted: Boolean(obj.muted),
  };
}

export function getProgress(): SaveProgress {
  return cachedProgress;
}

export async function hydrateProgress(): Promise<SaveProgress> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
      cachedProgress = sanitizeProgress(raw);
      return cachedProgress;
    }
    try {
      const text = window.localStorage?.getItem(STORAGE_KEY);
      if (text) {
        cachedProgress = sanitizeProgress(JSON.parse(text));
        return cachedProgress;
      }
    } catch {
      const mem = memoryFallback.get(STORAGE_KEY);
      if (mem) {
        cachedProgress = sanitizeProgress(mem);
      }
    }
  } catch {
    // Keep default progress on error
  }
  return cachedProgress;
}

export function saveProgress(next: SaveProgress): void {
  cachedProgress = sanitizeProgress(next);
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, cachedProgress).catch(() => {});
    return;
  }
  memoryFallback.set(STORAGE_KEY, structuredClone(cachedProgress));
  try {
    window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(cachedProgress));
  } catch {
    // Sandboxed iframe without pillowfort storage
  }
}

export function recordLevelCompletion(
  levelId: number,
  stars: number,
  score: number,
  timeSec: number
): SaveProgress {
  const prev = cachedProgress.completed[levelId];
  const nextCompleted = {
    ...cachedProgress.completed,
    [levelId]: {
      stars: Math.max(prev?.stars ?? 0, stars),
      bestScore: Math.max(prev?.bestScore ?? 0, score),
      bestTimeSec: prev ? Math.min(prev.bestTimeSec, timeSec) : timeSec,
    },
  };
  let totalScore = 0;
  for (const item of Object.values(nextCompleted)) {
    totalScore += item.bestScore;
  }
  const updated: SaveProgress = {
    ...cachedProgress,
    completed: nextCompleted,
    totalScore,
  };
  saveProgress(updated);
  return updated;
}

export function registerAutoSave(): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) {
    return () => {};
  }
  return storage.onAutoSave(() => ({ [STORAGE_KEY]: cachedProgress }), {
    intervalMs: 12000,
  });
}
