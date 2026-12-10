// ============================================================
// Tower War - Tactical Conquest — Engine & Simulation Unit Tests
// ============================================================

import {
  activateShieldDome,
  computeTerritoryShares,
  connectLane,
  createTowerWarState,
  cutLanesAlongSegment,
  isLaneBlockedByObstacle,
  launchMissileStrike,
  segmentsIntersect,
  stepTowerWar,
} from '../logic';

describe('Tower War - Tactical Conquest Engine', () => {
  test('generates all 4 biome stages plus procedural sectors 17+', () => {
    const s1 = createTowerWarState(1);
    const s4 = createTowerWarState(4);
    const s7 = createTowerWarState(7);
    const s10 = createTowerWarState(10);
    const s18 = createTowerWarState(18);

    expect(s1.biome).toBe('forest');
    expect(s4.biome).toBe('desert');
    expect(s7.biome).toBe('snow');
    expect(s10.biome).toBe('cavern');
    expect(s18.towers.some((t) => t.faction === 'blue')).toBe(true);
    expect(s18.towers.some((t) => t.faction !== 'blue' && t.faction !== 'neutral')).toBe(true);
  });

  test('connects valid player lane and rejects neutral or blocked paths', () => {
    // Stage 1: t1 (blue @ 180,432) -> t2 (neutral @ 76,312) is unblocked
    const st = createTowerWarState(1);
    const c1 = connectLane(st, 't1', 't2');
    expect(c1.connected).toBe(true);
    expect(c1.nextState.lanes).toHaveLength(1);

    // Reject neutral source tower
    const cNeutral = connectLane(st, 't2', 't3');
    expect(cNeutral.connected).toBe(false);

    // Stage 4 has central Y-crates divider blocking left green (t4 @ 58,218) <-> right red (t5 @ 302,218)
    const st4 = createTowerWarState(4);
    const t2 = st4.towers.find((t) => t.id === 't2')!; // left blue (96,304)
    const t3 = st4.towers.find((t) => t.id === 't3')!; // right red (264,304)
    expect(isLaneBlockedByObstacle(t2, t3, st4.obstacles)).toBe(true);
    const cBlocked = connectLane(st4, 't2', 't3');
    expect(cBlocked.connected).toBe(false);
  });

  test('enforces outgoing lane limit by tier and replaces oldest', () => {
    const st = createTowerWarState(3); // t2 has tier 1, t1 has tier 2
    const cA = connectLane(st, 't2', 't4'); // tier 1 connects first lane
    expect(cA.connected).toBe(true);
    const cB = connectLane(cA.nextState, 't2', 't5'); // tier 1 replaces oldest
    expect(cB.connected).toBe(true);
    expect(cB.nextState.lanes.filter((l) => l.fromId === 't2')).toHaveLength(1);
    expect(cB.nextState.lanes[0].toId).toBe('t5');
  });

  test('swipe-to-cut severs intersecting blue lanes and boosts marching units', () => {
    expect(
      segmentsIntersect({ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }, { x: 100, y: 0 })
    ).toBe(true);

    let st = createTowerWarState(1);
    st = connectLane(st, 't1', 't2').nextState;
    // Advance until units spawn along t1 -> t2 (180,432 -> 76,312)
    for (let i = 0; i < 6; i++) {
      st = stepTowerWar(st, 150).nextState;
    }
    expect(st.units.length).toBeGreaterThan(0);

    // Swipe perpendicular across midpoint (128, 372)
    const cut = cutLanesAlongSegment(st, { x: 70, y: 410 }, { x: 190, y: 330 }, 'blue');
    expect(cut.cutCount).toBe(1);
    expect(cut.nextState.lanes).toHaveLength(0);
    expect(cut.nextState.units.some((u) => u.speedMult >= 1.45)).toBe(true);
  });

  test('tank factory produces tanks, captures hostile tower, and triggers victory', () => {
    const st = createTowerWarState(4);
    const blueFactory = st.towers.find((t) => t.id === 't1')!;
    const trimmed = {
      ...st,
      towers: [
        { ...blueFactory, troops: 30, tier: 3 as const },
        {
          id: 'target_red',
          x: 180,
          y: 380,
          faction: 'red' as const,
          kind: 'tower' as const,
          troops: 2,
          maxTroops: 65,
          tier: 1 as const,
          spawnAccumMs: 0,
          shootCooldownMs: 0,
          smokeAccumMs: 0,
          captureFlashMs: 0,
          shieldMs: 0,
          rangeRadius: 0,
        },
      ],
      obstacles: [],
    };

    let cur = connectLane(trimmed, blueFactory.id, 'target_red').nextState;
    let sawTank = false;
    for (let i = 0; i < 80 && cur.status === 'playing'; i++) {
      const res = stepTowerWar(cur, 80);
      cur = res.nextState;
      if (cur.units.some((u) => u.kind === 'tank')) sawTank = true;
    }

    expect(sawTank).toBe(true);
    expect(cur.status).toBe('won');
    expect(cur.capturesCount).toBeGreaterThanOrEqual(1);
  });

  test('commander powers (Shield Dome, Missile Strike) and territory shares work', () => {
    const st = createTowerWarState(7);
    const shares = computeTerritoryShares(st);
    const totalShare = shares.reduce((acc, s) => acc + s.share, 0);
    expect(totalShare).toBeCloseTo(1, 3);

    const shielded = activateShieldDome(st);
    expect(shielded.activated).toBe(true);
    expect(
      shielded.nextState.towers
        .filter((t) => t.faction === 'blue')
        .every((t) => t.shieldMs === 6000)
    ).toBe(true);

    const redTower = st.towers.find((t) => t.faction === 'red')!;
    const struck = launchMissileStrike(shielded.nextState, redTower.x, redTower.y);
    expect(struck.launched).toBe(true);
    expect(struck.nextState.rockets).toHaveLength(1);
  });
});
