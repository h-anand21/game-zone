// ============================================================
// Helix Jump 3D — Tower Generator, Bounce & Smash Physics Tests
// ============================================================

import {
  BALL_RADIUS,
  FIREBALL_THRESHOLD,
  createHelixGameState,
  applyTowerRotation,
  getSectorUnderBall,
  stepHelixPhysics,
} from '../logic';
import {
  SECTORS_PER_RING,
  SECTOR_ANGLE_RAD,
  generateHelixLevel,
} from '../levels';

describe('Helix Jump 3D Physics & Unlimited Tower Engine', () => {
  it('generates valid solvable Helix towers across levels 1..300 with safe spawn Ring 0', () => {
    for (let lvl = 1; lvl <= 300; lvl += lvl < 25 ? 1 : 17) {
      const cfg = generateHelixLevel(lvl);
      expect(cfg.levelNumber).toBe(lvl);
      expect(cfg.rings.length).toBeGreaterThanOrEqual(15);

      // Ring 0 sector 3 sits under initial ball spawn and must always be safe
      expect(cfg.rings[0].sectors[3]).toBe('safe');

      for (const ring of cfg.rings) {
        expect(ring.sectors.length).toBe(SECTORS_PER_RING);
        // Every single ring must contain at least one open gap and one safe wedge
        expect(ring.sectors.some((s) => s === 'empty')).toBe(true);
        expect(ring.sectors.some((s) => s === 'safe')).toBe(true);
      }
    }
  });

  it('bounces safely on solid wedges, leaves sticky paint decals, and resets streak', () => {
    const state = createHelixGameState(1, 'watermelon');
    state.rings[0].sectors.fill('safe');
    state.ballY = state.rings[0].yWorld - BALL_RADIUS - 2;
    state.ballVy = 280;
    state.comboDrops = 2;

    const step = stepHelixPhysics(state, 16);
    expect(step.bounced).toBe(true);
    expect(step.nextState.ballVy).toBeLessThan(0);
    expect(step.nextState.comboDrops).toBe(0);
    expect(step.nextState.rings[0].decals.length).toBe(1);
    expect(step.nextState.status).toBe('playing');
  });

  it('drops cleanly through empty gap sectors, shatters ring, and spawns confetti', () => {
    const state = createHelixGameState(2, 'eyeball');
    state.rings[0].sectors[3] = 'empty';
    state.ballY = state.rings[0].yWorld - BALL_RADIUS - 2;
    state.ballVy = 320;

    const step = stepHelixPhysics(state, 16);
    expect(step.passedRing).toBe(true);
    expect(step.nextState.rings[0].shattered).toBe(true);
    expect(step.nextState.ringsCleared).toBe(1);
    expect(step.nextState.comboDrops).toBe(1);
    expect(step.nextState.shatteredWedges.length).toBeGreaterThan(0);
    expect(step.nextState.confetti.length).toBe(12);
    expect(step.nextState.score).toBeGreaterThan(0);
  });

  it('triggers splat Game Over when landing on a danger wedge without Fireball mode', () => {
    const state = createHelixGameState(5, 'eyeball');
    state.rings[0].sectors.fill('danger');
    state.ballY = state.rings[0].yWorld - BALL_RADIUS - 2;
    state.ballVy = 320;
    state.isFireball = false;

    const step = stepHelixPhysics(state, 16);
    expect(step.splatted).toBe(true);
    expect(step.nextState.status).toBe('lost');
  });

  it('activates Fireball Smash on 3+ consecutive drops and smashes danger wedges safely', () => {
    let state = createHelixGameState(6, 'crimson_cube');

    // Configure rings 0..2 with open front sector 3, and ring 3 with a danger wedge!
    state.rings[0].sectors[3] = 'empty';
    state.rings[1].sectors[3] = 'empty';
    state.rings[2].sectors[3] = 'empty';
    state.rings[3].sectors.fill('danger');

    // Step across rings 0, 1, 2 cleanly
    for (let i = 0; i < FIREBALL_THRESHOLD; i++) {
      state.ballY = state.rings[i].yWorld - BALL_RADIUS - 2;
      state.ballVy = 420;
      const dropRes = stepHelixPhysics(state, 16);
      state = dropRes.nextState;
      expect(dropRes.passedRing).toBe(true);
    }

    expect(state.comboDrops).toBe(FIREBALL_THRESHOLD);
    expect(state.isFireball).toBe(true);

    // Impact ring 3 danger sector while Fireball is active -> SMASHES danger ring safely!
    state.ballY = state.rings[3].yWorld - BALL_RADIUS - 2;
    state.ballVy = 480;
    const smashRes = stepHelixPhysics(state, 16);
    expect(smashRes.smashedFireball).toBe(true);
    expect(smashRes.splatted).toBe(false);
    expect(smashRes.nextState.status).toBe('playing');
    expect(smashRes.nextState.rings[3].shattered).toBe(true);
    expect(smashRes.nextState.isFireball).toBe(false);
  });

  it('rotates tower accurately wrapping 360-degree sector indices cleanly', () => {
    const state = createHelixGameState(1, 'watermelon');
    state.rings[0].sectors = [
      'danger', 'safe', 'safe', 'safe', 'empty', 'safe',
      'safe', 'safe', 'safe', 'safe', 'safe', 'safe',
    ];

    const rotState = applyTowerRotation(state, -SECTOR_ANGLE_RAD);
    const { sectorIndex, sectorType } = getSectorUnderBall(
      rotState.rings[0],
      rotState.towerAngle
    );
    expect(sectorIndex).toBe(4);
    expect(sectorType).toBe('empty');
  });

  it('awards level victory when ball reaches checkered finish platform', () => {
    const state = createHelixGameState(1, 'watermelon');
    state.ballY = state.finishY - BALL_RADIUS - 2;
    state.ballVy = 320;

    const winStep = stepHelixPhysics(state, 16);
    expect(winStep.wonLevel).toBe(true);
    expect(winStep.nextState.status).toBe('won');
    expect(winStep.nextState.coinsEarnedThisRun).toBeGreaterThanOrEqual(20);
  });
});
