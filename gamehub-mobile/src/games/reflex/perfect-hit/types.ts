// ============================================================
// Helix Jump 3D — Core Physics, Theme & Tower State Contracts
// ============================================================

export type HelixSectorType = 'empty' | 'safe' | 'danger';

export type HelixThemeId =
  | 'watermelon'
  | 'violet_spike'
  | 'crimson_white'
  | 'sunset_citrus'
  | 'mint_candy';

export type BallSkinId =
  | 'watermelon'
  | 'eyeball'
  | 'crimson_cube'
  | 'emerald'
  | 'gold_star'
  | 'prism';

export interface HelixThemeConfig {
  id: HelixThemeId;
  name: string;
  bgGradient: [string, string];
  columnLight: string;
  columnMid: string;
  columnDark: string;
  safeTop: string;
  safeSide: string;
  safeRim: string;
  dangerTop: string;
  dangerSide: string;
  confettiColors: [string, string, string];
  splashColor: string;
  isWatermelon?: boolean;
  hasDangerSpikes?: boolean;
}

export interface BallSkinConfig {
  id: BallSkinId;
  name: string;
  cost: number;
  primary: string;
  highlight: string;
  shadow: string;
  splashColor: string;
}

export interface SplashDecal {
  id: string;
  /** Relative angle on ring local coordinates */
  localAngle: number;
  radialFraction: number;
  size: number;
  color: string;
}

export interface HelixRing {
  index: number;
  yWorld: number;
  sectors: HelixSectorType[];
  spinOffset: number;
  spinSpeed: number; // rad/sec (0 for static rings)
  passed: boolean;
  shattered: boolean;
  decals: SplashDecal[];
}

export interface ShatteredWedge {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  topColor: string;
  sideColor: string;
  ageMs: number;
}

export interface ConfettiParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  ageMs: number;
}

export interface FireballTrailDot {
  id: string;
  yOffset: number;
  xOffset: number;
  radius: number;
  opacity: number;
}

export interface HelixCallout {
  id: string;
  text: string;
  bonusPoints: number;
  ageMs: number;
}

export interface HelixLevelConfig {
  levelNumber: number;
  themeId: HelixThemeId;
  rings: HelixRing[];
  totalPassableRings: number;
  finishY: number;
}

export interface HelixGameState {
  levelNumber: number;
  themeId: HelixThemeId;
  skinId: BallSkinId;
  towerAngle: number;
  rings: HelixRing[];
  totalPassableRings: number;
  finishY: number;
  ballY: number;
  ballVy: number;
  cameraY: number;
  squash: number; // 1 = normal, <1 = squashed on bounce
  comboDrops: number; // consecutive rings dropped without touching
  isFireball: boolean;
  ringsCleared: number;
  score: number;
  coinsEarnedThisRun: number;
  shatteredWedges: ShatteredWedge[];
  confetti: ConfettiParticle[];
  trailDots: { id: string; yWorld: number; dx: number; radius: number; ageMs: number }[];
  callout: HelixCallout | null;
  status: 'playing' | 'won' | 'lost';
}

export interface PersistentHelixSave {
  currentLevel: number;
  unlockedLevel: number;
  bestScore: number;
  coins: number;
  selectedSkin: BallSkinId;
  unlockedSkins: BallSkinId[];
  pinnedThemeId: HelixThemeId | 'auto';
}
