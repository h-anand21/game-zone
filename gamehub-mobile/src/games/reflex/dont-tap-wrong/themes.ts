// ============================================================
// Fun Race 3D — Ocean Skies, Low-Poly Palettes & 8 Character Skins
// Matches Screenshots 1–6 (Shadow Ninja, Pink Stripe, Mummy, etc.)
// ============================================================

import type { CharacterSkinId, OceanThemeId } from './types';

export interface OceanThemePalette {
  id: OceanThemeId;
  label: string;
  skyTop: string;
  skyHorizon: string;
  seaDeep: string;
  seaMid: string;
  seaLight: string;
  deckStripeA: string;
  deckStripeB: string;
  deckSide: string;
  pillarOrange: string;
}

export const OCEAN_THEMES: Record<OceanThemeId, OceanThemePalette> = {
  tropical_cyan: {
    id: 'tropical_cyan',
    label: 'Tropical Sea',
    skyTop: '#FEF08A',
    skyHorizon: '#BAE6FD',
    seaDeep: '#0891B2',
    seaMid: '#06B6D4',
    seaLight: '#22D3EE',
    deckStripeA: '#FACC15',
    deckStripeB: '#FFFFFF',
    deckSide: '#CBD5E1',
    pillarOrange: '#F59E0B',
  },
  sunset_coral: {
    id: 'sunset_coral',
    label: 'Sunset Reef',
    skyTop: '#F97316',
    skyHorizon: '#FDE68A',
    seaDeep: '#0E7490',
    seaMid: '#14B8A6',
    seaLight: '#5EEAD4',
    deckStripeA: '#FACC15',
    deckStripeB: '#FFFBEB',
    deckSide: '#94A3B8',
    pillarOrange: '#EA580C',
  },
  twilight_lagoon: {
    id: 'twilight_lagoon',
    label: 'Twilight Bay',
    skyTop: '#1E1B4B',
    skyHorizon: '#38BDF8',
    seaDeep: '#0C4A6E',
    seaMid: '#0284C7',
    seaLight: '#38BDF8',
    deckStripeA: '#FBBF24',
    seaSideAlt: undefined as never,
    deckStripeB: '#F8FAFC',
    deckSide: '#64748B',
    pillarOrange: '#F97316',
  } as OceanThemePalette,
  candy_sky: {
    id: 'candy_sky',
    label: 'Candy Cove',
    skyTop: '#FBCFE8',
    skyHorizon: '#A5F3FC',
    seaDeep: '#0891B2',
    seaMid: '#22D3EE',
    seaLight: '#67E8F9',
    deckStripeA: '#FDE047',
    deckStripeB: '#FFFFFF',
    deckSide: '#CBD5E1',
    pillarOrange: '#FB923C',
  },
};

export interface CharacterSkinSpec {
  id: CharacterSkinId;
  name: string;
  costCoins: number;
  headColor: string;
  bodyColor: string;
  beltOrTrim: string;
  hasNinjaMask?: boolean;
  hasMummyWraps?: boolean;
  hasStar?: boolean;
  headTopCap?: string;
}

export const CHARACTER_SKINS: Record<CharacterSkinId, CharacterSkinSpec> = {
  classic_red: {
    id: 'classic_red',
    name: 'Classic Red',
    costCoins: 0,
    headColor: '#EF4444',
    bodyColor: '#DC2626',
    beltOrTrim: '#FEF08A',
  },
  pink_stripe: {
    id: 'pink_stripe',
    name: 'Sunset Runner',
    costCoins: 80,
    headColor: '#EC4899',
    bodyColor: '#F59E0B',
    beltOrTrim: '#FCE7F3',
  },
  shadow_ninja: {
    id: 'shadow_ninja',
    name: 'Shadow Ninja',
    costCoins: 150,
    headColor: '#18181B',
    bodyColor: '#09090B',
    beltOrTrim: '#EF4444',
    hasNinjaMask: true,
  },
  azure_jumper: {
    id: 'azure_jumper',
    name: 'Azure Jumper',
    costCoins: 180,
    headColor: '#0EA5E9',
    bodyColor: '#22C55E',
    beltOrTrim: '#FFFFFF',
  },
  sunburst_champ: {
    id: 'sunburst_champ',
    name: 'Sunburst Star',
    costCoins: 220,
    headColor: '#FACC15',
    bodyColor: '#2563EB',
    beltOrTrim: '#FFFFFF',
    hasStar: true,
  },
  neon_punk: {
    id: 'neon_punk',
    name: 'Neon Punk',
    costCoins: 260,
    headColor: '#EC4899',
    bodyColor: '#E11D48',
    beltOrTrim: '#38BDF8',
    headTopCap: '#06B6D4',
  },
  ancient_mummy: {
    id: 'ancient_mummy',
    name: 'Mummy Dash',
    costCoins: 300,
    headColor: '#D6D3D1',
    bodyColor: '#A8A29E',
    beltOrTrim: '#16A34A',
    hasMummyWraps: true,
  },
  golden_trophy: {
    id: 'golden_trophy',
    name: 'Gold Legend',
    costCoins: 400,
    headColor: '#FACC15',
    bodyColor: '#CA8A04',
    beltOrTrim: '#FEF9C3',
    hasStar: true,
  },
};

export const AI_RIVAL_PRESETS: {
  id: string;
  name: string;
  skinId: CharacterSkinId;
  color: string;
  accentColor: string;
  laneOffset: number;
  caution: number;
  speedScale: number;
}[] = [
  {
    id: 'bot-blue',
    name: 'Azure',
    skinId: 'azure_jumper',
    color: '#0EA5E9',
    accentColor: '#38BDF8',
    laneOffset: -14,
    caution: 0.86,
    speedScale: 1.0,
  },
  {
    id: 'bot-pink',
    name: 'Spark',
    skinId: 'pink_stripe',
    color: '#EC4899',
    accentColor: '#F472B6',
    laneOffset: 14,
    caution: 0.74,
    speedScale: 0.96,
  },
  {
    id: 'bot-green',
    name: 'Maverick',
    skinId: 'ancient_mummy',
    color: '#22C55E',
    accentColor: '#86EFAC',
    laneOffset: 4,
    caution: 0.68,
    speedScale: 0.93,
  },
];
