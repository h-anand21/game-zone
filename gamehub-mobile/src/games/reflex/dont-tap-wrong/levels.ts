// ============================================================
// Fun Race 3D — Parametric 3D Spline Course & Obstacle Builder
// Generates U-turn skull spinners, vertical climbing towers with
// green crushers, trapeze cannon gaps, pink striped arcs,
// blue bumper turntables, speed pads & swinging lifebuoy rings.
// ============================================================

import type {
  CourseSample,
  OceanThemeId,
  ParkourObstacle,
  RaceCourseBlueprint,
  TrackSurfaceMode,
} from './types';

export const SAMPLE_STEP_WORLD = 20;

function createPrng(seed: number) {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getOceanThemeForStage(
  stageNumber: number,
  pinned: OceanThemeId | 'auto'
): OceanThemeId {
  if (pinned !== 'auto') return pinned;
  const order: OceanThemeId[] = [
    'tropical_cyan',
    'sunset_coral',
    'twilight_lagoon',
    'candy_sky',
  ];
  return order[(Math.max(1, stageNumber) - 1) % order.length];
}

interface BuilderCursor {
  x: number;
  y: number;
  z: number;
  yaw: number;
  s: number;
  checkpointS: number;
  samples: CourseSample[];
  obstacles: ParkourObstacle[];
}

function pushSample(
  cur: BuilderCursor,
  tx: number,
  ty: number,
  tz: number,
  yaw: number,
  mode: TrackSurfaceMode,
  halfWidth = 38
): void {
  // Right lateral axis orthogonal to horizontal heading
  const rx = Math.cos(yaw);
  const ry = 0;
  const rz = -Math.sin(yaw);
  // Normal = cross(right, tangent)Wait: cross((cos,0,-sin), (sin,0,cos)) = (0, -cos^2 - sin^2, 0)?
  // Let's compute outward Up normal cleanly: for horizontal forward=(sinY,0,cosY), right=(cosY,0,-sinY):
  // cross(forward, right) => nx = 0, ny = sinY*(-sinY) - cosY*cosY = -1 (need cross(right, forward) -> ny = +1!)
  // Wait: rx*tz - rz*tx = cosY*cosY - (-sinY)*sinY = +1! So ny = rx*tz - rz*tx!
  const nx = ry * tz - rz * ty;
  const ny = rz * tx - rx * tz;
  const nz = rx * ty - ry * tx;

  cur.samples.push({
    s: cur.s,
    x: cur.x,
    y: cur.y,
    z: cur.z,
    tx,
    ty,
    tz,
    rx,
    ry,
    rz,
    nx,
    ny,
    nz,
    yaw,
    halfWidth,
    mode,
    stripeIndex: Math.floor(cur.s / 24) % 2,
    checkpointS: cur.checkpointS,
  });
}

function appendStraight(
  cur: BuilderCursor,
  length: number,
  mode: TrackSurfaceMode = 'flat',
  halfWidth = 38,
  setCheckpointStart = false
): number {
  if (setCheckpointStart) cur.checkpointS = cur.s;
  const startS = cur.s;
  const steps = Math.max(2, Math.round(length / SAMPLE_STEP_WORLD));
  const stepLen = length / steps;
  const tx = Math.sin(cur.yaw);
  const tz = Math.cos(cur.yaw);

  for (let i = 0; i < steps; i++) {
    cur.s += stepLen;
    cur.x += tx * stepLen;
    cur.z += tz * stepLen;
    pushSample(cur, tx, 0, tz, cur.yaw, mode, halfWidth);
  }
  return startS;
}

function appendTurn(
  cur: BuilderCursor,
  deltaYaw: number,
  radius = 138,
  mode: TrackSurfaceMode = 'flat'
): number {
  const startS = cur.s;
  const arcLen = Math.abs(deltaYaw) * radius;
  const steps = Math.max(6, Math.round(arcLen / SAMPLE_STEP_WORLD));
  const stepLen = arcLen / steps;
  const dYaw = deltaYaw / steps;

  for (let i = 0; i < steps; i++) {
    cur.yaw += dYaw;
    const tx = Math.sin(cur.yaw);
    const tz = Math.cos(cur.yaw);
    cur.s += stepLen;
    cur.x += tx * stepLen;
    cur.z += tz * stepLen;
    pushSample(cur, tx, 0, tz, cur.yaw, mode, 38);
  }
  return startS;
}

function appendClimbWall(cur: BuilderCursor, height = 180): number {
  const startS = cur.s;
  const steps = Math.max(6, Math.round(height / SAMPLE_STEP_WORLD));
  const stepLen = height / steps;
  for (let i = 0; i < steps; i++) {
    cur.s += stepLen;
    cur.y += stepLen;
    // Slight forward lean (tz=0.14, ty=0.99) so vertical wall ladder + crushers look cleanly 3D
    const ty = 0.99;
    const tz = 0.14;
    const fx = Math.sin(cur.yaw) * tz;
    const fz = Math.cos(cur.yaw) * tz;
    cur.x += fx * stepLen;
    cur.z += fz * stepLen;
    pushSample(cur, fx, ty, fz, cur.yaw, 'climb', 38);
  }
  return startS;
}

function appendTrapezeBridge(cur: BuilderCursor, gapLen = 150): number {
  const startS = cur.s;
  const steps = Math.max(6, Math.round(gapLen / SAMPLE_STEP_WORLD));
  const stepLen = gapLen / steps;
  const tx = Math.sin(cur.yaw);
  const tz = Math.cos(cur.yaw);
  for (let i = 0; i < steps; i++) {
    cur.s += stepLen;
    cur.x += tx * stepLen;
    cur.z += tz * stepLen;
    pushSample(cur, tx, 0, tz, cur.yaw, 'trapeze', 30);
  }
  return startS;
}

export function sampleCourseAt(
  samples: CourseSample[],
  sQuery: number
): CourseSample {
  if (samples.length === 0) {
    return {
      s: 0,
      x: 0,
      y: 0,
      z: 0,
      tx: 0,
      ty: 0,
      tz: 1,
      rx: 1,
      ry: 0,
      rz: 0,
      nx: 0,
      ny: 1,
      nz: 0,
      yaw: 0,
      halfWidth: 38,
      mode: 'flat',
      stripeIndex: 0,
      checkpointS: 0,
    };
  }
  const clamped = Math.max(0, Math.min(samples[samples.length - 1].s, sQuery));
  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].s <= clamped) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const span = Math.max(0.0001, b.s - a.s);
  const t = Math.max(0, Math.min(1, (clamped - a.s) / span));
  return {
    s: clamped,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
    tx: a.tx + (b.tx - a.tx) * t,
    ty: a.ty + (b.ty - a.ty) * t,
    tz: a.tz + (b.tz - a.tz) * t,
    rx: a.rx + (b.rx - a.rx) * t,
    ry: 0,
    rz: a.rz + (b.rz - a.rz) * t,
    nx: a.nx + (b.nx - a.nx) * t,
    ny: a.ny + (b.ny - a.ny) * t,
    nz: a.nz + (b.nz - a.nz) * t,
    yaw: a.yaw + (b.yaw - a.yaw) * t,
    halfWidth: a.halfWidth + (b.halfWidth - a.halfWidth) * t,
    mode: t < 0.5 ? a.mode : b.mode,
    stripeIndex: a.stripeIndex,
    checkpointS: a.checkpointS,
  };
}

