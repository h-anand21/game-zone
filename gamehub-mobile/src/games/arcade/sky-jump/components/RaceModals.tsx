// ============================================================
// Race Master 3D — Podium Finish, Supercar Garage, Levels & Pause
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
import Svg, { Circle, Line, Polygon, Rect } from 'react-native-svg';
import {
  CAR_SKINS,
  CIRCUIT_BIOMES,
  getRaceUpgradeCost,
  RACE_UPGRADES,
} from '../themes';
import { formatOrdinalRank } from '../logic';
import type {
  BiomeId,
  CarSkin,
  CarSkinId,
  RaceUpgradeKey,
  RaceUpgradeLevels,
} from '../types';

const GarageCarPreviewSvg: React.FC<{ car: CarSkin }> = React.memo(({ car }) => (
  <Svg width={92} height={58} viewBox="-40 -40 80 62">
    <Polygon points="-32,8 32,8 26,18 -26,18" fill="#020617" opacity={0.45} />
    <Rect x={-32} y={-2} width={9} height={15} rx={3} fill="#09090B" />
    <Rect x={23} y={-2} width={9} height={15} rx={3} fill="#09090B" />
    <Polygon
      points="-28,-14 -19,-26 19,-26 28,-14 30,4 22,9 -22,9 -30,4"
      fill={car.bodyColor}
      stroke="#0F172A"
      strokeWidth={1.4}
    />
    <Polygon points="-12,-18 12,-18 8,2 -8,2" fill="#18181B" />
    <Line x1={-10} y1={-13} x2={10} y2={-13} stroke="#475569" strokeWidth={1.8} />
    <Line x1={-8} y1={-7} x2={8} y2={-7} stroke="#475569" strokeWidth={1.8} />
    <Polygon points="-11,-26 11,-26 13,-18 -13,-18" fill="#1E293B" />
    <Polygon points="-25,-3 -17,-4 -17,3 -24,3" fill="#EF4444" />
    <Polygon points="25,-3 17,-4 17,3 24,3" fill="#EF4444" />
    <Circle cx={0} cy={6} r={2.5} fill={car.flameColor} />
    {car.hasSpoiler && (
      <Polygon
        points="-29,-24 29,-24 25,-18 -25,-18"
        fill={car.trimColor}
        stroke="#FFFFFF"
        strokeWidth={0.8}
      />
    )}
  </Svg>
));
GarageCarPreviewSvg.displayName = 'GarageCarPreviewSvg';

interface ResultModalProps {
  visible: boolean;
  levelNumber: number;
  rank: number;
  cashEarned: number;
  raceTimeSec: number;
  onNextOrRetry: () => void;
  onReplay: () => void;
  onOpenGarage: () => void;
  onExit: () => void;
}

