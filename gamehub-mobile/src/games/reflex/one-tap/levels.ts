// ============================================================
// Rope Bottle Shot — Deterministic Swinging Pendulum Stages
// Stage 1: Exact 8 fanned golden-rope red bottles (0/8, x9 ammo)
// Scaling cleanly to counter-swinging intersections, gold ammo
// refills, armored 2-hit bottles & black trap bottles.
// ============================================================

import type {
  GalleryThemeId,
  PendulumStageBlueprint,
  RopeBottleKind,
  SwingingBottle,
} from './types';

export const PIVOT_WORLD_Y = -275;

function createPrng(seed: number) {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getGalleryThemeForStage(
  stageNumber: number,
  pinnedThemeId: GalleryThemeId | 'auto'
): GalleryThemeId {
  if (pinnedThemeId !== 'auto') return pinnedThemeId;
  if (stageNumber <= 3) return 'void_black';
  const order: GalleryThemeId[] = [
    'void_black',
    'warehouse_beam',
    'crimson_alley',
    'cyan_underground',
  ];
  const idx = Math.floor((stageNumber - 1) / 3) % order.length;
  return order[idx];
}

export function computeBottleTransform(
  restAngle: number,
  ropeLength: number,
  bottleHalfH: number,
  swingAmp: number,
  swingFreq: number,
  phaseOffset: number,
  tSec: number
): { angle: number; knotX: number; knotY: number; x: number; y: number } {
  const angle = restAngle + swingAmp * Math.sin(tSec * swingFreq + phaseOffset);
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);
  const knotX = sinA * ropeLength;
  const knotY = PIVOT_WORLD_Y + cosA * ropeLength;
  const centerDist = ropeLength + bottleHalfH;
  const x = sinA * centerDist;
  const y = PIVOT_WORLD_Y + cosA * centerDist;
  return { angle, knotX, knotY, x, y };
}

function makeSwingingBottle(
  id: string,
  kind: RopeBottleKind,
  restAngle: number,
  ropeLength: number,
  swingAmp: number,
  swingFreq: number,
  phaseOffset: number,
  scale = 1
): SwingingBottle {
  const bottleHalfH = Math.round(37 * scale);
  const hitHalfW = Math.round(18 * scale);
  const init = computeBottleTransform(
    restAngle,
    ropeLength,
    bottleHalfH,
    swingAmp,
    swingFreq,
    phaseOffset,
    0
  );
  const maxHp = kind === 'emerald' ? 2 : 1;

  return {
    id,
    kind,
    restAngle,
    ropeLength,
    bottleHalfH,
    hitHalfW,
    scale,
    swingAmp,
    swingFreq,
    phaseOffset,
    angle: init.angle,
    knotX: init.knotX,
    knotY: init.knotY,
    x: init.x,
    y: init.y,
    hp: maxHp,
    maxHp,
    alive: true,
    cracked: false,
    ropeDropProgress: 0,
  };
}

export function createPendulumStage(
  stageNumber: number,
  pinnedThemeId: GalleryThemeId | 'auto' = 'auto'
): PendulumStageBlueprint {
  const cleanStage = Math.max(1, Math.floor(stageNumber));
  const rand = createPrng(cleanStage * 4871 + 17);
  const themeId = getGalleryThemeForStage(cleanStage, pinnedThemeId);

  if (cleanStage === 1) {
    // Stage 1: Exact screenshot setup — 8 crimson hanging bottles, x9 bullets (0/8)
    const count = 8;
    const spreadRad = 0.62; // total fan arc (~-18 deg to +18 deg)
    const swingAmp = 0.44; // sweeps across center crosshair smoothly
    const swingFreq = 1.65;
    const bottles: SwingingBottle[] = [];

    for (let i = 0; i < count; i++) {
      const frac = i / (count - 1) - 0.5;
      const restAngle = frac * spreadRad;
      const ropeLen = 236 - Math.abs(frac) * 18;
      bottles.push(
        makeSwingingBottle(
          `rb-1-${i}`,
          'crimson',
          restAngle,
          ropeLen,
          swingAmp,
          swingFreq,
          0,
          1
        )
      );
    }

    return {
      stageNumber: 1,
      themeId,
      ammo: 9,
      bottles,
      requiredHits: 8,
    };
  }

  const targetCount = Math.min(11, 6 + Math.floor(cleanStage / 2));
  const useDualCounterSwing = cleanStage >= 4;
  const allowGold = cleanStage >= 4;
  const allowEmerald = cleanStage >= 8;
  const decoyCount = cleanStage >= 12 ? Math.min(2, 1 + Math.floor((cleanStage - 12) / 5)) : 0;

  const baseFreq = Math.min(3.3, 1.7 + cleanStage * 0.11);
  const swingAmp = Math.min(0.56, 0.44 + cleanStage * 0.012);
  const spreadRad = 0.68;

  const bottles: SwingingBottle[] = [];
  let goldSpawned = false;

  for (let i = 0; i < targetCount; i++) {
    const frac = targetCount === 1 ? 0 : i / (targetCount - 1) - 0.5;
    const restAngle = frac * spreadRad;
    const isAltBand = useDualCounterSwing && i % 2 === 1;
    const ropeLen = isAltBand
      ? 238 - Math.abs(frac) * 14
      : 234 - Math.abs(frac) * 18;
    const phaseOffset = isAltBand ? Math.PI * 0.92 : 0;
    const freq = isAltBand ? baseFreq * 1.12 : baseFreq;

    let kind: RopeBottleKind = 'crimson';
    const roll = rand();
    if (allowGold && !goldSpawned && roll < 0.25) {
      kind = 'gold';
      goldSpawned = true;
    } else if (allowEmerald && roll > 0.68) {
      kind = 'emerald';
    }

    const scale = cleanStage >= 10 ? 0.92 : 1;

    bottles.push(
      makeSwingingBottle(
        `rb-${cleanStage}-${i}`,
        kind,
        restAngle,
        ropeLen,
        swingAmp,
        freq,
        phaseOffset,
        scale
      )
    );
  }

  // Add black trap decoy bottles on alternating swings
  for (let d = 0; d < decoyCount; d++) {
    const decoyAngle = d === 0 ? -0.14 : 0.14;
    bottles.push(
      makeSwingingBottle(
        `rb-${cleanStage}-decoy-${d}`,
        'decoy',
        decoyAngle,
        240,
        swingAmp * 0.95,
        baseFreq * 1.18,
        Math.PI * 0.5 + d * 1.6,
        0.96
      )
    );
  }

  const requiredHits = bottles.filter((b) => b.kind !== 'decoy').length;
  const emeraldCount = bottles.filter((b) => b.kind === 'emerald').length;
  const spareRounds = cleanStage <= 3 ? 2 : 1;
  const ammo = requiredHits + emeraldCount + spareRounds;

  return {
    stageNumber: cleanStage,
    themeId,
    ammo,
    bottles,
    requiredHits,
  };
}
