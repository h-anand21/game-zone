// ============================================================
// Tower War - Tactical Conquest — Pure Real-Time Simulation Engine
// Fixed-timestep physics, obstacle collision, swipe-to-connect &
// swipe-to-cut gestures, watchtower snipers, rocket artillery,
// multi-faction AI commander, and deterministic win/loss checks.
// ============================================================

import { createStageBlueprint, getTierForTroops } from './levels';
import { FACTION_PALETTES } from './themes';
import type {
  ActiveLane,
  ArmorySkinId,
  BattleSpeed,
  BiomeId,
  FactionId,
  FloatingCallout,
  MarchingUnit,
  MapObstacle,
  RocketProjectile,
  TowerNode,
  TowerWarState,
  UpgradeLevels,
  Vec2,
  VoxelBurstParticle,
} from './types';

let uidSeq = 1;
const nextUid = (prefix: string) => `${prefix}_${uidSeq++}`;

export const TOWER_HIT_RADIUS = 28;
const UNIT_CLASH_DIST = 14;
const MAX_PARTICLES = 60;
const MAX_CALLOUTS = 14;

export interface StepEvents {
  spawnedTank: boolean;
  clashed: boolean;
  capturedBlue: boolean;
  lostBlueTower: boolean;
  upgradedBlue: boolean;
  turretFired: boolean;
  rocketLaunched: boolean;
  rocketHit: boolean;
  goldBroken: boolean;
  outcomeChanged: 'won' | 'lost' | null;
}

export function getMaxLanesForTier(tier: 1 | 2 | 3): number {
  return tier;
}

export function distanceSq(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

/**
 * Exact 2D segment-circle intersection check for lane-obstacle blocking
 */
export function segmentIntersectsCircle(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  r: number
): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-4) return distanceSq(ax, ay, cx, cy) <= r * r;
  let t = ((cx - ax) * dx + (cy - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const px = ax + t * dx;
  const py = ay + t * dy;
  return distanceSq(px, py, cx, cy) <= r * r;
}

/**
 * 2D segment-segment intersection for Swipe-to-Cut lane gestures
 */
export function segmentsIntersect(
  p1: Vec2,
  p2: Vec2,
  q1: Vec2,
  q2: Vec2
): boolean {
  const orient = (a: Vec2, b: Vec2, c: Vec2) =>
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

  const onBox = (a: Vec2, b: Vec2, c: Vec2) =>
    Math.min(a.x, b.x) - 0.5 <= c.x &&
    c.x <= Math.max(a.x, b.x) + 0.5 &&
    Math.min(a.y, b.y) - 0.5 <= c.y &&
    c.y <= Math.max(a.y, b.y) + 0.5;

  const d1 = orient(q1, q2, p1);
  const d2 = orient(q1, q2, p2);
  const d3 = orient(p1, p2, q1);
  const d4 = orient(p1, p2, q2);

  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return true;
  }
  if (Math.abs(d1) < 1e-3 && onBox(q1, q2, p1)) return true;
  if (Math.abs(d2) < 1e-3 && onBox(q1, q2, p2)) return true;
  if (Math.abs(d3) < 1e-3 && onBox(p1, p2, q1)) return true;
  if (Math.abs(d4) < 1e-3 && onBox(p1, p2, q2)) return true;
  return false;
}

export function isLaneBlockedByObstacle(
  from: TowerNode,
  to: TowerNode,
  obstacles: MapObstacle[]
): boolean {
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    if (!obs.alive || obs.kind === 'goldPile') continue;
    if (segmentIntersectsCircle(from.x, from.y, to.x, to.y, obs.x, obs.y, obs.radius + 5)) {
      return true;
    }
  }
  return false;
}

export function findTowerAtPoint(
  towers: TowerNode[],
  x: number,
  y: number,
  radius = TOWER_HIT_RADIUS
): TowerNode | null {
  let best: TowerNode | null = null;
  let bestD2 = radius * radius;
  for (let i = 0; i < towers.length; i++) {
    const t = towers[i];
    const d2 = distanceSq(t.x, t.y, x, y);
    if (d2 <= bestD2) {
      bestD2 = d2;
      best = t;
    }
  }
  return best;
}

