// ============================================================
// Rope Bottle Shot — Spotlight Void Modals
// Stage Result, Stage Selector, Armory Skins & Themes, Pause.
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
import { GALLERY_THEMES, PISTOL_SKINS } from '../themes';
import type { GalleryThemeId, PistolSkinId } from '../types';

export const PendulumResultModal: React.FC<{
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
        <View style={[styles.badge, won ? styles.badgeWin : styles.badgeLose]}>
          <Ionicons name={won ? 'trophy' : 'close-circle'} size={30} color="#FFFFFF" />
        </View>

        <Text style={styles.title}>
          {won ? `STAGE ${stageNumber} CLEARED!` : 'OUT OF AMMO!'}
        </Text>
        <Text style={styles.sub}>
          {won
            ? `Deadshot Timing • ${accuracyPercent}% Accuracy`
            : `Shattered ${hitsScored}/${requiredHits} bottles`}
        </Text>

        <View style={styles.statsBox}>
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{score.toLocaleString()}</Text>
            <Text style={styles.statLbl}>SCORE</Text>
          </View>
          <View style={styles.statDiv} />
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{bestScore.toLocaleString()}</Text>
            <Text style={styles.statLbl}>BEST</Text>
          </View>
          <View style={styles.statDiv} />
          <View style={styles.statCol}>
            <Text style={[styles.statVal, { color: '#FACC15' }]}>+{coinsEarned}</Text>
            <Text style={styles.statLbl}>COINS</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={onPrimaryAction}
        >
          <Ionicons name={won ? 'arrow-forward-circle' : 'refresh'} size={20} color="#09090B" />
          <Text style={styles.primaryText}>
            {won ? `NEXT STAGE (${stageNumber + 1})` : 'RETRY STAGE'}
          </Text>
        </Pressable>

        <View style={styles.secRow}>
          <Pressable style={styles.secBtn} onPress={onReplay}>
            <Ionicons name="reload" size={16} color="#E2E8F0" />
            <Text style={styles.secText}>Replay</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onOpenShop}>
            <Ionicons name="color-palette-outline" size={16} color="#E2E8F0" />
            <Text style={styles.secText}>Armory</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onExit}>
            <Ionicons name="exit-outline" size={16} color="#FCA5A5" />
            <Text style={[styles.secText, { color: '#FCA5A5' }]}>Exit</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

