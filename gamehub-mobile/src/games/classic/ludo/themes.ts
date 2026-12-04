// ============================================================
// Shark Dodge 3D — 3D Boat Skins & River Jungle Biomes
// ============================================================

import type { BoatSkin, BoatSkinId, RiverTheme, RiverThemeId } from './types';

export const BOAT_SKINS: BoatSkin[] = [
  {
    id: 'coral_cruiser',
    name: 'Coral Cruiser',
    tagline: 'Classic Jungle Speedboat • Balanced Handling',
    costCoins: 0,
    hullColor: '#FEF3C7',
    deckShadow: '#D97706',
    bowColor: '#EA580C',
    stripeColor: '#FB923C',
    vestColor: '#F97316',
    agilityMult: 1.0,
    coinBonusMult: 1.0,
    startsWithShield: false,
  },
  {
    id: 'aqua_hydro',
    name: 'Aqua Hydro',
    tagline: 'Hydroplane Twin-Fin • +18% Sharp Steering',
    costCoins: 110,
    hullColor: '#ECFEFF',
    deckShadow: '#0891B2',
    bowColor: '#0284C7',
    stripeColor: '#38BDF8',
    vestColor: '#FACC15',
    agilityMult: 1.18,
    coinBonusMult: 1.0,
    startsWithShield: false,
  },
  {
    id: 'crimson_raider',
    name: 'Crimson Raider',
    tagline: 'Racing Outlaw • +25% Bonus Coins',
    costCoins: 240,
    hullColor: '#FFE4E6',
    deckShadow: '#9F1239',
    bowColor: '#E11D48',
    stripeColor: '#FACC15',
    vestColor: '#FFFFFF',
    agilityMult: 1.08,
    coinBonusMult: 1.25,
    startsWithShield: false,
  },
  {
    id: 'obsidian_jet',
    name: 'Obsidian Jet',
    tagline: 'Armored Stealth Hull • 1-Hit Wave Shield',
    costCoins: 420,
    hullColor: '#334155',
    deckShadow: '#0F172A',
    bowColor: '#06B6D4',
    stripeColor: '#22D3EE',
    vestColor: '#38BDF8',
    agilityMult: 1.15,
    coinBonusMult: 1.2,
    startsWithShield: true,
  },
];

export const RIVER_THEMES: Record<RiverThemeId, RiverTheme> = {
  emerald_jungle: {
    id: 'emerald_jungle',
    name: 'Emerald Jungle',
    waterTop: '#0D7F75',
    waterMid: '#0A6C64',
    waterBot: '#07524C',
    causticColor: '#5EEAD4',
    sparkleColor: '#CCFBF1',
    foliageLight: '#84CC16',
    foliageMid: '#22C55E',
    foliageDark: '#15803D',
    bankShadow: '#053B36',
  },
  sunset_canyon: {
    id: 'sunset_canyon',
    name: 'Sunset Lagoon',
    waterTop: '#0F766E',
    waterMid: '#0D5E59',
    waterBot: '#094340',
    causticColor: '#FDE68A',
    sparkleColor: '#FEF3C7',
    foliageLight: '#EAB308',
    foliageMid: '#65A30D',
    foliageDark: '#365314',
    bankShadow: '#042F2E',
  },
  neon_bayou: {
    id: 'neon_bayou',
    name: 'Midnight Bayou',
    waterTop: '#0F2942',
    waterMid: '#0C1E35',
    waterBot: '#081326',
    causticColor: '#38BDF8',
    sparkleColor: '#BAE6FD',
    foliageLight: '#34D399',
    foliageMid: '#059669',
    foliageDark: '#064E3B',
    bankShadow: '#020617',
  },
};

export function getBoatSkinById(id: BoatSkinId): BoatSkin {
  return BOAT_SKINS.find((b) => b.id === id) ?? BOAT_SKINS[0];
}
