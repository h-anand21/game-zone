// ============================================================
// Race Master 3D — Procedural Circuit, Curves & Hazard Generator
// ============================================================

import { getCarSkinById } from './themes';
import type {
  BiomeId,
  CarSkinId,
  HazardType,
  RaceUpgradeLevels,
  RacerEntity,
  TrackHazard,
  TrackSegment,
} from './types';

export const SEGMENT_STEP = 12;

export interface CircuitBlueprint {
  levelNumber: number;
  biomeId: BiomeId;
  trackLength: number;
  segments: TrackSegment[];
  hazards: TrackHazard[];
  racers: RacerEntity[];
}

function createSeedRng(seed: number): () => number {
  let s = (seed * 9301 + 49297) % 233280;
  if (s <= 0) s += 233279;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function getBiomeForLevel(
  levelNumber: number,
  pinned: BiomeId | 'auto'
): BiomeId {
  if (pinned !== 'auto') return pinned;
  const cycle: BiomeId[] = [
    'sky_circuit',
    'sunset_stadium',
    'cyber_neon',
    'canyon_piston',
    'turbo_tunnel',
  ];
  return cycle[(levelNumber - 1) % cycle.length];
}

const RIVAL_PALETTE: { name: string; body: string; trim: string; flame: string; spoiler: boolean }[] = [
  { name: 'Pink GT', body: '#EC4899', trim: '#18181B', flame: '#F9A8D4', spoiler: false },
  { name: 'Aqua RS', body: '#06B6D4', trim: '#0F172A', flame: '#67E8F9', spoiler: true },
  { name: 'Lime F1', body: '#22C55E', trim: '#052E16', flame: '#86EFAC', spoiler: true },
  { name: 'Scarlet X', body: '#EF4444', trim: '#18181B', flame: '#FCA5A5', spoiler: false },
  { name: 'Violet Z', body: '#A855F7', trim: '#1E1B4B', flame: '#D8B4FE', spoiler: true },
  { name: 'Orange Turbo', body: '#F97316', trim: '#18181B', flame: '#FDBA74', spoiler: false },
  { name: 'Cobalt Aero', body: '#3B82F6', trim: '#0F172A', flame: '#93C5FD', spoiler: true },
];

export function generateCircuitLevel(
  levelNumber: number,
  skinId: CarSkinId,
  pinnedBiome: BiomeId | 'auto',
  upgrades: RaceUpgradeLevels
): CircuitBlueprint {
  const safeLvl = Math.max(1, Math.floor(levelNumber));
  const rng = createSeedRng(safeLvl * 7919 + 43);
  const biomeId = getBiomeForLevel(safeLvl, pinnedBiome);

  // Track length grows smoothly from 1440..2520m track units
  const segmentCount = Math.min(210, 120 + safeLvl * 6);
  const trackLength = segmentCount * SEGMENT_STEP;

  // Build sweeping curves and rolling hills across segments
  const segments: TrackSegment[] = [];
  let curCurve = 0;
  for (let i = 0; i <= segmentCount + 25; i++) {
    const z = i * SEGMENT_STEP;
    const progress = i / segmentCount;
    // Smooth curve zones separated by fast straightaways
    const curveBlock = Math.floor(i / 22);
    const dir = curveBlock % 3 === 1 ? 1 : curveBlock % 3 === 2 ? -1 : 0;
    const targetCurve = dir * (0.42 + (curveBlock % 2) * 0.25);
    curCurve += (targetCurve - curCurve) * 0.16;

    const elevation =
      Math.sin(progress * Math.PI * 4) * 32 +
      Math.cos(progress * Math.PI * 2) * 18;

    segments.push({
      index: i,
      z,
      curve: i < 10 || i > segmentCount - 10 ? 0 : curCurve,
      elevation,
    });
  }

  // Place Biome-Authentic 3D Obstacles, Boost Strips & Tunnels
  const hazards: TrackHazard[] = [];
  const stepGap = Math.max(96, 156 - safeLvl * 3);

  for (let z = 190; z < trackLength - 130; z += stepGap) {
    const lane = (rng() - 0.5) * 1.1;
    let type: HazardType = 'boost_pad';
    const roll = rng();

    if (biomeId === 'sky_circuit') {
      type =
        roll < 0.34
          ? 'propeller_arch'
          : roll < 0.56
          ? 'jump_ramp'
          : roll < 0.8
          ? 'boost_pad'
          : 'barrier';
    } else if (biomeId === 'sunset_stadium') {
      type =
        roll < 0.32
          ? 'propeller_arch'
          : roll < 0.54
          ? 'jump_ramp'
          : roll < 0.78
          ? 'boost_pad'
          : 'barrier';
    } else if (biomeId === 'cyber_neon') {
      type =
        roll < 0.36
          ? 'cube_wall'
          : roll < 0.58
          ? 'boost_pad'
          : roll < 0.78
          ? 'tunnel_ring'
          : 'jump_ramp';
    } else if (biomeId === 'canyon_piston') {
      type =
        roll < 0.38
          ? 'piston_rotor'
          : roll < 0.62
          ? 'boost_pad'
          : roll < 0.82
          ? 'jump_ramp'
          : 'barrier';
    } else {
      type =
        roll < 0.36
          ? 'tunnel_ring'
          : roll < 0.6
          ? 'jump_ramp'
          : roll < 0.82
          ? 'boost_pad'
          : 'barrier';
    }

    hazards.push({
      id: `haz_${safeLvl}_${hazards.length}`,
      z,
      x:
        type === 'propeller_arch' ||
        type === 'piston_rotor' ||
        type === 'tunnel_ring'
          ? 0
          : lane,
      width: type === 'cube_wall' || type === 'barrier' ? 0.38 : 0.36,
      type,
      angle: rng() * Math.PI * 2,
      rotSpeed: (rng() < 0.5 ? 1 : -1) * (1.85 + Math.min(1.4, safeLvl * 0.06)),
      smashed: false,
    });
  }

  // Build 8-Car Grid (Player starts P6 so overtaking rivals feels electric!)
  const playerSkin = getCarSkinById(skinId);
  const playerMaxSpeed =
    218 + playerSkin.topSpeedBonus + (upgrades.topSpeed - 1) * 11;

  const racers: RacerEntity[] = [];
  for (let i = 0; i < 7; i++) {
    const pal = RIVAL_PALETTE[i % RIVAL_PALETTE.length];
    const gridRow = i < 5 ? i : i + 1;
    const startZ = 34 + (6 - gridRow) * 28;
    const startX = (gridRow % 3 - 1) * 0.48 + (rng() - 0.5) * 0.14;
    const rivalMax = 186 + Math.min(34, safeLvl * 2.2) + (6 - i) * 3.8;
    racers.push({
      id: `rival_${i}`,
      name: pal.name,
      isPlayer: false,
      z: startZ,
      x: startX,
      vx: 0,
      speed: 75 + (6 - i) * 6,
      maxSpeed: rivalMax,
      yOffset: 0,
      vy: 0,
      spinTimer: 0,
      boostTimer: 0,
      rollAngle: 0,
      targetLaneX: startX,
      bodyColor: pal.body,
      trimColor: pal.trim,
      flameColor: pal.flame,
      hasSpoiler: pal.spoiler,
      rank: i + 1,
      finished: false,
      finishTime: 0,
    });
  }

  racers.push({
    id: 'player',
    name: playerSkin.name,
    isPlayer: true,
    z: 20,
    x: 0,
    vx: 0,
    speed: 0,
    maxSpeed: playerMaxSpeed,
    yOffset: 0,
    vy: 0,
    spinTimer: 0,
    boostTimer: 0,
    rollAngle: 0,
    targetLaneX: 0,
    bodyColor: playerSkin.bodyColor,
    trimColor: playerSkin.trimColor,
    flameColor: playerSkin.flameColor,
    hasSpoiler: playerSkin.hasSpoiler,
    rank: 8,
    finished: false,
    finishTime: 0,
  });

  return {
    levelNumber: safeLvl,
    biomeId,
    trackLength,
    segments,
    hazards,
    racers,
  };
}
