import type { Difficulty, GameMode, RaceResult, TrackId } from '../types';
import { getCar } from '../data/cars';

export const WORLD_LEN = 440;
export const ROAD_HALF = 5.7;
export const LANES = [-4.3, -1.45, 1.45, 4.3];
const PLAYER_HALF_W = 0.86;
const PLAYER_HALF_L = 2.15;
const MAX_TRAFFIC = 18;
const MAX_OBSTACLES = 14;

export interface InputSnapshot {
  throttle: boolean;
  brake: boolean;
  steer: number;
  nitro: boolean;
  handbrake: boolean;
}

export interface TrafficEntity {
  active: boolean;
  kind: number;
  x: number;
  s: number;
  speed: number;
  color: string;
  halfW: number;
  halfL: number;
  prevRel: number;
}

export interface ObstacleEntity {
  active: boolean;
  kind: number;
  x: number;
  s: number;
  halfW: number;
  halfL: number;
  prevRel: number;
}

export type FxKind = 'spark' | 'smoke' | 'dust' | 'boost';

export interface FxEvent {
  kind: FxKind;
  x: number;
  y: number;
  z: number;
}

interface Sounds {
  crash: number;
  nearMiss: number;
  boost: boolean;
  shift: number;
}

export interface RaceState {
  active: boolean;
  paused: boolean;
  finished: boolean;
  finishSuccess: boolean;
  carId: string;
  trackId: TrackId;
  mode: GameMode;
  colorIndex: number;
  carX: number;
  speed: number;
  distance: number;
  steer: number;
  yaw: number;
  roll: number;
  wheelSpin: number;
  nitro: number;
  boosting: boolean;
  wasBoosting: boolean;
  time: number;
  timeLeft: number;
  lives: number;
  collisions: number;
  nearMisses: number;
  maxSpeed: number;
  score: number;
  invuln: number;
  shake: number;
  speedRatio: number;
  traffic: TrafficEntity[];
  obstacles: ObstacleEntity[];
  spawnTimer: number;
  obstacleTimer: number;
  checkpoint: number;
  target: number;
  fx: FxEvent[];
  sounds: Sounds;
  difficulty: Difficulty;
  sensitivity: number;
  offroad: boolean;
}

const TRAFFIC_COLORS = ['#e2e8f0', '#38bdf8', '#a855f7', '#ef4444', '#f97316', '#22c55e', '#facc15', '#64748b'];

function emptyTraffic(): TrafficEntity {
  return {
    active: false,
    kind: 0,
    x: 0,
    s: 0,
    speed: 0,
    color: '#fff',
    halfW: 0.9,
    halfL: 2.1,
    prevRel: 0,
  };
}

function emptyObstacle(): ObstacleEntity {
  return { active: false, kind: 0, x: 0, s: 0, halfW: 0.3, halfL: 0.3, prevRel: 0 };
}

