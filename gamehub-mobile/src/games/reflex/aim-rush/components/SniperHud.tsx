// ============================================================
// Bottle Shoot Blitz — Tactical Gunmetal HUD & Bullet Fire Button
// Screenshot-matched top wing bar ("5/5" | radar core | "TIME: 12S"),
// compact corner controls, and bottom-right ruby Bullet Trigger.
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, {
  Defs,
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

const BulletFireButton: React.FC<{ onPressIn: () => void }> = React.memo(({ onPressIn }) => (
  <Pressable
    onPressIn={onPressIn}
    hitSlop={10}
    style={({ pressed }) => [
      styles.fireButtonWrap,
      pressed && styles.fireButtonPressed,
    ]}
  >
    <Svg width={86} height={86} viewBox="0 0 86 86">
      <Defs>
        <RadialGradient id="bf-ruby" cx="38%" cy="32%" r="68%">
          <Stop offset="0%" stopColor="#FCA5A5" />
          <Stop offset="35%" stopColor="#EF4444" />
          <Stop offset="82%" stopColor="#B91C1C" />
          <Stop offset="100%" stopColor="#7F1D1D" />
        </RadialGradient>
      </Defs>

      {/* Outer translucent rim halo + cardinal tick marks (like screenshots) */}
      <Circle
        cx="43"
        cy="43"
        r="40"
        fill="rgba(185, 28, 28, 0.25)"
        stroke="rgba(255, 255, 255, 0.6)"
        strokeWidth={1.6}
      />
      <Line x1="43" y1="1.5" x2="43" y2="7" stroke="#FCA5A5" strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="43" y1="79" x2="43" y2="84.5" stroke="#FCA5A5" strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="1.5" y1="43" x2="7" y2="43" stroke="#FCA5A5" strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="79" y1="43" x2="84.5" y2="43" stroke="#FCA5A5" strokeWidth={2.5} strokeLinecap="round" />

      {/* Glossy Ruby Dome Button */}
      <Circle
        cx="43"
        cy="43"
        r="32"
        fill="url(#bf-ruby)"
        stroke="#450A0A"
        strokeWidth={2}
      />

      {/* Crisp Specular Arc Highlight */}
      <Path
        d="M 22 30 A 24 24 0 0 1 56 19"
        fill="none"
        stroke="rgba(255, 255, 255, 0.65)"
        strokeWidth={3.2}
        strokeLinecap="round"
      />

      {/* Diagonal Silver-White Bullet Silhouette Icon */}
      <G transform="translate(43, 43) rotate(45)">
        <Path
          d="M -6 14 L -6 -3 C -6 -10 -3 -16 0 -19 C 3 -16 6 -10 6 -3 L 6 14 Z"
          fill="#FFFFFF"
        />
        <Rect x="-6.5" y="15.5" width="13" height="3.5" rx={1} fill="#FECACA" />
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

        {/* 2. SCREENSHOT-MATCHED TACTICAL WING BAR ("5/5" | LASER CORE | "TIME: 12S") */}
        <View pointerEvents="box-none" style={styles.wingBarContainer}>
          <View style={styles.wingLeft} pointerEvents="none">
            <Text style={styles.wingText}>
              {remainingBottles}/{totalBottles}
            </Text>
          </View>

          <Pressable
            onPress={onOpenStages}
            style={({ pressed }) => [styles.radarMedallion, pressed && styles.pressed]}
          >
            <Svg width={56} height={56} viewBox="0 0 56 56">
              <Defs>
                <RadialGradient id="hud-core" cx="50%" cy="50%" r="50%">
                  <Stop offset="0%" stopColor="#EF4444" />
                  <Stop offset="45%" stopColor="#991B1B" />
                  <Stop offset="100%" stopColor="#09090B" />
                </RadialGradient>
              </Defs>
              <Circle cx="28" cy="28" r="25" fill="#18181B" stroke="#DC2626" strokeWidth={2.2} />
              <Circle cx="28" cy="28" r="20" fill="url(#hud-core)" stroke="#3F3F46" strokeWidth={1.5} />
              <Circle cx="28" cy="28" r="11" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={1} strokeDasharray="3,3" />
              <Polygon points="28,4 25,8 31,8" fill="#EF4444" />
              <Polygon points="28,52 25,48 31,48" fill="#EF4444" />
            </Svg>
          </Pressable>

          <View
            style={[styles.wingRight, isUrgent && styles.wingRightUrgent]}
            pointerEvents="none"
          >
            <Text style={[styles.wingText, isUrgent && styles.wingTextUrgent]}>
              TIME: {timeRemainingSec}S
            </Text>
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
          <View pointerEvents="none" style={[styles.hintWrap, { bottom: Math.max(138, insets.bottom + 124) }]}>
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
            { bottom: Math.max(38, insets.bottom + 26) },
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
  wingBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    paddingHorizontal: 22,
  },
  wingLeft: {
    flex: 1,
    maxWidth: 132,
    height: 36,
    backgroundColor: '#141418',
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderWidth: 1.8,
    borderRightWidth: 0,
    borderColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
    paddingRight: 10,
  },
  wingRight: {
    flex: 1,
    maxWidth: 132,
    height: 36,
    backgroundColor: '#141418',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 1.8,
    borderLeftWidth: 0,
    borderColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
    paddingLeft: 10,
  },
  wingRightUrgent: {
    backgroundColor: '#450A0A',
    borderColor: '#F87171',
  },
  wingText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  wingTextUrgent: {
    color: '#FCA5A5',
  },
  radarMedallion: {
    zIndex: 5,
  },
  scoreRow: {
    alignItems: 'center',
    marginTop: 8,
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
    right: 22,
  },
  fireButtonWrap: {
    width: 86,
    height: 86,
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
