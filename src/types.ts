export type Screen =
  | 'menu'
  | 'cars'
  | 'garage'
  | 'tracks'
  | 'settings'
  | 'howto'
  | 'race'
  | 'results';

export type GameMode = 'endless' | 'time' | 'free';
export type TrackId = 'neon' | 'mountain' | 'coast' | 'desert';
export type CameraMode = 'chase' | 'close' | 'cockpit' | 'cinematic';
export type Quality = 'low' | 'medium' | 'high';
export type Difficulty = 'easy' | 'normal' | 'hard';

export interface CarStats {
  /** top speed in km/h */
  topSpeed: number;
  /** acceleration in m/s^2 near zero speed */
  accel: number;
  /** steering / handling multiplier */
  handling: number;
  /** braking in m/s^2 */
  braking: number;
  /** nitro potency multiplier */
  nitro: number;
}

export interface CarProfile {
  length: number;
  width: number;
  roofHeight: number;
  noseDrop: number;
  rearDeck: number;
}

export interface CarPreset {
  id: string;
  name: string;
  brand: string;
  tagline: string;
  colors: string[];
  accent: string;
  stats: CarStats;
  profile: CarProfile;
}

export interface TrackTheme {
  id: TrackId;
  name: string;
  tagline: string;
  scenery: 'city' | 'forest' | 'coast' | 'desert';
  skyTop: string;
  skyBottom: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  ground: string;
  shoulder: string;
  roadTint: string;
  sun: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  accent: string;
  accent2: string;
  night: boolean;
  musicTempo: number;
  musicRoot: number;
  musicMode: 'minor' | 'major';
  cssGradient: string;
}

export interface RaceResult {
  mode: GameMode;
  track: TrackId;
  carId: string;
  score: number;
  maxSpeed: number;
  distance: number;
  time: number;
  nearMisses: number;
  collisions: number;
  success: boolean;
  best: number;
  isNewBest: boolean;
}

export interface Settings {
  quality: Quality;
  sfx: number;
  music: number;
  muted: boolean;
  camera: CameraMode;
  sensitivity: number;
  difficulty: Difficulty;
  showHud: boolean;
}
