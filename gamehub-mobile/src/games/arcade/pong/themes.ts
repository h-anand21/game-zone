// ============================================================
// Wind-Up Hill Climb — Vehicles, Biomes & Upgrade Catalog
// ============================================================

import type {
  TrackBiome,
  TrackBiomeId,
  UpgradeKey,
  VehicleSkin,
  VehicleSkinId,
} from './types';

export const VEHICLE_SKINS: VehicleSkin[] = [
  {
    id: 'clockwork_jeep',
    name: 'Clockwork Jeep',
    tagline: 'Iconic Red Off-Roader • Spring Balanced',
    costCaps: 0,
    bodyColor: '#DC2626',
    stripeColor: '#FFFFFF',
    bumperColor: '#94A3B8',
    driverTorso: '#0D9488',
    wheelRadius: 15,
    wheelBase: 56,
    hubColor: '#EF4444',
    hasSpoiler: false,
  },
  {
    id: 'dune_baja',
    name: 'Dune Baja',
    tagline: 'Lightweight Sand Runner • Nimble Air Flips',
    costCaps: 1400,
    bodyColor: '#EAB308',
    stripeColor: '#1E293B',
    bumperColor: '#CBD5E1',
    driverTorso: '#2563EB',
    wheelRadius: 15,
    wheelBase: 54,
    hubColor: '#F59E0B',
    hasSpoiler: false,
  },
  {
    id: 'monster_crawler',
    name: 'Monster 4x4',
    tagline: 'Giant Cleat Tires • High Slope Grip',
    costCaps: 3600,
    bodyColor: '#16A34A',
    stripeColor: '#FACC15',
    bumperColor: '#64748B',
    driverTorso: '#EA580C',
    wheelRadius: 18,
    wheelBase: 60,
    hubColor: '#22C55E',
    hasSpoiler: false,
  },
  {
    id: 'rocket_buggy',
    name: 'Turbo Rover',
    tagline: 'Aero Spoiler • Max Clockwork Boost',
    costCaps: 7200,
    bodyColor: '#2563EB',
    stripeColor: '#F97316',
    bumperColor: '#E2E8F0',
    driverTorso: '#E11D48',
    wheelRadius: 16,
    wheelBase: 60,
    hubColor: '#38BDF8',
    hasSpoiler: true,
  },
];

export const TRACK_BIOMES: Record<TrackBiomeId, TrackBiome> = {
  sunny_meadow: {
    id: 'sunny_meadow',
    name: 'Sunny Meadow',
    gravity: 780,
    skyColor: '#9BD6CE',
    sunColor: '#F6B81A',
    cloudColor: '#F8F2DF',
    farHillColor: '#7CB49F',
    midHillColor: '#4D917B',
    turfColor: '#72B63B',
    soilColor: '#C16E32',
    soilSpeckColor: '#9A511D',
    inkColor: '#1E2920',
    treeTopColor: '#73B943',
  },
  sunset_canyon: {
    id: 'sunset_canyon',
    name: 'Sunset Canyon',
    gravity: 810,
    skyColor: '#FDE68A',
    sunColor: '#EA580C',
    cloudColor: '#FFF7ED',
    farHillColor: '#FDBA74',
    midHillColor: '#D97706',
    turfColor: '#84CC16',
    soilColor: '#9A3412',
    soilSpeckColor: '#7C2D12',
    inkColor: '#271710',
    treeTopColor: '#65A30D',
  },
  lunar_crater: {
    id: 'lunar_crater',
    name: 'Moon Crater',
    gravity: 510,
    skyColor: '#334155',
    sunColor: '#E2E8F0',
    cloudColor: '#64748B',
    farHillColor: '#475569',
    midHillColor: '#1E293B',
    turfColor: '#2DD4BF',
    soilColor: '#64748B',
    soilSpeckColor: '#475569',
    inkColor: '#0F172A',
    treeTopColor: '#14B8A6',
  },
};

export const UPGRADE_METADATA: {
  key: UpgradeKey;
  label: string;
  desc: string;
}[] = [
  { key: 'engine', label: 'Engine', desc: 'Top Speed & Hill Torque' },
  { key: 'suspension', label: 'Suspension', desc: 'Smooth Landings & Shock Spring' },
  { key: 'tires', label: 'Grip Tires', desc: 'Steep Climb Traction' },
  { key: 'wind', label: 'Clockwork', desc: 'Longer Wind-Up Reserve' },
];

export function getUpgradeCost(currentLevel: number): number {
  const costs = [0, 350, 950, 2100, 4200];
  return costs[currentLevel] ?? 99999;
}

export function getVehicleSkinById(id: VehicleSkinId): VehicleSkin {
  return VEHICLE_SKINS.find((v) => v.id === id) ?? VEHICLE_SKINS[0];
}
