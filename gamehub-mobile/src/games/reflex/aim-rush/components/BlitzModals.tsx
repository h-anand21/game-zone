// ============================================================
// Bottle Shoot Blitz — Tactical Modals (Stage Select, Armory, Result, Pause)
// Clean gunmetal-and-crimson tactical UI matching shooter aesthetic.
// ============================================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Switch,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { RANGE_THEMES, RIFLE_SKINS } from '../themes';
import type { RangeThemeId, RifleSkinId } from '../types';

export const BlitzResultModal: React.FC<{
  visible: boolean;
  won: boolean;
  stageNumber: number;
  score: number;
  bestScore: number;
  hitsScored: number;
  requiredHits: number;
  accuracyPercent: number;
  coinsEarned: number;
  onPrimaryAction: () => void;
  onReplay: () => void;
  onOpenShop: () => void;
  onExit: () => void;
}> = ({
  visible,
  won,
  stageNumber,
  score,
  bestScore,
  hitsScored,
  requiredHits,
  accuracyPercent,
  coinsEarned,
  onPrimaryAction,
  onReplay,
  onOpenShop,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <View style={[styles.badgeCircle, won ? styles.badgeWin : styles.badgeLose]}>
          <Ionicons
            name={won ? 'trophy' : 'timer-outline'}
            size={30}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.modalTitle}>
          {won ? `STAGE ${stageNumber} CLEARED!` : 'TIME UP!'}
        </Text>
        <Text style={styles.modalSub}>
          {won
            ? `Precision Marksman • ${accuracyPercent}% Accuracy`
            : `Shattered ${hitsScored}/${requiredHits} target bottles`}
        </Text>

        <View style={styles.statsBox}>
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{score.toLocaleString()}</Text>
            <Text style={styles.statLbl}>SCORE</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{bestScore.toLocaleString()}</Text>
            <Text style={styles.statLbl}>BEST</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={[styles.statVal, { color: '#FACC15' }]}>+{coinsEarned}</Text>
            <Text style={styles.statLbl}>COINS</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={onPrimaryAction}
        >
          <Ionicons name={won ? 'arrow-forward-circle' : 'refresh'} size={20} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>
            {won ? `NEXT STAGE (${stageNumber + 1})` : 'RETRY STAGE'}
          </Text>
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
            onPress={onReplay}
          >
            <Ionicons name="reload" size={16} color="#E2E8F0" />
            <Text style={styles.secBtnText}>Replay</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
            onPress={onOpenShop}
          >
            <Ionicons name="color-palette-outline" size={16} color="#E2E8F0" />
            <Text style={styles.secBtnText}>Armory</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
            onPress={onExit}
          >
            <Ionicons name="exit-outline" size={16} color="#FCA5A5" />
            <Text style={[styles.secBtnText, { color: '#FCA5A5' }]}>Exit</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

export const BlitzStageModal: React.FC<{
  visible: boolean;
  currentStage: number;
  unlockedStage: number;
  onSelectStage: (stage: number) => void;
  onClose: () => void;
}> = ({ visible, currentStage, unlockedStage, onSelectStage, onClose }) => {
  const maxShow = Math.max(16, Math.ceil((unlockedStage + 4) / 4) * 4);
  const stages = Array.from({ length: maxShow }, (_, idx) => idx + 1);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={styles.sheetCard}>
          <View style={styles.sheetHeader}>
            <Text style={styles.modalTitle}>SELECT STAGE</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#F8FAFC" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.stageGrid}>
            {stages.map((st) => {
              const unlocked = st <= unlockedStage;
              const active = st === currentStage;
              return (
                <Pressable
                  key={st}
                  disabled={!unlocked}
                  onPress={() => onSelectStage(st)}
                  style={({ pressed }) => [
                    styles.stageTile,
                    active && styles.stageTileActive,
                    !unlocked && styles.stageTileLocked,
                    pressed && styles.pressed,
                  ]}
                >
                  {unlocked ? (
                    <Text style={styles.stageNumText}>{st}</Text>
                  ) : (
                    <Ionicons name="lock-closed" size={16} color="#64748B" />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export const BlitzArmoryModal: React.FC<{
  visible: boolean;
  coins: number;
  selectedSkin: RifleSkinId;
  unlockedSkins: RifleSkinId[];
  pinnedThemeId: RangeThemeId | 'auto';
  onSelectOrUnlockSkin: (skinId: RifleSkinId) => void;
  onSelectTheme: (theme: RangeThemeId | 'auto') => void;
  onClose: () => void;
}> = ({
  visible,
  coins,
  selectedSkin,
  unlockedSkins,
  pinnedThemeId,
  onSelectOrUnlockSkin,
  onSelectTheme,
  onClose,
}) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={styles.backdrop}>
      <View style={styles.sheetCard}>
        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.modalTitle}>SNIPER ARMORY</Text>
            <Text style={styles.coinBanner}>Coins: {coins.toLocaleString()}</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#F8FAFC" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionLabel}>Rifle & Scope Skins</Text>
          <View style={styles.optionList}>
            {Object.values(RIFLE_SKINS).map((sk) => {
              const owned = unlockedSkins.includes(sk.id);
              const active = selectedSkin === sk.id;
              const affordable = coins >= sk.cost;
              return (
                <Pressable
                  key={sk.id}
                  onPress={() => onSelectOrUnlockSkin(sk.id)}
                  style={({ pressed }) => [
                    styles.armoryRow,
                    active && styles.armoryRowActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.swatchDot, { backgroundColor: sk.stockWood, borderColor: sk.scopeInnerTrim }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.armoryTitle}>{sk.name}</Text>
                    <Text style={styles.armorySub}>
                      {owned ? (active ? 'Equipped' : 'Tap to equip') : `Unlock for ${sk.cost} coins`}
                    </Text>
                  </View>
                  {owned ? (
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={active ? '#22C55E' : '#94A3B8'}
                    />
                  ) : (
                    <View style={[styles.priceTag, !affordable && styles.priceTagDisabled]}>
                      <MaterialCommunityIcons name="circle-multiple" size={12} color="#FACC15" />
                      <Text style={styles.priceText}>{sk.cost}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Shooting Range Biome</Text>
          <View style={styles.themeGrid}>
            <Pressable
              onPress={() => onSelectTheme('auto')}
              style={[
                styles.themeChip,
                pinnedThemeId === 'auto' && styles.themeChipActive,
              ]}
            >
              <Text style={styles.themeChipText}>Auto Rotate</Text>
            </Pressable>
            {Object.values(RANGE_THEMES).map((th) => (
              <Pressable
                key={th.id}
                onPress={() => onSelectTheme(th.id)}
                style={[
                  styles.themeChip,
                  pinnedThemeId === th.id && styles.themeChipActive,
                ]}
              >
                <View style={[styles.themeColorPill, { backgroundColor: th.mesaLight }]} />
                <Text style={styles.themeChipText}>{th.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  </Modal>
);

export const BlitzPauseModal: React.FC<{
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
}> = ({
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
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <Text style={styles.modalTitle}>PAUSED</Text>
        <Text style={styles.modalSub}>Stage {stageNumber} • Bottle Shoot Blitz</Text>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Gunshot & Shatter SFX</Text>
          <Switch value={soundEnabled} onValueChange={onToggleSound} />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Recoil Haptics</Text>
          <Switch value={hapticsEnabled} onValueChange={onToggleHaptics} />
        </View>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, { marginTop: 14 }, pressed && styles.pressed]}
          onPress={onResume}
        >
          <Ionicons name="play" size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>RESUME</Text>
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable style={styles.secBtn} onPress={onRestart}>
            <Ionicons name="refresh" size={16} color="#E2E8F0" />
            <Text style={styles.secBtnText}>Restart</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onOpenShop}>
            <Ionicons name="color-palette-outline" size={16} color="#E2E8F0" />
            <Text style={styles.secBtnText}>Armory</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onExit}>
            <Ionicons name="exit-outline" size={16} color="#FCA5A5" />
            <Text style={[styles.secBtnText, { color: '#FCA5A5' }]}>Quit</Text>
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
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#141418',
    borderRadius: 20,
    borderWidth: 1.8,
    borderColor: '#DC2626',
    padding: 20,
    alignItems: 'center',
  },
  sheetCard: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '78%',
    backgroundColor: '#141418',
    borderRadius: 20,
    borderWidth: 1.8,
    borderColor: '#DC2626',
    padding: 18,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#27272A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeWin: {
    backgroundColor: '#16A34A',
    borderWidth: 2,
    borderColor: '#86EFAC',
  },
  badgeLose: {
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  modalSub: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 16,
  },
  coinBanner: {
    color: '#FACC15',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  statsBox: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#1F1F26',
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#3F3F46',
  },
  statVal: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },
  statLbl: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    backgroundColor: '#DC2626',
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  secondaryRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
    marginTop: 10,
  },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#27272A',
    paddingVertical: 10,
    borderRadius: 12,
  },
  secBtnText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  stageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 12,
  },
  stageTile: {
    width: 68,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#27272A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#3F3F46',
  },
  stageTileActive: {
    borderColor: '#EF4444',
    backgroundColor: '#7F1D1D',
  },
  stageTileLocked: {
    opacity: 0.45,
  },
  stageNumText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  sectionLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  optionList: {
    gap: 8,
  },
  armoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1F1F26',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.4,
    borderColor: '#27272A',
  },
  armoryRowActive: {
    borderColor: '#EF4444',
  },
  swatchDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
  },
  armoryTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  armorySub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 1,
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#3F3F46',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  priceTagDisabled: {
    opacity: 0.45,
  },
  priceText: {
    color: '#FEF9C3',
    fontSize: 12,
    fontWeight: '800',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 12,
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1F1F26',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#3F3F46',
  },
  themeChipActive: {
    borderColor: '#EF4444',
    backgroundColor: '#450A0A',
  },
  themeColorPill: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  themeChipText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  toggleLabel: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
});
