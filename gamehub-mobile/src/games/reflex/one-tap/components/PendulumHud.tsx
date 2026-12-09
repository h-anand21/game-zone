// ============================================================
// Rope Bottle Shot — Screenshot-Matched HUD Overlay
// Features lower-left golden swallowtail "0/8" target ribbon,
// center vertical bullet cartridge + bold crimson "X9" counter,
// and compact dark corner utility controls leaving ropes clear.
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Polygon, Path, Rect } from 'react-native-svg';
import { GALLERY_THEMES } from '../themes';
import type { GalleryThemeId } from '../types';

interface PendulumHudProps {
  stageNumber: number;
  themeId: GalleryThemeId;
  hitsScored: number;
  requiredHits: number;
  ammoRemaining: number;
  score: number;
  streak: number;
  totalCoins: number;
  shotsFired: number;
  screenHeight: number;
  onExit: () => void;
  onOpenStages: () => void;
  onOpenShop: () => void;
  onOpenPause: () => void;
}

const VerticalAmmoCartridge: React.FC = React.memo(() => (
  <Svg width={24} height={42} viewBox="0 0 24 42">
    {/* Solid metallic copper ogive bullet tip (zero gradient shaders) */}
    <Path
      d="M 6.2 15 L 6.2 11 C 6.2 6 9 2.5 12 1.2 C 15 2.5 17.8 6 17.8 11 L 17.8 15 Z"
      fill="#D97706"
      stroke="#451A03"
      strokeWidth={0.9}
    />
    <Path
      d="M 8.6 14.5 L 8.6 10.6 C 8.6 7 10.2 4.2 12 2.4 C 11 5.2 10.6 8 10.6 14.5 Z"
      fill="#FEF08A"
      opacity={0.78}
    />
    {/* Brass Shell Body */}
    <Rect
      x="5.6"
      y="14.5"
      width="12.8"
      height="21"
      rx={1}
      fill="#EAB308"
      stroke="#451A03"
      strokeWidth={0.9}
    />
    <Rect x="7.8" y="15.4" width="2.8" height="19.2" rx={0.8} fill="#FEF9C3" opacity={0.72} />
    <Rect x="15.2" y="15.4" width="2.4" height="19.2" rx={0.8} fill="#92400E" opacity={0.55} />
    {/* Extractor Groove & Base Rim */}
    <Rect x="6.8" y="35.5" width="10.4" height="2" fill="#451A03" />
    <Rect
      x="5"
      y="37.4"
      width="14"
      height="3.2"
      rx={1}
      fill="#D97706"
      stroke="#451A03"
      strokeWidth={0.8}
    />
  </Svg>
));

VerticalAmmoCartridge.displayName = 'VerticalAmmoCartridge';

