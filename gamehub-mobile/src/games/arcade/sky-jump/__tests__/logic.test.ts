// ============================================================
// Race Master 3D — Physics, Hazard & Rank Engine Unit Tests
// ============================================================

import {
  createRaceGameState,
  formatOrdinalRank,
  setRaceGasInput,
  steerPlayerLane,
  stepRaceTick,
} from '../logic';

describe('Race Master 3D Circuit Engine', () => {
  it('initializes 8-car grid with valid ordinal ranks and procedural circuit curves', () => {
    const state = createRaceGameState(1, 'sunburst_gt', 'auto');
    expect(state.status).toBe('ready');
    expect(state.racers.length).toBe(8);
    expect(formatOrdinalRank(1)).toBe('1st');
    expect(formatOrdinalRank(2)).toBe('2nd');
    expect(formatOrdinalRank(3)).toBe('3rd');
    expect(formatOrdinalRank(8)).toBe('8th');
  });

  it('accelerates smoothly when holding gas and steers across asphalt lanes', () => {
    let state = setRaceGasInput(createRaceGameState(1, 'azure_spoiler', 'sky_circuit'), true);
    for (let i = 0; i < 30; i++) {
      state = stepRaceTick(state, 0.03).state;
    }
    expect(state.playerKmh).toBeGreaterThan(130);
    expect(state.progress).toBeGreaterThan(0);

    const beforeX = state.racers.find((r) => r.isPlayer)!.x;
    const steered = steerPlayerLane(state, 0.35);
    const afterX = steered.racers.find((r) => r.isPlayer)!.x;
    expect(afterX - beforeX).toBeGreaterThan(0.25);
  });

  it('surges to Nitro speed on boost pads and shatters neon cube walls at high velocity', () => {
    let state = setRaceGasInput(createRaceGameState(3, 'phantom_carbon', 'cyber_neon'), true);
    const player = state.racers.find((r) => r.isPlayer)!;
    player.speed = 210;
    player.x = 0;

    // Place boost pad (+2) and cube wall (+9) ahead of player
    state.hazards = [
      {
        id: 'test_boost',
        z: player.z + 2,
        x: 0,
        width: 0.36,
        type: 'boost_pad',
        angle: 0,
        rotSpeed: 0,
        smashed: false,
      },
      {
        id: 'test_cube',
        z: player.z + 9,
        x: 0,
        width: 0.4,
        type: 'cube_wall',
        angle: 0,
        rotSpeed: 0,
        smashed: false,
      },
    ];

    const step1 = stepRaceTick(state, 0.04);
    expect(step1.events).toContain('boost');
    const step2 = stepRaceTick(step1.state, 0.04);
    expect(step2.events).toContain('cubeSmash');
    expect(step2.state.hazards[1].smashed).toBe(true);
  });

  it('finishes race with podium rank when player crosses FINISH gantry', () => {
    const state = setRaceGasInput(createRaceGameState(2, 'sunburst_gt', 'sunset_stadium'), true);
    const player = state.racers.find((r) => r.isPlayer)!;
    // Put player far ahead right before finish line
    for (const r of state.racers) {
      if (!r.isPlayer) r.z = 50;
    }
    player.z = state.trackLength - 1;
    player.speed = 200;

    const finishTick = stepRaceTick(state, 0.03);
    expect(finishTick.state.status).toBe('finished');
    expect(finishTick.state.playerRank).toBe(1);
    expect(finishTick.events).toContain('finishWin');
  });
});
