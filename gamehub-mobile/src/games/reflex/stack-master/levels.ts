// ============================================================
// Tower War - Tactical Conquest — 4-Biome Campaign & Procedural Maps
// Logical Battlefield Coordinates: WORLD_W = 360, WORLD_H = 520
// ============================================================

import type {
  BiomeId,
  FactionId,
  MapObstacle,
  ObstacleKind,
  TowerKind,
  TowerNode,
} from './types';

export const WORLD_W = 360;
export const WORLD_H = 520;

export interface StageBlueprint {
  stageNumber: number;
  title: string;
  biome: BiomeId;
  towers: TowerNode[];
  obstacles: MapObstacle[];
}

interface RawTowerDef {
  id: string;
  x: number;
  y: number;
  faction: FactionId;
  kind?: TowerKind;
  troops: number;
  tier?: 1 | 2 | 3;
}

interface RawObsDef {
  kind: ObstacleKind;
  x: number;
  y: number;
  radius?: number;
}

export function getTierForTroops(troops: number): 1 | 2 | 3 {
  if (troops >= 25) return 3;
  if (troops >= 10) return 2;
  return 1;
}

export function getMaxTroopsForKind(kind: TowerKind): number {
  switch (kind) {
    case 'factory':
      return 60;
    case 'artillery':
      return 55;
    case 'watchtower':
      return 50;
    default:
      return 65;
  }
}

function makeTower(def: RawTowerDef, bonusStartTroops = 0): TowerNode {
  const kind: TowerKind = def.kind || 'tower';
  const startTroops =
    def.faction === 'blue' ? def.troops + bonusStartTroops : def.troops;
  const maxTroops = getMaxTroopsForKind(kind);
  const clamped = Math.min(maxTroops, startTroops);
  const tier = def.tier || getTierForTroops(clamped);
  const rangeRadius =
    kind === 'watchtower' ? 92 : kind === 'artillery' ? 168 : 0;

  return {
    id: def.id,
    x: def.x,
    y: def.y,
    faction: def.faction,
    kind,
    troops: clamped,
    maxTroops,
    tier,
    spawnAccumMs: 0,
    shootCooldownMs: kind === 'artillery' ? 1800 : 400,
    smokeAccumMs: 0,
    captureFlashMs: 0,
    shieldMs: 0,
    rangeRadius,
  };
}

function makeObstacle(idx: number, def: RawObsDef): MapObstacle {
  const isGold = def.kind === 'goldPile';
  const isIce = def.kind === 'ice';
  const hp = isGold ? 24 : isIce ? 16 : 9999;
  return {
    id: `obs-${idx}`,
    kind: def.kind,
    x: def.x,
    y: def.y,
    radius: def.radius ?? (isGold ? 20 : 15),
    hp,
    maxHp: hp,
    alive: true,
  };
}

const BIOME_CYCLE: BiomeId[] = ['forest', 'desert', 'snow', 'cavern'];

export function getBiomeForStage(
  stageNumber: number,
  pinned: BiomeId | 'auto'
): BiomeId {
  if (pinned !== 'auto') return pinned;
  if (stageNumber <= 3) return 'forest';
  if (stageNumber <= 6) return 'desert';
  if (stageNumber <= 9) return 'snow';
  if (stageNumber <= 12) return 'cavern';
  return BIOME_CYCLE[(stageNumber - 1) % BIOME_CYCLE.length];
}

interface StageTemplate {
  title: string;
  biome: BiomeId;
  towers: RawTowerDef[];
  obstacles: RawObsDef[];
}

