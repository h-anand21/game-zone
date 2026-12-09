// ============================================================
// Bottle Shoot Blitz — Full-Screen Sniper Gallery (Aim Rush Slot)
// 60fps parallax desert range, drag-anywhere tactical scope aiming,
// crimson Bullet Fire button, unlockable rifle/scope skins & stages.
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
  createBlitzGameState,
  applyAimPan,
  fireSniperShot,
  stepBlitzPhysics,
} from './logic';
import { getThemeForStage } from './levels';
import { RIFLE_SKINS } from './themes';
import { BlitzHaptics } from './haptics';
import { BlitzSound } from './sound';
import { RangeSceneSvg } from './components/RangeSceneSvg';
import { ScopeReticleLayer } from './components/ScopeReticleLayer';
import { SniperHud } from './components/SniperHud';
import {
  BlitzResultModal,
  BlitzStageModal,
  BlitzArmoryModal,
  BlitzPauseModal,
} from './components/BlitzModals';
import type {
  BlitzGameState,
  PersistentBlitzSave,
  RangeThemeId,
  RifleSkinId,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@bottle_shoot_blitz_v1';
const AIM_PAN_SENSITIVITY = 1.25;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentBlitzSave = {
  currentStage: 1,
  unlockedStage: 1,
  bestScore: 0,
  coins: 100,
  selectedSkin: 'walnut_crimson',
  unlockedSkins: ['walnut_crimson'],
  pinnedThemeId: 'auto',
};

interface AimRushProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const AimRushGame: React.FC<AimRushProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentBlitzSave>(DEFAULT_SAVE);
  const [gameState, setGameState] = useState<BlitzGameState>(() =>
    createBlitzGameState(1, 'walnut_crimson', 'auto')
  );
  const [hudState, setHudState] = useState(() => ({
    stageNumber: gameState.stageNumber,
    remainingBottles: Math.max(0, gameState.requiredHits - gameState.hitsScored),
    totalBottles: gameState.requiredHits,
    timeRemainingSec: Math.max(0, Math.ceil(gameState.timeRemainingMs / 1000)),
    score: gameState.score,
    streak: gameState.streak,
    shotsFired: gameState.shotsFired,
  }));

  const [showStages, setShowStages] = useState(false);
  const [showArmory, setShowArmory] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  const stateRef = useRef<BlitzGameState>(gameState);
  const saveRef = useRef<PersistentBlitzSave>(saveData);
  const coinsCommittedRef = useRef<number>(0);

  const syncHudFromState = useCallback((st: BlitzGameState) => {
    const remaining = Math.max(0, st.requiredHits - st.hitsScored);
    const sec = Math.max(0, Math.ceil(st.timeRemainingMs / 1000));
    setHudState((prev) => {
      if (
        prev.stageNumber === st.stageNumber &&
        prev.remainingBottles === remaining &&
        prev.totalBottles === st.requiredHits &&
        prev.timeRemainingSec === sec &&
        prev.score === st.score &&
        prev.streak === st.streak &&
        prev.shotsFired === st.shotsFired
      ) {
        return prev;
      }
      return {
        stageNumber: st.stageNumber,
        remainingBottles: remaining,
        totalBottles: st.requiredHits,
        timeRemainingSec: sec,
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
    BlitzSound.init();
    return () => {
      BlitzSound.dispose();
    };
  }, []);

  const persistSave = useCallback((next: PersistentBlitzSave) => {
    setSaveData(next);
    saveRef.current = next;
    AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next)).catch(() => {});
  }, []);

  // Load Persistent Save & Resume Current Stage
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentBlitzSave>;
        const hydrated: PersistentBlitzSave = {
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
          selectedSkin: parsed.selectedSkin || 'walnut_crimson',
          unlockedSkins:
            Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
              ? parsed.unlockedSkins
              : ['walnut_crimson'],
          pinnedThemeId: parsed.pinnedThemeId || 'auto',
        };
        setSaveData(hydrated);
        saveRef.current = hydrated;

        const initial = createBlitzGameState(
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
      customSkin?: RifleSkinId,
      customTheme?: RangeThemeId | 'auto'
    ) => {
      const cur = saveRef.current;
      const skin = customSkin || cur.selectedSkin;
      const theme = customTheme !== undefined ? customTheme : cur.pinnedThemeId;
      const fresh = createBlitzGameState(stageNum, skin, theme);
      stateRef.current = fresh;
      coinsCommittedRef.current = 0;
      setGameState(fresh);
      syncHudFromState(fresh);
      setShowStages(false);
      setIsLocalPaused(false);
    },
    [syncHudFromState]
  );

  // 60fps Game Loop (Sway, Moving Targets, Shards & Countdown)
  const isLoopActive =
    !isPaused &&
    !isLocalPaused &&
    !showStages &&
    !showArmory &&
    gameState.status === 'playing';

  useEffect(() => {
    if (!isLoopActive) return;

    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dtMs = Math.min(44, Math.max(6, ts - lastTs));
      lastTs = ts;

      const step = stepBlitzPhysics(stateRef.current, dtMs);
      stateRef.current = step.nextState;
      setGameState(step.nextState);
      syncHudFromState(step.nextState);

      if (step.timedOut) {
        BlitzHaptics.trapPenalty();
        BlitzSound.playTrapBuzz();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isLoopActive, syncHudFromState]);

  // Drag-Anywhere Smooth Sniper Scope PanResponder
  const prevTouchRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [panHandlers, setPanHandlers] = useState<
    ReturnType<typeof PanResponder.create>['panHandlers']
  >({});

  useEffect(() => {
    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 1.5 || Math.abs(gs.dy) > 1.5,
      onPanResponderGrant: (evt) => {
        prevTouchRef.current = {
          x: evt.nativeEvent.pageX,
          y: evt.nativeEvent.pageY,
        };
        if (stateRef.current.status === 'playing') {
          stateRef.current = { ...stateRef.current, isDraggingAim: true };
        }
      },
      onPanResponderMove: (evt) => {
        const cx = evt.nativeEvent.pageX;
        const cy = evt.nativeEvent.pageY;
        const dx = (cx - prevTouchRef.current.x) * AIM_PAN_SENSITIVITY;
        const dy = (cy - prevTouchRef.current.y) * AIM_PAN_SENSITIVITY;
        prevTouchRef.current = { x: cx, y: cy };

        if (stateRef.current.status !== 'playing') return;
        const panned = applyAimPan(stateRef.current, dx, dy, true);
        stateRef.current = panned;
      },
      onPanResponderRelease: () => {
        if (stateRef.current.status === 'playing') {
          stateRef.current = { ...stateRef.current, isDraggingAim: false };
        }
      },
      onPanResponderTerminate: () => {
        if (stateRef.current.status === 'playing') {
          stateRef.current = { ...stateRef.current, isDraggingAim: false };
        }
      },
    });

    setPanHandlers(responder.panHandlers);
  }, []);

  // Crimson Bullet Trigger Action
  const handleShoot = useCallback(() => {
    const curState = stateRef.current;
    if (curState.status !== 'playing') return;

    const res = fireSniperShot(curState);
    stateRef.current = res.nextState;
    setGameState(res.nextState);
    syncHudFromState(res.nextState);

    BlitzSound.playShot();
    BlitzHaptics.shotRecoil();

    if (res.hitDecoy) {
      BlitzSound.playTrapBuzz();
      BlitzHaptics.trapPenalty();
    } else if (res.nitroTriggered) {
      BlitzSound.playNitroBoom();
      BlitzHaptics.nitroBlast();
    } else if (res.crackedArmor) {
      BlitzSound.playArmorClink();
      BlitzHaptics.glassShatter(false);
    } else if (res.shattered) {
      BlitzSound.playShatter();
      BlitzHaptics.glassShatter(res.bullseye);
    }

    // Commit earned coins immediately
    const curSave = saveRef.current;
    const coinDelta = res.nextState.coinsEarnedThisStage - coinsCommittedRef.current;
    let updatedSave = curSave;

    if (coinDelta > 0) {
      coinsCommittedRef.current = res.nextState.coinsEarnedThisStage;
      updatedSave = { ...updatedSave, coins: updatedSave.coins + coinDelta };
    }

    if (res.wonStage) {
      BlitzSound.playStageWin();
      BlitzHaptics.stageWin();
      const nextSt = res.nextState.stageNumber + 1;
      updatedSave = {
        ...updatedSave,
        currentStage: nextSt,
        unlockedStage: Math.max(updatedSave.unlockedStage, nextSt),
        bestScore: Math.max(updatedSave.bestScore, res.nextState.score),
      };
    }

    if (updatedSave !== curSave) {
      persistSave(updatedSave);
    }
  }, [persistSave, syncHudFromState]);

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: RifleSkinId) => {
      const cur = saveRef.current;
      if (cur.unlockedSkins.includes(skinId)) {
        persistSave({ ...cur, selectedSkin: skinId });
        stateRef.current = { ...stateRef.current, skinId };
        setGameState(stateRef.current);
        return;
      }
      const price = RIFLE_SKINS[skinId].cost;
      if (cur.coins >= price) {
        persistSave({
          ...cur,
          coins: cur.coins - price,
          unlockedSkins: [...cur.unlockedSkins, skinId],
          selectedSkin: skinId,
        });
        stateRef.current = { ...stateRef.current, skinId };
        setGameState(stateRef.current);
        BlitzHaptics.stageWin();
      }
    },
    [persistSave]
  );

  const handleSelectTheme = useCallback(
    (themeChoice: RangeThemeId | 'auto') => {
      const cur = saveRef.current;
      persistSave({ ...cur, pinnedThemeId: themeChoice });
      const resolved = getThemeForStage(stateRef.current.stageNumber, themeChoice);
      stateRef.current = { ...stateRef.current, themeId: resolved };
      setGameState(stateRef.current);
    },
    [persistSave]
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
      BlitzSound.setEnabled(next);
      return next;
    });
  }, []);
  const handleToggleHaptics = useCallback(() => {
    setHapticsEnabled((prev) => {
      const next = !prev;
      BlitzHaptics.setEnabled(next);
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

      {/* 1. Drag-to-Aim Layer + Multi-Depth Parallax Canyon Scene */}
      <View style={StyleSheet.absoluteFill} {...panHandlers}>
        <RangeSceneSvg state={gameState} width={SCREEN_WIDTH} height={SCREEN_HEIGHT} />

        {/* 2. Centered Optical 4-Turret Sniper Scope & Recoil Rifle Viewmodel */}
        <ScopeReticleLayer
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
          skinId={gameState.skinId}
          recoil={gameState.recoil}
          muzzleFlashMs={gameState.muzzleFlashMs}
          hitMarkerMs={gameState.hitMarkerMs}
          hitMarkerCritical={gameState.hitMarkerCritical}
        />
      </View>

      {/* 3. Tactical Top Wing HUD ("5/5 | Core | TIME: 12S") + Red Bullet Trigger */}
      <SniperHud
        stageNumber={hudState.stageNumber}
        remainingBottles={hudState.remainingBottles}
        totalBottles={hudState.totalBottles}
        timeRemainingSec={hudState.timeRemainingSec}
        score={hudState.score}
        streak={hudState.streak}
        totalCoins={saveData.coins}
        shotsFired={hudState.shotsFired}
        onShoot={handleShoot}
        onExit={handleExit}
        onOpenStages={handleOpenStages}
        onOpenShop={handleOpenShop}
        onOpenPause={handleOpenPause}
      />

      {/* Conditional Modals (zero 60fps overhead while closed) */}
      {showStages && (
        <BlitzStageModal
          visible
          currentStage={gameState.stageNumber}
          unlockedStage={saveData.unlockedStage}
          onSelectStage={loadStage}
          onClose={handleCloseStages}
        />
      )}

      {showArmory && (
        <BlitzArmoryModal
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
        <BlitzResultModal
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
        <BlitzPauseModal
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

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0284C7',
  },
});
