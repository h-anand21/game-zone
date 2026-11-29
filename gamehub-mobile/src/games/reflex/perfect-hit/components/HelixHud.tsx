// ============================================================
// Helix Jump 3D — Screenshot-Matched Score HUD & Top Bar
// Top "(N) ===> (N+1)" Level Bar + Big Chunky Score +
// Lime "+Combo" & "AMAZING! / FIREBALL!" Callout Overlay.
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  HelixBackIcon,
  HelixGearIcon,
  HelixPaletteIcon,
  HelixCoinIcon,
} from './HelixIcons';

interface HelixHudProps {
  levelNumber: number;
  ringsCleared: number;
  totalPassableRings: number;
  score: number;
  isFireball: boolean;
  calloutText: string | null;
  calloutBonus: number;
  totalCoins: number;
  onExit: () => void;
  onOpenLevels: () => void;
  onOpenShop: () => void;
  onOpenPause: () => void;
}

export const HelixHud: React.FC<HelixHudProps> = React.memo(
  ({
    levelNumber,
    ringsCleared,
    totalPassableRings,
    score,
    isFireball,
    calloutText,
    calloutBonus,
    totalCoins,
    onExit,
    onOpenLevels,
    onOpenShop,
    onOpenPause,
  }) => {
    const insets = useSafeAreaInsets();
    const progress = Math.min(
      1,
      ringsCleared / Math.max(1, totalPassableRings)
    );

    return (
      <View
        pointerEvents="box-none"
        style={[styles.overlay, { paddingTop: Math.max(10, insets.top + 6) }]}
      >
        {/* 1. TOP CONTROL + LEVEL PROGRESS BAR ROW */}
        <View pointerEvents="box-none" style={styles.topRow}>
          <View style={styles.leftControls}>
            <Pressable
              onPress={onExit}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <HelixBackIcon size={18} />
            </Pressable>

            <View style={styles.coinChip} pointerEvents="none">
              <HelixCoinIcon size={14} />
              <Text style={styles.coinText}>{totalCoins.toLocaleString()}</Text>
            </View>
          </View>

          {/* Screenshot-Matched "(1) ===== (2)" Interactive Progress Pill */}
          <Pressable
            onPress={onOpenLevels}
            style={({ pressed }) => [styles.levelBarWrap, pressed && styles.pressed]}
          >
            <View style={styles.levelCircleCurrent}>
              <Text style={styles.levelCircleCurrentText}>{levelNumber}</Text>
            </View>

            <View style={styles.levelBarTrack}>
              <View
                style={[
                  styles.levelBarFill,
                  { width: `${Math.max(4, Math.round(progress * 100))}%` },
                ]}
              />
            </View>

            <View style={styles.levelCircleNext}>
              <Text style={styles.levelCircleNextText}>{levelNumber + 1}</Text>
            </View>
          </Pressable>

          <View style={styles.rightControls}>
            <Pressable
              onPress={onOpenShop}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <HelixPaletteIcon size={19} />
            </Pressable>

            <Pressable
              onPress={onOpenPause}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <HelixGearIcon size={19} />
            </Pressable>
          </View>
        </View>

        {/* 2. GIANT CENTER SCORE + LIME "+COMBO" + AMAZING CALLOUT */}
        <View pointerEvents="none" style={styles.scoreSection}>
          <Text style={styles.bigScoreText}>{score.toLocaleString()}</Text>

          {calloutText && (
            <View style={styles.calloutStack}>
              {calloutBonus > 0 && (
                <Text style={styles.limeBonusText}>
                  +{calloutBonus}
                </Text>
              )}
              <Text
                style={[
                  styles.calloutTitle,
                  isFireball && styles.fireballBannerText,
                ]}
              >
                {calloutText}
              </Text>
            </View>
          )}

          {!calloutText && isFireball && (
            <Text style={styles.fireballBannerText}>GO FAST!</Text>
          )}
        </View>

        {/* 3. BOTTOM SWIPE PROMPT (DISAPPEARS AUTOMATICALLY AFTER PROGRESS) */}
        {ringsCleared === 0 && levelNumber === 1 && (
          <View pointerEvents="none" style={[styles.hintFooter, { paddingBottom: Math.max(20, insets.bottom + 10) }]}>
            <View style={styles.hintPill}>
              <Text style={styles.hintText}>Swipe Left / Right to Spin Tower</Text>
            </View>
          </View>
        )}
      </View>
    );
  }
);

HelixHud.displayName = 'HelixHud';

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 6,
  },
  leftControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  circleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15, 23, 42, 0.36)',
    borderWidth: 1.4,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(250, 204, 21, 0.5)',
  },
  coinText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FEF08A',
  },
  levelBarWrap: {
    flex: 1,
    maxWidth: 178,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelCircleCurrent: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#BEF264',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  levelCircleCurrentText: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#1E293B',
  },
  levelBarTrack: {
    flex: 1,
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    marginHorizontal: -4,
    overflow: 'hidden',
  },
  levelBarFill: {
    height: '100%',
    backgroundColor: '#BEF264',
  },
  levelCircleNext: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  levelCircleNextText: {
    fontSize: 12.5,
    fontWeight: '900',
    color: '#1E293B',
  },
  scoreSection: {
    alignItems: 'center',
    marginTop: 10,
  },
  bigScoreText: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: '#334155',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 2,
  },
  calloutStack: {
    alignItems: 'center',
    marginTop: -2,
  },
  limeBonusText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#BEF264',
    textShadowColor: '#1E293B',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  calloutTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    textShadowColor: '#CA8A04',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
    marginTop: 2,
  },
  fireballBannerText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FEF08A',
    letterSpacing: 1.4,
    textShadowColor: '#B91C1C',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  hintFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  hintPill: {
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  hintText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.94 }],
  },
});
