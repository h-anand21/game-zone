// ============================================================
// Bottle Shoot Blitz — Deterministic Unlimited Stage Generator
// Stage 1 begins cleanly matching the reference screenshots (5/5 bottles)
// Scaling to tiered shelves, moving tracks, armored, nitro & decoy waves
// ============================================================

import type {
  BottleKind,
  BottleTarget,
  RangeThemeId,
  StageBlueprint,
  WoodenShelf,
} from './types';

function createPrng(seed: number) {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getThemeForStage(
  stageNumber: number,
  pinnedThemeId: RangeThemeId | 'auto'
): RangeThemeId {
  if (pinnedThemeId !== 'auto') return pinnedThemeId;
  if (stageNumber <= 4) return 'canyon';
  const order: RangeThemeId[] = [
    'canyon',
    'sunset_mesa',
    'pine_timber',
    'midnight_yard',
  ];
  const idx = Math.floor((stageNumber - 1) / 4) % order.length;
  return order[idx];
}

function makeBottle(
  id: string,
  kind: BottleKind,
  x: number,
  yBase: number,
  moveAmpX = 0,
  moveSpeed = 0,
  movePhase = 0,
  bobAmpY = 0,
  scale = 1
): BottleTarget {
  const maxHp = kind === 'emerald' ? 2 : 1;
  return {
    id,
    kind,
    x,
    baseX: x,
    yBase,
    anchorY: yBase,
    height: Math.round(68 * scale),
    hitHalfWidth: Math.round(20 * scale),
    hp: maxHp,
    maxHp,
    moveAmpX,
    moveSpeed,
    movePhase,
    bobAmpY,
    alive: true,
    cracked: false,
    scale,
  };
}

export function createStageBlueprint(
  stageNumber: number,
  pinnedThemeId: RangeThemeId | 'auto' = 'auto'
): StageBlueprint {
  const cleanStage = Math.max(1, Math.floor(stageNumber));
  const rand = createPrng(cleanStage * 7919 + 31);
  const themeId = getThemeForStage(cleanStage, pinnedThemeId);

  const shelves: WoodenShelf[] = [
    {
      id: 'shelf-main',
      xCenter: 0,
      yTop: 36,
      width: cleanStage <= 2 ? 420 : 520,
      hasLegs: true,
    },
  ];

  // Add raised crate shelf tier starting Stage 3+
  const hasUpperShelf = cleanStage >= 3;
  if (hasUpperShelf) {
    shelves.push({
      id: 'shelf-upper',
      xCenter: cleanStage % 2 === 0 ? -45 : 45,
      yTop: -56,
      width: 240,
      hasLegs: false,
    });
  }

  const bottles: BottleTarget[] = [];

  if (cleanStage === 1) {
    // Stage 1: Exact screenshot vibe — 5 crimson bottles across main desert wooden table
    const xs = [-136, -68, 0, 68, 136];
    xs.forEach((x, idx) => {
      bottles.push(makeBottle(`b-1-${idx}`, 'crimson', x, 36, 0, 0, 0, 0, 1));
    });
    return {
      stageNumber: 1,
      themeId,
      timeLimitMs: 15000,
      panBoundsX: 210,
      panBoundsY: 95,
      swayAmp: 3.5,
      shelves,
      bottles,
      requiredHits: 5,
    };
  }

  const targetCount = Math.min(11, 5 + Math.floor((cleanStage - 1) / 2));
  const useMoving = cleanStage >= 5;
  const allowGold = cleanStage >= 3;
  const allowEmerald = cleanStage >= 6;
  const allowNitro = cleanStage >= 9;
  const decoyCount = cleanStage >= 13 ? Math.min(2, 1 + Math.floor((cleanStage - 13) / 6)) : 0;

  // Deterministic spacing across lower + upper shelves
  const upperSlots = hasUpperShelf ? Math.min(3, Math.floor(targetCount * 0.35)) : 0;
  const mainSlots = targetCount - upperSlots;

  const mainSpan = 370;
  const mainStep = mainSlots > 1 ? mainSpan / (mainSlots - 1) : 0;

  let nitroSpawned = false;
  let goldSpawned = false;

  for (let i = 0; i < mainSlots; i++) {
    const bx = mainSlots === 1 ? 0 : -mainSpan / 2 + i * mainStep;
    let kind: BottleKind = 'crimson';
    const roll = rand();

    if (allowNitro && !nitroSpawned && i === Math.floor(mainSlots / 2) && roll < 0.72) {
      kind = 'nitro';
      nitroSpawned = true;
    } else if (allowGold && !goldSpawned && roll < 0.28) {
      kind = 'gold';
      goldSpawned = true;
    } else if (allowEmerald && roll > 0.66) {
      kind = 'emerald';
    }

    const moveAmp = useMoving && cleanStage >= 7 ? 24 + Math.min(22, cleanStage * 1.4) : 0;
    const moveSpeed = useMoving ? 1.1 + (i % 2) * 0.35 + Math.min(1.2, cleanStage * 0.04) : 0;
    const scale = cleanStage >= 12 ? 0.92 : 1;

    bottles.push(
      makeBottle(
        `b-${cleanStage}-m-${i}`,
        kind,
        bx,
        36,
        moveAmp,
        moveSpeed,
        i * 1.35,
        0,
        scale
      )
    );
  }

  if (hasUpperShelf && upperSlots > 0) {
    const upperCenter = shelves[1].xCenter;
    const upperSpan = 160;
    const upperStep = upperSlots > 1 ? upperSpan / (upperSlots - 1) : 0;
    for (let u = 0; u < upperSlots; u++) {
      const ux =
        upperSlots === 1
          ? upperCenter
          : upperCenter - upperSpan / 2 + u * upperStep;
      const roll = rand();
      const kind: BottleKind =
        allowGold && !goldSpawned && u === 0
          ? ((goldSpawned = true), 'gold')
          : allowEmerald && roll > 0.58
          ? 'emerald'
          : 'crimson';
      const moveAmp = useMoving ? 28 + Math.min(20, cleanStage * 1.2) : 0;
      const moveSpeed = useMoving ? 1.4 + Math.min(1.1, cleanStage * 0.05) : 0;
      const bobAmp = cleanStage >= 10 ? 7 : 0;
      bottles.push(
        makeBottle(
          `b-${cleanStage}-u-${u}`,
          kind,
          ux,
          -56,
          moveAmp,
          moveSpeed,
          u * 2.1 + 0.8,
          bobAmp,
          cleanStage >= 12 ? 0.9 : 0.96
        )
      );
    }
  }

  // Optional Black Skull Decoy hazards placed carefully between gaps
  for (let d = 0; d < decoyCount; d++) {
    const dx = d === 0 ? -96 : 96;
    bottles.push(
      makeBottle(
        `b-${cleanStage}-decoy-${d}`,
        'decoy',
        dx,
        36,
        useMoving ? 18 : 0,
        1.25,
        d * 3.1,
        0,
        0.96
      )
    );
  }

  const requiredHits = bottles.filter((b) => b.kind !== 'decoy').length;
  const emeraldExtras = bottles.filter((b) => b.kind === 'emerald').length * 1.4;
  const timeLimitSec = Math.max(
    11,
    Math.min(28, Math.round(9 + requiredHits * 1.35 + emeraldExtras - Math.min(4, cleanStage * 0.14)))
  );

  return {
    stageNumber: cleanStage,
    themeId,
    timeLimitMs: timeLimitSec * 1000,
    panBoundsX: 245,
    panBoundsY: hasUpperShelf ? 120 : 95,
    swayAmp: Math.min(9.5, 3.2 + cleanStage * 0.35),
    shelves,
    bottles,
    requiredHits,
  };
}