export const PendulumHud: React.FC<PendulumHudProps> = React.memo(
  ({
    stageNumber,
    themeId,
    hitsScored,
    requiredHits,
    ammoRemaining,
    score,
    streak,
    totalCoins,
    shotsFired,
    screenHeight,
    onExit,
    onOpenStages,
    onOpenShop,
    onOpenPause,
  }) => {
    const insets = useSafeAreaInsets();
    const theme = GALLERY_THEMES[themeId] || GALLERY_THEMES.void_black;
    const isLowAmmo = ammoRemaining <= 2;

    return (
      <View style={styles.overlay} pointerEvents="box-none">
        {/* 1. COMPACT CORNER TOP BAR (Top-center remains open for converging rope fan) */}
        <View
          pointerEvents="box-none"
          style={[styles.topRow, { paddingTop: Math.max(10, insets.top + 4) }]}
        >
          <View style={styles.group}>
            <Pressable
              onPress={onExit}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-back" size={18} color="#F8FAFC" />
            </Pressable>

            <Pressable
              onPress={onOpenStages}
              style={({ pressed }) => [styles.stagePill, pressed && styles.pressed]}
            >
              <Text style={styles.stageText}>STAGE {stageNumber}</Text>
            </Pressable>

            <View style={styles.scoreChip} pointerEvents="none">
              <Text style={styles.scoreVal}>{score.toLocaleString()}</Text>
              {streak >= 2 && <Text style={styles.streakVal}>{streak}×</Text>}
            </View>
          </View>

          <View style={styles.group}>
            <View style={styles.coinPill} pointerEvents="none">
              <MaterialCommunityIcons name="circle-multiple" size={14} color="#FACC15" />
              <Text style={styles.coinText}>{totalCoins.toLocaleString()}</Text>
            </View>

            <Pressable
              onPress={onOpenShop}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="color-palette-outline" size={18} color="#F8FAFC" />
            </Pressable>

            <Pressable
              onPress={onOpenPause}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="settings-outline" size={18} color="#F8FAFC" />
            </Pressable>
          </View>
        </View>

        {/* 2. AMMO COUNTER ABOVE PISTOL ("Bullet + X9" centered in void pocket) */}
        <View
          pointerEvents="none"
          style={[styles.ammoAnchor, { top: Math.round(screenHeight * 0.56) }]}
        >
          <VerticalAmmoCartridge />
          <Text style={[styles.ammoCountText, isLowAmmo && styles.ammoLow]}>
            X{ammoRemaining}
          </Text>
        </View>

        {/* 3. LOWER-LEFT GOLDEN SWALLOWTAIL RIBBON ("0/8" beside pistol barrel) */}
        <View
          pointerEvents="none"
          style={[
            styles.ribbonWrap,
            { top: Math.round(screenHeight * 0.64) },
          ]}
        >
          <Svg width={116} height={48} viewBox="0 0 116 48">
            <Polygon
              points="0,2 112,2 91,24 112,46 0,46"
              fill={theme.ribbonFill}
              stroke={theme.ribbonEdge}
              strokeWidth={1.6}
            />
          </Svg>
          <View style={styles.ribbonTextWrap}>
            <Text style={styles.ribbonText}>
              {hitsScored}/{requiredHits}
            </Text>
          </View>
        </View>

        {/* 4. STAGE 1 ONBOARDING HINT (Clear bottom margin, never overlaps bottles/ropes) */}
        {stageNumber === 1 && shotsFired === 0 && (
          <View
            pointerEvents="none"
            style={[styles.hintWrap, { bottom: Math.max(20, insets.bottom + 14) }]}
          >
            <View style={styles.hintPill}>
              <Text style={styles.hintText}>Tap Anywhere When Bottle Enters Crosshair</Text>
            </View>
          </View>
        )}
      </View>
    );
  }
);

PendulumHud.displayName = 'PendulumHud';

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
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
    backgroundColor: 'rgba(20, 20, 24, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stagePill: {
    backgroundColor: 'rgba(20, 20, 24, 0.88)',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(250, 204, 21, 0.45)',
  },
  stageText: {
    color: '#FEF9C3',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  scoreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(20, 20, 24, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  scoreVal: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  streakVal: {
    color: '#FACC15',
    fontSize: 11.5,
    fontWeight: '900',
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(20, 20, 24, 0.88)',
    paddingHorizontal: 8,
    paddingVertical: 5.5,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(250, 204, 21, 0.4)',
  },
  coinText: {
    color: '#FEF9C3',
    fontSize: 11.5,
    fontWeight: '800',
  },
  ammoAnchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ammoCountText: {
    color: '#DC2626',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 1,
    textShadowColor: '#000000',
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 3,
  },
  ammoLow: {
    color: '#EF4444',
  },
  ribbonWrap: {
    position: 'absolute',
    left: 0,
    width: 116,
    height: 48,
    justifyContent: 'center',
  },
  ribbonTextWrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 92,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ribbonText: {
    color: '#DC2626',
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 0.5,
    textShadowColor: '#450A0A',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  hintWrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  hintPill: {
    backgroundColor: 'rgba(20, 20, 24, 0.88)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(250, 204, 21, 0.45)',
  },
  hintText: {
    color: '#FEF9C3',
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.94 }],
  },
});
