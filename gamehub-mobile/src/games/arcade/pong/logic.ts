// ============================================================
// Wind-Up Hill Climb — 2D Suspension, Stunt & Wind-Up Engine
// Pure deterministic TypeScript: zero React/RN dependencies.
// ============================================================

import { getVehicleSkinById, TRACK_BIOMES } from './themes';
import type {
  CollectibleItem,
  HillGameState,
  PedalInput,
  SceneryProp,
  TrackBiomeId,
  UpgradeLevels,
  VehicleSkinId,
} from './types';

export type HillEventType =
  | 'cap'
  | 'key'
  | 'flip'
  | 'airtime'
  | 'milestone'
  | 'bonk'
  | 'outOfWind';

export const PX_PER_METRE = 18;
const START_OFFSET_X = 140;

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

export function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current: number, target: number, factor: number): number {
  const diff = normalizeAngle(target - current);
  return normalizeAngle(current + diff * Math.min(1, factor));
}

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 41.23) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Smooth multi-harmonic procedural hill terrain heightfield (in SVG coords:
 * negative Y is higher elevation, positive Y is valley depth).
 */
export function getTerrainHeight(
  worldX: number,
  biomeId: TrackBiomeId = 'sunny_meadow'
): number {
  const x = Math.max(0, worldX - START_OFFSET_X);
  const launchBlend = Math.min(1, x / 220);
  const difficulty = Math.min(2.15, 0.78 + x / 7800);
  const biomeScale = biomeId === 'sunset_canyon' ? 1.08 : biomeId === 'lunar_crater' ? 1.15 : 1.0;

  const h =
    Math.sin(x * 0.0048) * 56 +
    Math.sin(x * 0.0114 + 1.1) * 30 +
    Math.cos(x * 0.0022 - 0.6) * 40 -
    Math.sin(x * 0.0008) * 32;

  return launchBlend * difficulty * biomeScale * h;
}

export function getTerrainSlopeAngle(
  worldX: number,
  biomeId: TrackBiomeId = 'sunny_meadow'
): number {
  const eps = 4;
  const dy =
    getTerrainHeight(worldX + eps, biomeId) -
    getTerrainHeight(worldX - eps, biomeId);
  return Math.atan2(dy, eps * 2);
}

function generateTrackAhead(state: HillGameState, targetX: number): void {
  let cursor = state.generatedUpToX;
  let chunkIdx = Math.floor(cursor / 320);

  while (cursor < targetX) {
    chunkIdx += 1;
    const chunkStart = cursor + 150;
    const biomeId = state.biomeId;

    // 1. Place Coin Bottle-Cap Trails (silver 25s early, gold 100s on higher crests!)
    const roll = pseudoRand(chunkIdx * 7 + 1);
    const useGoldCaps = chunkIdx % 2 === 0 || state.distanceM >= 400;
    const capCount = 3 + (chunkIdx % 3);
    const arcLift = roll > 0.55 ? 28 : 0; // Aerial arc above hill crests!

    for (let i = 0; i < capCount; i++) {
      const cx = chunkStart + i * 44;
      const groundY = getTerrainHeight(cx, biomeId);
      const lift = arcLift > 0 ? Math.sin(((i + 0.5) / capCount) * Math.PI) * arcLift : 0;
      const item: CollectibleItem = {
        id: nextUid('cap'),
        worldX: cx,
        worldY: groundY - 22 - lift,
        kind: useGoldCaps ? 'cap100' : 'cap25',
        collected: false,
        phase: i * 0.5,
      };
      state.collectibles.push(item);
    }

    // 2. Place Golden Wind-Up Key every ~3 chunks (~55-65m) so player can keep winding!
    if (chunkIdx % 3 === 1) {
      const kx = chunkStart + 210;
      const ky = getTerrainHeight(kx, biomeId) - 34;
      state.collectibles.push({
        id: nextUid('key'),
        worldX: kx,
        worldY: ky,
        kind: 'key',
        collected: false,
        phase: 0,
      });
    }

    // 3. Place Scenery Trees on Gentle Segments
    if (pseudoRand(chunkIdx * 13 + 5) > 0.35) {
      const tx = chunkStart + 120;
      const slope = getTerrainSlopeAngle(tx, biomeId);
      if (Math.abs(slope) < 0.38) {
        const tree: SceneryProp = {
          id: nextUid('tree'),
          worldX: tx,
          worldY: getTerrainHeight(tx, biomeId),
          kind: 'tree',
          slopeAngle: slope * 0.25,
        };
        state.props.push(tree);
      }
    }

    cursor += 340;
  }

  // 4. Plant exact 50 m Roadside Signposts (50 m, 100 m, 150 m...)
  while (START_OFFSET_X + state.signNextDistM * PX_PER_METRE < targetX) {
    const distM = state.signNextDistM;
    const sx = START_OFFSET_X + distM * PX_PER_METRE;
    const sign: SceneryProp = {
      id: nextUid('sign'),
      worldX: sx,
      worldY: getTerrainHeight(sx, state.biomeId),
      kind: 'sign',
      label: `${distM} m`,
      slopeAngle: getTerrainSlopeAngle(sx, state.biomeId) * 0.3,
    };
    state.props.push(sign);
    state.signNextDistM += 50;
  }

  state.generatedUpToX = cursor;
}

