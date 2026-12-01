// ============================================================
// Hunter Assassin — Core Types & Data Contracts (Reaction Fire Slot)
// ============================================================

export type AssassinSkinId =
  | 'viper_ranger'
  | 'crimson_hood'
  | 'golden_agent'
  | 'shadow_cyber';

export type CompoundThemeId =
  | 'industrial_alpha'
  | 'cobble_courtyard'
  | 'vault_wing';

export type GuardArchetypeId =
  | 'rifle'
  | 'bodyguard'
  | 'shield'
  | 'heavy';

/** Grid tile types for warehouse stealth levels */
export type TileKind = 'floor' | 'plank' | 'wall' | 'crate_orange' | 'crate_green' | 'crate_hazard';

export interface Vec2 {
  x: number;
  y: number;
}

export interface AssassinSkin {
  id: AssassinSkinId;
  name: string;
  tagline: string;
  costGems: number;
  hoodColor: string;
  suitColor: string;
  accentColor: string;
  hairColor: string;
  hasMask: boolean;
  speed: number; // world px/sec
  maxHp: number;
  gemBonusPct: number;
  reactionBonusMs: number;
}

export interface CompoundTheme {
  id: CompoundThemeId;
  name: string;
  floorPrimary: string;
  floorSecondary: string;
  floorGrout: string;
  plankColor: string;
  plankLine: string;
  wallTop: string;
  wallInset: string;
  wallSide: string;
  wallBorder: string;
  crateOrangeTop: string;
  crateOrangeSide: string;
  crateGreenTop: string;
  crateGreenSide: string;
  ambientShadow: string;
}

export interface GuardArchetype {
  id: GuardArchetypeId;
  label: string;
  capColor: string;
  jacketColor: string;
  sleeveColor: string;
  weaponColor: string;
  hasShield: boolean;
  visionRange: number;
  fovDeg: number;
  patrolSpeed: number;
  reactionDelay: number; // seconds before firing after spotting player
  burstCount: number;
  rewardGems: number;
}

export interface GuardEntity {
  id: string;
  archetype: GuardArchetypeId;
  x: number;
  y: number;
  angle: number; // radians
  targetAngle: number;
  alive: boolean;
  patrolPoints: Vec2[];
  patrolIndex: number;
  waitTimer: number;
  alertState: 'patrol' | 'suspicious' | 'alert';
  alertTimer: number;
  fireCooldown: number;
  lastSeenPos: Vec2 | null;
  visionPolygon: Vec2[]; // wall-occluded raycast cone points in world space
  deathTimer: number;
}

export interface LaserTurret {
  id: string;
  origin: Vec2;
  end: Vec2;
  dirAngle: number;
  cycleOffset: number;
  onDuration: number;
  offDuration: number;
  state: 'active' | 'warning' | 'off';
}

export interface GemVault {
  id: string;
  x: number;
  y: number;
  amount: number;
  collected: boolean;
}

export interface BulletTracer {
  id: string;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  alive: boolean;
}

export interface GemParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export interface SlashEffect {
  id: string;
  x: number;
  y: number;
  angle: number;
  life: number;
  color: string;
  label?: string;
}

export interface FloatingCallout {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface WarehouseGrid {
  cols: number;
  rows: number;
  tileSize: number;
  tiles: TileKind[][]; // [row][col]
}

export interface PlayerAssassin {
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
  speed: number;
  path: Vec2[];
  targetGuardId: string | null;
  invulnTimer: number;
  slashAnim: number;
  stepPhase: number;
  shieldBounceTimer: number;
}

export interface HunterGameState {
  stageNumber: number;
  themeId: CompoundThemeId;
  skinId: AssassinSkinId;
  status: 'playing' | 'won' | 'lost';
  grid: WarehouseGrid;
  worldWidth: number;
  worldHeight: number;
  player: PlayerAssassin;
  guards: GuardEntity[];
  lasers: LaserTurret[];
  gemVaults: GemVault[];
  bullets: BulletTracer[];
  gemParticles: GemParticle[];
  slashes: SlashEffect[];
  callouts: FloatingCallout[];
  totalTargets: number;
  eliminatedCount: number;
  gemsCollectedThisRun: number;
  comboCount: number;
  comboTimer: number;
  stageTime: number;
  cameraX: number;
  cameraY: number;
  lootRingTimer: number;
  lootRingPos: Vec2 | null;
  alertBanner: string | null;
  alertBannerTimer: number;
}

export interface PersistentHunterSave {
  currentStage: number;
  unlockedStage: number;
  totalKills: number;
  gems: number;
  selectedSkin: AssassinSkinId;
  unlockedSkins: AssassinSkinId[];
  pinnedThemeId: CompoundThemeId | 'auto';
}
