// ============================================================
// Fun Race 3D — Jest Unit Tests (Don't Tap Wrong Slot)
// ============================================================

import {
  createFunRaceState,
  stepFunRaceTick,
  evaluateObstacleDanger,
  getPlayerLivePlacement,
} from '../logic';
import { createParkourCourse, sampleCourseAt } from '../levels';

describe('Fun Race 3D — Parkour Course & Physics', () => {
  test('Stage 1 builds valid curved spline course with 4 racers & obstacles', () => {
    const course = createParkourCourse(1, 'auto');
    expect(course.stageNumber).toBe(1);
    expect(course.totalLength).toBeGreaterThan(600);
    expect(course.obstacles.some((o) => o.kind === 'skull_spinner')).toBe(true);

    const state = createFunRaceState(1);
    expect(state.runners).toHaveLength(4);
    expect(state.runners[0].isPlayer).toBe(true);
    expect(state.status).toBe('countdown');
  });

  test('Higher stages unlock climbing towers, cannons, pink sweepers & turntables', () => {
    const allObstacles = new Set<string>();
    for (let st = 1; st <= 10; st++) {
      const bp = createParkourCourse(st, 'auto');
      bp.obstacles.forEach((o) => allObstacles.add(o.kind));
    }
    expect(allObstacles.has('skull_spinner')).toBe(true);
    expect(allObstacles.has('climb_crusher')).toBe(true);
    expect(allObstacles.has('trapeze_cannon')).toBe(true);
    expect(allObstacles.has('pink_sweeper')).toBe(true);
    expect(allObstacles.has('bumper_turntable')).toBe(true);
    expect(allObstacles.has('lifebuoy_ring')).toBe(true);
    expect(allObstacles.has('boost_pad')).toBe(true);
  });

  test('Hold-to-Run sprints forward and Release stops runner smoothly', () => {
    let state = createFunRaceState(1);
    // Advance past countdown (1.6s)
    for (let i = 0; i < 45; i++) {
      state = stepFunRaceTick(state, 40).nextState;
    }
    expect(state.status).toBe('racing');

    const startS = state.runners[0].s;
    state = { ...state, playerHeld: true };
    for (let i = 0; i < 15; i++) {
      state = stepFunRaceTick(state, 32).nextState;
    }
    const movedS = state.runners[0].s;
    expect(movedS).toBeGreaterThan(startS + 30);

    // Release stops player velocity back down cleanly
    state = { ...state, playerHeld: false };
    for (let i = 0; i < 12; i++) {
      state = stepFunRaceTick(state, 32).nextState;
    }
    expect(state.runners[0].speed).toBeLessThan(15);
  });

  test('Speed boost pad increases runner velocity and grants boostTimerMs', () => {
    let state = createFunRaceState(1);
    const boostObs = state.obstacles.find((o) => o.kind === 'boost_pad')!;
    expect(boostObs).toBeDefined();

    state = {
      ...state,
      status: 'racing',
      countdownMs: 0,
      playerHeld: true,
      runners: state.runners.map((r, i) =>
        i === 0 ? { ...r, s: boostObs.sCenter - 2, speed: r.baseSpeed } : r
      ),
    };

    const tick = stepFunRaceTick(state, 32);
    expect(tick.playerBoosted).toBe(true);
    expect(tick.nextState.runners[0].boostTimerMs).toBeGreaterThan(800);
  });

  test('Obstacle collision triggers water splash knockout & checkpoint respawn', () => {
    let state = createFunRaceState(1);
    const pinkObs = state.obstacles.find((o) => o.kind === 'pink_sweeper')!;
    expect(pinkObs).toBeDefined();

    // Find a time tSec when pink_sweeper is actively across deck
    let hitTimeMs = -1;
    for (let ms = 0; ms < 4000; ms += 50) {
      if (evaluateObstacleDanger(pinkObs, pinkObs.sCenter, 0, ms / 1000)) {
        hitTimeMs = ms;
        break;
      }
    }
    expect(hitTimeMs).toBeGreaterThanOrEqual(0);

    const cpSample = sampleCourseAt(state.samples, pinkObs.sCenter);
    state = {
      ...state,
      status: 'racing',
      countdownMs: 0,
      elapsedMs: hitTimeMs,
      playerHeld: true,
      runners: state.runners.map((r, i) =>
        i === 0
          ? {
              ...r,
              s: pinkObs.sCenter - 1,
              checkpointS: cpSample.checkpointS,
            }
          : r
      ),
    };

    const koRes = stepFunRaceTick(state, 20);
    expect(koRes.playerKnockedOut).toBe(true);
    expect(koRes.nextState.runners[0].knockedOutTimerMs).toBeGreaterThan(500);
    expect(koRes.nextState.particles.length).toBeGreaterThan(0);

    // Step past respawn recovery (760ms) with button released -> stands cleanly on checkpoint
    let cur = { ...koRes.nextState, playerHeld: false };
    for (let i = 0; i < 25; i++) {
      cur = stepFunRaceTick(cur, 35).nextState;
    }
    expect(cur.runners[0].knockedOutTimerMs).toBe(0);
    expect(cur.runners[0].s).toBeCloseTo(cpSample.checkpointS, 0);
  });

  test('Player crossing finish line 1st triggers won status and rank 1', () => {
    let state = createFunRaceState(1);
    state = {
      ...state,
      status: 'racing',
      countdownMs: 0,
      playerHeld: true,
      runners: state.runners.map((r, i) =>
        i === 0 ? { ...r, s: state.totalLength - 22, speed: 150 } : r
      ),
    };

    const res = stepFunRaceTick(state, 32);
    expect(res.playerFinishedRank).toBe(1);
    expect(res.nextState.status).toBe('won');
    expect(getPlayerLivePlacement(res.nextState.runners)).toBe(1);
  });
});
