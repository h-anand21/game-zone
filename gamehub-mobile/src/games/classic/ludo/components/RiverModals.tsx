// ============================================================
// Shark Dodge 3D — Wipeout Result, Boat Hangar, Leaderboard & Pause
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
import Svg, { Circle, Polygon, Rect } from 'react-native-svg';
import { BOAT_SKINS, RIVER_THEMES } from '../themes';
import type { BoatSkinId, LeaderboardEntry, RiverThemeId } from '../types';

const BoatBadgeSvg: React.FC<{ skinId: BoatSkinId }> = React.memo(({ skinId }) => {
  const skin = BOAT_SKINS.find((b) => b.id === skinId) ?? BOAT_SKINS[0];
  return (
    <Svg width={70} height={70} viewBox="0 0 70 70">
      <Circle cx={35} cy={35} r={32} fill="#064E3B" stroke={skin.bowColor} strokeWidth={2.5} />
      <Polygon
        points="35,11 47,26 48,53 22,53 23,26"
        fill={skin.hullColor}
        stroke="#0F172A"
        strokeWidth={1.5}
      />
      <Polygon points="35,11 43,23 27,23" fill={skin.bowColor} />
      <Rect x={29} y={28} width={12} height={19} rx={3} fill="#44403C" />
      <Circle cx={35} cy={37} r={4.2} fill={skin.vestColor} />
    </Svg>
  );
});
BoatBadgeSvg.displayName = 'BoatBadgeSvg';

interface GameOverModalProps {
  visible: boolean;
  dodged: number;
  bestScore: number;
  isNewBest: boolean;
  coinsEarned: number;
  onPlayAgain: () => void;
  onOpenHangar: () => void;
  onOpenLeaderboard: () => void;
  onExit: () => void;
}

export const RiverGameOverModal: React.FC<GameOverModalProps> = ({
  visible,
  dodged,
  bestScore,
  isNewBest,
  coinsEarned,
  onPlayAgain,
  onOpenHangar,
  onOpenLeaderboard,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <MaterialCommunityIcons name="shark-fin" size={34} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>
          {isNewBest ? 'NEW RIVER RECORD!' : 'SHARK WIPEOUT!'}
        </Text>
        <Text style={styles.subtitle}>
          {isNewBest
            ? 'Unbelievable steering across the jungle rapids!'
            : 'Watch twin shark ambushes and hug clean water lanes.'}
        </Text>

        <View style={styles.statGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{dodged}</Text>
            <Text style={styles.statLbl}>DODGED</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: '#E9C46A' }]}>{bestScore}</Text>
            <Text style={styles.statLbl}>BEST</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: '#FACC15' }]}>+{coinsEarned}</Text>
            <Text style={styles.statLbl}>COINS</Text>
          </View>
        </View>

        <Pressable
          onPress={onPlayAgain}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: '#10B981' },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="refresh" size={19} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>SAIL AGAIN</Text>
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable onPress={onOpenHangar} style={styles.secBtn}>
            <MaterialCommunityIcons name="sail-boat" size={16} color="#FDE047" />
            <Text style={styles.secBtnText}>Boats</Text>
          </Pressable>
          <Pressable onPress={onOpenLeaderboard} style={styles.secBtn}>
            <Ionicons name="trophy-outline" size={16} color="#38BDF8" />
            <Text style={styles.secBtnText}>Ranks</Text>
          </Pressable>
          <Pressable onPress={onExit} style={styles.secBtn}>
            <Ionicons name="exit-outline" size={16} color="#94A3B8" />
            <Text style={styles.secBtnText}>Exit</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

interface BoatHangarModalProps {
  visible: boolean;
  coins: number;
  selectedSkin: BoatSkinId;
  unlockedSkins: BoatSkinId[];
  selectedTheme: RiverThemeId;
  onSelectOrUnlockSkin: (skinId: BoatSkinId) => void;
  onSelectTheme: (themeId: RiverThemeId) => void;
  onClaimSupplyCoins: () => void;
  onClose: () => void;
}

