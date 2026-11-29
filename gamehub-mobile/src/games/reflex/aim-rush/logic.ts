// ============================================================
// Bottle Shoot Blitz — Pure 60fps Hitscan & Shatter Physics
// ============================================================

import { createStageBlueprint } from './levels';
import { BOTTLE_PALETTES } from './themes';
import type {
  BlitzFloatingPopup,
  BlitzGameState,
  BottleTarget,
  GlassShardParticle,
  RangeThemeId,
  RifleSkinId,
} from './types';

let fxSeq = 1;
function nextFxId(prefix: string): string {
  fxSeq += 1;
  return `${prefix}-${fxSeq}`;
}

export function createBlitzGameState(
  stageNumber: number,
  skinId: RifleSkinId = 'walnut_crimson',
  pinnedThemeId: RangeThemeId | 'auto' = 'auto'
): BlitzGameState {
  const bp = createStageBlueprint(stageNumber, pinnedThemeId);
  return {
    stageNumber: bp.stageNumber,
    status: 'playing',
    themeId: bp.themeId,
    skinId,

    // Frame center bottle slightly left inside scope on load (matches screenshots)
    aimX: bp.stageNumber === 1 ? -22 : 0,
    aimY: 4,
    swayX: 0,
    swayY: 0,
    panBoundsX: bp.panBoundsX,
    panBoundsY: bp.panBoundsY,
    swayAmp: bp.swayAmp,
    isDraggingAim: false,

    recoil: 0,
    muzzleFlashMs: 0,
    hitMarkerMs: 0,
    hitMarkerCritical: false,
    shakeMs: 0,
    elapsedMs: 0,
    timeRemainingMs: bp.timeLimitMs,
    timeLimitMs: bp.timeLimitMs,

    shelves: bp.shelves,
    bottles: bp.bottles,
    requiredHits: bp.requiredHits,
    hitsScored: 0,
    shotsFired: 0,
    shotsConnected: 0,
    streak: 0,
    bestStreakThisStage: 0,
    score: 0,
    coinsEarnedThisStage: 0,

    shards: [],
    popups: [],
  };
}

export function applyAimPan(
  state: BlitzGameState,
  deltaX: number,
  deltaY: number,
  isDragging = true
): BlitzGameState {
  if (state.status !== 'playing') return state;
  const nextX = Math.max(-state.panBoundsX, Math.min(state.panBoundsX, state.aimX + deltaX));
  const nextY = Math.max(-state.panBoundsY, Math.min(state.panBoundsY, state.aimY + deltaY));
  return {
    ...state,
    aimX: nextX,
    aimY: nextY,
    isDraggingAim: isDragging,
  };
}

function createGlassShatterBurst(
  bottle: BottleTarget,
  count: number,
  isBlast = false
): GlassShardParticle[] {
  const palette = BOTTLE_PALETTES[bottle.kind] || BOTTLE_PALETTES.crimson;
  const centerY = bottle.yBase - bottle.height * 0.48;
  const shards: GlassShardParticle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.22;
    const speed = (isBlast ? 190 : 120) + (i % 4) * 38;
    shards.push({
      id: nextFxId('sh'),
      x: bottle.x + Math.cos(angle) * 6,
      y: centerY + Math.sin(angle) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (isBlast ? 140 : 110),
      rot: angle,
      vRot: (i % 2 === 0 ? 1 : -1) * (5 + (i % 4) * 2.5),
      size: (isBlast ? 7.5 : 5.5) + (i % 3) * 2.2,
      color: palette.shardColors[i % palette.shardColors.length],
      ageMs: 0,
    });
  }
  return shards;
}

export interface ShotOutcome {
  nextState: BlitzGameState;
  hitBottle: boolean;
  shattered: boolean;
  bullseye: boolean;
  crackedArmor: boolean;
  nitroTriggered: boolean;
  hitDecoy: boolean;
  wonStage: boolean;
}

/**
 * Resolves a single sniper trigger pull against current effective scope center
 */
