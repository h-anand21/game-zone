// ============================================================
// Tower War - Tactical Conquest — Main Game Orchestrator
// Replaces legacy Stack Master slot (`stack-master`). Features
// 60fps real-time simulation, Swipe-to-Connect & Swipe-to-Cut
// tactical lane controls, Missile Barrage & Shield powers,
// multi-speed X1/X2/X3 playback, and persistent Armory progress.
// ============================================================

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  PanResponder,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  activateShieldDome,
  computeTerritoryShares,
  connectLane,
  createTowerWarState,
  cutLanesAlongSegment,
  findTowerAtPoint,
  isLaneBlockedByObstacle,
  launchMissileStrike,
  stepTowerWar,
} from './logic';
import { getBiomeForStage } from './levels';
import { ARMORY_SKINS } from './themes';
import { TowerHaptics } from './haptics';
import { TowerSound } from './sound';
import { BattlefieldSvg, computeArenaTransform } from './components/BattlefieldSvg';
import { TowerWarHud } from './components/TowerWarHud';
import {
  TowerArmoryModal,
  TowerPauseModal,
  TowerResultModal,
  TowerStageModal,
} from './components/TowerWarModals';
import type {
  ArmorySkinId,
  BiomeId,
  PersistentTowerWarSave,
  TowerWarState,
  UpgradeLevels,
  Vec2,
} from './types';
import type { GameEngine } from '../../engine/GameEngine';

const STORAGE_KEY_SAVE = '@tower_war_conquest_v2';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DEFAULT_SAVE: PersistentTowerWarSave = {
  currentStage: 1,
  unlockedStage: 1,
  coins: 120,
  bestScore: 0,
  selectedSkin: 'classic_steel',
  unlockedSkins: ['classic_steel'],
  pinnedBiome: 'auto',
  upgrades: {
    startTroops: 0,
    spawnRate: 0,
    marchSpeed: 0,
  },
};

interface StackMasterProps {
  engine?: GameEngine;
  onFinish?: (score: number, won: boolean, metadata?: Record<string, unknown>) => void;
  isPaused?: boolean;
}

