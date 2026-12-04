// ============================================================
// Shark Dodge 3D — River Rush Engine Unit Tests
// ============================================================

import {
  createRiverGameState,
  steerBoatByDelta,
  stepRiverTick,
} from '../logic';

describe('Shark Dodge 3D River Engine', () => {
  it('starts in ready state with showcase shark and begins playing on first drag', () => {
    const ready = createRiverGameState(390, 844, 'coral_cruiser', 'emerald_jungle', 287);
    expect(ready.status).toBe('ready');
    expect(ready.sharks.length).toBe(1);
    expect(ready.bestScore).toBe(287);

    const started = steerBoatByDelta(ready, 45);
    expect(started.status).toBe('playing');
    expect(started.boat.targetX).toBeGreaterThan(ready.boat.x);
  });

  it('clamps boat steering safely between emerald jungle riverbanks', () => {
    const initial = createRiverGameState(390, 844, 'aqua_hydro', 'emerald_jungle', 0);
    const farLeft = steerBoatByDelta(initial, -1000);
    const farRight = steerBoatByDelta(farLeft, 2000);

    expect(farLeft.boat.targetX).toBeGreaterThanOrEqual(initial.bankWidth + 24);
    expect(farRight.boat.targetX).toBeLessThanOrEqual(
      initial.screenWidth - initial.bankWidth - 24
    );
  });

  it('increments DODGED, spawns +1 popup, and updates BEST when shark clears stern', () => {
    let state = steerBoatByDelta(
      createRiverGameState(390, 844, 'coral_cruiser', 'emerald_jungle', 0),
      60
    );
    // Move showcase shark cleanly off to left lane just behind stern threshold
    state = {
      ...state,
      boat: { ...state.boat, x: 260, targetX: 260 },
      sharks: [
        {
          ...state.sharks[0],
          x: 110,
          baseX: 110,
          swayAmp: 0,
          y: state.boat.y + 30,
          dodged: false,
        },
      ],
    };

    const tick = stepRiverTick(state, 0.04);
    expect(tick.events).toContain('dodge');
    expect(tick.state.dodged).toBe(1);
    expect(tick.state.bestScore).toBe(1);
    expect(tick.state.popups.some((p) => p.text === '+1')).toBe(true);
  });

  it('triggers crash on hull hit and supports 1-hit Obsidian Jet shield absorption', () => {
    // 1. Coral Cruiser crashes immediately on collision
    let normal = steerBoatByDelta(
      createRiverGameState(390, 844, 'coral_cruiser', 'emerald_jungle', 5),
      0
    );
    normal = {
      ...normal,
      sharks: [
        {
          ...normal.sharks[0],
          x: normal.boat.x,
          baseX: normal.boat.x,
          swayAmp: 0,
          y: normal.boat.y,
        },
      ],
    };
    const crashed = stepRiverTick(normal, 0.016);
    expect(crashed.events).toContain('crash');
    expect(crashed.state.status).toBe('gameover');

    // 2. Obsidian Jet absorbs 1 shark collision without game over
    let shielded = steerBoatByDelta(
      createRiverGameState(390, 844, 'obsidian_jet', 'neon_bayou', 5),
      0
    );
    expect(shielded.boat.hasShield).toBe(true);
    shielded = {
      ...shielded,
      sharks: [
        {
          ...shielded.sharks[0],
          x: shielded.boat.x,
          baseX: shielded.boat.x,
          swayAmp: 0,
          y: shielded.boat.y,
        },
      ],
    };
    const absorbed = stepRiverTick(shielded, 0.016);
    expect(absorbed.events).toContain('shieldBreak');
    expect(absorbed.state.status).toBe('playing');
    expect(absorbed.state.boat.hasShield).toBe(false);
  });
});
