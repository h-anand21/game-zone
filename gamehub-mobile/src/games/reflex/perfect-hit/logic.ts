// ============================================================
// Helix Jump 3D — Pure Physics, Collision & Smash Engine
// Tuned for crisp 60fps bouncing, gap drops, paint splatters,
// Fireball 3+ Smash mode, shattered wedges & confetti bursts.
// ============================================================

import {
  LAYER_SPACING,
  SECTOR_ANGLE_RAD,
  SECTORS_PER_RING,
  generateHelixLevel,
} from './levels';
import { BALL_SKINS, HELIX_THEMES } from './themes';
import type {
  BallSkinId,
  ConfettiParticle,
  HelixGameState,
  HelixRing,
  HelixSectorType,
  HelixThemeId,
  ShatteredWedge,
} from './types';

export const BALL_RADIUS = 13;
export const GRAVITY = 1580; // px/sec^2
export const BOUNCE_VELOCITY = -515; // Apex = ~84px (< 112px layer spacing)
export const MAX_FALL_VELOCITY = 940;
export const FIREBALL_THRESHOLD = 3;

let fxSeq = 1;
const nextFxId = (prefix: string) => `${prefix}-${fxSeq++}`;

/**
 * Wraps any angle strictly into [0, 2 * Math.PI)
 */
export function normalizePositiveAngle(angle: number): number {
  const twoPi = Math.PI * 2;
  return ((angle % twoPi) + twoPi) % twoPi;
}

/**
 * Returns local ring angle corresponding to front-center ball position (screen PI/2)
 */
export function getLocalAngleUnderBall(towerAngle: number, spinOffset: number): number {
  return normalizePositiveAngle(Math.PI / 2 - (towerAngle + spinOffset));
}

/**
 * Computes which sector type sits directly under the bouncing ball for a ring
 */
export function getSectorUnderBall(
  ring: HelixRing,
  towerAngle: number
): { sectorIndex: number; sectorType: HelixSectorType; localAngle: number } {
  const localAngle = getLocalAngleUnderBall(towerAngle, ring.spinOffset);
  const sectorIndex =
    Math.floor(normalizePositiveAngle(localAngle + 1e-7) / SECTOR_ANGLE_RAD) %
    SECTORS_PER_RING;
  const sectorType = ring.sectors[sectorIndex] || 'safe';
  return { sectorIndex, sectorType, localAngle };
}

/**
 * Initializes playable Helix Jump level state cleanly
 */
export function createHelixGameState(
  levelNumber: number,
  skinId: BallSkinId = 'watermelon',
  pinnedTheme: HelixThemeId | 'auto' = 'auto'
): HelixGameState {
  const cfg = generateHelixLevel(levelNumber, pinnedTheme);

  return {
    levelNumber: cfg.levelNumber,
    themeId: cfg.themeId,
    skinId,
    towerAngle: -SECTOR_ANGLE_RAD * 0.5,
    rings: cfg.rings.map((r) => ({ ...r, sectors: [...r.sectors], decals: [] })),
    totalPassableRings: cfg.totalPassableRings,
    finishY: cfg.finishY,
    ballY: -BALL_RADIUS - 54,
    ballVy: 80,
    cameraY: -120,
    squash: 1,
    comboDrops: 0,
    isFireball: false,
    ringsCleared: 0,
    score: 0,
    coinsEarnedThisRun: 0,
    shatteredWedges: [],
    confetti: [],
    trailDots: [],
    callout: null,
    status: 'playing',
  };
}

/**
 * Rotates tower smoothly from horizontal swipe delta (dx pixels)
 */
export function applyTowerRotation(
  state: HelixGameState,
  deltaRadians: number
): HelixGameState {
  if (state.status !== 'playing') return state;
  return {
    ...state,
    towerAngle: state.towerAngle + deltaRadians,
  };
}

/**
 * Generates radial shattering wedge chunks & hex confetti when a ring breaks apart
 */