function addObstacleAt(
  cur: BuilderCursor,
  id: string,
  kind: ParkourObstacle['kind'],
  sCenter: number,
  sHalfSpan: number,
  speed: number,
  phase = 0,
  sideSign: -1 | 0 | 1 = 0
): void {
  const samp = sampleCourseAt(cur.samples, sCenter);
  cur.obstacles.push({
    id,
    kind,
    sCenter,
    sHalfSpan,
    sideSign,
    speed,
    phase,
    worldX: samp.x,
    worldY: samp.y,
    worldZ: samp.z,
    yaw: samp.yaw,
  });
}

/**
 * Generates deterministic endless 3D Parkour racecourses for Stage 1..∞
 */
export function createParkourCourse(
  stageNumber: number,
  pinnedThemeId: OceanThemeId | 'auto' = 'auto'
): RaceCourseBlueprint {
  const cleanStage = Math.max(1, Math.floor(stageNumber));
  const rand = createPrng(cleanStage * 6299 + 41);
  const themeId = getOceanThemeForStage(cleanStage, pinnedThemeId);
  const speedScale = Math.min(1.55, 0.92 + cleanStage * 0.055);

  const cur: BuilderCursor = {
    x: 0,
    y: 36,
    z: 0,
    yaw: 0,
    s: 0,
    checkpointS: 0,
    samples: [],
    obstacles: [],
  };
  pushSample(cur, 0, 0, 1, 0, 'flat', 38);

  if (cleanStage === 1) {
    // Stage 1: Exact Screenshot 1 + 6 blend — Straight start -> Skull Spinner U-Turn -> Boost Pad -> Finish!
    appendStraight(cur, 200, 'flat', 38, true);
    const turnS = appendTurn(cur, -Math.PI, 125, 'flat');
    addObstacleAt(cur, 'obs-1-skull', 'skull_spinner', turnS + 145, 24, 1.55, 0.3, -1);

    const stretch2 = appendStraight(cur, 260, 'flat', 38, true);
    addObstacleAt(cur, 'obs-1-boost', 'boost_pad', stretch2 + 70, 18, 0, 0, 0);
    addObstacleAt(cur, 'obs-1-pink', 'pink_sweeper', stretch2 + 175, 20, 1.75, 0.5, 1);

    appendStraight(cur, 150, 'finish', 42, false);
    return {
      stageNumber: 1,
      themeId,
      totalLength: cur.s,
      samples: cur.samples,
      obstacles: cur.obstacles,
    };
  }

  // Build 4-zone procedural gauntlet from the 5 iconic Fun Race 3D modules
  const zoneCount = Math.min(6, 3 + Math.floor(cleanStage / 2));

  appendStraight(cur, 140, 'flat', 38, true);

  for (let z = 0; z < zoneCount; z++) {
    const pick = (cleanStage + z + Math.floor(rand() * 2)) % 5;

    if (pick === 0) {
      // Zone A: Curved U-Turn or 90-deg corner with Skull Propeller Spinner (Screenshot 1)
      const dir = z % 2 === 0 ? -1 : 1;
      const turnLen = appendTurn(cur, dir * Math.PI * 0.85, 128, 'flat');
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-skull`,
        'skull_spinner',
        turnLen + 125,
        24,
        1.65 * speedScale,
        z * 0.9,
        dir > 0 ? 1 : -1
      );
      const after = appendStraight(cur, 140, 'flat', 38, true);
      if (z % 2 === 1) {
        addObstacleAt(cur, `obs-${cleanStage}-${z}-boost`, 'boost_pad', after + 50, 18, 0);
      }
    } else if (pick === 1) {
      // Zone B: Orange Vertical Climbing Tower + Sliding Green Crushers (Screenshot 2)
      appendStraight(cur, 95, 'flat', 38, true);
      const climbS = appendClimbWall(cur, 175);
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-cr1`,
        'climb_crusher',
        climbS + 68,
        18,
        1.9 * speedScale,
        0.2
      );
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-cr2`,
        'climb_crusher',
        climbS + 132,
        18,
        2.15 * speedScale,
        Math.PI
      );
      appendStraight(cur, 120, 'flat', 38, true);
    } else if (pick === 2) {
      // Zone C: Trapeze Monkey-Bar + Twin Festive Cannons (Screenshot 3)
      appendStraight(cur, 95, 'flat', 38, true);
      const trapS = appendTrapezeBridge(cur, 148);
      const landS = appendStraight(cur, 185, 'flat', 38, false);
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-cannon`,
        'trapeze_cannon',
        landS + 75,
        22,
        1.85 * speedScale,
        z * 1.1,
        0
      );
      void trapS;
      appendStraight(cur, 70, 'flat', 38, true);
    } else if (pick === 3) {
      // Zone D: Dual Pink Striped Rotating Sweepers (Screenshot 5)
      const sBase = appendStraight(cur, 280, 'flat', 38, true);
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-pk1`,
        'pink_sweeper',
        sBase + 85,
        21,
        1.8 * speedScale,
        0.2,
        -1
      );
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-pk2`,
        'pink_sweeper',
        sBase + 195,
        21,
        1.95 * speedScale,
        Math.PI * 0.85,
        1
      );
    } else {
      // Zone E: Blue Bumper Turntable + Speed Pad + Lifebuoy Ring (Screenshot 6)
      const ttS = appendStraight(cur, 175, 'turntable', 54, true);
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-tt`,
        'bumper_turntable',
        ttS + 88,
        52,
        1.55 * speedScale,
        0
      );
      const ringS = appendStraight(cur, 210, 'flat', 38, false);
      addObstacleAt(cur, `obs-${cleanStage}-${z}-boost`, 'boost_pad', ringS + 42, 18, 0);
      addObstacleAt(
        cur,
        `obs-${cleanStage}-${z}-ring`,
        'lifebuoy_ring',
        ringS + 140,
        20,
        1.85 * speedScale,
        z * 0.6
      );
    }
  }

  // Final sprint checkered finish runway
  appendStraight(cur, 170, 'finish', 42, false);

  return {
    stageNumber: cleanStage,
    themeId,
    totalLength: cur.s,
    samples: cur.samples,
    obstacles: cur.obstacles,
  };
}
