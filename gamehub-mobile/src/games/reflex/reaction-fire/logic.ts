// ============================================================
// Hunter Assassin — Pure Stealth Engine, A* Pathfinding & Raycast FOV
// Zero React/RN dependencies: 100% deterministic & unit-testable.
// ============================================================

import {
  generateStageBlueprint,
  isTileWalkable,
  tileCenter,
  WAREHOUSE_TILE_SIZE,
} from './levels';
import { getSkinById, GUARD_ARCHETYPES } from './themes';
import type {
  AssassinSkinId,
  BulletTracer,
  CompoundThemeId,
  FloatingCallout,
  GemParticle,
  GuardEntity,
  HunterGameState,
  SlashEffect,
  Vec2,
  WarehouseGrid,
} from './types';

export type HunterEventType =
  | 'kill'
  | 'shieldBlock'
  | 'gemVault'
  | 'laserHit'
  | 'shot'
  | 'playerHit'
  | 'alert'
  | 'won'
  | 'lost';

const PLAYER_RADIUS = 13;
const GUARD_RADIUS = 14;
const LOCK_ON_RADIUS = 56;
const SHIELD_FRONT_HALF_RAD = (64 * Math.PI) / 180;
const RAYCAST_STEPS_PER_CONE = 18;

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}`;
}

export function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function lerpAngle(current: number, target: number, maxDelta: number): number {
  const diff = normalizeAngle(target - current);
  if (Math.abs(diff) <= maxDelta) return target;
  return normalizeAngle(current + Math.sign(diff) * maxDelta);
}

export function worldToCell(
  x: number,
  y: number,
  grid: WarehouseGrid
): { col: number; row: number } {
  return {
    col: Math.max(0, Math.min(grid.cols - 1, Math.floor(x / grid.tileSize))),
    row: Math.max(0, Math.min(grid.rows - 1, Math.floor(y / grid.tileSize))),
  };
}

export function isPointWalkable(
  x: number,
  y: number,
  radius: number,
  grid: WarehouseGrid
): boolean {
  const { tileSize, cols, rows, tiles } = grid;
  const minC = Math.floor((x - radius) / tileSize);
  const maxC = Math.floor((x + radius) / tileSize);
  const minR = Math.floor((y - radius) / tileSize);
  const maxR = Math.floor((y + radius) / tileSize);

  if (minC < 0 || maxC >= cols || minR < 0 || maxR >= rows) return false;
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      if (!isTileWalkable(tiles[r][c])) return false;
    }
  }
  return true;
}

export function hasLineOfSight(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  grid: WarehouseGrid,
  clearance = 0
): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return true;

  const step = 6;
  const count = Math.ceil(dist / step);
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const px = ax + dx * t;
    const py = ay + dy * t;
    if (clearance > 0) {
      if (!isPointWalkable(px, py, clearance, grid)) return false;
    } else {
      const { col, row } = worldToCell(px, py, grid);
      if (!isTileWalkable(grid.tiles[row][col])) return false;
    }
  }
  return true;
}

export function raycastDistance(
  ox: number,
  oy: number,
  angle: number,
  maxDist: number,
  grid: WarehouseGrid
): Vec2 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const coarseStep = 8;
  let d = 0;

  while (d < maxDist) {
    d = Math.min(maxDist, d + coarseStep);
    const rx = ox + cos * d;
    const ry = oy + sin * d;
    const col = Math.floor(rx / grid.tileSize);
    const row = Math.floor(ry / grid.tileSize);
    if (
      col < 0 ||
      col >= grid.cols ||
      row < 0 ||
      row >= grid.rows ||
      !isTileWalkable(grid.tiles[row][col])
    ) {
      // Binary-refine the wall edge so light clips crisply onto crate surfaces
      let lo = Math.max(0, d - coarseStep);
      let hi = d;
      for (let b = 0; b < 3; b++) {
        const mid = (lo + hi) * 0.5;
        const mx = ox + cos * mid;
        const my = oy + sin * mid;
        const mc = Math.floor(mx / grid.tileSize);
        const mr = Math.floor(my / grid.tileSize);
        if (
          mc >= 0 &&
          mc < grid.cols &&
          mr >= 0 &&
          mr < grid.rows &&
          isTileWalkable(grid.tiles[mr][mc])
        ) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return { x: ox + cos * lo, y: oy + sin * lo };
    }
  }

  return { x: ox + cos * maxDist, y: oy + sin * maxDist };
}

export function computeVisionPolygon(guard: GuardEntity, grid: WarehouseGrid): Vec2[] {
  if (!guard.alive) return [];
  const arch = GUARD_ARCHETYPES[guard.archetype];
  const halfFov = ((arch.fovDeg * Math.PI) / 180) * 0.5;
  const poly: Vec2[] = [{ x: guard.x, y: guard.y }];

  for (let i = 0; i <= RAYCAST_STEPS_PER_CONE; i++) {
    const t = i / RAYCAST_STEPS_PER_CONE;
    const rayAngle = guard.angle - halfFov + t * halfFov * 2;
    poly.push(raycastDistance(guard.x, guard.y, rayAngle, arch.visionRange, grid));
  }
  return poly;
}

export function canGuardSeePoint(
  guard: GuardEntity,
  px: number,
  py: number,
  grid: WarehouseGrid
): boolean {
  if (!guard.alive) return false;
  const arch = GUARD_ARCHETYPES[guard.archetype];
  const dx = px - guard.x;
  const dy = py - guard.y;
  const dist = Math.hypot(dx, dy);
  if (dist > arch.visionRange) return false;

  const angleToPoint = Math.atan2(dy, dx);
  const diff = Math.abs(normalizeAngle(angleToPoint - guard.angle));
  const halfFov = ((arch.fovDeg * Math.PI) / 180) * 0.5;
  if (diff > halfFov) return false;

  return hasLineOfSight(guard.x, guard.y, px, py, grid, 0);
}

function findNearestWalkableCell(
  targetCol: number,
  targetRow: number,
  grid: WarehouseGrid
): { col: number; row: number } | null {
  if (
    targetCol >= 0 &&
    targetCol < grid.cols &&
    targetRow >= 0 &&
    targetRow < grid.rows &&
    isTileWalkable(grid.tiles[targetRow][targetCol])
  ) {
    return { col: targetCol, row: targetRow };
  }

  for (let radius = 1; radius <= 2; radius++) {
    let bestCell: { col: number; row: number } | null = null;
    let bestDist = Infinity;
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        const nc = targetCol + dc;
        const nr = targetRow + dr;
        if (
          nc > 0 &&
          nc < grid.cols - 1 &&
          nr > 0 &&
          nr < grid.rows - 1 &&
          isTileWalkable(grid.tiles[nr][nc])
        ) {
          const d = dc * dc + dr * dr;
          if (d < bestDist) {
            bestDist = d;
            bestCell = { col: nc, row: nr };
          }
        }
      }
    }
    if (bestCell) return bestCell;
  }
  return null;
}

/**
 * Computes obstacle-avoiding A* path from startPos to targetPos,
 * smoothed via line-of-sight string pulling for sleek stealth dashes.
 */
export function findGridPath(
  grid: WarehouseGrid,
  startPos: Vec2,
  targetPos: Vec2
): Vec2[] {
  const startCell = worldToCell(startPos.x, startPos.y, grid);
  const rawTargetCell = worldToCell(targetPos.x, targetPos.y, grid);
  const goalCell = findNearestWalkableCell(rawTargetCell.col, rawTargetCell.row, grid);
  if (!goalCell) return [];

  if (startCell.col === goalCell.col && startCell.row === goalCell.row) {
    const safeEnd = isPointWalkable(targetPos.x, targetPos.y, PLAYER_RADIUS, grid)
      ? targetPos
      : tileCenter(goalCell.col, goalCell.row, grid.tileSize);
    return [safeEnd];
  }

  const { cols, rows, tiles } = grid;
  const total = cols * rows;
  const idxOf = (c: number, r: number) => r * cols + c;

  const gScore = new Float64Array(total).fill(Infinity);
  const fScore = new Float64Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const open: number[] = [];

  const startIdx = idxOf(startCell.col, startCell.row);
  const goalIdx = idxOf(goalCell.col, goalCell.row);

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(goalCell.col - startCell.col, goalCell.row - startCell.row);
  open.push(startIdx);

  const dirs: [number, number, number][] = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ];

  let found = false;
  while (open.length > 0) {
    let bestPos = 0;
    let bestF = fScore[open[0]];
    for (let i = 1; i < open.length; i++) {
      const f = fScore[open[i]];
      if (f < bestF) {
        bestF = f;
        bestPos = i;
      }
    }
    const current = open[bestPos];
    open[bestPos] = open[open.length - 1];
    open.pop();

    if (current === goalIdx) {
      found = true;
      break;
    }
    closed[current] = 1;

    const cc = current % cols;
    const cr = Math.floor(current / cols);

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc <= 0 || nc >= cols - 1 || nr <= 0 || nr >= rows - 1) continue;
      if (!isTileWalkable(tiles[nr][nc])) continue;
      // Strict corner-cutting guard for diagonal steps
      if (dc !== 0 && dr !== 0) {
        if (!isTileWalkable(tiles[cr][nc]) || !isTileWalkable(tiles[nr][cc])) {
          continue;
        }
      }
      const nIdx = idxOf(nc, nr);
      if (closed[nIdx]) continue;

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(goalCell.col - nc, goalCell.row - nr);
        if (!open.includes(nIdx)) {
          open.push(nIdx);
        }
      }
    }
  }

  if (!found) return [];

  const rawPoints: Vec2[] = [];
  let trace = goalIdx;
  while (trace !== -1 && trace !== startIdx) {
    const tc = trace % cols;
    const tr = Math.floor(trace / cols);
    rawPoints.push(tileCenter(tc, tr, grid.tileSize));
    trace = cameFrom[trace];
  }
  rawPoints.reverse();

  // Preserve exact click point inside final tile if safely walkable
  if (rawPoints.length > 0 && isPointWalkable(targetPos.x, targetPos.y, PLAYER_RADIUS, grid)) {
    rawPoints[rawPoints.length - 1] = { x: targetPos.x, y: targetPos.y };
  }

  // String-pull line-of-sight smoothing for sleek curved/diagonal warehouse sneaking
  const smoothed: Vec2[] = [];
  let anchor = startPos;
  let i = 0;
  while (i < rawPoints.length) {
    let furthest = i;
    for (let j = rawPoints.length - 1; j > i; j--) {
      if (hasLineOfSight(anchor.x, anchor.y, rawPoints[j].x, rawPoints[j].y, grid, PLAYER_RADIUS - 2)) {
        furthest = j;
        break;
      }
    }
    smoothed.push(rawPoints[furthest]);
    anchor = rawPoints[furthest];
    i = furthest + 1;
  }

  return smoothed;
}

function pointToSegmentDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function spawnGemExplosion(
  state: HunterGameState,
  x: number,
  y: number,
  count: number
): void {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.22;
    const speed = 78 + (i % 4) * 34;
    const gp: GemParticle = {
      id: nextUid('gem'),
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.72,
      maxLife: 0.72,
      size: 9 + (i % 3) * 2.5,
    };
    state.gemParticles.push(gp);
  }
}

export function createHunterGameState(
  stageNumber: number,
  skinId: AssassinSkinId = 'viper_ranger',
  pinnedTheme: CompoundThemeId | 'auto' = 'auto'
): HunterGameState {
  const blueprint = generateStageBlueprint(stageNumber, pinnedTheme);
  const skin = getSkinById(skinId);
  const worldWidth = blueprint.grid.cols * blueprint.grid.tileSize;
  const worldHeight = blueprint.grid.rows * blueprint.grid.tileSize;

  const guards = blueprint.guards.map((g) => ({
    ...g,
    visionPolygon: computeVisionPolygon(g, blueprint.grid),
  }));

  return {
    stageNumber: blueprint.stageNumber,
    themeId: blueprint.themeId,
    skinId: skin.id,
    status: 'playing',
    grid: blueprint.grid,
    worldWidth,
    worldHeight,
    player: {
      x: blueprint.spawnPos.x,
      y: blueprint.spawnPos.y,
      angle: -Math.PI * 0.5,
      hp: skin.maxHp,
      maxHp: skin.maxHp,
      speed: skin.speed,
      path: [],
      targetGuardId: null,
      invulnTimer: 0,
      slashAnim: 0,
      stepPhase: 0,
      shieldBounceTimer: 0,
    },
    guards,
    lasers: blueprint.lasers,
    gemVaults: blueprint.gemVaults,
    bullets: [],
    gemParticles: [],
    slashes: [],
    callouts: [],
    totalTargets: guards.length,
    eliminatedCount: 0,
    gemsCollectedThisRun: 0,
    comboCount: 0,
    comboTimer: 0,
    stageTime: 0,
    cameraX: Math.max(0, blueprint.spawnPos.x - 195),
    cameraY: Math.max(0, blueprint.spawnPos.y - 420),
    lootRingTimer: 0,
    lootRingPos: null,
    alertBanner:
      blueprint.stageNumber === 1
        ? 'TAP FLOOR TO SNEAK • TAP GUARD TO KILL'
        : null,
    alertBannerTimer: blueprint.stageNumber === 1 ? 4.5 : 0,
  };
}

/**
 * Handles player world-coordinate tap: locks on to nearby guard for
 * Tap-to-Kill tracking OR computes shortest A* path around crates.
 */
export function issueTapCommand(
  state: HunterGameState,
  worldX: number,
  worldY: number
): HunterGameState {
  if (state.status !== 'playing') return state;

  let lockedGuard: GuardEntity | null = null;
  let bestDist = LOCK_ON_RADIUS;
  for (const g of state.guards) {
    if (!g.alive) continue;
    const d = Math.hypot(g.x - worldX, g.y - worldY);
    if (d <= bestDist) {
      bestDist = d;
      lockedGuard = g;
    }
  }

  const dest = lockedGuard
    ? { x: lockedGuard.x, y: lockedGuard.y }
    : { x: worldX, y: worldY };

  const path = findGridPath(state.grid, { x: state.player.x, y: state.player.y }, dest);
  if (path.length === 0 && !lockedGuard) return state;

  return {
    ...state,
    player: {
      ...state.player,
      path,
      targetGuardId: lockedGuard ? lockedGuard.id : null,
    },
  };
}

export function stepHunterTick(
  prevState: HunterGameState,
  rawDt: number,
  viewportWidth: number,
  viewportHeight: number
): { state: HunterGameState; events: HunterEventType[] } {
  if (prevState.status !== 'playing') {
    return { state: prevState, events: [] };
  }

  const dt = Math.min(0.05, Math.max(0.001, rawDt));
  const events: HunterEventType[] = [];
  const skin = getSkinById(prevState.skinId);

  const state: HunterGameState = {
    ...prevState,
    stageTime: prevState.stageTime + dt,
    comboTimer: Math.max(0, prevState.comboTimer - dt),
    comboCount: prevState.comboTimer - dt <= 0 ? 0 : prevState.comboCount,
    lootRingTimer: Math.max(0, prevState.lootRingTimer - dt),
    alertBannerTimer: Math.max(0, prevState.alertBannerTimer - dt),
    alertBanner:
      prevState.alertBannerTimer - dt <= 0 ? null : prevState.alertBanner,
    player: {
      ...prevState.player,
      path: [...prevState.player.path],
      invulnTimer: Math.max(0, prevState.player.invulnTimer - dt),
      slashAnim: Math.max(0, prevState.player.slashAnim - dt),
      shieldBounceTimer: Math.max(0, prevState.player.shieldBounceTimer - dt),
    },
    guards: prevState.guards.map((g) => ({ ...g })),
    lasers: prevState.lasers.map((l) => ({ ...l })),
    gemVaults: prevState.gemVaults.map((v) => ({ ...v })),
    bullets: prevState.bullets.map((b) => ({ ...b })),
    gemParticles: prevState.gemParticles.map((p) => ({ ...p })),
    slashes: prevState.slashes.map((s) => ({ ...s })),
    callouts: prevState.callouts.map((c) => ({ ...c })),
  };

  // 1. Live tracking if locked onto a patrolling guard
  if (state.player.targetGuardId) {
    const locked = state.guards.find((g) => g.id === state.player.targetGuardId);
    if (!locked || !locked.alive) {
      state.player.targetGuardId = null;
    } else {
      const updatedPath = findGridPath(
        state.grid,
        { x: state.player.x, y: state.player.y },
        { x: locked.x, y: locked.y }
      );
      if (updatedPath.length > 0) {
        state.player.path = updatedPath;
      }
    }
  }

  // 2. Move Player Assassin along A* waypoints
  if (state.player.path.length > 0) {
    let remainingMove = state.player.speed * dt;
    while (remainingMove > 0 && state.player.path.length > 0) {
      const nextPt = state.player.path[0];
      const dx = nextPt.x - state.player.x;
      const dy = nextPt.y - state.player.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= remainingMove) {
        state.player.x = nextPt.x;
        state.player.y = nextPt.y;
        if (dist > 0.5) {
          state.player.angle = Math.atan2(dy, dx);
        }
        state.player.path.shift();
        remainingMove -= dist;
      } else {
        const nx = dx / dist;
        const ny = dy / dist;
        state.player.x += nx * remainingMove;
        state.player.y += ny * remainingMove;
        state.player.angle = Math.atan2(ny, nx);
        state.player.stepPhase += dt * 15;
        remainingMove = 0;
      }
    }
  }

  // 3. Collect Diamond Pedestal Vaults
  for (const vault of state.gemVaults) {
    if (vault.collected) continue;
    if (Math.hypot(vault.x - state.player.x, vault.y - state.player.y) <= 32) {
      vault.collected = true;
      const bonus = Math.round(vault.amount * (1 + skin.gemBonusPct / 100));
      state.gemsCollectedThisRun += bonus;
      state.lootRingTimer = 0.65;
      state.lootRingPos = { x: vault.x, y: vault.y };
      spawnGemExplosion(state, vault.x, vault.y, 14);
      state.callouts.push({
        id: nextUid('call'),
        x: vault.x,
        y: vault.y - 16,
        text: `+${bonus}`,
        color: '#22C55E',
        life: 0.95,
      });
      events.push('gemVault');
    }
  }

  // 4. Laser Tripwire Cycling & Collision
  for (const laser of state.lasers) {
    const period = laser.onDuration + laser.offDuration;
    const t = (state.stageTime + laser.cycleOffset) % period;
    if (t < laser.onDuration) {
      laser.state = 'active';
    } else if (t > period - 0.55) {
      laser.state = 'warning';
    } else {
      laser.state = 'off';
    }

    if (laser.state === 'active' && state.player.invulnTimer <= 0) {
      const distToBeam = pointToSegmentDist(
        state.player.x,
        state.player.y,
        laser.origin.x,
        laser.origin.y,
        laser.end.x,
        laser.end.y
      );
      if (distToBeam <= PLAYER_RADIUS + 3) {
        state.player.hp = Math.max(0, state.player.hp - 1);
        state.player.invulnTimer = 0.78;
        state.alertBanner = 'LASER TRIPPED! GUARDS ALERTED!';
        state.alertBannerTimer = 1.6;
        state.callouts.push({
          id: nextUid('call'),
          x: state.player.x,
          y: state.player.y - 20,
          text: '-1 HP LASER!',
          color: '#EF4444',
          life: 0.9,
        });
        events.push('laserHit');
        events.push('playerHit');
        for (const g of state.guards) {
          if (g.alive && Math.hypot(g.x - state.player.x, g.y - state.player.y) <= 280) {
            g.alertState = 'alert';
            g.alertTimer = 3.0;
            g.lastSeenPos = { x: state.player.x, y: state.player.y };
          }
        }
      }
    }
  }

  // 5. Assassination Melee vs Riot Shield Front-Block Check
  const killRadius =
    skin.id === 'crimson_hood' ? PLAYER_RADIUS + GUARD_RADIUS + 18 : PLAYER_RADIUS + GUARD_RADIUS + 14;

  for (const guard of state.guards) {
    if (!guard.alive) {
      guard.deathTimer = Math.min(1, guard.deathTimer + dt * 2.5);
      continue;
    }

    const dx = guard.x - state.player.x;
    const dy = guard.y - state.player.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= killRadius && state.player.shieldBounceTimer <= 0) {
      const arch = GUARD_ARCHETYPES[guard.archetype];
      if (arch.hasShield) {
        // Angle from guard to player — is player standing directly in front of Riot Shield?
        const angleGuardToPlayer = Math.atan2(state.player.y - guard.y, state.player.x - guard.x);
        const frontDiff = Math.abs(normalizeAngle(angleGuardToPlayer - guard.angle));

        if (frontDiff < SHIELD_FRONT_HALF_RAD) {
          // Blocked by ballistic shield! Bounce assassin back & force flank!
          const pushDist = 30;
          const bx = guard.x + Math.cos(angleGuardToPlayer) * (killRadius + pushDist);
          const by = guard.y + Math.sin(angleGuardToPlayer) * (killRadius + pushDist);
          if (isPointWalkable(bx, by, PLAYER_RADIUS, state.grid)) {
            state.player.x = bx;
            state.player.y = by;
          }
          state.player.path = [];
          state.player.targetGuardId = null;
          state.player.shieldBounceTimer = 0.36;
          guard.alertState = 'alert';
          guard.alertTimer = 2.6;
          guard.fireCooldown = arch.reactionDelay + skin.reactionBonusMs / 1000;
          guard.lastSeenPos = { x: state.player.x, y: state.player.y };

          state.slashes.push({
            id: nextUid('sl'),
            x: (guard.x + state.player.x) * 0.5,
            y: (guard.y + state.player.y) * 0.5,
            angle: angleGuardToPlayer,
            life: 0.35,
            color: '#93C5FD',
            label: 'SHIELD!',
          });
          state.callouts.push({
            id: nextUid('call'),
            x: guard.x,
            y: guard.y - 24,
            text: 'SHIELD! FLANK BEHIND!',
            color: '#38BDF8',
            life: 1.15,
          });
          state.alertBanner = 'RIOT SHIELD FRONT IMMUNE — FLANK BEHIND!';
          state.alertBannerTimer = 1.8;
          events.push('shieldBlock');
          continue;
        }
      }

      // Clean Stealth Assassination!
      guard.alive = false;
      guard.deathTimer = 0.01;
      guard.visionPolygon = [];
      state.eliminatedCount += 1;
      state.player.slashAnim = 0.3;
      if (state.player.targetGuardId === guard.id) {
        state.player.targetGuardId = null;
      }

      state.comboCount = state.comboTimer > 0 ? state.comboCount + 1 : 1;
      state.comboTimer = 3.2;
      const baseReward = arch.rewardGems + (state.comboCount - 1) * 12;
      const reward = Math.min(99, Math.round(baseReward * (1 + skin.gemBonusPct / 100)));
      state.gemsCollectedThisRun += reward;
      state.lootRingTimer = 0.55;
      state.lootRingPos = { x: guard.x, y: guard.y };

      spawnGemExplosion(state, guard.x, guard.y, 12);
      const sl: SlashEffect = {
        id: nextUid('sl'),
        x: guard.x,
        y: guard.y,
        angle: state.player.angle,
        life: 0.32,
        color: skin.accentColor,
      };
      state.slashes.push(sl);
      state.callouts.push({
        id: nextUid('call'),
        x: guard.x + 8,
        y: guard.y - 22,
        text: `+${reward}`,
        color: '#4ADE80',
        life: 0.95,
      });
      events.push('kill');
    }
  }

  // 6. Guard Patrol AI, Raycast Vision Detection & Gunfire
  for (const guard of state.guards) {
    if (!guard.alive) continue;
    const arch = GUARD_ARCHETYPES[guard.archetype];
    const seesPlayer = canGuardSeePoint(guard, state.player.x, state.player.y, state.grid);

    if (seesPlayer) {
      if (guard.alertState !== 'alert') {
        guard.fireCooldown = arch.reactionDelay + skin.reactionBonusMs / 1000;
        events.push('alert');
      }
      guard.alertState = 'alert';
      guard.alertTimer = 2.6;
      guard.lastSeenPos = { x: state.player.x, y: state.player.y };

      const targetAng = Math.atan2(state.player.y - guard.y, state.player.x - guard.x);
      guard.targetAngle = targetAng;
      guard.angle = lerpAngle(guard.angle, targetAng, dt * 6.8);

      guard.fireCooldown -= dt;
      if (guard.fireCooldown <= 0) {
        guard.fireCooldown = 0.62;
        const muzzleX = guard.x + Math.cos(guard.angle) * 20;
        const muzzleY = guard.y + Math.sin(guard.angle) * 20;
        const burst = arch.burstCount;
        for (let b = 0; b < burst; b++) {
          const offset = burst === 1 ? 0 : (b - (burst - 1) * 0.5) * 0.14;
          const shotAngle = guard.angle + offset;
          state.bullets.push({
            id: nextUid('bul'),
            x: muzzleX,
            y: muzzleY,
            prevX: muzzleX,
            prevY: muzzleY,
            vx: Math.cos(shotAngle) * 460,
            vy: Math.sin(shotAngle) * 460,
            life: 0.85,
            alive: true,
          });
        }
        events.push('shot');
      }
    } else if (guard.alertState === 'alert') {
      guard.alertTimer -= dt;
      if (guard.lastSeenPos && guard.alertTimer > 0) {
        const dx = guard.lastSeenPos.x - guard.x;
        const dy = guard.lastSeenPos.y - guard.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const aim = Math.atan2(dy, dx);
          guard.angle = lerpAngle(guard.angle, aim, dt * 4.5);
          const step = arch.patrolSpeed * 1.15 * dt;
          const nx = guard.x + (dx / dist) * step;
          const ny = guard.y + (dy / dist) * step;
          if (isPointWalkable(nx, ny, GUARD_RADIUS, state.grid)) {
            guard.x = nx;
            guard.y = ny;
          }
        } else {
          // Sweep flashlight while searching
          guard.angle = normalizeAngle(guard.angle + dt * 2.1);
        }
      } else {
        guard.alertState = 'patrol';
        guard.lastSeenPos = null;
      }
    } else {
      // Standard warehouse patrol loop
      if (guard.waitTimer > 0) {
        guard.waitTimer -= dt;
        guard.angle = lerpAngle(guard.angle, guard.targetAngle, dt * 2.6);
      } else if (guard.patrolPoints.length > 1) {
        const wp = guard.patrolPoints[guard.patrolIndex];
        const dx = wp.x - guard.x;
        const dy = wp.y - guard.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 6) {
          guard.patrolIndex = (guard.patrolIndex + 1) % guard.patrolPoints.length;
          const nextWp = guard.patrolPoints[guard.patrolIndex];
          guard.targetAngle = Math.atan2(nextWp.y - guard.y, nextWp.x - guard.x);
          guard.waitTimer = 0.55;
        } else {
          const aim = Math.atan2(dy, dx);
          guard.targetAngle = aim;
          guard.angle = lerpAngle(guard.angle, aim, dt * 5.2);
          const step = arch.patrolSpeed * dt;
          const nx = guard.x + (dx / dist) * step;
          const ny = guard.y + (dy / dist) * step;
          if (isPointWalkable(nx, ny, GUARD_RADIUS, state.grid)) {
            guard.x = nx;
            guard.y = ny;
          } else {
            guard.patrolIndex = (guard.patrolIndex + 1) % guard.patrolPoints.length;
            guard.waitTimer = 0.4;
          }
        }
      } else {
        // Stationary sentry sweeps corridor back and forth
        const sweep = Math.sin(state.stageTime * 1.2 + guard.x * 0.02) * 0.9;
        guard.angle = lerpAngle(guard.angle, guard.targetAngle + sweep * dt, dt * 2);
      }
    }

    guard.visionPolygon = computeVisionPolygon(guard, state.grid);
  }

  // 7. Update Bullets & Check Player Hit
  for (const b of state.bullets) {
    if (!b.alive) continue;
    b.prevX = b.x;
    b.prevY = b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;

    const { col, row } = worldToCell(b.x, b.y, state.grid);
    if (b.life <= 0 || !isTileWalkable(state.grid.tiles[row][col])) {
      b.alive = false;
      continue;
    }

    if (
      state.player.invulnTimer <= 0 &&
      pointToSegmentDist(state.player.x, state.player.y, b.prevX, b.prevY, b.x, b.y) <=
        PLAYER_RADIUS + 2
    ) {
      b.alive = false;
      state.player.hp = Math.max(0, state.player.hp - 1);
      state.player.invulnTimer = 0.65;
      state.callouts.push({
        id: nextUid('call'),
        x: state.player.x,
        y: state.player.y - 22,
        text: '-1 HP',
        color: '#EF4444',
        life: 0.9,
      });
      events.push('playerHit');
    }
  }
  state.bullets = state.bullets.filter((b) => b.alive);

  // 8. Update Gem Bursts, Slashes & Floating Callouts
  for (const p of state.gemParticles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.9;
    p.vy *= 0.9;
    p.life -= dt;
  }
  state.gemParticles = state.gemParticles.filter((p) => p.life > 0);

  for (const s of state.slashes) s.life -= dt;
  state.slashes = state.slashes.filter((s) => s.life > 0);

  for (const c of state.callouts) {
    c.y -= 28 * dt;
    c.life -= dt;
  }
  state.callouts = state.callouts.filter((c) => c.life > 0);

  // 9. Smooth Chase Camera clamped cleanly to warehouse bounds
  const safeW = Math.max(200, viewportWidth);
  const safeH = Math.max(300, viewportHeight);
  const targetCamX =
    state.worldWidth <= safeW
      ? (state.worldWidth - safeW) * 0.5
      : Math.max(0, Math.min(state.worldWidth - safeW, state.player.x - safeW * 0.5));
  const targetCamY =
    state.worldHeight <= safeH
      ? (state.worldHeight - safeH) * 0.5
      : Math.max(0, Math.min(state.worldHeight - safeH, state.player.y - safeH * 0.54));

  const camBlend = Math.min(1, dt * 8.5);
  state.cameraX += (targetCamX - state.cameraX) * camBlend;
  state.cameraY += (targetCamY - state.cameraY) * camBlend;

  // 10. Resolve Win / Loss Status
  if (state.player.hp <= 0) {
    state.status = 'lost';
    state.player.path = [];
    events.push('lost');
  } else if (state.eliminatedCount >= state.totalTargets) {
    state.status = 'won';
    state.player.path = [];
    events.push('won');
  }

  return { state, events };
}

export function getWarehouseTileSize(): number {
  return WAREHOUSE_TILE_SIZE;
}
