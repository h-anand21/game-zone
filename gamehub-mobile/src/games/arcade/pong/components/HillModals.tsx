// ============================================================
// Wind-Up Hill Climb — Riveted HEAD BONK Result Card, 3D Garage & Pause
// Matches reference video 00:40..00:42 vintage plaque styling cleanly.
// ============================================================

import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  getUpgradeCost,
  TRACK_BIOMES,
  UPGRADE_METADATA,
  VEHICLE_SKINS,
} from '../themes';
import type {
  TrackBiomeId,
  UpgradeKey,
  UpgradeLevels,
  VehicleSkinId,
} from '../types';

interface ResultCardModalProps {
  visible: boolean;
  failReason: 'bonk' | 'wind' | null;
  distanceM: number;
  bestDistanceM: number;
  isNewBest: boolean;
  capsEarned: number;
  flipsCount: number;
  onDriveAgain: () => void;
  onOpenGarage: () => void;
  onExit: () => void;
}

export const HillResultModal: React.FC<ResultCardModalProps> = ({
  visible,
  failReason,
  distanceM,
  bestDistanceM,
  isNewBest,
  capsEarned,
  flipsCount,
  onDriveAgain,
  onOpenGarage,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.rivetedCard}>
        {/* 4 Corner Rivets matching 00:41 Screenshot! */}
        <View style={[styles.rivet, { top: 10, left: 10 }]} />
        <View style={[styles.rivet, { top: 10, right: 10 }]} />
        <View style={[styles.rivet, { bottom: 10, left: 10 }]} />
        <View style={[styles.rivet, { bottom: 10, right: 10 }]} />

        <Text style={styles.bonkHeading}>
          {failReason === 'wind' ? 'OUT OF WIND' : 'HEAD BONK'}
        </Text>
        <Text style={styles.resultDist}>{distanceM} m</Text>
        <Text style={styles.newBestTag}>
          {isNewBest ? 'A NEW PERSONAL BEST' : 'TAP TO TUNE UP & DRIVE AGAIN'}
        </Text>

        <View style={styles.metricsRow}>
          <View style={styles.metricCol}>
            <Text style={styles.metricLabel}>CAPS</Text>
            <Text style={styles.metricVal}>{capsEarned}</Text>
          </View>
          <View style={styles.metricCol}>
            <Text style={styles.metricLabel}>FLIPS</Text>
            <Text style={styles.metricVal}>{flipsCount}</Text>
          </View>
          <View style={styles.metricCol}>
            <Text style={styles.metricLabel}>BEST</Text>
            <Text style={styles.metricVal}>{bestDistanceM} m</Text>
          </View>
        </View>

        <Pressable
          onPress={onOpenGarage}
          style={({ pressed }) => [
            styles.garageWideBtn,
            pressed && styles.pressed,
          ]}
        >
          <MaterialCommunityIcons name="wrench" size={18} color="#FFFFFF" />
          <Text style={styles.garageWideText}>GARAGE</Text>
        </Pressable>

        <Pressable
          onPress={onDriveAgain}
          style={({ pressed }) => [
            styles.driveAgainBtn,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="refresh" size={18} color="#1E2920" />
          <Text style={styles.driveAgainText}>DRIVE AGAIN</Text>
        </Pressable>

        <Pressable onPress={onExit} style={styles.exitTextBtn}>
          <Text style={styles.exitLinkText}>Return to Arcade</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

interface GarageModalProps {
  visible: boolean;
  caps: number;
  upgrades: UpgradeLevels;
  selectedSkin: VehicleSkinId;
  unlockedSkins: VehicleSkinId[];
  selectedBiome: TrackBiomeId;
  onUpgradeStat: (key: UpgradeKey) => void;
  onSelectOrUnlockSkin: (skinId: VehicleSkinId) => void;
  onSelectBiome: (biomeId: TrackBiomeId) => void;
  onClaimSupplyCaps: () => void;
  onClose: () => void;
}

export const HillGarageModal: React.FC<GarageModalProps> = ({
  visible,
  caps,
  upgrades,
  selectedSkin,
  unlockedSkins,
  selectedBiome,
  onUpgradeStat,
  onSelectOrUnlockSkin,
  onSelectBiome,
  onClaimSupplyCaps,
  onClose,
}) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={styles.backdrop}>
      <View style={[styles.rivetedCard, { width: '92%', maxHeight: '88%' }]}>
        <View style={styles.garageHeader}>
          <Text style={styles.garageTitle}>GARAGE & TUNE-UP</Text>
          <View style={styles.capsWalletPill}>
            <View style={styles.capCoinDot} />
            <Text style={styles.capsWalletText}>{caps}</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ width: '100%' }}>
          <Text style={styles.secHeading}>TUNE-UP PARTS</Text>
          {UPGRADE_METADATA.map((item) => {
            const lvl = upgrades[item.key] ?? 1;
            const maxed = lvl >= 5;
            const cost = getUpgradeCost(lvl);
            const afford = !maxed && caps >= cost;
            return (
              <View key={item.key} style={styles.upgradeRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.upName}>
                    {item.label} <Text style={styles.upLv}>Lv {lvl}/5</Text>
                  </Text>
                  <Text style={styles.upDesc}>{item.desc}</Text>
                  <View style={styles.pipTrack}>
                    {[1, 2, 3, 4, 5].map((p) => (
                      <View
                        key={p}
                        style={[
                          styles.pip,
                          p <= lvl && styles.pipActive,
                        ]}
                      />
                    ))}
                  </View>
                </View>
                <Pressable
                  disabled={maxed}
                  onPress={() => onUpgradeStat(item.key)}
                  style={({ pressed }) => [
                    styles.upBtn,
                    maxed
                      ? styles.upBtnMax
                      : afford
                      ? styles.upBtnBuy
                      : styles.upBtnLock,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.upBtnText}>
                    {maxed ? 'MAX' : `${cost}`}
                  </Text>
                </Pressable>
              </View>
            );
          })}

          <Text style={styles.secHeading}>OFF-ROAD FLEET</Text>
          <View style={styles.vehicleGrid}>
            {VEHICLE_SKINS.map((v) => {
              const owned = unlockedSkins.includes(v.id);
              const active = selectedSkin === v.id;
              const afford = caps >= v.costCaps;
              return (
                <Pressable
                  key={v.id}
                  onPress={() => onSelectOrUnlockSkin(v.id)}
                  style={({ pressed }) => [
                    styles.vehicleCard,
                    active && styles.vehicleCardActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.swatchBar, { backgroundColor: v.bodyColor }]} />
                  <Text style={styles.vehName}>{v.name}</Text>
                  <Text style={styles.vehTag}>{v.tagline}</Text>
                  <View
                    style={[
                      styles.vehBtn,
                      active
                        ? styles.btnSelected
                        : owned
                        ? styles.btnUse
                        : afford
                        ? styles.btnBuy
                        : styles.btnLocked,
                    ]}
                  >
                    <Text style={styles.vehBtnText}>
                      {active ? 'DRIVING' : owned ? 'SELECT' : `${v.costCaps} CAPS`}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.secHeading}>STAGE WORLD</Text>
          <View style={styles.biomeRow}>
            {(['sunny_meadow', 'sunset_canyon', 'lunar_crater'] as TrackBiomeId[]).map(
              (id) => {
                const active = selectedBiome === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => onSelectBiome(id)}
                    style={[styles.biomeChip, active && styles.biomeChipActive]}
                  >
                    <Text
                      style={[
                        styles.biomeText,
                        active && { color: '#FFFFFF' },
                      ]}
                    >
                      {TRACK_BIOMES[id].name}
                    </Text>
                  </Pressable>
                );
              }
            )}
          </View>

          <Pressable
            onPress={onClaimSupplyCaps}
            style={({ pressed }) => [styles.bonusBtn, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="gift-outline" size={18} color="#1E2920" />
            <Text style={styles.bonusText}>+350 BONUS WORKSHOP CAPS</Text>
          </Pressable>
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.garageWideBtn,
            { marginTop: 12 },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.garageWideText}>START DRIVING</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

interface PauseModalProps {
  visible: boolean;
  distanceM: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export const HillPauseModal: React.FC<PauseModalProps> = ({
  visible,
  distanceM,
  soundEnabled,
  hapticsEnabled,
  onToggleSound,
  onToggleHaptics,
  onResume,
  onRestart,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.rivetedCard}>
        <View style={[styles.rivet, { top: 10, left: 10 }]} />
        <View style={[styles.rivet, { top: 10, right: 10 }]} />

        <Text style={styles.garageTitle}>PAUSED</Text>
        <Text style={styles.newBestTag}>Distance: {distanceM} m</Text>

        <View style={styles.toggleRow}>
          <Pressable onPress={onToggleSound} style={styles.secBtn}>
            <Ionicons
              name={soundEnabled ? 'volume-high' : 'volume-mute'}
              size={18}
              color="#1E2920"
            />
            <Text style={styles.secBtnText}>
              Sound {soundEnabled ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
          <Pressable onPress={onToggleHaptics} style={styles.secBtn}>
            <MaterialCommunityIcons name="vibrate" size={18} color="#1E2920" />
            <Text style={styles.secBtnText}>
              Haptics {hapticsEnabled ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onResume}
          style={[styles.garageWideBtn, { marginTop: 14 }]}
        >
          <Text style={styles.garageWideText}>RESUME DRIVE</Text>
        </Pressable>

        <View style={styles.toggleRow}>
          <Pressable onPress={onRestart} style={styles.secBtn}>
            <Ionicons name="refresh" size={16} color="#1E2920" />
            <Text style={styles.secBtnText}>Restart</Text>
          </Pressable>
          <Pressable onPress={onExit} style={styles.secBtn}>
            <Ionicons name="exit-outline" size={16} color="#1E2920" />
            <Text style={styles.secBtnText}>Exit</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  rivetedCard: {
    width: '86%',
    backgroundColor: '#F4EBD3',
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#1E2920',
    padding: 22,
    alignItems: 'center',
    shadowColor: '#1E2920',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 0,
    elevation: 8,
  },
  rivet: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#64748B',
  },
  bonkHeading: {
    fontSize: 22,
    fontWeight: '900',
    color: '#B91C1C',
    letterSpacing: 1.2,
  },
  resultDist: {
    marginTop: 6,
    fontSize: 40,
    fontWeight: '900',
    color: '#1E2920',
  },
  newBestTag: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '800',
    color: '#0F766E',
    letterSpacing: 0.6,
  },
  metricsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    marginVertical: 18,
    paddingVertical: 12,
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: '#D6CEB8',
  },
  metricCol: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#78716C',
    letterSpacing: 0.8,
  },
  metricVal: {
    marginTop: 2,
    fontSize: 20,
    fontWeight: '900',
    color: '#1E2920',
  },
  garageWideBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#0F766E',
    borderWidth: 2,
    borderColor: '#1E2920',
  },
  garageWideText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.1,
  },
  driveAgainBtn: {
    marginTop: 10,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FACC15',
    borderWidth: 2,
    borderColor: '#1E2920',
  },
  driveAgainText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E2920',
    letterSpacing: 0.8,
  },
  exitTextBtn: {
    marginTop: 12,
    paddingVertical: 4,
  },
  exitLinkText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#57534E',
    textDecorationLine: 'underline',
  },
  garageHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  garageTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1E2920',
    letterSpacing: 0.8,
  },
  capsWalletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: '#FACC15',
    borderWidth: 2,
    borderColor: '#1E2920',
  },
  capCoinDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FEF08A',
    borderWidth: 1.4,
    borderColor: '#1E2920',
  },
  capsWalletText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1E2920',
  },
  secHeading: {
    fontSize: 11,
    fontWeight: '900',
    color: '#57534E',
    letterSpacing: 1,
    marginTop: 10,
    marginBottom: 6,
  },
  upgradeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#EAE0C8',
    borderWidth: 1.5,
    borderColor: '#1E2920',
    marginBottom: 7,
  },
  upName: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1E2920',
  },
  upLv: {
    fontSize: 12,
    color: '#0F766E',
  },
  upDesc: {
    fontSize: 11,
    fontWeight: '600',
    color: '#57534E',
  },
  pipTrack: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 5,
  },
  pip: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D6CEB8',
    borderWidth: 1,
    borderColor: '#1E2920',
  },
  pipActive: {
    backgroundColor: '#0F766E',
  },
  upBtn: {
    minWidth: 68,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: 1.8,
    borderColor: '#1E2920',
    alignItems: 'center',
  },
  upBtnBuy: { backgroundColor: '#FACC15' },
  upBtnMax: { backgroundColor: '#16A34A' },
  upBtnLock: { backgroundColor: '#CBD5E1' },
  upBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1E2920',
  },
  vehicleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vehicleCard: {
    width: '48%',
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#EAE0C8',
    borderWidth: 1.8,
    borderColor: '#1E2920',
    alignItems: 'center',
  },
  vehicleCardActive: {
    borderColor: '#0F766E',
    backgroundColor: '#E0F2FE',
  },
  swatchBar: {
    width: '100%',
    height: 16,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#1E2920',
    marginBottom: 6,
  },
  vehName: {
    fontSize: 13,
    fontWeight: '900',
    color: '#1E2920',
    textAlign: 'center',
  },
  vehTag: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '600',
    color: '#57534E',
    textAlign: 'center',
    minHeight: 26,
  },
  vehBtn: {
    marginTop: 6,
    width: '100%',
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#1E2920',
    alignItems: 'center',
  },
  btnSelected: { backgroundColor: '#0F766E' },
  btnUse: { backgroundColor: '#16A34A' },
  btnBuy: { backgroundColor: '#FACC15' },
  btnLocked: { backgroundColor: '#CBD5E1' },
  vehBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#1E2920',
  },
  biomeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  biomeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: '#EAE0C8',
    borderWidth: 1.5,
    borderColor: '#1E2920',
  },
  biomeChipActive: {
    backgroundColor: '#0F766E',
  },
  biomeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1E2920',
  },
  bonusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#FDE047',
    borderWidth: 1.8,
    borderColor: '#1E2920',
    marginBottom: 4,
  },
  bonusText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1E2920',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 14,
  },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#EAE0C8',
    borderWidth: 1.8,
    borderColor: '#1E2920',
  },
  secBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E2920',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