function buildRingExplosionEffects(
  ring: HelixRing,
  themeId: HelixThemeId,
  towerAngle: number,
  screenHalfWidth = 175
): { wedges: ShatteredWedge[]; confetti: ConfettiParticle[] } {
  const theme = HELIX_THEMES[themeId] || HELIX_THEMES.watermelon;
  const wedges: ShatteredWedge[] = [];
  const confetti: ConfettiParticle[] = [];

  for (let s = 0; s < ring.sectors.length; s++) {
    const type = ring.sectors[s];
    if (type === 'empty') continue;
    const midAngle = (s + 0.5) * SECTOR_ANGLE_RAD + towerAngle + ring.spinOffset;
    const dirX = Math.cos(midAngle);
    const dirY = Math.sin(midAngle) * 0.35;
    wedges.push({
      id: nextFxId('w'),
      x: dirX * 72,
      y: ring.yWorld + dirY * 26,
      vx: dirX * (150 + (s % 3) * 45),
      vy: -130 + dirY * 90,
      rot: 0,
      vRot: (dirX >= 0 ? 1 : -1) * (2.6 + (s % 4) * 0.7),
      topColor: type === 'danger' ? theme.dangerTop : theme.safeTop,
      sideColor: type === 'danger' ? theme.dangerSide : theme.safeSide,
      ageMs: 0,
    });
  }

  for (let c = 0; c < 12; c++) {
    const a = (Math.PI * 2 * c) / 12;
    const spd = 85 + (c % 4) * 42;
    confetti.push({
      id: nextFxId('cf'),
      x: Math.cos(a) * Math.min(90, screenHalfWidth * 0.45),
      y: ring.yWorld,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd * 0.65 - 110,
      size: 4.5 + (c % 3) * 2,
      color: theme.confettiColors[c % theme.confettiColors.length],
      ageMs: 0,
    });
  }

  return { wedges, confetti };
}

/**
 * Steps 60fps Helix Jump physics, ring crossings, Fireball Smash, decals & confetti
 */
