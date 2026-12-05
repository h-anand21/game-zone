// ============================================================
// Wind-Up Hill Climb — Main 60fps Off-Road Orchestrator (Pong Slot)
// Manages multi-touch GAS/BRAKE pedals, 60fps suspension & flip loop,
// Garage upgrades, Wind-Up Keys, and AsyncStorage persistence.
// ============================================================

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, StatusBar, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createHillGameState, stepHillTick } from './logic';
import { getUpgradeCost, VEHICLE_SKINS } from './themes';
import { HillHaptics } from './haptics';
import { HillSound } from './sound';
import { HillScene3DSvg } from './components/HillScene3DSvg';
import { HillHud } from './components/HillHud';
import {
  HillGarageModal,
  HillPauseModal,
  HillResultModal,
} from './components/HillModals';
import type {
  HillGameState,
  PedalInput,
  PersistentHillSave,
  TrackBiomeId,
  UpgradeKey,
  UpgradeLevels,
  VehicleSkinId,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@wind_up_hill_climb_save_v1';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentHillSave = {
  bestDistanceM: 0,
  caps: 400,
  totalFlips: 0,
  selectedSkin: 'clockwork_jeep',
  unlockedSkins: ['clockwork_jeep'],
  selectedBiome: 'sunny_meadow',
  upgrades: { engine: 1, suspension: 1, tires: 1, wind: 1 },
};

