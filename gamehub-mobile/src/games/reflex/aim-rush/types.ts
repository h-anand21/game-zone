// ============================================================
// Bottle Shoot Blitz — Domain Types & Persistent Save Schema
// ============================================================

export type BottleKind = 'crimson' | 'gold' | 'emerald' | 'nitro' | 'decoy';

export type RangeThemeId =
  | 'canyon'
  | 'sunset_mesa'
  | 'pine_timber'
  | 'midnight_yard';

export type RifleSkinId =
  | 'walnut_crimson'
  | 'shadow_ops'
  | 'desert_gold'
  | 'arctic_ice';

export interface BottleTarget {
  id: string;
  kind: BottleKind;
  x: number;
  baseX: number;
  yBase: number;
  anchorY: number;
  height: number;
  hitHalfWidth: number;
  hp: number;
  maxHp: number;
  moveAmpX: number;
  moveSpeed: number;
  movePhase: number;
  bobAmpY: number;
  alive: boolean;
  cracked: boolean;
  scale: number;
}

export interface WoodenShelf {
  id: string;
  xCenter: number;
  yTop: number;
  width: number;
  hasLegs: boolean;
}

export interface GlassShardParticle {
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

export interface BlitzFloatingPopup {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  ageMs: number;
}

export type StageStatus = 'playing' | 'won' | 'lost';

export interface StageBlueprint {
  stageNumber: number;
  themeId: RangeThemeId;
  timeLimitMs: number;
  panBoundsX: number;
  panBoundsY: number;
  swayAmp: number;
  shelves: WoodenShelf[];
  bottles: BottleTarget[];
  requiredHits: number;
}

export interface BlitzGameState {
  stageNumber: number;
  status: StageStatus;
  themeId: RangeThemeId;
  skinId: RifleSkinId;

  // Camera & Aiming (world coordinates relative to center wooden table)
  aimX: number;
  aimY: number;
  swayX: number;
  swayY: number;
  panBoundsX: number;
  panBoundsY: number;
  swayAmp: number;
  isDraggingAim: boolean;

  // Shooting & Rifle Animation State
  recoil: number; // 0..1 decays smoothly after shot
  muzzleFlashMs: number;
  hitMarkerMs: number;
  hitMarkerCritical: boolean;
  shakeMs: number;
  elapsedMs: number;
  timeRemainingMs: number;
  timeLimitMs: number;

  // Targets & Scoring
  shelves: WoodenShelf[];
  bottles: BottleTarget[];
  requiredHits: number;
  hitsScored: number;
  shotsFired: number;
  shotsConnected: number;
  streak: number;
  bestStreakThisStage: number;
  score: number;
  coinsEarnedThisStage: number;

  // Visual Particles & Popups
  shards: GlassShardParticle[];
  popups: BlitzFloatingPopup[];
}

export interface PersistentBlitzSave {
  currentStage: number;
  unlockedStage: number;
  bestScore: number;
  coins: number;
  selectedSkin: RifleSkinId;
  unlockedSkins: RifleSkinId[];
  pinnedThemeId: RangeThemeId | 'auto';
}
