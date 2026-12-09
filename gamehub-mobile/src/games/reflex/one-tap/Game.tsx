// ============================================================
// Rope Bottle Shot — Main One-Tap Swinging Pendulum Game
// Tap anywhere with 0ms trigger latency as swinging rope bottles
// cross the central crosshair. Clean 60fps SVG & safe audio.
// ============================================================

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  StatusBar,
  Pressable,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createRopeBlitzState,
  firePistolShot,
  stepRopePhysics,
} from './logic';
import { getGalleryThemeForStage } from './levels';
import { PISTOL_SKINS } from './themes';
import { RopeHaptics } from './haptics';
import { RopeSound } from './sound';
import { PendulumStageSvg } from './components/PendulumStageSvg';
import { PendulumHud } from './components/PendulumHud';
import {
  PendulumResultModal,
  PendulumStageModal,
  PendulumArmoryModal,
  PendulumPauseModal,
} from './components/PendulumModals';
import type {
  GalleryThemeId,
  PersistentRopeSave,
  PistolSkinId,
  RopeBlitzState,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@rope_bottle_shot_v1';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentRopeSave = {
  currentStage: 1,
  unlockedStage: 1,
  bestScore: 0,
  coins: 100,
  selectedSkin: 'matte_tactical',
  unlockedSkins: ['matte_tactical'],
  pinnedThemeId: 'auto',
};

