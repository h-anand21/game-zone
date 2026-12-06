// ============================================================
// Race Master 3D — 4 Supercars, 5 Circuit Biomes & Tune-Up Curves
// ============================================================

import type {
  BiomeId,
  CarSkin,
  CarSkinId,
  CircuitBiome,
  RaceUpgradeKey,
} from './types';

export const CAR_SKINS: CarSkin[] = [
  {
    id: 'sunburst_gt',
    name: 'Sunburst GT',
    tagline: 'Signature Yellow Coupe • Balanced Cornering',
    costCash: 0,
    bodyColor: '#FACC15',
    trimColor: '#18181B',
    flameColor: '#F472B6',
    hasSpoiler: false,
    topSpeedBonus: 0,
    accelBonus: 0,
  },
  {
    id: 'azure_spoiler',
    name: 'Azure Wing GT',
    tagline: 'Cobalt Twin-Jet + Downforce Spoiler',
    costCash: 900,
    bodyColor: '#38BDF8',
    trimColor: '#0F172A',
    flameColor: '#67E8F9',
    hasSpoiler: true,
    topSpeedBonus: 14,
    accelBonus: 10,
  },
  {
    id: 'crimson_f1',
    name: 'Crimson Apex',
    tagline: 'Scarlet Interceptor • Rapid Acceleration',
    costCash: 2100,
    bodyColor: '#EF4444',
    trimColor: '#111827',
    flameColor: '#FB923C',
    hasSpoiler: true,
    topSpeedBonus: 22,
    accelBonus: 24,
  },
  {
    id: 'phantom_carbon',
    name: 'Phantom Neon',
    tagline: 'Obsidian Hypercar • Max Plasma Nitro',
    costCash: 4200,
    bodyColor: '#1E293B',
    trimColor: '#22D3EE',
    flameColor: '#A855F7',
    hasSpoiler: true,
    topSpeedBonus: 34,
    accelBonus: 32,
  },
];

export const CIRCUIT_BIOMES: Record<BiomeId, CircuitBiome> = {
  sky_circuit: {
    id: 'sky_circuit',
    name: 'Sky Circuit',
    skyTop: '#4F7DF3',
    skyHorizon: '#C4B5FD',
    roadPrimary: '#8690A2',
    roadAlt: '#7D8799',
    curbA: '#DC2626',
    curbB: '#FFFFFF',
    laneStripe: '#E2E8F0',
    sideColor: '#60A5FA',
    flameDefault: '#67E8F9',
  },
  sunset_stadium: {
    id: 'sunset_stadium',
    name: 'Sunset Stadium',
    skyTop: '#0284C7',
    skyHorizon: '#7DD3FC',
    roadPrimary: '#525866',
    roadAlt: '#4A505D',
    curbA: '#DC2626',
    curbB: '#FFFFFF',
    laneStripe: '#CBD5E1',
    sideColor: '#EAB308',
    flameDefault: '#F472B6',
  },
  cyber_neon: {
    id: 'cyber_neon',
    name: 'Cyber Neon',
    skyTop: '#2E1065',
    skyHorizon: '#9333EA',
    roadPrimary: '#6D28D9',
    roadAlt: '#5B21B6',
    curbA: '#22D3EE',
    curbB: '#F472B6',
    laneStripe: '#C084FC',
    sideColor: '#4C1D95',
    flameDefault: '#22D3EE',
  },
  canyon_piston: {
    id: 'canyon_piston',
    name: 'Desert Canyon',
    skyTop: '#3B82F6',
    skyHorizon: '#FDE68A',
    roadPrimary: '#71717A',
    roadAlt: '#63636B',
    curbA: '#F59E0B',
    curbB: '#FFFFFF',
    laneStripe: '#FACC15',
    sideColor: '#EA580C',
    flameDefault: '#FB923C',
  },
  turbo_tunnel: {
    id: 'turbo_tunnel',
    name: 'Forest & Tunnel',
    skyTop: '#2563EB',
    skyHorizon: '#93C5FD',
    roadPrimary: '#475569',
    roadAlt: '#3F4C5E',
    curbA: '#2563EB',
    curbB: '#F59E0B',
    laneStripe: '#E2E8F0',
    sideColor: '#15803D',
    flameDefault: '#A78BFA',
  },
};

export const RACE_UPGRADES: {
  key: RaceUpgradeKey;
  label: string;
  desc: string;
}[] = [
  { key: 'topSpeed', label: 'Top Speed', desc: 'Raise peak KM/H on straightaways' },
  { key: 'acceleration', label: 'Nitro Boost', desc: 'Faster off-the-line & pad surge' },
  { key: 'handling', label: 'Aero Grip', desc: 'Sharper lane weaving & drift recovery' },
];

export function getRaceUpgradeCost(level: number): number {
  const costs = [0, 350, 850, 1750, 3200];
  return costs[level] ?? 99999;
}

export function getCarSkinById(id: CarSkinId): CarSkin {
  return CAR_SKINS.find((c) => c.id === id) ?? CAR_SKINS[0];
}
