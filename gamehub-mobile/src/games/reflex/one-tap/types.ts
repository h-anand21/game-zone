// ============================================================
// Rope Bottle Shot — Types & Persistent Save Schema (One Tap)
// ============================================================

export type RopeBottleKind = 'crimson' | 'gold' | 'emerald' | 'decoy';

export type GalleryThemeId =
  | 'void_black'
  | 'warehouse_beam'
  | 'crimson_alley'
  | 'cyan_underground';

export type PistolSkinId =
  | 'matte_tactical'
  | 'desert_brass'
  | 'crimson_viper'
  | 'chrome_agent';

export interface SwingingBottle {
  id: string;
  kind: RopeBottleKind;
  restAngle: number; // Fan resting angle (rad, 0 = vertical center)
  ropeLength: number; // Distance from overhead pivot to bottle neck loop
  bottleHalfH: number; // Half visual bottle height along rope vector
  hitHalfW: number; // Lateral hit tolerance around bottle centerline
  scale: number;
  swingAmp: number; // Pendulum amplitude (rad)
  swingFreq: number; // Oscillation angular velocity (rad/s)
  phaseOffset: number; // Phase shift (rad) — 0 for synchronized fan, PI for counter-swing
  angle: number; // Current live pendulum angle (rad)
  knotX: number; // World X of rope loop relative to reticle center (0, 0)
  knotY: number; // World Y of rope loop relative to reticle center (0, 0)
  x: number; // World X of bottle center relative to reticle center
  y: number; // World Y of bottle center relative to reticle center
  hp: number;
  maxHp: number;
  alive: boolean;
  cracked: boolean;
  ropeDropProgress: number; // 0 = attached, 0..1 severed recoil progress
}

export interface GlassShardFx {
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

export interface ShellCasingFx {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  ageMs: number;
}

export interface RopeFloatingPopup {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  ageMs: number;
}

export type StageOutcomeStatus = 'playing' | 'won' | 'lost';

export interface PendulumStageBlueprint {
  stageNumber: number;
  themeId: GalleryThemeId;
  ammo: number;
  bottles: SwingingBottle[];
  requiredHits: number;
}

export interface RopeBlitzState {
  stageNumber: number;
  status: StageOutcomeStatus;
  themeId: GalleryThemeId;
  skinId: PistolSkinId;

  ammoRemaining: number;
  initialAmmo: number;
  bottles: SwingingBottle[];
  requiredHits: number;
  hitsScored: number;
  shotsFired: number;
  shotsConnected: number;
  streak: number;
  bestStreak: number;
  score: number;
  coinsEarnedThisStage: number;

  elapsedMs: number;
  recoil: number; // 0..1 slide & grip kick
  muzzleFlashMs: number;
  hitMarkerMs: number;
  hitMarkerCritical: boolean;
  shakeMs: number;

  shards: GlassShardFx[];
  casings: ShellCasingFx[];
  popups: RopeFloatingPopup[];
}

export interface PersistentRopeSave {
  currentStage: number;
  unlockedStage: number;
  bestScore: number;
  coins: number;
  selectedSkin: PistolSkinId;
  unlockedSkins: PistolSkinId[];
  pinnedThemeId: GalleryThemeId | 'auto';
}
