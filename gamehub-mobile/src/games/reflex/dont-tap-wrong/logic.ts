// ============================================================
// Fun Race 3D — 60fps Parkour Physics, AI Bots & Chase Camera
// ============================================================

import { createParkourCourse, sampleCourseAt } from './levels';
import { AI_RIVAL_PRESETS, CHARACTER_SKINS } from './themes';
import type {
  CharacterSkinId,
  FunRaceState,
  OceanThemeId,
  ParkourObstacle,
  RunnerState,
  SplashConfettiParticle,
} from './types';

let pfxSeq = 1;
function nextPfxId(prefix: string): string {
  pfxSeq += 1;
  return `${prefix}-${pfxSeq}`;
}

export function createFunRaceState(
  stageNumber: number,
  playerSkin: CharacterSkinId = 'classic_red',
  pinnedThemeId: OceanThemeId | 'auto' = 'auto'
): FunRaceState {
  const course = createParkourCourse(stageNumber, pinnedThemeId);
  const skinSpec = CHARACTER_SKINS[playerSkin] || CHARACTER_SKINS.classic_red;
  const startSamp = sampleCourseAt(course.samples, 16);

  const runners: RunnerState[] = [
    {
      id: 'player',
      name: 'You',
      isPlayer: true,
      skinId: playerSkin,
      color: skinSpec.headColor,
      accentColor: skinSpec.bodyColor,
      s: 16,
      laneOffset: -4,
      speed: 0,
      baseSpeed: 152,
      boostTimerMs: 0,
      checkpointS: 0,
      knockedOutTimerMs: 0,
      knockVx: 0,
      knockVy: 0,
      knockVz: 0,
      knockDispX: 0,
      knockDispY: 0,
      knockDispZ: 0,
      finished: false,
      finishRank: 0,
      runCycle: 0,
      aiCaution: 1,
      aiReactionOffset: 0,
      isRunningIntent: false,
    },
    ...AI_RIVAL_PRESETS.map((bot) => ({
      id: bot.id,
      name: bot.name,
      isPlayer: false,
      skinId: bot.skinId,
      color: bot.color,
      accentColor: bot.accentColor,
      s: 12,
      laneOffset: bot.laneOffset,
      speed: 0,
      baseSpeed: Math.round(145 * bot.speedScale + Math.min(18, stageNumber * 1.4)),
      boostTimerMs: 0,
      checkpointS: 0,
      knockedOutTimerMs: 0,
      knockVx: 0,
      knockVy: 0,
      knockVz: 0,
      knockDispX: 0,
      knockDispY: 0,
      knockDispZ: 0,
      finished: false,
      finishRank: 0,
      runCycle: Math.random() * 4,
      aiCaution: bot.caution,
      aiReactionOffset: bot.laneOffset * 0.03,
      isRunningIntent: false,
    })),
  ];

  return {
    stageNumber: course.stageNumber,
    status: 'countdown',
    themeId: course.themeId,
    countdownMs: 1600,
    elapsedMs: 0,
    totalLength: course.totalLength,
    samples: course.samples,
    obstacles: course.obstacles,
    runners,
    finishedCount: 0,
    playerHeld: false,
    camX: startSamp.x,
    camY: startSamp.y + 115,
    camZ: startSamp.z - 195,
    camYaw: startSamp.yaw,
    camPitch: 0.43,
    particles: [],
    bannerText: 'READY',
    bannerTimerMs: 1600,
  };
}

/**
 * Computes exact obstacle geometry phase shared identically by collision & 3D SVG renderer
 */
