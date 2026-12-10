// ============================================================
// Tower War - Tactical Conquest — Core Types & Save Schema
// ============================================================

export type FactionId = 'blue' | 'red' | 'green' | 'yellow' | 'neutral';

export type TowerKind = 'tower' | 'factory' | 'watchtower' | 'artillery';

export type BiomeId = 'forest' | 'desert' | 'snow' | 'cavern';

export type ArmorySkinId =
  | 'classic_steel'
  | 'desert_camo'
  | 'arctic_ops'
  | 'obsidian_elite';

export type UnitKind = 'soldier' | 'tank';

export type ObstacleKind = 'trees' | 'crates' | 'ice' | 'goldPile';

export type BattleSpeed = 1 | 2 | 3;

export type BattleOutcome = 'playing' | 'won' | 'lost';

export interface Vec2 {
  x: number;
  y: number;
}

export interface TowerNode {
  id: string;
  x: number;
  y: number;
  faction: FactionId;
  kind: TowerKind;
  troops: number;
  maxTroops: number;
  tier: 1 | 2 | 3;
  spawnAccumMs: number;
  shootCooldownMs: number;
  smokeAccumMs: number;
  captureFlashMs: number;
  shieldMs: number;
  rangeRadius: number; // Watchtower / Artillery firing radius
}

export interface ActiveLane {
  id: string;
  fromId: string;
  toId: string;
  faction: Exclude<FactionId, 'neutral'>;
  sendAccumMs: number;
  pulsePhase: number;
}

export interface MarchingUnit {
  id: string;
  laneId: string;
  fromId: string;
  toId: string;
  faction: Exclude<FactionId, 'neutral'>;
  kind: UnitKind;
  hp: number;
  maxHp: number;
  power: number; // Siege weight on tower impact
  progress: number; // 0..1 along lane segment
  x: number;
  y: number;
  speedMult: number; // Surge boost when lane severed
  walkPhase: number;
}

export interface MapObstacle {
  id: string;
  kind: ObstacleKind;
  x: number;
  y: number;
  radius: number;
  hp: number; // Only > 0 for destructible goldPile / cracked ice
  maxHp: number;
  alive: boolean;
}

export interface TracerShot {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  faction: Exclude<FactionId, 'neutral'>;
  ageMs: number;
  durationMs: number;
}

export interface RocketProjectile {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  faction: Exclude<FactionId, 'neutral'>;
  progress: number; // 0..1 parabolic flight
  damage: number;
  splashRadius: number;
}

export interface VoxelBurstParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  color: string;
  ageMs: number;
}

export interface SmokePuffFx {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  ageMs: number;
}

export interface CutSlashFx {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  ageMs: number;
}

export interface FloatingCallout {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  ageMs: number;
}

export interface UpgradeLevels {
  startTroops: number; // 0..5
  spawnRate: number; // 0..5
  marchSpeed: number; // 0..5
}

export interface PersistentTowerWarSave {
  currentStage: number;
  unlockedStage: number;
  coins: number;
  bestScore: number;
  selectedSkin: ArmorySkinId;
  unlockedSkins: ArmorySkinId[];
  pinnedBiome: BiomeId | 'auto';
  upgrades: UpgradeLevels;
}

export interface TowerWarState {
  stageNumber: number;
  stageTitle: string;
  biome: BiomeId;
  skinId: ArmorySkinId;
  status: BattleOutcome;
  speed: BattleSpeed;

  towers: TowerNode[];
  lanes: ActiveLane[];
  units: MarchingUnit[];
  obstacles: MapObstacle[];
  tracers: TracerShot[];
  rockets: RocketProjectile[];
  particles: VoxelBurstParticle[];
  smokePuffs: SmokePuffFx[];
  cutSlashes: CutSlashFx[];
  callouts: FloatingCallout[];

  // Commander Tactical Abilities
  missileCharges: number;
  shieldCharges: number;
  targetingMissile: boolean;

  // Counters & Timers
  elapsedMs: number;
  aiThinkAccumMs: number;
  planeShadowProgress: number; // 0..1 sweeping jet shadow
  shakeMs: number;
  capturesCount: number;
  unitsEliminated: number;
  coinsEarnedThisStage: number;
  score: number;

  // Player permanent bonus multipliers
  startBonusTroops: number;
  spawnRateMult: number;
  marchSpeedMult: number;

  // Gesture UI live preview
  dragFromTowerId: string | null;
  dragTargetTowerId: string | null;
  dragCursor: Vec2 | null;
  dragBlocked: boolean;
}
