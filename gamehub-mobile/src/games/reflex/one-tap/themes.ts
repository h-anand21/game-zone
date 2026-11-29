// ============================================================
// Rope Bottle Shot — Spotlight Galleries & Pistol Armory Skins
// Stage 1 begins in Pitch Black Void (matching screenshots)
// ============================================================

import type { GalleryThemeId, PistolSkinId, RopeBottleKind } from './types';

export interface GalleryThemeSpec {
  id: GalleryThemeId;
  label: string;
  bgDark: string;
  spotlightInner: string;
  ropeLight: string;
  ropeMid: string;
  ropeShadow: string;
  ribbonFill: string;
  ribbonEdge: string;
}

export const GALLERY_THEMES: Record<GalleryThemeId, GalleryThemeSpec> = {
  void_black: {
    id: 'void_black',
    label: 'Spotlight Void',
    bgDark: '#030305',
    spotlightInner: '#181822',
    ropeLight: '#FDE047',
    ropeMid: '#D97706',
    ropeShadow: '#78350F',
    ribbonFill: '#FACC15',
    ribbonEdge: '#CA8A04',
  },
  warehouse_beam: {
    id: 'warehouse_beam',
    label: 'Warehouse Beam',
    bgDark: '#0A0908',
    spotlightInner: '#29221A',
    ropeLight: '#FEF08A',
    ropeMid: '#CA8A04',
    ropeShadow: '#713F12',
    ribbonFill: '#FACC15',
    ribbonEdge: '#A16207',
  },
  crimson_alley: {
    id: 'crimson_alley',
    label: 'Blood Moon Void',
    bgDark: '#090305',
    spotlightInner: '#2A0B12',
    ropeLight: '#FDE047',
    ropeMid: '#EA580C',
    ropeShadow: '#7C2D12',
    ribbonFill: '#F59E0B',
    ribbonEdge: '#B45309',
  },
  cyan_underground: {
    id: 'cyan_underground',
    label: 'Cyan Underground',
    bgDark: '#020810',
    spotlightInner: '#0C2438',
    ropeLight: '#FEF08A',
    ropeMid: '#D97706',
    ropeShadow: '#78350F',
    ribbonFill: '#FACC15',
    ribbonEdge: '#CA8A04',
  },
};

export interface PistolSkinSpec {
  id: PistolSkinId;
  name: string;
  cost: number;
  slideTop: string;
  slideSide: string;
  sightGlow: string;
  gripColor: string;
}

export const PISTOL_SKINS: Record<PistolSkinId, PistolSkinSpec> = {
  matte_tactical: {
    id: 'matte_tactical',
    name: 'Tactical 9mm',
    cost: 0,
    slideTop: '#3F3F46',
    slideSide: '#18181B',
    sightGlow: '#F8FAFC',
    gripColor: '#09090B',
  },
  desert_brass: {
    id: 'desert_brass',
    name: 'Desert Brass',
    cost: 120,
    slideTop: '#F59E0B',
    slideSide: '#92400E',
    sightGlow: '#FEF08A',
    gripColor: '#451A03',
  },
  crimson_viper: {
    id: 'crimson_viper',
    name: 'Crimson Viper',
    cost: 240,
    slideTop: '#DC2626',
    slideSide: '#450A0A',
    sightGlow: '#86EFAC',
    gripColor: '#18181B',
  },
  chrome_agent: {
    id: 'chrome_agent',
    name: 'Chrome Agent',
    cost: 360,
    slideTop: '#E2E8F0',
    slideSide: '#64748B',
    sightGlow: '#38BDF8',
    gripColor: '#0F172A',
  },
};

export const ROPE_BOTTLE_COLORS: Record<
  RopeBottleKind,
  {
    body: string;
    dark: string;
    highlight: string;
    cap: string;
    shards: string[];
  }
> = {
  crimson: {
    body: '#DC2626',
    dark: '#7F1D1D',
    highlight: '#FCA5A5',
    cap: '#991B1B',
    shards: ['#EF4444', '#DC2626', '#FCA5A5'],
  },
  gold: {
    body: '#F59E0B',
    dark: '#92400E',
    highlight: '#FEF08A',
    cap: '#D97706',
    shards: ['#FACC15', '#F59E0B', '#FEF9C3'],
  },
  emerald: {
    body: '#16A34A',
    dark: '#14532D',
    highlight: '#86EFAC',
    cap: '#CA8A04',
    shards: ['#22C55E', '#15803D', '#BBF7D0'],
  },
  decoy: {
    body: '#1E293B',
    dark: '#020617',
    highlight: '#64748B',
    cap: '#EF4444',
    shards: ['#334155', '#0F172A', '#EF4444'],
  },
};