export function evaluateObstacleDanger(
  obs: ParkourObstacle,
  runnerS: number,
  runnerLane: number,
  tSec: number
): boolean {
  if (obs.kind === 'boost_pad') return false;
  if (Math.abs(runnerS - obs.sCenter) > obs.sHalfSpan) return false;

  switch (obs.kind) {
    case 'skull_spinner': {
      // 3 blades rotating on hub beside the track; hits when an arm sweeps perpendicular across lane
      const spin = tSec * obs.speed + obs.phase;
      for (let b = 0; b < 3; b++) {
        const armAngle = spin + (b * Math.PI * 2) / 3;
        const projAlongTrack = Math.abs(Math.sin(armAngle));
        const projIntoTrack = Math.cos(armAngle) * (obs.sideSign <= 0 ? 1 : -1);
        if (projIntoTrack > 0.35 && projAlongTrack < 0.48) {
          return true;
        }
      }
      return false;
    }

    case 'climb_crusher': {
      const cubeX = Math.sin(tSec * obs.speed + obs.phase) * 44;
      return Math.abs(cubeX - runnerLane) < 22;
    }

    case 'trapeze_cannon': {
      const cycle = (((tSec * obs.speed * 0.44 + obs.phase) % 1) + 1) % 1;
      const ballX = -62 + cycle * 124;
      return Math.abs(ballX - runnerLane) < 16;
    }

    case 'pink_sweeper': {
      const arcAngle = tSec * obs.speed + obs.phase;
      const swingFactor = Math.sin(arcAngle);
      return swingFactor > 0.28;
    }

    case 'bumper_turntable': {
      const relS = runnerS - obs.sCenter;
      const spin = tSec * obs.speed + obs.phase;
      for (let p = 0; p < 6; p++) {
        const a = spin + (p * Math.PI) / 3;
        const ringR = p % 2 === 0 ? 34 : 18;
        const px = Math.cos(a) * ringR;
        const ps = Math.sin(a) * ringR;
        if (Math.hypot(px - runnerLane, ps - relS) < 13.5) {
          return true;
        }
      }
      return false;
    }

    case 'lifebuoy_ring': {
      const swingX = Math.sin(tSec * obs.speed + obs.phase) * 42;
      return Math.abs(swingX - runnerLane) < 19;
    }
  }
}

function createWaterSplash(
  x: number,
  y: number,
  z: number,
  isFinishConfetti = false
): SplashConfettiParticle[] {
  const palette = isFinishConfetti
    ? ['#FACC15', '#EF4444', '#22C55E', '#38BDF8', '#EC4899']
    : ['#67E8F9', '#22D3EE', '#FFFFFF', '#06B6D4'];
  const count = isFinishConfetti ? 16 : 9;
  const out: SplashConfettiParticle[] = [];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (i % 3) * 0.15;
    const spd = isFinishConfetti ? 95 + (i % 4) * 28 : 70 + (i % 3) * 24;
    out.push({
      id: nextPfxId('sp'),
      x,
      y: y + 6,
      z,
      vx: Math.cos(a) * spd,
      vy: (isFinishConfetti ? 150 : 120) + (i % 4) * 22,
      vz: Math.sin(a) * spd,
      size: isFinishConfetti ? 5.5 : 4.5,
      color: palette[i % palette.length],
      ageMs: 0,
    });
  }
  return out;
}

function decideAiSprint(
  bot: RunnerState,
  obstacles: ParkourObstacle[],
  tSec: number
): boolean {
  const lookAheadS = bot.s + 26;
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    if (obs.kind === 'boost_pad') continue;
    if (
      lookAheadS >= obs.sCenter - obs.sHalfSpan - 8 &&
      bot.s <= obs.sCenter + obs.sHalfSpan
    ) {
      const dangerNow = evaluateObstacleDanger(
        obs,
        obs.sCenter,
        bot.laneOffset,
        tSec
      );
      const dangerSoon = evaluateObstacleDanger(
        obs,
        obs.sCenter,
        bot.laneOffset,
        tSec + 0.24 * bot.aiCaution
      );
      if (dangerNow || dangerSoon) {
        return false;
      }
    }
  }
  return true;
}

export interface FunRaceTickEvents {
  nextState: FunRaceState;
  playerKnockedOut: boolean;
  playerBoosted: boolean;
  raceJustStarted: boolean;
  playerFinishedRank: number | null;
}

/**
 * Steps 60fps 3D runners, obstacles, AI decisions, splash physics & chase camera
 */