export const PendulumStageModal: React.FC<{
  visible: boolean;
  currentStage: number;
  unlockedStage: number;
  onSelectStage: (st: number) => void;
  onClose: () => void;
}> = ({ visible, currentStage, unlockedStage, onSelectStage, onClose }) => {
  const maxShow = Math.max(16, Math.ceil((unlockedStage + 4) / 4) * 4);
  const list = Array.from({ length: maxShow }, (_, idx) => idx + 1);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={styles.sheetCard}>
          <View style={styles.sheetHead}>
            <Text style={styles.title}>SELECT STAGE</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#F8FAFC" />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.stageGrid}>
            {list.map((st) => {
              const unlocked = st <= unlockedStage;
              const active = st === currentStage;
              return (
                <Pressable
                  key={st}
                  disabled={!unlocked}
                  onPress={() => onSelectStage(st)}
                  style={[
                    styles.stageTile,
                    active && styles.stageTileActive,
                    !unlocked && styles.locked,
                  ]}
                >
                  {unlocked ? (
                    <Text style={styles.stageNum}>{st}</Text>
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

export const PendulumArmoryModal: React.FC<{
  visible: boolean;
  coins: number;
  selectedSkin: PistolSkinId;
  unlockedSkins: PistolSkinId[];
  pinnedThemeId: GalleryThemeId | 'auto';
  onSelectOrUnlockSkin: (skinId: PistolSkinId) => void;
  onSelectTheme: (theme: GalleryThemeId | 'auto') => void;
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
        <View style={styles.sheetHead}>
          <View>
            <Text style={styles.title}>PISTOL ARMORY</Text>
            <Text style={styles.coinLabel}>Coins: {coins.toLocaleString()}</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#F8FAFC" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionLbl}>Handgun Finish</Text>
          <View style={styles.optList}>
            {Object.values(PISTOL_SKINS).map((sk) => {
              const owned = unlockedSkins.includes(sk.id);
              const active = selectedSkin === sk.id;
              const canAfford = coins >= sk.cost;
              return (
                <Pressable
                  key={sk.id}
                  onPress={() => onSelectOrUnlockSkin(sk.id)}
                  style={[styles.armRow, active && styles.armRowActive]}
                >
                  <View
                    style={[
                      styles.swatch,
                      { backgroundColor: sk.slideTop, borderColor: sk.sightGlow },
                    ]}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.armName}>{sk.name}</Text>
                    <Text style={styles.armSub}>
                      {owned ? (active ? 'Equipped' : 'Tap to equip') : `Unlock for ${sk.cost} coins`}
                    </Text>
                  </View>
                  {owned ? (
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={active ? '#FACC15' : '#94A3B8'}
                    />
                  ) : (
                    <View style={[styles.pricePill, !canAfford && styles.locked]}>
                      <MaterialCommunityIcons name="circle-multiple" size={12} color="#FACC15" />
                      <Text style={styles.priceVal}>{sk.cost}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLbl, { marginTop: 14 }]}>Gallery Spotlight</Text>
          <View style={styles.themeRow}>
            <Pressable
              onPress={() => onSelectTheme('auto')}
              style={[styles.themeChip, pinnedThemeId === 'auto' && styles.themeChipActive]}
            >
              <Text style={styles.themeChipText}>Auto Rotate</Text>
            </Pressable>
            {Object.values(GALLERY_THEMES).map((th) => (
              <Pressable
                key={th.id}
                onPress={() => onSelectTheme(th.id)}
                style={[styles.themeChip, pinnedThemeId === th.id && styles.themeChipActive]}
              >
                <View style={[styles.dot, { backgroundColor: th.spotlightInner }]} />
                <Text style={styles.themeChipText}>{th.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  </Modal>
);

export const PendulumPauseModal: React.FC<{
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
        <Text style={styles.title}>PAUSED</Text>
        <Text style={styles.sub}>Stage {stageNumber} • Rope Bottle Shot</Text>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLbl}>Pistol & Shatter SFX</Text>
          <Switch value={soundEnabled} onValueChange={onToggleSound} />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLbl}>Recoil Haptics</Text>
          <Switch value={hapticsEnabled} onValueChange={onToggleHaptics} />
        </View>

        <Pressable
          style={[styles.primaryBtn, { marginTop: 14 }]}
          onPress={onResume}
        >
          <Ionicons name="play" size={18} color="#09090B" />
          <Text style={styles.primaryText}>RESUME</Text>
        </Pressable>

        <View style={styles.secRow}>
          <Pressable style={styles.secBtn} onPress={onRestart}>
            <Ionicons name="refresh" size={16} color="#E2E8F0" />
            <Text style={styles.secText}>Restart</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onOpenShop}>
            <Ionicons name="color-palette-outline" size={16} color="#E2E8F0" />
            <Text style={styles.secText}>Armory</Text>
          </Pressable>
          <Pressable style={styles.secBtn} onPress={onExit}>
            <Ionicons name="exit-outline" size={16} color="#FCA5A5" />
            <Text style={[styles.secText, { color: '#FCA5A5' }]}>Quit</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 2, 5, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#121216',
    borderRadius: 20,
    borderWidth: 1.6,
    borderColor: '#FACC15',
    padding: 20,
    alignItems: 'center',
  },
  sheetCard: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '78%',
    backgroundColor: '#121216',
    borderRadius: 20,
    borderWidth: 1.6,
    borderColor: '#FACC15',
    padding: 18,
  },
  sheetHead: {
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
  badge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeWin: {
    backgroundColor: '#CA8A04',
    borderWidth: 2,
    borderColor: '#FEF08A',
  },
  badgeLose: {
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  sub: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 4,
    marginBottom: 16,
  },
  coinLabel: {
    color: '#FACC15',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  statsBox: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#1C1C22',
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  statCol: { flex: 1, alignItems: 'center' },
  statDiv: { width: 1, backgroundColor: '#3F3F46' },
  statVal: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  statLbl: { color: '#94A3B8', fontSize: 10, fontWeight: '700', marginTop: 2 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    backgroundColor: '#FACC15',
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryText: {
    color: '#09090B',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  secRow: { flexDirection: 'row', width: '100%', gap: 8, marginTop: 10 },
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
  secText: { color: '#E2E8F0', fontSize: 12, fontWeight: '700' },
  stageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 12 },
  stageTile: {
    width: 68,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#27272A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    borderColor: '#3F3F46',
  },
  stageTileActive: { borderColor: '#FACC15', backgroundColor: '#422006' },
  locked: { opacity: 0.45 },
  stageNum: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  sectionLbl: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  optList: { gap: 8 },
  armRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1C1C22',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.4,
    borderColor: '#27272A',
  },
  armRowActive: { borderColor: '#FACC15' },
  swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 2 },
  armName: { color: '#F8FAFC', fontSize: 14, fontWeight: '800' },
  armSub: { color: '#94A3B8', fontSize: 11, marginTop: 1 },
  pricePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#3F3F46',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  priceVal: { color: '#FEF9C3', fontSize: 12, fontWeight: '800' },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 12 },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1C1C22',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#3F3F46',
  },
  themeChipActive: { borderColor: '#FACC15', backgroundColor: '#422006' },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1, borderColor: '#FFFFFF' },
  themeChipText: { color: '#F8FAFC', fontSize: 12, fontWeight: '700' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  toggleLbl: { color: '#E2E8F0', fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
});
