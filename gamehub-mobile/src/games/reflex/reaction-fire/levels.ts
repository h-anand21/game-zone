// ============================================================
// Hunter Assassin — Deterministic Stage & Maze Generator
// Generates 2.5D tactical warehouse layouts with guaranteed
// BFS floor connectivity, cover islands, patrols, lasers & vaults.
// ============================================================

import type {
  CompoundThemeId,
  GemVault,
  GuardArchetypeId,
  GuardEntity,
  LaserTurret,
  TileKind,
  Vec2,
  WarehouseGrid,
} from './types';
import { GUARD_ARCHETYPES } from './themes';

export const WAREHOUSE_TILE_SIZE = 54;

export interface StageBlueprint {
  stageNumber: number;
  themeId: CompoundThemeId;
  grid: WarehouseGrid;
  spawnPos: Vec2;
  guards: GuardEntity[];
  lasers: LaserTurret[];
  gemVaults: GemVault[];
}

function createRng(seed: number): () => number {
  let state = (seed * 9301 + 49297) % 233280;
  if (state <= 0) state += 233279;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

export function isTileWalkable(tile: TileKind): boolean {
  return tile === 'floor' || tile === 'plank';
}

export function tileCenter(col: number, row: number, tileSize = WAREHOUSE_TILE_SIZE): Vec2 {
  return {
    x: (col + 0.5) * tileSize,
    y: (row + 0.5) * tileSize,
  };
}

function getReachableMask(grid: WarehouseGrid, startCol: number, startRow: number): boolean[][] {
  const { cols, rows, tiles } = grid;
  const visited: boolean[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => false)
  );
  if (!isTileWalkable(tiles[startRow][startCol])) return visited;

  const queue: [number, number][] = [[startCol, startRow]];
  visited[startRow][startCol] = true;
  let head = 0;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (head < queue.length) {
    const [c, r] = queue[head++];
    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      if (
        nc > 0 &&
        nc < cols - 1 &&
        nr > 0 &&
        nr < rows - 1 &&
        !visited[nr][nc] &&
        isTileWalkable(tiles[nr][nc])
      ) {
        visited[nr][nc] = true;
        queue.push([nc, nr]);
      }
    }
  }
  return visited;
}

export function getThemeForStage(
  stageNumber: number,
  pinned: CompoundThemeId | 'auto'
): CompoundThemeId {
  if (pinned !== 'auto') return pinned;
  const cycle: CompoundThemeId[] = [
    'industrial_alpha',
    'cobble_courtyard',
    'vault_wing',
  ];
  return cycle[(stageNumber - 1) % cycle.length];
}

function pickGuardArchetype(
  stageNumber: number,
  index: number,
  rng: () => number
): GuardArchetypeId {
  if (stageNumber === 1) return 'rifle';
  if (stageNumber === 2) return index === 1 ? 'bodyguard' : 'rifle';
  const roll = rng();
  if (stageNumber >= 5 && (index === 1 || roll < 0.24)) return 'shield';
  if (stageNumber >= 4 && roll > 0.78) return 'heavy';
  if (roll > 0.48) return 'bodyguard';
  return 'rifle';
}

