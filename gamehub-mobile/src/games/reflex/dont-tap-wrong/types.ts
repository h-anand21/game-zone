// ============================================================
// Fun Race 3D — Run and Parkour: Domain Types & Save Schema
// ============================================================

export type CharacterSkinId =
  | 'classic_red'
  | 'pink_stripe'
  | 'shadow_ninja'
  | 'azure_jumper'
  | 'sunburst_champ'
  | 'neon_punk'
  | 'ancient_mummy'
  | 'golden_trophy';

export type OceanThemeId =
  | 'tropical_cyan'
  | 'sunset_coral'
  | 'twilight_lagoon'
  | 'candy_sky';

export type TrackSurfaceMode =
  | 'flat'
  | 'climb'
  | 'trapeze'
  | 'turntable'
  | 'finish';

export interface CourseSample {
  s: number;
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  rx: number;
  ry: number;
  rz: number;
  nx: number;
  ny: number;
  nz: number;
  yaw: number;
  halfWidth: number;
  mode: TrackSurfaceMode;
  stripeIndex: number;
  checkpointS: number;
}

export type ObstacleKind =
  | 'skull_spinner'
  | 'climb_crusher'
  | 'trapeze_cannon'
  | 'pink_sweeper'
  | 'bumper_turntable'
  | 'lifebuoy_ring'
  | 'boost_pad';

export interface ParkourObstacle {
  id: string;
  kind: ObstacleKind;
  sCenter: number;
  sHalfSpan: number;
  sideSign: -1 | 0 | 1;
  speed: number;
  phase: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  yaw: number;
}

export interface RunnerState {
  id: string;
  name: string;
  isPlayer: boolean;
  skinId: CharacterSkinId;
  color: string;
  accentColor: string;
  s: number; // Progress distance along 3D course
  laneOffset: number; // Lateral position across track width (-22..+22)
  speed: number;
  baseSpeed: number;
  boostTimerMs: number;
  checkpointS: number;
  knockedOutTimerMs: number;
  knockVx: number;
  knockVy: number;
  knockVz: number;
  knockDispX: number;
  knockDispY: number;
  knockDispZ: number;
  finished: boolean;
  finishRank: number;
  runCycle: number;
  // AI behavior parameters
  aiCaution: number; // 0..1
  aiReactionOffset: number;
  isRunningIntent: boolean;
}

export interface SplashConfettiParticle {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  ageMs: number;
}

export interface RaceCourseBlueprint {
  stageNumber: number;
  themeId: OceanThemeId;
  totalLength: number;
  samples: CourseSample[];
  obstacles: ParkourObstacle[];
}

export type RaceStatus = 'countdown' | 'racing' | 'won' | 'lost';

export interface FunRaceState {
  stageNumber: number;
  status: RaceStatus;
  themeId: OceanThemeId;
  countdownMs: number;
  elapsedMs: number;
  totalLength: number;
  samples: CourseSample[];
  obstacles: ParkourObstacle[];
  runners: RunnerState[];
  finishedCount: number;
  playerHeld: boolean;
  camX: number;
  camY: number;
  camZ: number;
  camYaw: number;
  camPitch: number;
  particles: SplashConfettiParticle[];
  bannerText: string | null;
  bannerTimerMs: number;
}

export interface PersistentRaceSave {
  currentStage: number;
  unlockedStage: number;
  wins: number;
  coins: number;
  gems: number;
  selectedSkin: CharacterSkinId;
  unlockedSkins: CharacterSkinId[];
  pinnedThemeId: OceanThemeId | 'auto';
}
