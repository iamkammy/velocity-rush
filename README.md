
# Velocity Rush

**A premium 3D arcade racer that runs entirely in the browser.**

[![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-r169-000000?logo=three.js&logoColor=white)](https://threejs.org)
[![Vite](https://img.shields.io/badge/Vite-5.4-646cff?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

Velocity Rush is a complete, playable arcade racing game built with React, TypeScript and Three.js. It ships four environments, five cars and three game modes, with a full menu system, garage, settings, pause and results flow. Every car, road, building, tree and sound effect is generated at runtime — there are no external 3D models, textures or audio files.

![Velocity Rush menu](docs/screenshots/menu.jpg)

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Controls](#controls)
- [Game modes](#game-modes)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Performance](#performance)
- [Browser support](#browser-support)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Development notes](#development-notes)

## Features

- **Four distinct worlds** — Neon City at midnight, an autumn Mountain Highway, a sun-bleached Tropical Coast and a Desert Highway, each with its own sky, lighting, scenery, palette, fog, music key and road furniture.
- **Five cars** — Vanta GT, Apex R, Nova X, Razor 9 and Titan V8. Each has unique top speed, acceleration, handling, braking and nitro stats, four paint options and a procedural body with glass canopy, fender lips, wing, lights, exhausts and detailed five-spoke wheels.
- **Three game modes** — Endless Highway, Time Trial and Free Drive.
- **Arcade driving model** — acceleration curves, gearbox with RPM, nitro boost, handbrake drifting, off-road grip loss, collisions, near-miss bonuses and camera shake.
- **Four camera modes** — chase, close chase, hood/cockpit and cinematic, with dynamic FOV and nitro effects.
- **Procedural audio** — engine note tied to RPM, tyre screech, wind, nitro, horn, UI clicks and an ambient synth soundtrack, all synthesized with the Web Audio API.
- **Full game shell** — animated main menu, garage, track select, settings, how-to-play, pause menu and results screen.
- **Persistence** — settings, selected car/paint/track/mode and per-mode/per-track best scores are stored in `localStorage`.
- **Desktop and touch** — keyboard controls plus on-screen steering, throttle, brake, nitro and drift buttons.
- **Quality presets** — low, medium and high affect shadows, resolution and effects.

## Screenshots

| Garage | Race |
| --- | --- |
| ![Garage](docs/screenshots/garage.jpg) | ![Neon City race](docs/screenshots/race.jpg) |

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 18, TypeScript 5.6 |
| 3D rendering | Three.js r169 via React Three Fiber 8 and drei 9 |
| State | Zustand 4 with `persist` middleware |
| Styling | Tailwind CSS 3.4 |
| Build tooling | Vite 5, PostCSS, Autoprefixer |
| Audio | Web Audio API (fully procedural) |

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm 9 or newer
- A browser with WebGL 2

### Installation

```bash
git clone <your-repository-url>
cd velocity-rush
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Production build

```bash
npm run build
npm run preview
```

The optimized bundle is written to `dist/`.

## Controls

| Action | Keyboard |
| --- | --- |
| Accelerate | `W` / `↑` |
| Brake / reverse | `S` / `↓` |
| Steer left / right | `A` `D` / `←` `→` |
| Nitro boost | `Shift` |
| Handbrake / drift | `Space` |
| Change camera | `C` |
| Pause / resume | `Esc` / `P` |
| Restart race | `R` |
| Horn | `H` |

On touch devices, on-screen controls appear automatically: steering arrows on the left, with gas, brake, nitro and drift on the right. Landscape orientation is recommended.

## Game modes

| Mode | Rules | Scoring |
| --- | --- | --- |
| **Endless Highway** | Three crashes end the run. Traffic density scales with the selected difficulty. | Distance + near misses + top speed |
| **Time Trial** | Reach 3 km before the clock runs out. Every 400 m checkpoint adds 6 seconds (capped at 50 s). | Distance × 1.4 + remaining clock × 180 on completion |
| **Free Drive** | No timer, no fail state. Explore the scenery at your own pace. | Distance + near misses + top speed |

Near misses refill nitro and add a score bonus. Collisions cost speed, integrity in Endless mode, and trigger sparks and camera shake.

## Architecture

Velocity Rush separates the simulation from rendering so the game can run at a stable fixed timestep without re-rendering React on every frame.

- **Simulation** (`src/engine/raceEngine.ts`) lives in a mutable singleton. It owns vehicle physics, traffic and obstacle spawning, collision detection, checkpoint logic, scoring and the mode state machine.
- **Frame loop** (`src/three/RaceScene.tsx`) advances the simulation with a clamped delta at 60 Hz, drives the 3D scene, and pushes HUD values into Zustand at roughly 14 Hz.
- **Scene router** (`src/three/GameCanvas.tsx`) keeps a single always-mounted `<Canvas>`. Menus show a lit showroom scene; starting a race swaps in the world scene without tearing down the renderer.
- **Procedural content** — cars are built from extruded and lofted geometry, environments from instanced meshes and primitives, particles from points, and audio from oscillators and noise buffers. A PMREM environment map is generated from `RoomEnvironment` for car paint reflections.
- **State** (`src/store/useGameStore.ts`) holds navigation, selection, settings and records, persisted to `localStorage`; a separate lightweight HUD store avoids re-rendering menus during a race.

### Data flow

```
Keyboard / touch
      │
      ▼
 InputController ──► raceEngine (fixed 60 Hz)
                          │
              ┌───────────┴───────────┐
              ▼                       ▼
        Three.js scene            HUD store (~14 Hz)
      (cars, world, camera)           │
                                      ▼
                                  React HUD
```

## Project structure

```
velocity-rush/
├── docs/screenshots/        README images
├── public/                  static assets (favicon)
├── src/
│   ├── audio/               procedural Web Audio engine and soundtrack
│   ├── data/                car and track presets
│   ├── engine/              physics, traffic, collisions, scoring
│   ├── input/               keyboard and touch input
│   ├── screens/             menu, garage, track select, settings,
│   │                        how-to-play, HUD, pause and results
│   ├── store/               Zustand game and HUD state
│   ├── three/               canvas, scenes, car models, environments,
│   │                        particles, camera rig
│   ├── ui/                  buttons, speedometer, top bar, touch controls
│   ├── utils/               formatting and class helpers
│   ├── App.tsx              screen router and global hotkeys
│   ├── devtools.ts          development-only simulation harness
│   ├── index.css            Tailwind layers and global effects
│   └── main.tsx             application entry point
├── index.html
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Performance

- The simulation uses a fixed **1/60 s** timestep with a delta clamp to stay stable after tab switches or frame drops.
- HUD updates are throttled to **~14 Hz**, keeping React out of the render loop.
- Geometry and materials are memoized and disposed with their components; shared materials are reused across traffic vehicles.
- Quality presets scale shadow-map resolution and device pixel ratio, and disable shadows on low.
- The production bundle is split into a single optimized chunk (~300 kB gzipped); three.js dominates the payload.

## Browser support

Tested in current versions of Chrome, Edge, Safari and Firefox. WebGL 2 is required. Audio starts after the first user gesture, in line with browser autoplay policies. Mobile Safari and Chrome are supported with on-screen controls.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite with hot module replacement |
| `npm run build` | Type-check with `tsc` and build for production |
| `npm run preview` | Serve the production build locally |

## Deployment

The build output in `dist/` is fully static and can be hosted on GitHub Pages, Netlify, Vercel, Cloudflare Pages or any static file server.

For GitHub Pages under a repository subpath, set the base path in `vite.config.ts`:

```ts
export default defineConfig({
  base: '/velocity-rush/',
  // ...
});
```

## Development notes

- `window.__vr` is a development-only harness exposing the stores, race state and a deterministic `step(frames, input)` helper for smoke tests. It is stripped from production builds by the `import.meta.env.DEV` guard.
- Fonts (Orbitron and Rajdhani) are the only network dependency, loaded from Google Fonts; the game falls back to system fonts when offline.
- Settings and records are namespaced in `localStorage` under `velocity-rush`.

---

Built as a portfolio project to explore real-time 3D, procedural content generation and game-state architecture on the web.
