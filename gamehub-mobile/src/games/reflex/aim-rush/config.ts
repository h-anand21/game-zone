// ============================================================
// Bottle Shoot Blitz — Registry Configuration (Aim Rush Slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const AIM_RUSH_CONFIG: GameConfig = {
  id: 'aim-rush',
  name: 'Bottle Shoot Blitz',
  category: 'reflex',
  offline: true,
  multiplayer: false,
  route: '/games/aim-rush',
  icon: '🎯',
  status: 'available',
  gameVersion: '2.0.0',
  scoreVersion: 'v2',
  validation: {
    maxScore: 999999999,
    minDuration: 2,
    maxDuration: 14400,
  },
  saveSupport: 'background',
  description:
    'Lock the tactical sniper scope on desert bottles, shatter combos & clear unlimited shooting gallery waves!',
};
