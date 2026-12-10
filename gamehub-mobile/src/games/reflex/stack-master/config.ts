// ============================================================
// GameHub — Tower War - Tactical Conquest Config (stack-master slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const STACK_MASTER_CONFIG: GameConfig = {
  id: 'stack-master',
  name: 'Tower War - Tactical Conquest',
  category: 'reflex',
  offline: true,
  multiplayer: false,
  route: '/games/stack-master',
  icon: '🏰',
  status: 'available',
  gameVersion: '2.0.0',
  scoreVersion: 'v2',
  validation: {
    maxScore: 999999999,
    minDuration: 2,
    maxDuration: 14400,
  },
  saveSupport: 'full',
  description:
    'Swipe to link barracks, tank factories, watchtowers & rocket batteries. Cut enemy lanes and conquer the 3D battlefield!',
};
