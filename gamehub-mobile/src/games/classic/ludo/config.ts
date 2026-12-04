// ============================================================
// Shark Dodge 3D — Game Config (Preserves ludo Slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const LUDO_CONFIG: GameConfig = {
  id: 'ludo',
  name: 'Shark Dodge 3D',
  category: 'classic',
  offline: true,
  multiplayer: false,
  route: '/games/ludo',
  icon: '🚤',
  status: 'available',
  gameVersion: '2.0.0',
  scoreVersion: 'v2',
  validation: {
    maxScore: 50000,
    minDuration: 2,
    maxDuration: 1800,
  },
  saveSupport: 'background',
  description:
    'Drag across the 3D jungle river to dodge hungry sharks, weave past twin ambushes, and chase the Leaderboard!',
};
