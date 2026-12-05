// ============================================================
// Wind-Up Hill Climb — Physics, Stunt & Wind-Up Engine Tests
// ============================================================

import {
  createHillGameState,
  getTerrainHeight,
  stepHillTick,
} from '../logic';

describe('Wind-Up Hill Climb Physics Engine', () => {
  it('generates continuous smooth terrain heights and milestone signposts ahead', () => {
    const state = createHillGameState(390, 844);
    expect(state.props.some((p) => p.kind === 'sign' && p.label === '50 m')).toBe(true);
    expect(state.collectibles.some((c) => c.kind === 'key')).toBe(true);

    const h1 = getTerrainHeight(400);
    const h2 = getTerrainHeight(401);
    expect(Math.abs(h2 - h1)).toBeLessThan(5);
  });

  it('accelerates forward when GAS is pressed and recharges WIND to 100% on Key pickup', () => {
    let state = createHillGameState(390, 844);
    state.windLevel = 32;

    // Drive forward for several frames with GAS pressed
    for (let i = 0; i < 20; i++) {
      state = stepHillTick(state, 0.02, { gas: true, brake: false }).state;
    }
    expect(state.vehicle.vx).toBeGreaterThan(60);
    expect(state.windLevel).toBeLessThan(32);

    // Place a Wind-Up Key directly at vehicle position -> should trigger WOUND UP!
    state.collectibles.push({
      id: 'test_key',
      worldX: state.vehicle.worldX + 2,
      worldY: state.vehicle.worldY,
      kind: 'key',
      collected: false,
      phase: 0,
    });
    const afterKey = stepHillTick(state, 0.02, { gas: true, brake: false });
    expect(afterKey.events).toContain('key');
    expect(afterKey.state.windLevel).toBe(100);
  });

  it('collects bottle caps (+25/+100) and awards Backflip bonus on inverted rotation landing', () => {
    const state = createHillGameState(390, 844);
    // Test Coin pickup
    state.collectibles.push({
      id: 'test_cap',
      worldX: state.vehicle.worldX + 4,
      worldY: state.vehicle.worldY,
      kind: 'cap100',
      collected: false,
      phase: 0,
    });
    const afterCap = stepHillTick(state, 0.02, { gas: false, brake: false });
    expect(afterCap.events).toContain('cap');
    expect(afterCap.state.capsThisRun).toBe(100);

    // Simulate landing rightside-up after completing a full airborne backflip (-2*PI)
    const airState = {
      ...afterCap.state,
      vehicle: {
        ...afterCap.state.vehicle,
        grounded: false,
        wasGrounded: false,
        angle: 0,
        airFlipAccum: -Math.PI * 2,
        worldY: getTerrainHeight(afterCap.state.vehicle.worldX) - 20,
        vy: 140,
      },
    };
    const landed = stepHillTick(airState, 0.02, { gas: false, brake: false });
    expect(landed.events).toContain('flip');
    expect(landed.state.flipsThisRun).toBe(1);
    expect(landed.state.capsThisRun).toBe(250);
  });

  it('triggers HEAD BONK wipeout when vehicle lands upside-down on roof', () => {
    const state = createHillGameState(390, 844);
    const upsideDown = {
      ...state,
      vehicle: {
        ...state.vehicle,
        grounded: false,
        wasGrounded: false,
        angle: Math.PI, // Completely upside down!
        worldY: getTerrainHeight(state.vehicle.worldX) - 18,
        vy: 180,
      },
    };
    const crashed = stepHillTick(upsideDown, 0.02, { gas: false, brake: false });
    expect(crashed.events).toContain('bonk');
    expect(crashed.state.status).toBe('bonking');
    expect(crashed.state.failReason).toBe('bonk');
  });
});
