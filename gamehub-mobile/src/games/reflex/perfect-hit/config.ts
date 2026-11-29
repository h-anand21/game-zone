// ============================================================
// GameHub — Helix Jump 3D Config (Perfect Hit Slot)
// Replaces Perfect Hit while preserving /games/perfect-hit route
// ============================================================

import type { GameConfig } from '@/constants/types';

export const PERFECT_HIT_CONFIG: GameConfig = {
  id: 'perfect-hit',
  name: 'Helix Jump 3D',
  category: 'reflex',
  offline: true,
  multiplayer: false,
  route: '/games/perfect-hit',
  icon: '🌀',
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
    'Spin the 3D helix tower to drop the bouncing ball through gaps! Chain 3+ drops to unleash Fireball Smash mode across unlimited themes & levels!',
};
