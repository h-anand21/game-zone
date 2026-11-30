// ============================================================
// Fun Race 3D — Top Bubblehead Progress Bar HUD & Rank Chip
// Exact screenshot match: frosted slate track capsule, waving
// black-and-white checkered finish flag, and 4 glossy racer
// tokens with signature dual black pill eyes.
// ============================================================

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Rect, Line, Polygon } from 'react-native-svg';

export interface RacerProgressMarker {
  id: string;
  color: string;
  isPlayer: boolean;
  fraction: number; // 0..1
}

interface RaceHudProps {
  stageNumber: number;
  placement: number;
  markers: RacerProgressMarker[];
  bannerText: string | null;
  totalCoins: number;
  showHoldHint: boolean;
  onExit: () => void;
  onOpenLevels: () => void;
  onOpenShop: () => void;
  onOpenPause: () => void;
}

const RANK_LABELS = ['1ST', '2ND', '3RD', '4TH'];

const CheckeredFlagSvg: React.FC = React.memo(() => (
  <Svg width={28} height={28} viewBox="0 0 28 28">
    {/* Angled flagpole */}
    <Line x1="5" y1="26" x2="10" y2="5" stroke="#18181B" strokeWidth={2.2} strokeLinecap="round" />
    {/* Waving checkered banner */}
    <Polygon points="10,5 25,3 23,16 8,18" fill="#FFFFFF" stroke="#18181B" strokeWidth={1.2} />
    <Rect x="10.2" y="5.5" width="4.5" height="4" fill="#18181B" transform="rotate(-8 10.2 5.5)" />
    <Rect x="19" y="4.3" width="4.5" height="4" fill="#18181B" transform="rotate(-8 19 4.3)" />
    <Rect x="14.2" y="9.2" width="4.5" height="4" fill="#18181B" transform="rotate(-8 14.2 9.2)" />
    <Rect x="9.3" y="13.5" width="4.5" height="4" fill="#18181B" transform="rotate(-8 9.3 13.5)" />
    <Rect x="18.2" y="12.3" width="4.5" height="4" fill="#18181B" transform="rotate(-8 18.2 12.3)" />
  </Svg>
));

CheckeredFlagSvg.displayName = 'CheckeredFlagSvg';

