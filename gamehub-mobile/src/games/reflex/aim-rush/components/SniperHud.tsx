// ============================================================
// Bottle Shoot Blitz — Armored Chamfered Wing HUD & Ruby Trigger
// Exact screenshot geometry: diagonal hex gunmetal & crimson wing
// chassis framing the circular radar core ("5/5 | Core | TIME: 12S")
// + glossy ruby cartridge trigger in bottom-right thumb zone.
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  Circle,
  Rect,
  Polygon,
  Path,
  Line,
  G,
} from 'react-native-svg';

interface SniperHudProps {
  stageNumber: number;
  remainingBottles: number;
  totalBottles: number;
  timeRemainingSec: number;
  score: number;
  streak: number;
  totalCoins: number;
  shotsFired: number;
  onShoot: () => void;
  onExit: () => void;
  onOpenStages: () => void;
  onOpenShop: () => void;
  onOpenPause: () => void;
}

const WING_BAR_W = 304;
const WING_BAR_H = 62;

const BulletFireButton: React.FC<{ onPressIn: () => void }> = React.memo(({ onPressIn }) => (
  <Pressable
    onPressIn={onPressIn}
    hitSlop={10}
    style={({ pressed }) => [
      styles.fireButtonWrap,
      pressed && styles.fireButtonPressed,
    ]}
  >
    <Svg width={90} height={90} viewBox="0 0 90 90">
      <Defs>
        <RadialGradient id="bf-ruby" cx="38%" cy="32%" r="68%">
          <Stop offset="0%" stopColor="#FECACA" />
          <Stop offset="32%" stopColor="#EF4444" />
          <Stop offset="80%" stopColor="#B91C1C" />
          <Stop offset="100%" stopColor="#7F1D1D" />
        </RadialGradient>
        <SvgLinearGradient id="bf-metal" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="55%" stopColor="#CBD5E1" />
          <Stop offset="100%" stopColor="#64748B" />
        </SvgLinearGradient>
      </Defs>

      {/* Outer translucent rim halo + 4 tactical cross notches */}
      <Circle
        cx="45"
        cy="45"
        r="41.5"
        fill="#B91C1C"
        fillOpacity={0.24}
        stroke="#FFFFFF"
        strokeOpacity={0.72}
        strokeWidth={1.8}
      />
      <Line x1="45" y1="1.5" x2="45" y2="7.5" stroke="#FCA5A5" strokeWidth={2.6} strokeLinecap="round" />
      <Line x1="45" y1="82.5" x2="45" y2="88.5" stroke="#FCA5A5" strokeWidth={2.6} strokeLinecap="round" />
      <Line x1="1.5" y1="45" x2="7.5" y2="45" stroke="#FCA5A5" strokeWidth={2.6} strokeLinecap="round" />
      <Line x1="82.5" y1="45" x2="88.5" y2="45" stroke="#FCA5A5" strokeWidth={2.6} strokeLinecap="round" />

      {/* Glossy Ruby Crystal Dome */}
      <Circle
        cx="45"
        cy="45"
        r="34"
        fill="url(#bf-ruby)"
        stroke="#450A0A"
        strokeWidth={2.2}
      />
      <Circle
        cx="45"
        cy="45"
        r="30.5"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.22}
        strokeWidth={1.2}
      />

      {/* Glossy Crystal Crescent Reflection */}
      <Path
        d="M 22 31 A 25 25 0 0 1 60 19"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.7}
        strokeWidth={3.4}
        strokeLinecap="round"
      />

      {/* 3D Tilted Metallic Bullet Cartridge Silhouette */}
      <G transform="translate(45, 45) rotate(42)">
        <Path
          d="M -5.8 14 L -5.8 -3 C -5.8 -10 -3 -16.5 0 -20 C 3 -16.5 5.8 -10 5.8 -3 L 5.8 14 Z"
          fill="url(#bf-metal)"
          stroke="#450A0A"
          strokeWidth={1}
        />
        <Rect x="-3" y="-12" width="1.8" height="23" fill="#FFFFFF" opacity={0.65} />
        <Rect x="-6.4" y="15.5" width="12.8" height="3.8" rx={1} fill="#E2E8F0" stroke="#450A0A" strokeWidth={0.8} />
      </G>
    </Svg>
  </Pressable>
));

