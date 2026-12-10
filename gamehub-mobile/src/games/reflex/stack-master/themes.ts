// ============================================================
// Tower War - Tactical Conquest — Biomes, Factions & Skins
// Screenshot-matched vivid 2.5D palettes with strict hex colors
// (zero rgba() SVG strings for 100% Android Skia safety).
// ============================================================

import type { ArmorySkinId, BiomeId, FactionId } from './types';

export interface FactionPalette {
  id: FactionId;
  label: string;
  roofTop: string;
  roofSide: string;
  roofHighlight: string;
  bodyHighlight: string;
  bodyWall: string;
  bodyShadow: string;
  laneFill: string;
  laneBorder: string;
  unitArmor: string;
  unitDark: string;
  unitCap: string;
}

export const FACTION_PALETTES: Record<FactionId, FactionPalette> = {
  blue: {
    id: 'blue',
    label: 'Blue Vanguard',
    roofTop: '#2563EB',
    roofSide: '#1D4ED8',
    roofHighlight: '#60A5FA',
    bodyHighlight: '#FFFFFF',
    bodyWall: '#E2E8F0',
    bodyShadow: '#94A3B8',
    laneFill: '#38BDF8',
    laneBorder: '#0284C7',
    unitArmor: '#2563EB',
    unitDark: '#1E3A8A',
    unitCap: '#60A5FA',
  },
  red: {
    id: 'red',
    label: 'Crimson Guard',
    roofTop: '#EF4444',
    roofSide: '#DC2626',
    roofHighlight: '#FCA5A5',
    bodyHighlight: '#FFFFFF',
    bodyWall: '#F1F5F9',
    bodyShadow: '#94A3B8',
    laneFill: '#F87171',
    laneBorder: '#B91C1C',
    unitArmor: '#EF4444',
    unitDark: '#991B1B',
    unitCap: '#FCA5A5',
  },
  green: {
    id: 'green',
    label: 'Emerald Corps',
    roofTop: '#22C55E',
    roofSide: '#16A34A',
    roofHighlight: '#86EFAC',
    bodyHighlight: '#FFFFFF',
    bodyWall: '#F1F5F9',
    bodyShadow: '#94A3B8',
    laneFill: '#4ADE80',
    laneBorder: '#15803D',
    unitArmor: '#22C55E',
    unitDark: '#14532D',
    unitCap: '#86EFAC',
  },
  yellow: {
    id: 'yellow',
    label: 'Amber Legion',
    roofTop: '#F59E0B',
    roofSide: '#D97706',
    roofHighlight: '#FDE047',
    bodyHighlight: '#FFFFFF',
    bodyWall: '#F1F5F9',
    bodyShadow: '#94A3B8',
    laneFill: '#FBBF24',
    laneBorder: '#B45309',
    unitArmor: '#F59E0B',
    unitDark: '#78350F',
    unitCap: '#FDE047',
  },
  neutral: {
    id: 'neutral',
    label: 'Neutral Outpost',
    roofTop: '#64748B',
    roofSide: '#475569',
    roofHighlight: '#94A3B8',
    bodyHighlight: '#F8FAFC',
    bodyWall: '#CBD5E1',
    bodyShadow: '#64748B',
    laneFill: '#94A3B8',
    laneBorder: '#475569',
    unitArmor: '#64748B',
    unitDark: '#334155',
    unitCap: '#CBD5E1',
  },
};

export interface BiomePalette {
  id: BiomeId;
  label: string;
  skyTop: string;
  skyBottom: string;
  dioramaGround: string;
  dioramaRim: string;
  fieldTop: string;
  fieldMid: string;
  fieldBottom: string;
  fieldAccent: string;
  hasRailTrack: boolean;
  hasPlaneShadow: boolean;
}

export const BIOME_PALETTES: Record<BiomeId, BiomePalette> = {
  forest: {
    id: 'forest',
    label: 'Forest Valley',
    skyTop: '#A16244',
    skyBottom: '#E9C89B',
    dioramaGround: '#ECCB9E',
    dioramaRim: '#C79B63',
    fieldTop: '#8CE01F',
    fieldMid: '#82D119',
    fieldBottom: '#71BA12',
    fieldAccent: '#9AEB2B',
    hasRailTrack: false,
    hasPlaneShadow: true,
  },
  desert: {
    id: 'desert',
    label: 'Desert Quarry',
    skyTop: '#C2410C',
    skyBottom: '#F59E0B',
    dioramaGround: '#FBBF24',
    dioramaRim: '#B45309',
    fieldTop: '#FEF08A',
    fieldMid: '#FDE047',
    fieldBottom: '#FACC15',
    fieldAccent: '#FEF9C3',
    hasRailTrack: true,
    hasPlaneShadow: false,
  },
  snow: {
    id: 'snow',
    label: 'Frozen Tundra',
    skyTop: '#CBD5E1',
    skyBottom: '#F8FAFC',
    dioramaGround: '#F1F5F9',
    dioramaRim: '#94A3B8',
    fieldTop: '#BAE6FD',
    fieldMid: '#7DD3FC',
    fieldBottom: '#38BDF8',
    fieldAccent: '#E0F2FE',
    hasRailTrack: false,
    hasPlaneShadow: true,
  },
  cavern: {
    id: 'cavern',
    label: 'Crystal Cavern',
    skyTop: '#2E1065',
    skyBottom: '#4C1D95',
    dioramaGround: '#3B184B',
    dioramaRim: '#1E1B4B',
    fieldTop: '#6B283A',
    fieldMid: '#581E2E',
    fieldBottom: '#421521',
    fieldAccent: '#7F2F45',
    hasRailTrack: true,
    hasPlaneShadow: false,
  },
};

export interface ArmorySkinSpec {
  id: ArmorySkinId;
  name: string;
  cost: number;
  trimTint: string;
  badgeColor: string;
  stoneTint: string;
}

export const ARMORY_SKINS: Record<ArmorySkinId, ArmorySkinSpec> = {
  classic_steel: {
    id: 'classic_steel',
    name: 'Classic Steel',
    cost: 0,
    trimTint: '#F8FAFC',
    badgeColor: '#38BDF8',
    stoneTint: '#E2E8F0',
  },
  desert_camo: {
    id: 'desert_camo',
    name: 'Sandstone Bastion',
    cost: 120,
    trimTint: '#FEF3C7',
    badgeColor: '#F59E0B',
    stoneTint: '#F5E6CA',
  },
  arctic_ops: {
    id: 'arctic_ops',
    name: 'Frost Fortress',
    cost: 220,
    trimTint: '#E0F2FE',
    badgeColor: '#38BDF8',
    stoneTint: '#DBEAFE',
  },
  obsidian_elite: {
    id: 'obsidian_elite',
    name: 'Obsidian Spec-Ops',
    cost: 350,
    trimTint: '#475569',
    badgeColor: '#A855F7',
    stoneTint: '#64748B',
  },
};