export function createHillGameState(
  screenWidth: number,
  screenHeight: number,
  skinId: VehicleSkinId = 'clockwork_jeep',
  biomeId: TrackBiomeId = 'sunny_meadow',
  upgrades: UpgradeLevels = { engine: 1, suspension: 1, tires: 1, wind: 1 },
  bestDistanceM = 0
): HillGameState {
  const w = Math.max(300, screenWidth);
  const h = Math.max(500, screenHeight);
  const skin = getVehicleSkinById(skinId);
  const startY = getTerrainHeight(START_OFFSET_X, biomeId) - skin.wheelRadius - 9;

  const state: HillGameState = {
    status: 'playing',
    failReason: null,
    screenWidth: w,
    screenHeight: h,
    vehicle: {
      worldX: START_OFFSET_X,
      worldY: startY,
      vx: 0,
      vy: 0,
      angle: 0,
      angVel: 0,
      wheelSpin: 0,
      grounded: true,
      rearCompress: 0,
      frontCompress: 0,
      wasGrounded: true,
      airFlipAccum: 0,
      airTime: 0,
      headDetachY: 0,
      headDetachAngle: 0,
    },
    distanceM: 0,
    bestDistanceM,
    capsThisRun: 0,
    flipsThisRun: 0,
    windLevel: 100,
    lowSpeedTimer: 0,
    nextMilestoneM: 100,
    milestoneBanner: null,
    milestoneBannerTimer: 0,
    collectibles: [],
    props: [],
    generatedUpToX: START_OFFSET_X,
    signNextDistM: 50,
    exhausts: [],
    callouts: [],
    exhaustTimer: 0,
    cameraX: START_OFFSET_X - w * 0.34,
    cameraY: startY - h * 0.56,
    shakeTimer: 0,
    settleTimer: 0,
    stageTime: 0,
    biomeId,
    skinId: skin.id,
    upgrades: { ...upgrades },
  };

  generateTrackAhead(state, START_OFFSET_X + w * 2.4);
  return state;
}

