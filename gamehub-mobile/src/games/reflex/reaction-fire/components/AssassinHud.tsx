// ============================================================
// Hunter Assassin — Tactical Stealth HUD Overlay
// Shows Level pill, Remaining Targets, Armor Hearts, Cyan Diamond
// wallet, Shop/Pause controls & Screenshot-1 Tap-to-Kill banner.
// ============================================================

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

interface AssassinHudProps {
  stageNumber: number;
  remainingTargets: number;
  totalTargets: number;
  hp: number;
  maxHp: number;
  totalGems: number;
  comboCount: number;
  alertBanner: string | null;
  showTapTutorial: boolean;
  onExit: () => void;
  onOpenLevels: () => void;
  onOpenShop: () => void;
  onOpenPause: () => void;
}

export const AssassinHud: React.FC<AssassinHudProps> = React.memo(
  ({
    stageNumber,
    remainingTargets,
    totalTargets,
    hp,
    maxHp,
    totalGems,
    comboCount,
    alertBanner,
    showTapTutorial,
    onExit,
    onOpenLevels,
    onOpenShop,
    onOpenPause,
  }) => {
    const insets = useSafeAreaInsets();
    const topPad = Math.max(12, insets.top + 8);
    const botPad = Math.max(18, insets.bottom + 12);

    return (
      <View pointerEvents="box-none" style={[styles.root, { paddingTop: topPad }]}>
        {/* Top Row: Left Ops Status & Right Gem Armory Controls */}
        <View pointerEvents="box-none" style={styles.topRow}>
          <View pointerEvents="box-none" style={styles.leftCluster}>
            <Pressable
              onPress={onExit}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="chevron-back" size={20} color="#F8FAFC" />
            </Pressable>

            <Pressable
              onPress={onOpenLevels}
              style={({ pressed }) => [styles.levelPill, pressed && styles.pressed]}
            >
              <Text style={styles.levelLabel}>LVL</Text>
              <Text style={styles.levelNum}>{stageNumber}</Text>
            </Pressable>

            <View style={styles.targetPill}>
              <MaterialCommunityIcons name="crosshairs-gps" size={16} color="#F87171" />
              <Text style={styles.targetText}>
                {remainingTargets}/{totalTargets}
              </Text>
            </View>
          </View>

          <View pointerEvents="box-none" style={styles.rightCluster}>
            <Pressable
              onPress={onOpenShop}
              style={({ pressed }) => [styles.gemPill, pressed && styles.pressed]}
            >
              <MaterialCommunityIcons name="diamond-stone" size={16} color="#38BDF8" />
              <Text style={styles.gemText}>{totalGems}</Text>
            </Pressable>

            <Pressable
              onPress={onOpenShop}
              style={({ pressed }) => [styles.shopBtn, pressed && styles.pressed]}
            >
              <MaterialCommunityIcons name="account-cowboy-hat" size={18} color="#FDE047" />
            </Pressable>

            <Pressable
              onPress={onOpenPause}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="pause" size={18} color="#F8FAFC" />
            </Pressable>
          </View>
        </View>

        {/* Second Row: Armor HP Hearts + Live Combo Badge */}
        <View pointerEvents="none" style={styles.subRow}>
          <View style={styles.heartsPill}>
            {Array.from({ length: maxHp }, (_, i) => (
              <Ionicons
                key={i}
                name={i < hp ? 'heart' : 'heart-outline'}
                size={15}
                color={i < hp ? '#EF4444' : '#64748B'}
              />
            ))}
          </View>

          {comboCount >= 2 && (
            <View style={styles.comboPill}>
              <Text style={styles.comboText}>STEALTH x{comboCount}</Text>
            </View>
          )}
        </View>

        {/* Dynamic Alert / Shield Tip Banner */}
        {alertBanner && (
          <View pointerEvents="none" style={styles.bannerWrap}>
            <View style={styles.bannerPill}>
              <Text style={styles.bannerText}>{alertBanner}</Text>
            </View>
          </View>
        )}

        {/* Stage 1 Bottom Crimson Ribbon Callout (Screenshot 1 vibe) */}
        {showTapTutorial && (
          <View
            pointerEvents="none"
            style={[styles.tutorialContainer, { bottom: botPad }]}
          >
            <View style={styles.tutorialRibbon}>
              <Text style={styles.tutorialTitle}>TAP TO KILL</Text>
              <Text style={styles.tutorialSub}>
                Tap floor to sneak • Flank Riot Shields from behind
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  }
);

AssassinHud.displayName = 'AssassinHud';

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  leftCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.84)',
    borderWidth: 1.5,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.84)',
    borderWidth: 1.5,
    borderColor: 'rgba(74, 222, 128, 0.45)',
  },
  levelLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#86EFAC',
    letterSpacing: 0.6,
  },
  levelNum: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  targetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.84)',
    borderWidth: 1.5,
    borderColor: 'rgba(248, 113, 113, 0.45)',
  },
  targetText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  gemPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.55)',
  },
  gemText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#E0F2FE',
  },
  subRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heartsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.76)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  comboPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(249, 115, 22, 0.92)',
    borderWidth: 1.5,
    borderColor: '#FDE047',
  },
  comboText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  bannerWrap: {
    marginTop: 10,
    alignItems: 'center',
  },
  bannerPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    borderWidth: 1.5,
    borderColor: '#F97316',
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FDE047',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  tutorialContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  tutorialRibbon: {
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(220, 38, 38, 0.94)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
  },
  tutorialTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  tutorialSub: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '700',
    color: '#FEE2E2',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
});
