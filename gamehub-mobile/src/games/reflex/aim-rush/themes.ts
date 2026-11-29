// ============================================================
// Bottle Shoot Blitz — Range Biomes & Sniper Scope/Rifle Skins
// Starts in daylight Red Rock Canyon (exact screenshot palette)
// ============================================================

import type { BottleKind, RangeThemeId, RifleSkinId } from './types';

export interface RangeThemePalette {
  id: RangeThemeId;
  label: string;
  skyColors: [string, string, string];
  cloudColor: string;
  farRidgeColor: string;
  mesaDark: string;
  mesaMid: string;
  mesaLight: string;
  groundColors: [string, string, string];
  foliageDark: string;
  foliageLight: string;
  tableTop: string;
  tableEdge: string;
  tableLegs: string;
}

export const RANGE_THEMES: Record<RangeThemeId, RangeThemePalette> = {
  canyon: {
    id: 'canyon',
    label: 'Red Rock Canyon',
    skyColors: ['#0284C7', '#38BDF8', '#BAE6FD'],
    cloudColor: '#FFFFFF',
    farRidgeColor: '#6B8FB5',
    mesaDark: '#9A3412',
    mesaMid: '#C2410C',
    mesaLight: '#EA580C',
    groundColors: ['#F59E0B', '#D97706', '#92400E'],
    foliageDark: '#166534',
    foliageLight: '#22C55E',
    tableTop: '#B45309',
    tableEdge: '#78350F',
    tableLegs: '#451A03',
  },
  sunset_mesa: {
    id: 'sunset_mesa',
    label: 'Amber Sunset Mesa',
    skyColors: ['#7C2D12', '#EA580C', '#FDE047'],
    cloudColor: '#FEF3C7',
    farRidgeColor: '#6D28D9',
    mesaDark: '#4C1D95',
    mesaMid: '#7E22CE',
    mesaLight: '#C084FC',
    groundColors: ['#D97706', '#9A3412', '#451A03'],
    foliageDark: '#14532D',
    foliageLight: '#16A34A',
    tableTop: '#92400E',
    tableEdge: '#581C87',
    tableLegs: '#3B0764',
  },
  pine_timber: {
    id: 'pine_timber',
    label: 'Pine Timber Range',
    skyColors: ['#0369A1', '#0EA5E9', '#E0F2FE'],
    cloudColor: '#F8FAFC',
    farRidgeColor: '#334155',
    mesaDark: '#14532D',
    mesaMid: '#166534',
    mesaLight: '#15803D',
    groundColors: ['#65A30D', '#4D7C0F', '#365314'],
    foliageDark: '#064E3B',
    foliageLight: '#10B981',
    tableTop: '#A16207',
    tableEdge: '#713F12',
    tableLegs: '#422006',
  },
  midnight_yard: {
    id: 'midnight_yard',
    label: 'Midnight Neon Yard',
    skyColors: ['#020617', '#0F172A', '#1E293B'],
    cloudColor: 'rgba(148, 163, 184, 0.25)',
    farRidgeColor: '#1E293B',
    mesaDark: '#0F172A',
    mesaMid: '#1E293B',
    mesaLight: '#334155',
    groundColors: ['#1E293B', '#0F172A', '#020617'],
    foliageDark: '#064E3B',
    foliageLight: '#14B8A6',
    tableTop: '#78350F',
    tableEdge: '#451A03',
    tableLegs: '#1C1917',
  },
};

export interface RifleSkinSpec {
  id: RifleSkinId;
  name: string;
  cost: number;
  scopeOuter: string;
  scopeInnerTrim: string;
  laserColor: string;
  barrelColor: string;
  barrelRail: string;
  stockWood: string;
  sleeveColor: string;
}

export const RIFLE_SKINS: Record<RifleSkinId, RifleSkinSpec> = {
  walnut_crimson: {
    id: 'walnut_crimson',
    name: 'Canyon Classic',
    cost: 0,
    scopeOuter: '#18181B',
    scopeInnerTrim: '#EF4444',
    laserColor: '#EF4444',
    barrelColor: '#27272A',
    barrelRail: '#3F3F46',
    stockWood: '#B45309',
    sleeveColor: '#4D7C0F',
  },
  shadow_ops: {
    id: 'shadow_ops',
    name: 'Shadow Carbon',
    cost: 120,
    scopeOuter: '#09090B',
    scopeInnerTrim: '#F43F5E',
    laserColor: '#FB7185',
    barrelColor: '#18181B',
    barrelRail: '#27272A',
    stockWood: '#334155',
    sleeveColor: '#1E293B',
  },
  desert_gold: {
    id: 'desert_gold',
    name: 'Desert Eagle Eye',
    cost: 240,
    scopeOuter: '#422006',
    scopeInnerTrim: '#FACC15',
    laserColor: '#22C55E',
    barrelColor: '#713F12',
    barrelRail: '#EAB308',
    stockWood: '#D97706',
    sleeveColor: '#78350F',
  },
  arctic_ice: {
    id: 'arctic_ice',
    name: 'Arctic Marksman',
    cost: 360,
    scopeOuter: '#0F172A',
    scopeInnerTrim: '#38BDF8',
    laserColor: '#38BDF8',
    barrelColor: '#475569',
    barrelRail: '#94A3B8',
    stockWood: '#E2E8F0',
    sleeveColor: '#1E3A8A',
  },
};

export const BOTTLE_PALETTES: Record<
  BottleKind,
  {
    body: string;
    dark: string;
    highlight: string;
    cap: string;
    shardColors: string[];
  }
> = {
  crimson: {
    body: '#DC2626',
    dark: '#7F1D1D',
    highlight: '#FCA5A5',
    cap: '#991B1B',
    shardColors: ['#EF4444', '#DC2626', '#FCA5A5'],
  },
  gold: {
    body: '#F59E0B',
    dark: '#92400E',
    highlight: '#FEF08A',
    cap: '#D97706',
    shardColors: ['#FACC15', '#F59E0B', '#FEF9C3'],
  },
  emerald: {
    body: '#16A34A',
    dark: '#14532D',
    highlight: '#86EFAC',
    cap: '#CA8A04',
    shardColors: ['#22C55E', '#15803D', '#BBF7D0'],
  },
  nitro: {
    body: '#EA580C',
    dark: '#7C2D12',
    highlight: '#FDBA74',
    cap: '#FACC15',
    shardColors: ['#F97316', '#EF4444', '#FDE047'],
  },
  decoy: {
    body: '#1E293B',
    dark: '#020617',
    highlight: '#64748B',
    cap: '#EF4444',
    shardColors: ['#334155', '#0F172A', '#EF4444'],
  },
};
