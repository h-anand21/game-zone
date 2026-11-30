// ============================================================
// Fun Race 3D — Run and Parkour (Don't Tap Wrong Slot)
// Hold-to-Sprint / Release-to-Stop 3D Parkour race with AI rivals,
// 3D chase camera, obstacle knockouts, and 3D podium skin shop.
// ============================================================

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  StatusBar,
  Pressable,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createFunRaceState,
  stepFunRaceTick,
  getPlayerLivePlacement,
} from './logic';
import { getOceanThemeForStage } from './levels';
import { CHARACTER_SKINS } from './themes';
import { RaceHaptics } from './haptics';
import { RaceSound } from './sound';
import { TrackScene3DSvg } from './components/TrackScene3DSvg';
import { RaceHud, type RacerProgressMarker } from './components/RaceHud';
import { CharacterShopModal } from './components/CharacterShopModal';
import {
  RaceResultModal,
  RaceLevelsModal,
  RacePauseModal,
} from './components/RaceModals';
import type {
  CharacterSkinId,
  FunRaceState,
  OceanThemeId,
  PersistentRaceSave,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@fun_race_3d_save_v1';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentRaceSave = {
  currentStage: 1,
  unlockedStage: 1,
  wins: 0,
  coins: 120,
  gems: 15,
  selectedSkin: 'classic_red',
  unlockedSkins: ['classic_red'],
  pinnedThemeId: 'auto',
};

