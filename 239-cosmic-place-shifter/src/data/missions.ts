import type { MissionDef, SectorId } from '../types';
import { formatDecimal, parseDecimal, shiftDecimal } from '../math/decimal';

const SECTOR_META: Record<SectorId, { name: string; color: number; hex: string }> = {
  microscopic: { name: 'MICROSCOPIC DOCK', color: 0x38bdf8, hex: '#38BDF8' },
  planetary: { name: 'PLANETARY DOCK', color: 0x818cf8, hex: '#818CF8' },
  galactic: { name: 'GALACTIC DOCK', color: 0xf5c542, hex: '#F5C542' },
};

export const MISSIONS: MissionDef[] = [
  // SECTOR 1: MICROSCOPIC DOCK (small decimals, dividing & multiplying across decimal point)
  {
    id: 1,
    sector: 'microscopic',
    sectorName: SECTOR_META.microscopic.name,
    sectorColor: SECTOR_META.microscopic.color,
    sectorHex: SECTOR_META.microscopic.hex,
    shipName: 'Nano-Skiff V1',
    cargoName: 'Quantum Crystal',
    startStr: '3.5',
    targetStr: '0.035',
  },
  {
    id: 2,
    sector: 'microscopic',
    sectorName: SECTOR_META.microscopic.name,
    sectorColor: SECTOR_META.microscopic.color,
    sectorHex: SECTOR_META.microscopic.hex,
    shipName: 'Cell-Dart Mk II',
    cargoName: 'Cryo-Spore Vial',
    startStr: '0.48',
    targetStr: '48',
  },
  {
    id: 3,
    sector: 'microscopic',
    sectorName: SECTOR_META.microscopic.name,
    sectorColor: SECTOR_META.microscopic.color,
    sectorHex: SECTOR_META.microscopic.hex,
    shipName: 'Atom-Probe 7',
    cargoName: 'Photon Isotope',
    startStr: '7',
    targetStr: '0.007',
  },
  {
    id: 4,
    sector: 'microscopic',
    sectorName: SECTOR_META.microscopic.name,
    sectorColor: SECTOR_META.microscopic.color,
    sectorHex: SECTOR_META.microscopic.hex,
    shipName: 'Quark Courier',
    cargoName: 'Sub-Zero Lattice',
    startStr: '0.062',
    targetStr: '6.2',
  },

  // SECTOR 2: PLANETARY DOCK (mixed whole numbers & decimals)
  {
    id: 5,
    sector: 'planetary',
    sectorName: SECTOR_META.planetary.name,
    sectorColor: SECTOR_META.planetary.color,
    sectorHex: SECTOR_META.planetary.hex,
    shipName: 'Orbital Ferry 42',
    cargoName: 'Titan Ore Core',
    startStr: '4.2',
    targetStr: '4,200',
  },
  {
    id: 6,
    sector: 'planetary',
    sectorName: SECTOR_META.planetary.name,
    sectorColor: SECTOR_META.planetary.color,
    sectorHex: SECTOR_META.planetary.hex,
    shipName: 'Strato-Liner IX',
    cargoName: 'Ion-Cloud Cell',
    startStr: '650',
    targetStr: '0.65',
  },
  {
    id: 7,
    sector: 'planetary',
    sectorName: SECTOR_META.planetary.name,
    sectorColor: SECTOR_META.planetary.color,
    sectorHex: SECTOR_META.planetary.hex,
    shipName: 'Ring-Runner 12',
    cargoName: 'Helium-3 Pod',
    startStr: '12.8',
    targetStr: '12,800',
  },
  {
    id: 8,
    sector: 'planetary',
    sectorName: SECTOR_META.planetary.name,
    sectorColor: SECTOR_META.planetary.color,
    sectorHex: SECTOR_META.planetary.hex,
    shipName: 'Lunar Freighter',
    cargoName: 'Gravity Prism',
    startStr: '9,040',
    targetStr: '9.04',
  },

  // SECTOR 3: GALACTIC DOCK (large magnitudes & multi-step power-of-10 shifts)
  {
    id: 9,
    sector: 'galactic',
    sectorName: SECTOR_META.galactic.name,
    sectorColor: SECTOR_META.galactic.color,
    sectorHex: SECTOR_META.galactic.hex,
    shipName: 'Star-Cruiser 85',
    cargoName: 'Nebula Singularity',
    startStr: '0.85',
    targetStr: '850,000',
  },
  {
    id: 10,
    sector: 'galactic',
    sectorName: SECTOR_META.galactic.name,
    sectorColor: SECTOR_META.galactic.color,
    sectorHex: SECTOR_META.galactic.hex,
    shipName: 'Deep-Void Ark',
    cargoName: 'Dark-Matter Vial',
    startStr: '540,000',
    targetStr: '0.54',
  },
  {
    id: 11,
    sector: 'galactic',
    sectorName: SECTOR_META.galactic.name,
    sectorColor: SECTOR_META.galactic.color,
    sectorHex: SECTOR_META.galactic.hex,
    shipName: 'Pulsar Hauler',
    cargoName: 'Starlight Matrix',
    startStr: '0.029',
    targetStr: '29,000',
  },
  {
    id: 12,
    sector: 'galactic',
    sectorName: SECTOR_META.galactic.name,
    sectorColor: SECTOR_META.galactic.color,
    sectorHex: SECTOR_META.galactic.hex,
    shipName: 'Hyperion Flagship',
    cargoName: 'Galactic Star-Chart',
    startStr: '7,300,000',
    targetStr: '7.3',
  },
];

/**
 * Generates an extra Master Dockmaster mission if needed beyond the 12 core missions.
 */
export function generateEndlessMission(index: number): MissionDef {
  const seeds = ['24', '37', '51', '68', '83', '19', '46', '92'];
  const sig = seeds[index % seeds.length];
  const startLead = (index % 2 === 0) ? -2 : 5;
  const shift = (index % 2 === 0) ? 5 : -6;
  const startVal = parseDecimal(formatDecimal({ sigDigits: sig, leadPower: startLead }));
  const targetVal = shiftDecimal(startVal, shift);
  return {
    id: index + 1,
    sector: 'galactic',
    sectorName: SECTOR_META.galactic.name,
    sectorColor: SECTOR_META.galactic.color,
    sectorHex: SECTOR_META.galactic.hex,
    shipName: `Apex Vessel ${index + 1}`,
    cargoName: 'Exotic Tachyon Core',
    startStr: formatDecimal(startVal),
    targetStr: formatDecimal(targetVal),
  };
}