export function fireSniperShot(state: BlitzGameState): ShotOutcome {
  if (state.status !== 'playing') {
    return {
      nextState: state,
      hitBottle: false,
      shattered: false,
      bullseye: false,
      crackedArmor: false,
      nitroTriggered: false,
      hitDecoy: false,
      wonStage: false,
    };
  }

  const shotX = state.aimX + state.swayX;
  const shotY = state.aimY + state.swayY;

  // Locate closest living bottle overlapping sniper center dot
  let targetIdx = -1;
  let bestDist = Infinity;

  for (let i = 0; i < state.bottles.length; i++) {
    const b = state.bottles[i];
    if (!b.alive) continue;
    const dx = Math.abs(shotX - b.x);
    if (dx > b.hitHalfWidth) continue;
    const topY = b.yBase - b.height - 6;
    const botY = b.yBase + 6;
    if (shotY >= topY && shotY <= botY) {
      const centerDist = Math.hypot(shotX - b.x, shotY - (b.yBase - b.height * 0.5));
      if (centerDist < bestDist) {
        bestDist = centerDist;
        targetIdx = i;
      }
    }
  }

  const nextPopups: BlitzFloatingPopup[] = [...state.popups];
  const nextShards: GlassShardParticle[] = [...state.shards];

  // Miss branch
  if (targetIdx === -1) {
    nextPopups.push({
      id: nextFxId('pop'),
      x: shotX,
      y: shotY - 12,
      text: 'MISS',
      color: '#CBD5E1',
      ageMs: 0,
    });
    return {
      nextState: {
        ...state,
        recoil: 1,
        muzzleFlashMs: 75,
        shotsFired: state.shotsFired + 1,
        streak: 0,
        popups: nextPopups,
      },
      hitBottle: false,
      shattered: false,
      bullseye: false,
      crackedArmor: false,
      nitroTriggered: false,
      hitDecoy: false,
      wonStage: false,
    };
  }

  const updatedBottles = state.bottles.map((b) => ({ ...b }));
  const hitTarget = updatedBottles[targetIdx];

  // Decoy hazard branch (-3s penalty)
  if (hitTarget.kind === 'decoy') {
    hitTarget.alive = false;
    hitTarget.hp = 0;
    nextShards.push(...createGlassShatterBurst(hitTarget, 8, false));
    nextPopups.push({
      id: nextFxId('pop'),
      x: hitTarget.x,
      y: hitTarget.yBase - hitTarget.height - 8,
      text: '-3S TRAP!',
      color: '#EF4444',
      ageMs: 0,
    });
    const penalizedTime = Math.max(0, state.timeRemainingMs - 3000);
    return {
      nextState: {
        ...state,
        status: penalizedTime <= 0 ? 'lost' : 'playing',
        recoil: 1,
        muzzleFlashMs: 75,
        shakeMs: 220,
        shotsFired: state.shotsFired + 1,
        streak: 0,
        timeRemainingMs: penalizedTime,
        bottles: updatedBottles,
        shards: nextShards,
        popups: nextPopups,
      },
      hitBottle: true,
      shattered: true,
      bullseye: false,
      crackedArmor: false,
      nitroTriggered: false,
      hitDecoy: true,
      wonStage: false,
    };
  }

  // Valid target hit
  hitTarget.hp -= 1;
  const nextStreak = state.streak + 1;
  const nextBestStreak = Math.max(state.bestStreakThisStage, nextStreak);

  // Armored Emerald Bottle hit 1 (cracks)
  if (hitTarget.hp > 0) {
    hitTarget.cracked = true;
    nextShards.push(...createGlassShatterBurst(hitTarget, 4, false));
    nextPopups.push({
      id: nextFxId('pop'),
      x: hitTarget.x,
      y: hitTarget.yBase - hitTarget.height - 6,
      text: '+50 CRACKED!',
      color: '#86EFAC',
      ageMs: 0,
    });
    return {
      nextState: {
        ...state,
        recoil: 1,
        muzzleFlashMs: 75,
        hitMarkerMs: 140,
        hitMarkerCritical: false,
        shotsFired: state.shotsFired + 1,
        shotsConnected: state.shotsConnected + 1,
        streak: nextStreak,
        bestStreakThisStage: nextBestStreak,
        score: state.score + 50,
        bottles: updatedBottles,
        shards: nextShards,
        popups: nextPopups,
      },
      hitBottle: true,
      shattered: false,
      bullseye: false,
      crackedArmor: true,
      nitroTriggered: false,
      hitDecoy: false,
      wonStage: false,
    };
  }

  // Lethal shatter!
  const bullseye =
    Math.abs(shotX - hitTarget.x) <= 7.5 &&
    Math.abs(shotY - (hitTarget.yBase - hitTarget.height * 0.52)) <= 16;

  const mult = 1 + Math.min(3, Math.floor(nextStreak / 3) * 0.5);

  const scoreForKind = (k: BottleTarget['kind']): number => {
    switch (k) {
      case 'gold':
        return 250;
      case 'emerald':
        return 220;
      case 'nitro':
        return 160;
      default:
        return 100;
    }
  };

  let gainedScore = Math.round((scoreForKind(hitTarget.kind) + (bullseye ? 50 : 0)) * mult);
  let gainedCoins = hitTarget.kind === 'gold' ? 3 : bullseye ? 2 : 1;
  let timeAddedMs = hitTarget.kind === 'gold' ? 3000 : 0;
  let hitsDelta = 1;
  let nitroTriggered = false;

  hitTarget.alive = false;
  nextShards.push(...createGlassShatterBurst(hitTarget, 9, hitTarget.kind === 'nitro'));

  const mainLabel =
    hitTarget.kind === 'gold'
      ? `+${gainedScore} +3S!`
      : bullseye
      ? `BULLSEYE +${gainedScore}!`
      : nextStreak >= 3
      ? `${nextStreak}× +${gainedScore}`
      : `+${gainedScore}`;

  nextPopups.push({
    id: nextFxId('pop'),
    x: hitTarget.x,
    y: hitTarget.yBase - hitTarget.height - 8,
    text: mainLabel,
    color: hitTarget.kind === 'gold' ? '#FACC15' : bullseye ? '#FCA5A5' : '#FFFFFF',
    ageMs: 0,
  });

  // Chain explosion if Nitro Canister smashed
  if (hitTarget.kind === 'nitro') {
    nitroTriggered = true;
    const queue: BottleTarget[] = [hitTarget];
    const visited = new Set<string>([hitTarget.id]);

    while (queue.length > 0) {
      const src = queue.shift()!;
      for (let i = 0; i < updatedBottles.length; i++) {
        const other = updatedBottles[i];
        if (!other.alive || visited.has(other.id) || other.kind === 'decoy') continue;
        const dist = Math.hypot(other.x - src.x, other.yBase - src.yBase);
        if (dist <= 135) {
          visited.add(other.id);
          other.alive = false;
          other.hp = 0;
          hitsDelta += 1;
          gainedScore += 120;
          gainedCoins += 1;
          if (other.kind === 'gold') timeAddedMs += 2000;
          nextShards.push(...createGlassShatterBurst(other, 7, true));
          nextPopups.push({
            id: nextFxId('pop'),
            x: other.x,
            y: other.yBase - other.height - 10,
            text: 'BOOM! +120',
            color: '#FDBA74',
            ageMs: 0,
          });
          if (other.kind === 'nitro') {
            queue.push(other);
          }
        }
      }
    }
  }

  const nextHitsScored = state.hitsScored + hitsDelta;
  const nextTimeRemaining = Math.min(state.timeLimitMs + 6000, state.timeRemainingMs + timeAddedMs);
  const wonStage = nextHitsScored >= state.requiredHits;

  let totalScore = state.score + gainedScore;
  let totalCoins = state.coinsEarnedThisStage + gainedCoins;
  if (wonStage) {
    const clearBonus = Math.ceil(nextTimeRemaining / 1000) * 35;
    const coinClearBonus = 12 + Math.min(20, state.stageNumber * 2);
    totalScore += clearBonus;
    totalCoins += coinClearBonus;
  }

  return {
    nextState: {
      ...state,
      status: wonStage ? 'won' : 'playing',
      recoil: 1,
      muzzleFlashMs: 85,
      hitMarkerMs: 180,
      hitMarkerCritical: bullseye || nitroTriggered,
      shakeMs: nitroTriggered ? 200 : 75,
      shotsFired: state.shotsFired + 1,
      shotsConnected: state.shotsConnected + 1,
      hitsScored: nextHitsScored,
      streak: nextStreak,
      bestStreakThisStage: nextBestStreak,
      timeRemainingMs: nextTimeRemaining,
      score: totalScore,
      coinsEarnedThisStage: totalCoins,
      bottles: updatedBottles,
      shards: nextShards,
      popups: nextPopups,
    },
    hitBottle: true,
    shattered: true,
    bullseye,
    crackedArmor: false,
    nitroTriggered,
    hitDecoy: false,
    wonStage,
  };
}

