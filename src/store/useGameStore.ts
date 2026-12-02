import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CameraMode,
  GameMode,
  RaceResult,
  Screen,
  Settings,
  TrackId,
} from '../types';

const DEFAULT_SETTINGS: Settings = {
  quality: 'high',
  sfx: 0.75,
  music: 0.45,
  muted: false,
  camera: 'chase',
  sensitivity: 1,
  difficulty: 'normal',
  showHud: true,
};

interface GameStore {
  screen: Screen;
  carId: string;
  colorIndex: number;
  trackId: TrackId;
  mode: GameMode;
  settings: Settings;
  bests: Record<string, number>;
  result: RaceResult | null;
  paused: boolean;
  raceNonce: number;

  go: (screen: Screen) => void;
  setCar: (id: string) => void;
  setColor: (index: number) => void;
  setTrack: (id: TrackId) => void;
  setMode: (mode: GameMode) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  cycleCamera: () => void;
  setPaused: (paused: boolean) => void;
  startRace: () => void;
  restartRace: () => void;
  finishRace: (result: RaceResult) => void;
  quitToMenu: () => void;
}

const CAMERA_ORDER: CameraMode[] = ['chase', 'close', 'cockpit', 'cinematic'];

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      screen: 'menu',
      carId: 'vanta-gt',
      colorIndex: 0,
      trackId: 'neon',
      mode: 'endless',
      settings: DEFAULT_SETTINGS,
      bests: {},
      result: null,
      paused: false,
      raceNonce: 0,

      go: (screen) => set({ screen, paused: false }),
      setCar: (id) => set({ carId: id, colorIndex: 0 }),
      setColor: (index) => set({ colorIndex: index }),
      setTrack: (id) => set({ trackId: id }),
      setMode: (mode) => set({ mode }),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      cycleCamera: () =>
        set((s) => {
          const idx = CAMERA_ORDER.indexOf(s.settings.camera);
          const next = CAMERA_ORDER[(idx + 1) % CAMERA_ORDER.length];
          return { settings: { ...s.settings, camera: next } };
        }),
      setPaused: (paused) => set({ paused }),
      startRace: () =>
        set((s) => ({ screen: 'race', paused: false, result: null, raceNonce: s.raceNonce + 1 })),
      restartRace: () =>
        set((s) => ({ paused: false, result: null, raceNonce: s.raceNonce + 1 })),
      finishRace: (result) =>
        set((s) => {
          const key = `${result.mode}:${result.track}`;
          const prev = s.bests[key] ?? 0;
          const isNewBest = result.score > prev;
          const best = Math.max(prev, result.score);
          return {
            result: { ...result, best, isNewBest },
            bests: { ...s.bests, [key]: best },
            screen: 'results',
            paused: false,
          };
        }),
      quitToMenu: () => set({ screen: 'menu', paused: false, result: null }),
    }),
    {
      name: 'velocity-rush-v1',
      partialize: (s) => ({
        carId: s.carId,
        colorIndex: s.colorIndex,
        trackId: s.trackId,
        mode: s.mode,
        settings: s.settings,
        bests: s.bests,
      }),
    },
  ),
);

interface HudState {
  speed: number;
  gear: number;
  rpm: number;
  nitro: number;
  distance: number;
  time: number;
  timeLeft: number;
  score: number;
  best: number;
  lives: number;
  collisions: number;
  nearMisses: number;
  boosting: boolean;
  maxSpeed: number;
  checkpoint: number;
  target: number;
}

export const useHudStore = create<HudState>(() => ({
  speed: 0,
  gear: 1,
  rpm: 0,
  nitro: 100,
  distance: 0,
  time: 0,
  timeLeft: 0,
  score: 0,
  best: 0,
  lives: 3,
  collisions: 0,
  nearMisses: 0,
  boosting: false,
  maxSpeed: 0,
  checkpoint: 0,
  target: 0,
}));
