export function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`;
  return `${Math.floor(meters)} m`;
}

export function formatScore(value: number): string {
  return Math.floor(value).toLocaleString('en-US');
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
