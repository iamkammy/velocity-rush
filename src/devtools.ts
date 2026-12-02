/**
 * Development-only harness used to exercise the simulation from the browser
 * console (and from automated smoke tests) without waiting on rAF timing.
 * It is tree-shaken out of production builds by the import.meta.env guard.
 */
import {
  buildResult,
  raceState,
  startRace,
  updateRace,
  type InputSnapshot,
} from './engine/raceEngine';
import { input } from './input/InputController';
import { useGameStore, useHudStore } from './store/useGameStore';

const NEUTRAL: InputSnapshot = {
  throttle: false,
  brake: false,
  steer: 0,
  nitro: false,
  handbrake: false,
};

if (import.meta.env.DEV) {
  const step = (frames = 1, patch: Partial<InputSnapshot> = {}, dt = 1 / 60) => {
    const wasPaused = raceState.paused;
    raceState.paused = false;
    for (let i = 0; i < frames; i += 1) {
      updateRace(dt, { ...NEUTRAL, ...patch });
      if (raceState.finished) break;
    }
    raceState.paused = wasPaused;
    return {
      speed: raceState.speed,
      kmh: Math.round(raceState.speed * 3.6),
      distance: raceState.distance,
      time: raceState.time,
      score: raceState.score,
      lives: raceState.lives,
      collisions: raceState.collisions,
      nearMisses: raceState.nearMisses,
      nitro: raceState.nitro,
      finished: raceState.finished,
      success: raceState.finishSuccess,
      carX: raceState.carX,
    };
  };

  Object.assign(window, {
    __vr: {
      store: useGameStore,
      hud: useHudStore,
      state: raceState,
      input,
      startRace,
      updateRace,
      buildResult,
      step,
    },
  });
}
