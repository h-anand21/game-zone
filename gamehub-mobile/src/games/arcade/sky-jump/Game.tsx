// ============================================================
// Race Master 3D — Main 60fps Circuit Racing Orchestrator (Sky Jump Slot)
// Features: Hold-to-Gas & Drag-to-Steer PanResponder, 1/Z 3D Projection,
// 8-car live rankings, Garage upgrades & AsyncStorage persistence.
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
import { LinearGradient } from 'expo-linear-gradient';
import {
  createRaceGameState,
  setRaceGasInput,
  steerPlayerLane,
  stepRaceTick,
} from './logic';
import { CAR_SKINS, CIRCUIT_BIOMES, getRaceUpgradeCost } from './themes';
import { RaceMasterHaptics } from './haptics';
import { RaceMasterSound } from './sound';
import { RaceScene3DSvg } from './components/RaceScene3DSvg';
import { RaceHud } from './components/RaceHud';
import {
  RaceGarageModal,
  RaceLevelsModal,
  RacePauseModal,
  RaceResultModal,
} from './components/RaceModals';
import type {
  BiomeId,
  CarSkinId,
  PersistentRaceMasterSave,
  RaceGameState,
  RaceUpgradeKey,
  RaceUpgradeLevels,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@race_master_3d_save_v1';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentRaceMasterSave = {
  currentLevel: 1,
  unlockedLevel: 1,
  cash: 450,
  totalWins: 0,
  selectedSkin: 'sunburst_gt',
  unlockedSkins: ['sunburst_gt'],
  pinnedBiome: 'auto',
  upgrades: { topSpeed: 1, acceleration: 1, handling: 1 },
};