export function createTowerWarState(
  stageNumber: number,
  skinId: ArmorySkinId = 'classic_steel',
  pinnedBiome: BiomeId | 'auto' = 'auto',
  upgrades: UpgradeLevels = { startTroops: 0, spawnRate: 0, marchSpeed: 0 },
  speed: BattleSpeed = 1
): TowerWarState {
  const bonusStart = upgrades.startTroops * 2;
  const bp = createStageBlueprint(stageNumber, pinnedBiome, bonusStart);
  return {
    stageNumber: bp.stageNumber,
    stageTitle: bp.title,
    biome: bp.biome,
    skinId,
    status: 'playing',
    speed,
    towers: bp.towers,
    lanes: [],
    units: [],
    obstacles: bp.obstacles,
    tracers: [],
    rockets: [],
    particles: [],
    smokePuffs: [],
    cutSlashes: [],
    callouts: [],
    missileCharges: 1 + (bp.stageNumber >= 6 ? 1 : 0),
    shieldCharges: 1 + (bp.stageNumber >= 4 ? 1 : 0),
    targetingMissile: false,
    elapsedMs: 0,
    aiThinkAccumMs: 650,
    planeShadowProgress: 0,
    shakeMs: 0,
    capturesCount: 0,
    unitsEliminated: 0,
    coinsEarnedThisStage: 0,
    score: 0,
    startBonusTroops: bonusStart,
    spawnRateMult: 1 + upgrades.spawnRate * 0.12,
    marchSpeedMult: 1 + upgrades.marchSpeed * 0.1,
    dragFromTowerId: null,
    dragTargetTowerId: null,
    dragCursor: null,
    dragBlocked: false,
  };
}

function appendCallout(
  list: FloatingCallout[],
  x: number,
  y: number,
  text: string,
  color: string
): FloatingCallout[] {
  const next = [...list, { id: nextUid('cal'), x, y, text, color, ageMs: 0 }];
  return next.length > MAX_CALLOUTS ? next.slice(next.length - MAX_CALLOUTS) : next;
}

function appendBurst(
  list: VoxelBurstParticle[],
  x: number,
  y: number,
  color: string,
  count: number
): VoxelBurstParticle[] {
  const added: VoxelBurstParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((x + y) % 1);
    const spd = 48 + ((i * 29) % 55);
    added.push({
      id: nextUid('pt'),
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 24,
      rot: i * 0.8,
      vRot: (i % 2 === 0 ? 1 : -1) * 7,
      size: 3.4 + (i % 3) * 1.1,
      color,
      ageMs: 0,
    });
  }
  const merged = [...list, ...added];
  return merged.length > MAX_PARTICLES ? merged.slice(merged.length - MAX_PARTICLES) : merged;
}

/**
 * Connects a tactical supply/attack lane from one tower to another.
 * Automatically enforces per-tier lane cap and replaces the oldest lane.
 */
export function connectLane(
  state: TowerWarState,
  fromId: string,
  toId: string
): { nextState: TowerWarState; connected: boolean } {
  if (state.status !== 'playing' || fromId === toId) {
    return { nextState: state, connected: false };
  }

  const from = state.towers.find((t) => t.id === fromId);
  const to = state.towers.find((t) => t.id === toId);
  if (!from || !to || from.faction === 'neutral') {
    return { nextState: state, connected: false };
  }

  if (isLaneBlockedByObstacle(from, to, state.obstacles)) {
    return { nextState: state, connected: false };
  }

  // Already exists
  if (state.lanes.some((l) => l.fromId === fromId && l.toId === toId)) {
    return { nextState: state, connected: false };
  }

  // If reversing an existing friendly link toId -> fromId, sever the old reverse first
  let lanes = state.lanes.filter(
    (l) => !(l.fromId === toId && l.toId === fromId && l.faction === from.faction)
  );

  // Enforce tower tier lane capacity
  const cap = getMaxLanesForTier(from.tier);
  const existingOutgoing = lanes.filter((l) => l.fromId === fromId);
  if (existingOutgoing.length >= cap) {
    const oldestId = existingOutgoing[0].id;
    lanes = lanes.filter((l) => l.id !== oldestId);
  }

  const newLane: ActiveLane = {
    id: nextUid('ln'),
    fromId,
    toId,
    faction: from.faction,
    sendAccumMs: 420, // Immediate rapid dispatch upon connecting
    pulsePhase: 0,
  };

  return {
    nextState: {
      ...state,
      lanes: [...lanes, newLane],
    },
    connected: true,
  };
}

/**
 * Severs any player ('blue') lanes intersecting swipe segment a -> b.
 * Gives already-dispatched Blue troops on severed lanes a +45% surge rush.
 */
