// ============================================================
// Helix Jump 3D — Unlimited Tower Generator (Levels 1..∞)
// Produces smooth progressive rings with safe drops, danger wedges,
// rotating floors, and guaranteed passable vertical paths.
// ============================================================

import { THEME_ROTATION_ORDER } from './themes';
import type {
  HelixLevelConfig,
  HelixRing,
  HelixSectorType,
  HelixThemeId,
} from './types';

export const SECTORS_PER_RING = 12;
export const SECTOR_ANGLE_RAD = (Math.PI * 2) / SECTORS_PER_RING;
export const LAYER_SPACING = 112;

/**
 * Deterministic seeded PRNG so every level number builds the exact same iconic tower
 */
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Resolves visual theme for any level number (cycling cleanly through all 5 themes)
 */
export function getThemeForLevel(
  levelNumber: number,
  pinned: HelixThemeId | 'auto' = 'auto'
): HelixThemeId {
  if (pinned !== 'auto') return pinned;
  const idx = Math.max(0, levelNumber - 1) % THEME_ROTATION_ORDER.length;
  return THEME_ROTATION_ORDER[idx];
}

/**
 * Builds a single passable Helix ring with guaranteed gap(s) & controlled danger count
 */
function buildRingSectors(
  ringIndex: number,
  gapCount: number,
  dangerCount: number,
  rng: () => number,
  preferredGapStart?: number
): HelixSectorType[] {
  const sectors: HelixSectorType[] = Array.from({ length: SECTORS_PER_RING }, () => 'safe');

  // Place primary gap arc (contiguous or split depending on level pace)
  const startGap =
    preferredGapStart !== undefined
      ? ((preferredGapStart % SECTORS_PER_RING) + SECTORS_PER_RING) % SECTORS_PER_RING
      : Math.floor(rng() * SECTORS_PER_RING);

  // On Ring 0, ensure front spawn sector (index 3 at PI/2) stays safe and gaps sit nearby
  for (let g = 0; g < gapCount; g++) {
    let idx = (startGap + g) % SECTORS_PER_RING;
    if (ringIndex === 0 && idx === 3) {
      idx = (idx + 3) % SECTORS_PER_RING;
    }
    sectors[idx] = 'empty';
  }

  // Occasional secondary opposite gap on wide/streak-friendly rings
  if (ringIndex > 0 && rng() < 0.26) {
    const opp = (startGap + 6) % SECTORS_PER_RING;
    if (sectors[opp] === 'safe') {
      sectors[opp] = 'empty';
    }
  }

  // Place hazard wedges safely away from spawn sector on Ring 0
  let placedDanger = 0;
  let attempts = 0;
  while (placedDanger < dangerCount && attempts < 30) {
    attempts++;
    const cand = Math.floor(rng() * SECTORS_PER_RING);
    if (ringIndex === 0 && Math.abs(cand - 3) <= 1) continue;
    if (sectors[cand] === 'safe') {
      sectors[cand] = 'danger';
      placedDanger++;
    }
  }

  // Safety guarantee: at least 2 safe sectors + 1 empty gap always remain
  if (!sectors.some((s) => s === 'empty')) {
    sectors[(startGap + 1) % SECTORS_PER_RING] = 'empty';
  }
  if (ringIndex === 0) {
    sectors[3] = 'safe';
  }

  return sectors;
}

/**
 * Generates any Helix Jump level from Level 1 to infinity deterministically
 */
export function generateHelixLevel(
  levelNumber: number,
  pinnedTheme: HelixThemeId | 'auto' = 'auto'
): HelixLevelConfig {
  const safeLevel = Math.max(1, Math.floor(levelNumber));
  const rng = mulberry32(safeLevel * 6173 + 29111);
  const themeId = getThemeForLevel(safeLevel, pinnedTheme);

  const ringCount = Math.min(34, 15 + Math.floor((safeLevel - 1) * 0.5));
  const rings: HelixRing[] = [];

  // Early streak alignment makes Level 1+ rewarding for 3+ Fireball chain drops
  let alignedGapAngle = 5;

  for (let i = 0; i < ringCount; i++) {
    const isAlignmentChain = i > 0 && (i % 5 === 1 || i % 5 === 2 || i % 5 === 3) && rng() < 0.55;
    if (!isAlignmentChain) {
      alignedGapAngle = (alignedGapAngle + 2 + Math.floor(rng() * 6)) % SECTORS_PER_RING;
    }

    const gapCount = safeLevel <= 2 ? 3 : safeLevel <= 8 ? 2 : rng() < 0.35 ? 2 : 1;

    let maxDanger = 0;
    if (safeLevel === 1) {
      maxDanger = i >= 6 && i % 3 === 0 ? 1 : 0;
    } else if (safeLevel <= 4) {
      maxDanger = i >= 2 ? 1 + (rng() < 0.45 ? 1 : 0) : 0;
    } else if (safeLevel <= 12) {
      maxDanger = i >= 1 ? 2 + Math.floor(rng() * 2) : 0;
    } else {
      maxDanger = i >= 1 ? 2 + Math.floor(rng() * 3) : 1;
    }

    // Rotating obstacle rings introduced smoothly from Level 8+
    const hasSpin = safeLevel >= 8 && i > 1 && i % 4 === 0;
    const spinSpeed = hasSpin ? (i % 8 === 0 ? 0.55 : -0.55) : 0;

    rings.push({
      index: i,
      yWorld: i * LAYER_SPACING,
      sectors: buildRingSectors(i, gapCount, maxDanger, rng, alignedGapAngle),
      spinOffset: 0,
      spinSpeed,
      passed: false,
      shattered: false,
      decals: [],
    });
  }

  return {
    levelNumber: safeLevel,
    themeId,
    rings,
    totalPassableRings: ringCount,
    finishY: ringCount * LAYER_SPACING,
  };
}
