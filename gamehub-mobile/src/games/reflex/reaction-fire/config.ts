// ============================================================
// Hunter Assassin — Game Config (Preserves reaction-fire Slot)
// ============================================================

import type { GameConfig } from '@/constants/types';

export const REACTION_FIRE_CONFIG: GameConfig = {
  id: 'reaction-fire',
  name: 'Hunter Assassin',
  category: 'reflex',
  offline: true,
  multiplayer: false,
  route: '/games/reaction-fire',
  icon: '🗡️',
  status: 'available',
  gameVersion: '2.0.0',
  scoreVersion: 'v2',
  validation: {
    maxScore: 500000,
    minDuration: 2,
    maxDuration: 600,
  },
  saveSupport: 'background',
  description:
    'Infiltrate 2.5D warehouses! Tap to sneak around flashlight cones, flank Riot Shields, and eliminate all targets for Diamond loot.',
};