export function cutLanesAlongSegment(
  state: TowerWarState,
  a: Vec2,
  b: Vec2,
  factionFilter: Exclude<FactionId, 'neutral'> = 'blue'
): { nextState: TowerWarState; cutCount: number } {
  if (state.status !== 'playing' || distanceSq(a.x, a.y, b.x, b.y) < 12) {
    return { nextState: state, cutCount: 0 };
  }

  const towerMap = new Map(state.towers.map((t) => [t.id, t]));
  const severedIds = new Set<string>();

  for (let i = 0; i < state.lanes.length; i++) {
    const lane = state.lanes[i];
    if (lane.faction !== factionFilter) continue;
    const from = towerMap.get(lane.fromId);
    const to = towerMap.get(lane.toId);
    if (!from || !to) continue;

    if (segmentsIntersect(a, b, from, to)) {
      severedIds.add(lane.id);
    }
  }

  if (severedIds.size === 0) {
    return { nextState: state, cutCount: 0 };
  }

  const nextLanes = state.lanes.filter((l) => !severedIds.has(l.id));
  const nextUnits = state.units.map((u) =>
    severedIds.has(u.laneId) ? { ...u, speedMult: Math.max(u.speedMult, 1.45) } : u
  );
  const nextSlashes = [
    ...state.cutSlashes,
    { id: nextUid('cut'), x1: a.x, y1: a.y, x2: b.x, y2: b.y, ageMs: 0 },
  ];

  return {
    nextState: {
      ...state,
      lanes: nextLanes,
      units: nextUnits,
      cutSlashes: nextSlashes.slice(-6),
    },
    cutCount: severedIds.size,
  };
}

/**
 * Triggers Commander Shield Dome across all active Player ('blue') towers for 6s
 */
export function activateShieldDome(state: TowerWarState): {
  nextState: TowerWarState;
  activated: boolean;
} {
  if (state.status !== 'playing' || state.shieldCharges <= 0) {
    return { nextState: state, activated: false };
  }
  const hasBlue = state.towers.some((t) => t.faction === 'blue');
  if (!hasBlue) return { nextState: state, activated: false };

  const towers = state.towers.map((t) =>
    t.faction === 'blue' ? { ...t, shieldMs: 6000 } : t
  );
  return {
    nextState: {
      ...state,
      shieldCharges: state.shieldCharges - 1,
      towers,
      callouts: appendCallout(state.callouts, 180, 390, 'SHIELD DOME!', '#38BDF8'),
    },
    activated: true,
  };
}

/**
 * Fires Commander Missile Strike at target world coordinates (x, y)
 */
export function launchMissileStrike(
  state: TowerWarState,
  targetX: number,
  targetY: number
): { nextState: TowerWarState; launched: boolean } {
  if (state.status !== 'playing' || state.missileCharges <= 0) {
    return { nextState: state, launched: false };
  }

  const blueOrigin =
    state.towers.find((t) => t.faction === 'blue') || { x: 180, y: 460 };

  const rockets: RocketProjectile[] = [
    ...state.rockets,
    {
      id: nextUid('rkt'),
      fromX: blueOrigin.x,
      fromY: blueOrigin.y - 20,
      toX: targetX,
      toY: targetY,
      faction: 'blue',
      progress: 0,
      damage: 8,
      splashRadius: 68,
    },
  ];

  return {
    nextState: {
      ...state,
      missileCharges: state.missileCharges - 1,
      targetingMissile: false,
      rockets,
    },
    launched: true,
  };
}

/**
 * Computes normalized faction territory percentage (units + tower garrison) for HUD tug-of-war bar
 */
export interface TerritorySegment {
  faction: Exclude<FactionId, 'neutral'>;
  share: number;
  color: string;
}

export function computeTerritoryShares(
  state: TowerWarState
): TerritorySegment[] {
  const totals: Record<Exclude<FactionId, 'neutral'>, number> = {
    blue: 0,
    red: 0,
    green: 0,
    yellow: 0,
  };

  for (const t of state.towers) {
    if (t.faction !== 'neutral') {
      totals[t.faction] += Math.max(4, t.troops + 6);
    }
  }
  for (const u of state.units) {
    totals[u.faction] += u.power;
  }

  const sum = totals.blue + totals.red + totals.green + totals.yellow || 1;
  const order: Exclude<FactionId, 'neutral'>[] = ['blue', 'red', 'green', 'yellow'];
  return order
    .filter((f) => totals[f] > 0)
    .map((f) => ({
      faction: f,
      share: totals[f] / sum,
      color: FACTION_PALETTES[f].roofTop,
    }));
}

/**
 * Evaluates AI faction decisions (~every 1.35s) using heuristics matched to Tower War:
 * expand to nearby vulnerable neutral towers, counter-attack weak rivals, and sever stale links.
 */
