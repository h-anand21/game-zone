// ============================================================
// Fun Race 3D — Registry Configuration (Don't Tap Wrong Slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const DONT_TAP_WRONG_CONFIG: GameConfig = {
  id: 'dont-tap-wrong',
  name: 'Fun Race 3D',
  category: 'reflex',
  offline: true,
  multiplayer: false,
  route: '/games/dont-tap-wrong',
  icon: '🏃',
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
    'Hold to sprint, release to stop! Dodge 3D skull spinners, green crushers, cannons & race rivals to the finish!',
};