export const StackMasterGame: React.FC<StackMasterProps> = ({
  onFinish,
  isPaused = false,
}) => {
  const insets = useSafeAreaInsets();
  const transform = useMemo(
    () =>
      computeArenaTransform(
        SCREEN_WIDTH,
        SCREEN_HEIGHT,
        insets.top,
        insets.bottom
      ),
    [insets.top, insets.bottom]
  );

  const [saveData, setSaveData] = useState<PersistentTowerWarSave>(DEFAULT_SAVE);
  const [gameState, setGameState] = useState<TowerWarState>(() =>
    createTowerWarState(1, 'classic_steel', 'auto', DEFAULT_SAVE.upgrades, 1)
  );
  const [hudSnapshot, setHudSnapshot] = useState(() => ({
    stageNumber: gameState.stageNumber,
    stageTitle: gameState.stageTitle,
    shares: computeTerritoryShares(gameState),
    speed: gameState.speed,
    missileCharges: gameState.missileCharges,
    shieldCharges: gameState.shieldCharges,
    targetingMissile: gameState.targetingMissile,
    showTutorialHint: gameState.stageNumber === 1 && gameState.capturesCount === 0,
  }));

  const [showStages, setShowStages] = useState(false);
  const [showArmory, setShowArmory] = useState(false);
  const [isLocalPaused, setIsLocalPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  const stateRef = useRef<TowerWarState>(gameState);
  const saveRef = useRef<PersistentTowerWarSave>(saveData);
  const transformRef = useRef(transform);
  const coinsCommittedRef = useRef(0);
  const lastHudSyncMsRef = useRef(0);
  const rootOriginRef = useRef<Vec2>({ x: 0, y: 0 });
  const rootViewRef = useRef<View | null>(null);

  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);

  useEffect(() => {
    saveRef.current = saveData;
  }, [saveData]);

  useEffect(() => {
    TowerSound.init();
    return () => {
      TowerSound.dispose();
    };
  }, []);

  const syncHud = useCallback((st: TowerWarState, force = false) => {
    const now = Date.now();
    if (!force && now - lastHudSyncMsRef.current < 110) return;
    lastHudSyncMsRef.current = now;

    setHudSnapshot({
      stageNumber: st.stageNumber,
      stageTitle: st.stageTitle,
      shares: computeTerritoryShares(st),
      speed: st.speed,
      missileCharges: st.missileCharges,
      shieldCharges: st.shieldCharges,
      targetingMissile: st.targetingMissile,
      showTutorialHint:
        st.stageNumber === 1 && st.capturesCount === 0 && st.lanes.length < 2,
    });
  }, []);

  const persistSave = useCallback((next: PersistentTowerWarSave) => {
    setSaveData(next);
    saveRef.current = next;
    AsyncStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(next)).catch(() => {});
  }, []);

  // Load Persistent Save & Hydrate Initial Stage
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_SAVE)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistentTowerWarSave>;
        const hydrated: PersistentTowerWarSave = {
          currentStage:
            typeof parsed.currentStage === 'number' && parsed.currentStage >= 1
              ? parsed.currentStage
              : 1,
          unlockedStage:
            typeof parsed.unlockedStage === 'number' && parsed.unlockedStage >= 1
              ? parsed.unlockedStage
              : 1,
          coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_SAVE.coins,
          bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
          selectedSkin: parsed.selectedSkin || 'classic_steel',
          unlockedSkins:
            Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
              ? parsed.unlockedSkins
              : ['classic_steel'],
          pinnedBiome: parsed.pinnedBiome || 'auto',
          upgrades: {
            startTroops: parsed.upgrades?.startTroops ?? 0,
            spawnRate: parsed.upgrades?.spawnRate ?? 0,
            marchSpeed: parsed.upgrades?.marchSpeed ?? 0,
          },
        };
        setSaveData(hydrated);
        saveRef.current = hydrated;

        const initial = createTowerWarState(
          hydrated.currentStage,
          hydrated.selectedSkin,
          hydrated.pinnedBiome,
          hydrated.upgrades,
          1
        );
        stateRef.current = initial;
        coinsCommittedRef.current = 0;
        setGameState(initial);
        syncHud(initial, true);
      })
      .catch(() => {});
  }, [syncHud]);

  const loadStage = useCallback(
    (
      stageNum: number,
      overrideSkin?: ArmorySkinId,
      overrideBiome?: BiomeId | 'auto',
      overrideUpgrades?: UpgradeLevels
    ) => {
      const cur = saveRef.current;
      const fresh = createTowerWarState(
        stageNum,
        overrideSkin || cur.selectedSkin,
        overrideBiome !== undefined ? overrideBiome : cur.pinnedBiome,
        overrideUpgrades || cur.upgrades,
        stateRef.current.speed
      );
      stateRef.current = fresh;
      coinsCommittedRef.current = 0;
      setGameState(fresh);
      syncHud(fresh, true);
      setShowStages(false);
      setIsLocalPaused(false);
    },
    [syncHud]
  );

  // 60fps Fixed-Substep Tactical Simulation Loop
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
      const dtMs = Math.min(48, Math.max(8, ts - lastTs));
      lastTs = ts;

      const { nextState, events } = stepTowerWar(stateRef.current, dtMs);
      stateRef.current = nextState;
      setGameState(nextState);

      const forceHud =
        events.capturedBlue ||
        events.lostBlueTower ||
        events.upgradedBlue ||
        events.outcomeChanged !== null;
      syncHud(nextState, forceHud);

      // Dispatch SFX & Haptics
      if (events.spawnedTank) TowerSound.playTank();
      if (events.turretFired) TowerSound.playTurret();
      if (events.rocketLaunched) TowerSound.playRocket();
      if (events.rocketHit) {
        TowerSound.playBoom();
        TowerHaptics.explosion();
      }
      if (events.clashed) {
        TowerSound.playClash();
        TowerHaptics.clashBump();
      }
      if (events.upgradedBlue || events.goldBroken) {
        TowerSound.playUpgrade();
        TowerHaptics.laneConnect();
      }
      if (events.capturedBlue) {
        TowerSound.playCapture();
        TowerHaptics.towerCapture();
      }
      if (events.lostBlueTower) {
        TowerSound.playLost();
        TowerHaptics.defeat();
      }

      // Sync earned coins & progression
      const curSave = saveRef.current;
      const coinDelta = nextState.coinsEarnedThisStage - coinsCommittedRef.current;
      let nextSave = curSave;

      if (coinDelta > 0) {
        coinsCommittedRef.current = nextState.coinsEarnedThisStage;
        nextSave = { ...nextSave, coins: nextSave.coins + coinDelta };
      }

      if (events.outcomeChanged === 'won') {
        TowerSound.playVictory();
        TowerHaptics.towerCapture();
        const nextStage = nextState.stageNumber + 1;
        nextSave = {
          ...nextSave,
          currentStage: nextStage,
          unlockedStage: Math.max(nextSave.unlockedStage, nextStage),
          bestScore: Math.max(nextSave.bestScore, nextState.score),
        };
      } else if (events.outcomeChanged === 'lost') {
        TowerSound.playDefeat();
        TowerHaptics.defeat();
      }

      if (nextSave !== curSave) {
        persistSave(nextSave);
      }

      if (nextState.status === 'playing') {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isLoopActive, persistSave, syncHud]);

  // Coordinate helper: maps window touch point -> WORLD_W x WORLD_H space
  const toWorldPoint = useCallback((pageX: number, pageY: number): Vec2 => {
    const tr = transformRef.current;
    const orig = rootOriginRef.current;
    return {
      x: (pageX - orig.x - tr.offsetX) / tr.scale,
      y: (pageY - orig.y - tr.offsetY) / tr.scale,
    };
  }, []);

  // Touch Gesture Controller: Drag-Connect, Tap-Tap, Swipe-to-Cut & Missile Target
  const prevWorldRef = useRef<Vec2 | null>(null);
  const startWorldRef = useRef<Vec2 | null>(null);
  const didDragMoveRef = useRef(false);

  const [panHandlers, setPanHandlers] = useState<
    ReturnType<typeof PanResponder.create>['panHandlers']
  >({});

  useEffect(() => {
    const responder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const cur = stateRef.current;
        if (cur.status !== 'playing') return;

        const wpt = toWorldPoint(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
        prevWorldRef.current = wpt;
        startWorldRef.current = wpt;
        didDragMoveRef.current = false;

        // 1. Handle Missile Strike targeting tap
        if (cur.targetingMissile) {
          const strike = launchMissileStrike(cur, wpt.x, wpt.y);
          stateRef.current = strike.nextState;
          if (strike.launched) {
            TowerSound.playRocket();
            TowerHaptics.laneCut();
            syncHud(strike.nextState, true);
          }
          return;
        }

        // 2. Check if tapping a Blue tower to begin Drag or finish Tap-Tap link
        const hitTower = findTowerAtPoint(cur.towers, wpt.x, wpt.y);
        if (hitTower) {
          if (cur.dragFromTowerId && cur.dragFromTowerId !== hitTower.id) {
            // Complete Tap-A -> Tap-B quick connection
            const conn = connectLane(cur, cur.dragFromTowerId, hitTower.id);
            stateRef.current = {
              ...conn.nextState,
              dragFromTowerId: null,
              dragTargetTowerId: null,
              dragCursor: null,
              dragBlocked: false,
            };
            if (conn.connected) {
              TowerSound.playConnect();
              TowerHaptics.laneConnect();
            }
            return;
          }

          if (hitTower.faction === 'blue') {
            stateRef.current = {
              ...cur,
              dragFromTowerId: hitTower.id,
              dragTargetTowerId: null,
              dragCursor: wpt,
              dragBlocked: false,
            };
            return;
          }
        }

        // Clear any leftover tap selection
        if (cur.dragFromTowerId) {
          stateRef.current = {
            ...cur,
            dragFromTowerId: null,
            dragTargetTowerId: null,
            dragCursor: null,
            dragBlocked: false,
          };
        }
      },
      onPanResponderMove: (evt) => {
        const cur = stateRef.current;
        if (cur.status !== 'playing' || cur.targetingMissile) return;

        const wpt = toWorldPoint(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
        const startPt = startWorldRef.current;
        if (
          startPt &&
          Math.hypot(wpt.x - startPt.x, wpt.y - startPt.y) > 10
        ) {
          didDragMoveRef.current = true;
        }

        // Branch A: Dragging outgoing link from selected Blue Tower
        if (cur.dragFromTowerId) {
          const src = cur.towers.find((t) => t.id === cur.dragFromTowerId);
          const hover = findTowerAtPoint(cur.towers, wpt.x, wpt.y, 34);
          const validTarget = hover && hover.id !== cur.dragFromTowerId ? hover : null;
          const blocked =
            src && validTarget
              ? isLaneBlockedByObstacle(src, validTarget, cur.obstacles)
              : false;

          stateRef.current = {
            ...cur,
            dragCursor: wpt,
            dragTargetTowerId: validTarget ? validTarget.id : null,
            dragBlocked: blocked,
          };
          return;
        }

        // Branch B: Freehand Swipe-to-Cut active Blue lanes
        const prev = prevWorldRef.current;
        if (prev) {
          const cutRes = cutLanesAlongSegment(cur, prev, wpt, 'blue');
          if (cutRes.cutCount > 0) {
            stateRef.current = cutRes.nextState;
            TowerSound.playCut();
            TowerHaptics.laneCut();
          }
        }
        prevWorldRef.current = wpt;
      },
      onPanResponderRelease: () => {
        const cur = stateRef.current;
        if (cur.dragFromTowerId && didDragMoveRef.current) {
          if (cur.dragTargetTowerId && !cur.dragBlocked) {
            const conn = connectLane(cur, cur.dragFromTowerId, cur.dragTargetTowerId);
            stateRef.current = {
              ...conn.nextState,
              dragFromTowerId: null,
              dragTargetTowerId: null,
              dragCursor: null,
              dragBlocked: false,
            };
            if (conn.connected) {
              TowerSound.playConnect();
              TowerHaptics.laneConnect();
            }
          } else {
            stateRef.current = {
              ...cur,
              dragFromTowerId: null,
              dragTargetTowerId: null,
              dragCursor: null,
              dragBlocked: false,
            };
          }
        } else if (cur.dragFromTowerId) {
          // Keep dragFromTowerId highlighted for quick Tap-to-Connect
          stateRef.current = { ...cur, dragCursor: null };
        }
        prevWorldRef.current = null;
        startWorldRef.current = null;
      },
      onPanResponderTerminate: () => {
        const cur = stateRef.current;
        if (cur.dragFromTowerId) {
          stateRef.current = {
            ...cur,
            dragFromTowerId: null,
            dragTargetTowerId: null,
            dragCursor: null,
            dragBlocked: false,
          };
        }
        prevWorldRef.current = null;
        startWorldRef.current = null;
      },
    });

    setPanHandlers(responder.panHandlers);
  }, [syncHud, toWorldPoint]);

  const handleToggleSpeed = useCallback(() => {
    const cur = stateRef.current;
    const nextSpeed = cur.speed === 1 ? 2 : cur.speed === 2 ? 3 : 1;
    stateRef.current = { ...cur, speed: nextSpeed };
    setGameState(stateRef.current);
    syncHud(stateRef.current, true);
    TowerHaptics.laneConnect();
  }, [syncHud]);

  const handleToggleMissile = useCallback(() => {
    const cur = stateRef.current;
    if (cur.missileCharges <= 0 || cur.status !== 'playing') return;
    stateRef.current = {
      ...cur,
      targetingMissile: !cur.targetingMissile,
      dragFromTowerId: null,
      dragTargetTowerId: null,
      dragCursor: null,
    };
    setGameState(stateRef.current);
    syncHud(stateRef.current, true);
  }, [syncHud]);

  const handleActivateShield = useCallback(() => {
    const res = activateShieldDome(stateRef.current);
    if (res.activated) {
      stateRef.current = res.nextState;
      setGameState(res.nextState);
      syncHud(res.nextState, true);
      TowerSound.playUpgrade();
      TowerHaptics.towerCapture();
    }
  }, [syncHud]);

  const handleUpgradeStat = useCallback(
    (key: keyof UpgradeLevels) => {
      const cur = saveRef.current;
      const lv = cur.upgrades[key];
      if (lv >= 5) return;
      const cost = 60 + lv * 50;
      if (cur.coins < cost) return;

      const nextUpgrades: UpgradeLevels = { ...cur.upgrades, [key]: lv + 1 };
      const updatedSave: PersistentTowerWarSave = {
        ...cur,
        coins: cur.coins - cost,
        upgrades: nextUpgrades,
      };
      persistSave(updatedSave);
      TowerSound.playUpgrade();
      TowerHaptics.towerCapture();

      // Apply live spawn/march boost immediately in running stage
      stateRef.current = {
        ...stateRef.current,
        spawnRateMult: 1 + nextUpgrades.spawnRate * 0.12,
        marchSpeedMult: 1 + nextUpgrades.marchSpeed * 0.1,
      };
      setGameState(stateRef.current);
    },
    [persistSave]
  );

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: ArmorySkinId) => {
      const cur = saveRef.current;
      if (cur.unlockedSkins.includes(skinId)) {
        persistSave({ ...cur, selectedSkin: skinId });
        stateRef.current = { ...stateRef.current, skinId };
        setGameState(stateRef.current);
        return;
      }
      const price = ARMORY_SKINS[skinId].cost;
      if (cur.coins >= price) {
        persistSave({
          ...cur,
          coins: cur.coins - price,
          unlockedSkins: [...cur.unlockedSkins, skinId],
          selectedSkin: skinId,
        });
        stateRef.current = { ...stateRef.current, skinId };
        setGameState(stateRef.current);
        TowerSound.playUpgrade();
        TowerHaptics.towerCapture();
      }
    },
    [persistSave]
  );

  const handleSelectBiome = useCallback(
    (biomeChoice: BiomeId | 'auto') => {
      const cur = saveRef.current;
      persistSave({ ...cur, pinnedBiome: biomeChoice });
      const resolved = getBiomeForStage(stateRef.current.stageNumber, biomeChoice);
      stateRef.current = { ...stateRef.current, biome: resolved };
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

  const handleRestartStage = useCallback(() => {
    loadStage(stateRef.current.stageNumber);
  }, [loadStage]);

  const handleOpenStages = useCallback(() => setShowStages(true), []);
  const handleCloseStages = useCallback(() => setShowStages(false), []);
  const handleOpenShop = useCallback(() => setShowArmory(true), []);
  const handleCloseShop = useCallback(() => setShowArmory(false), []);
  const handleOpenPause = useCallback(() => setIsLocalPaused(true), []);
  const handleClosePause = useCallback(() => setIsLocalPaused(false), []);
  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      TowerSound.setEnabled(next);
      return next;
    });
  }, []);
  const handleToggleHaptics = useCallback(() => {
    setHapticsEnabled((prev) => {
      const next = !prev;
      TowerHaptics.setEnabled(next);
      return next;
    });
  }, []);
  const handleResultPrimary = useCallback(() => {
    const cur = stateRef.current;
    loadStage(cur.status === 'won' ? cur.stageNumber + 1 : cur.stageNumber);
  }, [loadStage]);
  const handlePauseOpenShop = useCallback(() => {
    setIsLocalPaused(false);
    setShowArmory(true);
  }, []);

  const handleRootLayout = useCallback(() => {
    rootViewRef.current?.measureInWindow((x, y) => {
      rootOriginRef.current = { x, y };
    });
  }, []);

  return (
    <View
      ref={rootViewRef}
      onLayout={handleRootLayout}
      style={styles.root}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* 1. Hardware Diorama Battlefield & Extruded 3D Military Towers */}
      <BattlefieldSvg
        state={gameState}
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
        transform={transform}
      />

      {/* 2. Childless Fullscreen Touch Surface for Drag-Connect / Swipe-Cut / Strike */}
      <View style={styles.gestureLayer} {...panHandlers} />

      {/* 3. Tactical HUD (Territory Progress Bar, Powers & Speed X1/X2/X3) */}
      <TowerWarHud
        stageNumber={hudSnapshot.stageNumber}
        stageTitle={hudSnapshot.stageTitle}
        shares={hudSnapshot.shares}
        totalCoins={saveData.coins}
        speed={hudSnapshot.speed}
        missileCharges={hudSnapshot.missileCharges}
        shieldCharges={hudSnapshot.shieldCharges}
        targetingMissile={hudSnapshot.targetingMissile}
        showTutorialHint={hudSnapshot.showTutorialHint}
        onExit={handleExit}
        onRestart={handleRestartStage}
        onOpenStages={handleOpenStages}
        onOpenShop={handleOpenShop}
        onOpenPause={handleOpenPause}
        onToggleSpeed={handleToggleSpeed}
        onToggleMissile={handleToggleMissile}
        onActivateShield={handleActivateShield}
      />

      {/* Conditional Modals */}
      {showStages && (
        <TowerStageModal
          visible
          currentStage={gameState.stageNumber}
          unlockedStage={saveData.unlockedStage}
          onSelectStage={loadStage}
          onClose={handleCloseStages}
        />
      )}

      {showArmory && (
        <TowerArmoryModal
          visible
          coins={saveData.coins}
          selectedSkin={saveData.selectedSkin}
          unlockedSkins={saveData.unlockedSkins}
          pinnedBiome={saveData.pinnedBiome}
          upgrades={saveData.upgrades}
          onUpgradeStat={handleUpgradeStat}
          onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
          onSelectBiome={handleSelectBiome}
          onClose={handleCloseShop}
        />
      )}

      {gameState.status !== 'playing' && !showStages && !showArmory && (
        <TowerResultModal
          visible
          won={gameState.status === 'won'}
          stageNumber={gameState.stageNumber}
          score={gameState.score}
          bestScore={saveData.bestScore}
          capturesCount={gameState.capturesCount}
          unitsEliminated={gameState.unitsEliminated}
          coinsEarned={gameState.coinsEarnedThisStage}
          onPrimaryAction={handleResultPrimary}
          onReplay={handleRestartStage}
          onOpenShop={handleOpenShop}
          onExit={handleExit}
        />
      )}

      {isLocalPaused && (
        <TowerPauseModal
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

export default StackMasterGame;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1E293B',
  },
  gestureLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
