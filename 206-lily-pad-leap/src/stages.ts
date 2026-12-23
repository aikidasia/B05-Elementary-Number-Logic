import { StageConfig } from './types';

/**
 * Handcrafted skip-counting pond stages.
 * Coordinates use x in world pixels and yOffset in pixels above the water line
 * (0 = floating on water surface, 80-170 = elevated leaf / firefly bonus paths).
 * Player base jump comfortably clears ~210px horizontally; speed chains (2-3+)
 * boost horizontal reach up to ~310px for wide celebratory leaps!
 */
export const STAGES: StageConfig[] = [
  // =========================================================================
  // STAGE 1: Whispering Shallows — Count by 2s
  // =========================================================================
  {
    index: 0,
    name: 'Whispering Shallows',
    subtitle: 'Skip Count by 2s',
    defaultInterval: 2,
    recommendedLabel: 'Count by 2s',
    worldWidth: 3350,
    pads: [
      { id: 's1_start', x: 180, yOffset: 0, value: 2, kind: 'start', width: 158 },
      // Step 1: 4 (true) vs 3 (decoy)
      { id: 's1_p3', x: 375, yOffset: 0, value: 3, kind: 'normal' },
      { id: 's1_p4', x: 375, yOffset: 88, value: 4, kind: 'normal' },
      // Step 2: 6 (true) vs 5 (decoy)
      { id: 's1_p6', x: 585, yOffset: 10, value: 6, kind: 'normal' },
      { id: 's1_p5', x: 755, yOffset: 84, value: 5, kind: 'normal' },
      // Step 3: 8 (true)
      { id: 's1_p8', x: 810, yOffset: 0, value: 8, kind: 'normal' },
      // Step 4: 10 (true) vs 9 (decoy)
      { id: 's1_p9', x: 1015, yOffset: 0, value: 9, kind: 'normal' },
      { id: 's1_p10', x: 1040, yOffset: 94, value: 10, kind: 'normal' },
      // Firefly bonus upper path (unlocks at chain >= 3!)
      { id: 's1_b12', x: 1265, yOffset: 175, value: 12, kind: 'bonus' },
      { id: 's1_b14', x: 1495, yOffset: 185, value: 14, kind: 'bonus' },
      // Lower main path: 12 (moss!) & 11 (decoy)
      { id: 's1_p11', x: 1230, yOffset: 0, value: 11, kind: 'normal' },
      { id: 's1_p12', x: 1320, yOffset: 48, value: 12, kind: 'moss' },
      // Step 6: 14 (true) vs 13 (decoy)
      { id: 's1_p14', x: 1555, yOffset: 6, value: 14, kind: 'normal' },
      { id: 's1_p13', x: 1750, yOffset: 78, value: 13, kind: 'normal' },
      // Wide speed-boost gap! 14 -> 16 (255px gap, easy with chain speed boost or stepping via 15 quick-hop)
      { id: 's1_p15', x: 1735, yOffset: 0, value: 15, kind: 'normal' },
      { id: 's1_p16', x: 1930, yOffset: 12, value: 16, kind: 'normal' },
      // Step 8: 18 (moss) vs 17 (decoy)
      { id: 's1_p17', x: 2135, yOffset: 0, value: 17, kind: 'normal' },
      { id: 's1_p18', x: 2165, yOffset: 92, value: 18, kind: 'moss' },
      // Step 9: 20 (true) vs 19 (decoy)
      { id: 's1_p20', x: 2405, yOffset: 18, value: 20, kind: 'normal' },
      { id: 's1_p19', x: 2600, yOffset: 82, value: 19, kind: 'normal' },
      // Step 10: 22 (true)
      { id: 's1_p22', x: 2655, yOffset: 0, value: 22, kind: 'normal' },
      // Step 11: 24 (true)
      { id: 's1_p24', x: 2885, yOffset: 45, value: 24, kind: 'normal' },
      // Goal
      { id: 's1_goal', x: 3130, yOffset: 8, value: null, kind: 'goal', width: 195 },
    ],
    blossoms: [
      { id: 's1_bl1', x: 480, yOffset: 150, requiresChain: 0 },
      { id: 's1_bl2', x: 925, yOffset: 145, requiresChain: 1 },
      { id: 's1_bl3', x: 1380, yOffset: 245, requiresChain: 2 },
      { id: 's1_bl4', x: 1745, yOffset: 155, requiresChain: 1 },
      { id: 's1_bl5', x: 2285, yOffset: 158, requiresChain: 1 },
      { id: 's1_bl6', x: 2770, yOffset: 128, requiresChain: 2 },
    ],
    bubbles: [
      { id: 's1_bub1', x: 1440, yOffset: 95, bobRange: 30, speed: 1.8 },
      { id: 's1_bub2', x: 2530, yOffset: 115, bobRange: 28, speed: 2.1 },
    ],
    currents: [
      { id: 's1_cur1', x: 1520, width: 320, forceX: -65 },
    ],
  },

  // =========================================================================
  // STAGE 2: Lotus Meadow — Count by 5s
  // =========================================================================
  {
    index: 1,
    name: 'Lotus Meadow',
    subtitle: 'Skip Count by 5s',
    defaultInterval: 5,
    recommendedLabel: 'Count by 5s',
    worldWidth: 3500,
    pads: [
      { id: 's2_start', x: 180, yOffset: 0, value: 5, kind: 'start', width: 158 },
      // 10 (true) vs 8 (decoy)
      { id: 's2_p8', x: 385, yOffset: 0, value: 8, kind: 'normal' },
      { id: 's2_p10', x: 395, yOffset: 92, value: 10, kind: 'normal' },
      // 15 (true) vs 12 (decoy)
      { id: 's2_p15', x: 620, yOffset: 14, value: 15, kind: 'normal' },
      { id: 's2_p12', x: 825, yOffset: 92, value: 12, kind: 'normal' },
      // 20 (moss)
      { id: 's2_p20', x: 865, yOffset: 0, value: 20, kind: 'moss' },
      // 25 (true) vs 23 (decoy)
      { id: 's2_p23', x: 1075, yOffset: 0, value: 23, kind: 'normal' },
      { id: 's2_p25', x: 1105, yOffset: 96, value: 25, kind: 'normal' },
      // Firefly bonus upper path (30 -> 35 high)
      { id: 's2_b30', x: 1345, yOffset: 180, value: 30, kind: 'bonus' },
      { id: 's2_b35', x: 1595, yOffset: 185, value: 35, kind: 'bonus' },
      // Lower path: 30 (true) & 28 (decoy)
      { id: 's2_p28', x: 1300, yOffset: 0, value: 28, kind: 'normal' },
      { id: 's2_p30', x: 1385, yOffset: 54, value: 30, kind: 'normal' },
      // 35 (moss) vs 34 (decoy)
      { id: 's2_p35', x: 1635, yOffset: 10, value: 35, kind: 'moss' },
      { id: 's2_p34', x: 1840, yOffset: 86, value: 34, kind: 'normal' },
      // 40 (true) after wider gap with decoy 38
      { id: 's2_p38', x: 1835, yOffset: 0, value: 38, kind: 'normal' },
      { id: 's2_p40', x: 2045, yOffset: 16, value: 40, kind: 'normal' },
      // 45 (true) vs 42 (decoy)
      { id: 's2_p42', x: 2255, yOffset: 0, value: 42, kind: 'normal' },
      { id: 's2_p45', x: 2295, yOffset: 98, value: 45, kind: 'normal' },
      // 50 (moss) vs 48 (decoy)
      { id: 's2_p50', x: 2545, yOffset: 24, value: 50, kind: 'moss' },
      { id: 's2_p48', x: 2745, yOffset: 92, value: 48, kind: 'normal' },
      // 55 (true)
      { id: 's2_p55', x: 2795, yOffset: 4, value: 55, kind: 'normal' },
      // 60 (true)
      { id: 's2_p60', x: 3030, yOffset: 52, value: 60, kind: 'normal' },
      // Goal
      { id: 's2_goal', x: 3285, yOffset: 8, value: null, kind: 'goal', width: 195 },
    ],
    blossoms: [
      { id: 's2_bl1', x: 505, yOffset: 155, requiresChain: 0 },
      { id: 's2_bl2', x: 985, yOffset: 150, requiresChain: 1 },
      { id: 's2_bl3', x: 1470, yOffset: 250, requiresChain: 2 },
      { id: 's2_bl4', x: 1945, yOffset: 155, requiresChain: 1 },
      { id: 's2_bl5', x: 2425, yOffset: 165, requiresChain: 2 },
      { id: 's2_bl6', x: 2915, yOffset: 140, requiresChain: 1 },
    ],
    bubbles: [
      { id: 's2_bub1', x: 745, yOffset: 112, bobRange: 32, speed: 2.0 },
      { id: 's2_bub2', x: 1755, yOffset: 115, bobRange: 34, speed: 2.2 },
      { id: 's2_bub3', x: 2675, yOffset: 120, bobRange: 28, speed: 2.3 },
    ],
    currents: [
      { id: 's2_cur1', x: 1180, width: 340, forceX: -75 },
      { id: 's2_cur2', x: 2380, width: 320, forceX: 75 },
    ],
  },

  // =========================================================================
  // STAGE 3: Sunlit Crossing — Count by 10s
  // =========================================================================
  {
    index: 2,
    name: 'Sunlit Crossing',
    subtitle: 'Skip Count by 10s',
    defaultInterval: 10,
    recommendedLabel: 'Count by 10s',
    worldWidth: 3600,
    pads: [
      { id: 's3_start', x: 180, yOffset: 0, value: 10, kind: 'start', width: 158 },
      // 20 (true) vs 15 (decoy)
      { id: 's3_p15', x: 390, yOffset: 0, value: 15, kind: 'normal' },
      { id: 's3_p20', x: 405, yOffset: 94, value: 20, kind: 'normal' },
      // 30 (moss) vs 25 (decoy)
      { id: 's3_p30', x: 645, yOffset: 16, value: 30, kind: 'moss' },
      { id: 's3_p25', x: 855, yOffset: 95, value: 25, kind: 'normal' },
      // 40 (true)
      { id: 's3_p40', x: 895, yOffset: 0, value: 40, kind: 'normal' },
      // 50 (true) vs 45 (decoy)
      { id: 's3_p45', x: 1110, yOffset: 0, value: 45, kind: 'normal' },
      { id: 's3_p50', x: 1145, yOffset: 100, value: 50, kind: 'normal' },
      // Firefly bonus upper path (60 -> 70)
      { id: 's3_b60', x: 1395, yOffset: 185, value: 60, kind: 'bonus' },
      { id: 's3_b70', x: 1655, yOffset: 188, value: 70, kind: 'bonus' },
      // Main path: 60 (moss) vs 55 (decoy)
      { id: 's3_p55', x: 1345, yOffset: 0, value: 55, kind: 'normal' },
      { id: 's3_p60', x: 1430, yOffset: 56, value: 60, kind: 'moss' },
      // 70 (true)
      { id: 's3_p70', x: 1690, yOffset: 12, value: 70, kind: 'normal' },
      // Wide leap with decoy 75 in between -> 80
      { id: 's3_p75', x: 1900, yOffset: 0, value: 75, kind: 'normal' },
      { id: 's3_p80', x: 2120, yOffset: 24, value: 80, kind: 'normal' },
      // 90 (moss) vs 85 (decoy)
      { id: 's3_p85', x: 2340, yOffset: 0, value: 85, kind: 'normal' },
      { id: 's3_p90', x: 2380, yOffset: 98, value: 90, kind: 'moss' },
      // 100 (true) vs 95 (decoy)
      { id: 's3_p100', x: 2635, yOffset: 22, value: 100, kind: 'normal' },
      { id: 's3_p95', x: 2845, yOffset: 92, value: 95, kind: 'normal' },
      // 110 (true)
      { id: 's3_p110', x: 2895, yOffset: 6, value: 110, kind: 'normal' },
      // 120 (true)
      { id: 's3_p120', x: 3140, yOffset: 56, value: 120, kind: 'normal' },
      // Goal
      { id: 's3_goal', x: 3395, yOffset: 8, value: null, kind: 'goal', width: 195 },
    ],
    blossoms: [
      { id: 's3_bl1', x: 525, yOffset: 158, requiresChain: 0 },
      { id: 's3_bl2', x: 1020, yOffset: 152, requiresChain: 1 },
      { id: 's3_bl3', x: 1525, yOffset: 252, requiresChain: 2 },
      { id: 's3_bl4', x: 2010, yOffset: 160, requiresChain: 1 },
      { id: 's3_bl5', x: 2510, yOffset: 165, requiresChain: 2 },
      { id: 's3_bl6', x: 3020, yOffset: 145, requiresChain: 1 },
    ],
    bubbles: [
      { id: 's3_bub1', x: 770, yOffset: 118, bobRange: 34, speed: 2.1 },
      { id: 's3_bub2', x: 1815, yOffset: 120, bobRange: 34, speed: 2.3 },
      { id: 's3_bub3', x: 2765, yOffset: 122, bobRange: 30, speed: 2.4 },
    ],
    currents: [
      { id: 's3_cur1', x: 1280, width: 350, forceX: -85 },
      { id: 's3_cur2', x: 2480, width: 360, forceX: 85 },
    ],
  },

  // =========================================================================
  // STAGE 4: Firefly Lagoon — Mixed 2s, 5s & 10s!
  // =========================================================================
  {
    index: 3,
    name: 'Firefly Lagoon',
    subtitle: 'Switch Intervals: 2s, 5s & 10s',
    defaultInterval: 2,
    recommendedLabel: 'Mixed 2s / 5s / 10s',
    worldWidth: 3850,
    pads: [
      // Section A: Count by 2s (4 -> 6 -> 8 -> 10)
      { id: 's4_start', x: 180, yOffset: 0, value: 4, kind: 'start', width: 158, hintInterval: 2 },
      { id: 's4_p5', x: 385, yOffset: 0, value: 5, kind: 'normal' },
      { id: 's4_p6', x: 400, yOffset: 90, value: 6, kind: 'normal' },
      { id: 's4_p8', x: 635, yOffset: 18, value: 8, kind: 'moss' },
      { id: 's4_p9', x: 835, yOffset: 88, value: 9, kind: 'normal' },
      // Checkpoint 1: 10 -> Switch to 5s! (10 is valid for both 2s and 5s!)
      { id: 's4_cp5', x: 895, yOffset: 4, value: 10, kind: 'checkpoint', width: 162, hintInterval: 5 },
      // Section B: Count by 5s (10 -> 15 -> 20 -> 25 -> 30)
      { id: 's4_p14', x: 1110, yOffset: 0, value: 14, kind: 'normal' },
      { id: 's4_p15', x: 1140, yOffset: 94, value: 15, kind: 'normal' },
      { id: 's4_p20', x: 1385, yOffset: 24, value: 20, kind: 'moss' },
      // Firefly bonus path (25 -> 30 high)
      { id: 's4_b25', x: 1625, yOffset: 180, value: 25, kind: 'bonus' },
      { id: 's4_b30', x: 1875, yOffset: 180, value: 30, kind: 'bonus' },
      { id: 's4_p22', x: 1595, yOffset: 0, value: 22, kind: 'normal' },
      { id: 's4_p25', x: 1665, yOffset: 68, value: 25, kind: 'normal' },
      // Checkpoint 2: 30 -> Switch to 10s! (30 is valid for both 5s and 10s!)
      { id: 's4_cp10', x: 1935, yOffset: 8, value: 30, kind: 'checkpoint', width: 162, hintInterval: 10 },
      // Section C: Count by 10s (30 -> 40 -> 50 -> 60 -> 70 -> 80)
      { id: 's4_p35', x: 2155, yOffset: 0, value: 35, kind: 'normal' },
      { id: 's4_p40', x: 2190, yOffset: 96, value: 40, kind: 'normal' },
      { id: 's4_p50', x: 2450, yOffset: 20, value: 50, kind: 'moss' },
      { id: 's4_p55', x: 2665, yOffset: 0, value: 55, kind: 'normal' },
      { id: 's4_p60', x: 2715, yOffset: 94, value: 60, kind: 'normal' },
      { id: 's4_p70', x: 2985, yOffset: 26, value: 70, kind: 'moss' },
      { id: 's4_p75', x: 3200, yOffset: 88, value: 75, kind: 'normal' },
      { id: 's4_p80', x: 3260, yOffset: 10, value: 80, kind: 'normal' },
      // Goal
      { id: 's4_goal', x: 3560, yOffset: 8, value: null, kind: 'goal', width: 195 },
    ],
    blossoms: [
      { id: 's4_bl1', x: 520, yOffset: 152, requiresChain: 0 },
      { id: 's4_bl2', x: 1265, yOffset: 158, requiresChain: 1 },
      { id: 's4_bl3', x: 1750, yOffset: 248, requiresChain: 2 },
      { id: 's4_bl4', x: 2320, yOffset: 160, requiresChain: 1 },
      { id: 's4_bl5', x: 2850, yOffset: 162, requiresChain: 2 },
      { id: 's4_bl6', x: 3410, yOffset: 140, requiresChain: 1 },
    ],
    bubbles: [
      { id: 's4_bub1', x: 760, yOffset: 112, bobRange: 30, speed: 2.0 },
      { id: 's4_bub2', x: 1530, yOffset: 115, bobRange: 32, speed: 2.2 },
      { id: 's4_bub3', x: 2585, yOffset: 122, bobRange: 34, speed: 2.3 },
    ],
    currents: [
      { id: 's4_cur1', x: 1240, width: 330, forceX: -80 },
      { id: 's4_cur2', x: 2830, width: 340, forceX: 85 },
    ],
  },
];