export const raceState: RaceState = {
  active: false,
  paused: false,
  finished: false,
  finishSuccess: false,
  carId: 'vanta-gt',
  trackId: 'neon',
  mode: 'endless',
  colorIndex: 0,
  carX: 0,
  speed: 0,
  distance: 0,
  steer: 0,
  yaw: 0,
  roll: 0,
  wheelSpin: 0,
  nitro: 100,
  boosting: false,
  wasBoosting: false,
  time: 0,
  timeLeft: 0,
  lives: 3,
  collisions: 0,
  nearMisses: 0,
  maxSpeed: 0,
  score: 0,
  invuln: 0,
  shake: 0,
  speedRatio: 0,
  traffic: [],
  obstacles: [],
  spawnTimer: 0,
  obstacleTimer: 4,
  checkpoint: 0,
  target: 0,
  fx: [],
  sounds: { crash: 0, nearMiss: 0, boost: false, shift: 0 },
  difficulty: 'normal',
  sensitivity: 1,
  offroad: false,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface StartOptions {
  carId: string;
  trackId: TrackId;
  mode: GameMode;
  colorIndex: number;
  difficulty: Difficulty;
  sensitivity: number;
}

export function startRace(opts: StartOptions): void {
  raceState.active = true;
  raceState.paused = false;
  raceState.finished = false;
  raceState.finishSuccess = false;
  raceState.carId = opts.carId;
  raceState.trackId = opts.trackId;
  raceState.mode = opts.mode;
  raceState.colorIndex = opts.colorIndex;
  raceState.difficulty = opts.difficulty;
  raceState.sensitivity = opts.sensitivity;
  raceState.carX = 0;
  raceState.speed = 0;
  raceState.distance = 0;
  raceState.steer = 0;
  raceState.yaw = 0;
  raceState.roll = 0;
  raceState.wheelSpin = 0;
  raceState.nitro = 100;
  raceState.boosting = false;
  raceState.wasBoosting = false;
  raceState.time = 0;
  raceState.timeLeft = opts.mode === 'time' ? 38 : 0;
  raceState.lives = opts.mode === 'endless' ? 3 : 99;
  raceState.collisions = 0;
  raceState.nearMisses = 0;
  raceState.maxSpeed = 0;
  raceState.score = 0;
  raceState.invuln = 0;
  raceState.shake = 0;
  raceState.speedRatio = 0;
  raceState.spawnTimer = 0.4;
  raceState.obstacleTimer = 3.5;
  raceState.checkpoint = 0;
  raceState.target = opts.mode === 'time' ? 3000 : 0;
  raceState.fx = [];
  raceState.sounds = { crash: 0, nearMiss: 0, boost: false, shift: 0 };
  raceState.offroad = false;
  raceState.traffic = Array.from({ length: MAX_TRAFFIC }, emptyTraffic);
  raceState.obstacles = Array.from({ length: MAX_OBSTACLES }, emptyObstacle);

  // Seed some traffic ahead so the road is alive immediately.
  for (let i = 0; i < 7; i++) spawnTraffic(45 + i * 46 + rand(-14, 14));
  for (let i = 0; i < 2; i++) spawnObstacle(120 + i * 90 + rand(-20, 20));
}

export function resetRace(): void {
  startRace({
    carId: raceState.carId,
    trackId: raceState.trackId,
    mode: raceState.mode,
    colorIndex: raceState.colorIndex,
    difficulty: raceState.difficulty,
    sensitivity: raceState.sensitivity,
  });
}

function spawnTraffic(atDistance?: number): void {
  const st = raceState;
  const slot = st.traffic.find((t) => !t.active);
  if (!slot) return;

  const lane = Math.floor(Math.random() * LANES.length);
  const x = LANES[lane] + rand(-0.22, 0.22);
  const roll = Math.random();
  const kind = roll < 0.62 ? 0 : roll < 0.88 ? 1 : 2;

  const diffScale = st.difficulty === 'easy' ? 0.86 : st.difficulty === 'hard' ? 1.14 : 1;
  const baseSpeed = kind === 0 ? rand(16, 30) : kind === 1 ? rand(11, 18) : rand(10, 16);
  const speed = baseSpeed * diffScale;

  const s = st.distance + (atDistance ?? rand(240, 380));

  for (const other of st.traffic) {
    if (!other.active) continue;
    if (Math.abs(other.s - s) < 40 && Math.abs(other.x - x) < 2.6) return;
  }

  slot.active = true;
  slot.kind = kind;
  slot.x = x;
  slot.s = s;
  slot.speed = speed;
  slot.color = kind === 2 ? pick(['#f8fafc', '#fbbf24', '#ef4444']) : pick(TRAFFIC_COLORS);
  slot.halfW = kind === 0 ? 0.88 : kind === 1 ? 1.12 : 1.18;
  slot.halfL = kind === 0 ? 2.1 : kind === 1 ? 4.3 : 5.3;
  slot.prevRel = s - st.distance;
}

function spawnObstacle(atDistance?: number): void {
  const st = raceState;
  const slot = st.obstacles.find((o) => !o.active);
  if (!slot) return;

  const kind = Math.floor(Math.random() * 3);
  const onShoulder = Math.random() < 0.35;
  const lane = Math.floor(Math.random() * LANES.length);
  const x = onShoulder ? (Math.random() < 0.5 ? -1 : 1) * rand(5.6, 6.4) : LANES[lane] + rand(-0.3, 0.3);
  const s = st.distance + (atDistance ?? rand(200, 360));

  for (const other of st.obstacles) {
    if (!other.active) continue;
    if (Math.abs(other.s - s) < 24 && Math.abs(other.x - x) < 2.2) return;
  }

  slot.active = true;
  slot.kind = kind;
  slot.x = x;
  slot.s = s;
  slot.halfW = kind === 0 ? 0.34 : 1.25;
  slot.halfL = kind === 0 ? 0.34 : 0.5;
  slot.prevRel = s - st.distance;
}

function finish(success: boolean): void {
  if (success && raceState.mode === 'time') {
    // Bank the remaining clock: a faster run is worth more.
    raceState.score += Math.floor(raceState.timeLeft * 180);
  }
  raceState.finished = true;
  raceState.finishSuccess = success;
  raceState.active = false;
}

function crash(st: RaceState, x: number, z: number): void {
  st.speed *= 0.36;
  st.collisions += 1;
  st.invuln = 1.7;
  st.shake = 1;
  st.sounds.crash += 1;
  for (let i = 0; i < 6; i++) {
    st.fx.push({
      kind: 'spark',
      x: x + rand(-0.8, 0.8),
      y: rand(0.5, 1.2),
      z: z + rand(-1, 1),
    });
  }
  if (st.mode === 'endless') {
    st.lives = Math.max(0, st.lives - 1);
    if (st.lives <= 0) finish(false);
  }
}

function updateTraffic(st: RaceState, dt: number): void {
  for (const t of st.traffic) {
    if (!t.active) continue;
    t.s += t.speed * dt;
    const rel = t.s - st.distance;
    const dz = Math.abs(rel);
    const dx = Math.abs(t.x - st.carX);
    const crossed = t.prevRel > 0 && rel <= 0;
    let collided = false;

    if (st.invuln <= 0 && dx < t.halfW + PLAYER_HALF_W) {
      if (dz < t.halfL + PLAYER_HALF_L || crossed) {
        crash(st, st.carX, -1.4);
        collided = true;
        t.active = false;
        t.prevRel = -999;
      }
    }

    if (!collided && crossed && dx < 2.9 && !st.invuln) {
      st.nearMisses += 1;
      st.nitro = Math.min(100, st.nitro + 9);
      st.sounds.nearMiss += 1;
    }

    if (rel < -70) t.active = false;
    if (t.active) t.prevRel = rel;
  }
}

function updateObstacles(st: RaceState, dt: number): void {
  for (const o of st.obstacles) {
    if (!o.active) continue;
    const rel = o.s - st.distance;
    const dz = Math.abs(rel);
    const dx = Math.abs(o.x - st.carX);
    const crossed = o.prevRel > 0 && rel <= 0;

    if (st.invuln <= 0 && dx < o.halfW + PLAYER_HALF_W && (dz < o.halfL + PLAYER_HALF_L || crossed)) {
      crash(st, st.carX, -1.3);
      o.active = false;
      o.prevRel = -999;
    }
    if (rel < -60) o.active = false;
    if (o.active) o.prevRel = rel;
  }
}

export function updateRace(dtRaw: number, input: InputSnapshot): void {
  const st = raceState;
  if (!st.active || st.paused || st.finished) return;
  const dt = Math.min(dtRaw, 0.05);

  const car = getCar(st.carId);
  st.time += dt;

  // ---- Nitro -------------------------------------------------------------
  const canBoost = input.nitro && st.nitro > 1 && st.speed > 4;
  st.boosting = canBoost;
  if (canBoost) {
    st.nitro = Math.max(0, st.nitro - 27 * dt);
  } else {
    st.nitro = Math.min(100, st.nitro + 9 * dt);
  }
  if (st.boosting && !st.wasBoosting) st.sounds.boost = true;
  st.wasBoosting = st.boosting;

  // ---- Speed -------------------------------------------------------------
  const nitroFactor = 1 + 0.24 * car.stats.nitro;
  const normalMax = car.stats.topSpeed / 3.6;
  const maxSpeed = st.boosting ? normalMax * nitroFactor : normalMax;

  if (input.throttle) {
    const ratio = clamp(st.speed / maxSpeed, 0, 1);
    const boostAccel = st.boosting ? 1.55 : 1;
    st.speed += car.stats.accel * boostAccel * (1 - ratio * 0.92) * dt;
  }
  if (input.brake) {
    if (st.speed > 0.5) {
      st.speed -= car.stats.braking * dt;
    } else {
      st.speed = Math.max(-11, st.speed - 12 * dt);
    }
  }
  if (input.handbrake) st.speed -= 20 * dt;
  if (!input.throttle && !input.brake) {
    st.speed -= (1.1 + st.speed * 0.012) * dt;
  }
  if (st.speed > maxSpeed) st.speed = Math.max(maxSpeed, st.speed - 16 * dt);
  st.speed = clamp(st.speed, -12, maxSpeed);

  const forward = Math.max(0, st.speed);
  st.distance += forward * dt;
  st.maxSpeed = Math.max(st.maxSpeed, Math.max(0, st.speed));
  st.speedRatio = clamp(st.speed / normalMax, 0, 1.25);

  // ---- Steering ----------------------------------------------------------
  const targetSteer = clamp(input.steer, -1, 1);
  st.steer += (targetSteer - st.steer) * Math.min(1, dt * 12);
  const dir = st.speed >= 0 ? 1 : -1;
  const steerAuthority =
    (5.4 + clamp(st.speed / 55, 0, 1) * 6.4) * car.stats.handling * st.sensitivity;
  const handbrakeSlide = input.handbrake ? 1.4 : 1;
  st.carX += st.steer * steerAuthority * dir * handbrakeSlide * dt;
  st.carX = clamp(st.carX, -6.8, 6.8);

  st.offroad = Math.abs(st.carX) > 5.45;
  if (st.offroad) {
    st.speed -= 26 * dt;
    st.shake = Math.max(st.shake, 0.14);
    if (Math.random() < dt * 34) {
      st.fx.push({
        kind: 'dust',
        x: st.carX + rand(-0.8, 0.8),
        y: 0.25,
        z: rand(0, 2),
      });
    }
  }

  const yawTarget = -st.steer * 0.13;
  st.yaw += (yawTarget - st.yaw) * Math.min(1, dt * 6);
  st.roll += (-st.steer * 0.055 - st.roll) * Math.min(1, dt * 7);
  st.wheelSpin += (Math.abs(st.speed) / 0.36) * dt;

  // ---- Effects / shake ---------------------------------------------------
  st.invuln = Math.max(0, st.invuln - dt);
  st.shake = Math.max(0, st.shake - dt * 1.9);

  if (st.boosting && Math.random() < dt * 60) {
    st.fx.push({
      kind: 'boost',
      x: st.carX + rand(-0.5, 0.5),
      y: rand(0.5, 0.9),
      z: rand(2.1, 2.6),
    });
  }
  if ((input.handbrake || Math.abs(st.steer) > 0.7) && st.speed > 25 && Math.random() < dt * 26) {
    st.fx.push({
      kind: 'smoke',
      x: st.carX + (Math.random() < 0.5 ? -0.9 : 0.9),
      y: 0.2,
      z: rand(1.4, 2.4),
    });
  }

  // ---- Traffic -----------------------------------------------------------
  updateTraffic(st, dt);
  updateObstacles(st, dt);

  st.spawnTimer -= dt;
  if (st.spawnTimer <= 0) {
    spawnTraffic();
    const base =
      st.difficulty === 'easy' ? rand(1.5, 2.6) : st.difficulty === 'hard' ? rand(0.65, 1.3) : rand(1.0, 1.9);
    st.spawnTimer = base;
  }

  st.obstacleTimer -= dt;
  if (st.obstacleTimer <= 0) {
    spawnObstacle();
    st.obstacleTimer =
      st.difficulty === 'easy' ? rand(8, 13) : st.difficulty === 'hard' ? rand(3.5, 6) : rand(5, 9);
  }

  // ---- Score -------------------------------------------------------------
  st.score =
    Math.floor(st.distance * (st.mode === 'time' ? 1.4 : 1)) +
    st.nearMisses * 120 +
    Math.floor(st.maxSpeed * 2.5);

  // ---- Mode rules --------------------------------------------------------
  if (st.mode === 'time') {
    st.timeLeft -= dt;
    const nextCheckpoint = (st.checkpoint + 1) * 400;
    if (st.distance >= nextCheckpoint) {
      st.checkpoint += 1;
      st.timeLeft = Math.min(50, st.timeLeft + 6);
      st.nitro = Math.min(100, st.nitro + 22);
      st.sounds.nearMiss = Math.max(st.sounds.nearMiss, 1);
    }
    if (st.distance >= st.target) finish(true);
    else if (st.timeLeft <= 0) finish(false);
  }
}

export function buildResult(): RaceResult {
  const st = raceState;
  return {
    mode: st.mode,
    track: st.trackId,
    carId: st.carId,
    score: Math.floor(st.score),
    maxSpeed: Math.round(st.maxSpeed * 3.6),
    distance: Math.floor(st.distance),
    time: st.time,
    nearMisses: st.nearMisses,
    collisions: st.collisions,
    success: st.finishSuccess,
    best: 0,
    isNewBest: false,
  };
}

export function consumeFx(): FxEvent[] {
  const out = raceState.fx;
  if (out.length > 40) out.splice(0, out.length - 40);
  raceState.fx = [];
  return out;
}

export function consumeSounds(): Sounds {
  const s = { ...raceState.sounds };
  raceState.sounds.crash = 0;
  raceState.sounds.nearMiss = 0;
  raceState.sounds.boost = false;
  raceState.sounds.shift = 0;
  return s;
}
