import { LevelConfig } from './types';

export const BASE_LEVELS: LevelConfig[] = [
  {
    level: 1,
    name: 'Morning Local',
    minNum: 1,
    maxNum: 4,
    targetCrates: 8,
    beltSpeed: 0.088,
    spawnInterval: 4.1,
    maxOnBelt: 2,
    patterns: ['dots', 'tenframe'],
    rainbowChance: 0.16,
  },
  {
    level: 2,
    name: 'Sunny Branch',
    minNum: 1,
    maxNum: 5,
    targetCrates: 10,
    beltSpeed: 0.102,
    spawnInterval: 3.7,
    maxOnBelt: 3,
    patterns: ['dots', 'tenframe', 'fingers'],
    rainbowChance: 0.16,
  },
  {
    level: 3,
    name: 'Meadow Express',
    minNum: 1,
    maxNum: 6,
    targetCrates: 12,
    beltSpeed: 0.112,
    spawnInterval: 3.4,
    maxOnBelt: 3,
    patterns: ['dots', 'tenframe', 'fingers'],
    rainbowChance: 0.18,
  },
  {
    level: 4,
    name: 'Timber Flyer',
    minNum: 1,
    maxNum: 8,
    targetCrates: 14,
    beltSpeed: 0.122,
    spawnInterval: 3.15,
    maxOnBelt: 3,
    patterns: ['dots', 'tenframe', 'fingers'],
    rainbowChance: 0.18,
  },
  {
    level: 5,
    name: 'Subitize Express',
    minNum: 1,
    maxNum: 10,
    targetCrates: 16,
    beltSpeed: 0.132,
    spawnInterval: 2.95,
    maxOnBelt: 4,
    patterns: ['dots', 'tenframe', 'fingers'],
    rainbowChance: 0.2,
  },
];

export function getLevelConfig(level: number): LevelConfig {
  const idx = Math.max(1, Math.floor(level));
  if (idx <= BASE_LEVELS.length) {
    return BASE_LEVELS[idx - 1];
  }
  const extra = idx - BASE_LEVELS.length;
  return {
    level: idx,
    name: `Golden Limited ${idx}`,
    minNum: 1,
    maxNum: 10,
    targetCrates: 16 + Math.min(extra * 2, 10),
    beltSpeed: Math.min(0.132 + extra * 0.012, 0.21),
    spawnInterval: Math.max(2.95 - extra * 0.18, 1.9),
    maxOnBelt: 4,
    patterns: ['dots', 'tenframe', 'fingers'],
    rainbowChance: 0.22,
  };
}

export const CAR_COLORS: number[] = [
  0xd9483b, // 1: Barn Red
  0xe68a2e, // 2: Honey Orange
  0xdcb12a, // 3: Sunbeam Gold
  0x4ea358, // 4: Leaf Green
  0x3888c4, // 5: Sky Blue
  0x7b5cb8, // 6: Storybook Plum
  0xd45b86, // 7: Berry Rose
  0x2c9c92, // 8: Teal Pine
  0xc96b3b, // 9: Copper Rust
  0x4663a8, // 10: Conductor Navy
];
