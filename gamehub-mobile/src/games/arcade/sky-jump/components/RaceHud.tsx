// ============================================================
// Race Master 3D — Exact Reference POS / LEVEL / KM/H Curved Gauge HUD
// ============================================================

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { formatOrdinalRank } from '../logic';

interface RaceHudProps {
  status: 'ready' | 'racing' | 'finished';
  levelNumber: number;
  playerRank: number;
  playerKmh: number;
  progress: number; // 0..1
  cash: number;
  calloutBanner: string | null;
  onRestart: () => void;
  onExit: () => void;
  onOpenGarage: () => void;
  onOpenLevels: () => void;
  onOpenPause: () => void;
}

export const RaceHud: React.FC<RaceHudProps> = React.memo(
  ({
    status,
    levelNumber,
    playerRank,
    playerKmh,
    progress,
    cash,
    calloutBanner,
    onRestart,
    onExit,
    onOpenGarage,
    onOpenLevels,
    onOpenPause,
  }) => {
    const insets = useSafeAreaInsets();
    const topPad = Math.max(10, insets.top + 4);
    const botPad = Math.max(20, insets.bottom + 14);
    const pct = Math.max(0, Math.min(100, Number((progress * 100).toFixed(1))));
    const speedRatio = Math.max(0.06, Math.min(1, playerKmh / 260));
    const arcLen = 96;
    const dashOffset = arcLen * (1 - speedRatio);

    return (
      <View pointerEvents="box-none" style={styles.root}>
        {/* Top Reference HUD Strip */}
        <View pointerEvents="box-none" style={[styles.topStrip, { paddingTop: topPad }]}>
          {/* Top-Left POS Corner Tab + Back/Pause */}
          <View pointerEvents="box-none" style={styles.leftColumn}>
            <View style={styles.posTab}>
              <Text style={styles.posCaption}>POS</Text>
              <Text style={styles.posValue}>{formatOrdinalRank(playerRank)}</Text>
            </View>
            <View style={styles.leftSubRow}>
              <Pressable
                onPress={onExit}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              >
                <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
              </Pressable>
              <Pressable
                onPress={onOpenPause}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              >
                <Ionicons name="pause" size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>

          {/* Center LEVEL N + Green Progress Bar + Checkered Flag */}
          <View pointerEvents="box-none" style={styles.centerColumn}>
            <Pressable
              onPress={onOpenLevels}
              style={({ pressed }) => [styles.levelPress, pressed && styles.pressed]}
            >
              <Text style={styles.levelTitle}>LEVEL {levelNumber}</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%` }]} />
                <MaterialCommunityIcons
                  name="flag-checkered"
                  size={15}
                  color="#FFFFFF"
                  style={styles.flagIcon}
                />
              </View>
            </Pressable>

            {calloutBanner && (
              <View pointerEvents="none" style={styles.calloutChip}>
                <Text style={styles.calloutText}>{calloutBanner}</Text>
              </View>
            )}
          </View>

          {/* Top-Right KM/H Curved SVG Arc Gauge Tab + Restart + Garage */}
          <View pointerEvents="box-none" style={styles.rightColumn}>
            <View style={styles.kmhTab}>
              <Svg width={90} height={60} style={StyleSheet.absoluteFill}>
                <Path
                  d="M 4 8 Q 6 54 88 54"
                  fill="none"
                  stroke="#334155"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <Path
                  d="M 4 8 Q 6 54 88 54"
                  fill="none"
                  stroke="#F97316"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={`${arcLen}`}
                  strokeDashoffset={dashOffset}
                />
              </Svg>
              <Text style={styles.kmhCaption}>KM/H</Text>
              <Text style={styles.kmhValue}>{playerKmh}</Text>
            </View>

            <View style={styles.rightSubRow}>
              <Pressable
                onPress={onOpenGarage}
                style={({ pressed }) => [styles.cashChip, pressed && styles.pressed]}
              >
                <MaterialCommunityIcons name="car-sports" size={15} color="#FACC15" />
                <Text style={styles.cashText}>${cash}</Text>
              </Pressable>
              <Pressable
                onPress={onRestart}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              >
                <Ionicons name="refresh" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Hold-to-Race Onboarding Banner when Ready */}
        {status === 'ready' && (
          <View pointerEvents="none" style={[styles.holdWrap, { bottom: botPad }]}>
            <View style={styles.holdPill}>
              <MaterialCommunityIcons name="steering" size={20} color="#FACC15" />
              <Text style={styles.holdText}>HOLD TO RACE • DRAG TO STEER</Text>
            </View>
          </View>
        )}
      </View>
    );
  }
);

RaceHud.displayName = 'RaceHud';

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topStrip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  leftColumn: {
    alignItems: 'flex-start',
  },
  posTab: {
    minWidth: 78,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderBottomRightRadius: 24,
  },
  posCaption: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FACC15',
    letterSpacing: 0.8,
  },
  posValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 25,
  },
  leftSubRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
    marginLeft: 10,
  },
  centerColumn: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 10,
  },
  levelPress: {
    width: '100%',
    maxWidth: 165,
    alignItems: 'center',
  },
  levelTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: '#000000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  progressTrack: {
    marginTop: 4,
    width: '100%',
    height: 15,
    borderRadius: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22C55E',
  },
  flagIcon: {
    position: 'absolute',
    right: 3,
  },
  calloutChip: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.84)',
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  calloutText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FDE047',
    letterSpacing: 0.7,
  },
  rightColumn: {
    alignItems: 'flex-end',
  },
  kmhTab: {
    width: 90,
    height: 60,
    paddingHorizontal: 14,
    paddingTop: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderBottomLeftRadius: 28,
    alignItems: 'flex-end',
  },
  kmhCaption: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FACC15',
    letterSpacing: 0.8,
  },
  kmhValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 25,
  },
  rightSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    marginRight: 10,
  },
  circleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderWidth: 1.5,
    borderColor: 'rgba(250, 204, 21, 0.5)',
  },
  cashText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FACC15',
  },
  holdWrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  holdPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.86)',
    borderWidth: 1.5,
    borderColor: '#FACC15',
  },
  holdText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.9,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
});
