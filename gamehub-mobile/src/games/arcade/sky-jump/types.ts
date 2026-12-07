// ============================================================
// Race Master 3D — Core Racing & 3D Projection Types (Sky Jump Slot)
// ============================================================

export type CarSkinId =
  | 'sunburst_gt'
  | 'azure_spoiler'
  | 'crimson_f1'
  | 'phantom_carbon';

export type BiomeId =
  | 'sky_circuit'
  | 'sunset_stadium'
  | 'cyber_neon'
  | 'canyon_piston'
  | 'turbo_tunnel';

export type RaceUpgradeKey = 'topSpeed' | 'acceleration' | 'handling';
export type RaceUpgradeLevels = Record<RaceUpgradeKey, number>;

export interface CarSkin {
  id: CarSkinId;
  name: string;
  tagline: string;
  costCash: number;
  bodyColor: string;
  trimColor: string;
  flameColor: string;
  hasSpoiler: boolean;
  topSpeedBonus: number;
  accelBonus: number;
}

export interface CircuitBiome {
  id: BiomeId;
  name: string;
  skyTop: string;
  skyHorizon: string;
  roadPrimary: string;
  roadAlt: string;
  curbA: string;
  curbB: string;
  laneStripe: string;
  sideColor: string;
  flameDefault: string;
}

export type HazardType =
  | 'propeller_arch'
  | 'piston_rotor'
  | 'cube_wall'
  | 'barrier'
  | 'boost_pad'
  | 'tunnel_ring'
  | 'jump_ramp';

export interface TrackHazard {
  id: string;
  z: number;
  x: number; // normalized lane (-0.8 .. +0.8)
  width: number;
  type: HazardType;
  angle: number;
  rotSpeed: number;
  smashed: boolean;
}

export interface TrackSegment {
  index: number;
  z: number;
  curve: number; // horizontal curve intensity
  elevation: number; // world vertical elevation
}

export interface RacerEntity {
  id: string;
  name: string;
  isPlayer: boolean;
  z: number; // forward distance along track (track units)
  x: number; // normalized road lane (-1 .. +1)
  vx: number;
  speed: number; // KM/H (0 .. 285)
  maxSpeed: number;
  yOffset: number; // vertical jump/bounce offset
  vy: number;
  spinTimer: number;
  boostTimer: number;
  rollAngle: number;
  targetLaneX: number;
  bodyColor: string;
  trimColor: string;
  flameColor: string;
  hasSpoiler: boolean;
  rank: number; // 1..8
  finished: boolean;
  finishTime: number;
}

export interface DebrisSpark {
  id: string;
  z: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
}

export interface RaceGameState {
  status: 'ready' | 'racing' | 'finished';
  levelNumber: number;
  biomeId: BiomeId;
  skinId: CarSkinId;
  upgrades: RaceUpgradeLevels;
  trackLength: number;
  segments: TrackSegment[];
  hazards: TrackHazard[];
  racers: RacerEntity[];
  debris: DebrisSpark[];
  stageTime: number;
  playerRank: number;
  playerKmh: number;
  progress: number; // 0..1
  gasHeld: boolean;
  calloutBanner: string | null;
  calloutTimer: number;
  shakeTimer: number;
}

export interface PersistentRaceMasterSave {
  currentLevel: number;
  unlockedLevel: number;
  cash: number;
  totalWins: number;
  selectedSkin: CarSkinId;
  unlockedSkins: CarSkinId[];
  pinnedBiome: BiomeId | 'auto';
  upgrades: RaceUpgradeLevels;
}
