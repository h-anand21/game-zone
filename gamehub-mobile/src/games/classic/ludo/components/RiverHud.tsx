// ============================================================
// Shark Dodge 3D — Reference Video/Screenshot Tactical HUD
// Exact frosted DODGED | BEST card, top-left close control,
// center "<- O -> Drag to dodge sharks" onboarding capsule &
// bottom Boat Hangar / Leaderboard dock.
// ============================================================

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { RiverGameState } from '../types';

interface RiverHudProps {
  status: RiverGameState['status'];
  dodged: number;
  bestScore: number;
  totalCoins: number;
  hasShield: boolean;
  onExit: () => void;
  onOpenPause: () => void;
  onOpenHangar: () => void;
  onOpenLeaderboard: () => void;
}

export const RiverHud: React.FC<RiverHudProps> = React.memo(
  ({
    status,
    dodged,
    bestScore,
    totalCoins,
    hasShield,
    onExit,
    onOpenPause,
    onOpenHangar,
    onOpenLeaderboard,
  }) => {
    const insets = useSafeAreaInsets();
    const topPad = Math.max(14, insets.top + 8);
    const botPad = Math.max(16, insets.bottom + 10);

    return (
      <View pointerEvents="box-none" style={[styles.root, { paddingTop: topPad }]}>
        {/* Top Row: Left X + Pause, Right Frosted DODGED | BEST Card */}
        <View pointerEvents="box-none" style={styles.topRow}>
          <View pointerEvents="box-none" style={styles.leftActions}>
            <Pressable
              onPress={onExit}
              hitSlop={10}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </Pressable>

            {status === 'playing' && (
              <Pressable
                onPress={onOpenPause}
                hitSlop={8}
                style={({ pressed }) => [styles.pausePill, pressed && styles.pressed]}
              >
                <Ionicons name="pause" size={16} color="#FFFFFF" />
              </Pressable>
            )}

            {hasShield && (
              <View style={styles.shieldChip}>
                <MaterialCommunityIcons name="shield-check" size={15} color="#22D3EE" />
                <Text style={styles.shieldText}>SHIELD</Text>
              </View>
            )}
          </View>

          {/* Reference Screenshot Exact Frosted DODGED | BEST Scoreboard */}
          <View pointerEvents="none" style={styles.scoreCard}>
            <View style={styles.scoreCol}>
              <Text style={styles.scoreLabel}>DODGED</Text>
              <Text style={styles.scoreValue}>{dodged}</Text>
            </View>
            <View style={styles.cardDivider} />
            <View style={styles.scoreCol}>
              <Text style={styles.scoreLabel}>BEST</Text>
              <Text style={[styles.scoreValue, styles.bestValue]}>{bestScore}</Text>
            </View>
          </View>
        </View>

        {/* Center Onboarding Capsule ("<- O -> Drag to dodge sharks") matching 00:00 */}
        {status === 'ready' && (
          <View pointerEvents="none" style={styles.centerPromptWrap}>
            <View style={styles.dragCapsule}>
              <View style={styles.sliderGraphic}>
                <Ionicons name="arrow-back" size={16} color="#E2E8F0" />
                <View style={styles.sliderLine} />
                <View style={styles.sliderThumb} />
                <View style={styles.sliderLine} />
                <Ionicons name="arrow-forward" size={16} color="#E2E8F0" />
              </View>
              <Text style={styles.dragLabel}>Drag to dodge sharks</Text>
            </View>
          </View>
        )}

        {/* Bottom Dock: Hangar Medallion + Coins + Trophy Leaderboard */}
        <View
          pointerEvents="box-none"
          style={[styles.bottomBar, { bottom: botPad }]}
        >
          <Pressable
            onPress={onOpenHangar}
            style={({ pressed }) => [styles.coinBtn, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="sail-boat" size={19} color="#FDE047" />
            <Text style={styles.dockBtnText}>Boats ({totalCoins})</Text>
          </Pressable>

          <Pressable
            onPress={onOpenLeaderboard}
            style={({ pressed }) => [styles.leaderBtn, pressed && styles.pressed]}
          >
            <Ionicons name="trophy-outline" size={18} color="#FFFFFF" />
            <Text style={styles.dockBtnText}>Leaderboard</Text>
          </Pressable>
        </View>
      </View>
    );
  }
);

RiverHud.displayName = 'RiverHud';

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(2, 44, 34, 0.35)',
  },
  pausePill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 44, 42, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  shieldChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(8, 51, 68, 0.85)',
    borderWidth: 1,
    borderColor: '#22D3EE',
  },
  shieldText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#CFFAFE',
    letterSpacing: 0.6,
  },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 40, 38, 0.76)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  scoreCol: {
    alignItems: 'center',
    minWidth: 74,
  },
  cardDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    marginHorizontal: 8,
  },
  scoreLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D1D5DB',
    letterSpacing: 0.9,
  },
  scoreValue: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 35,
  },
  bestValue: {
    color: '#E9C46A',
  },
  centerPromptWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '39%',
    alignItems: 'center',
  },
  dragCapsule: {
    backgroundColor: 'rgba(6, 40, 38, 0.84)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 26,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 8,
  },
  sliderGraphic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sliderLine: {
    width: 16,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  sliderThumb: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#FB923C',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  dragLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    letterSpacing: 0.2,
  },
  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(6, 40, 38, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.38)',
  },
  leaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(6, 40, 38, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  dockBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
});
