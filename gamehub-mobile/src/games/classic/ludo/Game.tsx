// ============================================================
// Shark Dodge 3D — Main 60fps River Rush Orchestrator (Ludo Slot)
// Features: 1:1 PanResponder horizontal drag steering, animated
// river caustics & bush banks, Boat Hangar, Leaderboard & AsyncStorage.
// ============================================================

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  type GestureResponderHandlers,
  PanResponder,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createRiverGameState,
  steerBoatByDelta,
  stepRiverTick,
} from './logic';
import { BOAT_SKINS, getBoatSkinById } from './themes';
import { RiverHaptics } from './haptics';
import { RiverSound } from './sound';
import { RiverScene3DSvg } from './components/RiverScene3DSvg';
import { RiverHud } from './components/RiverHud';
import {
  BoatHangarModal,
  LeaderboardModal,
  RiverGameOverModal,
  RiverPauseModal,
} from './components/RiverModals';
import type {
  BoatSkinId,
  PersistentSharkSave,
  RiverGameState,
  RiverThemeId,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@shark_dodge_3d_save_v1';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentSharkSave = {
  bestScore: 0,
  totalDodged: 0,
  coins: 50,
  selectedSkin: 'coral_cruiser',
  unlockedSkins: ['coral_cruiser'],
  selectedTheme: 'emerald_jungle',
  leaderboard: [],
};