interface OneTapProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const OneTapGame: React.FC<OneTapProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentRopeSave>(DEFAULT_SAVE);
  const [gameState, setGameState] = useState<RopeBlitzState>(() =>
    createRopeBlitzState(1, 'matte_tactical', 'auto')
  );
  const [hudState, setHudState] = useState(() => ({
    stageNumber: gameState.stageNumber,
    themeId: gameState.themeId,
    hitsScored: gameState.hitsScored,
    requiredHits: gameState.requiredHits,
    ammoRemaining: gameState.ammoRemaining,
    score: gameState.score,
    streak: gameState.streak,
    shotsFired: gameState.shotsFired,
  }));

  const [showStages, setShowStages] = useState(false);
  const [showArmory, setShowArmory] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  const stateRef = useRef<RopeBlitzState>(gameState);
  const saveRef = useRef<PersistentRopeSave>(saveData);
  const coinsCommittedRef = useRef<number>(0);

  const syncHudFromState = useCallback((st: RopeBlitzState) => {
    setHudState((prev) => {
      if (
        prev.stageNumber === st.stageNumber &&
        prev.themeId === st.themeId &&
        prev.hitsScored === st.hitsScored &&
        prev.requiredHits === st.requiredHits &&
        prev.ammoRemaining === st.ammoRemaining &&
        prev.score === st.score &&
        prev.streak === st.streak &&
        prev.shotsFired === st.shotsFired
      ) {
        return prev;
      }
      return {
        stageNumber: st.stageNumber,
        themeId: st.themeId,
        hitsScored: st.hitsScored,
        requiredHits: st.requiredHits,
        ammoRemaining: st.ammoRemaining,
        score: st.score,
        streak: st.streak,
        shotsFired: st.shotsFired,
      };
    });
  }, []);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  useEffect(() => {
    RopeSound.init();
    return () => {
      RopeSound.dispose();
    };
  }, []);

  const persistSave = useCallback((next: PersistentRopeSave) => {
    setSaveData(next);
    saveRef.current = next;
    AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next)).catch(() => {});
  }, []);

  // Load Persistent Save & Resume Latest Stage
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentRopeSave>;
        const hydrated: PersistentRopeSave = {
          currentStage:
            typeof parsed.currentStage === 'number' && parsed.currentStage >= 1
              ? parsed.currentStage
              : 1,
          unlockedStage:
            typeof parsed.unlockedStage === 'number' && parsed.unlockedStage >= 1
              ? parsed.unlockedStage
              : 1,
          bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
          coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_SAVE.coins,
          selectedSkin: parsed.selectedSkin || 'matte_tactical',
          unlockedSkins:
            Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
              ? parsed.unlockedSkins
              : ['matte_tactical'],
          pinnedThemeId: parsed.pinnedThemeId || 'auto',
        };
        setSaveData(hydrated);
        saveRef.current = hydrated;

        const initial = createRopeBlitzState(
          hydrated.currentStage,
          hydrated.selectedSkin,
          hydrated.pinnedThemeId
        );
        stateRef.current = initial;
        coinsCommittedRef.current = 0;
        setGameState(initial);
        syncHudFromState(initial);
      })
      .catch(() => {});
  }, [syncHudFromState]);

  const loadStage = useCallback(
    (
      stageNum: number,
      customSkin?: PistolSkinId,
      customTheme?: GalleryThemeId | 'auto'
    ) => {
      const cur = saveRef.current;
      const skin = customSkin || cur.selectedSkin;
      const theme = customTheme !== undefined ? customTheme : cur.pinnedThemeId;
      const fresh = createRopeBlitzState(stageNum, skin, theme);
      stateRef.current = fresh;
      coinsCommittedRef.current = 0;
      setGameState(fresh);
      syncHudFromState(fresh);
      setShowStages(false);
      setIsLocalPaused(false);
    },
    [syncHudFromState]
  );

  // 60fps Pendulum Swing + Shatter Shard Animation Loop
  const isLoopActive =
    !isPaused && !isLocalPaused && !showStages && !showArmory;

  useEffect(() => {
    if (!isLoopActive) return;

    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dtMs = Math.min(44, Math.max(6, ts - lastTs));
      lastTs = ts;

      const next = stepRopePhysics(stateRef.current, dtMs);
      if (next !== stateRef.current) {
        stateRef.current = next;
        setGameState(next);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isLoopActive]);

  // One-Tap Anywhere Pistol Fire
  const handleTapShoot = useCallback(() => {
    const curState = stateRef.current;
    if (curState.status !== 'playing') return;

    if (curState.ammoRemaining <= 0) {
      RopeSound.playEmpty();
      return;
    }

    const res = firePistolShot(curState);
    stateRef.current = res.nextState;
    setGameState(res.nextState);
    syncHudFromState(res.nextState);

    RopeSound.playShot();
    RopeHaptics.pistolKick();

    if (res.hitDecoy) {
      RopeSound.playTrap();
      RopeHaptics.trapError();
    } else if (res.crackedArmor) {
      RopeSound.playArmor();
      RopeHaptics.bottleBreak(false);
    } else if (res.shatteredCount > 0) {
      RopeSound.playShatter();
      RopeHaptics.bottleBreak(res.bullseye || res.shatteredCount >= 2);
    }

    const curSave = saveRef.current;
    const coinDelta = res.nextState.coinsEarnedThisStage - coinsCommittedRef.current;
    let updatedSave = curSave;

    if (coinDelta > 0) {
      coinsCommittedRef.current = res.nextState.coinsEarnedThisStage;
      updatedSave = { ...updatedSave, coins: updatedSave.coins + coinDelta };
    }

    if (res.wonStage) {
      RopeSound.playWin();
      RopeHaptics.stageWin();
      const nextSt = res.nextState.stageNumber + 1;
      updatedSave = {
        ...updatedSave,
        currentStage: nextSt,
        unlockedStage: Math.max(updatedSave.unlockedStage, nextSt),
        bestScore: Math.max(updatedSave.bestScore, res.nextState.score),
      };
    } else if (res.outOfAmmo) {
      RopeHaptics.trapError();
    }

    if (updatedSave !== curSave) {
      persistSave(updatedSave);
    }
  }, [persistSave, syncHudFromState]);

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: PistolSkinId) => {
      const cur = saveRef.current;
      if (cur.unlockedSkins.includes(skinId)) {
        persistSave({ ...cur, selectedSkin: skinId });
        stateRef.current = { ...stateRef.current, skinId };
        setGameState(stateRef.current);
        return;
      }
      const price = PISTOL_SKINS[skinId].cost;
      if (cur.coins >= price) {
        persistSave({
          ...cur,
          coins: cur.coins - price,
          unlockedSkins: [...cur.unlockedSkins, skinId],
          selectedSkin: skinId,
        });
        stateRef.current = { ...stateRef.current, skinId };
        setGameState(stateRef.current);
        RopeHaptics.stageWin();
      }
    },
    [persistSave]
  );

  const handleSelectTheme = useCallback(
    (themeChoice: GalleryThemeId | 'auto') => {
      const cur = saveRef.current;
      persistSave({ ...cur, pinnedThemeId: themeChoice });
      const resolved = getGalleryThemeForStage(stateRef.current.stageNumber, themeChoice);
      stateRef.current = { ...stateRef.current, themeId: resolved };
      setGameState(stateRef.current);
      syncHudFromState(stateRef.current);
    },
    [persistSave, syncHudFromState]
  );

  const handleExit = useCallback(() => {
    const cur = stateRef.current;
    onFinish?.(cur.score, cur.status === 'won', {
      stageNumber: cur.stageNumber,
      unlockedStage: saveRef.current.unlockedStage,
    });
  }, [onFinish]);

  const handleOpenStages = useCallback(() => setShowStages(true), []);
  const handleCloseStages = useCallback(() => setShowStages(false), []);
  const handleOpenShop = useCallback(() => setShowArmory(true), []);
  const handleCloseShop = useCallback(() => setShowArmory(false), []);
  const handleOpenPause = useCallback(() => setIsLocalPaused(true), []);
  const handleClosePause = useCallback(() => setIsLocalPaused(false), []);
  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      RopeSound.setEnabled(next);
      return next;
    });
  }, []);
  const handleToggleHaptics = useCallback(() => {
    setHapticsEnabled((prev) => {
      const next = !prev;
      RopeHaptics.setEnabled(next);
      return next;
    });
  }, []);
  const handleRestartStage = useCallback(() => {
    loadStage(stateRef.current.stageNumber);
  }, [loadStage]);
  const handleResultPrimary = useCallback(() => {
    const cur = stateRef.current;
    loadStage(cur.status === 'won' ? cur.stageNumber + 1 : cur.stageNumber);
  }, [loadStage]);
  const handlePauseOpenShop = useCallback(() => {
    setIsLocalPaused(false);
    setShowArmory(true);
  }, []);

  const accuracyPercent =
    gameState.shotsFired > 0
      ? Math.min(100, Math.round((gameState.shotsConnected / gameState.shotsFired) * 100))
      : 100;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* 1. Unified 60fps Obsidian Void, Pendulum Bottles & First-Person Pistol */}
      <PendulumStageSvg
        state={gameState}
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
      />

      {/* 2. Zero-Latency Transparent Tap Layer (sibling, never wraps <Svg>) */}
      <Pressable
        style={styles.tapOverlay}
        onPressIn={handleTapShoot}
        disabled={!isLoopActive || gameState.status !== 'playing'}
      />

      {/* 3. Screenshot-Matched Yellow 0/8 Ribbon + Bullet xN + Corner Top Bar */}
      <PendulumHud
        stageNumber={hudState.stageNumber}
        themeId={hudState.themeId}
        hitsScored={hudState.hitsScored}
        requiredHits={hudState.requiredHits}
        ammoRemaining={hudState.ammoRemaining}
        score={hudState.score}
        streak={hudState.streak}
        totalCoins={saveData.coins}
        shotsFired={hudState.shotsFired}
        screenHeight={SCREEN_HEIGHT}
        onExit={handleExit}
        onOpenStages={handleOpenStages}
        onOpenShop={handleOpenShop}
        onOpenPause={handleOpenPause}
      />

      {/* Conditional Modals (zero reconciliation overhead during active play) */}
      {showStages && (
        <PendulumStageModal
          visible
          currentStage={gameState.stageNumber}
          unlockedStage={saveData.unlockedStage}
          onSelectStage={loadStage}
          onClose={handleCloseStages}
        />
      )}

      {showArmory && (
        <PendulumArmoryModal
          visible
          coins={saveData.coins}
          selectedSkin={saveData.selectedSkin}
          unlockedSkins={saveData.unlockedSkins}
          pinnedThemeId={saveData.pinnedThemeId}
          onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
          onSelectTheme={handleSelectTheme}
          onClose={handleCloseShop}
        />
      )}

      {gameState.status !== 'playing' && !showStages && !showArmory && (
        <PendulumResultModal
          visible
          won={gameState.status === 'won'}
          stageNumber={gameState.stageNumber}
          score={gameState.score}
          bestScore={saveData.bestScore}
          hitsScored={gameState.hitsScored}
          requiredHits={gameState.requiredHits}
          accuracyPercent={accuracyPercent}
          coinsEarned={gameState.coinsEarnedThisStage}
          onPrimaryAction={handleResultPrimary}
          onReplay={handleRestartStage}
          onOpenShop={handleOpenShop}
          onExit={handleExit}
        />
      )}

      {isLocalPaused && (
        <PendulumPauseModal
          visible
          stageNumber={gameState.stageNumber}
          soundEnabled={soundEnabled}
          hapticsEnabled={hapticsEnabled}
          onToggleSound={handleToggleSound}
          onToggleHaptics={handleToggleHaptics}
          onResume={handleClosePause}
          onRestart={handleRestartStage}
          onOpenShop={handlePauseOpenShop}
          onExit={handleExit}
        />
      )}
    </View>
  );
};

export default OneTapGame;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#030305',
  },
  tapOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
