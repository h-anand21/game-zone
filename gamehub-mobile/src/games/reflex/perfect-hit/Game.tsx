// ============================================================
// Helix Jump 3D — Main Full-Screen Component (Perfect Hit Slot)
// 360° swipe tower spin, 60fps 3D bouncing physics, Fireball Smash,
// unlimited levels (1..∞), 5 themes, and 6 unlockable ball skins.
// ============================================================

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  StatusBar,
  PanResponder,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createHelixGameState,
  applyTowerRotation,
  stepHelixPhysics,
} from './logic';
import { getThemeForLevel } from './levels';
import { BALL_SKINS } from './themes';
import { HelixHaptics } from './haptics';
import { HelixSound } from './sound';
import { HelixTowerSvg } from './components/HelixTowerSvg';
import { HelixHud } from './components/HelixHud';
import {
  HelixLevelBrowserModal,
  HelixShopModal,
  HelixResultModal,
  HelixPauseModal,
} from './components/HelixModals';
import type {
  BallSkinId,
  HelixGameState,
  HelixThemeId,
  PersistentHelixSave,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@helix_jump_3d_save_v1';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentHelixSave = {
  currentLevel: 1,
  unlockedLevel: 1,
  bestScore: 0,
  coins: 120,
  selectedSkin: 'watermelon',
  unlockedSkins: ['watermelon'],
  pinnedThemeId: 'auto',
};