const HANDCRAFTED_STAGES: StageTemplate[] = [
  // STAGE 1: Classic Forest Valley Opening (Blue vs Neutral -> Red)
  {
    title: 'Valley Outpost',
    biome: 'forest',
    towers: [
      { id: 't1', x: 180, y: 432, faction: 'blue', kind: 'tower', troops: 14, tier: 2 },
      { id: 't2', x: 76, y: 312, faction: 'neutral', kind: 'tower', troops: 5 },
      { id: 't3', x: 284, y: 312, faction: 'neutral', kind: 'tower', troops: 5 },
      { id: 't4', x: 180, y: 242, faction: 'neutral', kind: 'watchtower', troops: 4 },
      { id: 't5', x: 180, y: 92, faction: 'red', kind: 'tower', troops: 10, tier: 2 },
    ],
    obstacles: [
      { kind: 'trees', x: 120, y: 182 },
      { kind: 'trees', x: 240, y: 182 },
    ],
  },

  // STAGE 2: Pine Woods Watchtower & Dual Enemy Front
  {
    title: 'Timber Watch',
    biome: 'forest',
    towers: [
      { id: 't1', x: 76, y: 428, faction: 'blue', kind: 'factory', troops: 15, tier: 2 },
      { id: 't2', x: 288, y: 416, faction: 'blue', kind: 'tower', troops: 8 },
      { id: 't3', x: 86, y: 294, faction: 'neutral', kind: 'tower', troops: 5 },
      { id: 't4', x: 284, y: 294, faction: 'neutral', kind: 'tower', troops: 5 },
      { id: 't5', x: 180, y: 238, faction: 'neutral', kind: 'watchtower', troops: 6 },
      { id: 't6', x: 112, y: 112, faction: 'red', kind: 'tower', troops: 10 },
      { id: 't7', x: 266, y: 102, faction: 'yellow', kind: 'tower', troops: 9 },
    ],
    obstacles: [
      { kind: 'trees', x: 144, y: 354 },
      { kind: 'trees', x: 216, y: 354 },
      { kind: 'trees', x: 136, y: 180 },
      { kind: 'trees', x: 224, y: 180 },
    ],
  },

  // STAGE 3: Multi-Faction Screenshot-1 Tribute Map
  {
    title: 'Woodland Siege',
    biome: 'forest',
    towers: [
      { id: 't1', x: 68, y: 432, faction: 'blue', kind: 'factory', troops: 16, tier: 2 },
      { id: 't2', x: 290, y: 424, faction: 'blue', kind: 'tower', troops: 7 },
      { id: 't3', x: 82, y: 314, faction: 'neutral', kind: 'tower', troops: 5 },
      { id: 't4', x: 286, y: 312, faction: 'neutral', kind: 'tower', troops: 5 },
      { id: 't5', x: 180, y: 248, faction: 'neutral', kind: 'watchtower', troops: 5 },
      { id: 't6', x: 64, y: 214, faction: 'neutral', kind: 'tower', troops: 15, tier: 2 },
      { id: 't7', x: 76, y: 112, faction: 'red', kind: 'tower', troops: 9 },
      { id: 't8', x: 176, y: 132, faction: 'red', kind: 'tower', troops: 6 },
      { id: 't9', x: 286, y: 102, faction: 'yellow', kind: 'tower', troops: 10 },
      { id: 't10', x: 286, y: 204, faction: 'yellow', kind: 'tower', troops: 5 },
    ],
    obstacles: [
      { kind: 'trees', x: 134, y: 368 },
      { kind: 'trees', x: 226, y: 368 },
      { kind: 'trees', x: 128, y: 182 },
      { kind: 'trees', x: 232, y: 182 },
    ],
  },

  // STAGE 4: Desert Minefield (Y-Shaped Crate Divider — Screenshot 2 Tribute!)
  {
    title: 'Quarry Divide',
    biome: 'desert',
    towers: [
      { id: 't1', x: 180, y: 444, faction: 'blue', kind: 'factory', troops: 20, tier: 2 },
      { id: 't2', x: 96, y: 304, faction: 'blue', kind: 'tower', troops: 8 },
      { id: 't3', x: 264, y: 304, faction: 'red', kind: 'tower', troops: 8 },
      { id: 't4', x: 58, y: 218, faction: 'green', kind: 'watchtower', troops: 5 },
      { id: 't5', x: 302, y: 218, faction: 'red', kind: 'watchtower', troops: 5 },
      { id: 't6', x: 74, y: 98, faction: 'green', kind: 'tower', troops: 14, tier: 2 },
      { id: 't7', x: 286, y: 98, faction: 'red', kind: 'tower', troops: 14, tier: 2 },
    ],
    obstacles: [
      { kind: 'crates', x: 180, y: 344 },
      { kind: 'crates', x: 180, y: 304 },
      { kind: 'crates', x: 180, y: 264 },
      { kind: 'crates', x: 152, y: 234 },
      { kind: 'crates', x: 208, y: 234 },
      { kind: 'crates', x: 126, y: 206 },
      { kind: 'crates', x: 234, y: 206 },
    ],
  },

  // STAGE 5: Desert Crossroads
  {
    title: 'Dune Crossroads',
    biome: 'desert',
    towers: [
      { id: 't1', x: 84, y: 432, faction: 'blue', kind: 'factory', troops: 16, tier: 2 },
      { id: 't2', x: 276, y: 432, faction: 'blue', kind: 'tower', troops: 10 },
      { id: 't3', x: 180, y: 318, faction: 'neutral', kind: 'watchtower', troops: 8 },
      { id: 't4', x: 64, y: 232, faction: 'neutral', kind: 'tower', troops: 7 },
      { id: 't5', x: 296, y: 232, faction: 'neutral', kind: 'tower', troops: 7 },
      { id: 't6', x: 180, y: 154, faction: 'red', kind: 'factory', troops: 12, tier: 2 },
      { id: 't7', x: 72, y: 94, faction: 'yellow', kind: 'tower', troops: 11 },
      { id: 't8', x: 288, y: 94, faction: 'red', kind: 'tower', troops: 11 },
    ],
    obstacles: [
      { kind: 'crates', x: 132, y: 372 },
      { kind: 'crates', x: 228, y: 372 },
      { kind: 'crates', x: 128, y: 206 },
      { kind: 'crates', x: 232, y: 206 },
    ],
  },

  // STAGE 6: Desert Rocket Mesa
  {
    title: 'Mesa Battery',
    biome: 'desert',
    towers: [
      { id: 't1', x: 180, y: 446, faction: 'blue', kind: 'artillery', troops: 18, tier: 2 },
      { id: 't2', x: 72, y: 390, faction: 'blue', kind: 'tower', troops: 9 },
      { id: 't3', x: 288, y: 390, faction: 'neutral', kind: 'factory', troops: 8 },
      { id: 't4', x: 112, y: 264, faction: 'neutral', kind: 'watchtower', troops: 7 },
      { id: 't5', x: 248, y: 264, faction: 'neutral', kind: 'watchtower', troops: 7 },
      { id: 't6', x: 180, y: 184, faction: 'red', kind: 'tower', troops: 14, tier: 2 },
      { id: 't7', x: 74, y: 96, faction: 'green', kind: 'factory', troops: 12, tier: 2 },
      { id: 't8', x: 286, y: 96, faction: 'red', kind: 'tower', troops: 12, tier: 2 },
    ],
    obstacles: [
      { kind: 'crates', x: 180, y: 318 },
      { kind: 'crates', x: 180, y: 274 },
      { kind: 'goldPile', x: 180, y: 368 },
    ],
  },

  // STAGE 7: Frozen Pond Clash (Rocket Battery, Factories, Gold Piles — Screenshot 3!)
  {
    title: 'Frozen Breach',
    biome: 'snow',
    towers: [
      { id: 't1', x: 170, y: 444, faction: 'blue', kind: 'artillery', troops: 20, tier: 2 },
      { id: 't2', x: 68, y: 394, faction: 'blue', kind: 'tower', troops: 12, tier: 2 },
      { id: 't3', x: 294, y: 406, faction: 'blue', kind: 'factory', troops: 16, tier: 2 },
      { id: 't4', x: 296, y: 256, faction: 'neutral', kind: 'factory', troops: 10 },
      { id: 't5', x: 168, y: 272, faction: 'neutral', kind: 'tower', troops: 14, tier: 2 },
      { id: 't6', x: 68, y: 208, faction: 'neutral', kind: 'watchtower', troops: 8 },
      { id: 't7', x: 186, y: 148, faction: 'red', kind: 'tower', troops: 16, tier: 2 },
      { id: 't8', x: 72, y: 84, faction: 'green', kind: 'tower', troops: 14, tier: 2 },
      { id: 't9', x: 290, y: 86, faction: 'red', kind: 'tower', troops: 14, tier: 2 },
    ],
    obstacles: [
      { kind: 'ice', x: 118, y: 332 },
      { kind: 'ice', x: 234, y: 332 },
      { kind: 'goldPile', x: 86, y: 308 },
      { kind: 'goldPile', x: 278, y: 332 },
      { kind: 'ice', x: 130, y: 196 },
      { kind: 'ice', x: 236, y: 196 },
    ],
  },

  // STAGE 8: Tundra Three-Factory Line (Screenshot 5 Tribute!)
  {
    title: 'Arctic Steel',
    biome: 'snow',
    towers: [
      { id: 't1', x: 66, y: 436, faction: 'blue', kind: 'factory', troops: 14, tier: 2 },
      { id: 't2', x: 180, y: 440, faction: 'blue', kind: 'factory', troops: 12, tier: 2 },
      { id: 't3', x: 294, y: 436, faction: 'blue', kind: 'factory', troops: 18, tier: 2 },
      { id: 't4', x: 108, y: 288, faction: 'neutral', kind: 'tower', troops: 16, tier: 2 },
      { id: 't5', x: 252, y: 288, faction: 'neutral', kind: 'tower', troops: 16, tier: 2 },
      { id: 't6', x: 106, y: 164, faction: 'red', kind: 'tower', troops: 24, tier: 2 },
      { id: 't7', x: 254, y: 164, faction: 'red', kind: 'watchtower', troops: 14, tier: 2 },
      { id: 't8', x: 64, y: 86, faction: 'red', kind: 'tower', troops: 10 },
      { id: 't9', x: 180, y: 82, faction: 'red', kind: 'tower', troops: 10 },
      { id: 't10', x: 296, y: 86, faction: 'red', kind: 'tower', troops: 10 },
    ],
    obstacles: [
      { kind: 'ice', x: 56, y: 344 },
      { kind: 'ice', x: 180, y: 344 },
      { kind: 'ice', x: 304, y: 344 },
      { kind: 'goldPile', x: 180, y: 232 },
    ],
  },

  // STAGE 9: Glacial Convergence (4-Way Freeze)
  {
    title: 'Glacial Crown',
    biome: 'snow',
    towers: [
      { id: 't1', x: 96, y: 440, faction: 'blue', kind: 'factory', troops: 18, tier: 2 },
      { id: 't2', x: 264, y: 440, faction: 'blue', kind: 'tower', troops: 12, tier: 2 },
      { id: 't3', x: 180, y: 272, faction: 'neutral', kind: 'artillery', troops: 12, tier: 2 },
      { id: 't4', x: 62, y: 272, faction: 'yellow', kind: 'watchtower', troops: 10, tier: 2 },
      { id: 't5', x: 298, y: 272, faction: 'green', kind: 'watchtower', troops: 10, tier: 2 },
      { id: 't6', x: 76, y: 104, faction: 'yellow', kind: 'factory', troops: 14, tier: 2 },
      { id: 't7', x: 284, y: 104, faction: 'green', kind: 'factory', troops: 14, tier: 2 },
      { id: 't8', x: 180, y: 86, faction: 'red', kind: 'tower', troops: 20, tier: 2 },
    ],
    obstacles: [
      { kind: 'ice', x: 126, y: 346 },
      { kind: 'ice', x: 234, y: 346 },
      { kind: 'ice', x: 126, y: 186 },
      { kind: 'ice', x: 234, y: 186 },
      { kind: 'goldPile', x: 180, y: 372 },
    ],
  },

  // STAGE 10: Crystal Cavern Web (4-Faction Chaotic Lanes — Screenshot 7 Tribute!)
  {
    title: 'Amethyst Web',
    biome: 'cavern',
    towers: [
      { id: 't1', x: 64, y: 432, faction: 'blue', kind: 'tower', troops: 14, tier: 2 },
      { id: 't2', x: 244, y: 374, faction: 'blue', kind: 'tower', troops: 24, tier: 2 },
      { id: 't3', x: 132, y: 356, faction: 'green', kind: 'tower', troops: 12, tier: 2 },
      { id: 't4', x: 304, y: 434, faction: 'yellow', kind: 'tower', troops: 10, tier: 2 },
      { id: 't5', x: 64, y: 248, faction: 'green', kind: 'tower', troops: 18, tier: 2 },
      { id: 't6', x: 152, y: 256, faction: 'green', kind: 'tower', troops: 22, tier: 2 },
      { id: 't7', x: 236, y: 252, faction: 'yellow', kind: 'tower', troops: 26, tier: 3 },
      { id: 't8', x: 306, y: 272, faction: 'yellow', kind: 'tower', troops: 8 },
      { id: 't9', x: 138, y: 162, faction: 'yellow', kind: 'tower', troops: 11 },
      { id: 't10', x: 224, y: 162, faction: 'green', kind: 'tower', troops: 10 },
      { id: 't11', x: 82, y: 84, faction: 'green', kind: 'factory', troops: 22, tier: 2 },
      { id: 't12', x: 284, y: 90, faction: 'red', kind: 'factory', troops: 18, tier: 2 },
    ],
    obstacles: [],
  },

  // STAGE 11: Cavern Core Guard
  {
    title: 'Crystal Vault',
    biome: 'cavern',
    towers: [
      { id: 't1', x: 180, y: 446, faction: 'blue', kind: 'factory', troops: 22, tier: 2 },
      { id: 't2', x: 68, y: 368, faction: 'blue', kind: 'watchtower', troops: 10 },
      { id: 't3', x: 292, y: 368, faction: 'neutral', kind: 'watchtower', troops: 10 },
      { id: 't4', x: 180, y: 262, faction: 'neutral', kind: 'artillery', troops: 16, tier: 2 },
      { id: 't5', x: 76, y: 164, faction: 'red', kind: 'tower', troops: 18, tier: 2 },
      { id: 't6', x: 284, y: 164, faction: 'yellow', kind: 'tower', troops: 18, tier: 2 },
      { id: 't7', x: 180, y: 82, faction: 'green', kind: 'factory', troops: 22, tier: 2 },
    ],
    obstacles: [
      { kind: 'crates', x: 124, y: 312 },
      { kind: 'crates', x: 236, y: 312 },
      { kind: 'goldPile', x: 180, y: 366 },
    ],
  },

  // STAGE 12: Overlord Citadel
  {
    title: 'Cavern Overlord',
    biome: 'cavern',
    towers: [
      { id: 't1', x: 72, y: 442, faction: 'blue', kind: 'factory', troops: 18, tier: 2 },
      { id: 't2', x: 288, y: 442, faction: 'blue', kind: 'artillery', troops: 18, tier: 2 },
      { id: 't3', x: 180, y: 358, faction: 'neutral', kind: 'watchtower', troops: 12, tier: 2 },
      { id: 't4', x: 64, y: 256, faction: 'red', kind: 'tower', troops: 20, tier: 2 },
      { id: 't5', x: 296, y: 256, faction: 'yellow', kind: 'tower', troops: 20, tier: 2 },
      { id: 't6', x: 180, y: 226, faction: 'green', kind: 'factory', troops: 22, tier: 2 },
      { id: 't7', x: 94, y: 92, faction: 'red', kind: 'factory', troops: 22, tier: 2 },
      { id: 't8', x: 266, y: 92, faction: 'green', kind: 'artillery', troops: 20, tier: 2 },
    ],
    obstacles: [
      { kind: 'crates', x: 122, y: 294 },
      { kind: 'crates', x: 238, y: 294 },
    ],
  },
];

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateProceduralStage(
  stageNumber: number,
  biome: BiomeId,
  bonusStartTroops: number
): StageBlueprint {
  const rng = seededRand(stageNumber * 4999 + 317);
  const enemies: FactionId[] =
    stageNumber % 3 === 0 ? ['red', 'green', 'yellow'] : ['red', 'green'];
  const rawTowers: RawTowerDef[] = [];

  // Always guarantee 2 strong Blue footholds along bottom
  rawTowers.push({
    id: 'p1',
    x: 88,
    y: 438,
    faction: 'blue',
    kind: 'factory',
    troops: 18 + Math.min(12, Math.floor(stageNumber / 3)),
    tier: 2,
  });
  rawTowers.push({
    id: 'p2',
    x: 272,
    y: 432,
    faction: 'blue',
    kind: stageNumber % 2 === 0 ? 'artillery' : 'tower',
    troops: 14 + Math.min(10, Math.floor(stageNumber / 4)),
    tier: 2,
  });

  // Top strongholds for opposing factions
  const topCount = enemies.length;
  for (let i = 0; i < topCount; i++) {
    const px =
      topCount === 2 ? (i === 0 ? 86 : 274) : i === 0 ? 70 : i === 1 ? 180 : 290;
    const f = enemies[i];
    rawTowers.push({
      id: `e${i}`,
      x: px + (rng() - 0.5) * 14,
      y: 88 + (rng() - 0.5) * 16,
      faction: f,
      kind: i === 0 ? 'factory' : i === 1 && enemies.length === 3 ? 'artillery' : 'tower',
      troops: 16 + Math.min(20, stageNumber),
      tier: stageNumber >= 15 ? 3 : 2,
    });
  }

  // Midfield tactical grid (Watchtowers, Factories & Neutral relays)
  const midCoords: Array<[number, number]> = [
    [180, 260],
    [70, 296],
    [290, 296],
    [122, 186],
    [238, 186],
  ];

  midCoords.forEach(([mx, my], idx) => {
    const roll = rng();
    const faction: FactionId =
      idx === 0
        ? 'neutral'
        : roll < 0.45
          ? 'neutral'
          : enemies[idx % enemies.length];
    const kind: TowerKind =
      idx === 0
        ? rng() < 0.65
          ? 'watchtower'
          : 'artillery'
        : roll < 0.28
          ? 'factory'
          : 'tower';
    rawTowers.push({
      id: `m${idx}`,
      x: mx + (rng() - 0.5) * 18,
      y: my + (rng() - 0.5) * 18,
      faction,
      kind,
      troops: 6 + Math.floor(rng() * 11) + Math.floor(stageNumber * 0.45),
    });
  });

  // Place 1–2 non-blocking obstacles away from tower nodes
  const obsKind: ObstacleKind =
    biome === 'forest'
      ? 'trees'
      : biome === 'snow'
        ? 'ice'
        : 'crates';
  const rawObstacles: RawObsDef[] = [
    { kind: obsKind, x: 180, y: 356 },
    ...(biome === 'snow' ? [{ kind: 'goldPile' as ObstacleKind, x: 180, y: 150 }] : []),
  ];

  return {
    stageNumber,
    title: `Sector ${stageNumber} Conquest`,
    biome,
    towers: rawTowers.map((t) => makeTower(t, bonusStartTroops)),
    obstacles: rawObstacles.map((o, idx) => makeObstacle(idx, o)),
  };
}

export function createStageBlueprint(
  stageNumber: number,
  pinnedBiome: BiomeId | 'auto' = 'auto',
  bonusStartTroops = 0
): StageBlueprint {
  const safeStage = Math.max(1, Math.floor(stageNumber));
  const resolvedBiome = getBiomeForStage(safeStage, pinnedBiome);

  if (safeStage <= HANDCRAFTED_STAGES.length) {
    const tpl = HANDCRAFTED_STAGES[safeStage - 1];
    return {
      stageNumber: safeStage,
      title: tpl.title,
      biome: pinnedBiome !== 'auto' ? resolvedBiome : tpl.biome,
      towers: tpl.towers.map((t) => makeTower(t, bonusStartTroops)),
      obstacles: tpl.obstacles.map((o, idx) => makeObstacle(idx, o)),
    };
  }

  return generateProceduralStage(safeStage, resolvedBiome, bonusStartTroops);
}