interface SkyJumpProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const SkyJumpGame: React.FC<SkyJumpProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentRaceMasterSave>(DEFAULT_SAVE);
  const [raceState, setRaceState] = useState<RaceGameState>(() =>
    createRaceGameState(1, 'sunburst_gt', 'auto', DEFAULT_SAVE.upgrades)
  );
  const [hudState, setHudState] = useState<RaceGameState>(raceState);
  const [panHandlers, setPanHandlers] = useState<GestureResponderHandlers>({});

  const [showGarage, setShowGarage] = useState(false);
  const [showLevels, setShowLevels] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [lastCashReward, setLastCashReward] = useState(0);

  const stateRef = useRef<RaceGameState>(raceState);
  const saveRef = useRef<PersistentRaceMasterSave>(saveData);
  const prevDragXRef = useRef<number | null>(null);
  const finishHandledRef = useRef(false);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  const persistSave = useCallback((next: PersistentRaceMasterSave) => {
    saveRef.current = next;
    setSaveData(next);
    void AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next));
  }, []);

  const loadLevel = useCallback(
    (
      lvlNum: number,
      skinId: CarSkinId = saveRef.current.selectedSkin,
      pinnedBiome: BiomeId | 'auto' = saveRef.current.pinnedBiome,
      upgrades: RaceUpgradeLevels = saveRef.current.upgrades
    ) => {
      finishHandledRef.current = false;
      setLastCashReward(0);
      setIsLocalPaused(false);
      const next = createRaceGameState(lvlNum, skinId, pinnedBiome, upgrades);
      stateRef.current = next;
      setRaceState(next);
      setHudState(next);
    },
    []
  );

  // Hydrate persistent save
  useEffect(() => {
    RaceMasterSound.preload();
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentRaceMasterSave>;
        const merged: PersistentRaceMasterSave = {
          ...DEFAULT_SAVE,
          ...parsed,
          unlockedSkins: Array.isArray(parsed.unlockedSkins)
            ? parsed.unlockedSkins
            : DEFAULT_SAVE.unlockedSkins,
          upgrades: {
            ...DEFAULT_SAVE.upgrades,
            ...(parsed.upgrades ?? {}),
          },
        };
        saveRef.current = merged;
        setSaveData(merged);
        const start = createRaceGameState(
          merged.currentLevel,
          merged.selectedSkin,
          merged.pinnedBiome,
          merged.upgrades
        );
        stateRef.current = start;
        setRaceState(start);
        setHudState(start);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      void RaceMasterSound.dispose();
    };
  }, []);

  const modalsOpen = showGarage || showLevels || isLocalPaused || isPaused;

  // React Compiler safe PanResponder attached in effect -> state
  useEffect(() => {
    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () =>
        !modalsOpen && stateRef.current.status !== 'finished',
      onMoveShouldSetPanResponder: () =>
        !modalsOpen && stateRef.current.status !== 'finished',
      onPanResponderGrant: () => {
        prevDragXRef.current = 0;
        const withGas = setRaceGasInput(stateRef.current, true);
        stateRef.current = withGas;
        setRaceState(withGas);
        setHudState(withGas);
      },
      onPanResponderMove: (_evt, gesture) => {
        if (modalsOpen || stateRef.current.status === 'finished') return;
        const prevDx = prevDragXRef.current ?? gesture.dx;
        const dx = gesture.dx - prevDx;
        prevDragXRef.current = gesture.dx;
        const laneDelta = dx / (SCREEN_WIDTH * 0.38);
        stateRef.current = steerPlayerLane(stateRef.current, laneDelta);
      },
      onPanResponderRelease: () => {
        prevDragXRef.current = null;
        stateRef.current = setRaceGasInput(stateRef.current, false);
      },
      onPanResponderTerminate: () => {
        prevDragXRef.current = null;
        stateRef.current = setRaceGasInput(stateRef.current, false);
      },
    });
    setPanHandlers(responder.panHandlers);
  }, [modalsOpen]);

  // 60fps 3D Race Simulation Loop
  useEffect(() => {
    if (modalsOpen || raceState.status !== 'racing') return;

    let rafId = 0;
    let lastTs = 0;
    let hudTimer = 0;

    const frame = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const { state: next, events } = stepRaceTick(stateRef.current, dt);
      stateRef.current = next;
      setRaceState(next);

      for (const ev of events) {
        if (ev === 'boost') {
          void RaceMasterSound.play('boost');
          RaceMasterHaptics.nitroPad();
        } else if (ev === 'cubeSmash') {
          void RaceMasterSound.play('smash');
          RaceMasterHaptics.cubeSmash();
        } else if (ev === 'hazardHit') {
          void RaceMasterSound.play('hit');
          RaceMasterHaptics.crashImpact();
        } else if (ev === 'overtake') {
          void RaceMasterSound.play('overtake');
        }
      }

      if (next.status === 'finished' && !finishHandledRef.current) {
        finishHandledRef.current = true;
        const rank = next.playerRank;
        const podium = rank <= 3;
        const reward =
          rank === 1 ? 380 : rank === 2 ? 240 : rank === 3 ? 160 : 80;
        setLastCashReward(reward);

        if (podium) {
          void RaceMasterSound.play('win');
          RaceMasterHaptics.podiumWin();
        }

        const cur = saveRef.current;
        persistSave({
          ...cur,
          cash: cur.cash + reward,
          currentLevel: podium ? next.levelNumber + 1 : next.levelNumber,
          unlockedLevel: podium
            ? Math.max(cur.unlockedLevel, next.levelNumber + 1)
            : cur.unlockedLevel,
          totalWins: cur.totalWins + (rank === 1 ? 1 : 0),
        });
        setHudState(next);
      } else {
        hudTimer += dt;
        const importantEvent = events.some(
          (ev) => ev === 'boost' || ev === 'cubeSmash' || ev === 'hazardHit' || ev === 'overtake'
        );
        if (hudTimer >= 0.11 || importantEvent) {
          hudTimer = 0;
          setHudState(next);
        }
      }

      if (next.status === 'racing') {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [modalsOpen, raceState.status, persistSave]);

  const handleUpgradeStat = useCallback(
    (key: RaceUpgradeKey) => {
      const cur = saveRef.current;
      const lvl = cur.upgrades[key] ?? 1;
      if (lvl >= 5) return;
      const cost = getRaceUpgradeCost(lvl);
      if (cur.cash < cost) return;

      const nextUpg = { ...cur.upgrades, [key]: lvl + 1 };
      persistSave({
        ...cur,
        cash: cur.cash - cost,
        upgrades: nextUpg,
      });
      loadLevel(stateRef.current.levelNumber, cur.selectedSkin, cur.pinnedBiome, nextUpg);
      void RaceMasterSound.play('boost');
      RaceMasterHaptics.nitroPad();
    },
    [loadLevel, persistSave]
  );

  const handleSelectOrUnlockCar = useCallback(
    (skinId: CarSkinId) => {
      const car = CAR_SKINS.find((c) => c.id === skinId);
      if (!car) return;
      const cur = saveRef.current;
      const owned = cur.unlockedSkins.includes(skinId);

      if (owned) {
        persistSave({ ...cur, selectedSkin: skinId });
        loadLevel(stateRef.current.levelNumber, skinId, cur.pinnedBiome, cur.upgrades);
        return;
      }

      if (cur.cash >= car.costCash) {
        persistSave({
          ...cur,
          cash: cur.cash - car.costCash,
          selectedSkin: skinId,
          unlockedSkins: [...cur.unlockedSkins, skinId],
        });
        loadLevel(stateRef.current.levelNumber, skinId, cur.pinnedBiome, cur.upgrades);
        void RaceMasterSound.play('win');
        RaceMasterHaptics.podiumWin();
      } else {
        RaceMasterHaptics.crashImpact();
      }
    },
    [loadLevel, persistSave]
  );

  const handleSelectBiome = useCallback(
    (biomeId: BiomeId | 'auto') => {
      const cur = saveRef.current;
      persistSave({ ...cur, pinnedBiome: biomeId });
      loadLevel(stateRef.current.levelNumber, cur.selectedSkin, biomeId, cur.upgrades);
    },
    [loadLevel, persistSave]
  );

  const handleClaimSponsorCash = useCallback(() => {
    const cur = saveRef.current;
    persistSave({ ...cur, cash: cur.cash + 450 });
    void RaceMasterSound.play('boost');
    RaceMasterHaptics.nitroPad();
  }, [persistSave]);

  const handleExit = useCallback(() => {
    const cur = stateRef.current;
    onFinish?.(
      cur.levelNumber * 1000 + Math.max(0, 9 - cur.playerRank) * 100,
      cur.playerRank <= 3,
      { level: cur.levelNumber, rank: cur.playerRank, cash: saveRef.current.cash }
    );
  }, [onFinish]);

  const handleRestart = useCallback(() => {
    loadLevel(stateRef.current.levelNumber);
  }, [loadLevel]);

  const handleOpenGarage = useCallback(() => setShowGarage(true), []);
  const handleOpenLevels = useCallback(() => setShowLevels(true), []);
  const handleOpenPause = useCallback(() => setIsLocalPaused(true), []);

  const biomeColors = CIRCUIT_BIOMES[raceState.biomeId];
  const showResultModal =
    raceState.status === 'finished' && !showGarage && !showLevels;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      {/* Hardware-Accelerated GPU Sky Gradient Behind Transparent 3D SVG Canvas */}
      <LinearGradient
        colors={[biomeColors.skyTop, biomeColors.skyHorizon]}
        style={styles.canvasWrap}
      />

      {/* Fullscreen Hold-to-Gas & Drag-to-Steer 3D Highway */}
      <View style={styles.canvasWrap} {...panHandlers}>
        <RaceScene3DSvg
          state={raceState}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
        />
      </View>

      {/* Top Reference POS / LEVEL / KM/H + Quick Restart HUD */}
      <RaceHud
        status={hudState.status}
        levelNumber={hudState.levelNumber}
        playerRank={hudState.playerRank}
        playerKmh={hudState.playerKmh}
        progress={hudState.progress}
        cash={saveData.cash}
        calloutBanner={hudState.calloutBanner}
        onRestart={handleRestart}
        onExit={handleExit}
        onOpenGarage={handleOpenGarage}
        onOpenLevels={handleOpenLevels}
        onOpenPause={handleOpenPause}
      />

      {/* Finish Podium Result Modal (mounted only when visible!) */}
      {showResultModal && (
        <RaceResultModal
          visible={showResultModal}
          levelNumber={raceState.levelNumber}
          rank={raceState.playerRank}
          cashEarned={lastCashReward}
          raceTimeSec={raceState.stageTime}
          onNextOrRetry={() =>
            loadLevel(
              raceState.playerRank <= 3
                ? raceState.levelNumber + 1
                : raceState.levelNumber
            )
          }
          onReplay={handleRestart}
          onOpenGarage={handleOpenGarage}
          onExit={handleExit}
        />
      )}

      {/* Pit Garage & 4 Supercars (mounted only when visible!) */}
      {showGarage && (
        <RaceGarageModal
          visible={showGarage}
          cash={saveData.cash}
          upgrades={saveData.upgrades}
          selectedSkin={saveData.selectedSkin}
          unlockedSkins={saveData.unlockedSkins}
          pinnedBiome={saveData.pinnedBiome}
          onUpgrade={handleUpgradeStat}
          onSelectOrUnlockCar={handleSelectOrUnlockCar}
          onSelectBiome={handleSelectBiome}
          onClaimSponsorCash={handleClaimSponsorCash}
          onClose={() => setShowGarage(false)}
        />
      )}

      {/* Level Selector (mounted only when visible!) */}
      {showLevels && (
        <RaceLevelsModal
          visible={showLevels}
          currentLevel={raceState.levelNumber}
          unlockedLevel={saveData.unlockedLevel}
          onSelectLevel={(lvl) => {
            persistSave({ ...saveRef.current, currentLevel: lvl });
            loadLevel(lvl);
          }}
          onClose={() => setShowLevels(false)}
        />
      )}

      {/* Pause Modal (mounted only when visible!) */}
      {isLocalPaused && (
        <RacePauseModal
          visible={isLocalPaused}
          levelNumber={raceState.levelNumber}
          soundEnabled={soundEnabled}
          hapticsEnabled={hapticsEnabled}
          onToggleSound={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            RaceMasterSound.setEnabled(next);
          }}
          onToggleHaptics={() => {
            const next = !hapticsEnabled;
            setHapticsEnabled(next);
            RaceMasterHaptics.setEnabled(next);
          }}
          onResume={() => setIsLocalPaused(false)}
          onRestart={handleRestart}
          onExit={handleExit}
        />
      )}
    </View>
  );
};

export default SkyJumpGame;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  canvasWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
