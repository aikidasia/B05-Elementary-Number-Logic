import type { Parity, UpgradeId, VipId, WeatherType } from './types';

export interface RoundConfig {
  round: number;
  title: string;
  goal: number;
  minCount: number;
  maxCount: number;
  sumChance: number;
  weatherSchedule: WeatherType[];
  vipId: VipId;
  conveyorSpeed: number;
}

export const ROUNDS: RoundConfig[] = [
  {
    round: 1,
    title: 'Sunny Morning Harvest',
    goal: 6,
    minCount: 2,
    maxCount: 10,
    sumChance: 0.0,
    weatherSchedule: ['sunny', 'rain'],
    vipId: 'grandma',
    conveyorSpeed: 42,
  },
  {
    round: 2,
    title: 'Breezy Twin-Basket Trail',
    goal: 7,
    minCount: 3,
    maxCount: 12,
    sumChance: 0.4,
    weatherSchedule: ['sunny', 'leaf_gust'],
    vipId: 'baron',
    conveyorSpeed: 48,
  },
  {
    round: 3,
    title: 'Crisp Frosty Morning',
    goal: 8,
    minCount: 4,
    maxCount: 14,
    sumChance: 0.45,
    weatherSchedule: ['frosty', 'sunny'],
    vipId: 'ranger',
    conveyorSpeed: 52,
  },
  {
    round: 4,
    title: 'Autumn Shower Rush',
    goal: 9,
    minCount: 5,
    maxCount: 16,
    sumChance: 0.55,
    weatherSchedule: ['rain', 'leaf_gust', 'frosty'],
    vipId: 'grandma',
    conveyorSpeed: 58,
  },
  {
    round: 5,
    title: 'Grand Orchard Festival',
    goal: 10,
    minCount: 6,
    maxCount: 18,
    sumChance: 0.65,
    weatherSchedule: ['leaf_gust', 'frosty', 'rain'],
    vipId: 'baron',
    conveyorSpeed: 64,
  },
];

export interface VipConfig {
  id: VipId;
  name: string;
  targetParity: Parity | 'any_sum';
  quote: string;
  bonusPoints: number;
}

export const VIPS: Record<VipId, VipConfig> = {
  grandma: {
    id: 'grandma',
    name: 'Grandma Higgins',
    targetParity: 'even',
    quote: 'Sort my EVEN harvest into twin-crates for apple pie!',
    bonusPoints: 150,
  },
  baron: {
    id: 'baron',
    name: 'The Cider Baron',
    targetParity: 'odd',
    quote: 'I demand an ODD basket with one lucky cider apple!',
    bonusPoints: 175,
  },
  ranger: {
    id: 'ranger',
    name: 'Forest Ranger',
    targetParity: 'any_sum',
    quote: 'Test my double-basket trail sum at the sorting gate!',
    bonusPoints: 200,
  },
};

export interface UpgradeConfig {
  id: UpgradeId;
  name: string;
  cost: number;
  desc: string;
}

export const UPGRADES: UpgradeConfig[] = [
  {
    id: 'turbo',
    name: 'Turbo Conveyors',
    cost: 40,
    desc: '+25% cart speed & +20% bonus points on every basket!',
  },
  {
    id: 'horseshoe',
    name: 'Lucky Horseshoes',
    cost: 50,
    desc: 'Shooing squirrels drops +25 coins & faster streak bonuses!',
  },
  {
    id: 'braces',
    name: 'Sturdy Gate Braces',
    cost: 45,
    desc: '+1 max Chute Health & jams clear 40% faster!',
  },
];

export const WEATHER_LABELS: Record<WeatherType, string> = {
  sunny: 'Sunny Orchard',
  leaf_gust: 'Leaf Gusts!',
  frosty: 'Frosty Belt!',
  rain: 'Rain Bonus 2x',
};

export const STORAGE_HIGH_SCORE_KEY = 'odd_even_orchard_high_score_v1';