function runAiCommanderStep(
  towers: TowerNode[],
  lanes: ActiveLane[],
  obstacles: MapObstacle[],
  stageNumber: number
): ActiveLane[] {
  const towerMap = new Map(towers.map((t) => [t.id, t]));
  let nextLanes = [...lanes];
  const factions: Exclude<FactionId, 'neutral'>[] = ['red', 'green', 'yellow'];

  for (const faction of factions) {
    const owned = towers.filter((t) => t.faction === faction);
    if (owned.length === 0) continue;

    for (const src of owned) {
      const cap = getMaxLanesForTier(src.tier);
      const currentOut = nextLanes.filter((l) => l.fromId === src.id);

      // Sever wasteful link toward full friendly max tower when under siege
      if (src.troops < 4 && currentOut.length > 0 && currentOut.length >= cap) {
        const dropId = currentOut[0].id;
        nextLanes = nextLanes.filter((l) => l.id !== dropId);
      }

      if (src.troops < 6 || currentOut.length >= cap) continue;

      let bestTarget: TowerNode | null = null;
      let bestScore = -Infinity;

      for (const dst of towers) {
        if (dst.id === src.id) continue;
        if (currentOut.some((l) => l.toId === dst.id)) continue;
        if (isLaneBlockedByObstacle(src, dst, obstacles)) continue;

        const dist = Math.hypot(dst.x - src.x, dst.y - src.y);
        if (dst.faction === faction) {
          // Reinforce weak friendly frontline if overflowed
          if (src.troops >= 24 && dst.troops < 12) {
            const sc = 42 - dist * 0.14;
            if (sc > bestScore) {
              bestScore = sc;
              bestTarget = dst;
            }
          }
          continue;
        }

        const kindWeight =
          dst.kind === 'factory'
            ? 38
            : dst.kind === 'watchtower'
              ? 32
              : dst.kind === 'artillery'
                ? 36
                : 18;
        const aggroBonus =
          dst.faction === 'neutral' ? 24 : 16 + Math.min(18, stageNumber * 1.2);
        const advantage = src.troops - dst.troops * 1.05;
        const sc = kindWeight + aggroBonus + advantage * 1.8 - dist * 0.18;

        if (sc > bestScore && advantage >= -3) {
          bestScore = sc;
          bestTarget = dst;
        }
      }

      if (bestTarget) {
        nextLanes.push({
          id: nextUid('ln'),
          fromId: src.id,
          toId: bestTarget.id,
          faction,
          sendAccumMs: 120,
          pulsePhase: 0,
        });
      }
    }
  }

  // Filter lanes whose source changed faction
  return nextLanes.filter((l) => {
    const src = towerMap.get(l.fromId);
    return src && src.faction === l.faction;
  });
}