interface DontTapWrongProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const DontTapWrongGame: React.FC<DontTapWrongProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentRaceSave>(DEFAULT_SAVE);
  const [raceState, setRaceState] = useState<FunRaceState>(() =>
    createFunRaceState(1, 'classic_red', 'auto')
  );
  // Throttled 10Hz HUD state snapshot
  const [hudSnapshot, setHudSnapshot] = useState<FunRaceState>(raceState);

  const [showLevels, setShowLevels] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [lastRewards, setLastRewards] = useState({ coins: 0, gems: 0 });

  const stateRef = useRef<FunRaceState>(raceState);
  const saveRef = useRef<PersistentRaceSave>(saveData);
  const hudSyncTsRef = useRef<number>(0);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  useEffect(() => {
    RaceSound.init();
    return () => {
      RaceSound.dispose();
    };
  }, []);

  const persistSave = useCallback((next: PersistentRaceSave) => {
    setSaveData(next);
    saveRef.current = next;
    AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next)).catch(() => {});
  }, []);

  // Load Persistent Save & Resume Current Course
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentRaceSave>;
        const hydrated: PersistentRaceSave = {
          currentStage:
            typeof parsed.currentStage === 'number' && parsed.currentStage >= 1
              ? parsed.currentStage
              : 1,
          unlockedStage:
            typeof parsed.unlockedStage === 'number' && parsed.unlockedStage >= 1
              ? parsed.unlockedStage
              : 1,
          wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
          coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_SAVE.coins,
          gems: typeof parsed.gems === 'number' ? parsed.gems : DEFAULT_SAVE.gems,
          selectedSkin: parsed.selectedSkin || 'classic_red',
          unlockedSkins:
            Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
              ? parsed.unlockedSkins
              : ['classic_red'],
          pinnedThemeId: parsed.pinnedThemeId || 'auto',
        };
        setSaveData(hydrated);
        saveRef.current = hydrated;

        const initial = createFunRaceState(
          hydrated.currentStage,
          hydrated.selectedSkin,
          hydrated.pinnedThemeId
        );
        stateRef.current = initial;
        setRaceState(initial);
        setHudSnapshot(initial);
      })
      .catch(() => {});
  }, []);

  const loadStage = useCallback(
    (
      stageNum: number,
      customSkin?: CharacterSkinId,
      customTheme?: OceanThemeId | 'auto'
    ) => {
      const cur = saveRef.current;
      const skin = customSkin || cur.selectedSkin;
      const theme = customTheme !== undefined ? customTheme : cur.pinnedThemeId;
      const fresh = createFunRaceState(stageNum, skin, theme);
      stateRef.current = fresh;
      hudSyncTsRef.current = 0;
      setRaceState(fresh);
      setHudSnapshot(fresh);
      setLastRewards({ coins: 0, gems: 0 });
      setShowLevels(false);
      setIsLocalPaused(false);
    },
    []
  );

  // 60fps Parkour Race & Camera Loop
  const isLoopActive =
    !isPaused &&
    !isLocalPaused &&
    !showLevels &&
    !showShop &&
    (raceState.status === 'countdown' || raceState.status === 'racing');

  useEffect(() => {
    if (!isLoopActive) return;

    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dtMs = Math.min(44, Math.max(6, ts - lastTs));
      lastTs = ts;

      const step = stepFunRaceTick(stateRef.current, dtMs);
      stateRef.current = step.nextState;
      setRaceState(step.nextState);

      if (step.raceJustStarted) {
        RaceSound.playGo();
        RaceHaptics.startGo();
      }
      if (step.playerBoosted) {
        RaceSound.playBoost();
        RaceHaptics.boostPad();
      }
      if (step.playerKnockedOut) {
        RaceSound.playKnockout();
        RaceHaptics.knockout();
      }

      if (step.playerFinishedRank !== null) {
        const won = step.playerFinishedRank === 1;
        const coinsEarned = won ? 45 + step.nextState.stageNumber * 5 : 12;
        const gemsEarned = won ? 3 : 0;
        setLastRewards({ coins: coinsEarned, gems: gemsEarned });

        const curSave = saveRef.current;
        const nextSt = won
          ? step.nextState.stageNumber + 1
          : step.nextState.stageNumber;
        persistSave({
          ...curSave,
          currentStage: nextSt,
          unlockedStage: Math.max(curSave.unlockedStage, nextSt),
          wins: curSave.wins + (won ? 1 : 0),
          coins: curSave.coins + coinsEarned,
          gems: curSave.gems + gemsEarned,
        });

        if (won) {
          RaceSound.playWin();
          RaceHaptics.winPodium();
        } else {
          RaceHaptics.knockout();
        }
        setHudSnapshot(step.nextState);
        return;
      }

      // Sync progress bar HUD cleanly at 10Hz or during countdown banners
      if (
        ts - hudSyncTsRef.current >= 100 ||
        step.raceJustStarted ||
        step.nextState.bannerText !== hudSnapshot.bannerText
      ) {
        hudSyncTsRef.current = ts;
        setHudSnapshot(step.nextState);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isLoopActive, persistSave, hudSnapshot.bannerText]);

  // Hold-to-Run / Release-to-Stop Handlers
  const handleHoldStart = useCallback(() => {
    stateRef.current = { ...stateRef.current, playerHeld: true };
  }, []);

  const handleHoldEnd = useCallback(() => {
    stateRef.current = { ...stateRef.current, playerHeld: false };
  }, []);

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: CharacterSkinId) => {
      const cur = saveRef.current;
      const spec = CHARACTER_SKINS[skinId];
      if (!spec) return;

      if (cur.unlockedSkins.includes(skinId)) {
        persistSave({ ...cur, selectedSkin: skinId });
        const nextRunners = stateRef.current.runners.map((r) =>
          r.isPlayer
            ? { ...r, skinId, color: spec.headColor, accentColor: spec.bodyColor }
            : r
        );
        stateRef.current = { ...stateRef.current, runners: nextRunners };
        setRaceState(stateRef.current);
        setHudSnapshot(stateRef.current);
        return;
      }

      if (cur.coins >= spec.costCoins) {
        persistSave({
          ...cur,
          coins: cur.coins - spec.costCoins,
          unlockedSkins: [...cur.unlockedSkins, skinId],
          selectedSkin: skinId,
        });
        const nextRunners = stateRef.current.runners.map((r) =>
          r.isPlayer
            ? { ...r, skinId, color: spec.headColor, accentColor: spec.bodyColor }
            : r
        );
        stateRef.current = { ...stateRef.current, runners: nextRunners };
        setRaceState(stateRef.current);
        setHudSnapshot(stateRef.current);
        RaceHaptics.winPodium();
      }
    },
    [persistSave]
  );

  const handleSelectTheme = useCallback(
    (themeChoice: OceanThemeId | 'auto') => {
      const cur = saveRef.current;
      persistSave({ ...cur, pinnedThemeId: themeChoice });
      const resolved = getOceanThemeForStage(stateRef.current.stageNumber, themeChoice);
      stateRef.current = { ...stateRef.current, themeId: resolved };
      setRaceState(stateRef.current);
    },
    [persistSave]
  );

  const handleClaimBonusCoins = useCallback(() => {
    const cur = saveRef.current;
    persistSave({ ...cur, coins: cur.coins + 200 });
    RaceHaptics.boostPad();
  }, [persistSave]);

  const handleExit = useCallback(() => {
    const cur = stateRef.current;
    const rank = getPlayerLivePlacement(cur.runners);
    onFinish?.(cur.stageNumber * 100 + (cur.status === 'won' ? 250 : 0), cur.status === 'won', {
      stageNumber: cur.stageNumber,
      rank,
      wins: saveRef.current.wins,
    });
  }, [onFinish]);

  const handleOpenLevels = useCallback(() => {
    stateRef.current = { ...stateRef.current, playerHeld: false };
    setShowLevels(true);
  }, []);

  const handleOpenShop = useCallback(() => {
    stateRef.current = { ...stateRef.current, playerHeld: false };
    setShowShop(true);
  }, []);

  const handleOpenPause = useCallback(() => {
    stateRef.current = { ...stateRef.current, playerHeld: false };
    setIsLocalPaused(true);
  }, []);

  const markers: RacerProgressMarker[] = useMemo(
    () =>
      hudSnapshot.runners.map((r) => ({
        id: r.id,
        color: r.color,
        isPlayer: r.isPlayer,
        fraction: Math.max(0, Math.min(1, r.s / Math.max(1, hudSnapshot.totalLength))),
      })),
    [hudSnapshot]
  );

  const livePlacement = useMemo(
    () => getPlayerLivePlacement(hudSnapshot.runners),
    [hudSnapshot]
  );

  const showHoldHint =
    hudSnapshot.stageNumber === 1 &&
    hudSnapshot.status === 'racing' &&
    hudSnapshot.elapsedMs < 5500 &&
    hudSnapshot.runners[0]?.s < 90;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* Full-Screen Hold-to-Run / Release-to-Stop + 3D World View */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPressIn={handleHoldStart}
        onPressOut={handleHoldEnd}
        disabled={!isLoopActive}
      >
        <TrackScene3DSvg
          state={raceState}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
        />
      </Pressable>

      {/* Top Bubblehead Progress Bar HUD */}
      <RaceHud
        stageNumber={hudSnapshot.stageNumber}
        placement={livePlacement}
        markers={markers}
        bannerText={hudSnapshot.bannerText}
        totalCoins={saveData.coins}
        showHoldHint={showHoldHint}
        onExit={handleExit}
        onOpenLevels={handleOpenLevels}
        onOpenShop={handleOpenShop}
        onOpenPause={handleOpenPause}
      />

      {/* Level Selector */}
      <RaceLevelsModal
        visible={showLevels}
        currentStage={raceState.stageNumber}
        unlockedStage={saveData.unlockedStage}
        onSelectStage={(st) => loadStage(st)}
        onClose={() => setShowLevels(false)}
      />

      {/* Screenshot 4 — 3D Turquoise Pedestal Character & Sea Shop */}
      <CharacterShopModal
        visible={showShop}
        coins={saveData.coins}
        gems={saveData.gems}
        selectedSkin={saveData.selectedSkin}
        unlockedSkins={saveData.unlockedSkins}
        pinnedThemeId={saveData.pinnedThemeId}
        onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
        onSelectTheme={handleSelectTheme}
        onClaimBonusCoins={handleClaimBonusCoins}
        onClose={() => setShowShop(false)}
      />

      {/* Victory / Podium Finish Result */}
      <RaceResultModal
        visible={
          (raceState.status === 'won' || raceState.status === 'lost') &&
          !showLevels &&
          !showShop
        }
        won={raceState.status === 'won'}
        rank={raceState.runners[0]?.finishRank || livePlacement}
        stageNumber={raceState.stageNumber}
        coinsEarned={lastRewards.coins}
        gemsEarned={lastRewards.gems}
        onNextOrRetry={() =>
          loadStage(
            raceState.status === 'won'
              ? raceState.stageNumber + 1
              : raceState.stageNumber
          )
        }
        onReplay={() => loadStage(raceState.stageNumber)}
        onOpenShop={() => setShowShop(true)}
        onExit={handleExit}
      />

      {/* Pause & Settings */}
      <RacePauseModal
        visible={isLocalPaused}
        stageNumber={raceState.stageNumber}
        soundEnabled={soundEnabled}
        hapticsEnabled={hapticsEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          RaceSound.setEnabled(next);
        }}
        onToggleHaptics={() => {
          const next = !hapticsEnabled;
          setHapticsEnabled(next);
          RaceHaptics.setEnabled(next);
        }}
        onResume={() => setIsLocalPaused(false)}
        onRestart={() => loadStage(raceState.stageNumber)}
        onOpenShop={() => {
          setIsLocalPaused(false);
          setShowShop(true);
        }}
        onExit={handleExit}
      />
    </View>
  );
};

export default DontTapWrongGame;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#06B6D4',
  },
});
