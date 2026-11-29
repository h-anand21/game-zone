// ============================================================
// Rope Bottle Shot — Registry Config (One Tap Slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const ONE_TAP_CONFIG: GameConfig = {
  id: 'one-tap',
  name: 'Rope Bottle Shot',
  category: 'reflex',
  offline: true,
  multiplayer: false,
  route: '/games/one-tap',
  icon: '🍾',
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
    'Time one-tap pistol shots to shatter swinging rope bottles before running out of ammo!',
};
