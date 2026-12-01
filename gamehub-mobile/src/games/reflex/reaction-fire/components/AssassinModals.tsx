// ============================================================
// Hunter Assassin — Mission Result, Hunter Armory, Level Browser & Pause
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
import { ASSASSIN_SKINS, COMPOUND_THEMES } from '../themes';
import type { AssassinSkinId, CompoundThemeId } from '../types';

const AssassinPortraitSvg: React.FC<{ skinId: AssassinSkinId }> = React.memo(
  ({ skinId }) => {
    const skin = ASSASSIN_SKINS.find((s) => s.id === skinId) ?? ASSASSIN_SKINS[0];
    return (
      <Svg width={82} height={82} viewBox="0 0 82 82">
        <Circle cx={41} cy={41} r={37} fill="#0F172A" stroke={skin.accentColor} strokeWidth={2.5} />
        <Circle cx={41} cy={41} r={26} fill={skin.hoodColor} opacity={0.22} />
        <Rect
          x={25}
          y={28}
          width={32}
          height={28}
          rx={12}
          fill={skin.hoodColor}
          stroke="#18181B"
          strokeWidth={2}
        />
        <Polygon points="54,28 72,22 60,36" fill="#E2E8F0" stroke="#18181B" strokeWidth={1.6} />
        <Circle
          cx={41}
          cy={32}
          r={13}
          fill={skin.hasMask ? '#F8FAFC' : skin.hairColor}
          stroke="#18181B"
          strokeWidth={2}
        />
        {skin.hasMask ? (
          <Circle cx={45} cy={30} r={2} fill="#18181B" />
        ) : (
          <Circle cx={33} cy={29} r={5} fill={skin.hoodColor} stroke="#18181B" strokeWidth={1.4} />
        )}
      </Svg>
    );
  }
);
AssassinPortraitSvg.displayName = 'AssassinPortraitSvg';

interface ResultModalProps {
  visible: boolean;
  won: boolean;
  stageNumber: number;
  eliminated: number;
  totalTargets: number;
  gemsEarned: number;
  onNextOrRetry: () => void;
  onReplay: () => void;
  onOpenShop: () => void;
  onExit: () => void;
}

export const AssassinResultModal: React.FC<ResultModalProps> = ({
  visible,
  won,
  stageNumber,
  eliminated,
  totalTargets,
  gemsEarned,
  onNextOrRetry,
  onReplay,
  onOpenShop,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <View style={[styles.badge, won ? styles.badgeWin : styles.badgeLose]}>
          <MaterialCommunityIcons
            name={won ? 'shield-check' : 'skull-crossbones'}
            size={32}
            color="#FFFFFF"
          />
        </View>
        <Text style={styles.title}>
          {won ? `STAGE ${stageNumber} CLEARED!` : 'BLOWN COVER!'}
        </Text>
        <Text style={styles.subtitle}>
          {won
            ? 'All warehouse sentries neutralized in silence.'
            : 'Avoid red flashlight cones and flank Riot Shields.'}
        </Text>

        <View style={styles.statGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>
              {eliminated}/{totalTargets}
            </Text>
            <Text style={styles.statLbl}>TARGETS</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: '#38BDF8' }]}>
              +{gemsEarned}
            </Text>
            <Text style={styles.statLbl}>GEMS LOOTED</Text>
          </View>
        </View>

        <Pressable
          onPress={onNextOrRetry}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: won ? '#16A34A' : '#E11D48' },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryBtnText}>
            {won ? 'NEXT MISSION' : 'RETRY STAGE'}
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable
            onPress={onOpenShop}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="diamond-stone" size={16} color="#38BDF8" />
            <Text style={styles.secBtnText}>Hunters</Text>
          </Pressable>
          <Pressable
            onPress={onReplay}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <Ionicons name="refresh" size={16} color="#E2E8F0" />
            <Text style={styles.secBtnText}>Replay</Text>
          </Pressable>
          <Pressable
            onPress={onExit}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <Ionicons name="exit-outline" size={16} color="#94A3B8" />
            <Text style={styles.secBtnText}>Lobby</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>
);

