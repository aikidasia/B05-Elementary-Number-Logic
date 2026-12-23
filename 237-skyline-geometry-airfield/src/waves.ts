import { PolygonCategory, WaveConfig } from './types';

const BASE_WAVES: WaveConfig[] = [
  {
    wave: 1,
    title: 'Triangle Approach',
    subtitle: 'Spot the 90° Right Angle vs. Acute Angles (< 90°)',
    hangars: ['acute_triangle', 'right_triangle'],
    targetCount: 6,
    gliderSpeed: 84,
    spawnInterval: 4.3,
    crosswindEnabled: false,
    crosswindInterval: 99,
  },
  {
    wave: 2,
    title: 'Full Triangle Wing',
    subtitle: 'Route Acute, Right & Obtuse Triangles — Watch for Crosswinds!',
    hangars: ['acute_triangle', 'right_triangle', 'obtuse_triangle'],
    targetCount: 8,
    gliderSpeed: 88,
    spawnInterval: 4.1,
    crosswindEnabled: true,
    crosswindInterval: 11,
  },
  {
    wave: 3,
    title: 'Parallel Line Check',
    subtitle: 'Compare Trapezoids (1 parallel pair) vs. Rectangles (4 right angles)',
    hangars: ['trapezoid', 'rectangle'],
    targetCount: 7,
    gliderSpeed: 90,
    spawnInterval: 4.0,
    crosswindEnabled: true,
    crosswindInterval: 12,
  },
  {
    wave: 4,
    title: 'Quadrilateral Squadron',
    subtitle: 'Distinguish Trapezoids, Parallelograms & Rectangles',
    hangars: ['trapezoid', 'parallelogram', 'rectangle'],
    targetCount: 9,
    gliderSpeed: 93,
    spawnInterval: 3.9,
    crosswindEnabled: true,
    crosswindInterval: 10,
  },
  {
    wave: 5,
    title: 'Four-Hangar Quad Deck',
    subtitle: 'All 4 Quadrilaterals: Trapezoid, Parallelogram, Rhombus & Rectangle',
    hangars: ['trapezoid', 'parallelogram', 'rhombus', 'rectangle'],
    targetCount: 10,
    gliderSpeed: 96,
    spawnInterval: 3.8,
    crosswindEnabled: true,
    crosswindInterval: 9.5,
  },
];

const ROTATING_MIXED_SETS: Array<{ title: string; subtitle: string; hangars: PolygonCategory[] }> = [
  {
    title: 'Mixed Fleet Alpha',
    subtitle: 'Right & Obtuse Triangles + Trapezoid & Rhombus',
    hangars: ['right_triangle', 'obtuse_triangle', 'trapezoid', 'rhombus'],
  },
  {
    title: 'Mixed Fleet Bravo',
    subtitle: 'Acute & Right Triangles + Parallelogram & Rectangle',
    hangars: ['acute_triangle', 'right_triangle', 'parallelogram', 'rectangle'],
  },
  {
    title: 'Mixed Fleet Charlie',
    subtitle: 'Acute & Obtuse Triangles + Rhombus & Rectangle',
    hangars: ['acute_triangle', 'obtuse_triangle', 'rhombus', 'rectangle'],
  },
];

export function getWaveConfig(waveNumber: number): WaveConfig {
  if (waveNumber <= BASE_WAVES.length) {
    return BASE_WAVES[waveNumber - 1];
  }
  const extraIdx = waveNumber - BASE_WAVES.length - 1;
  const preset = ROTATING_MIXED_SETS[extraIdx % ROTATING_MIXED_SETS.length];
  return {
    wave: waveNumber,
    title: preset.title,
    subtitle: preset.subtitle,
    hangars: preset.hangars,
    targetCount: Math.min(14, 10 + Math.floor(extraIdx / 2)),
    gliderSpeed: Math.min(126, 98 + extraIdx * 4),
    spawnInterval: Math.max(2.9, 3.7 - extraIdx * 0.12),
    crosswindEnabled: true,
    crosswindInterval: Math.max(7.5, 9.5 - extraIdx * 0.35),
  };
}