export function generateStageBlueprint(
  stageNumber: number,
  pinnedTheme: CompoundThemeId | 'auto' = 'auto'
): StageBlueprint {
  const safeStage = Math.max(1, Math.floor(stageNumber));
  const rng = createRng(safeStage * 7919 + 31);
  const themeId = getThemeForStage(safeStage, pinnedTheme);

  const cols = safeStage <= 2 ? 11 : safeStage <= 6 ? 12 : 13;
  const rows = safeStage <= 2 ? 15 : safeStage <= 6 ? 17 : 19;
  const tileSize = WAREHOUSE_TILE_SIZE;

  const tiles: TileKind[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) {
        return 'wall';
      }
      if (themeId === 'vault_wing' && r >= Math.floor(rows * 0.36) && r <= Math.floor(rows * 0.64)) {
        return 'plank';
      }
      return 'floor';
    })
  );

  // Place structured 2x2 or 2x1 / 1x2 cover crate clusters + pillars
  const obstacleKinds: TileKind[] =
    themeId === 'vault_wing'
      ? ['crate_green', 'wall', 'crate_hazard', 'crate_green']
      : ['crate_orange', 'crate_hazard', 'wall', 'crate_green'];

  const clusterCount = Math.min(13, 5 + Math.floor(safeStage * 0.85));
  const spawnCol = Math.floor(cols / 2);
  const spawnRow = rows - 2;

  for (let i = 0; i < clusterCount; i++) {
    const kind = obstacleKinds[Math.floor(rng() * obstacleKinds.length)];
    const w = rng() < 0.62 ? 2 : 1;
    const h = w === 1 ? (rng() < 0.7 ? 2 : 1) : rng() < 0.45 ? 2 : 1;
    const c0 = 2 + Math.floor(rng() * Math.max(1, cols - 4 - w + 1));
    const r0 = 2 + Math.floor(rng() * Math.max(1, rows - 5 - h + 1));

    // Keep immediate spawn pad open
    if (Math.abs(c0 - spawnCol) <= 1 && r0 >= spawnRow - 2) {
      continue;
    }

    for (let dr = 0; dr < h; dr++) {
      for (let dc = 0; dc < w; dc++) {
        tiles[r0 + dr][c0 + dc] = kind;
      }
    }
  }

  // Stage 1 iconic symmetrical cover layout near player so first tap-to-kill curves cleanly around crates!
  if (safeStage === 1) {
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        tiles[r][c] = 'floor';
      }
    }
    const preset: [number, number, TileKind][] = [
      [2, 3, 'wall'],
      [3, 3, 'wall'],
      [2, 4, 'crate_hazard'],
      [7, 3, 'crate_orange'],
      [8, 3, 'crate_orange'],
      [3, 7, 'crate_orange'],
      [4, 7, 'crate_orange'],
      [3, 8, 'wall'],
      [4, 8, 'wall'],
      [7, 7, 'crate_hazard'],
      [8, 7, 'crate_orange'],
      [2, 11, 'wall'],
      [3, 11, 'crate_orange'],
      [7, 11, 'crate_orange'],
      [8, 11, 'wall'],
    ];
    for (const [c, r, kind] of preset) {
      if (c < cols - 1 && r < rows - 1) tiles[r][c] = kind;
    }
  }

  // Ensure connectivity from spawn tile — carve corridors through any blocked zones
  let reachable = getReachableMask({ cols, rows, tileSize, tiles }, spawnCol, spawnRow);
  const floorCells: { c: number; r: number }[] = [];
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (isTileWalkable(tiles[r][c]) && !reachable[r][c]) {
        // Re-open isolated pockets to main floor corridor
        tiles[r][c] = 'floor';
        // Also clear a step toward center so it connects cleanly
        const midC = c < spawnCol ? c + 1 : c > spawnCol ? c - 1 : c;
        tiles[r][midC] = 'floor';
        const midR = r < spawnRow ? r + 1 : r > spawnRow ? r - 1 : r;
        tiles[midR][c] = 'floor';
      }
    }
  }

  reachable = getReachableMask({ cols, rows, tileSize, tiles }, spawnCol, spawnRow);
  for (let r = 1; r < rows - 2; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (reachable[r][c] && (Math.abs(c - spawnCol) > 1 || r < spawnRow - 3)) {
        floorCells.push({ c, r });
      }
    }
  }

  const grid: WarehouseGrid = { cols, rows, tileSize, tiles };
  const spawnPos = tileCenter(spawnCol, spawnRow, tileSize);

  // Place patrolling guards safely away from spawn
  const guardCount = safeStage === 1 ? 3 : Math.min(8, 2 + Math.ceil(safeStage * 0.65));
  const guards: GuardEntity[] = [];
  const candidates = [...floorCells].sort((a, b) => a.r - b.r);

  const pickCellWithDistance = (minSpacingTiles: number): { c: number; r: number } | null => {
    for (let attempt = 0; attempt < 60; attempt++) {
      const idx = Math.floor(rng() * Math.max(1, candidates.length));
      const cell = candidates[idx];
      if (!cell) break;
      const farEnough = guards.every(
        (g) => Math.hypot(g.x - tileCenter(cell.c, cell.r).x, g.y - tileCenter(cell.c, cell.r).y) > tileSize * minSpacingTiles
      );
      if (farEnough && Math.hypot(cell.c - spawnCol, cell.r - spawnRow) >= 3.2) {
        return cell;
      }
    }
    return candidates[0] ?? null;
  };

  for (let i = 0; i < guardCount; i++) {
    const startCell =
      safeStage === 1
        ? [
            { c: 5, r: 9 },
            { c: 6, r: 5 },
            { c: 5, r: 2 },
          ][i]
        : pickCellWithDistance(2.3);

    if (!startCell || !reachable[startCell.r]?.[startCell.c]) continue;

    // Build a connected 2..3 point patrol loop using reachable neighbor cells
    const patrolPoints: Vec2[] = [tileCenter(startCell.c, startCell.r, tileSize)];
    let curC = startCell.c;
    let curR = startCell.r;
    const offsets = [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
      [1, 0],
      [0, 1],
    ];
    for (let step = 0; step < 2; step++) {
      const [dc, dr] = offsets[Math.floor(rng() * offsets.length)];
      const nc = Math.max(1, Math.min(cols - 2, curC + dc));
      const nr = Math.max(1, Math.min(rows - 4, curR + dr));
      // Verify step path has walkable intermediate tile
      const midC = Math.round((curC + nc) / 2);
      const midR = Math.round((curR + nr) / 2);
      if (reachable[nr][nc] && isTileWalkable(tiles[midR][midC])) {
        patrolPoints.push(tileCenter(nc, nr, tileSize));
        curC = nc;
        curR = nr;
      }
    }

    const arch = pickGuardArchetype(safeStage, i, rng);
    const startPos = patrolPoints[0];
    const nextPos = patrolPoints[1] ?? { x: startPos.x + 1, y: startPos.y };
    const initAngle = Math.atan2(nextPos.y - startPos.y, nextPos.x - startPos.x);

    guards.push({
      id: `guard_${safeStage}_${i}`,
      archetype: arch,
      x: startPos.x,
      y: startPos.y,
      angle: initAngle,
      targetAngle: initAngle,
      alive: true,
      patrolPoints,
      patrolIndex: patrolPoints.length > 1 ? 1 : 0,
      waitTimer: 0.25 + rng() * 0.6,
      alertState: 'patrol',
      alertTimer: 0,
      fireCooldown: GUARD_ARCHETYPES[arch].reactionDelay,
      lastSeenPos: null,
      visionPolygon: [],
      deathTimer: 0,
    });
  }

  // Add Laser Tripwires across horizontal gaps starting Stage 2 (plus 1 showcase laser on Stage 1 side flank!)
  const lasers: LaserTurret[] = [];
  const maxLasers = safeStage === 1 ? 1 : Math.min(3, Math.floor(safeStage / 2) + 1);
  for (let r = 3; r < rows - 4 && lasers.length < maxLasers; r += 4) {
    // Look for an anchor wall/crate adjacent to at least 2 walkable floor tiles horizontally
    for (let c = 1; c < cols - 4; c++) {
      if (!isTileWalkable(tiles[r][c]) && isTileWalkable(tiles[r][c + 1]) && isTileWalkable(tiles[r][c + 2])) {
        let endC = c + 1;
        while (endC < cols - 1 && isTileWalkable(tiles[r][endC])) {
          endC++;
        }
        if (endC - c >= 3 && endC - c <= 5) {
          lasers.push({
            id: `laser_${safeStage}_${lasers.length}`,
            origin: { x: (c + 0.96) * tileSize, y: (r + 0.5) * tileSize },
            end: { x: (endC + 0.04) * tileSize, y: (r + 0.5) * tileSize },
            dirAngle: 0,
            cycleOffset: lasers.length * 1.15,
            onDuration: 2.1,
            offDuration: 1.65,
            state: 'active',
          });
          break;
        }
      }
    }
  }

  // Place 1..2 Glowing Diamond Pedestal Vaults in side corners
  const gemVaults: GemVault[] = [];
  const vaultCorners: [number, number][] = [
    [cols - 2, 1],
    [1, 1],
    [cols - 2, Math.floor(rows / 2)],
  ];
  for (const [vc, vr] of vaultCorners) {
    if (gemVaults.length >= (safeStage >= 3 ? 2 : 1)) break;
    if (reachable[vr]?.[vc]) {
      const p = tileCenter(vc, vr, tileSize);
      gemVaults.push({
        id: `vault_${safeStage}_${gemVaults.length}`,
        x: p.x,
        y: p.y,
        amount: 25 + Math.min(35, safeStage * 5),
        collected: false,
      });
    }
  }

  return {
    stageNumber: safeStage,
    themeId,
    grid,
    spawnPos,
    guards,
    lasers,
    gemVaults,
  };
}
