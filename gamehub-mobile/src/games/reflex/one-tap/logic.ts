// ============================================================
// Rope Bottle Shot — Pure 60fps Pendulum & One-Tap Hitscan
// World origin (0, 0) = dead center of tactical crosshair reticle.
// ============================================================

import {
  computeBottleTransform,
  createPendulumStage,
} from './levels';
import { ROPE_BOTTLE_COLORS } from './themes';
import type {
  GalleryThemeId,
  GlassShardFx,
  PistolSkinId,
  RopeBlitzState,
  RopeFloatingPopup,
  ShellCasingFx,
  SwingingBottle,
} from './types';

let fxCounter = 1;
function nextFxId(prefix: string): string {
  fxCounter += 1;
  return `${prefix}-${fxCounter}`;
}

export function createRopeBlitzState(
  stageNumber: number,
  skinId: PistolSkinId = 'matte_tactical',
  pinnedThemeId: GalleryThemeId | 'auto' = 'auto'
): RopeBlitzState {
  const bp = createPendulumStage(stageNumber, pinnedThemeId);
  return {
    stageNumber: bp.stageNumber,
    status: 'playing',
    themeId: bp.themeId,
    skinId,

    ammoRemaining: bp.ammo,
    initialAmmo: bp.ammo,
    bottles: bp.bottles,
    requiredHits: bp.requiredHits,
    hitsScored: 0,
    shotsFired: 0,
    shotsConnected: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    coinsEarnedThisStage: 0,

    elapsedMs: 0,
    recoil: 0,
    muzzleFlashMs: 0,
    hitMarkerMs: 0,
    hitMarkerCritical: false,
    shakeMs: 0,

    shards: [],
    casings: [],
    popups: [],
  };
}

function buildBottleShards(bottle: SwingingBottle, count: number): GlassShardFx[] {
  const pal = ROPE_BOTTLE_COLORS[bottle.kind] || ROPE_BOTTLE_COLORS.crimson;
  const out: GlassShardFx[] = [];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (i % 3) * 0.2;
    const spd = 115 + (i % 4) * 38;
    out.push({
      id: nextFxId('rsh'),
      x: bottle.x + Math.cos(a) * 6,
      y: bottle.y + Math.sin(a) * 10,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 95,
      rot: a,
      vRot: (i % 2 === 0 ? 1 : -1) * (5 + (i % 3) * 2.5),
      size: 5.5 + (i % 3) * 2,
      color: pal.shards[i % pal.shards.length],
      ageMs: 0,
    });
  }
  return out;
}

export function isReticleHittingBottle(bottle: SwingingBottle): {
  hit: boolean;
  bullseye: boolean;
} {
  if (!bottle.alive) return { hit: false, bullseye: false };
  const sinA = Math.sin(bottle.angle);
  const cosA = Math.cos(bottle.angle);
  const dx = -bottle.x;
  const dy = -bottle.y;

  const localX = Math.abs(dx * cosA - dy * sinA);
  const localY = Math.abs(dx * sinA + dy * cosA);

  const hit = localX <= bottle.hitHalfW && localY <= bottle.bottleHalfH + 4;
  const bullseye = hit && localX <= 6.5 && localY <= 15;
  return { hit, bullseye };
}

export interface RopeShotOutcome {
  nextState: RopeBlitzState;
  hitAny: boolean;
  shatteredCount: number;
  crackedArmor: boolean;
  hitDecoy: boolean;
  bullseye: boolean;
  wonStage: boolean;
  outOfAmmo: boolean;
}

/**
 * Fires 1 pistol bullet at fixed crosshair reticle (0, 0)
 */
