// ============================================================
// Bottle Shoot Blitz — Jest Unit Tests
// ============================================================

import {
  createBlitzGameState,
  applyAimPan,
  fireSniperShot,
  stepBlitzPhysics,
} from '../logic';
import { createStageBlueprint, getThemeForStage } from '../levels';

describe('Bottle Shoot Blitz — Stage Generator & Physics', () => {
  test('Stage 1 starts with 5 crimson bottles on desert canyon table', () => {
    const bp = createStageBlueprint(1, 'auto');
    expect(bp.stageNumber).toBe(1);
    expect(bp.themeId).toBe('canyon');
    expect(bp.requiredHits).toBe(5);
    expect(bp.bottles).toHaveLength(5);
    expect(bp.bottles.every((b) => b.kind === 'crimson')).toBe(true);
    expect(bp.timeLimitMs).toBe(15000);
  });

  test('Higher stages unlock upper shelves, moving targets, armor, nitro & decoys', () => {
    const st6 = createStageBlueprint(6, 'auto');
    expect(st6.shelves.length).toBeGreaterThanOrEqual(2);
    expect(st6.bottles.some((b) => b.moveAmpX > 0)).toBe(true);

    const st15 = createStageBlueprint(15, 'auto');
    expect(st15.bottles.some((b) => b.kind === 'decoy')).toBe(true);
    expect(st15.requiredHits).toBe(
      st15.bottles.filter((b) => b.kind !== 'decoy').length
    );
  });

  test('Auto theme progression rotates across biomes cleanly', () => {
    expect(getThemeForStage(1, 'auto')).toBe('canyon');
    expect(getThemeForStage(5, 'auto')).toBe('sunset_mesa');
    expect(getThemeForStage(9, 'auto')).toBe('pine_timber');
    expect(getThemeForStage(13, 'auto')).toBe('midnight_yard');
    expect(getThemeForStage(1, 'midnight_yard')).toBe('midnight_yard');
  });

  test('applyAimPan clamps crosshair within range bounds', () => {
    const state = createBlitzGameState(1);
    const pannedRight = applyAimPan(state, 9999, -9999, true);
    expect(pannedRight.aimX).toBe(state.panBoundsX);
    expect(pannedRight.aimY).toBe(-state.panBoundsY);

    const pannedLeft = applyAimPan(state, -9999, 9999, false);
    expect(pannedLeft.aimX).toBe(-state.panBoundsX);
    expect(pannedLeft.aimY).toBe(state.panBoundsY);
  });

  test('Hitting bottle dead-center awards bullseye and shatters bottle into shards', () => {
    let state = createBlitzGameState(1);
    const target = state.bottles[2]; // center bottle at x = 0, yBase = 36
    state = {
      ...state,
      aimX: target.x,
      aimY: target.yBase - target.height * 0.52,
      swayX: 0,
      swayY: 0,
    };

    const outcome = fireSniperShot(state);
    expect(outcome.hitBottle).toBe(true);
    expect(outcome.shattered).toBe(true);
    expect(outcome.bullseye).toBe(true);
    expect(outcome.nextState.hitsScored).toBe(1);
    expect(outcome.nextState.streak).toBe(1);
    expect(outcome.nextState.score).toBeGreaterThanOrEqual(150);
    expect(outcome.nextState.shards.length).toBeGreaterThan(0);
    expect(outcome.nextState.recoil).toBe(1);
  });

  test('Clearing all 5 bottles on Stage 1 transitions status to won with time bonus', () => {
    let state = createBlitzGameState(1);
    for (const b of state.bottles) {
      state = {
        ...state,
        aimX: b.x,
        aimY: b.yBase - 30,
        swayX: 0,
        swayY: 0,
      };
      const shot = fireSniperShot(state);
      state = shot.nextState;
    }
    expect(state.hitsScored).toBe(5);
    expect(state.status).toBe('won');
    expect(state.coinsEarnedThisStage).toBeGreaterThanOrEqual(15);
  });

  test('Emerald armored bottle requires 2 hits cleanly', () => {
    let state = createBlitzGameState(6);
    const b0 = state.bottles[0];
    state = {
      ...state,
      bottles: [
        {
          ...b0,
          id: 'test-emerald',
          kind: 'emerald',
          hp: 2,
          maxHp: 2,
          cracked: false,
          alive: true,
        },
      ],
      requiredHits: 1,
      aimX: b0.x,
      aimY: b0.yBase - 30,
      swayX: 0,
      swayY: 0,
    };

    const firstShot = fireSniperShot(state);
    expect(firstShot.crackedArmor).toBe(true);
    expect(firstShot.shattered).toBe(false);
    expect(firstShot.nextState.bottles[0].hp).toBe(1);
    expect(firstShot.nextState.bottles[0].cracked).toBe(true);

    const secondShot = fireSniperShot(firstShot.nextState);
    expect(secondShot.shattered).toBe(true);
    expect(secondShot.wonStage).toBe(true);
  });

  test('Nitro canister triggers chain shatter on nearby bottles while ignoring decoys', () => {
    let state = createBlitzGameState(9);
    state = {
      ...state,
      bottles: [
        {
          id: 'n1',
          kind: 'nitro',
          x: 0,
          baseX: 0,
          yBase: 36,
          anchorY: 36,
          height: 68,
          hitHalfWidth: 20,
          hp: 1,
          maxHp: 1,
          moveAmpX: 0,
          moveSpeed: 0,
          movePhase: 0,
          bobAmpY: 0,
          alive: true,
          cracked: false,
          scale: 1,
        },
        {
          id: 'c1',
          kind: 'crimson',
          x: 75,
          baseX: 75,
          yBase: 36,
          anchorY: 36,
          height: 68,
          hitHalfWidth: 20,
          hp: 1,
          maxHp: 1,
          moveAmpX: 0,
          moveSpeed: 0,
          movePhase: 0,
          bobAmpY: 0,
          alive: true,
          cracked: false,
          scale: 1,
        },
        {
          id: 'd1',
          kind: 'decoy',
          x: -75,
          baseX: -75,
          yBase: 36,
          anchorY: 36,
          height: 68,
          hitHalfWidth: 20,
          hp: 1,
          maxHp: 1,
          moveAmpX: 0,
          moveSpeed: 0,
          movePhase: 0,
          bobAmpY: 0,
          alive: true,
          cracked: false,
          scale: 1,
        },
      ],
      requiredHits: 2,
      aimX: 0,
      aimY: 0,
      swayX: 0,
      swayY: 0,
    };

    const res = fireSniperShot(state);
    expect(res.nitroTriggered).toBe(true);
    expect(res.nextState.hitsScored).toBe(2);
    expect(res.nextState.bottles.find((b) => b.id === 'c1')?.alive).toBe(false);
    expect(res.nextState.bottles.find((b) => b.id === 'd1')?.alive).toBe(true);
    expect(res.wonStage).toBe(true);
  });

  test('Hitting decoy deducts 3 seconds and resets streak', () => {
    let state = createBlitzGameState(13);
    const decoy = state.bottles.find((b) => b.kind === 'decoy')!;
    expect(decoy).toBeDefined();

    state = {
      ...state,
      streak: 4,
      aimX: decoy.x,
      aimY: decoy.yBase - 30,
      swayX: 0,
      swayY: 0,
    };

    const startTime = state.timeRemainingMs;
    const res = fireSniperShot(state);
    expect(res.hitDecoy).toBe(true);
    expect(res.nextState.streak).toBe(0);
    expect(res.nextState.timeRemainingMs).toBe(startTime - 3000);
  });

  test('stepBlitzPhysics counts down timer and triggers loss on timeout', () => {
    let state = createBlitzGameState(1);
    for (let i = 0; i < 400; i++) {
      const step = stepBlitzPhysics(state, 45);
      state = step.nextState;
      if (step.timedOut) break;
    }
    expect(state.status).toBe('lost');
    expect(state.timeRemainingMs).toBe(0);
  });
});
