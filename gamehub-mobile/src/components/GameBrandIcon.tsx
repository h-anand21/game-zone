// ============================================================
// GameHub — Crisp Vector Brand & Category Icons
// Replaces raw system emojis across lobby, tabs, cards & screens
// with type-checked MaterialCommunityIcons & Ionicons vectors.
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { GameCategory } from '@/constants/types';

type McIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

interface IconMapping {
  name: McIconName;
  tint: string;
}

const CATEGORY_ICON_MAP: Record<GameCategory, IconMapping> = {
  brain: { name: 'brain', tint: '#8B5CF6' },
  reflex: { name: 'lightning-bolt', tint: '#F97316' },
  arcade: { name: 'controller-classic', tint: '#10B981' },
  classic: { name: 'chess-knight', tint: '#F59E0B' },
  battle: { name: 'sword-cross', tint: '#EF4444' },
  party: { name: 'party-popper', tint: '#EC4899' },
};

const GAME_ICON_MAP: Record<string, IconMapping> = {
  // Brain
  'mind-lock': { name: 'lock-open-variant', tint: '#8B5CF6' },
  'find-one': { name: 'magnify-scan', tint: '#38BDF8' },
  'reverse-mind': { name: 'swap-horizontal-circle', tint: '#A78BFA' },
  'memory-rush': { name: 'cards', tint: '#F59E0B' },
  'number-rush': { name: 'numeric', tint: '#22C55E' },
  'pattern-break': { name: 'shape', tint: '#EC4899' },
  'pattern-quest': { name: 'compass', tint: '#06B6D4' },
  'path-mind': { name: 'map-marker-path', tint: '#14B8A6' },
  'arrow-kingdom': { name: 'bow-arrow', tint: '#38BDF8' },
  // Reflex
  'aim-rush': { name: 'bullseye-arrow', tint: '#EF4444' },
  'one-tap': { name: 'gesture-tap', tint: '#F59E0B' },
  'dont-tap-wrong': { name: 'close-octagon', tint: '#FB7185' },
  'reaction-fire': { name: 'fire', tint: '#F97316' },
  'stack-master': { name: 'layers-triple', tint: '#FBBF24' },
  'perfect-hit': { name: 'orbit', tint: '#BEF264' },
  // Arcade
  snake: { name: 'snake', tint: '#A855F7' },
  pong: { name: 'chart-bubble', tint: '#F59E0B' },
  'sky-jump': { name: 'screw-machine-flat-top', tint: '#D97706' },
  'endless-runner': { name: 'flask', tint: '#38BDF8' },
  'block-puzzle': { name: 'view-grid', tint: '#F59E0B' },
  // Classic
  ludo: { name: 'dice-multiple', tint: '#22C55E' },
  'bagh-bakri': { name: 'paw', tint: '#F97316' },
  carrom: { name: 'bullseye', tint: '#EAB308' },
  'mini-chess': { name: 'chess-queen', tint: '#E2E8F0' },
  'connect-4': { name: 'dots-grid', tint: '#EF4444' },
  'memory-cards': { name: 'cards-playing', tint: '#38BDF8' },
  // Party
  'tic-tac-toe': { name: 'pound', tint: '#38BDF8' },
  'rock-paper-scissors': { name: 'hand-peace', tint: '#F472B6' },
  'air-hockey': { name: 'hockey-puck', tint: '#22D3EE' },
  'quiz-battle': { name: 'help-circle', tint: '#FBBF24' },
  'guess-the-drawing': { name: 'brush', tint: '#FB923C' },
  // Battle
  'fps-ffa': { name: 'crosshairs-gps', tint: '#EF4444' },
  'fps-tdm': { name: 'shield-sword', tint: '#3B82F6' },
  'fps-gun-game': { name: 'pistol', tint: '#F97316' },
  'fps-capture-point': { name: 'flag-checkered', tint: '#22C55E' },
  'fps-duel': { name: 'target', tint: '#FACC15' },
};

interface GameBrandIconProps {
  gameId: string;
  category: GameCategory;
  size?: number;
  containerSize?: number;
}

export const GameBrandIcon: React.FC<GameBrandIconProps> = React.memo(
  ({ gameId, category, size = 24, containerSize = 48 }) => {
    const entry = GAME_ICON_MAP[gameId] || CATEGORY_ICON_MAP[category];
    const radius = Math.round(containerSize * 0.28);

    return (
      <View
        style={[
          styles.badge,
          {
            width: containerSize,
            height: containerSize,
            borderRadius: radius,
            backgroundColor: `${entry.tint}22`,
            borderColor: `${entry.tint}55`,
          },
        ]}
      >
        <MaterialCommunityIcons name={entry.name} size={size} color={entry.tint} />
      </View>
    );
  }
);

GameBrandIcon.displayName = 'GameBrandIcon';

interface CategoryVectorIconProps {
  category: GameCategory;
  size?: number;
  color?: string;
}

export const CategoryVectorIcon: React.FC<CategoryVectorIconProps> = React.memo(
  ({ category, size = 20, color }) => {
    const entry = CATEGORY_ICON_MAP[category] || { name: 'gamepad-variant', tint: '#94A3B8' };
    return (
      <MaterialCommunityIcons
        name={entry.name}
        size={size}
        color={color || entry.tint}
      />
    );
  }
);

CategoryVectorIcon.displayName = 'CategoryVectorIcon';

export const QuickPlayIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = '#FFFFFF',
}) => <Ionicons name="game-controller" size={size} color={color} />;

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
  },
});
