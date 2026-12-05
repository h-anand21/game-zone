// ============================================================
// Wind-Up Hill Climb — Riveted Distance Plaque, WIND Dial & Dual Pedals
// Exact match to reference screenshots & video HUD layout.
// ============================================================

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Circle, G, Line } from 'react-native-svg';

const WindDialSvg: React.FC<{ windLevel: number }> = React.memo(({ windLevel }) => {
  const clamped = Math.max(0, Math.min(100, windLevel));
  // Needle sweeps -76 deg (empty left) to +76 deg (full right)
  const needleDeg = -76 + (clamped / 100) * 152;
  const ticks = [-75, -56, -37, -18, 0, 18, 37, 56, 75];

  return (
    <Svg width={94} height={54} viewBox="0 0 94 54">
      {ticks.map((deg, idx) => (
        <Line
          key={deg}
          x1={0}
          y1={-32}
          x2={0}
          y2={-25}
          stroke={idx <= 1 ? '#DC2626' : '#1E2920'}
          strokeWidth={idx <= 1 ? 2.4 : 1.8}
          transform={`translate(47, 44) rotate(${deg})`}
        />
      ))}
      <G transform={`translate(47, 44) rotate(${needleDeg})`}>
        <Line x1={0} y1={2} x2={0} y2={-26} stroke="#DC2626" strokeWidth={2.6} strokeLinecap="round" />
      </G>
      <Circle cx={47} cy={44} r={3.6} fill="#1E2920" />
    </Svg>
  );
});
WindDialSvg.displayName = 'WindDialSvg';

interface HillHudProps {
  distanceM: number;
  bestDistanceM: number;
  totalCaps: number;
  windLevel: number;
  milestoneBanner: string | null;
  gasPressed: boolean;
  brakePressed: boolean;
  onGasPressIn: () => void;
  onGasPressOut: () => void;
  onBrakePressIn: () => void;
  onBrakePressOut: () => void;
  onExit: () => void;
  onOpenGarage: () => void;
  onOpenPause: () => void;
}

export const HillHud: React.FC<HillHudProps> = React.memo(
  ({
    distanceM,
    bestDistanceM,
    totalCaps,
    windLevel,
    milestoneBanner,
    gasPressed,
    brakePressed,
    onGasPressIn,
    onGasPressOut,
    onBrakePressIn,
    onBrakePressOut,
    onExit,
    onOpenGarage,
    onOpenPause,
  }) => {
    const insets = useSafeAreaInsets();
    const topPad = Math.max(12, insets.top + 8);
    const botPad = Math.max(16, insets.bottom + 10);

    return (
      <View pointerEvents="box-none" style={[styles.root, { paddingTop: topPad }]}>
        {/* Top Row: Left Quick Controls, Center Riveted Distance Plaque, Right Caps + WIND Gauge */}
        <View pointerEvents="box-none" style={styles.topRow}>
          <View pointerEvents="box-none" style={styles.leftCol}>
            <Pressable
              onPress={onExit}
              style={({ pressed }) => [styles.smallPlaqueBtn, pressed && styles.pressed]}
            >
              <Ionicons name="chevron-back" size={20} color="#1E2920" />
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
              <Pressable
                onPress={onOpenPause}
                style={({ pressed }) => [styles.smallPlaqueBtn, pressed && styles.pressed]}
              >
                <Ionicons name="pause" size={17} color="#1E2920" />
              </Pressable>
              <Pressable
                onPress={onOpenGarage}
                style={({ pressed }) => [styles.smallPlaqueBtn, pressed && styles.pressed]}
              >
                <MaterialCommunityIcons name="wrench" size={17} color="#0F766E" />
              </Pressable>
            </View>
          </View>

          {/* Center Riveted Distance Plaque */}
          <View pointerEvents="none" style={styles.distPlaque}>
            <View style={[styles.rivet, { top: 6, left: 6 }]} />
            <View style={[styles.rivet, { top: 6, right: 6 }]} />
            <Text style={styles.distMain}>{distanceM} m</Text>
            <Text style={styles.distBest}>BEST {bestDistanceM} m</Text>
          </View>

          {/* Right Gold Caps Pill + WIND Dial */}
          <View pointerEvents="box-none" style={styles.rightCol}>
            <Pressable
              onPress={onOpenGarage}
              style={({ pressed }) => [styles.capsPill, pressed && styles.pressed]}
            >
              <View style={styles.capCoinDot} />
              <Text style={styles.capsText}>{totalCaps}</Text>
            </Pressable>

            <View pointerEvents="none" style={styles.windPlaque}>
              <WindDialSvg windLevel={windLevel} />
              <Text style={styles.windLabel}>WIND</Text>
            </View>
          </View>
        </View>

        {/* Celebratory Mid-Sky 100 METRES! Banner */}
        {milestoneBanner && (
          <View pointerEvents="none" style={styles.milestoneWrap}>
            <Text style={styles.milestoneText}>{milestoneBanner}</Text>
          </View>
        )}

        {/* Bottom Left BRAKE & Bottom Right GAS Tactile 3D Pedals */}
        <View pointerEvents="box-none" style={[styles.pedalRow, { bottom: botPad }]}>
          <Pressable
            onPressIn={onBrakePressIn}
            onPressOut={onBrakePressOut}
            style={[styles.pedalShadowWrap]}
          >
            <View
              style={[
                styles.pedalBase,
                styles.brakePedal,
                brakePressed && styles.pedalPressed,
              ]}
            >
              <View style={styles.ribRow}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={[styles.rib, styles.brakeRib]} />
                ))}
              </View>
              <Text style={styles.pedalLabel}>BRAKE</Text>
            </View>
          </Pressable>

          <Pressable
            onPressIn={onGasPressIn}
            onPressOut={onGasPressOut}
            style={styles.pedalShadowWrap}
          >
            <View
              style={[
                styles.pedalBase,
                styles.gasPedal,
                gasPressed && styles.pedalPressed,
              ]}
            >
              <View style={styles.ribRow}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={[styles.rib, styles.gasRib]} />
                ))}
              </View>
              <Text style={styles.pedalLabel}>GAS</Text>
            </View>
          </Pressable>
        </View>
      </View>
    );
  }
);