export const RaceHud: React.FC<RaceHudProps> = React.memo(
  ({
    stageNumber,
    placement,
    markers,
    bannerText,
    totalCoins,
    showHoldHint,
    onExit,
    onOpenLevels,
    onOpenShop,
    onOpenPause,
  }) => {
    const insets = useSafeAreaInsets();
    const rankLabel = RANK_LABELS[Math.max(0, Math.min(3, placement - 1))];

    return (
      <View style={styles.overlay} pointerEvents="box-none">
        {/* 1. TOP UTILITY BAR */}
        <View
          pointerEvents="box-none"
          style={[styles.topControls, { paddingTop: Math.max(8, insets.top + 4) }]}
        >
          <View style={styles.rowGroup}>
            <Pressable
              onPress={onExit}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            </Pressable>

            <Pressable
              onPress={onOpenLevels}
              style={({ pressed }) => [styles.levelChip, pressed && styles.pressed]}
            >
              <Text style={styles.levelChipText}>LVL {stageNumber}</Text>
            </Pressable>

            <View style={[styles.rankBadge, placement === 1 && styles.rankBadgeLead]}>
              <Text style={styles.rankText}>{rankLabel}</Text>
            </View>
          </View>

          <View style={styles.rowGroup}>
            <Pressable
              onPress={onOpenShop}
              style={({ pressed }) => [styles.coinChip, pressed && styles.pressed]}
            >
              <MaterialCommunityIcons name="circle-multiple" size={14} color="#FACC15" />
              <Text style={styles.coinText}>{totalCoins.toLocaleString()}</Text>
            </Pressable>

            <Pressable
              onPress={onOpenShop}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="shirt-outline" size={17} color="#FFFFFF" />
            </Pressable>

            <Pressable
              onPress={onOpenPause}
              hitSlop={10}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Ionicons name="pause" size={17} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        {/* 2. SCREENSHOT-MATCHED BUBBLEHEAD PROGRESS CAPSULE + CHECKERED FLAG */}
        <View pointerEvents="none" style={styles.progressSection}>
          <View style={styles.trackWrapper}>
            <View style={styles.progressTrack} />

            {/* Waving Checkered Finish Flag anchored at end */}
            <View style={styles.flagWrap}>
              <CheckeredFlagSvg />
            </View>

            {/* Sliding Bubblehead Tokens (2 vertical oval eyes on circular tokens) */}
            {markers.map((mk) => {
              const clamped = Math.max(0, Math.min(1, mk.fraction));
              const size = mk.isPlayer ? 25 : 21;
              return (
                <View
                  key={mk.id}
                  style={[
                    styles.tokenHead,
                    {
                      width: size,
                      height: size,
                      borderRadius: size / 2,
                      backgroundColor: mk.color,
                      left: `${Number((4 + clamped * 88).toFixed(1))}%`,
                      marginLeft: -size / 2,
                      zIndex: mk.isPlayer ? 20 : 10,
                    },
                  ]}
                >
                  <View style={styles.eyeRow}>
                    <View style={[styles.pillEye, mk.isPlayer && styles.pillEyeLarge]} />
                    <View style={[styles.pillEye, mk.isPlayer && styles.pillEyeLarge]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* 3. COUNTDOWN / BOOST / PODIUM BANNER */}
        {bannerText && (
          <View pointerEvents="none" style={styles.bannerWrap}>
            <Text style={styles.bannerText}>{bannerText}</Text>
          </View>
        )}

        {/* 4. HOLD-TO-RUN / RELEASE-TO-STOP HINT */}
        {showHoldHint && (
          <View
            pointerEvents="none"
            style={[styles.hintContainer, { bottom: Math.max(46, insets.bottom + 36) }]}
          >
            <View style={styles.hintPill}>
              <Text style={styles.hintText}>HOLD TO RUN  •  RELEASE TO STOP</Text>
            </View>
          </View>
        )}
      </View>
    );
  }
);

RaceHud.displayName = 'RaceHud';

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  rowGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  circleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15, 23, 42, 0.56)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelChip: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  levelChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  rankBadge: {
    backgroundColor: '#334155',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#FFFFFF',
  },
  rankBadgeLead: {
    backgroundColor: '#EAB308',
  },
  rankText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(250, 204, 21, 0.5)',
  },
  coinText: {
    color: '#FEF9C3',
    fontSize: 12,
    fontWeight: '800',
  },
  progressSection: {
    alignItems: 'center',
    marginTop: 14,
    paddingHorizontal: 26,
  },
  trackWrapper: {
    width: '100%',
    maxWidth: 320,
    height: 30,
    justifyContent: 'center',
    position: 'relative',
  },
  progressTrack: {
    height: 15,
    borderRadius: 8,
    backgroundColor: 'rgba(100, 116, 139, 0.72)',
    borderWidth: 1.8,
    borderColor: '#FFFFFF',
  },
  flagWrap: {
    position: 'absolute',
    right: -10,
    top: -9,
  },
  tokenHead: {
    position: 'absolute',
    top: '50%',
    transform: [{ translateY: -12 }],
    borderWidth: 1.8,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.35,
    shadowRadius: 2,
    elevation: 3,
  },
  eyeRow: {
    flexDirection: 'row',
    gap: 3,
  },
  pillEye: {
    width: 2.6,
    height: 6,
    borderRadius: 1.5,
    backgroundColor: '#09090B',
  },
  pillEyeLarge: {
    width: 3,
    height: 7,
  },
  bannerWrap: {
    position: 'absolute',
    top: '30%',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  bannerText: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 1.2,
    textShadowColor: '#09090B',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  hintContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  hintPill: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: '#FACC15',
  },
  hintText: {
    color: '#FEF9C3',
    fontSize: 12.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.94 }],
  },
});
