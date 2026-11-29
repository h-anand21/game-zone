// ============================================================
// Rope Bottle Shot — Jest Unit Tests (One Tap Slot)
// ============================================================

import {
  createRopeBlitzState,
  firePistolShot,
  stepRopePhysics,
  isReticleHittingBottle,
} from '../logic';
import { createPendulumStage, getGalleryThemeForStage } from '../levels';

describe('Rope Bottle Shot — Pendulum Physics & One-Tap Logic', () => {
  test('Stage 1 starts with 8 crimson hanging bottles and 9 bullets (0/8, x9)', () => {
    const bp = createPendulumStage(1, 'auto');
    expect(bp.stageNumber).toBe(1);
    expect(bp.themeId).toBe('void_black');
    expect(bp.bottles).toHaveLength(8);
    expect(bp.requiredHits).toBe(8);
    expect(bp.ammo).toBe(9);
    expect(bp.bottles.every((b) => b.kind === 'crimson')).toBe(true);
  });

  test('Higher stages introduce counter-swinging phases, gold ammo & decoy traps', () => {
    const st4 = createPendulumStage(4, 'auto');
    expect(st4.bottles.some((b) => b.phaseOffset > 0)).toBe(true);

    const st12 = createPendulumStage(12, 'auto');
    expect(st12.bottles.some((b) => b.kind === 'decoy')).toBe(true);
    expect(st12.requiredHits).toBe(
      st12.bottles.filter((b) => b.kind !== 'decoy').length
    );
  });

  test('Theme progression defaults to spotlight void then rotates cleanly', () => {
    expect(getGalleryThemeForStage(1, 'auto')).toBe('void_black');
    expect(getGalleryThemeForStage(4, 'auto')).toBe('warehouse_beam');
    expect(getGalleryThemeForStage(7, 'auto')).toBe('crimson_alley');
    expect(getGalleryThemeForStage(10, 'auto')).toBe('cyan_underground');
    expect(getGalleryThemeForStage(1, 'cyan_underground')).toBe('cyan_underground');
  });

  test('Bottle positioned at crosshair center registers deadshot shatter and drops rope', () => {
    let state = createRopeBlitzState(1);
    state = {
      ...state,
      bottles: state.bottles.map((b, i) =>
        i === 0 ? { ...b, angle: 0, x: 0, y: 0 } : { ...b, x: 180, y: -40 }
      ),
    };

    expect(isReticleHittingBottle(state.bottles[0]).bullseye).toBe(true);
    const res = firePistolShot(state);
    expect(res.hitAny).toBe(true);
    expect(res.shatteredCount).toBe(1);
    expect(res.nextState.ammoRemaining).toBe(8);
    expect(res.nextState.hitsScored).toBe(1);
    expect(res.nextState.bottles[0].alive).toBe(false);
    expect(res.nextState.casings).toHaveLength(1);
    expect(res.nextState.shards.length).toBeGreaterThan(0);
  });

  test('Two overlapping bottles shatter simultaneously as a collateral multi-hit', () => {
    let state = createRopeBlitzState(4);
    state = {
      ...state,
      bottles: state.bottles.slice(0, 2).map((b) => ({
        ...b,
        kind: 'crimson',
        hp: 1,
        maxHp: 1,
        angle: 0,
        x: 2,
        y: 3,
      })),
      requiredHits: 2,
      ammoRemaining: 3,
    };

    const res = firePistolShot(state);
    expect(res.shatteredCount).toBe(2);
    expect(res.wonStage).toBe(true);
    expect(res.nextState.status).toBe('won');
    expect(res.nextState.ammoRemaining).toBe(2);
  });

  test('Gold bottle hit refunds +1 extra bullet cleanly', () => {
    let state = createRopeBlitzState(4);
    const first = state.bottles[0];
    state = {
      ...state,
      bottles: [
        { ...first, kind: 'gold', hp: 1, maxHp: 1, angle: 0, x: 0, y: 0 },
        { ...state.bottles[1], x: 180, y: 0 },
      ],
      requiredHits: 2,
      ammoRemaining: 4,
    };

    const res = firePistolShot(state);
    expect(res.shatteredCount).toBe(1);
    // Fired 1 bullet (-1) + gold bonus (+1) = net unchanged 4
    expect(res.nextState.ammoRemaining).toBe(4);
  });

  test('Armored emerald bottle takes 2 shots and running out of ammo triggers loss', () => {
    let state = createRopeBlitzState(8);
    const arm = state.bottles[0];
    state = {
      ...state,
      bottles: [
        { ...arm, kind: 'emerald', hp: 2, maxHp: 2, angle: 0, x: 0, y: 0 },
      ],
      requiredHits: 1,
      ammoRemaining: 1,
    };

    const res = firePistolShot(state);
    expect(res.crackedArmor).toBe(true);
    expect(res.outOfAmmo).toBe(true);
    expect(res.nextState.status).toBe('lost');
  });

  test('Black decoy hit costs extra 2 bullets penalty', () => {
    let state = createRopeBlitzState(12);
    const dec = state.bottles.find((b) => b.kind === 'decoy')!;
    state = {
      ...state,
      bottles: [
        { ...dec, angle: 0, x: 0, y: 0 },
        { ...state.bottles[0], kind: 'crimson', x: 200, y: 0 },
      ],
      requiredHits: 1,
      ammoRemaining: 5,
    };

    const res = firePistolShot(state);
    expect(res.hitDecoy).toBe(true);
    // Fired 1 (-1) + decoy trap (-2) = 2 remaining
    expect(res.nextState.ammoRemaining).toBe(2);
  });

  test('stepRopePhysics swings bottle x/y cleanly across pendulum period', () => {
    let cur = createRopeBlitzState(1);
    const initialX = cur.bottles[3].x;
    for (let i = 0; i < 10; i++) {
      cur = stepRopePhysics(cur, 45);
    }
    expect(cur.elapsedMs).toBe(450);
    expect(cur.bottles[3].x).not.toBe(initialX);
  });
});