BulletFireButton.displayName = 'BulletFireButton';

export const SniperHud: React.FC<SniperHudProps> = React.memo(
  ({
    stageNumber,
    remainingBottles,
    totalBottles,
    timeRemainingSec,
    score,
    streak,
    totalCoins,
    shotsFired,
    onShoot,
    onExit,
    onOpenStages,
    onOpenShop,
    onOpenPause,
  }) => {
    const insets = useSafeAreaInsets();
    const isUrgent = timeRemainingSec <= 4;

    return (
      <View style={styles.overlay} pointerEvents="box-none">
        {/* 1. COMPACT TOP ACTION BAR */}
        <View
          pointerEvents="box-none"
          style={[styles.topActionRow, { paddingTop: Math.max(10, insets.top + 4) }]}
        >
          <View style={styles.rowGroup}>
            <Pressable
              onPress={onExit}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-back" size={18} color="#F8FAFC" />
            </Pressable>

            <Pressable
              onPress={onOpenStages}
              style={({ pressed }) => [styles.stageChip, pressed && styles.pressed]}
            >
              <Text style={styles.stageChipText}>STAGE {stageNumber}</Text>
            </Pressable>
          </View>

          <View style={styles.rowGroup}>
            <View style={styles.coinChip} pointerEvents="none">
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

        {/* 2. SCULPTED HEX-CHAMFERED WING BAR HUD ("5/5" | RADAR | "TIME: 12S") */}
        <View pointerEvents="box-none" style={styles.wingBarOuter}>
          <View style={styles.wingBarFrame}>
            <Svg width={WING_BAR_W} height={WING_BAR_H} viewBox={`0 0 ${WING_BAR_W} ${WING_BAR_H}`}>
              <Defs>
                <SvgLinearGradient id="wb-steel" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#27272A" />
                  <Stop offset="45%" stopColor="#121216" />
                  <Stop offset="100%" stopColor="#09090B" />
                </SvgLinearGradient>
                <SvgLinearGradient id="wb-urgent" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#7F1D1D" />
                  <Stop offset="100%" stopColor="#450A0A" />
                </SvgLinearGradient>
                <RadialGradient id="hud-core" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor="#EF4444" />
                  <Stop offset="48%" stopColor="#991B1B" />
                  <Stop offset="100%" stopColor="#09090B" />
                </RadialGradient>
              </Defs>

              {/* Left Chamfered Armored Wing Plate */}
              <Polygon
                points="10,14 128,14 128,48 10,48 2,40 2,22"
                fill="url(#wb-steel)"
                stroke="#DC2626"
                strokeWidth={2}
              />
              <Line x1="14" y1="18" x2="112" y2="18" stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={1} />

              {/* Right Chamfered Armored Wing Plate */}
              <Polygon
                points="176,14 294,14 302,22 302,40 294,48 176,48"
                fill={isUrgent ? 'url(#wb-urgent)' : 'url(#wb-steel)'}
                stroke={isUrgent ? '#F87171' : '#DC2626'}
                strokeWidth={2}
              />
              <Line x1="192" y1="18" x2="290" y2="18" stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={1} />

              {/* Center Circular Glowing Laser Radar Core */}
              <Circle cx="152" cy="31" r="28" fill="#18181B" stroke="#DC2626" strokeWidth={2.4} />
              <Circle cx="152" cy="31" r="22.5" fill="url(#hud-core)" stroke="#3F3F46" strokeWidth={1.6} />
              <Circle cx="152" cy="31" r="14" fill="none" stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={1} strokeDasharray="3,3" />
              <Circle cx="152" cy="31" r="7" fill="none" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={0.9} />
              <Polygon points="152,4.5 149,9 155,9" fill="#EF4444" />
              <Polygon points="152,57.5 149,53 155,53" fill="#EF4444" />
              <Polygon points="125.5,31 130,28 130,34" fill="#EF4444" />
              <Polygon points="178.5,31 174,28 174,34" fill="#EF4444" />
            </Svg>

            {/* Left Counter Overlay ("5/5") */}
            <View style={styles.wingLeftLabel} pointerEvents="none">
              <Text style={styles.wingText}>
                {remainingBottles}/{totalBottles}
              </Text>
            </View>

            {/* Center Tap Hotspot -> Stages */}
            <Pressable onPress={onOpenStages} style={styles.centerHotspot} />

            {/* Right Timer Overlay ("TIME: 12S") */}
            <View style={styles.wingRightLabel} pointerEvents="none">
              <Text style={[styles.wingText, isUrgent && styles.wingTextUrgent]}>
                TIME: {timeRemainingSec}S
              </Text>
            </View>
          </View>
        </View>

        {/* 3. SUBTLE LIVE SCORE & STREAK PILL */}
        <View pointerEvents="none" style={styles.scoreRow}>
          <View style={styles.scorePill}>
            <Text style={styles.scoreText}>{score.toLocaleString()} PTS</Text>
            {streak >= 2 && (
              <Text style={styles.streakText}>{streak}× STREAK</Text>
            )}
          </View>
        </View>

        {/* 4. STAGE 1 ONBOARDING HINT (Fades out automatically after first shot) */}
        {stageNumber === 1 && shotsFired === 0 && (
          <View pointerEvents="none" style={[styles.hintWrap, { bottom: Math.max(142, insets.bottom + 128) }]}>
            <View style={styles.hintPill}>
              <Text style={styles.hintText}>Drag Anywhere to Aim • Tap Bullet to Shoot</Text>
            </View>
          </View>
        )}

        {/* 5. BOTTOM-RIGHT CRIMSON GLOSSY BULLET FIRE TRIGGER */}
        <View
          pointerEvents="box-none"
          style={[
            styles.fireAnchor,
            { bottom: Math.max(36, insets.bottom + 24) },
          ]}
        >
          <BulletFireButton onPressIn={onShoot} />
        </View>
      </View>
    );
  }
);

