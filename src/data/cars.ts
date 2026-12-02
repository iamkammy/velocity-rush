import type { CarPreset } from '../types';

export const CARS: CarPreset[] = [
  {
    id: 'vanta-gt',
    name: 'Vanta GT',
    brand: 'VANTA',
    tagline: 'Balanced grand tourer with a razor edge.',
    colors: ['#e6e9f0', '#15171e', '#c8102e', '#1e3a8a'],
    accent: '#e11d48',
    stats: { topSpeed: 312, accel: 13.4, handling: 1.02, braking: 29, nitro: 1.0 },
    profile: { length: 4.5, width: 1.96, roofHeight: 1.16, noseDrop: 0.62, rearDeck: 0.82 },
  },
  {
    id: 'apex-r',
    name: 'Apex R',
    brand: 'APEX',
    tagline: 'Track weapon. Carves corners like a scalpel.',
    colors: ['#0f6bff', '#101318', '#f4f5f7', '#a855f7'],
    accent: '#38bdf8',
    stats: { topSpeed: 326, accel: 12.6, handling: 1.16, braking: 31, nitro: 1.03 },
    profile: { length: 4.35, width: 1.9, roofHeight: 1.1, noseDrop: 0.55, rearDeck: 0.9 },
  },
  {
    id: 'nova-x',
    name: 'Nova X',
    brand: 'NOVA',
    tagline: 'Silent electric torque. Instant launch.',
    colors: ['#f4f6fb', '#111827', '#22d3ee', '#7c3aed'],
    accent: '#22d3ee',
    stats: { topSpeed: 302, accel: 16.2, handling: 1.07, braking: 27, nitro: 1.14 },
    profile: { length: 4.4, width: 1.92, roofHeight: 1.12, noseDrop: 0.66, rearDeck: 0.78 },
  },
  {
    id: 'razor-9',
    name: 'Razor 9',
    brand: 'RAZOR',
    tagline: 'Hypercar top speed. Respect the throttle.',
    colors: ['#c8102e', '#0b0c10', '#f5c518', '#e2e8f0'],
    accent: '#f43f5e',
    stats: { topSpeed: 356, accel: 13.0, handling: 0.95, braking: 28, nitro: 1.08 },
    profile: { length: 4.7, width: 2.02, roofHeight: 1.06, noseDrop: 0.48, rearDeck: 0.94 },
  },
  {
    id: 'titan-v8',
    name: 'Titan V8',
    brand: 'TITAN',
    tagline: 'Brutal muscle, planted through the corners.',
    colors: ['#f97316', '#1f2937', '#facc15', '#7f1d1d'],
    accent: '#fb923c',
    stats: { topSpeed: 322, accel: 14.6, handling: 0.92, braking: 33, nitro: 1.0 },
    profile: { length: 4.62, width: 2.05, roofHeight: 1.22, noseDrop: 0.72, rearDeck: 0.86 },
  },
];

export function getCar(id: string): CarPreset {
  return CARS.find((c) => c.id === id) ?? CARS[0];
}