function advanceSingleSubstep(
  state: TowerWarState,
  dtMs: number,
  events: StepEvents
): TowerWarState {
  const dtSec = dtMs / 1000;
  let score = state.score;
  let coinsEarned = state.coinsEarnedThisStage;
  let captures = state.capturesCount;
  let eliminated = state.unitsEliminated;
  let shakeMs = Math.max(0, state.shakeMs - dtMs);

  let particles = state.particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx * dtSec,
      y: p.y + p.vy * dtSec,
      vy: p.vy + 180 * dtSec,
      rot: p.rot + p.vRot * dtSec,
      ageMs: p.ageMs + dtMs,
    }))
    .filter((p) => p.ageMs < 460);

  const tracers = state.tracers
    .map((tr) => ({ ...tr, ageMs: tr.ageMs + dtMs }))
    .filter((tr) => tr.ageMs < tr.durationMs);

  const cutSlashes = state.cutSlashes
    .map((c) => ({ ...c, ageMs: c.ageMs + dtMs }))
    .filter((c) => c.ageMs < 240);

  let callouts = state.callouts
    .map((c) => ({ ...c, y: c.y - 26 * dtSec, ageMs: c.ageMs + dtMs }))
    .filter((c) => c.ageMs < 820);

  // Clone mutable copies for deterministic simulation tick
  const towers: TowerNode[] = state.towers.map((t) => ({
    ...t,
    shieldMs: Math.max(0, t.shieldMs - dtMs),
    captureFlashMs: Math.max(0, t.captureFlashMs - dtMs),
  }));
  const towerMap = new Map(towers.map((t) => [t.id, t]));

  let smokePuffs = state.smokePuffs
    .map((s) => ({
      ...s,
      x: s.x + s.vx * dtSec,
      y: s.y + s.vy * dtSec,
      radius: s.radius + 4 * dtSec,
      ageMs: s.ageMs + dtMs,
    }))
    .filter((s) => s.ageMs < 900);

  let obstacles = state.obstacles.map((o) => ({ ...o }));
  let rockets = [...state.rockets];
  let units = [...state.units];

  // 1. Tower passive troop regeneration, tier updates, smokestacks, watchtower fire & artillery
  for (let i = 0; i < towers.length; i++) {
    const t = towers[i];
    if (t.faction === 'neutral') continue;

    const rateBonus = t.faction === 'blue' ? state.spawnRateMult : 1 + Math.min(0.45, state.stageNumber * 0.025);
    const tierFactor = t.tier === 3 ? 1.55 : t.tier === 2 ? 1.25 : 1;
    const baseInterval =
      t.kind === 'factory'
        ? 1500
        : t.kind === 'watchtower'
          ? 1750
          : t.kind === 'artillery'
            ? 1900
            : 1220;
    const interval = baseInterval / (rateBonus * tierFactor);

    t.spawnAccumMs += dtMs;
    if (t.spawnAccumMs >= interval) {
      t.spawnAccumMs -= interval;
      if (t.troops < t.maxTroops) {
        t.troops += 1;
        const nextTier = getTierForTroops(t.troops);
        if (nextTier > t.tier) {
          t.tier = nextTier;
          if (t.faction === 'blue') {
            events.upgradedBlue = true;
            callouts = appendCallout(
              callouts,
              t.x,
              t.y - 34,
              nextTier === 3 ? 'MAX TIER!' : 'TIER UP!',
              '#FACC15'
            );
          }
        }
      }
    }

    // Factory Chimney Smoke Puffs
    if (t.kind === 'factory') {
      t.smokeAccumMs += dtMs;
      if (t.smokeAccumMs >= 360) {
        t.smokeAccumMs = 0;
        if (smokePuffs.length < 24) {
          smokePuffs.push({
            id: nextUid('smk'),
            x: t.x + 8,
            y: t.y - 28,
            vx: 6,
            vy: -22,
            radius: 4.5,
            ageMs: 0,
          });
        }
      }
    }

    // Watchtower Auto-Suppression Tracer Shots
    if (t.kind === 'watchtower' && t.troops > 0) {
      t.shootCooldownMs -= dtMs;
      if (t.shootCooldownMs <= 0) {
        let nearestUnitIdx = -1;
        let minD2 = t.rangeRadius * t.rangeRadius;
        for (let uIdx = 0; uIdx < units.length; uIdx++) {
          const u = units[uIdx];
          if (u.faction === t.faction || u.hp <= 0) continue;
          const d2 = distanceSq(t.x, t.y, u.x, u.y);
          if (d2 <= minD2) {
            minD2 = d2;
            nearestUnitIdx = uIdx;
          }
        }

        if (nearestUnitIdx >= 0) {
          const targetU = units[nearestUnitIdx];
          targetU.hp -= 1;
          events.turretFired = true;
          tracers.push({
            id: nextUid('tr'),
            fromX: t.x,
            fromY: t.y - 26,
            toX: targetU.x,
            toY: targetU.y,
            faction: t.faction,
            ageMs: 0,
            durationMs: 140,
          });
          if (targetU.hp <= 0) {
            eliminated += 1;
            particles = appendBurst(
              particles,
              targetU.x,
              targetU.y,
              FACTION_PALETTES[targetU.faction].roofTop,
              4
            );
          }
          t.shootCooldownMs = Math.max(480, 980 - t.tier * 130);
        } else {
          t.shootCooldownMs = 180;
        }
      }
    }

    // Rocket Artillery Battery Long-Range Homing Salvo
    if (t.kind === 'artillery' && t.troops >= 4) {
      t.shootCooldownMs -= dtMs;
      if (t.shootCooldownMs <= 0) {
        const hostile = towers
          .filter(
            (e) =>
              e.faction !== t.faction &&
              e.faction !== 'neutral' &&
              distanceSq(t.x, t.y, e.x, e.y) <= t.rangeRadius * t.rangeRadius
          )
          .sort((a, b) => b.troops - a.troops)[0];

        if (hostile) {
          events.rocketLaunched = true;
          rockets.push({
            id: nextUid('rkt'),
            fromX: t.x,
            fromY: t.y - 22,
            toX: hostile.x,
            toY: hostile.y,
            faction: t.faction,
            progress: 0,
            damage: 3 + t.tier,
            splashRadius: 42,
          });
          t.shootCooldownMs = 4200 - t.tier * 350;
        } else {
          t.shootCooldownMs = 500;
        }
      }
    }
  }

  // Filter out slain units from watchtower shots
  units = units.filter((u) => u.hp > 0);

  // 2. Lane Dispatching (Infantry & Mini-Tanks)
  let lanes = state.lanes.filter((lane) => {
    const src = towerMap.get(lane.fromId);
    const dst = towerMap.get(lane.toId);
    return src && dst && src.faction === lane.faction && !isLaneBlockedByObstacle(src, dst, obstacles);
  });

  const outCountByTower = new Map<string, number>();
  lanes.forEach((l) => outCountByTower.set(l.fromId, (outCountByTower.get(l.fromId) ?? 0) + 1));

  lanes = lanes.map((lane) => {
    const src = towerMap.get(lane.fromId)!;
    const isFactory = src.kind === 'factory';
    const fanCount = Math.max(1, outCountByTower.get(src.id) ?? 1);
    const dispatchInterval = (isFactory ? 1050 : 540) * Math.min(1.6, 0.85 + fanCount * 0.25);

    let nextAccum = lane.sendAccumMs + dtMs;
    const unitKind = isFactory ? 'tank' : 'soldier';
    const troopCost = isFactory ? 2 : 1;

    if (nextAccum >= dispatchInterval && src.troops > troopCost) {
      nextAccum -= dispatchInterval;
      src.troops -= troopCost;
      src.tier = Math.max(src.tier, getTierForTroops(src.troops)) as 1 | 2 | 3;

      if (isFactory) events.spawnedTank = true;

      units.push({
        id: nextUid('u'),
        laneId: lane.id,
        fromId: lane.fromId,
        toId: lane.toId,
        faction: lane.faction,
        kind: unitKind,
        hp: isFactory ? 3 : 1,
        maxHp: isFactory ? 3 : 1,
        power: isFactory ? 3 : 1,
        progress: 0,
        x: src.x,
        y: src.y,
        speedMult: lane.faction === 'blue' ? state.marchSpeedMult : 1,
        walkPhase: 0,
      });
    }

    return {
      ...lane,
      sendAccumMs: nextAccum,
      pulsePhase: (lane.pulsePhase + dtSec * 1.4) % 1,
    };
  });

  // 3. Parabolic Rockets Flight & Splash Detonation
  const remainingRockets: RocketProjectile[] = [];
  for (const rkt of rockets) {
    const nextProg = rkt.progress + dtSec * 1.18;
    if (nextProg < 1) {
      remainingRockets.push({ ...rkt, progress: nextProg });
      continue;
    }

    // Impact detonation!
    events.rocketHit = true;
    shakeMs = Math.max(shakeMs, 160);
    particles = appendBurst(particles, rkt.toX, rkt.toY, '#F97316', 10);
    particles = appendBurst(particles, rkt.toX, rkt.toY, '#FACC15', 6);

    // Damage opposing towers within splashRadius
    for (const tw of towers) {
      if (tw.faction === rkt.faction) continue;
      if (distanceSq(tw.x, tw.y, rkt.toX, rkt.toY) <= rkt.splashRadius * rkt.splashRadius) {
        const dmg = tw.shieldMs > 0 ? Math.max(1, Math.floor(rkt.damage * 0.25)) : rkt.damage;
        if (tw.troops > dmg) {
          tw.troops -= dmg;
        } else {
          const prevFaction = tw.faction;
          tw.faction = rkt.faction;
          tw.troops = Math.max(1, dmg - tw.troops);
          tw.captureFlashMs = 380;
          if (rkt.faction === 'blue' && prevFaction !== 'blue') {
            events.capturedBlue = true;
            captures += 1;
            score += 120;
            coinsEarned += 10;
          }
        }
      }
    }

    // Damage opposing units in blast radius
    units = units.filter((u) => {
      if (u.faction === rkt.faction) return true;
      if (distanceSq(u.x, u.y, rkt.toX, rkt.toY) <= rkt.splashRadius * rkt.splashRadius) {
        eliminated += 1;
        return false;
      }
      return true;
    });

    // Shatter ice walls / gold piles in blast radius
    obstacles.forEach((obs) => {
      if (!obs.alive || (obs.kind !== 'ice' && obs.kind !== 'goldPile')) return;
      if (distanceSq(obs.x, obs.y, rkt.toX, rkt.toY) <= (rkt.splashRadius + obs.radius) ** 2) {
        obs.hp -= rkt.damage * 2;
        if (obs.hp <= 0) {
          obs.alive = false;
          particles = appendBurst(
            particles,
            obs.x,
            obs.y,
            obs.kind === 'goldPile' ? '#FACC15' : '#BAE6FD',
            9
          );
          if (obs.kind === 'goldPile' && rkt.faction === 'blue') {
            events.goldBroken = true;
            coinsEarned += 35;
            score += 200;
            callouts = appendCallout(callouts, obs.x, obs.y - 16, '+35 GOLD!', '#FACC15');
          }
        }
      }
    });
  }
  rockets = remainingRockets;

  // 4. Advance Marching Troops Along Segments + Mid-Road Clash + Gold Pile Pickup
  const arrivingUnits: MarchingUnit[] = [];
  const movingUnits: MarchingUnit[] = [];

  for (const u of units) {
    const src = towerMap.get(u.fromId);
    const dst = towerMap.get(u.toId);
    if (!src || !dst) continue;

    const laneLen = Math.max(30, Math.hypot(dst.x - src.x, dst.y - src.y));
    const pxSpeed = (u.kind === 'tank' ? 56 : 74) * u.speedMult;
    const nextProg = u.progress + (pxSpeed * dtSec) / laneLen;
    const clampedProg = Math.min(1, nextProg);
    const nx = src.x + (dst.x - src.x) * clampedProg;
    const ny = src.y + (dst.y - src.y) * clampedProg;

    // Brush past nearby destructible gold pile
    for (const obs of obstacles) {
      if (!obs.alive || obs.kind !== 'goldPile') continue;
      if (distanceSq(nx, ny, obs.x, obs.y) <= (obs.radius + 10) ** 2) {
        obs.hp -= u.power;
        if (obs.hp <= 0) {
          obs.alive = false;
          particles = appendBurst(particles, obs.x, obs.y, '#FACC15', 9);
          if (u.faction === 'blue') {
            events.goldBroken = true;
            coinsEarned += 35;
            score += 180;
            callouts = appendCallout(callouts, obs.x, obs.y - 14, '+35 GOLD!', '#FACC15');
          }
        }
      }
    }

    const updated: MarchingUnit = {
      ...u,
      progress: clampedProg,
      x: nx,
      y: ny,
      walkPhase: u.walkPhase + dtSec * (u.kind === 'tank' ? 6 : 11),
    };

    if (clampedProg >= 1) {
      arrivingUnits.push(updated);
    } else {
      movingUnits.push(updated);
    }
  }

  // Mid-lane unit vs unit collision checks
  const survivedMoving: boolean[] = new Array(movingUnits.length).fill(true);
  for (let i = 0; i < movingUnits.length; i++) {
    if (!survivedMoving[i]) continue;
    const a = movingUnits[i];
    for (let j = i + 1; j < movingUnits.length; j++) {
      if (!survivedMoving[j]) continue;
      const b = movingUnits[j];
      if (a.faction === b.faction) continue;
      if (distanceSq(a.x, a.y, b.x, b.y) <= UNIT_CLASH_DIST * UNIT_CLASH_DIST) {
        events.clashed = true;
        const dmgToA = b.hp;
        const dmgToB = a.hp;
        a.hp -= dmgToA;
        b.hp -= dmgToB;
        const cx = (a.x + b.x) * 0.5;
        const cy = (a.y + b.y) * 0.5;
        particles = appendBurst(particles, cx, cy, FACTION_PALETTES[a.faction].roofTop, 3);
        particles = appendBurst(particles, cx, cy, FACTION_PALETTES[b.faction].roofTop, 3);

        if (a.hp <= 0) {
          survivedMoving[i] = false;
          eliminated += 1;
        }
        if (b.hp <= 0) {
          survivedMoving[j] = false;
          eliminated += 1;
        }
        if (!survivedMoving[i]) break;
      }
    }
  }
  units = movingUnits.filter((_, idx) => survivedMoving[idx]);

  // 5. Tower Arrivals (Reinforcement vs Siege Capture)
  for (const u of arrivingUnits) {
    const dst = towerMap.get(u.toId);
    if (!dst) continue;

    if (dst.faction === u.faction) {
      dst.troops = Math.min(dst.maxTroops, dst.troops + u.power);
      const nextTier = getTierForTroops(dst.troops);
      if (nextTier > dst.tier) {
        dst.tier = nextTier;
        if (dst.faction === 'blue') {
          events.upgradedBlue = true;
          callouts = appendCallout(
            callouts,
            dst.x,
            dst.y - 34,
            nextTier === 3 ? 'MAX!' : 'LV UP!',
            '#FACC15'
          );
        }
      }
      continue;
    }

    // Hostile impact!
    const effectivePower =
      dst.shieldMs > 0 ? Math.max(1, Math.round(u.power * 0.25)) : u.power;
    particles = appendBurst(particles, dst.x, dst.y - 6, FACTION_PALETTES[u.faction].roofTop, 4);

    if (dst.troops >= effectivePower) {
      dst.troops -= effectivePower;
      if (dst.troops === 0 && dst.faction === 'neutral') {
        dst.faction = u.faction;
        dst.troops = 1;
        dst.captureFlashMs = 340;
        if (u.faction === 'blue') {
          events.capturedBlue = true;
          captures += 1;
          score += 100;
          coinsEarned += 8;
          callouts = appendCallout(callouts, dst.x, dst.y - 30, 'CAPTURED!', '#38BDF8');
        }
      }
    } else {
      const leftover = effectivePower - dst.troops;
      const oldFaction = dst.faction;
      dst.faction = u.faction;
      dst.troops = Math.max(1, leftover);
      dst.tier = getTierForTroops(dst.troops);
      dst.captureFlashMs = 380;

      // Sever all outgoing lanes of newly conquered tower
      lanes = lanes.filter((l) => l.fromId !== dst.id);

      if (u.faction === 'blue' && oldFaction !== 'blue') {
        events.capturedBlue = true;
        captures += 1;
        score += oldFaction === 'neutral' ? 100 : 180;
        coinsEarned += oldFaction === 'neutral' ? 8 : 15;
        callouts = appendCallout(callouts, dst.x, dst.y - 30, 'CONQUERED!', '#38BDF8');
      } else if (oldFaction === 'blue') {
        events.lostBlueTower = true;
        callouts = appendCallout(callouts, dst.x, dst.y - 30, 'LOST!', '#EF4444');
      }
    }
  }

  // 6. AI Decision Interval (~1350ms)
  let aiAccum = state.aiThinkAccumMs + dtMs;
  if (aiAccum >= 1350) {
    aiAccum -= 1350;
    lanes = runAiCommanderStep(towers, lanes, obstacles, state.stageNumber);
  }

  // 7. Victory / Defeat Evaluation
  const blueTowersCount = towers.filter((t) => t.faction === 'blue').length;
  const enemyTowersCount = towers.filter(
    (t) => t.faction !== 'blue' && t.faction !== 'neutral'
  ).length;
  const blueUnitsCount = units.filter((u) => u.faction === 'blue').length;
  const enemyUnitsCount = units.filter((u) => u.faction !== 'blue').length;

  let nextStatus = state.status;
  if (enemyTowersCount === 0 && enemyUnitsCount === 0) {
    nextStatus = 'won';
    events.outcomeChanged = 'won';
    score += 350 + state.stageNumber * 60;
    coinsEarned += 25 + state.stageNumber * 4;
  } else if (blueTowersCount === 0 && blueUnitsCount === 0) {
    nextStatus = 'lost';
    events.outcomeChanged = 'lost';
  }

  return {
    ...state,
    status: nextStatus,
    towers,
    lanes,
    units,
    obstacles: obstacles.filter((o) => o.alive),
    tracers,
    rockets,
    particles,
    smokePuffs,
    cutSlashes,
    callouts,
    elapsedMs: state.elapsedMs + dtMs,
    aiThinkAccumMs: aiAccum,
    planeShadowProgress: (state.planeShadowProgress + dtSec * 0.09) % 1,
    shakeMs,
    capturesCount: captures,
    unitsEliminated: eliminated,
    coinsEarnedThisStage: coinsEarned,
    score,
  };
}

/**
 * Advances simulation cleanly in fixed <=24ms substeps for smooth 1x/2x/3x speed
 */
export function stepTowerWar(
  state: TowerWarState,
  rawDtMs: number
): { nextState: TowerWarState; events: StepEvents } {
  const events: StepEvents = {
    spawnedTank: false,
    clashed: false,
    capturedBlue: false,
    lostBlueTower: false,
    upgradedBlue: false,
    turretFired: false,
    rocketLaunched: false,
    rocketHit: false,
    goldBroken: false,
    outcomeChanged: null,
  };

  if (state.status !== 'playing') {
    return { nextState: state, events };
  }

  let remaining = Math.min(90, Math.max(4, rawDtMs)) * state.speed;
  let cur = state;

  while (remaining > 0.1 && cur.status === 'playing') {
    const step = Math.min(24, remaining);
    cur = advanceSingleSubstep(cur, step, events);
    remaining -= step;
  }

  return { nextState: cur, events };
}