export function stepFunRaceTick(
  state: FunRaceState,
  dtMs: number
): FunRaceTickEvents {
  const clampedDt = Math.min(44, Math.max(6, dtMs));
  const dtSec = clampedDt / 1000;
  const nextElapsed = state.elapsedMs + clampedDt;
  const tSec = nextElapsed / 1000;

  let nextStatus = state.status;
  let nextCountdown = state.countdownMs;
  let raceJustStarted = false;
  let bannerText = state.bannerText;
  let bannerTimerMs = Math.max(0, state.bannerTimerMs - clampedDt);

  if (nextStatus === 'countdown') {
    nextCountdown = Math.max(0, nextCountdown - clampedDt);
    if (nextCountdown <= 0) {
      nextStatus = 'racing';
      raceJustStarted = true;
      bannerText = 'GO!';
      bannerTimerMs = 650;
    } else if (nextCountdown <= 600) {
      bannerText = '1';
    } else if (nextCountdown <= 1150) {
      bannerText = '2';
    } else {
      bannerText = '3';
    }
  } else if (bannerTimerMs <= 0) {
    bannerText = null;
  }

  let finishedCount = state.finishedCount;
  let playerKnockedOut = false;
  let playerBoosted = false;
  let playerFinishedRank: number | null = null;
  const newParticles: SplashConfettiParticle[] = [];

  const updatedRunners = state.runners.map((r) => {
    if (r.finished) {
      return { ...r, runCycle: r.runCycle + dtSec * 4 };
    }

    // Handle airborne water-splash respawn
    if (r.knockedOutTimerMs > 0) {
      const nextKo = Math.max(0, r.knockedOutTimerMs - clampedDt);
      if (nextKo <= 0) {
        return {
          ...r,
          s: Math.max(8, r.checkpointS),
          speed: 0,
          knockedOutTimerMs: 0,
          knockDispX: 0,
          knockDispY: 0,
          knockDispZ: 0,
        };
      }
      return {
        ...r,
        knockedOutTimerMs: nextKo,
        knockVy: r.knockVy - 380 * dtSec,
        knockDispX: r.knockDispX + r.knockVx * dtSec,
        knockDispY: r.knockDispY + r.knockVy * dtSec,
        knockDispZ: r.knockDispZ + r.knockVz * dtSec,
      };
    }

    if (nextStatus === 'countdown') {
      return r;
    }

    const curSamp = sampleCourseAt(state.samples, r.s);
    const wantsRun = r.isPlayer
      ? state.playerHeld || curSamp.mode === 'trapeze'
      : decideAiSprint(r, state.obstacles, tSec) || curSamp.mode === 'trapeze';

    const nextBoostMs = Math.max(0, r.boostTimerMs - clampedDt);
    const modeFactor =
      curSamp.mode === 'climb' ? 0.78 : curSamp.mode === 'trapeze' ? 1.12 : 1.0;
    const boostFactor = nextBoostMs > 0 ? 1.45 : 1.0;
    const targetSpeed = wantsRun ? r.baseSpeed * modeFactor * boostFactor : 0;

    // Fast responsive acceleration & crisp stop braking
    const accelRate = wantsRun ? 14 : 24;
    const nextSpeed = r.speed + (targetSpeed - r.speed) * Math.min(1, dtSec * accelRate);
    const nextS = Math.min(state.totalLength, r.s + nextSpeed * dtSec);
    const nextSamp = sampleCourseAt(state.samples, nextS);

    const checkpointS = Math.max(r.checkpointS, nextSamp.checkpointS);

    // Check boost pads
    let grantedBoostMs = nextBoostMs;
    for (let i = 0; i < state.obstacles.length; i++) {
      const obs = state.obstacles[i];
      if (obs.kind === 'boost_pad' && Math.abs(nextS - obs.sCenter) <= obs.sHalfSpan) {
        if (grantedBoostMs < 350) {
          grantedBoostMs = 1150;
          if (r.isPlayer) {
            playerBoosted = true;
            bannerText = 'SPEED BOOST!';
            bannerTimerMs = 550;
          }
        }
      }
    }

    // Check hazard collisions (only while active on course & before finish line)
    if (nextS < state.totalLength - 35) {
      for (let i = 0; i < state.obstacles.length; i++) {
        const obs = state.obstacles[i];
        if (evaluateObstacleDanger(obs, nextS, r.laneOffset, tSec)) {
          if (r.isPlayer) {
            playerKnockedOut = true;
          }
          const sideOut = r.laneOffset >= 0 ? 1 : -1;
          newParticles.push(...createWaterSplash(nextSamp.x, nextSamp.y, nextSamp.z, false));
          return {
            ...r,
            s: nextS,
            speed: 0,
            boostTimerMs: 0,
            checkpointS,
            knockedOutTimerMs: 760,
            knockVx: nextSamp.rx * sideOut * 115,
            knockVy: 95,
            knockVz: -nextSamp.tz * 55 + nextSamp.rz * sideOut * 115,
            knockDispX: 0,
            knockDispY: 0,
            knockDispZ: 0,
          };
        }
      }
    }

    // Check Finish Line Crossing
    if (nextS >= state.totalLength - 18 && !r.finished) {
      finishedCount += 1;
      const rank = finishedCount;
      if (r.isPlayer) {
        playerFinishedRank = rank;
        nextStatus = rank === 1 ? 'won' : 'lost';
        bannerText = rank === 1 ? '1ST PLACE!' : `${rank}TH PLACE`;
        bannerTimerMs = 1500;
        newParticles.push(
          ...createWaterSplash(nextSamp.x, nextSamp.y + 18, nextSamp.z, true)
        );
      }
      return {
        ...r,
        s: nextS,
        speed: 0,
        boostTimerMs: 0,
        checkpointS,
        finished: true,
        finishRank: rank,
        isRunningIntent: false,
      };
    }

    return {
      ...r,
      s: nextS,
      speed: nextSpeed,
      boostTimerMs: grantedBoostMs,
      checkpointS,
      runCycle: r.runCycle + (nextSpeed > 8 ? dtSec * (nextSpeed / 22) : 0),
      isRunningIntent: wantsRun,
    };
  });

  // Update active water splash & confetti particles
  const particles: SplashConfettiParticle[] = [];
  for (let i = 0; i < state.particles.length; i++) {
    const p = state.particles[i];
    const age = p.ageMs + clampedDt;
    if (age < 780) {
      particles.push({
        ...p,
        x: p.x + p.vx * dtSec,
        y: p.y + p.vy * dtSec,
        z: p.z + p.vz * dtSec,
        vy: p.vy - 360 * dtSec,
        ageMs: age,
      });
    }
  }
  particles.push(...newParticles);

  // Smooth 3D Chase Camera following Player
  const player = updatedRunners[0];
  const pSamp = sampleCourseAt(state.samples, player.s);

  const isClimbing = pSamp.mode === 'climb';
  const targetYaw = pSamp.yaw;
  // Shortest angular interpolation
  let yawDiff = targetYaw - state.camYaw;
  while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
  while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;

  const camYaw = state.camYaw + yawDiff * Math.min(1, dtSec * 4.5);
  const camDist = isClimbing ? 210 : 192;
  const camHeight = isClimbing ? 48 : 118;
  const targetPitch = isClimbing ? 0.14 : 0.44;

  const desiredCamX = pSamp.x - Math.sin(camYaw) * camDist;
  const desiredCamY = pSamp.y + camHeight;
  const desiredCamZ = pSamp.z - Math.cos(camYaw) * camDist;

  const camLerp = Math.min(1, dtSec * 6.5);
  const camX = state.camX + (desiredCamX - state.camX) * camLerp;
  const camY = state.camY + (desiredCamY - state.camY) * camLerp;
  const camZ = state.camZ + (desiredCamZ - state.camZ) * camLerp;
  const camPitch = state.camPitch + (targetPitch - state.camPitch) * camLerp;

  return {
    nextState: {
      ...state,
      status: nextStatus,
      countdownMs: nextCountdown,
      elapsedMs: nextElapsed,
      runners: updatedRunners,
      finishedCount,
      camX,
      camY,
      camZ,
      camYaw,
      camPitch,
      particles,
      bannerText,
      bannerTimerMs,
    },
    playerKnockedOut,
    playerBoosted,
    raceJustStarted,
    playerFinishedRank,
  };
}

export function getPlayerLivePlacement(runners: RunnerState[]): number {
  const player = runners[0];
  if (!player) return 1;
  if (player.finished) return player.finishRank;
  let ahead = 1;
  for (let i = 1; i < runners.length; i++) {
    if (runners[i].finished || runners[i].s > player.s) {
      ahead += 1;
    }
  }
  return ahead;
}
