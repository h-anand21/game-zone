// ============================================================
// Race Master 3D — 60fps Circuit Physics, AI Rivals & Hazard Engine
// Pure deterministic TypeScript: zero React/RN imports.
// ============================================================

import { generateCircuitLevel, SEGMENT_STEP } from './levels';
import { getCarSkinById } from './themes';
import type {
  BiomeId,
  CarSkinId,
  DebrisSpark,
  RaceGameState,
  RaceUpgradeLevels,
  RacerEntity,
} from './types';

export type RaceEventType =
  | 'boost'
  | 'cubeSmash'
  | 'hazardHit'
  | 'carBump'
  | 'overtake'
  | 'finishWin'
  | 'finishLose';

const SPEED_TO_Z_RATE = 0.65;

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

export function formatOrdinalRank(rank: number): string {
  if (rank === 1) return '1st';
  if (rank === 2) return '2nd';
  if (rank === 3) return '3rd';
  return `${rank}th`;
}

export function createRaceGameState(
  levelNumber: number,
  skinId: CarSkinId = 'sunburst_gt',
  pinnedBiome: BiomeId | 'auto' = 'auto',
  upgrades: RaceUpgradeLevels = { topSpeed: 1, acceleration: 1, handling: 1 }
): RaceGameState {
  const bp = generateCircuitLevel(levelNumber, skinId, pinnedBiome, upgrades);
  const racers = [...bp.racers];
  sortRanks(racers);
  const player = racers.find((r) => r.isPlayer)!;

  return {
    status: 'ready',
    levelNumber: bp.levelNumber,
    biomeId: bp.biomeId,
    skinId,
    upgrades: { ...upgrades },
    trackLength: bp.trackLength,
    segments: bp.segments,
    hazards: bp.hazards,
    racers,
    debris: [],
    stageTime: 0,
    playerRank: player.rank,
    playerKmh: Math.round(player.speed),
    progress: 0,
    gasHeld: false,
    calloutBanner:
      bp.levelNumber === 1 ? 'HOLD TO ACCELERATE • DRAG TO STEER' : null,
    calloutTimer: bp.levelNumber === 1 ? 3.5 : 0,
    shakeTimer: 0,
  };
}

function sortRanks(racers: RacerEntity[]): void {
  const ordered = [...racers].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.z - a.z;
  });
  ordered.forEach((r, idx) => {
    r.rank = idx + 1;
  });
}

export function setRaceGasInput(
  state: RaceGameState,
  held: boolean
): RaceGameState {
  if (state.status === 'finished') return state;
  return {
    ...state,
    status: held ? 'racing' : state.status,
    gasHeld: held,
  };
}

export function steerPlayerLane(
  state: RaceGameState,
  deltaLaneX: number
): RaceGameState {
  if (state.status === 'finished') return state;
  const handlingBoost = 1 + (state.upgrades.handling - 1) * 0.1;
  const racers = state.racers.map((r) => {
    if (!r.isPlayer) return r;
    const clampedX = Math.max(-0.88, Math.min(0.88, r.x + deltaLaneX * handlingBoost));
    const targetRoll = Math.max(-0.28, Math.min(0.28, deltaLaneX * 3.2));
    return {
      ...r,
      x: clampedX,
      rollAngle: r.rollAngle + (targetRoll - r.rollAngle) * 0.55,
    };
  });
  return {
    ...state,
    status: 'racing',
    racers,
  };
}

function spawnDebris(
  state: RaceGameState,
  z: number,
  x: number,
  count: number,
  color: string
): void {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const sp: DebrisSpark = {
      id: nextUid('deb'),
      z: z + 2,
      x,
      y: 8 + (i % 3) * 5,
      vx: Math.cos(angle) * (0.9 + (i % 3) * 0.35),
      vy: 45 + (i % 4) * 28,
      life: 0.55,
      size: 6 + (i % 3) * 3,
      color,
    };
    state.debris.push(sp);
  }
}

export function getCurveAtZ(state: RaceGameState, z: number): number {
  const idx = Math.max(
    0,
    Math.min(state.segments.length - 1, Math.floor(z / SEGMENT_STEP))
  );
  return state.segments[idx]?.curve ?? 0;
}