export function firePistolShot(state: RopeBlitzState): RopeShotOutcome {
  if (state.status !== 'playing' || state.ammoRemaining <= 0) {
    return {
      nextState: state,
      hitAny: false,
      shatteredCount: 0,
      crackedArmor: false,
      hitDecoy: false,
      bullseye: false,
      wonStage: false,
      outOfAmmo: state.ammoRemaining <= 0,
    };
  }

  let nextAmmo = state.ammoRemaining - 1;
  const updatedBottles = state.bottles.map((b) => ({ ...b }));
  const nextShards: GlassShardFx[] = [...state.shards];
  const nextPopups: RopeFloatingPopup[] = [...state.popups];

  // Eject brass shell casing rightward
  const casing: ShellCasingFx = {
    id: nextFxId('cas'),
    x: 24,
    y: 120,
    vx: 135 + (state.shotsFired % 3) * 18,
    vy: -145 - (state.shotsFired % 2) * 20,
    rot: 0,
    vRot: 14,
    ageMs: 0,
  };
  const nextCasings = [...state.casings, casing];

  const matchedValidIndices: number[] = [];
  const matchedDecoyIndices: number[] = [];
  let anyBullseye = false;

  for (let i = 0; i < updatedBottles.length; i++) {
    const res = isReticleHittingBottle(updatedBottles[i]);
    if (!res.hit) continue;
    if (res.bullseye) anyBullseye = true;
    if (updatedBottles[i].kind === 'decoy') {
      matchedDecoyIndices.push(i);
    } else {
      matchedValidIndices.push(i);
    }
  }

  // Miss branch
  if (matchedValidIndices.length === 0 && matchedDecoyIndices.length === 0) {
    nextPopups.push({
      id: nextFxId('pop'),
      x: 0,
      y: -16,
      text: 'MISS',
      color: '#94A3B8',
      ageMs: 0,
    });
    const outOfAmmo = nextAmmo <= 0;
    return {
      nextState: {
        ...state,
        status: outOfAmmo ? 'lost' : 'playing',
        ammoRemaining: nextAmmo,
        shotsFired: state.shotsFired + 1,
        streak: 0,
        recoil: 1,
        muzzleFlashMs: 70,
        casings: nextCasings,
        popups: nextPopups,
      },
      hitAny: false,
      shatteredCount: 0,
      crackedArmor: false,
      hitDecoy: false,
      bullseye: false,
      wonStage: false,
      outOfAmmo,
    };
  }

  let hitDecoy = false;
  if (matchedDecoyIndices.length > 0) {
    hitDecoy = true;
    for (const idx of matchedDecoyIndices) {
      const dec = updatedBottles[idx];
      dec.alive = false;
      dec.hp = 0;
      dec.ropeDropProgress = 0.01;
      nextShards.push(...buildBottleShards(dec, 7));
      nextPopups.push({
        id: nextFxId('pop'),
        x: dec.x,
        y: dec.y - 14,
        text: '-2 AMMO TRAP!',
        color: '#EF4444',
        ageMs: 0,
      });
    }
    nextAmmo = Math.max(0, nextAmmo - 2);
  }

  let shatteredCount = 0;
  let crackedArmor = false;
  let gainedScore = 0;
  let gainedCoins = 0;

  const nextStreak = hitDecoy ? 0 : state.streak + (matchedValidIndices.length > 0 ? 1 : 0);
  const nextBestStreak = Math.max(state.bestStreak, nextStreak);
  const mult = 1 + Math.min(3, Math.floor(nextStreak / 3) * 0.5);

  for (const idx of matchedValidIndices) {
    const b = updatedBottles[idx];
    b.hp -= 1;

    if (b.hp > 0) {
      b.cracked = true;
      crackedArmor = true;
      gainedScore += 60;
      nextShards.push(...buildBottleShards(b, 4));
      nextPopups.push({
        id: nextFxId('pop'),
        x: b.x,
        y: b.y - 16,
        text: 'CRACKED!',
        color: '#86EFAC',
        ageMs: 0,
      });
    } else {
      b.alive = false;
      b.ropeDropProgress = 0.01;
      shatteredCount += 1;
      nextShards.push(...buildBottleShards(b, 9));

      const base = b.kind === 'gold' ? 220 : b.kind === 'emerald' ? 200 : 120;
      const pts = Math.round((base + (anyBullseye ? 50 : 0)) * mult);
      gainedScore += pts;
      gainedCoins += b.kind === 'gold' ? 3 : anyBullseye ? 2 : 1;

      if (b.kind === 'gold') {
        nextAmmo += 1;
        nextPopups.push({
          id: nextFxId('pop'),
          x: b.x,
          y: b.y - 18,
          text: `+${pts} +1 AMMO!`,
          color: '#FACC15',
          ageMs: 0,
        });
      } else {
        nextPopups.push({
          id: nextFxId('pop'),
          x: b.x,
          y: b.y - 16,
          text: anyBullseye ? `DEADSHOT +${pts}` : `+${pts}`,
          color: anyBullseye ? '#FCA5A5' : '#FFFFFF',
          ageMs: 0,
        });
      }
    }
  }

  // Collateral multi-bottle bonus with 1 bullet
  if (shatteredCount >= 2) {
    gainedScore += 160;
    gainedCoins += 3;
    nextPopups.push({
      id: nextFxId('pop'),
      x: 0,
      y: -48,
      text: `${shatteredCount}× COLLATERAL!`,
      color: '#FDE047',
      ageMs: 0,
    });
  }

  const nextHitsScored = state.hitsScored + shatteredCount;
  const wonStage = nextHitsScored >= state.requiredHits;
  const outOfAmmo = !wonStage && nextAmmo <= 0;

  if (wonStage) {
    gainedScore += nextAmmo * 60;
    gainedCoins += 10 + Math.min(20, state.stageNumber * 2);
  }

  return {
    nextState: {
      ...state,
      status: wonStage ? 'won' : outOfAmmo ? 'lost' : 'playing',
      ammoRemaining: nextAmmo,
      hitsScored: nextHitsScored,
      shotsFired: state.shotsFired + 1,
      shotsConnected:
        state.shotsConnected + (matchedValidIndices.length > 0 ? 1 : 0),
      streak: nextStreak,
      bestStreak: nextBestStreak,
      score: state.score + gainedScore,
      coinsEarnedThisStage: state.coinsEarnedThisStage + gainedCoins,
      recoil: 1,
      muzzleFlashMs: 75,
      hitMarkerMs: matchedValidIndices.length > 0 ? 170 : 0,
      hitMarkerCritical: anyBullseye || shatteredCount >= 2,
      shakeMs: hitDecoy ? 220 : shatteredCount > 0 ? 60 : 0,
      bottles: updatedBottles,
      shards: nextShards,
      casings: nextCasings,
      popups: nextPopups,
    },
    hitAny: matchedValidIndices.length > 0 || hitDecoy,
    shatteredCount,
    crackedArmor,
    hitDecoy,
    bullseye: anyBullseye,
    wonStage,
    outOfAmmo,
  };
}

