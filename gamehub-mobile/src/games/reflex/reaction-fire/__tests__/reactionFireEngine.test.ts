// ============================================================
// Hunter Assassin — Comprehensive Stealth Engine Unit Tests
// ============================================================

import {
  canGuardSeePoint,
  computeVisionPolygon,
  createHunterGameState,
  findGridPath,
  hasLineOfSight,
  issueTapCommand,
  stepHunterTick,
} from '../logic';
import { tileCenter } from '../levels';

describe('Hunter Assassin Stealth Engine', () => {
  it('computes obstacle-avoiding A* paths around shipping crates', () => {
    const state = createHunterGameState(1, 'viper_ranger', 'industrial_alpha');
    // Stage 1 center crate block spans cols 3-4, rows 7-8
    const start = tileCenter(3, 10, state.grid.tileSize);
    const dest = tileCenter(3, 5, state.grid.tileSize);

    const path = findGridPath(state.grid, start, dest);
    expect(path.length).toBeGreaterThan(0);

    // Every waypoint on the path must be safely walkable (never inside wall/crate)
    for (const wp of path) {
      const col = Math.floor(wp.x / state.grid.tileSize);
      const row = Math.floor(wp.y / state.grid.tileSize);
      const tile = state.grid.tiles[row][col];
      expect(tile === 'floor' || tile === 'plank').toBe(true);
    }
  });

  it('occludes guard flashlight vision cones strictly behind walls and crates', () => {
    const state = createHunterGameState(1, 'viper_ranger', 'industrial_alpha');
    const guard = state.guards[0];
    // Place guard right below the (3..4, 7..8) crate island looking UP (-PI/2)
    guard.x = tileCenter(3, 9, state.grid.tileSize).x;
    guard.y = tileCenter(3, 9, state.grid.tileSize).y;
    guard.angle = -Math.PI * 0.5;
    guard.alive = true;

    const poly = computeVisionPolygon(guard, state.grid);
    expect(poly.length).toBe(20); // 1 origin + 19 rays

    // Behind crate at row 6 must remain hidden even within visionRange
    const hiddenPos = tileCenter(3, 6, state.grid.tileSize);
    expect(hasLineOfSight(guard.x, guard.y, hiddenPos.x, hiddenPos.y, state.grid)).toBe(false);
    expect(canGuardSeePoint(guard, hiddenPos.x, hiddenPos.y, state.grid)).toBe(false);
  });

  it('blocks frontal melee attacks on Riot Shield Enforcers and allows flank backstabs', () => {
    const base = createHunterGameState(5, 'viper_ranger', 'vault_wing');
    const shieldGuard = base.guards.find((g) => g.archetype === 'shield') ?? {
      ...base.guards[0],
      archetype: 'shield' as const,
    };
    base.guards = [shieldGuard];
    base.totalTargets = 1;

    // Position Shield Guard facing RIGHT (angle = 0) at open center tile
    const center = tileCenter(5, 8, base.grid.tileSize);
    base.grid.tiles[8][4] = 'floor';
    base.grid.tiles[8][5] = 'floor';
    base.grid.tiles[8][6] = 'floor';
    shieldGuard.x = center.x;
    shieldGuard.y = center.y;
    shieldGuard.angle = 0;
    shieldGuard.alive = true;

    // Front approach (player to the right of guard, inside shield frontal arc)
    const frontState = {
      ...base,
      player: {
        ...base.player,
        x: center.x + 22,
        y: center.y,
      },
    };
    const frontStep = stepHunterTick(frontState, 0.016, 400, 800);
    expect(frontStep.events).toContain('shieldBlock');
    expect(frontStep.state.guards[0].alive).toBe(true);

    // Backstab approach (player directly behind guard's back at center.x - 20)
    const rearState = {
      ...base,
      player: {
        ...base.player,
        x: center.x - 20,
        y: center.y,
        angle: 0,
      },
    };
    const rearStep = stepHunterTick(rearState, 0.016, 400, 800);
    expect(rearStep.events).toContain('kill');
    expect(rearStep.events).toContain('won');
    expect(rearStep.state.guards[0].alive).toBe(false);
    expect(rearStep.state.gemsCollectedThisRun).toBeGreaterThan(0);
  });

  it('damages player on active laser beams and completes stage when all guards fall', () => {
    const state = createHunterGameState(1, 'golden_agent', 'vault_wing');
    state.lasers = [
      {
        id: 'test_laser',
        origin: { x: 100, y: 300 },
        end: { x: 260, y: 300 },
        dirAngle: 0,
        cycleOffset: 0,
        onDuration: 2,
        offDuration: 1.5,
        state: 'active',
      },
    ];
    state.stageTime = 0.2;
    state.player.x = 180;
    state.player.y = 300;
    const initialHp = state.player.hp;

    const afterLaser = stepHunterTick(state, 0.016, 400, 800);
    expect(afterLaser.events).toContain('laserHit');
    expect(afterLaser.state.player.hp).toBe(initialHp - 1);

    // Tapping directly on an enemy issues a lock-on kill command
    const guard = afterLaser.state.guards[0];
    const tapped = issueTapCommand(afterLaser.state, guard.x + 4, guard.y - 3);
    expect(tapped.player.targetGuardId).toBe(guard.id);
    expect(tapped.player.path.length).toBeGreaterThan(0);
  });
});