export function stepHelixPhysics(
  prev: HelixGameState,
  dtMs: number
): {
  nextState: HelixGameState;
  bounced: boolean;
  passedRing: boolean;
  smashedFireball: boolean;
  wonLevel: boolean;
  splatted: boolean;
} {
  if (prev.status !== 'playing') {
    return {
      nextState: prev,
      bounced: false,
      passedRing: false,
      smashedFireball: false,
      wonLevel: false,
      splatted: false,
    };
  }

  const dtSec = Math.min(0.04, Math.max(0.004, dtMs / 1000));
  const theme = HELIX_THEMES[prev.themeId] || HELIX_THEMES.watermelon;
  const skin = BALL_SKINS[prev.skinId] || BALL_SKINS.watermelon;
  const splashTint = skin.splashColor || theme.splashColor;

  let bounced = false;
  let passedRing = false;
  let smashedFireball = false;
  let wonLevel = false;
  let splatted = false;

  const rings = prev.rings.map((r) => ({
    ...r,
    spinOffset: r.spinOffset + r.spinSpeed * dtSec,
    decals: [...r.decals],
  }));

  let ballY = prev.ballY;
  let ballVy = Math.min(MAX_FALL_VELOCITY, prev.ballVy + GRAVITY * dtSec);
  const prevBottom = ballY + BALL_RADIUS;
  ballY += ballVy * dtSec;
  const nextBottom = ballY + BALL_RADIUS;

  let squash = Math.min(1, prev.squash + dtSec * 3.8);
  let comboDrops = prev.comboDrops;
  let isFireball = prev.isFireball;
  let ringsCleared = prev.ringsCleared;
  let score = prev.score;
  let coinsEarned = prev.coinsEarnedThisRun;
  let callout = prev.callout
    ? { ...prev.callout, ageMs: prev.callout.ageMs + dtMs }
    : null;
  if (callout && callout.ageMs >= 950) callout = null;

  let status: HelixGameState['status'] = prev.status;

  // Update active visual fragments
  const shatteredWedges = prev.shatteredWedges
    .map((w) => ({
      ...w,
      x: w.x + w.vx * dtSec,
      y: w.y + w.vy * dtSec,
      vy: w.vy + 780 * dtSec,
      rot: w.rot + w.vRot * dtSec,
      ageMs: w.ageMs + dtMs,
    }))
    .filter((w) => w.ageMs < 720);

  const confetti = prev.confetti
    .map((c) => ({
      ...c,
      x: c.x + c.vx * dtSec,
      y: c.y + c.vy * dtSec,
      vy: c.vy + 620 * dtSec,
      ageMs: c.ageMs + dtMs,
    }))
    .filter((c) => c.ageMs < 700);

  const trailDots = prev.trailDots
    .map((t) => ({ ...t, ageMs: t.ageMs + dtMs }))
    .filter((t) => t.ageMs < 360);

  if (ballVy > 140) {
    trailDots.push({
      id: nextFxId('tr'),
      yWorld: ballY - 6,
      dx: (trailDots.length % 3 - 1) * (isFireball ? 6 : 2),
      radius: isFireball ? 11 : 6,
      ageMs: 0,
    });
  }

  // Evaluate downward crossings against tower rings
  if (ballVy > 0) {
    for (const ring of rings) {
      if (ring.passed || ring.shattered) continue;

      if (prevBottom <= ring.yWorld + 10 && nextBottom >= ring.yWorld) {
        const { sectorType, localAngle } = getSectorUnderBall(ring, prev.towerAngle);

        if (sectorType === 'empty') {
          // Dropped cleanly through gap!
          ring.passed = true;
          ring.shattered = true;
          ringsCleared += 1;
          comboDrops += 1;
          passedRing = true;

          if (comboDrops >= FIREBALL_THRESHOLD) {
            isFireball = true;
          }

          const gain = Math.round(10 * Math.max(1, prev.levelNumber * 0.4) * comboDrops);
          score += gain;
          coinsEarned += comboDrops >= 3 ? 3 : 1;

          const fx = buildRingExplosionEffects(ring, prev.themeId, prev.towerAngle);
          shatteredWedges.push(...fx.wedges);
          confetti.push(...fx.confetti);

          if (comboDrops >= 2) {
            callout = {
              id: nextFxId('call'),
              text: isFireball ? 'FIREBALL!' : comboDrops === 2 ? 'GREAT!' : 'AMAZING!',
              bonusPoints: gain,
              ageMs: 0,
            };
          }
          continue;
        }

        // Landed on solid sector ('safe' OR 'danger')
        if (isFireball) {
          // Fireball Super-Smash breaks ANY platform including danger wedges!
          ring.passed = true;
          ring.shattered = true;
          ringsCleared += 1;
          smashedFireball = true;

          const smashGain = Math.round(25 * Math.max(1, prev.levelNumber * 0.5) * Math.max(3, comboDrops));
          score += smashGain;
          coinsEarned += 5;

          const fx = buildRingExplosionEffects(ring, prev.themeId, prev.towerAngle);
          shatteredWedges.push(...fx.wedges);
          confetti.push(...fx.confetti);

          callout = {
            id: nextFxId('call'),
            text: 'AMAZING!',
            bonusPoints: smashGain,
            ageMs: 0,
          };

          ballY = ring.yWorld - BALL_RADIUS;
          ballVy = BOUNCE_VELOCITY * 0.94;
          squash = 0.65;
          comboDrops = 0;
          isFireball = false;
          break;
        }

        if (sectorType === 'danger') {
          ballY = ring.yWorld - BALL_RADIUS;
          ballVy = 0;
          squash = 0.55;
          status = 'lost';
          splatted = true;
          ring.decals.push({
            id: nextFxId('splat'),
            localAngle,
            radialFraction: 0.68,
            size: 15,
            color: splashTint,
          });
          break;
        }

        // Standard Safe Bounce
        ballY = ring.yWorld - BALL_RADIUS;
        ballVy = BOUNCE_VELOCITY;
        squash = 0.68;
        comboDrops = 0;
        isFireball = false;
        bounced = true;
        if (ring.decals.length < 6) {
          ring.decals.push({
            id: nextFxId('dec'),
            localAngle,
            radialFraction: 0.68,
            size: 11,
            color: splashTint,
          });
        }
        break;
      }
    }

    // Check Finish Checkered Platform Victory
    if (status === 'playing' && nextBottom >= prev.finishY) {
      ballY = prev.finishY - BALL_RADIUS;
      ballVy = BOUNCE_VELOCITY * 0.7;
      squash = 0.7;
      status = 'won';
      wonLevel = true;
      ringsCleared = prev.totalPassableRings;
      const winBonus = 100 + prev.levelNumber * 25;
      score += winBonus;
      coinsEarned += 20;
      callout = {
        id: nextFxId('win'),
        text: 'LEVEL CLEARED!',
        bonusPoints: winBonus,
        ageMs: 0,
      };
      const fx = buildRingExplosionEffects(
        {
          index: prev.totalPassableRings,
          yWorld: prev.finishY,
          sectors: Array.from({ length: SECTORS_PER_RING }, () => 'safe'),
          spinOffset: 0,
          spinSpeed: 0,
          passed: true,
          shattered: true,
          decals: [],
        },
        prev.themeId,
        prev.towerAngle
      );
      confetti.push(...fx.confetti);
    }
  }

  // Smooth downward-only camera anchor keeps rings steady while ball hops
  const targetCamY = Math.max(prev.cameraY, ballY - LAYER_SPACING * 1.15);
  const cameraY = prev.cameraY + (targetCamY - prev.cameraY) * Math.min(1, dtSec * 12);

  return {
    nextState: {
      ...prev,
      rings,
      ballY,
      ballVy,
      cameraY,
      squash,
      comboDrops,
      isFireball,
      ringsCleared,
      score,
      coinsEarnedThisRun: coinsEarned,
      shatteredWedges,
      confetti,
      trailDots,
      callout,
      status,
    },
    bounced,
    passedRing,
    smashedFireball,
    wonLevel,
    splatted,
  };
}
