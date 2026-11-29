// ============================================================
// Helix Jump 3D — Shop, Unlimited Level Map, Result & Pause Modals
// ============================================================

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  FlatList,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Rect } from 'react-native-svg';
import {
  ALL_BALL_SKIN_IDS,
  BALL_SKINS,
  HELIX_THEMES,
  THEME_ROTATION_ORDER,
} from '../themes';
import {
  HelixCoinIcon,
  HelixTrophyIcon,
  HelixReplayIcon,
  HelixPlayIcon,
  HelixLockIcon,
  HelixGearIcon,
  HelixSoundIcon,
  HelixPaletteIcon,
} from './HelixIcons';
import type { BallSkinId, HelixThemeId } from '../types';

const PAGE_BATCH = 48;

interface LevelBrowserModalProps {
  visible: boolean;
  currentLevel: number;
  unlockedLevel: number;
  onSelectLevel: (lvl: number) => void;
  onClose: () => void;
}

export const HelixLevelBrowserModal: React.FC<LevelBrowserModalProps> = ({
  visible,
  currentLevel,
  unlockedLevel,
  onSelectLevel,
  onClose,
}) => {
  const [extraBatches, setExtraBatches] = useState(0);

  const maxLevel = useMemo(() => {
    const highest = Math.max(unlockedLevel, currentLevel, 1);
    const baseBatches = Math.max(1, Math.ceil((highest + 16) / PAGE_BATCH));
    return (baseBatches + extraBatches) * PAGE_BATCH;
  }, [unlockedLevel, currentLevel, extraBatches]);

  const data = useMemo(() => {
    const arr: number[] = [];
    for (let i = 1; i <= maxLevel; i++) arr.push(i);
    return arr;
  }, [maxLevel]);

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent>
      <View style={styles.overlay}>
        <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.tallCard}>
          <View style={styles.modalHeader}>
            <View style={styles.headerLeft}>
              <HelixTrophyIcon size={22} />
              <View>
                <Text style={styles.modalTitle}>TOWER LEVELS</Text>
                <Text style={styles.modalSub}>Unlocked {unlockedLevel} / ∞</Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.closeText}>X</Text>
            </Pressable>
          </View>

          <FlatList
            data={data}
            keyExtractor={(item) => `hlx-${item}`}
            numColumns={4}
            initialNumToRender={24}
            maxToRenderPerBatch={24}
            windowSize={5}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={styles.colWrap}
            renderItem={({ item: lvl }) => {
              const unlocked = lvl <= unlockedLevel;
              const isCurrent = lvl === currentLevel;
              const themeId =
                THEME_ROTATION_ORDER[(lvl - 1) % THEME_ROTATION_ORDER.length];
              const accent = HELIX_THEMES[themeId].safeTop;

              return (
                <Pressable
                  disabled={!unlocked}
                  onPress={() => onSelectLevel(lvl)}
                  style={({ pressed }) => [
                    styles.lvlTile,
                    isCurrent && styles.lvlTileCurrent,
                    !unlocked && styles.lvlTileLocked,
                    pressed && unlocked && styles.pressed,
                  ]}
                >
                  <View style={[styles.lvlDot, { backgroundColor: accent }]} />
                  <Text style={styles.lvlNum}>{lvl}</Text>
                  {!unlocked && <HelixLockIcon size={12} />}
                </Pressable>
              );
            }}
            ListFooterComponent={
              <Pressable
                onPress={() => setExtraBatches((b) => b + 1)}
                style={({ pressed }) => [styles.loadMoreBtn, pressed && styles.pressed]}
              >
                <Text style={styles.loadMoreText}>
                  +48 MORE LEVELS ({maxLevel + 1}–{maxLevel + PAGE_BATCH})
                </Text>
              </Pressable>
            }
          />
        </LinearGradient>
      </View>
    </Modal>
  );
};

interface ShopModalProps {
  visible: boolean;
  coins: number;
  selectedSkin: BallSkinId;
  unlockedSkins: BallSkinId[];
  pinnedThemeId: HelixThemeId | 'auto';
  onSelectOrUnlockSkin: (skinId: BallSkinId) => void;
  onSelectTheme: (theme: HelixThemeId | 'auto') => void;
  onClose: () => void;
}

