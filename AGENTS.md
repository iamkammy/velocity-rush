# Velocity Rush — Agent Guide

This file is the project rulebook for AI agents. Read it before changing code. The
user-facing documentation is in `README.md`; keep the two in sync when architecture
or commands change.

## What this project is

Velocity Rush is a complete, playable 3D arcade racing game in the browser.

- **Stack:** React 18, TypeScript 5.6, Vite 5, Three.js r169 via React Three Fiber 8
  and drei 9, Zustand 4 (with `persist`), Tailwind CSS 3.4.
- **No backend.** The build is a static bundle in `dist/`.
- **No external game assets.** Every car, road, building, tree, particle and sound is
  generated procedurally at runtime. The only network dependency is Google Fonts
  (Orbitron + Rajdhani) in `index.html`. Do not add model/texture/audio files.
- **Target:** 60 FPS on a mid-range laptop, with low/medium/high quality presets.

## Commands

```bash
npm install          # install dependencies
npm run dev          # Vite dev server on http://localhost:5173
npm run build        # tsc --noEmit && vite build
npm run preview      # serve the production build
npx tsc --noEmit     # type-check only
```

There is no automated test suite. Verification means type-check/build plus a manual
(or browser-automated) smoke test.

## Architecture — the important parts

- **Simulation is a mutable singleton.** `src/engine/raceEngine.ts` owns physics,
  traffic, collisions, checkpoints and scoring. It must not be driven by React state
  on every frame. `startRace()` resets it; `updateRace(dt, input)` advances it.
- **Frame loop:** `src/three/RaceScene.tsx` advances the simulation at a fixed 60 Hz
  with a clamped delta, then pushes HUD values into `useHudStore` at ~14 Hz. Keep
  expensive React updates out of `useFrame`.
- **One persistent canvas.** `src/three/GameCanvas.tsx` keeps a single mounted
  `<Canvas>` and routes between `ShowroomScene` (menus) and `RaceScene` (racing).
  Do not unmount the canvas when changing screens.
- **State:** `src/store/useGameStore.ts` holds navigation, selections, settings and
  records, persisted to `localStorage` under `velocity-rush-v1`. HUD values live in a
  separate `useHudStore` so menus do not re-render during a race.
- **Input:** `src/input/InputController.ts` handles keyboard + touch, prevents page
  scrolling, and exposes a single `input` snapshot.
- **Audio:** `src/audio/AudioManager.ts` synthesizes engine, effects and music with
  Web Audio. It must be unlocked by a user gesture.
- **Cars:** `src/three/CarModel.tsx` builds the body by extruding a side profile along
  local X (nose at `-X`), width along Z, then rotates `-Math.PI / 2` about Y so the
  nose faces `-Z`. Profiles/stats/paints are data in `src/data/cars.ts`.
- **World:** the player stays near the origin while the road and scenery scroll.
  Traffic uses absolute distance `s`; its on-screen position is
  `rel = t.s - raceState.distance`. Scenery/theme data is in `src/data/tracks.ts`,
  rendered by `src/three/environments/*`.

### Modes and scoring

| Mode | Rules |
| --- | --- |
| `endless` | 3 lives; each crash removes one. |
| `time` | Reach 3000 m. Start with 38 s; each 400 m checkpoint adds 6 s (cap 50 s). Remaining time is worth 180 points per second on success. |
| `free` | No timer and no fail state. |

Base score = distance + `nearMisses * 120` + `maxSpeed * 2.5`; Time Trial applies a
1.4× distance multiplier. Best scores are keyed `${mode}:${trackId}`.

## Key files

```
src/engine/raceEngine.ts        simulation, traffic, scoring, mode rules
src/three/RaceScene.tsx         race loop, finish detection, audio + HUD plumbing
src/three/CarModel.tsx          procedural player car geometry
src/three/Vehicles.tsx          showroom car + traffic vehicle meshes
src/three/environments/         road, scenery, sky, lighting, theme wrapper
src/three/CameraRig.tsx         chase / close / hood / cinematic cameras
src/store/useGameStore.ts       persisted game state + HUD store
src/screens/*                   menu, garage, track select, settings, how-to,
                                race HUD, pause, results
src/ui/*                        buttons, speedometer, top bar, touch controls
src/App.tsx                     screen router and global hotkeys
src/devtools.ts                 DEV-only `window.__vr` harness
```

## Conventions

- Follow the existing style: function components, strict TypeScript, Tailwind
  utilities, small focused modules.
- `cn()` is a plain class join, not `tailwind-merge`. Avoid contradictory Tailwind
  utilities; use `!` for intentional overrides.
- Keep game rules in `engine/`, rendering in `three/`, DOM UI in `screens/` + `ui/`.
- Reuse colors and theme values from `src/data/tracks.ts`; do not hardcode new
  palettes in components.
- Dispose geometries/materials created in components (`useEffect` cleanup), and
  memoize generated geometry.
- Add content through the data files, not conditionals: new cars go in
  `src/data/cars.ts` (stats, colors, profile), new tracks in `src/data/tracks.ts`.
- Desktop and mobile are both supported. Check narrow layouts (390 × 844) and keep
  touch controls (`.touch-only`, coarse pointer) clear of the gauges.
- Do not commit `dist/`, `node_modules/`, `.env*` or local tooling config; see
  `.gitignore`.

## Gotchas

- `window.__vr` exists only in development (`import.meta.env.DEV`). It exposes
  `store`, `hud`, `state`, `input`, `startRace`, `updateRace`, `buildResult` and
  `step(frames, inputPatch)`.
- Background tabs throttle `requestAnimationFrame`. For deterministic gameplay
  checks, pause and step the simulation directly:

  ```js
  const vr = window.__vr;
  vr.store.getState().setPaused(true);
  vr.step(300, { throttle: true });          // temporarily unpauses internally
  vr.step(60, { throttle: true, nitro: true });
  // returns speed, kmh, distance, time, score, lives, collisions,
  // nearMisses, nitro, finished, success, carX
  ```

- Pause must propagate to both React (`store.paused`) and the simulation
  (`raceState.paused`); finish detection still runs in `useFrame` while paused so
  results appear.
- The game canvas is intentionally always mounted; tearing it down loses the WebGL
  context and PMREM environment map.
- The showroom uses an asymmetric camera offset on wide screens (`FramingOffset`) so
  the car clears the garage panel. Keep it disabled on narrow screens.
- Changing the persisted store shape requires a version bump/migration in
  `useGameStore.ts`.

## Definition of done

Before handing work back:

1. `npx tsc --noEmit` is clean (or `npm run build` passes).
2. No new console errors in the browser.
3. The flow still works: menu → garage → track select → race → pause → results,
   including restart and quit.
4. Layout checked at desktop (≈1000 × 700) and mobile (≈390 × 844); no page scroll.
5. New gameplay behaviour was exercised through `window.__vr.step()` or real input.
6. If you changed architecture, commands or controls, update `README.md` and this
   file.
