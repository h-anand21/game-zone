// ============================================================
// Tower War - Tactical Conquest — Battlefield HUD Overlay
// Screenshot-matched live multi-faction territory bar, quick
// restart & stage pill, X1/X2/X3 speed button, and bottom
// tactical Missile Strike + Shield Dome command buttons.
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { BattleSpeed, FactionId } from '../types';

export interface TerritoryShareSegment {
  faction: Exclude<FactionId, 'neutral'>;
  share: number;
  color: string;
}

interface TowerWarHudProps {
  stageNumber: number;
  stageTitle: string;
  shares: TerritoryShareSegment[];
  totalCoins: number;
  speed: BattleSpeed;
  missileCharges: number;
  shieldCharges: number;
  targetingMissile: boolean;
  showTutorialHint: boolean;
  onExit: () => void;
  onRestart: () => void;
  onOpenStages: () => void;
  onOpenShop: () => void;
  onOpenPause: () => void;
  onToggleSpeed: () => void;
  onToggleMissile: () => void;
  onActivateShield: () => void;
}

export const TowerWarHud: React.FC<TowerWarHudProps> = React.memo(
  ({
    stageNumber,
    stageTitle,
    shares,
    totalCoins,
    speed,
    missileCharges,
    shieldCharges,
    targetingMissile,
    showTutorialHint,
    onExit,
    onRestart,
    onOpenStages,
    onOpenShop,
    onOpenPause,
    onToggleSpeed,
    onToggleMissile,
    onActivateShield,
  }) => {
    const insets = useSafeAreaInsets();

    return (
      <View style={styles.overlay} pointerEvents="box-none">
        {/* 1. TOP TACTICAL HEADER + MULTI-FACTION DOMINANCE BAR */}
        <View
          pointerEvents="box-none"
          style={[styles.topWrap, { paddingTop: Math.max(8, insets.top + 4) }]}
        >
          <View style={styles.topRow} pointerEvents="box-none">
            <View style={styles.group}>
              <Pressable
                onPress={onExit}
                hitSlop={8}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              >
                <Ionicons name="arrow-back" size={18} color="#F8FAFC" />
              </Pressable>

              <Pressable
                onPress={onRestart}
                hitSlop={8}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              >
                <Ionicons name="refresh" size={18} color="#F8FAFC" />
              </Pressable>

              <Pressable
                onPress={onOpenStages}
                style={({ pressed }) => [styles.stagePill, pressed && styles.pressed]}
              >
                <Text style={styles.stageText}>STAGE {stageNumber}</Text>
              </Pressable>
            </View>

            <View style={styles.group}>
              <View style={styles.coinPill} pointerEvents="none">
                <MaterialCommunityIcons name="circle-multiple" size={14} color="#FACC15" />
                <Text style={styles.coinText}>{totalCoins.toLocaleString()}</Text>
              </View>

              <Pressable
                onPress={onOpenShop}
                hitSlop={8}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              >
                <MaterialCommunityIcons name="shield-star" size={18} color="#38BDF8" />
              </Pressable>

              <Pressable
                onPress={onOpenPause}
                hitSlop={8}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              >
                <Ionicons name="settings-outline" size={18} color="#F8FAFC" />
              </Pressable>
            </View>
          </View>

          {/* Centered Territory Progress Tug-of-War Bar (Matches Screenshot 6) */}
          <View style={styles.territoryRow} pointerEvents="none">
            <Text style={styles.sectorName}>{stageTitle.toUpperCase()}</Text>
            <View style={styles.territoryTrack}>
              {shares.map((seg) => (
                <View
                  key={seg.faction}
                  style={[
                    styles.territorySegment,
                    { flex: Math.max(0.03, seg.share), backgroundColor: seg.color },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>

        {/* 2. TARGETING PROMPT OR STAGE 1 SWIPE HINT */}
        {targetingMissile ? (
          <View
            pointerEvents="none"
            style={[styles.hintWrap, { bottom: Math.max(82, insets.bottom + 74) }]}
          >
            <View style={[styles.hintPill, styles.targetHintPill]}>
              <Text style={styles.hintText}>Tap Any Enemy Tower or Wave to Strike!</Text>
            </View>
          </View>
        ) : (
          showTutorialHint && (
            <View
              pointerEvents="none"
              style={[styles.hintWrap, { bottom: Math.max(82, insets.bottom + 74) }]}
            >
              <View style={styles.hintPill}>
                <Text style={styles.hintText}>
                  Drag Blue Tower to Capture • Swipe Lane to Cut
                </Text>
              </View>
            </View>
          )
        )}

        {/* 3. BOTTOM COMMAND DECK (Missile Barrage + Shield Dome + Speed X1/X2/X3) */}
        <View
          pointerEvents="box-none"
          style={[styles.bottomBar, { paddingBottom: Math.max(12, insets.bottom + 8) }]}
        >
          <View style={styles.powersGroup}>
            <Pressable
              onPress={onToggleMissile}
              disabled={missileCharges <= 0}
              style={({ pressed }) => [
                styles.powerBtn,
                targetingMissile && styles.powerBtnActive,
                missileCharges <= 0 && styles.powerBtnDisabled,
                pressed && styles.pressed,
              ]}
            >
              <MaterialCommunityIcons
                name="rocket-launch"
                size={18}
                color={targetingMissile ? '#FEF08A' : '#F97316'}
              />
              <Text style={styles.powerLabel}>BARRAGE</Text>
              <View style={styles.badgeCircle}>
                <Text style={styles.badgeText}>{missileCharges}</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={onActivateShield}
              disabled={shieldCharges <= 0}
              style={({ pressed }) => [
                styles.powerBtn,
                shieldCharges <= 0 && styles.powerBtnDisabled,
                pressed && styles.pressed,
              ]}
            >
              <MaterialCommunityIcons name="shield-check" size={18} color="#38BDF8" />
              <Text style={styles.powerLabel}>SHIELD</Text>
              <View style={styles.badgeCircle}>
                <Text style={styles.badgeText}>{shieldCharges}</Text>
              </View>
            </Pressable>
          </View>

          <Pressable
            onPress={onToggleSpeed}
            style={({ pressed }) => [
              styles.speedBtn,
              speed > 1 && styles.speedBtnFast,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.speedText}>X{speed}</Text>
          </Pressable>
        </View>
      </View>
    );
  }
);

TowerWarHud.displayName = 'TowerWarHud';

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  topWrap: {
    paddingHorizontal: 12,
    gap: 7,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  circleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15, 23, 42, 0.86)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stagePill: {
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.5)',
  },
  stageText: {
    color: '#F8FAFC',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.45)',
  },
  coinText: {
    color: '#FEF9C3',
    fontSize: 12,
    fontWeight: '800',
  },
  territoryRow: {
    alignItems: 'center',
    gap: 3,
  },
  sectorName: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
    textShadowColor: '#0F172A',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  territoryTrack: {
    width: '68%',
    maxWidth: 260,
    height: 14,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  territorySegment: {
    height: '100%',
  },
  hintWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  hintPill: {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.55)',
  },
  targetHintPill: {
    borderColor: '#F97316',
  },
  hintText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
  },
  bottomBar: {
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  powersGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  powerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  powerBtnActive: {
    backgroundColor: '#7C2D12',
    borderColor: '#FACC15',
  },
  powerBtnDisabled: {
    opacity: 0.45,
  },
  powerLabel: {
    color: '#F8FAFC',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  badgeCircle: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
  },
  speedBtn: {
    minWidth: 52,
    height: 40,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  speedBtnFast: {
    backgroundColor: '#2563EB',
    borderColor: '#93C5FD',
  },
  speedText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.95 }],
  },
});