export function stepRaceTick(
  prevState: RaceGameState,
  rawDt: number
): { state: RaceGameState; events: RaceEventType[] } {
  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  const events: RaceEventType[] = [];

  if (prevState.status !== 'racing') {
    return { state: prevState, events };
  }

  const skin = getCarSkinById(prevState.skinId);
  const prevRank = prevState.playerRank;

  const state: RaceGameState = {
    ...prevState,
    stageTime: prevState.stageTime + dt,
    shakeTimer: Math.max(0, prevState.shakeTimer - dt),
    calloutTimer: Math.max(0, prevState.calloutTimer - dt),
    calloutBanner:
      prevState.calloutTimer - dt <= 0 ? null : prevState.calloutBanner,
    racers: prevState.racers.map((r) => ({ ...r })),
    hazards: prevState.hazards.map((h) => ({ ...h })),
    debris: prevState.debris.map((d) => ({ ...d })),
  };

  // 1. Rotate Dynamic Propeller Arches & Desert Piston Rotors
  for (const h of state.hazards) {
    if (h.type === 'propeller_arch' || h.type === 'piston_rotor') {
      h.angle = (h.angle + h.rotSpeed * dt) % (Math.PI * 2);
    }
  }

  // 2. Step Player & AI Racers
  for (const r of state.racers) {
    if (r.finished) continue;

    r.spinTimer = Math.max(0, r.spinTimer - dt);
    r.boostTimer = Math.max(0, r.boostTimer - dt);

    const curveHere = getCurveAtZ(state, r.z);

    if (r.isPlayer) {
      const accelRate =
        162 + skin.accelBonus + (state.upgrades.acceleration - 1) * 18;
      const peakSpeed = r.maxSpeed + (r.boostTimer > 0 ? 52 : 0);

      if (r.spinTimer > 0) {
        r.speed = Math.max(68, r.speed - 95 * dt);
      } else if (state.gasHeld) {
        r.speed = Math.min(peakSpeed, r.speed + accelRate * dt);
      } else {
        r.speed = Math.max(72, r.speed - 140 * dt);
      }

      // Gentle centrifugal drift push in sharp curves + fast damping back to upright roll
      const driftPush = -curveHere * (r.speed / 220) * 0.24 * dt;
      r.x = Math.max(-0.92, Math.min(0.92, r.x + driftPush));
      r.rollAngle *= Math.max(0, 1 - dt * 10);
    } else {
      // AI Rival Speed & Obstacle Avoidance
      const desiredSpeed = r.boostTimer > 0 ? r.maxSpeed + 38 : r.maxSpeed;
      r.speed =
        r.spinTimer > 0
          ? Math.max(75, r.speed - 80 * dt)
          : r.speed + (desiredSpeed - r.speed) * Math.min(1, dt * 3.2);

      // Look ahead for hazards to dodge or nitro pads to hit
      let avoidTarget = r.targetLaneX;
      for (const h of state.hazards) {
        if (h.smashed) continue;
        const dz = h.z - r.z;
        if (dz > 0 && dz < 75) {
          if (h.type === 'boost_pad') {
            avoidTarget = h.x;
            break;
          }
          if (
            (h.type === 'cube_wall' || h.type === 'barrier') &&
            Math.abs(h.x - r.x) < h.width
          ) {
            avoidTarget = h.x > 0 ? -0.58 : 0.58;
            break;
          }
        }
      }
      r.targetLaneX = avoidTarget;
      const laneDiff = r.targetLaneX - r.x;
      r.x = Math.max(-0.88, Math.min(0.88, r.x + laneDiff * Math.min(1, dt * 2.8)));
      r.rollAngle = laneDiff * 0.25;
    }

    // Vertical Jump/Bounce Physics (flying cars off blades!)
    if (r.yOffset > 0 || r.vy > 0) {
      r.vy -= 360 * dt;
      r.yOffset = Math.max(0, r.yOffset + r.vy * dt);
      if (r.yOffset === 0) r.vy = 0;
    }

    const prevZ = r.z;
    r.z += r.speed * SPEED_TO_Z_RATE * dt;

    // 3. Evaluate Obstacle & Boost Strip Collisions crossed cleanly this frame
    for (const h of state.hazards) {
      if (h.smashed) continue;
      if (h.z <= prevZ || h.z > r.z) continue;

      if (h.type === 'boost_pad') {
        if (Math.abs(r.x - h.x) <= 0.36) {
          r.boostTimer = 1.15;
          r.speed = Math.min(r.maxSpeed + 55, r.speed + 48);
          if (r.isPlayer) {
            state.calloutBanner = 'NITRO BOOST!';
            state.calloutTimer = 0.9;
            events.push('boost');
          }
        }
      } else if (h.type === 'jump_ramp') {
        if (Math.abs(r.x - h.x) <= 0.42 && r.yOffset < 10) {
          r.vy = 205;
          r.yOffset = 3;
          r.boostTimer = Math.max(r.boostTimer, 0.7);
          r.speed = Math.min(r.maxSpeed + 40, r.speed + 26);
          if (r.isPlayer) {
            state.calloutBanner = 'MEGA RAMP LAUNCH!';
            state.calloutTimer = 0.9;
            events.push('boost');
          }
        }
      } else if (h.type === 'propeller_arch' || h.type === 'piston_rotor') {
        if (r.yOffset < 22) {
          // Check if any of the 3 rotating blades sweeps across car's lane x
          let bladeHit = false;
          for (let b = 0; b < 3; b++) {
            const bladeAng = h.angle + (b * Math.PI * 2) / 3;
            const bladeTipX = Math.cos(bladeAng) * 0.95;
            const bladeTipY = Math.sin(bladeAng);
            if (bladeTipY > 0.3 && Math.abs(bladeTipX - r.x) < 0.28) {
              bladeHit = true;
              break;
            }
          }
          if (bladeHit) {
            r.vy = 148;
            r.yOffset = 2;
            r.spinTimer = 0.68;
            r.speed *= 0.48;
            spawnDebris(state, r.z, r.x, 7, '#FB923C');
            if (r.isPlayer) {
              state.shakeTimer = 0.28;
              state.calloutBanner = 'ROTOR STRIKE!';
              state.calloutTimer = 0.9;
              events.push('hazardHit');
            }
          }
        }
      } else if (h.type === 'cube_wall') {
        if (Math.abs(r.x - h.x) < h.width) {
          h.smashed = true;
          spawnDebris(state, h.z, h.x, 12, '#22D3EE');
          const fastSmash = r.boostTimer > 0 || r.speed >= 190;
          r.speed *= fastSmash ? 0.9 : 0.56;
          if (!fastSmash) r.spinTimer = 0.4;
          if (r.isPlayer) {
            state.shakeTimer = 0.2;
            state.calloutBanner = fastSmash ? 'CUBE SMASH!' : 'CUBES HIT!';
            state.calloutTimer = 0.8;
            events.push(fastSmash ? 'cubeSmash' : 'hazardHit');
          }
        }
      } else if (h.type === 'barrier') {
        if (Math.abs(r.x - h.x) < h.width) {
          r.speed *= 0.52;
          r.spinTimer = 0.45;
          r.x = Math.max(-0.9, Math.min(0.9, r.x + (r.x >= h.x ? 0.25 : -0.25)));
          spawnDebris(state, h.z, r.x, 6, '#FACC15');
          if (r.isPlayer) {
            state.shakeTimer = 0.22;
            events.push('hazardHit');
          }
        }
      }
    }

    if (r.z >= state.trackLength) {
      r.z = state.trackLength;
      r.finished = true;
      r.finishTime = state.stageTime;
    }
  }

  // 4. Car-to-Car Fair Side Bump Nudge
  for (let i = 0; i < state.racers.length; i++) {
    for (let j = i + 1; j < state.racers.length; j++) {
      const a = state.racers[i];
      const b = state.racers[j];
      if (Math.abs(a.z - b.z) < 16 && Math.abs(a.x - b.x) < 0.27) {
        const push = a.x <= b.x ? -0.14 : 0.14;
        a.x = Math.max(-0.9, Math.min(0.9, a.x + push));
        b.x = Math.max(-0.9, Math.min(0.9, b.x - push));
        if (a.isPlayer || b.isPlayer) {
          spawnDebris(state, (a.z + b.z) * 0.5, (a.x + b.x) * 0.5, 4, '#FDE047');
          events.push('carBump');
        }
      }
    }
  }

  // 5. Update Flying Debris Sparks
  for (const d of state.debris) {
    d.x += d.vx * dt;
    d.vy -= 260 * dt;
    d.y = Math.max(0, d.y + d.vy * dt);
    d.life -= dt;
  }
  state.debris = state.debris.filter((d) => d.life > 0);

  // 6. Live Ranking & Finish Resolution
  sortRanks(state.racers);
  const player = state.racers.find((r) => r.isPlayer)!;
  state.playerRank = player.rank;
  state.playerKmh = Math.round(player.speed);
  state.progress = Math.max(0, Math.min(1, player.z / state.trackLength));

  if (player.rank < prevRank && !player.finished) {
    events.push('overtake');
  }

  if (player.finished) {
    state.status = 'finished';
    events.push(player.rank <= 3 ? 'finishWin' : 'finishLose');
  }

  return { state, events };
}