SniperHud.displayName = 'SniperHud';

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  rowGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1.2,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageChip: {
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
  stageChipText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(250, 204, 21, 0.45)',
  },
  coinText: {
    color: '#FEF9C3',
    fontSize: 12,
    fontWeight: '800',
  },
  wingBarOuter: {
    alignItems: 'center',
    marginTop: 10,
  },
  wingBarFrame: {
    width: WING_BAR_W,
    height: WING_BAR_H,
    position: 'relative',
  },
  wingLeftLabel: {
    position: 'absolute',
    left: 6,
    top: 14,
    width: 118,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wingRightLabel: {
    position: 'absolute',
    right: 6,
    top: 14,
    width: 118,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerHotspot: {
    position: 'absolute',
    left: 124,
    top: 3,
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  wingText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  wingTextUrgent: {
    color: '#FCA5A5',
  },
  scoreRow: {
    alignItems: 'center',
    marginTop: 6,
  },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  scoreText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
  },
  streakText: {
    color: '#FACC15',
    fontSize: 11,
    fontWeight: '900',
  },
  hintWrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  hintPill: {
    backgroundColor: 'rgba(9, 9, 11, 0.78)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
  hintText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  fireAnchor: {
    position: 'absolute',
    right: 20,
  },
  fireButtonWrap: {
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fireButtonPressed: {
    transform: [{ scale: 0.9 }],
    opacity: 0.92,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.94 }],
  },
});
