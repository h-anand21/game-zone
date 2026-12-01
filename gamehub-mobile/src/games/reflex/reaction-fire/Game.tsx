// ============================================================
// Hunter Assassin — Main 60fps Stealth Orchestrator (Reaction Fire Slot)
// Handles screen-to-world Tap-to-Kill A* input, chase camera loop,
// AsyncStorage progression, Armory skin upgrades & GameHub callbacks.
// ============================================================

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  type GestureResponderEvent,
  Pressable,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createHunterGameState,
  issueTapCommand,
  stepHunterTick,
} from './logic';
import { ASSASSIN_SKINS } from './themes';
import { HunterHaptics } from './haptics';
import { HunterSound } from './sound';
import { WarehouseSceneSvg } from './components/WarehouseSceneSvg';
import { AssassinHud } from './components/AssassinHud';
import {
  AssassinLevelsModal,
  AssassinPauseModal,
  AssassinResultModal,
  HunterShopModal,
} from './components/AssassinModals';
import type {
  AssassinSkinId,
  CompoundThemeId,
  HunterGameState,
  PersistentHunterSave,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@hunter_assassin_save_v1';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentHunterSave = {
  currentStage: 1,
  unlockedStage: 1,
  totalKills: 0,
  gems: 40,
  selectedSkin: 'viper_ranger',
  unlockedSkins: ['viper_ranger'],
  pinnedThemeId: 'auto',
};

