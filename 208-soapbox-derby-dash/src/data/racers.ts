import type { RacerDef } from '../types';

export const RACERS: RacerDef[] = [
  { id: 1,  name: 'Red Rocket',   shortName: 'Red',    colorHex: '#e63946', colorNum: 0xe63946, stripeHex: '#ffffff', chassis: 'car_rocket' },
  { id: 2,  name: 'Blue Bolt',    shortName: 'Blue',   colorHex: '#2b7de9', colorNum: 0x2b7de9, stripeHex: '#ffe066', chassis: 'car_bullet' },
  { id: 3,  name: 'Sunny Bee',    shortName: 'Sunny',  colorHex: '#f5b82e', colorNum: 0xf5b82e, stripeHex: '#231811', chassis: 'car_roadster' },
  { id: 4,  name: 'Mint Comet',   shortName: 'Mint',   colorHex: '#2ec486', colorNum: 0x2ec486, stripeHex: '#ffffff', chassis: 'car_rocket' },
  { id: 5,  name: 'Berry Zoom',   shortName: 'Berry',  colorHex: '#c4459c', colorNum: 0xc4459c, stripeHex: '#ffe89e', chassis: 'car_bullet' },
  { id: 6,  name: 'Tangerine',    shortName: 'Tangy',  colorHex: '#f47421', colorNum: 0xf47421, stripeHex: '#ffffff', chassis: 'car_roadster' },
  { id: 7,  name: 'Sky Flyer',    shortName: 'Sky',    colorHex: '#38bdf8', colorNum: 0x38bdf8, stripeHex: '#1e3a8a', chassis: 'car_rocket' },
  { id: 8,  name: 'Grape Pop',    shortName: 'Grape',  colorHex: '#7c4dff', colorNum: 0x7c4dff, stripeHex: '#fef08a', chassis: 'car_bullet' },
  { id: 9,  name: 'Lime Spark',   shortName: 'Lime',   colorHex: '#7cc623', colorNum: 0x7cc623, stripeHex: '#ffffff', chassis: 'car_roadster' },
  { id: 10, name: 'Coral Dash',   shortName: 'Coral',  colorHex: '#ff6b6b', colorNum: 0xff6b6b, stripeHex: '#fff3b0', chassis: 'car_rocket' },
  { id: 11, name: 'Teal Flash',   shortName: 'Teal',   colorHex: '#14b8a6', colorNum: 0x14b8a6, stripeHex: '#ffffff', chassis: 'car_bullet' },
  { id: 12, name: 'Gold Star',    shortName: 'Gold',   colorHex: '#eab308', colorNum: 0xeab308, stripeHex: '#b91c1c', chassis: 'car_roadster' },
  { id: 13, name: 'Plum Turbo',   shortName: 'Plum',   colorHex: '#9333ea', colorNum: 0x9333ea, stripeHex: '#ffffff', chassis: 'car_rocket' },
  { id: 14, name: 'Peach Jet',    shortName: 'Peach',  colorHex: '#fb923c', colorNum: 0xfb923c, stripeHex: '#7c2d12', chassis: 'car_bullet' },
  { id: 15, name: 'Aqua Dart',    shortName: 'Aqua',   colorHex: '#06b6d4', colorNum: 0x06b6d4, stripeHex: '#ffffff', chassis: 'car_roadster' },
  { id: 16, name: 'Rose Racer',   shortName: 'Rose',   colorHex: '#f43f5e', colorNum: 0xf43f5e, stripeHex: '#fef08a', chassis: 'car_rocket' },
  { id: 17, name: 'Indigo Kid',   shortName: 'Indigo', colorHex: '#4f46e5', colorNum: 0x4f46e5, stripeHex: '#ffffff', chassis: 'car_bullet' },
  { id: 18, name: 'Jade Streak',  shortName: 'Jade',   colorHex: '#10b981', colorNum: 0x10b981, stripeHex: '#fef08a', chassis: 'car_roadster' },
  { id: 19, name: 'Amber Ace',    shortName: 'Amber',  colorHex: '#d97706', colorNum: 0xd97706, stripeHex: '#ffffff', chassis: 'car_rocket' },
  { id: 20, name: 'Cherry Whiz',  shortName: 'Cherry', colorHex: '#dc2626', colorNum: 0xdc2626, stripeHex: '#fde047', chassis: 'car_bullet' },
];

export function getRacerById(id: number): RacerDef {
  return RACERS.find((r) => r.id === id) ?? RACERS[0];
}