export const BoatHangarModal: React.FC<BoatHangarModalProps> = ({
  visible,
  coins,
  selectedSkin,
  unlockedSkins,
  selectedTheme,
  onSelectOrUnlockSkin,
  onSelectTheme,
  onClaimSupplyCoins,
  onClose,
}) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={styles.backdrop}>
      <View style={[styles.card, { width: '92%', maxHeight: '85%' }]}>
        <View style={styles.shopHeader}>
          <Text style={styles.title}>3D BOAT DOCK</Text>
          <View style={styles.coinWallet}>
            <MaterialCommunityIcons name="sail-boat" size={16} color="#FACC15" />
            <Text style={styles.coinWalletText}>{coins}</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ width: '100%' }}>
          <Text style={styles.secHeader}>FLEET & PERKS</Text>
          <View style={styles.grid}>
            {BOAT_SKINS.map((boat) => {
              const owned = unlockedSkins.includes(boat.id);
              const active = selectedSkin === boat.id;
              const afford = coins >= boat.costCoins;
              return (
                <Pressable
                  key={boat.id}
                  onPress={() => onSelectOrUnlockSkin(boat.id)}
                  style={({ pressed }) => [
                    styles.boatCard,
                    active && styles.boatCardActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <BoatBadgeSvg skinId={boat.id} />
                  <Text style={styles.boatName}>{boat.name}</Text>
                  <Text style={styles.boatTag}>{boat.tagline}</Text>
                  <View
                    style={[
                      styles.boatBtn,
                      active
                        ? styles.btnEquipped
                        : owned
                        ? styles.btnUse
                        : afford
                        ? styles.btnBuy
                        : styles.btnLocked,
                    ]}
                  >
                    <Text style={styles.btnText}>
                      {active
                        ? 'SAILING'
                        : owned
                        ? 'SELECT'
                        : `${boat.costCoins} COINS`}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.secHeader}>RIVER BIOME</Text>
          <View style={styles.themeRow}>
            {(['emerald_jungle', 'sunset_canyon', 'neon_bayou'] as RiverThemeId[]).map(
              (id) => {
                const active = selectedTheme === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => onSelectTheme(id)}
                    style={[styles.themeChip, active && styles.themeChipActive]}
                  >
                    <Text
                      style={[
                        styles.themeText,
                        active && { color: '#FFFFFF' },
                      ]}
                    >
                      {RIVER_THEMES[id].name}
                    </Text>
                  </Pressable>
                );
              }
            )}
          </View>

          <Pressable
            onPress={onClaimSupplyCoins}
            style={({ pressed }) => [styles.bonusBtn, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="gift-outline" size={18} color="#FDE047" />
            <Text style={styles.bonusText}>+60 BONUS DOCK COINS</Text>
          </Pressable>
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: '#10B981', marginTop: 12 },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryBtnText}>LAUNCH BOAT</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

interface LeaderboardModalProps {
  visible: boolean;
  bestScore: number;
  totalDodged: number;
  entries: LeaderboardEntry[];
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  visible,
  bestScore,
  totalDodged,
  entries,
  onClose,
}) => {
  const rankTitle =
    bestScore >= 120
      ? 'Apex River Ghost'
      : bestScore >= 50
      ? 'Jungle Shark Tamer'
      : bestScore >= 20
      ? 'Rapids Navigator'
      : 'Rookie Skipper';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={[styles.card, { width: '88%' }]}>
          <Ionicons name="trophy" size={34} color="#FACC15" style={{ marginBottom: 6 }} />
          <Text style={styles.title}>RIVER LEADERBOARD</Text>
          <Text style={styles.subtitle}>Rank: {rankTitle}</Text>

          <View style={styles.statGrid}>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: '#E9C46A' }]}>{bestScore}</Text>
              <Text style={styles.statLbl}>BEST DODGED</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{totalDodged}</Text>
              <Text style={styles.statLbl}>CAREER SHARKS</Text>
            </View>
          </View>

          <View style={{ width: '100%', gap: 6, marginBottom: 14 }}>
            {entries.length === 0 ? (
              <Text style={[styles.subtitle, { marginVertical: 12 }]}>
                Dodge sharks to record your top river runs!
              </Text>
            ) : (
              entries.slice(0, 5).map((e, idx) => (
                <View key={`${e.timestamp}_${idx}`} style={styles.leaderRow}>
                  <Text style={styles.leaderRank}>#{idx + 1}</Text>
                  <Text style={styles.leaderBoat}>{e.boatName}</Text>
                  <Text style={styles.leaderScore}>{e.score} DODGED</Text>
                </View>
              ))
            )}
          </View>

          <Pressable
            onPress={onClose}
            style={[styles.primaryBtn, { backgroundColor: '#0D9488' }]}
          >
            <Text style={styles.primaryBtnText}>BACK TO RIVER</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

