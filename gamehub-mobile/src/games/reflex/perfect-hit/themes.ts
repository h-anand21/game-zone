// ============================================================
// Helix Jump 3D — 5 Screenshot-Matched Themes & 6 Ball Skins
// ============================================================

import type { BallSkinConfig, BallSkinId, HelixThemeConfig, HelixThemeId } from './types';

export const HELIX_THEMES: Record<HelixThemeId, HelixThemeConfig> = {
  // 1. Watermelon Splash (Screenshot 1)
  watermelon: {
    id: 'watermelon',
    name: 'Watermelon Splash',
    bgGradient: ['#0D76B8', '#08538B'],
    columnLight: '#FFFFFF',
    columnMid: '#EDEAE4',
    columnDark: '#C8C1B8',
    safeTop: '#EE333E',
    safeSide: '#15803D',
    safeRim: '#F8FAFC',
    dangerTop: '#14532D',
    dangerSide: '#052E16',
    confettiColors: ['#4ADE80', '#22C55E', '#1E293B'],
    splashColor: '#4ADE80',
    isWatermelon: true,
  },
  // 2. Violet & Magenta Hazard Spikes (Screenshot 2)
  violet_spike: {
    id: 'violet_spike',
    name: 'Violet Spikes',
    bgGradient: ['#7384F2', '#5265DF'],
    columnLight: '#FFE6CE',
    columnMid: '#ECC1A1',
    columnDark: '#C69676',
    safeTop: '#7E22CE',
    safeSide: '#581C87',
    safeRim: '#A855F7',
    dangerTop: '#EC4899',
    dangerSide: '#9D174D',
    confettiColors: ['#EC4899', '#A855F7', '#FDE047'],
    splashColor: '#EF4444',
    hasDangerSpikes: true,
  },
  // 3. Crimson & Ivory Fast (Screenshot 3)
  crimson_white: {
    id: 'crimson_white',
    name: 'Crimson Fast',
    bgGradient: ['#3074BA', '#1E528E'],
    columnLight: '#F3DFC4',
    columnMid: '#D8B78E',
    columnDark: '#AE8961',
    safeTop: '#F8FAFC',
    safeSide: '#CBD5E1',
    safeRim: '#FFFFFF',
    dangerTop: '#EF4444',
    dangerSide: '#991B1B',
    confettiColors: ['#F87171', '#FFFFFF', '#FACC15'],
    splashColor: '#EF4444',
    hasDangerSpikes: true,
  },
  // 4. Sunset Citrus
  sunset_citrus: {
    id: 'sunset_citrus',
    name: 'Sunset Citrus',
    bgGradient: ['#0F766E', '#0B4F4A'],
    columnLight: '#FEF3C7',
    columnMid: '#FDE68A',
    columnDark: '#D97706',
    safeTop: '#F59E0B',
    safeSide: '#B45309',
    safeRim: '#FEF08A',
    dangerTop: '#451A03',
    dangerSide: '#270E02',
    confettiColors: ['#FDE047', '#F97316', '#34D399'],
    splashColor: '#F59E0B',
    hasDangerSpikes: true,
  },
  // 5. Mint Candy
  mint_candy: {
    id: 'mint_candy',
    name: 'Mint Candy',
    bgGradient: ['#0284C7', '#0369A1'],
    columnLight: '#FFFFFF',
    columnMid: '#E2E8F0',
    columnDark: '#94A3B8',
    safeTop: '#10B981',
    safeSide: '#047857',
    safeRim: '#A7F3D0',
    dangerTop: '#F43F5E',
    dangerSide: '#9F1239',
    confettiColors: ['#6EE7B7', '#FB7185', '#FEF08A'],
    splashColor: '#10B981',
    hasDangerSpikes: true,
  },
};

export const THEME_ROTATION_ORDER: HelixThemeId[] = [
  'watermelon',
  'violet_spike',
  'crimson_white',
  'sunset_citrus',
  'mint_candy',
];

export const BALL_SKINS: Record<BallSkinId, BallSkinConfig> = {
  watermelon: {
    id: 'watermelon',
    name: 'Watermelon',
    cost: 0,
    primary: '#22C55E',
    highlight: '#86EFAC',
    shadow: '#14532D',
    splashColor: '#22C55E',
  },
  eyeball: {
    id: 'eyeball',
    name: 'Spooky Eye',
    cost: 100,
    primary: '#F8FAFC',
    highlight: '#FFFFFF',
    shadow: '#94A3B8',
    splashColor: '#EF4444',
  },
  crimson_cube: {
    id: 'crimson_cube',
    name: 'Blaze Red',
    cost: 220,
    primary: '#EF4444',
    highlight: '#FCA5A5',
    shadow: '#7F1D1D',
    splashColor: '#EF4444',
  },
  emerald: {
    id: 'emerald',
    name: 'Jade Drop',
    cost: 350,
    primary: '#10B981',
    highlight: '#A7F3D0',
    shadow: '#065F46',
    splashColor: '#10B981',
  },
  gold_star: {
    id: 'gold_star',
    name: 'Golden Orb',
    cost: 550,
    primary: '#F59E0B',
    highlight: '#FEF08A',
    shadow: '#92400E',
    splashColor: '#FACC15',
  },
  prism: {
    id: 'prism',
    name: 'Candy Core',
    cost: 800,
    primary: '#06B6D4',
    highlight: '#CFFAFE',
    shadow: '#155E75',
    splashColor: '#38BDF8',
  },
};

export const ALL_BALL_SKIN_IDS: BallSkinId[] = [
  'watermelon',
  'eyeball',
  'crimson_cube',
  'emerald',
  'gold_star',
  'prism',
];