interface PongProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const PongGame: React.FC<PongProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentHillSave>(DEFAULT_SAVE);
  const [hillState, setHillState] = useState<HillGameState>(() =>
    createHillGameState(
      SCREEN_WIDTH,
      SCREEN_HEIGHT,
      'clockwork_jeep',
      'sunny_meadow',
      DEFAULT_SAVE.upgrades,
      0
    )
  );
  const [hudSnapshot, setHudSnapshot] = useState<HillGameState>(hillState);

  const [gasPressed, setGasPressed] = useState(false);
  const [brakePressed, setBrakePressed] = useState(false);
  const [showGarage, setShowGarage] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [isNewBest, setIsNewBest] = useState(false);

  const stateRef = useRef<HillGameState>(hillState);
  const saveRef = useRef<PersistentHillSave>(saveData);
  const inputRef = useRef<PedalInput>({ gas: false, brake: false });
  const endHandledRef = useRef(false);
  const runStartBestRef = useRef(0);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  const persistSave = useCallback((next: PersistentHillSave) => {
    saveRef.current = next;
    setSaveData(next);
    void AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next));
  }, []);

  const resetDrive = useCallback(
    (
      skinId: VehicleSkinId = saveRef.current.selectedSkin,
      biomeId: TrackBiomeId = saveRef.current.selectedBiome,
      upgrades: UpgradeLevels = saveRef.current.upgrades
    ) => {
      const best = saveRef.current.bestDistanceM;
      runStartBestRef.current = best;
      endHandledRef.current = false;
      inputRef.current = { gas: false, brake: false };
      setGasPressed(false);
      setBrakePressed(false);
      setIsNewBest(false);
      setIsLocalPaused(false);

      const next = createHillGameState(
        SCREEN_WIDTH,
        SCREEN_HEIGHT,
        skinId,
        biomeId,
        upgrades,
        best
      );
      stateRef.current = next;
      setHillState(next);
      setHudSnapshot(next);
    },
    []
  );

  // Hydrate persistent progress
  useEffect(() => {
    HillSound.preload();
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentHillSave>;
        const merged: PersistentHillSave = {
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
        runStartBestRef.current = merged.bestDistanceM;
        setSaveData(merged);

        const initial = createHillGameState(
          SCREEN_WIDTH,
          SCREEN_HEIGHT,
          merged.selectedSkin,
          merged.selectedBiome,
          merged.upgrades,
          merged.bestDistanceM
        );
        stateRef.current = initial;
        setHillState(initial);
        setHudSnapshot(initial);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      void HillSound.dispose();
    };
  }, []);

  const isLoopActive =
    !isPaused &&
    !isLocalPaused &&
    !showGarage &&
    hillState.status !== 'gameover';

  // 60fps Off-Road Physics Simulation
  useEffect(() => {
    if (!isLoopActive) return;

    let rafId = 0;
    let lastTs = 0;
    let hudTimer = 0;

    const frame = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.04, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const { state: next, events } = stepHillTick(
        stateRef.current,
        dt,
        inputRef.current
      );
      stateRef.current = next;
      setHillState(next);

      for (const ev of events) {
        if (ev === 'cap') {
          void HillSound.play('cap');
          HillHaptics.capCollect();
        } else if (ev === 'key') {
          void HillSound.play('key');
          HillHaptics.woundUp();
        } else if (ev === 'flip' || ev === 'airtime') {
          void HillSound.play('flip');
          HillHaptics.flipLand();
        } else if (ev === 'milestone') {
          void HillSound.play('milestone');
        } else if (ev === 'bonk' || ev === 'outOfWind') {
          void HillSound.play('bonk');
          HillHaptics.headBonk();
        }
      }

      if (next.status === 'gameover' && !endHandledRef.current) {
        endHandledRef.current = true;
        const curSave = saveRef.current;
        const beatBest = next.distanceM > runStartBestRef.current && next.distanceM > 0;
        setIsNewBest(beatBest);

        persistSave({
          ...curSave,
          bestDistanceM: Math.max(curSave.bestDistanceM, next.distanceM),
          caps: curSave.caps + next.capsThisRun,
          totalFlips: curSave.totalFlips + next.flipsThisRun,
        });
        setHudSnapshot(next);
      } else {
        hudTimer += dt;
        if (hudTimer >= 0.075 || events.length > 0) {
          hudTimer = 0;
          setHudSnapshot(next);
        }
      }

      if (next.status !== 'gameover') {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isLoopActive, persistSave]);

  const handleGasIn = useCallback(() => {
    inputRef.current.gas = true;
    setGasPressed(true);
    void HillSound.play('rev');
  }, []);

  const handleGasOut = useCallback(() => {
    inputRef.current.gas = false;
    setGasPressed(false);
  }, []);

  const handleBrakeIn = useCallback(() => {
    inputRef.current.brake = true;
    setBrakePressed(true);
  }, []);

  const handleBrakeOut = useCallback(() => {
    inputRef.current.brake = false;
    setBrakePressed(false);
  }, []);

  const handleUpgradeStat = useCallback(
    (key: UpgradeKey) => {
      const cur = saveRef.current;
      const lvl = cur.upgrades[key] ?? 1;
      if (lvl >= 5) return;
      const cost = getUpgradeCost(lvl);
      if (cur.caps < cost) return;

      const nextUpgrades: UpgradeLevels = { ...cur.upgrades, [key]: lvl + 1 };
      persistSave({
        ...cur,
        caps: cur.caps - cost,
        upgrades: nextUpgrades,
      });
      resetDrive(cur.selectedSkin, cur.selectedBiome, nextUpgrades);
      void HillSound.play('key');
      HillHaptics.woundUp();
    },
    [persistSave, resetDrive]
  );

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: VehicleSkinId) => {
      const skin = VEHICLE_SKINS.find((v) => v.id === skinId);
      if (!skin) return;
      const cur = saveRef.current;
      const owned = cur.unlockedSkins.includes(skinId);

      if (owned) {
        persistSave({ ...cur, selectedSkin: skinId });
        resetDrive(skinId, cur.selectedBiome, cur.upgrades);
        HillHaptics.capCollect();
        return;
      }

      if (cur.caps >= skin.costCaps) {
        persistSave({
          ...cur,
          caps: cur.caps - skin.costCaps,
          selectedSkin: skinId,
          unlockedSkins: [...cur.unlockedSkins, skinId],
        });
        resetDrive(skinId, cur.selectedBiome, cur.upgrades);
        void HillSound.play('flip');
        HillHaptics.woundUp();
      } else {
        HillHaptics.headBonk();
      }
    },
    [persistSave, resetDrive]
  );

  const handleSelectBiome = useCallback(
    (biomeId: TrackBiomeId) => {
      const cur = saveRef.current;
      persistSave({ ...cur, selectedBiome: biomeId });
      resetDrive(cur.selectedSkin, biomeId, cur.upgrades);
    },
    [persistSave, resetDrive]
  );

  const handleClaimSupplyCaps = useCallback(() => {
    const cur = saveRef.current;
    persistSave({ ...cur, caps: cur.caps + 350 });
    void HillSound.play('cap');
    HillHaptics.capCollect();
  }, [persistSave]);

  const handleExit = useCallback(() => {
    const s = stateRef.current;
    onFinish?.(s.distanceM, s.distanceM > 0, {
      distanceM: s.distanceM,
      flips: s.flipsThisRun,
      caps: saveRef.current.caps,
    });
  }, [onFinish]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#9BD6CE" />

      {/* 2.5D Undulating Hill Climb World */}
      <View style={styles.canvasWrap}>
        <HillScene3DSvg
          state={hillState}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
        />
      </View>

      {/* Vintage Riveted HUD & Dual GAS/BRAKE Pedals */}
      <HillHud
        distanceM={hudSnapshot.distanceM}
        bestDistanceM={Math.max(saveData.bestDistanceM, hudSnapshot.bestDistanceM)}
        totalCaps={saveData.caps + (hudSnapshot.status === 'playing' ? hudSnapshot.capsThisRun : 0)}
        windLevel={hudSnapshot.windLevel}
        milestoneBanner={hudSnapshot.milestoneBanner}
        gasPressed={gasPressed}
        brakePressed={brakePressed}
        onGasPressIn={handleGasIn}
        onGasPressOut={handleGasOut}
        onBrakePressIn={handleBrakeIn}
        onBrakePressOut={handleBrakeOut}
        onExit={handleExit}
        onOpenGarage={() => setShowGarage(true)}
        onOpenPause={() => setIsLocalPaused(true)}
      />

      {/* HEAD BONK / OUT OF WIND Vintage Result Card */}
      <HillResultModal
        visible={hillState.status === 'gameover' && !showGarage}
        failReason={hillState.failReason}
        distanceM={hillState.distanceM}
        bestDistanceM={Math.max(saveData.bestDistanceM, hillState.distanceM)}
        isNewBest={isNewBest}
        capsEarned={saveData.caps}
        flipsCount={hillState.flipsThisRun}
        onDriveAgain={() => resetDrive()}
        onOpenGarage={() => setShowGarage(true)}
        onExit={handleExit}
      />

      {/* Tune-Up Garage & Vehicle Showroom */}
      <HillGarageModal
        visible={showGarage}
        caps={saveData.caps}
        upgrades={saveData.upgrades}
        selectedSkin={saveData.selectedSkin}
        unlockedSkins={saveData.unlockedSkins}
        selectedBiome={saveData.selectedBiome}
        onUpgradeStat={handleUpgradeStat}
        onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
        onSelectBiome={handleSelectBiome}
        onClaimSupplyCaps={handleClaimSupplyCaps}
        onClose={() => setShowGarage(false)}
      />

      {/* Pause Modal */}
      <HillPauseModal
        visible={isLocalPaused}
        distanceM={hudSnapshot.distanceM}
        soundEnabled={soundEnabled}
        hapticsEnabled={hapticsEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          HillSound.setEnabled(next);
        }}
        onToggleHaptics={() => {
          const next = !hapticsEnabled;
          setHapticsEnabled(next);
          HillHaptics.setEnabled(next);
        }}
        onResume={() => setIsLocalPaused(false)}
        onRestart={() => resetDrive()}
        onExit={handleExit}
      />
    </View>
  );
};

export default PongGame;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#9BD6CE',
  },
  canvasWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