export interface BlitzTickResult {
  nextState: BlitzGameState;
  timedOut: boolean;
}

/**
 * Advances 60fps range targets, natural sniper breath sway, countdown timer & glass shards
 */
export function stepBlitzPhysics(state: BlitzGameState, dtMs: number): BlitzTickResult {
  if (state.status !== 'playing') {
    return { nextState: state, timedOut: false };
  }

  const clampedDt = Math.min(48, Math.max(4, dtMs));
  const dtSec = clampedDt / 1000;
  const nextElapsed = state.elapsedMs + clampedDt;
  const tSec = nextElapsed / 1000;

  const nextTimeRemaining = Math.max(0, state.timeRemainingMs - clampedDt);
  const timedOut = nextTimeRemaining <= 0;

  // Breath sway softens cleanly while player pans
  const swayScale = state.isDraggingAim ? 0.32 : 1;
  const swayX = Math.sin(tSec * 1.45) * state.swayAmp * swayScale;
  const swayY = Math.sin(tSec * 2.1 + 0.7) * state.swayAmp * 0.55 * swayScale;

  // Decay weapon recoil, flash, hitmarker & shake
  const recoil = Math.max(0, state.recoil - dtSec * 6.5);
  const muzzleFlashMs = Math.max(0, state.muzzleFlashMs - clampedDt);
  const hitMarkerMs = Math.max(0, state.hitMarkerMs - clampedDt);
  const shakeMs = Math.max(0, state.shakeMs - clampedDt);

  // Move gliding / bobbing bottles cleanly
  let bottlesMoved = false;
  for (let i = 0; i < state.bottles.length; i++) {
    if (state.bottles[i].moveAmpX > 0 || state.bottles[i].bobAmpY > 0) {
      bottlesMoved = true;
      break;
    }
  }

  const bottles = bottlesMoved
    ? state.bottles.map((b) => {
        if (!b.alive) return b;
        const nx =
          b.moveAmpX > 0
            ? b.baseX + Math.sin(tSec * b.moveSpeed + b.movePhase) * b.moveAmpX
            : b.baseX;
        const ny =
          b.bobAmpY > 0
            ? b.anchorY + Math.sin(tSec * 2.6 + b.movePhase) * b.bobAmpY
            : b.anchorY;
        return { ...b, x: nx, yBase: ny };
      })
    : state.bottles;

  // Update glass shatter shards & popups
  const shards: GlassShardParticle[] = [];
  for (let i = 0; i < state.shards.length; i++) {
    const sh = state.shards[i];
    const nextAge = sh.ageMs + clampedDt;
    if (nextAge < 680) {
      shards.push({
        ...sh,
        x: sh.x + sh.vx * dtSec,
        y: sh.y + sh.vy * dtSec,
        vy: sh.vy + 420 * dtSec,
        rot: sh.rot + sh.vRot * dtSec,
        ageMs: nextAge,
      });
    }
  }

  const popups: BlitzFloatingPopup[] = [];
  for (let i = 0; i < state.popups.length; i++) {
    const p = state.popups[i];
    const nextAge = p.ageMs + clampedDt;
    if (nextAge < 700) {
      popups.push({ ...p, ageMs: nextAge });
    }
  }

  return {
    nextState: {
      ...state,
      status: timedOut ? 'lost' : 'playing',
      elapsedMs: nextElapsed,
      timeRemainingMs: nextTimeRemaining,
      swayX,
      swayY,
      recoil,
      muzzleFlashMs,
      hitMarkerMs,
      shakeMs,
      bottles,
      shards,
      popups,
    },
    timedOut,
  };
}
