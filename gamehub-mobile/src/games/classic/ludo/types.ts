// ============================================================
// Shark Dodge 3D — Core Types & Data Contracts (Ludo Slot)
// ============================================================

export type BoatSkinId =
  | 'coral_cruiser'
  | 'aqua_hydro'
  | 'crimson_raider'
  | 'obsidian_jet';

export type RiverThemeId =
  | 'emerald_jungle'
  | 'sunset_canyon'
  | 'neon_bayou';

export type SharkKind = 'reef' | 'great_white' | 'tiger';

export interface BoatSkin {
  id: BoatSkinId;
  name: string;
  tagline: string;
  costCoins: number;
  hullColor: string;
  deckShadow: string;
  bowColor: string;
  stripeColor: string;
  vestColor: string;
  agilityMult: number;
  coinBonusMult: number;
  startsWithShield: boolean;
}

export interface RiverTheme {
  id: RiverThemeId;
  name: string;
  waterTop: string;
  waterMid: string;
  waterBot: string;
  causticColor: string;
  sparkleColor: string;
  foliageLight: string;
  foliageMid: string;
  foliageDark: string;
  bankShadow: string;
}

export interface BoatPlayer {
  x: number;
  y: number;
  targetX: number;
  vx: number;
  tiltRad: number;
  hasShield: boolean;
  shieldBrokenTimer: number;
  bobPhase: number;
}

export interface SharkEntity {
  id: string;
  kind: SharkKind;
  x: number;
  y: number;
  baseX: number;
  speedMult: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  scale: number;
  dodged: boolean;
}

export interface WakeDrop {
  id: string;
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
  width: number;
  length: number;
}

export interface ScorePopup {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface RiverCoin {
  id: string;
  x: number;
  y: number;
  phase: number;
  collected: boolean;
}

export interface SplashBurst {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
}

export interface LeaderboardEntry {
  score: number;
  boatName: string;
  timestamp: number;
}

export interface RiverGameState {
  status: 'ready' | 'playing' | 'gameover';
  screenWidth: number;
  screenHeight: number;
  bankWidth: number;
  boat: BoatPlayer;
  dodged: number;
  bestScore: number;
  coinsThisRun: number;
  scrollDist: number;
  stageTime: number;
  riverSpeed: number;
  spawnTimer: number;
  wakeTimer: number;
  coinTimer: number;
  waveIndex: number;
  sharks: SharkEntity[];
  wakes: WakeDrop[];
  popups: ScorePopup[];
  coins: RiverCoin[];
  splashes: SplashBurst[];
  skinId: BoatSkinId;
  themeId: RiverThemeId;
  shakeTimer: number;
}

export interface PersistentSharkSave {
  bestScore: number;
  totalDodged: number;
  coins: number;
  selectedSkin: BoatSkinId;
  unlockedSkins: BoatSkinId[];
  selectedTheme: RiverThemeId;
  leaderboard: LeaderboardEntry[];
}