/**
 * Steps 60fps rope pendulum arcs, recoil decay, severed rope recoil & shards
 */
export function stepRopePhysics(
  state: RopeBlitzState,
  dtMs: number
): RopeBlitzState {
  if (state.status !== 'playing' && state.shards.length === 0 && state.recoil <= 0) {
    return state;
  }

  const clampedDt = Math.min(48, Math.max(4, dtMs));
  const dtSec = clampedDt / 1000;
  const nextElapsed = state.elapsedMs + clampedDt;
  const tSec = nextElapsed / 1000;

  const bottles = state.bottles.map((b) => {
    const tr = computeBottleTransform(
      b.restAngle,
      b.ropeLength,
      b.bottleHalfH,
      b.swingAmp,
      b.swingFreq,
      b.phaseOffset,
      tSec
    );
    const nextDrop =
      !b.alive && b.ropeDropProgress < 1
        ? Math.min(1, b.ropeDropProgress + dtSec * 3.8)
        : b.ropeDropProgress;
    return {
      ...b,
      angle: tr.angle,
      knotX: tr.knotX,
      knotY: tr.knotY,
      x: tr.x,
      y: tr.y,
      ropeDropProgress: nextDrop,
    };
  });

  const shards: GlassShardFx[] = [];
  for (let i = 0; i < state.shards.length; i++) {
    const sh = state.shards[i];
    const nextAge = sh.ageMs + clampedDt;
    if (nextAge < 700) {
      shards.push({
        ...sh,
        x: sh.x + sh.vx * dtSec,
        y: sh.y + sh.vy * dtSec,
        vy: sh.vy + 460 * dtSec,
        rot: sh.rot + sh.vRot * dtSec,
        ageMs: nextAge,
      });
    }
  }

  const casings: ShellCasingFx[] = [];
  for (let i = 0; i < state.casings.length; i++) {
    const c = state.casings[i];
    const nextAge = c.ageMs + clampedDt;
    if (nextAge < 600) {
      casings.push({
        ...c,
        x: c.x + c.vx * dtSec,
        y: c.y + c.vy * dtSec,
        vy: c.vy + 520 * dtSec,
        rot: c.rot + c.vRot * dtSec,
        ageMs: nextAge,
      });
    }
  }

  const popups: RopeFloatingPopup[] = [];
  for (let i = 0; i < state.popups.length; i++) {
    const p = state.popups[i];
    const nextAge = p.ageMs + clampedDt;
    if (nextAge < 700) {
      popups.push({ ...p, ageMs: nextAge });
    }
  }

  return {
    ...state,
    elapsedMs: nextElapsed,
    recoil: Math.max(0, state.recoil - dtSec * 6.8),
    muzzleFlashMs: Math.max(0, state.muzzleFlashMs - clampedDt),
    hitMarkerMs: Math.max(0, state.hitMarkerMs - clampedDt),
    shakeMs: Math.max(0, state.shakeMs - clampedDt),
    bottles,
    shards,
    casings,
    popups,
  };
}
