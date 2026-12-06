// ============================================================
// Race Master 3D — Game Config (Preserves sky-jump Slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const SKY_JUMP_CONFIG: GameConfig = {
  id: 'sky-jump',
  name: 'Race Master 3D',
  category: 'arcade',
  offline: true,
  multiplayer: false,
  route: '/games/sky-jump',
  icon: '🏎️',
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
    'Hold to floor Nitro, drag to drift around Formula curbs, smash neon cube walls, dodge propeller arches & win 1st place!',
};