HillHud.displayName = 'HillHud';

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
  leftCol: {
    width: 84,
    alignItems: 'flex-start',
  },
  smallPlaqueBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F4EBD3',
    borderWidth: 2,
    borderColor: '#1E2920',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 4,
  },
  distPlaque: {
    minWidth: 142,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F4EBD3',
    borderWidth: 2,
    borderColor: '#1E2920',
    alignItems: 'center',
    shadowColor: '#1E2920',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 0,
    elevation: 5,
  },
  rivet: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#64748B',
  },
  distMain: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1E2920',
    letterSpacing: 0.4,
  },
  distBest: {
    fontSize: 11,
    fontWeight: '800',
    color: '#57534E',
    marginTop: 1,
  },
  rightCol: {
    width: 102,
    alignItems: 'flex-end',
    gap: 6,
  },
  capsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: '#FACC15',
    borderWidth: 2,
    borderColor: '#1E2920',
    shadowColor: '#1E2920',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 4,
  },
  capCoinDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FEF08A',
    borderWidth: 1.5,
    borderColor: '#1E2920',
  },
  capsText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E2920',
  },
  windPlaque: {
    width: 102,
    borderRadius: 11,
    backgroundColor: '#F4EBD3',
    borderWidth: 2,
    borderColor: '#1E2920',
    alignItems: 'center',
    paddingBottom: 5,
    shadowColor: '#1E2920',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 4,
  },
  windLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: '#1E2920',
    letterSpacing: 0.8,
    marginTop: -4,
  },
  milestoneWrap: {
    marginTop: 26,
    alignItems: 'center',
  },
  milestoneText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.4,
    textShadowColor: '#1E2920',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 1,
  },
  pedalRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  pedalShadowWrap: {
    borderRadius: 14,
  },
  pedalBase: {
    width: 96,
    height: 98,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#1E2920',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    shadowColor: '#1E2920',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 0,
    elevation: 6,
  },
  brakePedal: {
    backgroundColor: '#EF4444',
  },
  gasPedal: {
    backgroundColor: '#0D9488',
  },
  pedalPressed: {
    transform: [{ translateY: 4 }],
    shadowOffset: { width: 0, height: 2 },
  },
  ribRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 4,
  },
  rib: {
    width: 4,
    height: 34,
    borderRadius: 2,
  },
  brakeRib: {
    backgroundColor: '#FCA5A5',
  },
  gasRib: {
    backgroundColor: '#99F6E4',
  },
  pedalLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.9,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.96 }],
  },
});
