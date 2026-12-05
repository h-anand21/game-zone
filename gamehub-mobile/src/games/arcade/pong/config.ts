// ============================================================
// Wind-Up Hill Climb — Game Config (Preserves pong Slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const PONG_CONFIG: GameConfig = {
  id: 'pong',
  name: 'Wind-Up Hill Climb',
  category: 'arcade',
  offline: true,
  multiplayer: false,
  route: '/games/pong',
  icon: '🚙',
  status: 'available',
  gameVersion: '2.0.0',
  scoreVersion: 'v2',
  validation: {
    maxScore: 500000,
    minDuration: 2,
    maxDuration: 3600,
  },
  saveSupport: 'background',
  description:
    'Race a wind-up buggy with your Robot driver! Collect Golden Keys to stay wound up, pull flips, earn Bottle Caps & avoid a HEAD BONK!',
};