interface PauseModalProps {
  visible: boolean;
  dodged: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export const RiverPauseModal: React.FC<PauseModalProps> = ({
  visible,
  dodged,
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
        <Text style={styles.title}>CRUISE PAUSED</Text>
        <Text style={styles.subtitle}>Sharks Dodged: {dodged}</Text>

        <View style={styles.secondaryRow}>
          <Pressable onPress={onToggleSound} style={styles.secBtn}>
            <Ionicons
              name={soundEnabled ? 'volume-high' : 'volume-mute'}
              size={18}
              color={soundEnabled ? '#34D399' : '#64748B'}
            />
            <Text style={styles.secBtnText}>
              Sound {soundEnabled ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
          <Pressable onPress={onToggleHaptics} style={styles.secBtn}>
            <MaterialCommunityIcons
              name="vibrate"
              size={18}
              color={hapticsEnabled ? '#34D399' : '#64748B'}
            />
            <Text style={styles.secBtnText}>
              Haptics {hapticsEnabled ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onResume}
          style={[styles.primaryBtn, { backgroundColor: '#10B981', marginTop: 14 }]}
        >
          <Text style={styles.primaryBtnText}>RESUME</Text>
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable onPress={onRestart} style={styles.secBtn}>
            <Ionicons name="refresh" size={16} color="#E2E8F0" />
            <Text style={styles.secBtnText}>Restart</Text>
          </Pressable>
          <Pressable onPress={onExit} style={styles.secBtn}>
            <Ionicons name="exit-outline" size={16} color="#94A3B8" />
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
    backgroundColor: 'rgba(2, 44, 34, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    width: '86%',
    backgroundColor: '#062C2B',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#14B8A6',
    padding: 20,
    alignItems: 'center',
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#99F6E4',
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
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: '#0A3E3C',
    borderWidth: 1,
    borderColor: '#115E59',
    alignItems: 'center',
  },
  statVal: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  statLbl: {
    fontSize: 10,
    fontWeight: '800',
    color: '#99F6E4',
    letterSpacing: 0.8,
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
  secondaryRow: {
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
    backgroundColor: '#0A3E3C',
    borderWidth: 1,
    borderColor: '#115E59',
  },
  secBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#E2E8F0',
  },
  shopHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  coinWallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#0A3E3C',
    borderWidth: 1.5,
    borderColor: '#FACC15',
  },
  coinWalletText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FEF08A',
  },
  secHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: '#5EEAD4',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  boatCard: {
    width: '48%',
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#0A3E3C',
    borderWidth: 1.5,
    borderColor: '#115E59',
    alignItems: 'center',
  },
  boatCardActive: {
    borderColor: '#FACC15',
  },
  boatName: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  boatTag: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '600',
    color: '#99F6E4',
    textAlign: 'center',
    minHeight: 26,
  },
  boatBtn: {
    marginTop: 6,
    width: '100%',
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnEquipped: { backgroundColor: '#EAB308' },
  btnUse: { backgroundColor: '#10B981' },
  btnBuy: { backgroundColor: '#0284C7' },
  btnLocked: { backgroundColor: '#1E293B' },
  btnText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  themeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  themeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#0A3E3C',
    borderWidth: 1,
    borderColor: '#115E59',
  },
  themeChipActive: {
    backgroundColor: '#0D9488',
    borderColor: '#5EEAD4',
  },
  themeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#99F6E4',
  },
  bonusBtn: {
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
  bonusText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FEF08A',
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#0A3E3C',
    borderWidth: 1,
    borderColor: '#115E59',
  },
  leaderRank: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FACC15',
    width: 32,
  },
  leaderBoat: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  leaderScore: {
    fontSize: 12,
    fontWeight: '900',
    color: '#5EEAD4',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
