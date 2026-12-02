import { WORLD_LEN } from '../engine/raceEngine';

/** Wrap a track-space z so it stays inside the visible ring buffer. */
export function wrapZ(z: number, len: number = WORLD_LEN): number {
  return ((((z - 10) % len) + len) % len) - len + 10;
}