export function stepHillTick(
  prevState: HillGameState,
  rawDt: number,
  input: PedalInput
): { state: HillGameState; events: HillEventType[] } {
  const dt = Math.min(0.04, Math.max(0.001, rawDt));
  const events: HillEventType[] = [];

  if (prevState.status === 'gameover') {
    return { state: prevState, events };
  }

  const state: HillGameState = {
    ...prevState,
    stageTime: prevState.stageTime + dt,
    shakeTimer: Math.max(0, prevState.shakeTimer - dt),
    milestoneBannerTimer: Math.max(0, prevState.milestoneBannerTimer - dt),
    milestoneBanner:
      prevState.milestoneBannerTimer - dt <= 0 ? null : prevState.milestoneBanner,
    vehicle: { ...prevState.vehicle },
    collectibles: prevState.collectibles.map((c) => ({ ...c })),
    props: prevState.props,
    exhausts: prevState.exhausts.map((e) => ({ ...e })),
    callouts: prevState.callouts.map((c) => ({ ...c })),
  };

  // Settling beat right after HEAD BONK / OUT OF WIND before Garage modal slides in
  if (state.status === 'bonking') {
    state.settleTimer -= dt;
    state.vehicle.vx *= Math.max(0, 1 - dt * 4);
    state.vehicle.headDetachAngle += dt * 4.5;
    for (const c of state.callouts) {
      c.worldY -= 24 * dt;
      c.life -= dt;
    }
    state.callouts = state.callouts.filter((c) => c.life > 0);
    if (state.settleTimer <= 0) {
      state.status = 'gameover';
    }
    return { state, events };
  }

  const biome = TRACK_BIOMES[state.biomeId];
  const skin = getVehicleSkinById(state.skinId);
  const { engine, suspension, tires, wind } = state.upgrades;
  const v = state.vehicle;

  const chassisClearance = skin.wheelRadius + 9;
  const maxSpeed = 485 + (engine - 1) * 44;
  const accelPower = (470 + (engine - 1) * 48) * (1 + (tires - 1) * 0.06);
  const brakePower = 540 + (tires - 1) * 45;
  const windDrainPerSec = (input.gas ? 4.4 : 0.9) * Math.max(0.55, 1 - (wind - 1) * 0.09);

  // 1. Drain Wind-Up Clockwork Spring
  state.windLevel = Math.max(0, state.windLevel - windDrainPerSec * dt);

  // 2. Sample Terrain Under Wheelbase
  const halfBase = skin.wheelBase * 0.5;
  const prevTerrainAngle = getTerrainSlopeAngle(v.worldX, state.biomeId);

  if (v.grounded) {
    // Grounded Acceleration along Terrain Slope
    let tangentSpeed = v.vx * Math.cos(prevTerrainAngle) + v.vy * Math.sin(prevTerrainAngle);
    const slopeGravity = biome.gravity * Math.sin(prevTerrainAngle) * 0.62;
    tangentSpeed += slopeGravity * dt;

    if (input.gas && state.windLevel > 0) {
      tangentSpeed += accelPower * dt;
    }
    if (input.brake) {
      tangentSpeed -= brakePower * dt;
    }

    // Natural rolling drag when coasting
    if (!input.gas && !input.brake) {
      tangentSpeed *= Math.max(0, 1 - dt * 0.48);
    }

    tangentSpeed = Math.max(-190, Math.min(maxSpeed, tangentSpeed));
    v.vx = tangentSpeed * Math.cos(prevTerrainAngle);
    v.vy = tangentSpeed * Math.sin(prevTerrainAngle);
  } else {
    // Airborne Gravity & Pitch Flip Control
    v.vy += biome.gravity * dt;
    const airTorque = 11.4 + (suspension - 1) * 0.7;
    if (input.gas && state.windLevel > 0) {
      v.angVel -= airTorque * dt; // Nose UP -> Backflip
    } else if (input.brake) {
      v.angVel += airTorque * dt; // Nose DOWN -> Frontflip
    } else {
      v.angVel *= Math.max(0, 1 - dt * 2.2);
    }
    v.angVel = Math.max(-7.5, Math.min(7.5, v.angVel));
    const dAngle = v.angVel * dt;
    v.angle = normalizeAngle(v.angle + dAngle);
    v.airFlipAccum += dAngle;
    v.airTime += dt;
  }

  // Advance Body Position (prevent rolling past start barrier)
  v.worldX = Math.max(START_OFFSET_X - 40, v.worldX + v.vx * dt);
  v.worldY += v.vy * dt;
  v.wheelSpin += (v.vx * dt) / Math.max(8, skin.wheelRadius);

  // Sample New Terrain Below Rear & Front Axles
  const hCenter = getTerrainHeight(v.worldX, state.biomeId);
  const hRear = getTerrainHeight(v.worldX - halfBase, state.biomeId);
  const hFront = getTerrainHeight(v.worldX + halfBase, state.biomeId);
  const nextSlope = Math.atan2(hFront - hRear, skin.wheelBase);
  const surfaceY = hCenter - chassisClearance;

  v.wasGrounded = v.grounded;

  // Determine Ground Contact vs Takeoff
  const crestDropGap = surfaceY - v.worldY;
  if (v.worldY >= surfaceY - 3.5 || (v.grounded && crestDropGap < 10 && Math.abs(v.vx) < 330)) {
    // Check HEAD BONK on inverted landing!
    if (!v.wasGrounded) {
      const relPitch = Math.abs(normalizeAngle(v.angle - nextSlope));
      if (relPitch > (110 * Math.PI) / 180) {
        v.worldY = surfaceY;
        v.grounded = true;
        v.headDetachY = -22;
        state.status = 'bonking';
        state.failReason = 'bonk';
        state.settleTimer = 1.05;
        state.shakeTimer = 0.36;
        state.callouts.push({
          id: nextUid('call'),
          worldX: v.worldX,
          worldY: v.worldY - 46,
          text: 'HEAD BONK!',
          color: '#FFFFFF',
          life: 1.1,
        });
        events.push('bonk');
        return { state, events };
      }

      // Reward completed flips & long airtime on clean landing!
      const flipsCompleted = Math.floor(Math.abs(v.airFlipAccum) / (Math.PI * 1.65));
      if (flipsCompleted > 0) {
        const isBackflip = v.airFlipAccum < 0;
        const flipBonus = flipsCompleted * 150;
        state.flipsThisRun += flipsCompleted;
        state.capsThisRun += flipBonus;
        state.callouts.push({
          id: nextUid('call'),
          worldX: v.worldX,
          worldY: v.worldY - 54,
          text: `${isBackflip ? 'BACKFLIP' : 'FRONTFLIP'} +${flipBonus}`,
          color: '#FACC15',
          life: 1.15,
        });
        events.push('flip');
      } else if (v.airTime >= 0.68) {
        state.capsThisRun += 10;
        state.callouts.push({
          id: nextUid('call'),
          worldX: v.worldX,
          worldY: v.worldY - 46,
          text: 'AIR TIME +10',
          color: '#FFFFFF',
          life: 0.95,
        });
        events.push('airtime');
      }
    }

    // Hug ground cleanly + absorb suspension bounce
    v.grounded = true;
    v.worldY = surfaceY;
    v.airFlipAccum = 0;
    v.airTime = 0;
    v.angVel = 0;
    v.angle = lerpAngle(v.angle, nextSlope, Math.min(1, dt * (14 + suspension * 1.2)));
    const springRelief = 1 / (1 + (suspension - 1) * 0.15);
    v.rearCompress = Math.min(6, Math.max(0, (hRear - hCenter) * 0.18 * springRelief + 1.5));
    v.frontCompress = Math.min(6, Math.max(0, (hFront - hCenter) * 0.18 * springRelief + 1.5));
  } else {
    v.grounded = false;
    v.rearCompress = 0;
    v.frontCompress = 0;
  }

  // 3. Emit Exhaust Smoke Puffs when Pressing GAS
  state.exhaustTimer -= dt;
  if (input.gas && state.windLevel > 0 && state.exhaustTimer <= 0) {
    state.exhaustTimer = 0.095;
    const cos = Math.cos(v.angle);
    const sin = Math.sin(v.angle);
    const tailLocalX = -halfBase - 14;
    const tailLocalY = -2;
    state.exhausts.push({
      id: nextUid('ex'),
      worldX: v.worldX + tailLocalX * cos - tailLocalY * sin,
      worldY: v.worldY + tailLocalX * sin + tailLocalY * cos,
      vx: -cos * 55 + (Math.random() - 0.5) * 16,
      vy: -sin * 55 - 12,
      life: 0.38,
      radius: 5.5,
      color: state.stageTime % 0.2 < 0.1 ? '#FACC15' : '#FB923C',
    });
  }
  for (const puff of state.exhausts) {
    puff.worldX += puff.vx * dt;
    puff.worldY += puff.vy * dt;
    puff.radius += dt * 10;
    puff.life -= dt;
  }
  state.exhausts = state.exhausts.filter((e) => e.life > 0);

  // 4. Collect Bottle Caps (25 / 100) & Golden Wind-Up Keys
  for (const item of state.collectibles) {
    if (item.collected) continue;
    item.phase += dt * 4.5;
    if (Math.hypot(item.worldX - v.worldX, item.worldY - v.worldY) <= 38) {
      item.collected = true;
      if (item.kind === 'key') {
        state.windLevel = 100;
        state.lowSpeedTimer = 0;
        state.callouts.push({
          id: nextUid('call'),
          worldX: v.worldX,
          worldY: v.worldY - 58,
          text: 'WOUND UP!',
          color: '#FACC15',
          life: 1.25,
        });
        events.push('key');
      } else {
        const val = item.kind === 'cap100' ? 100 : 25;
        state.capsThisRun += val;
        state.callouts.push({
          id: nextUid('call'),
          worldX: item.worldX,
          worldY: item.worldY - 22,
          text: `+${val}`,
          color: '#FFFFFF',
          life: 0.85,
        });
        events.push('cap');
      }
    }
  }

  // 5. Update Distance & 100m Milestone Celebrations
  const curMetres = Math.max(0, Math.floor((v.worldX - START_OFFSET_X) / PX_PER_METRE));
  state.distanceM = Math.max(state.distanceM, curMetres);
  state.bestDistanceM = Math.max(state.bestDistanceM, state.distanceM);

  if (state.distanceM >= state.nextMilestoneM) {
    state.milestoneBanner = `${state.nextMilestoneM} METRES!`;
    state.milestoneBannerTimer = 1.65;
    state.nextMilestoneM += 100;
    events.push('milestone');
  }

  // 6. Check Out-of-Wind Condition
  if (state.windLevel <= 0 && v.grounded && Math.abs(v.vx) < 28) {
    state.lowSpeedTimer += dt;
    if (state.lowSpeedTimer >= 0.75) {
      state.status = 'bonking';
      state.failReason = 'wind';
      state.settleTimer = 1.0;
      state.callouts.push({
        id: nextUid('call'),
        worldX: v.worldX,
        worldY: v.worldY - 48,
        text: 'OUT OF WIND!',
        color: '#F87171',
        life: 1.1,
      });
      events.push('outOfWind');
    }
  } else {
    state.lowSpeedTimer = 0;
  }

  // 7. Update Callouts & Chase Camera + Stream Procedural Track Ahead
  for (const c of state.callouts) {
    c.worldY -= 26 * dt;
    c.life -= dt;
  }
  state.callouts = state.callouts.filter((c) => c.life > 0);

  const lookAhead = Math.max(0, v.vx * 0.22);
  const targetCamX = v.worldX - state.screenWidth * 0.34 + lookAhead;
  const targetCamY = v.worldY - state.screenHeight * 0.56;
  state.cameraX += (targetCamX - state.cameraX) * Math.min(1, dt * 8);
  state.cameraY += (targetCamY - state.cameraY) * Math.min(1, dt * 5.2);

  // Prune passed collectibles/props cleanly and extend ahead
  state.collectibles = state.collectibles.filter(
    (c) => !c.collected && c.worldX > state.cameraX - 240
  );
  state.props = state.props.filter((p) => p.worldX > state.cameraX - 260);
  if (state.generatedUpToX < v.worldX + state.screenWidth * 2.2) {
    generateTrackAhead(state, v.worldX + state.screenWidth * 2.8);
  }

  return { state, events };
}