interface ReactionFireProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const ReactionFireGame: React.FC<ReactionFireProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const [saveData, setSaveData] = useState<PersistentHunterSave>(DEFAULT_SAVE);
  const [gameState, setGameState] = useState<HunterGameState>(() =>
    createHunterGameState(1, 'viper_ranger', 'auto')
  );
  const [hudState, setHudState] = useState<HunterGameState>(gameState);

  const [showLevels, setShowLevels] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  const stateRef = useRef<HunterGameState>(gameState);
  const saveRef = useRef<PersistentHunterSave>(saveData);
  const resolvedOutcomeRef = useRef(false);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  const persistSave = useCallback((next: PersistentHunterSave) => {
    saveRef.current = next;
    setSaveData(next);
    void AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next));
  }, []);

  const loadStage = useCallback(
    (
      stageNum: number,
      skinId: AssassinSkinId = saveRef.current.selectedSkin,
      pinnedTheme: CompoundThemeId | 'auto' = saveRef.current.pinnedThemeId
    ) => {
      const next = createHunterGameState(stageNum, skinId, pinnedTheme);
      stateRef.current = next;
      resolvedOutcomeRef.current = false;
      setGameState(next);
      setHudState(next);
      setIsLocalPaused(false);
    },
    []
  );

  // Hydrate persistent hunter progress on mount
  useEffect(() => {
    HunterSound.preload();
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentHunterSave>;
        const merged: PersistentHunterSave = {
          ...DEFAULT_SAVE,
          ...parsed,
          unlockedSkins: Array.isArray(parsed.unlockedSkins)
            ? parsed.unlockedSkins
            : DEFAULT_SAVE.unlockedSkins,
        };
        saveRef.current = merged;
        setSaveData(merged);
        const startState = createHunterGameState(
          merged.currentStage,
          merged.selectedSkin,
          merged.pinnedThemeId
        );
        stateRef.current = startState;
        setGameState(startState);
        setHudState(startState);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      void HunterSound.dispose();
    };
  }, []);

  const isLoopActive =
    !isPaused &&
    !isLocalPaused &&
    !showLevels &&
    !showShop &&
    gameState.status === 'playing';

  // 60fps Stealth & Vision Raycast Simulation Loop
  useEffect(() => {
    if (!isLoopActive) return;

    let rafId = 0;
    let lastTs = 0;
    let hudTimer = 0;

    const frame = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const { state: next, events } = stepHunterTick(
        stateRef.current,
        dt,
        SCREEN_WIDTH,
        SCREEN_HEIGHT
      );
      stateRef.current = next;
      setGameState(next);

      // Dispatch feedback SFX & haptics cleanly from pure engine events
      for (const ev of events) {
        if (ev === 'kill') {
          void HunterSound.play('slash');
          void HunterSound.play('gem');
          HunterHaptics.assassinate();
        } else if (ev === 'gemVault') {
          void HunterSound.play('gem');
          HunterHaptics.gemVault();
        } else if (ev === 'shieldBlock') {
          void HunterSound.play('shield');
          HunterHaptics.shieldClang();
        } else if (ev === 'alert') {
          void HunterSound.play('alert');
        } else if (ev === 'shot') {
          void HunterSound.play('shot');
        } else if (ev === 'laserHit') {
          void HunterSound.play('laser');
          HunterHaptics.damageTaken();
        } else if (ev === 'playerHit') {
          HunterHaptics.damageTaken();
        }
      }

      // Resolve stage win / loss rewards once
      if (next.status !== 'playing' && !resolvedOutcomeRef.current) {
        resolvedOutcomeRef.current = true;
        const curSave = saveRef.current;
        if (next.status === 'won') {
          void HunterSound.play('win');
          HunterHaptics.missionWin();
          const nextStageUnlocked = Math.max(
            curSave.unlockedStage,
            next.stageNumber + 1
          );
          persistSave({
            ...curSave,
            currentStage: next.stageNumber + 1,
            unlockedStage: nextStageUnlocked,
            totalKills: curSave.totalKills + next.eliminatedCount,
            gems: curSave.gems + next.gemsCollectedThisRun,
          });
        } else {
          // Even caught players keep 50% of diamond gems looted mid-run!
          const keptGems = Math.floor(next.gemsCollectedThisRun * 0.5);
          persistSave({
            ...curSave,
            totalKills: curSave.totalKills + next.eliminatedCount,
            gems: curSave.gems + keptGems,
          });
        }
        setHudState(next);
      } else {
        hudTimer += dt;
        if (hudTimer >= 0.085 || events.length > 0) {
          hudTimer = 0;
          setHudState(next);
        }
      }

      if (next.status === 'playing') {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isLoopActive, persistSave]);

  const handleWorldTap = useCallback((evt: GestureResponderEvent) => {
    const cur = stateRef.current;
    if (cur.status !== 'playing') return;
    const { locationX, locationY } = evt.nativeEvent;
    const worldX = locationX + cur.cameraX;
    const worldY = locationY + cur.cameraY;

    const updated = issueTapCommand(cur, worldX, worldY);
    if (updated !== cur) {
      stateRef.current = updated;
      setGameState(updated);
      HunterHaptics.tapCommand();
    }
  }, []);

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: AssassinSkinId) => {
      const skin = ASSASSIN_SKINS.find((s) => s.id === skinId);
      if (!skin) return;
      const cur = saveRef.current;
      const owned = cur.unlockedSkins.includes(skinId);

      if (owned) {
        persistSave({ ...cur, selectedSkin: skinId });
        loadStage(stateRef.current.stageNumber, skinId, cur.pinnedThemeId);
        HunterHaptics.tapCommand();
        return;
      }

      if (cur.gems >= skin.costGems) {
        persistSave({
          ...cur,
          gems: cur.gems - skin.costGems,
          selectedSkin: skinId,
          unlockedSkins: [...cur.unlockedSkins, skinId],
        });
        loadStage(stateRef.current.stageNumber, skinId, cur.pinnedThemeId);
        void HunterSound.play('win');
        HunterHaptics.gemVault();
      } else {
        HunterHaptics.shieldClang();
      }
    },
    [loadStage, persistSave]
  );

  const handleSelectTheme = useCallback(
    (themeId: CompoundThemeId | 'auto') => {
      const cur = saveRef.current;
      persistSave({ ...cur, pinnedThemeId: themeId });
      loadStage(stateRef.current.stageNumber, cur.selectedSkin, themeId);
    },
    [loadStage, persistSave]
  );

  const handleClaimBonusGems = useCallback(() => {
    const cur = saveRef.current;
    persistSave({ ...cur, gems: cur.gems + 80 });
    void HunterSound.play('gem');
    HunterHaptics.gemVault();
  }, [persistSave]);

  const handleExit = useCallback(() => {
    const s = stateRef.current;
    onFinish?.(
      saveRef.current.totalKills * 100 + s.gemsCollectedThisRun,
      s.status === 'won',
      {
        stage: s.stageNumber,
        kills: s.eliminatedCount,
        gems: saveRef.current.gems,
      }
    );
  }, [onFinish]);

  const remainingTargets = Math.max(
    0,
    hudState.totalTargets - hudState.eliminatedCount
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      {/* Fullscreen Tap-to-Move / Tap-to-Kill Warehouse Canvas */}
      <Pressable
        style={styles.canvasTapZone}
        onPressIn={handleWorldTap}
        disabled={!isLoopActive}
      >
        <WarehouseSceneSvg
          state={gameState}
          width={SCREEN_WIDTH}
          height={SCREEN_HEIGHT}
        />
      </Pressable>

      {/* Top Tactical HUD */}
      <AssassinHud
        stageNumber={hudState.stageNumber}
        remainingTargets={remainingTargets}
        totalTargets={hudState.totalTargets}
        hp={hudState.player.hp}
        maxHp={hudState.player.maxHp}
        totalGems={saveData.gems + (hudState.status === 'playing' ? hudState.gemsCollectedThisRun : 0)}
        comboCount={hudState.comboCount}
        alertBanner={hudState.alertBanner}
        showTapTutorial={hudState.stageNumber === 1 && hudState.eliminatedCount === 0}
        onExit={handleExit}
        onOpenLevels={() => setShowLevels(true)}
        onOpenShop={() => setShowShop(true)}
        onOpenPause={() => setIsLocalPaused(true)}
      />

      {/* Mission Cleared / Caught Modal */}
      <AssassinResultModal
        visible={
          (gameState.status === 'won' || gameState.status === 'lost') &&
          !showLevels &&
          !showShop
        }
        won={gameState.status === 'won'}
        stageNumber={gameState.stageNumber}
        eliminated={gameState.eliminatedCount}
        totalTargets={gameState.totalTargets}
        gemsEarned={
          gameState.status === 'won'
            ? gameState.gemsCollectedThisRun
            : Math.floor(gameState.gemsCollectedThisRun * 0.5)
        }
        onNextOrRetry={() =>
          loadStage(
            gameState.status === 'won'
              ? gameState.stageNumber + 1
              : gameState.stageNumber
          )
        }
        onReplay={() => loadStage(gameState.stageNumber)}
        onOpenShop={() => setShowShop(true)}
        onExit={handleExit}
      />

      {/* Hunter Armory Skin & Biome Shop */}
      <HunterShopModal
        visible={showShop}
        gems={saveData.gems}
        selectedSkin={saveData.selectedSkin}
        unlockedSkins={saveData.unlockedSkins}
        pinnedThemeId={saveData.pinnedThemeId}
        onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
        onSelectTheme={handleSelectTheme}
        onClaimBonusGems={handleClaimBonusGems}
        onClose={() => setShowShop(false)}
      />

      {/* Stage / Contract Selector */}
      <AssassinLevelsModal
        visible={showLevels}
        currentStage={gameState.stageNumber}
        unlockedStage={saveData.unlockedStage}
        onSelectStage={(st) => {
          persistSave({ ...saveRef.current, currentStage: st });
          loadStage(st);
        }}
        onClose={() => setShowLevels(false)}
      />

      {/* Tactical Pause Modal */}
      <AssassinPauseModal
        visible={isLocalPaused}
        stageNumber={gameState.stageNumber}
        soundEnabled={soundEnabled}
        hapticsEnabled={hapticsEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          HunterSound.setEnabled(next);
        }}
        onToggleHaptics={() => {
          const next = !hapticsEnabled;
          setHapticsEnabled(next);
          HunterHaptics.setEnabled(next);
        }}
        onResume={() => setIsLocalPaused(false)}
        onRestart={() => loadStage(gameState.stageNumber)}
        onOpenShop={() => {
          setIsLocalPaused(false);
          setShowShop(true);
        }}
        onExit={handleExit}
      />
    </View>
  );
};

export default ReactionFireGame;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  canvasTapZone: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
