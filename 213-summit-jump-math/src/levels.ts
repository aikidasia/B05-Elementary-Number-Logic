import { LevelConfig } from './types';

export const LEVELS: LevelConfig[] = [
  {
    id: 0,
    name: 'Peak 1: Pine Trail',
    gradeLabel: 'Grade 1 • Making Tens',
    start: 14,
    target: 47,
    minLine: 0,
    maxLine: 60,
    par: 6,
    allowHundreds: false,
    anchors: [30],
    icePatches: [],
    windZones: [],
    portals: [],
    ropeBridges: [],
    goatStops: [
      {
        at: 20,
        question: '20 + 15 = ?',
        answer: 35,
        choices: [30, 35, 45],
      },
    ],
  },
  {
    id: 1,
    name: 'Peak 2: Frosty Ridge',
    gradeLabel: 'Grade 1/2 • Icy Ledges',
    start: 23,
    target: 68,
    minLine: 10,
    maxLine: 85,
    par: 6,
    allowHundreds: false,
    anchors: [50],
    icePatches: [
      { from: 36, to: 41, slideDelta: 2 },
    ],
    windZones: [],
    portals: [],
    ropeBridges: [],
    goatStops: [
      {
        at: 50,
        question: '50 + 18 = ?',
        answer: 68,
        choices: [58, 68, 78],
      },
    ],
  },
  {
    id: 2,
    name: 'Peak 3: Breezy Bluff',
    gradeLabel: 'Grade 2 • Wind & Bridges',
    start: 18,
    target: 94,
    minLine: 10,
    maxLine: 110,
    par: 9,
    allowHundreds: false,
    anchors: [50],
    icePatches: [],
    windZones: [
      { from: 40, to: 65, magnitudes: [2, -2] },
    ],
    portals: [],
    ropeBridges: [
      { from: 72, to: 76, slideBack: -10 },
    ],
    goatStops: [
      {
        at: 50,
        question: '94 - 10 = ?',
        answer: 84,
        choices: [74, 84, 93],
      },
    ],
  },
  {
    id: 3,
    name: 'Peak 4: Canyon Descent',
    gradeLabel: 'Grade 2 • Subtraction Trail',
    start: 86,
    target: 29,
    minLine: 10,
    maxLine: 100,
    par: 7,
    allowHundreds: false,
    anchors: [50],
    icePatches: [
      { from: 61, to: 65, slideDelta: -2 },
    ],
    windZones: [],
    portals: [
      { at: 70, delta: -20, label: '-20' },
    ],
    ropeBridges: [],
    goatStops: [
      {
        at: 50,
        question: '50 - 21 = ?',
        answer: 29,
        choices: [21, 29, 31],
      },
    ],
  },
  {
    id: 4,
    name: 'Peak 5: Skyward Spire',
    gradeLabel: 'Grade 2 • Jump by 100s',
    start: 35,
    target: 268,
    minLine: 0,
    maxLine: 300,
    par: 8,
    allowHundreds: true,
    anchors: [140, 240],
    icePatches: [
      { from: 105, to: 112, slideDelta: 3 },
    ],
    windZones: [
      { from: 170, to: 220, magnitudes: [2, -1] },
    ],
    portals: [
      { at: 140, delta: 20, label: '+20' },
    ],
    ropeBridges: [],
    goatStops: [
      {
        at: 240,
        question: '240 + 28 = ?',
        answer: 268,
        choices: [258, 268, 278],
      },
    ],
  },
  {
    id: 5,
    name: 'Peak 6: Summit of Champions',
    gradeLabel: 'Grade 2 • Master Climb',
    start: 125,
    target: 384,
    minLine: 100,
    maxLine: 450,
    par: 8,
    allowHundreds: true,
    anchors: [225, 325],
    icePatches: [
      { from: 358, to: 365, slideDelta: 2 },
    ],
    windZones: [
      { from: 275, to: 320, magnitudes: [3, -2] },
    ],
    portals: [
      { at: 225, delta: 50, label: '+50' },
    ],
    ropeBridges: [
      { from: 340, to: 348, slideBack: -15 },
    ],
    goatStops: [
      {
        at: 325,
        question: '425 - 41 = ?',
        answer: 384,
        choices: [374, 384, 394],
      },
    ],
  },
];