interface LudoProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const LudoGame: React.FC<LudoProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentSharkSave>(DEFAULT_SAVE);
  const [riverState, setRiverState] = useState<RiverGameState>(() =>
    createRiverGameState(
      SCREEN_WIDTH,
      SCREEN_HEIGHT,
      'coral_cruiser',
      'emerald_jungle',
      0
    )
  );
  const [hudSnapshot, setHudSnapshot] = useState<RiverGameState>(riverState);
  const [panHandlers, setPanHandlers] = useState<GestureResponderHandlers>({});

  const [showHangar, setShowHangar] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [isNewBestThisRun, setIsNewBestThisRun] = useState(false);

  const stateRef = useRef<RiverGameState>(riverState);
  const saveRef = useRef<PersistentSharkSave>(saveData);
  const prevDragXRef = useRef<number | null>(null);
  const crashHandledRef = useRef(false);
  const runStartBestRef = useRef(0);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  const persistSave = useCallback((next: PersistentSharkSave) => {
    saveRef.current = next;
    setSaveData(next);
    void AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next));
  }, []);

  const resetRun = useCallback(
    (
      skinId: BoatSkinId = saveRef.current.selectedSkin,
      themeId: RiverThemeId = saveRef.current.selectedTheme
    ) => {
      const best = saveRef.current.bestScore;
      runStartBestRef.current = best;
      crashHandledRef.current = false;
      setIsNewBestThisRun(false);
      setIsLocalPaused(false);
      const next = createRiverGameState(
        SCREEN_WIDTH,
        SCREEN_HEIGHT,
        skinId,
        themeId,
        best
      );
      stateRef.current = next;
      setRiverState(next);
      setHudSnapshot(next);
    },
    []
  );

  // Hydrate persistent save
  useEffect(() => {
    RiverSound.preload();
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentSharkSave>;
        const merged: PersistentSharkSave = {
          ...DEFAULT_SAVE,
          ...parsed,
          unlockedSkins: Array.isArray(parsed.unlockedSkins)
            ? parsed.unlockedSkins
            : DEFAULT_SAVE.unlockedSkins,
          leaderboard: Array.isArray(parsed.leaderboard)
            ? parsed.leaderboard
            : DEFAULT_SAVE.leaderboard,
        };
        saveRef.current = merged;
        runStartBestRef.current = merged.bestScore;
        setSaveData(merged);
        const initial = createRiverGameState(
          SCREEN_WIDTH,
          SCREEN_HEIGHT,
          merged.selectedSkin,
          merged.selectedTheme,
          merged.bestScore
        );
        stateRef.current = initial;
        setRiverState(initial);
        setHudSnapshot(initial);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      void RiverSound.dispose();
    };
  }, []);

  const modalsOpen = showHangar || showLeaderboard || isLocalPaused || isPaused;

  // React Compiler safe PanResponder attached via effect -> state
  useEffect(() => {
    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () =>
        !modalsOpen && stateRef.current.status !== 'gameover',
      onMoveShouldSetPanResponder: () =>
        !modalsOpen && stateRef.current.status !== 'gameover',
      onPanResponderGrant: () => {
        prevDragXRef.current = 0;
        if (stateRef.current.status === 'ready') {
          const started = steerBoatByDelta(stateRef.current, 0);
          stateRef.current = started;
          setRiverState(started);
          setHudSnapshot(started);
          void RiverSound.play('start');
        }
      },
      onPanResponderMove: (_evt, gesture) => {
        if (modalsOpen || stateRef.current.status === 'gameover') return;
        const prevDx = prevDragXRef.current ?? gesture.dx;
        const delta = gesture.dx - prevDx;
        prevDragXRef.current = gesture.dx;
        const steered = steerBoatByDelta(stateRef.current, delta);
        stateRef.current = steered;
      },
      onPanResponderRelease: () => {
        prevDragXRef.current = null;
      },
      onPanResponderTerminate: () => {
        prevDragXRef.current = null;
      },
    });
    setPanHandlers(responder.panHandlers);
  }, [modalsOpen]);

  // 60fps River Physics & Wave Simulation Loop
  useEffect(() => {
    if (modalsOpen) return;

    let rafId = 0;
    let lastTs = 0;
    let hudTimer = 0;

    const frame = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const { state: next, events } = stepRiverTick(stateRef.current, dt);
      stateRef.current = next;
      setRiverState(next);

      for (const ev of events) {
        if (ev === 'dodge') {
          void RiverSound.play('dodge');
          RiverHaptics.dodgePass();
        } else if (ev === 'coin') {
          void RiverSound.play('coin');
          RiverHaptics.coinPickup();
        } else if (ev === 'shieldBreak') {
          void RiverSound.play('shield');
          RiverHaptics.shieldAbsorb();
        } else if (ev === 'crash') {
          void RiverSound.play('crash');
          RiverHaptics.sharkCrash();
        }
      }

      if (next.status === 'gameover' && !crashHandledRef.current) {
        crashHandledRef.current = true;
        const curSave = saveRef.current;
        const beatBest = next.dodged > runStartBestRef.current && next.dodged > 0;
        setIsNewBestThisRun(beatBest);

        const skinName = getBoatSkinById(next.skinId).name;
        const updatedBoard =
          next.dodged > 0
            ? [
                ...curSave.leaderboard,
                { score: next.dodged, boatName: skinName, timestamp: Date.now() },
              ]
                .sort((a, b) => b.score - a.score)
                .slice(0, 8)
            : curSave.leaderboard;

        persistSave({
          ...curSave,
          bestScore: Math.max(curSave.bestScore, next.dodged),
          totalDodged: curSave.totalDodged + next.dodged,
          coins: curSave.coins + next.coinsThisRun,
          leaderboard: updatedBoard,
        });
        setHudSnapshot(next);
      } else {
        hudTimer += dt;
        if (hudTimer >= 0.08 || events.length > 0) {
          hudTimer = 0;
          setHudSnapshot(next);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [modalsOpen, persistSave]);

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: BoatSkinId) => {
      const boat = BOAT_SKINS.find((b) => b.id === skinId);
      if (!boat) return;
      const cur = saveRef.current;
      const owned = cur.unlockedSkins.includes(skinId);

      if (owned) {
        persistSave({ ...cur, selectedSkin: skinId });
        resetRun(skinId, cur.selectedTheme);
        RiverHaptics.dodgePass();
        return;
      }

      if (cur.coins >= boat.costCoins) {
        persistSave({
          ...cur,
          coins: cur.coins - boat.costCoins,
          selectedSkin: skinId,
          unlockedSkins: [...cur.unlockedSkins, skinId],
        });
        resetRun(skinId, cur.selectedTheme);
        void RiverSound.play('coin');
        RiverHaptics.coinPickup();
      } else {
        RiverHaptics.shieldAbsorb();
      }
    },
    [persistSave, resetRun]
  );

  const handleSelectTheme = useCallback(
    (themeId: RiverThemeId) => {
      const cur = saveRef.current;
      persistSave({ ...cur, selectedTheme: themeId });
      resetRun(cur.selectedSkin, themeId);
    },
    [persistSave, resetRun]
  );

  const handleClaimSupplyCoins = useCallback(() => {
    const cur = saveRef.current;
    persistSave({ ...cur, coins: cur.coins + 60 });
    void RiverSound.play('coin');
    RiverHaptics.coinPickup();
  }, [persistSave]);

  const handleExit = useCallback(() => {
    const cur = stateRef.current;
    onFinish?.(cur.dodged, cur.dodged > 0, {
      dodged: cur.dodged,
      bestScore: saveRef.current.bestScore,
    });
  }, [onFinish]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#07524C" />

      {/* Fullscreen Drag-to-Dodge 3D River Canvas */}
      <View style={styles.canvasWrap} {...panHandlers}>
        <RiverScene3DSvg
          state={riverState}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
        />
      </View>

      {/* Reference Top X + DODGED | BEST + Ready Prompt + Bottom Dock */}
      <RiverHud
        status={hudSnapshot.status}
        dodged={hudSnapshot.dodged}
        bestScore={Math.max(saveData.bestScore, hudSnapshot.bestScore)}
        totalCoins={saveData.coins}
        hasShield={hudSnapshot.boat.hasShield}
        onExit={handleExit}
        onOpenPause={() => setIsLocalPaused(true)}
        onOpenHangar={() => setShowHangar(true)}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
      />

      {/* Wipeout Result Modal */}
      <RiverGameOverModal
        visible={
          riverState.status === 'gameover' &&
          riverState.shakeTimer <= 0 &&
          !showHangar &&
          !showLeaderboard
        }
        dodged={riverState.dodged}
        bestScore={Math.max(saveData.bestScore, riverState.dodged)}
        isNewBest={isNewBestThisRun}
        coinsEarned={riverState.coinsThisRun}
        onPlayAgain={() => resetRun()}
        onOpenHangar={() => setShowHangar(true)}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onExit={handleExit}
      />

      {/* 3D Boat Dock & River Biome Hangar */}
      <BoatHangarModal
        visible={showHangar}
        coins={saveData.coins}
        selectedSkin={saveData.selectedSkin}
        unlockedSkins={saveData.unlockedSkins}
        selectedTheme={saveData.selectedTheme}
        onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
        onSelectTheme={handleSelectTheme}
        onClaimSupplyCoins={handleClaimSupplyCoins}
        onClose={() => setShowHangar(false)}
      />

      {/* River Leaderboard */}
      <LeaderboardModal
        visible={showLeaderboard}
        bestScore={saveData.bestScore}
        totalDodged={saveData.totalDodged}
        entries={saveData.leaderboard}
        onClose={() => setShowLeaderboard(false)}
      />

      {/* Pause Settings */}
      <RiverPauseModal
        visible={isLocalPaused}
        dodged={hudSnapshot.dodged}
        soundEnabled={soundEnabled}
        hapticsEnabled={hapticsEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          RiverSound.setEnabled(next);
        }}
        onToggleHaptics={() => {
          const next = !hapticsEnabled;
          setHapticsEnabled(next);
          RiverHaptics.setEnabled(next);
        }}
        onResume={() => setIsLocalPaused(false)}
        onRestart={() => resetRun()}
        onExit={handleExit}
      />
    </View>
  );
};

export default LudoGame;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07524C',
  },
  canvasWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
