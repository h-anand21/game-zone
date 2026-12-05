// ============================================================
// Wind-Up Hill Climb — Core Physics & UI Types (Pong Slot)
// ============================================================

export type VehicleSkinId =
  | 'clockwork_jeep'
  | 'dune_baja'
  | 'monster_crawler'
  | 'rocket_buggy';

export type TrackBiomeId =
  | 'sunny_meadow'
  | 'sunset_canyon'
  | 'lunar_crater';

export type UpgradeKey = 'engine' | 'suspension' | 'tires' | 'wind';
export type UpgradeLevels = Record<UpgradeKey, number>;

export interface VehicleSkin {
  id: VehicleSkinId;
  name: string;
  tagline: string;
  costCaps: number;
  bodyColor: string;
  stripeColor: string;
  bumperColor: string;
  driverTorso: string;
  wheelRadius: number;
  wheelBase: number;
  hubColor: string;
  hasSpoiler: boolean;
}

export interface TrackBiome {
  id: TrackBiomeId;
  name: string;
  gravity: number;
  skyColor: string;
  sunColor: string;
  cloudColor: string;
  farHillColor: string;
  midHillColor: string;
  turfColor: string;
  soilColor: string;
  soilSpeckColor: string;
  inkColor: string;
  treeTopColor: string;
}

export interface CollectibleItem {
  id: string;
  worldX: number;
  worldY: number;
  kind: 'cap25' | 'cap100' | 'key';
  collected: boolean;
  phase: number;
}

export interface SceneryProp {
  id: string;
  worldX: number;
  worldY: number;
  kind: 'sign' | 'tree';
  label?: string;
  slopeAngle: number;
}

export interface ExhaustPuff {
  id: string;
  worldX: number;
  worldY: number;
  vx: number;
  vy: number;
  life: number;
  radius: number;
  color: string;
}

export interface FloatingCallout {
  id: string;
  worldX: number;
  worldY: number;
  text: string;
  color: string;
  life: number;
}

export interface PedalInput {
  gas: boolean;
  brake: boolean;
}

export interface BuggyBody {
  worldX: number;
  worldY: number;
  vx: number;
  vy: number;
  angle: number; // radians
  angVel: number;
  wheelSpin: number;
  grounded: boolean;
  rearCompress: number;
  frontCompress: number;
  wasGrounded: boolean;
  airFlipAccum: number;
  airTime: number;
  headDetachY: number;
  headDetachAngle: number;
}

export interface HillGameState {
  status: 'playing' | 'bonking' | 'gameover';
  failReason: 'bonk' | 'wind' | null;
  screenWidth: number;
  screenHeight: number;
  vehicle: BuggyBody;
  distanceM: number;
  bestDistanceM: number;
  capsThisRun: number;
  flipsThisRun: number;
  windLevel: number; // 0..100
  lowSpeedTimer: number;
  nextMilestoneM: number;
  milestoneBanner: string | null;
  milestoneBannerTimer: number;
  collectibles: CollectibleItem[];
  props: SceneryProp[];
  generatedUpToX: number;
  signNextDistM: number;
  exhausts: ExhaustPuff[];
  callouts: FloatingCallout[];
  exhaustTimer: number;
  cameraX: number;
  cameraY: number;
  shakeTimer: number;
  settleTimer: number;
  stageTime: number;
  biomeId: TrackBiomeId;
  skinId: VehicleSkinId;
  upgrades: UpgradeLevels;
}

export interface PersistentHillSave {
  bestDistanceM: number;
  caps: number;
  totalFlips: number;
  selectedSkin: VehicleSkinId;
  unlockedSkins: VehicleSkinId[];
  selectedBiome: TrackBiomeId;
  upgrades: UpgradeLevels;
}