export const RaceResultModal: React.FC<ResultModalProps> = ({
  visible,
  levelNumber,
  rank,
  cashEarned,
  raceTimeSec,
  onNextOrRetry,
  onReplay,
  onOpenGarage,
  onExit,
}) => {
  const podium = rank <= 3;
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={[styles.badge, podium ? styles.badgeWin : styles.badgeLose]}>
            <Ionicons
              name={podium ? 'trophy' : 'flag'}
              size={34}
              color="#FFFFFF"
            />
          </View>
          <Text style={styles.title}>
            {rank === 1
              ? `LEVEL ${levelNumber} WINNER!`
              : podium
              ? `PODIUM ${formatOrdinalRank(rank).toUpperCase()}!`
              : `FINISHED ${formatOrdinalRank(rank).toUpperCase()}`}
          </Text>
          <Text style={styles.subtitle}>
            {podium
              ? 'Next racing circuit unlocked! Upgrade in Garage for extra top speed.'
              : 'Finish Top 3 to unlock the next circuit!'}
          </Text>

          <View style={styles.statGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{formatOrdinalRank(rank)}</Text>
              <Text style={styles.statLbl}>PLACE</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: '#FACC15' }]}>
                +${cashEarned}
              </Text>
              <Text style={styles.statLbl}>PRIZE CASH</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{raceTimeSec.toFixed(1)}s</Text>
              <Text style={styles.statLbl}>TIME</Text>
            </View>
          </View>

          <Pressable
            onPress={onNextOrRetry}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: podium ? '#16A34A' : '#EF4444' },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryBtnText}>
              {podium ? `RACE LEVEL ${levelNumber + 1}` : 'RETRY CIRCUIT'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>

          <View style={styles.secRow}>
            <Pressable onPress={onOpenGarage} style={styles.secBtn}>
              <MaterialCommunityIcons name="car-sports" size={16} color="#FACC15" />
              <Text style={styles.secBtnText}>Garage</Text>
            </Pressable>
            <Pressable onPress={onReplay} style={styles.secBtn}>
              <Ionicons name="refresh" size={16} color="#E2E8F0" />
              <Text style={styles.secBtnText}>Replay</Text>
            </Pressable>
            <Pressable onPress={onExit} style={styles.secBtn}>
              <Ionicons name="exit-outline" size={16} color="#94A3B8" />
              <Text style={styles.secBtnText}>Lobby</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

interface GarageModalProps {
  visible: boolean;
  cash: number;
  upgrades: RaceUpgradeLevels;
  selectedSkin: CarSkinId;
  unlockedSkins: CarSkinId[];
  pinnedBiome: BiomeId | 'auto';
  onUpgrade: (key: RaceUpgradeKey) => void;
  onSelectOrUnlockCar: (skinId: CarSkinId) => void;
  onSelectBiome: (biomeId: BiomeId | 'auto') => void;
  onClaimSponsorCash: () => void;
  onClose: () => void;
}

export const RaceGarageModal: React.FC<GarageModalProps> = ({
  visible,
  cash,
  upgrades,
  selectedSkin,
  unlockedSkins,
  pinnedBiome,
  onUpgrade,
  onSelectOrUnlockCar,
  onSelectBiome,
  onClaimSponsorCash,
  onClose,
}) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={styles.backdrop}>
      <View style={[styles.card, { width: '92%', maxHeight: '87%' }]}>
        <View style={styles.garageHeader}>
          <Text style={styles.title}>PIT GARAGE</Text>
          <View style={styles.cashWallet}>
            <MaterialCommunityIcons name="cash" size={16} color="#FACC15" />
            <Text style={styles.cashWalletText}>${cash}</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ width: '100%' }}>
          <Text style={styles.secHeader}>PERFORMANCE TUNE-UP</Text>
          {RACE_UPGRADES.map((u) => {
            const lvl = upgrades[u.key] ?? 1;
            const maxed = lvl >= 5;
            const cost = getRaceUpgradeCost(lvl);
            const afford = !maxed && cash >= cost;
            return (
              <View key={u.key} style={styles.upgradeRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.upName}>
                    {u.label} <Text style={styles.upLv}>Lv {lvl}/5</Text>
                  </Text>
                  <Text style={styles.upDesc}>{u.desc}</Text>
                  <View style={styles.pipRow}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <View
                        key={n}
                        style={[styles.pip, n <= lvl && styles.pipActive]}
                      />
                    ))}
                  </View>
                </View>
                <Pressable
                  disabled={maxed}
                  onPress={() => onUpgrade(u.key)}
                  style={[
                    styles.upBtn,
                    maxed
                      ? styles.btnOwned
                      : afford
                      ? styles.btnBuy
                      : styles.btnLock,
                  ]}
                >
                  <Text style={styles.upBtnText}>
                    {maxed ? 'MAX' : `$${cost}`}
                  </Text>
                </Pressable>
              </View>
            );
          })}

          <Text style={styles.secHeader}>SUPERCARS FLEET</Text>
          <View style={styles.carGrid}>
            {CAR_SKINS.map((c) => {
              const owned = unlockedSkins.includes(c.id);
              const active = selectedSkin === c.id;
              const afford = cash >= c.costCash;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => onSelectOrUnlockCar(c.id)}
                  style={[
                    styles.carCard,
                    active && styles.carCardSelected,
                  ]}
                >
                  <GarageCarPreviewSvg car={c} />
                  <Text style={styles.carName}>{c.name}</Text>
                  <Text style={styles.carTag}>{c.tagline}</Text>
                  <View
                    style={[
                      styles.carBtn,
                      active
                        ? styles.btnActive
                        : owned
                        ? styles.btnOwned
                        : afford
                        ? styles.btnBuy
                        : styles.btnLock,
                    ]}
                  >
                    <Text style={styles.carBtnText}>
                      {active ? 'DRIVING' : owned ? 'SELECT' : `$${c.costCash}`}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.secHeader}>CIRCUIT BIOME</Text>
          <View style={styles.biomeRow}>
            {(
              [
                'auto',
                'sky_circuit',
                'sunset_stadium',
                'cyber_neon',
                'canyon_piston',
                'turbo_tunnel',
              ] as const
            ).map((id) => {
              const label = id === 'auto' ? 'Auto Cycle' : CIRCUIT_BIOMES[id].name;
              const active = pinnedBiome === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => onSelectBiome(id)}
                  style={[styles.biomeChip, active && styles.biomeActive]}
                >
                  <Text style={[styles.biomeText, active && { color: '#FFFFFF' }]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={onClaimSponsorCash} style={styles.sponsorBtn}>
            <MaterialCommunityIcons name="gift-outline" size={18} color="#FACC15" />
            <Text style={styles.sponsorText}>+$450 SPONSOR BONUS CASH</Text>
          </Pressable>
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={[styles.primaryBtn, { backgroundColor: '#16A34A', marginTop: 12 }]}
        >
          <Text style={styles.primaryBtnText}>HIT THE TRACK</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

interface LevelsModalProps {
  visible: boolean;
  currentLevel: number;
  unlockedLevel: number;
  onSelectLevel: (lvl: number) => void;
  onClose: () => void;
}

export const RaceLevelsModal: React.FC<LevelsModalProps> = ({
  visible,
  currentLevel,
  unlockedLevel,
  onSelectLevel,
  onClose,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={[styles.card, { width: '88%' }]}>
        <Text style={styles.title}>RACE CHAMPIONSHIP</Text>
        <Text style={styles.subtitle}>
          Select unlocked circuits across all 5 scenic biomes
        </Text>
        <View style={styles.lvlGrid}>
          {Array.from({ length: Math.max(12, unlockedLevel + 3) }, (_, i) => {
            const lvl = i + 1;
            const unlocked = lvl <= unlockedLevel;
            const active = lvl === currentLevel;
            return (
              <Pressable
                key={lvl}
                disabled={!unlocked}
                onPress={() => {
                  onSelectLevel(lvl);
                  onClose();
                }}
                style={[
                  styles.lvlCell,
                  active && styles.lvlActive,
                  !unlocked && styles.lvlLocked,
                ]}
              >
                {unlocked ? (
                  <Text style={styles.lvlText}>{lvl}</Text>
                ) : (
                  <Ionicons name="lock-closed" size={16} color="#64748B" />
                )}
              </Pressable>
            );
          })}
        </View>
        <Pressable
          onPress={onClose}
          style={[styles.secBtn, { width: '100%', marginTop: 14, justifyContent: 'center' }]}
        >
          <Text style={styles.secBtnText}>CLOSE</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

interface PauseModalProps {
  visible: boolean;
  levelNumber: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export const RacePauseModal: React.FC<PauseModalProps> = ({
  visible,
  levelNumber,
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
      <View style={styles.card}>
        <Text style={styles.title}>RACE PAUSED</Text>
        <Text style={styles.subtitle}>Circuit Level {levelNumber}</Text>

        <View style={[styles.secRow, { marginTop: 14 }]}>
          <Pressable onPress={onToggleSound} style={styles.secBtn}>
            <Ionicons
              name={soundEnabled ? 'volume-high' : 'volume-mute'}
              size={18}
              color={soundEnabled ? '#4ADE80' : '#64748B'}
            />
            <Text style={styles.secBtnText}>
              Sound {soundEnabled ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
          <Pressable onPress={onToggleHaptics} style={styles.secBtn}>
            <MaterialCommunityIcons
              name="vibrate"
              size={18}
              color={hapticsEnabled ? '#4ADE80' : '#64748B'}
            />
            <Text style={styles.secBtnText}>
              Haptics {hapticsEnabled ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onResume}
          style={[styles.primaryBtn, { backgroundColor: '#16A34A', marginTop: 14 }]}
        >
          <Text style={styles.primaryBtnText}>RESUME RACE</Text>
        </Pressable>

        <View style={styles.secRow}>
          <Pressable onPress={onRestart} style={styles.secBtn}>
            <Ionicons name="refresh" size={16} color="#E2E8F0" />
            <Text style={styles.secBtnText}>Restart</Text>
          </Pressable>
          <Pressable onPress={onExit} style={styles.secBtn}>
            <Ionicons name="exit-outline" size={16} color="#94A3B8" />
            <Text style={styles.secBtnText}>Lobby</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    width: '86%',
    backgroundColor: '#0F172A',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#38BDF8',
    padding: 20,
    alignItems: 'center',
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeWin: { backgroundColor: '#EAB308' },
  badgeLose: { backgroundColor: '#EF4444' },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    textAlign: 'center',
  },
  statGrid: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 16,
    width: '100%',
  },
  statBox: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
  },
  statVal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  statLbl: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    marginTop: 2,
  },
  primaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  secRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  secBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#E2E8F0',
  },
  garageHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cashWallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#FACC15',
  },
  cashWalletText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FACC15',
  },
  secHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: '#38BDF8',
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
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 7,
  },
  upName: { fontSize: 14, fontWeight: '900', color: '#F8FAFC' },
  upLv: { fontSize: 12, color: '#4ADE80' },
  upDesc: { fontSize: 11, fontWeight: '600', color: '#94A3B8' },
  pipRow: { flexDirection: 'row', gap: 4, marginTop: 5 },
  pip: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#475569',
  },
  pipActive: { backgroundColor: '#22C55E', borderColor: '#4ADE80' },
  upBtn: {
    minWidth: 68,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  upBtnText: { fontSize: 12, fontWeight: '900', color: '#FFFFFF' },
  carGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  carCard: {
    width: '48%',
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
  },
  carCardSelected: { borderColor: '#FACC15' },
  swatch: {
    width: '100%',
    height: 16,
    borderRadius: 6,
    marginBottom: 6,
  },
  carName: { fontSize: 13, fontWeight: '900', color: '#F8FAFC', textAlign: 'center' },
  carTag: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    textAlign: 'center',
    minHeight: 26,
  },
  carBtn: {
    marginTop: 6,
    width: '100%',
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnActive: { backgroundColor: '#EAB308' },
  btnOwned: { backgroundColor: '#16A34A' },
  btnBuy: { backgroundColor: '#0284C7' },
  btnLock: { backgroundColor: '#334155' },
  carBtnText: { fontSize: 11, fontWeight: '900', color: '#FFFFFF' },
  biomeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  biomeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  biomeActive: { backgroundColor: '#0284C7', borderColor: '#38BDF8' },
  biomeText: { fontSize: 11, fontWeight: '800', color: '#94A3B8' },
  sponsorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(234, 179, 8, 0.16)',
    borderWidth: 1.5,
    borderColor: '#FACC15',
    marginBottom: 4,
  },
  sponsorText: { fontSize: 12, fontWeight: '900', color: '#FDE047' },
  lvlGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    justifyContent: 'center',
  },
  lvlCell: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lvlActive: { backgroundColor: '#22C55E', borderColor: '#86EFAC' },
  lvlLocked: { backgroundColor: '#0F172A', borderColor: '#1E293B' },
  lvlText: { fontSize: 16, fontWeight: '900', color: '#FFFFFF' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.97 }] },
});
