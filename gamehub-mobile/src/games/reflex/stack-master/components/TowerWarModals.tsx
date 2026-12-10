// ============================================================
// Tower War - Tactical Conquest — Modals (Stages, Armory, Result, Pause)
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
import { ARMORY_SKINS, BIOME_PALETTES } from '../themes';
import type { ArmorySkinId, BiomeId, UpgradeLevels } from '../types';

const BIOME_KEYS: (BiomeId | 'auto')[] = ['auto', 'forest', 'desert', 'snow', 'cavern'];
const SKIN_KEYS: ArmorySkinId[] = [
  'classic_steel',
  'desert_camo',
  'arctic_ops',
  'obsidian_elite',
];

// ------------------------------------------------------------
// 1. STAGE CAMPAIGN SELECTOR MODAL
// ------------------------------------------------------------
interface TowerStageModalProps {
  visible: boolean;
  currentStage: number;
  unlockedStage: number;
  onSelectStage: (stage: number) => void;
  onClose: () => void;
}

export const TowerStageModal: React.FC<TowerStageModalProps> = React.memo(
  ({ visible, currentStage, unlockedStage, onSelectStage, onClose }) => {
    const totalShown = Math.max(16, unlockedStage + 4);
    const list = Array.from({ length: totalShown }, (_, idx) => idx + 1);

    return (
      <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>CAMPAIGN SECTORS</Text>
              <Pressable onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color="#E2E8F0" />
              </Pressable>
            </View>

            <ScrollView style={styles.scrollArea} contentContainerStyle={styles.gridWrap}>
              {list.map((st) => {
                const locked = st > unlockedStage;
                const active = st === currentStage;
                return (
                  <Pressable
                    key={st}
                    disabled={locked}
                    onPress={() => onSelectStage(st)}
                    style={[
                      styles.stageCell,
                      active && styles.stageCellActive,
                      locked && styles.stageCellLocked,
                    ]}
                  >
                    {locked ? (
                      <Ionicons name="lock-closed" size={18} color="#64748B" />
                    ) : (
                      <Text style={[styles.stageNum, active && styles.stageNumActive]}>
                        {st}
                      </Text>
                    )}
                    <Text style={styles.stageSub}>
                      {st <= 3 ? 'Forest' : st <= 6 ? 'Desert' : st <= 9 ? 'Tundra' : 'Cavern'}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }
);

TowerStageModal.displayName = 'TowerStageModal';

// ------------------------------------------------------------
// 2. ARMORY, TACTICAL UPGRADES & BIOME SHOP MODAL
// ------------------------------------------------------------
interface TowerArmoryModalProps {
  visible: boolean;
  coins: number;
  selectedSkin: ArmorySkinId;
  unlockedSkins: ArmorySkinId[];
  pinnedBiome: BiomeId | 'auto';
  upgrades: UpgradeLevels;
  onUpgradeStat: (key: keyof UpgradeLevels) => void;
  onSelectOrUnlockSkin: (skinId: ArmorySkinId) => void;
  onSelectBiome: (biome: BiomeId | 'auto') => void;
  onClose: () => void;
}

interface UpgradeCardSpec {
  key: keyof UpgradeLevels;
  title: string;
  desc: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
}

const UPGRADE_CARDS: UpgradeCardSpec[] = [
  {
    key: 'startTroops',
    title: 'Stronghold Garrison',
    desc: '+2 Starting Troops per Lv',
    icon: 'account-group',
  },
  {
    key: 'spawnRate',
    title: 'Rapid Conscription',
    desc: '+12% Spawn Speed per Lv',
    icon: 'factory',
  },
  {
    key: 'marchSpeed',
    title: 'Swift Boots & Tracks',
    desc: '+10% March Speed per Lv',
    icon: 'speedometer',
  },
];

export const TowerArmoryModal: React.FC<TowerArmoryModalProps> = React.memo(
  ({
    visible,
    coins,
    selectedSkin,
    unlockedSkins,
    pinnedBiome,
    upgrades,
    onUpgradeStat,
    onSelectOrUnlockSkin,
    onSelectBiome,
    onClose,
  }) => (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>COMMAND ARMORY</Text>
              <Text style={styles.coinBanner}>Coins: {coins.toLocaleString()}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#E2E8F0" />
            </Pressable>
          </View>

          <ScrollView style={styles.scrollArea} contentContainerStyle={styles.shopList}>
            <Text style={styles.sectionLabel}>COMMANDER UPGRADES</Text>
            {UPGRADE_CARDS.map((u) => {
              const lv = upgrades[u.key];
              const isMax = lv >= 5;
              const cost = 60 + lv * 50;
              const canAfford = coins >= cost;

              return (
                <View key={u.key} style={styles.shopRow}>
                  <View style={styles.shopInfo}>
                    <View style={styles.shopTitleRow}>
                      <MaterialCommunityIcons name={u.icon} size={18} color="#38BDF8" />
                      <Text style={styles.shopName}>{u.title}</Text>
                    </View>
                    <Text style={styles.shopDesc}>
                      {u.desc} (Lv {lv}/5)
                    </Text>
                  </View>

                  <Pressable
                    disabled={isMax || !canAfford}
                    onPress={() => onUpgradeStat(u.key)}
                    style={[
                      styles.buyBtn,
                      (isMax || !canAfford) && styles.buyBtnDisabled,
                    ]}
                  >
                    <Text style={styles.buyBtnText}>{isMax ? 'MAX' : `${cost}`}</Text>
                  </Pressable>
                </View>
              );
            })}

            <Text style={styles.sectionLabel}>FORTRESS SKINS</Text>
            {SKIN_KEYS.map((id) => {
              const spec = ARMORY_SKINS[id];
              const owned = unlockedSkins.includes(id);
              const active = selectedSkin === id;
              const canAfford = coins >= spec.cost;

              return (
                <Pressable
                  key={id}
                  onPress={() => onSelectOrUnlockSkin(id)}
                  style={[styles.shopRow, active && styles.shopRowActive]}
                >
                  <View style={styles.shopInfo}>
                    <View style={styles.shopTitleRow}>
                      <View
                        style={[styles.swatchDot, { backgroundColor: spec.badgeColor }]}
                      />
                      <Text style={styles.shopName}>{spec.name}</Text>
                    </View>
                    <Text style={styles.shopDesc}>
                      {active ? 'Equipped' : owned ? 'Owned — Tap to Equip' : `${spec.cost} Coins`}
                    </Text>
                  </View>
                  <View style={[styles.buyBtn, active && styles.equippedBadge, !owned && !canAfford && styles.buyBtnDisabled]}>
                    <Text style={styles.buyBtnText}>
                      {active ? 'ACTIVE' : owned ? 'EQUIP' : `${spec.cost}`}
                    </Text>
                  </View>
                </Pressable>
              );
            })}

            <Text style={styles.sectionLabel}>BIOME TERRAIN PREVIEW</Text>
            <View style={styles.biomeRow}>
              {BIOME_KEYS.map((b) => {
                const active = pinnedBiome === b;
                const label = b === 'auto' ? 'Auto' : BIOME_PALETTES[b].label.split(' ')[0];
                return (
                  <Pressable
                    key={b}
                    onPress={() => onSelectBiome(b)}
                    style={[styles.biomeChip, active && styles.biomeChipActive]}
                  >
                    <Text style={[styles.biomeChipText, active && styles.biomeChipTextActive]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
);

TowerArmoryModal.displayName = 'TowerArmoryModal';

// ------------------------------------------------------------
// 3. VICTORY / DEFEAT BATTLE RESULT MODAL
// ------------------------------------------------------------
interface TowerResultModalProps {
  visible: boolean;
  won: boolean;
  stageNumber: number;
  score: number;
  bestScore: number;
  capturesCount: number;
  unitsEliminated: number;
  coinsEarned: number;
  onPrimaryAction: () => void;
  onReplay: () => void;
  onOpenShop: () => void;
  onExit: () => void;
}

export const TowerResultModal: React.FC<TowerResultModalProps> = React.memo(
  ({
    visible,
    won,
    stageNumber,
    score,
    bestScore,
    capturesCount,
    unitsEliminated,
    coinsEarned,
    onPrimaryAction,
    onReplay,
    onOpenShop,
    onExit,
  }) => (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onExit}>
      <View style={styles.backdrop}>
        <View style={styles.resultCard}>
          <View style={[styles.resultBadge, won ? styles.badgeWin : styles.badgeLose]}>
            <MaterialCommunityIcons
              name={won ? 'crown' : 'skull-crossbones'}
              size={34}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.resultHeading}>{won ? 'SECTOR CONQUERED!' : 'BASE OVERRUN'}</Text>
          <Text style={styles.resultSub}>
            Stage {stageNumber} • Best {bestScore.toLocaleString()}
          </Text>

          <View style={styles.statGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{score.toLocaleString()}</Text>
              <Text style={styles.statLbl}>SCORE</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{capturesCount}</Text>
              <Text style={styles.statLbl}>CAPTURES</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{unitsEliminated}</Text>
              <Text style={styles.statLbl}>KO UNITS</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: '#FACC15' }]}>+{coinsEarned}</Text>
              <Text style={styles.statLbl}>COINS</Text>
            </View>
          </View>

          <Pressable onPress={onPrimaryAction} style={[styles.primaryBtn, !won && styles.retryBtn]}>
            <Text style={styles.primaryBtnText}>
              {won ? `NEXT SECTOR (${stageNumber + 1})` : 'RETRY SECTOR'}
            </Text>
          </Pressable>

          <View style={styles.secondaryActions}>
            <Pressable onPress={onReplay} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Replay</Text>
            </Pressable>
            <Pressable onPress={onOpenShop} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Armory</Text>
            </Pressable>
            <Pressable onPress={onExit} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Lobby</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
);

TowerResultModal.displayName = 'TowerResultModal';

// ------------------------------------------------------------
// 4. PAUSE & AUDIO/HAPTICS MODAL
// ------------------------------------------------------------
interface TowerPauseModalProps {
  visible: boolean;
  stageNumber: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenShop: () => void;
  onExit: () => void;
}

export const TowerPauseModal: React.FC<TowerPauseModalProps> = React.memo(
  ({
    visible,
    stageNumber,
    soundEnabled,
    hapticsEnabled,
    onToggleSound,
    onToggleHaptics,
    onResume,
    onRestart,
    onOpenShop,
    onExit,
  }) => (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onResume}>
      <View style={styles.backdrop}>
        <View style={styles.resultCard}>
          <Text style={styles.resultHeading}>BATTLE PAUSED</Text>
          <Text style={styles.resultSub}>Sector {stageNumber}</Text>

          <View style={styles.toggleList}>
            <Pressable onPress={onToggleSound} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Military SFX</Text>
              <Text style={[styles.toggleVal, soundEnabled && styles.toggleOn]}>
                {soundEnabled ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
            <Pressable onPress={onToggleHaptics} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Tactical Haptics</Text>
              <Text style={[styles.toggleVal, hapticsEnabled && styles.toggleOn]}>
                {hapticsEnabled ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          </View>

          <Pressable onPress={onResume} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>RESUME BATTLE</Text>
          </Pressable>

          <View style={styles.secondaryActions}>
            <Pressable onPress={onRestart} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Restart</Text>
            </Pressable>
            <Pressable onPress={onOpenShop} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Armory</Text>
            </Pressable>
            <Pressable onPress={onExit} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Exit</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
);

TowerPauseModal.displayName = 'TowerPauseModal';

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '82%',
    backgroundColor: '#0F172A',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#334155',
    padding: 16,
  },
  resultCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#0F172A',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#334155',
    padding: 20,
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  coinBanner: {
    color: '#FACC15',
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollArea: {
    maxHeight: 420,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingVertical: 6,
  },
  stageCell: {
    width: 72,
    height: 70,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  stageCellActive: {
    borderColor: '#38BDF8',
    backgroundColor: '#1E3A8A',
  },
  stageCellLocked: {
    opacity: 0.48,
  },
  stageNum: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
  },
  stageNumActive: {
    color: '#FEF08A',
  },
  stageSub: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  shopList: {
    gap: 9,
    paddingBottom: 8,
  },
  sectionLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.9,
    marginTop: 6,
  },
  shopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 11,
    borderWidth: 1.2,
    borderColor: '#334155',
  },
  shopRowActive: {
    borderColor: '#38BDF8',
  },
  shopInfo: {
    flex: 1,
    paddingRight: 10,
  },
  shopTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  swatchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  shopName: {
    color: '#F8FAFC',
    fontSize: 13.5,
    fontWeight: '800',
  },
  shopDesc: {
    color: '#94A3B8',
    fontSize: 11.5,
    marginTop: 2,
  },
  buyBtn: {
    minWidth: 66,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    alignItems: 'center',
  },
  equippedBadge: {
    backgroundColor: '#0EA5E9',
  },
  buyBtnDisabled: {
    backgroundColor: '#334155',
    opacity: 0.6,
  },
  buyBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
  },
  biomeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  biomeChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  biomeChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#93C5FD',
  },
  biomeChipText: {
    color: '#CBD5E1',
    fontSize: 11.5,
    fontWeight: '800',
  },
  biomeChipTextActive: {
    color: '#FFFFFF',
  },
  resultBadge: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeWin: {
    backgroundColor: '#2563EB',
  },
  badgeLose: {
    backgroundColor: '#DC2626',
  },
  resultHeading: {
    color: '#F8FAFC',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  resultSub: {
    color: '#94A3B8',
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 3,
    marginBottom: 14,
  },
  statGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingVertical: 9,
    alignItems: 'center',
  },
  statVal: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '900',
  },
  statLbl: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
  },
  toggleList: {
    width: '100%',
    gap: 8,
    marginBottom: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  toggleLabel: {
    color: '#E2E8F0',
    fontSize: 13.5,
    fontWeight: '700',
  },
  toggleVal: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '900',
  },
  toggleOn: {
    color: '#38BDF8',
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#2563EB',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  retryBtn: {
    backgroundColor: '#EA580C',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  secondaryActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '800',
  },
});