interface HunterShopModalProps {
  visible: boolean;
  gems: number;
  selectedSkin: AssassinSkinId;
  unlockedSkins: AssassinSkinId[];
  pinnedThemeId: CompoundThemeId | 'auto';
  onSelectOrUnlockSkin: (skinId: AssassinSkinId) => void;
  onSelectTheme: (themeId: CompoundThemeId | 'auto') => void;
  onClaimBonusGems: () => void;
  onClose: () => void;
}

export const HunterShopModal: React.FC<HunterShopModalProps> = ({
  visible,
  gems,
  selectedSkin,
  unlockedSkins,
  pinnedThemeId,
  onSelectOrUnlockSkin,
  onSelectTheme,
  onClaimBonusGems,
  onClose,
}) => {
  const activeSkin =
    ASSASSIN_SKINS.find((s) => s.id === selectedSkin) ?? ASSASSIN_SKINS[0];

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={[styles.card, { maxHeight: '86%', width: '92%' }]}>
          <View style={styles.shopHeader}>
            <Text style={styles.title}>HUNTER ARMORY</Text>
            <View style={styles.walletPill}>
              <MaterialCommunityIcons name="diamond-stone" size={16} color="#38BDF8" />
              <Text style={styles.walletText}>{gems}</Text>
            </View>
          </View>

          {/* Featured Pedestal Preview */}
          <View style={styles.previewCard}>
            <AssassinPortraitSvg skinId={activeSkin.id} />
            <View style={{ flex: 1 }}>
              <Text style={styles.previewName}>{activeSkin.name}</Text>
              <Text style={styles.previewTag}>{activeSkin.tagline}</Text>
              <View style={styles.perkRow}>
                <Text style={styles.perkChip}>HP {activeSkin.maxHp}</Text>
                <Text style={styles.perkChip}>SPD {activeSkin.speed}</Text>
                <Text style={styles.perkChip}>+{activeSkin.gemBonusPct}% GEMS</Text>
              </View>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ width: '100%' }}>
            <Text style={styles.sectionHeader}>PLAYABLE ASSASSINS</Text>
            <View style={styles.skinGrid}>
              {ASSASSIN_SKINS.map((skin) => {
                const isOwned = unlockedSkins.includes(skin.id);
                const isSelected = selectedSkin === skin.id;
                const canAfford = gems >= skin.costGems;
                return (
                  <Pressable
                    key={skin.id}
                    onPress={() => onSelectOrUnlockSkin(skin.id)}
                    style={({ pressed }) => [
                      styles.skinCard,
                      isSelected && styles.skinCardSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <AssassinPortraitSvg skinId={skin.id} />
                    <Text style={styles.skinName}>{skin.name}</Text>
                    <Text style={styles.skinSub}>{skin.tagline}</Text>
                    <View
                      style={[
                        styles.skinBtn,
                        isSelected
                          ? styles.skinBtnEquipped
                          : isOwned
                          ? styles.skinBtnUse
                          : canAfford
                          ? styles.skinBtnBuy
                          : styles.skinBtnLocked,
                      ]}
                    >
                      <Text style={styles.skinBtnText}>
                        {isSelected
                          ? 'IN USE'
                          : isOwned
                          ? 'EQUIP'
                          : `${skin.costGems} GEMS`}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.sectionHeader}>WAREHOUSE BIOME</Text>
            <View style={styles.themeRow}>
              {(['auto', 'industrial_alpha', 'cobble_courtyard', 'vault_wing'] as const).map(
                (id) => {
                  const label =
                    id === 'auto' ? 'Auto Cycle' : COMPOUND_THEMES[id].name;
                  const active = pinnedThemeId === id;
                  return (
                    <Pressable
                      key={id}
                      onPress={() => onSelectTheme(id)}
                      style={[styles.themeChip, active && styles.themeChipActive]}
                    >
                      <Text
                        style={[
                          styles.themeChipText,
                          active && { color: '#FFFFFF' },
                        ]}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  );
                }
              )}
            </View>

            <Pressable
              onPress={onClaimBonusGems}
              style={({ pressed }) => [styles.bonusBtn, pressed && styles.pressed]}
            >
              <MaterialCommunityIcons name="gift-outline" size={18} color="#38BDF8" />
              <Text style={styles.bonusBtnText}>+80 BONUS INTEL GEMS</Text>
            </Pressable>
          </ScrollView>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.primaryBtn,
              { marginTop: 12, backgroundColor: '#16A34A' },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryBtnText}>DEPLOY TO MISSION</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

interface LevelsModalProps {
  visible: boolean;
  currentStage: number;
  unlockedStage: number;
  onSelectStage: (stage: number) => void;
  onClose: () => void;
}

export const AssassinLevelsModal: React.FC<LevelsModalProps> = ({
  visible,
  currentStage,
  unlockedStage,
  onSelectStage,
  onClose,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.backdrop}>
      <View style={[styles.card, { width: '88%' }]}>
        <Text style={styles.title}>SELECT CONTRACT</Text>
        <Text style={styles.subtitle}>
          Unlimited procedural stealth compounds unlocked as you advance
        </Text>
        <View style={styles.levelGrid}>
          {Array.from({ length: Math.max(12, unlockedStage + 3) }, (_, i) => {
            const st = i + 1;
            const unlocked = st <= unlockedStage;
            const active = st === currentStage;
            return (
              <Pressable
                key={st}
                disabled={!unlocked}
                onPress={() => {
                  onSelectStage(st);
                  onClose();
                }}
                style={[
                  styles.levelCell,
                  active && styles.levelCellActive,
                  !unlocked && styles.levelCellLocked,
                ]}
              >
                {unlocked ? (
                  <Text style={styles.levelCellText}>{st}</Text>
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

export const AssassinPauseModal: React.FC<PauseModalProps> = ({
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
        <Text style={styles.title}>MISSION PAUSED</Text>
        <Text style={styles.subtitle}>Compound Stage {stageNumber}</Text>

        <View style={styles.toggleRow}>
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
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: '#16A34A', marginTop: 14 },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryBtnText}>RESUME STEALTH</Text>
        </Pressable>

        <View style={styles.secondaryRow}>
          <Pressable onPress={onOpenShop} style={styles.secBtn}>
            <MaterialCommunityIcons name="diamond-stone" size={16} color="#38BDF8" />
            <Text style={styles.secBtnText}>Armory</Text>
          </Pressable>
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
    borderColor: '#334155',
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
  badgeWin: {
    backgroundColor: '#16A34A',
  },
  badgeLose: {
    backgroundColor: '#DC2626',
  },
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
    gap: 12,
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
    fontSize: 22,
    fontWeight: '900',
    color: '#4ADE80',
  },
  statLbl: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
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
    justifyContent: 'space-between',
  },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 10,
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
  shopHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#38BDF8',
  },
  walletText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#E0F2FE',
  },
  previewCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 12,
  },
  previewName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  previewTag: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 2,
  },
  perkRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  perkChip: {
    fontSize: 10,
    fontWeight: '900',
    color: '#4ADE80',
    backgroundColor: 'rgba(22, 163, 74, 0.2)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 8,
  },
  skinGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skinCard: {
    width: '48%',
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#334155',
    alignItems: 'center',
  },
  skinCardSelected: {
    borderColor: '#FACC15',
    backgroundColor: '#1E293B',
  },
  skinName: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '900',
    color: '#F8FAFC',
    textAlign: 'center',
  },
  skinSub: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    textAlign: 'center',
    minHeight: 26,
  },
  skinBtn: {
    marginTop: 6,
    width: '100%',
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  skinBtnEquipped: {
    backgroundColor: '#EAB308',
  },
  skinBtnUse: {
    backgroundColor: '#16A34A',
  },
  skinBtnBuy: {
    backgroundColor: '#0284C7',
  },
  skinBtnLocked: {
    backgroundColor: '#334155',
  },
  skinBtnText: {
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
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  themeChipActive: {
    backgroundColor: '#0284C7',
    borderColor: '#38BDF8',
  },
  themeChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
  },
  bonusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(2, 132, 199, 0.2)',
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    marginTop: 4,
    marginBottom: 4,
  },
  bonusBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#E0F2FE',
  },
  levelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    justifyContent: 'center',
  },
  levelCell: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelCellActive: {
    backgroundColor: '#16A34A',
    borderColor: '#86EFAC',
  },
  levelCellLocked: {
    backgroundColor: '#0F172A',
    borderColor: '#1E293B',
  },
  levelCellText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 14,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