interface PerfectHitProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const PerfectHitGame: React.FC<PerfectHitProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentHelixSave>(DEFAULT_SAVE);
  const [gameState, setGameState] = useState<HelixGameState>(() =>
    createHelixGameState(1, 'watermelon', 'auto')
  );

  const [showLevels, setShowLevels] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  const stateRef = useRef<HelixGameState>(gameState);
  const saveRef = useRef<PersistentHelixSave>(saveData);
  const coinsCommittedRef = useRef<number>(0);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  const persistSave = useCallback((next: PersistentHelixSave) => {
    setSaveData(next);
    saveRef.current = next;
    AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next)).catch(() => {});
  }, []);

  // Load Persistent Save & Resume Latest Level on Mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentHelixSave>;
        const hydrated: PersistentHelixSave = {
          currentLevel:
            typeof parsed.currentLevel === 'number' && parsed.currentLevel >= 1
              ? parsed.currentLevel
              : 1,
          unlockedLevel:
            typeof parsed.unlockedLevel === 'number' && parsed.unlockedLevel >= 1
              ? parsed.unlockedLevel
              : 1,
          bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
          coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_SAVE.coins,
          selectedSkin: parsed.selectedSkin || 'watermelon',
          unlockedSkins:
            Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
              ? parsed.unlockedSkins
              : ['watermelon'],
          pinnedThemeId: parsed.pinnedThemeId || 'auto',
        };
        setSaveData(hydrated);
        saveRef.current = hydrated;

        const initial = createHelixGameState(
          hydrated.currentLevel,
          hydrated.selectedSkin,
          hydrated.pinnedThemeId
        );
        stateRef.current = initial;
        coinsCommittedRef.current = 0;
        setGameState(initial);
      })
      .catch(() => {});
  }, []);

  const loadLevel = useCallback(
    (levelNum: number, customSkin?: BallSkinId, customTheme?: HelixThemeId | 'auto') => {
      const cur = saveRef.current;
      const skin = customSkin || cur.selectedSkin;
      const theme = customTheme !== undefined ? customTheme : cur.pinnedThemeId;
      const fresh = createHelixGameState(levelNum, skin, theme);
      stateRef.current = fresh;
      coinsCommittedRef.current = 0;
      setGameState(fresh);
      setShowLevels(false);
      setIsLocalPaused(false);
    },
    []
  );

  // 60fps Helix Physics Loop
  const isLoopActive =
    !isPaused &&
    !isLocalPaused &&
    !showLevels &&
    !showShop &&
    gameState.status === 'playing';

  useEffect(() => {
    if (!isLoopActive) return;

    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dtMs = Math.min(40, Math.max(6, ts - lastTs));
      lastTs = ts;

      const step = stepHelixPhysics(stateRef.current, dtMs);
      stateRef.current = step.nextState;
      setGameState(step.nextState);

      if (step.bounced) {
        HelixHaptics.bounce();
        HelixSound.playBounce();
      }
      if (step.passedRing) {
        HelixHaptics.passRing(step.nextState.comboDrops);
        HelixSound.playPassRing(step.nextState.comboDrops);
      }
      if (step.smashedFireball) {
        HelixHaptics.fireballSmash();
        HelixSound.playSmash();
      }

      // Sync earned coins continuously
      if (step.nextState.coinsEarnedThisRun > coinsCommittedRef.current) {
        const delta = step.nextState.coinsEarnedThisRun - coinsCommittedRef.current;
        coinsCommittedRef.current = step.nextState.coinsEarnedThisRun;
        const cur = saveRef.current;
        persistSave({ ...cur, coins: cur.coins + delta });
      }

      if (step.wonLevel) {
        HelixHaptics.levelWin();
        HelixSound.playLevelWin();
        const cur = saveRef.current;
        const nextLvl = step.nextState.levelNumber + 1;
        persistSave({
          ...cur,
          currentLevel: nextLvl,
          unlockedLevel: Math.max(cur.unlockedLevel, nextLvl),
          bestScore: Math.max(cur.bestScore, step.nextState.score),
        });
        return;
      }

      if (step.splatted) {
        HelixHaptics.splat();
        HelixSound.playSplat();
        const cur = saveRef.current;
        if (step.nextState.score > cur.bestScore) {
          persistSave({ ...cur, bestScore: step.nextState.score });
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isLoopActive, persistSave]);

  // Smooth Horizontal Drag Gesture -> 360° Tower Rotation
  const prevTouchXRef = useRef<number>(0);
  const [panHandlers, setPanHandlers] = useState<
    ReturnType<typeof PanResponder.create>['panHandlers']
  >({});

  useEffect(() => {
    const ROTATION_SENSITIVITY = 0.0115;

    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 2,
      onPanResponderGrant: (evt) => {
        prevTouchXRef.current = evt.nativeEvent.pageX;
      },
      onPanResponderMove: (evt) => {
        const currX = evt.nativeEvent.pageX;
        const dx = currX - prevTouchXRef.current;
        prevTouchXRef.current = currX;

        if (stateRef.current.status !== 'playing') return;
        const rotated = applyTowerRotation(stateRef.current, dx * ROTATION_SENSITIVITY);
        stateRef.current = rotated;
        setGameState(rotated);
      },
    });

    setPanHandlers(responder.panHandlers);
  }, []);

  const handleSelectOrUnlockSkin = (skinId: BallSkinId) => {
    const cur = saveRef.current;
    if (cur.unlockedSkins.includes(skinId)) {
      persistSave({ ...cur, selectedSkin: skinId });
      stateRef.current = { ...stateRef.current, skinId };
      setGameState(stateRef.current);
      return;
    }

    const price = BALL_SKINS[skinId].cost;
    if (cur.coins >= price) {
      persistSave({
        ...cur,
        coins: cur.coins - price,
        unlockedSkins: [...cur.unlockedSkins, skinId],
        selectedSkin: skinId,
      });
      stateRef.current = { ...stateRef.current, skinId };
      setGameState(stateRef.current);
      HelixHaptics.levelWin();
    }
  };

  const handleSelectTheme = (themeChoice: HelixThemeId | 'auto') => {
    const cur = saveRef.current;
    persistSave({ ...cur, pinnedThemeId: themeChoice });
    const resolvedTheme = getThemeForLevel(stateRef.current.levelNumber, themeChoice);
    stateRef.current = { ...stateRef.current, themeId: resolvedTheme };
    setGameState(stateRef.current);
  };

  const handleExit = useCallback(() => {
    const curState = stateRef.current;
    onFinish?.(curState.score, curState.status === 'won', {
      levelNumber: curState.levelNumber,
      unlockedLevel: saveRef.current.unlockedLevel,
    });
  }, [onFinish]);

  const handleOpenLevels = useCallback(() => setShowLevels(true), []);
  const handleOpenShop = useCallback(() => setShowShop(true), []);
  const handleOpenPause = useCallback(() => setIsLocalPaused(true), []);

  const progressPercent = Math.min(
    99,
    Math.round(
      (gameState.ringsCleared / Math.max(1, gameState.totalPassableRings)) * 100
    )
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Full-Screen 360° Touch Rotation Layer + 3D Cylindrical Tower */}
      <View style={StyleSheet.absoluteFill} {...panHandlers}>
        <HelixTowerSvg
          state={gameState}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
        />
      </View>

      {/* Top Level Progress Pill "(N) ===> (N+1)", Chunky Score & Callouts */}
      <HelixHud
        levelNumber={gameState.levelNumber}
        ringsCleared={gameState.ringsCleared}
        totalPassableRings={gameState.totalPassableRings}
        score={gameState.score}
        isFireball={gameState.isFireball}
        calloutText={gameState.callout?.text ?? null}
        calloutBonus={gameState.callout?.bonusPoints ?? 0}
        totalCoins={saveData.coins}
        onExit={handleExit}
        onOpenLevels={handleOpenLevels}
        onOpenShop={handleOpenShop}
        onOpenPause={handleOpenPause}
      />

      {/* Unlimited 4-Column Level Selector (1..∞) */}
      <HelixLevelBrowserModal
        visible={showLevels}
        currentLevel={gameState.levelNumber}
        unlockedLevel={saveData.unlockedLevel}
        onSelectLevel={(lvl) => loadLevel(lvl)}
        onClose={() => setShowLevels(false)}
      />

      {/* 6 Ball Skins & 5 Visual Tower Themes Shop */}
      <HelixShopModal
        visible={showShop}
        coins={saveData.coins}
        selectedSkin={saveData.selectedSkin}
        unlockedSkins={saveData.unlockedSkins}
        pinnedThemeId={saveData.pinnedThemeId}
        onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
        onSelectTheme={handleSelectTheme}
        onClose={() => setShowShop(false)}
      />

      {/* Win / Splat Retry Result Modal */}
      <HelixResultModal
        visible={gameState.status !== 'playing' && !showLevels && !showShop}
        won={gameState.status === 'won'}
        levelNumber={gameState.levelNumber}
        progressPercent={progressPercent}
        score={gameState.score}
        bestScore={saveData.bestScore}
        coinsEarned={gameState.coinsEarnedThisRun}
        onPrimaryAction={() =>
          loadLevel(
            gameState.status === 'won'
              ? gameState.levelNumber + 1
              : gameState.levelNumber
          )
        }
        onReplay={() => loadLevel(gameState.levelNumber)}
        onOpenLevels={() => setShowLevels(true)}
        onOpenShop={() => setShowShop(true)}
        onExit={handleExit}
      />

      {/* Pause & Settings Modal */}
      <HelixPauseModal
        visible={isLocalPaused}
        levelNumber={gameState.levelNumber}
        soundEnabled={soundEnabled}
        hapticsEnabled={hapticsEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          HelixSound.setEnabled(next);
        }}
        onToggleHaptics={() => {
          const next = !hapticsEnabled;
          setHapticsEnabled(next);
          HelixHaptics.setEnabled(next);
        }}
        onResume={() => setIsLocalPaused(false)}
        onRestart={() => loadLevel(gameState.levelNumber)}
        onOpenShop={() => {
          setIsLocalPaused(false);
          setShowShop(true);
        }}
        onExit={handleExit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0C538B',
  },
});