export const HelixShopModal: React.FC<ShopModalProps> = ({
  visible,
  coins,
  selectedSkin,
  unlockedSkins,
  pinnedThemeId,
  onSelectOrUnlockSkin,
  onSelectTheme,
  onClose,
}) => (
  <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
    <View style={styles.overlay}>
      <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.tallCard}>
        <View style={styles.modalHeader}>
          <View style={styles.headerLeft}>
            <HelixPaletteIcon size={22} />
            <Text style={styles.modalTitle}>SKINS & TOWER THEMES</Text>
          </View>
          <View style={styles.coinChip}>
            <HelixCoinIcon size={15} />
            <Text style={styles.coinVal}>{coins.toLocaleString()}</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.secHeading}>BALL SKINS</Text>
          <View style={styles.skinGrid}>
            {ALL_BALL_SKIN_IDS.map((id) => {
              const sk = BALL_SKINS[id];
              const unlocked = unlockedSkins.includes(id);
              const equipped = selectedSkin === id;
              const canAfford = coins >= sk.cost;

              return (
                <Pressable
                  key={id}
                  onPress={() => onSelectOrUnlockSkin(id)}
                  style={({ pressed }) => [
                    styles.skinCard,
                    equipped && styles.skinEquipped,
                    !unlocked && !canAfford && styles.dimCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <Svg width={36} height={36} viewBox="0 0 36 36">
                    {id === 'crimson_cube' ? (
                      <Rect x={5} y={5} width={26} height={26} rx={6} fill={sk.primary} stroke={sk.shadow} strokeWidth={2} />
                    ) : (
                      <Circle cx={18} cy={18} r={13} fill={sk.primary} stroke={sk.shadow} strokeWidth={2} />
                    )}
                    {id === 'eyeball' && <Circle cx={18} cy={18} r={5} fill="#38BDF8" />}
                  </Svg>
                  <Text style={styles.skinName}>{sk.name}</Text>
                  {equipped ? (
                    <Text style={styles.eqLabel}>EQUIPPED</Text>
                  ) : unlocked ? (
                    <Text style={styles.selLabel}>SELECT</Text>
                  ) : (
                    <View style={styles.priceRow}>
                      <HelixCoinIcon size={11} />
                      <Text style={styles.priceText}>{sk.cost}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.secHeading}>TOWER COLOR THEME</Text>
          <View style={styles.themeList}>
            <Pressable
              onPress={() => onSelectTheme('auto')}
              style={({ pressed }) => [
                styles.themeChip,
                pinnedThemeId === 'auto' && styles.themeActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.themeName}>Auto Rotate Each Level</Text>
            </Pressable>

            {THEME_ROTATION_ORDER.map((tId) => {
              const th = HELIX_THEMES[tId];
              const active = pinnedThemeId === tId;
              return (
                <Pressable
                  key={tId}
                  onPress={() => onSelectTheme(tId)}
                  style={({ pressed }) => [
                    styles.themeChip,
                    active && styles.themeActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.swatchRow}>
                    <View style={[styles.swatch, { backgroundColor: th.bgGradient[0] }]} />
                    <View style={[styles.swatch, { backgroundColor: th.safeTop }]} />
                    <View style={[styles.swatch, { backgroundColor: th.dangerTop }]} />
                  </View>
                  <Text style={styles.themeName}>{th.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <LinearGradient colors={['#BEF264', '#65A30D']} style={styles.primaryInner}>
            <Text style={styles.primaryText}>DONE</Text>
          </LinearGradient>
        </Pressable>
      </LinearGradient>
    </View>
  </Modal>
);

interface ResultModalProps {
  visible: boolean;
  won: boolean;
  levelNumber: number;
  progressPercent: number;
  score: number;
  bestScore: number;
  coinsEarned: number;
  onPrimaryAction: () => void;
  onReplay: () => void;
  onOpenLevels: () => void;
  onOpenShop: () => void;
  onExit: () => void;
}

export const HelixResultModal: React.FC<ResultModalProps> = ({
  visible,
  won,
  levelNumber,
  progressPercent,
  score,
  bestScore,
  coinsEarned,
  onPrimaryAction,
  onReplay,
  onOpenLevels,
  onOpenShop,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
    <View style={styles.overlay}>
      <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.resultCard}>
        <Text style={[styles.resultTitle, won && styles.winTitle]}>
          {won ? `LEVEL ${levelNumber} CLEARED!` : `${progressPercent}% COMPLETED`}
        </Text>
        <Text style={styles.resultSub}>
          {won ? 'Tower conquered cleanly!' : 'Watch out for spiked hazard wedges!'}
        </Text>

        <Text style={styles.scoreCap}>SCORE</Text>
        <Text style={styles.scoreVal}>{score.toLocaleString()}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <HelixTrophyIcon size={15} />
            <Text style={styles.statNum}>{bestScore.toLocaleString()}</Text>
            <Text style={styles.statLbl}>BEST</Text>
          </View>
          <View style={styles.statCol}>
            <HelixCoinIcon size={15} />
            <Text style={styles.statNum}>+{coinsEarned}</Text>
            <Text style={styles.statLbl}>COINS</Text>
          </View>
        </View>

        <Pressable
          onPress={onPrimaryAction}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <LinearGradient
            colors={won ? ['#BEF264', '#65A30D'] : ['#FACC15', '#D97706']}
            style={styles.primaryInner}
          >
            {!won && <HelixReplayIcon size={17} color="#0F172A" />}
            <Text style={styles.primaryText}>
              {won ? `LEVEL ${levelNumber + 1}` : 'TAP TO RETRY'}
            </Text>
          </LinearGradient>
        </Pressable>

        <View style={styles.btnRow}>
          {won ? (
            <Pressable
              onPress={onReplay}
              style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
            >
              <HelixReplayIcon size={15} color="#FFFFFF" />
              <Text style={styles.secText}>REPLAY</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={onOpenShop}
              style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
            >
              <HelixPaletteIcon size={15} />
              <Text style={styles.secText}>SHOP</Text>
            </Pressable>
          )}

          <Pressable
            onPress={onOpenLevels}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <HelixTrophyIcon size={15} />
            <Text style={styles.secText}>LEVELS</Text>
          </Pressable>
        </View>

        <Pressable onPress={onExit} style={({ pressed }) => [styles.exitBtn, pressed && styles.pressed]}>
          <Text style={styles.exitText}>Exit Game</Text>
        </Pressable>
      </LinearGradient>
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
  onOpenShop: () => void;
  onExit: () => void;
}

export const HelixPauseModal: React.FC<PauseModalProps> = ({
  visible,
  levelNumber,
  soundEnabled,
  hapticsEnabled,
  onToggleSound,
  onToggleHaptics,
  onResume,
  onRestart,
  onOpenShop,
  onExit,
}) => (
  <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
    <View style={styles.overlay}>
      <LinearGradient colors={['#1E293B', '#0F172A']} style={styles.resultCard}>
        <View style={styles.headerLeft}>
          <HelixGearIcon size={20} color="#BEF264" />
          <Text style={styles.modalTitle}>PAUSED • LEVEL {levelNumber}</Text>
        </View>

        <View style={[styles.btnRow, { marginVertical: 14 }]}>
          <Pressable
            onPress={onToggleSound}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <HelixSoundIcon size={16} muted={!soundEnabled} />
            <Text style={styles.secText}>Sound: {soundEnabled ? 'ON' : 'OFF'}</Text>
          </Pressable>
          <Pressable
            onPress={onToggleHaptics}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <Text style={styles.secText}>Haptics: {hapticsEnabled ? 'ON' : 'OFF'}</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onResume}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        >
          <LinearGradient colors={['#BEF264', '#65A30D']} style={styles.primaryInner}>
            <HelixPlayIcon size={16} color="#0F172A" />
            <Text style={styles.primaryText}>RESUME</Text>
          </LinearGradient>
        </Pressable>

        <View style={styles.btnRow}>
          <Pressable
            onPress={onRestart}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <HelixReplayIcon size={15} color="#FFFFFF" />
            <Text style={styles.secText}>RESTART</Text>
          </Pressable>
          <Pressable
            onPress={onOpenShop}
            style={({ pressed }) => [styles.secBtn, pressed && styles.pressed]}
          >
            <HelixPaletteIcon size={15} />
            <Text style={styles.secText}>SKINS</Text>
          </Pressable>
        </View>

        <Pressable onPress={onExit} style={({ pressed }) => [styles.exitBtn, pressed && styles.pressed]}>
          <Text style={styles.exitText}>Exit Game</Text>
        </Pressable>
      </LinearGradient>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  tallCard: {
    width: '100%',
    maxWidth: 410,
    maxHeight: '86%',
    borderRadius: 24,
    padding: 18,
    borderWidth: 2,
    borderColor: '#334155',
  },
  resultCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#334155',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  modalSub: {
    fontSize: 11,
    fontWeight: '700',
    color: '#BEF264',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#E2E8F0',
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  coinVal: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FACC15',
  },
  colWrap: {
    justifyContent: 'space-between',
    marginBottom: 9,
  },
  lvlTile: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: '#334155',
    borderWidth: 1.5,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
  },
  lvlTileCurrent: {
    borderColor: '#BEF264',
    backgroundColor: '#3F6212',
  },
  lvlTileLocked: {
    opacity: 0.52,
  },
  lvlDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  lvlNum: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  loadMoreBtn: {
    marginTop: 8,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#334155',
    borderWidth: 1.5,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  secHeading: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 8,
  },
  skinGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  skinCard: {
    width: '31%',
    borderRadius: 14,
    backgroundColor: '#0F172A',
    borderWidth: 1.5,
    borderColor: '#334155',
    padding: 8,
    alignItems: 'center',
    gap: 4,
  },
  skinEquipped: {
    borderColor: '#BEF264',
    backgroundColor: 'rgba(190, 242, 100, 0.14)',
  },
  dimCard: {
    opacity: 0.65,
  },
  skinName: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  eqLabel: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#BEF264',
  },
  selLabel: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#38BDF8',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  priceText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FACC15',
  },
  themeList: {
    gap: 7,
    marginBottom: 12,
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  themeActive: {
    borderColor: '#BEF264',
    backgroundColor: 'rgba(190, 242, 100, 0.12)',
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 3,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  themeName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FCA5A5',
    letterSpacing: 1,
    textAlign: 'center',
  },
  winTitle: {
    color: '#BEF264',
  },
  resultSub: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    marginTop: 4,
    marginBottom: 14,
  },
  scoreCap: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
  },
  scoreVal: {
    fontSize: 38,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderRadius: 14,
    paddingVertical: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statNum: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  statLbl: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#94A3B8',
  },
  primaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 15,
    overflow: 'hidden',
    marginTop: 4,
  },
  primaryInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: 1,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 10,
  },
  secBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  exitBtn: {
    marginTop: 12,
    paddingVertical: 6,
  },
  exitText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#94A3B8',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
});
