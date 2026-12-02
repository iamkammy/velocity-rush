import { getCar } from '../data/cars';
import { MODE_DESCRIPTIONS, MODE_LABELS, TRACKS } from '../data/tracks';
import { useGameStore } from '../store/useGameStore';
import { NeonButton } from '../ui/Button';
import { TopBar } from '../ui/TopBar';
import { cn } from '../utils/cn';
import type { GameMode } from '../types';

const MODES: GameMode[] = ['endless', 'time', 'free'];

export function TrackSelectScreen() {
  const trackId = useGameStore((s) => s.trackId);
  const mode = useGameStore((s) => s.mode);
  const carId = useGameStore((s) => s.carId);
  const setTrack = useGameStore((s) => s.setTrack);
  const setMode = useGameStore((s) => s.setMode);
  const startRace = useGameStore((s) => s.startRace);
  const go = useGameStore((s) => s.go);
  const car = getCar(carId);
  const track = TRACKS.find((t) => t.id === trackId) ?? TRACKS[0];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <TopBar
        subtitle="Race setup"
        title="Choose your road"
        onBack={() => go('menu')}
        right={
          <div className="hidden text-right sm:block">
            <div className="label-caps">Machine</div>
            <div className="font-display text-xs text-white">{car.name}</div>
          </div>
        }
      />

      <div className="flex flex-1 items-start overflow-y-auto px-4 py-4 md:items-center md:px-10 md:py-0">
        <div className="pointer-events-auto w-full max-w-[620px] rounded-2xl glass p-4 md:p-5">
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={cn(
                  'pointer-events-auto rounded-xl border px-2 py-2.5 text-center transition-all',
                  mode === m
                    ? 'border-electric/60 bg-electric/15 text-white shadow-glow'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25',
                )}
              >
                <div className="font-display text-[10px] uppercase tracking-[0.14em]">{MODE_LABELS[m]}</div>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{MODE_DESCRIPTIONS[mode]}</p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TRACKS.map((t) => {
              const selected = t.id === trackId;
              return (
                <button
                  key={t.id}
                  onClick={() => setTrack(t.id)}
                  className={cn(
                    'pointer-events-auto relative overflow-hidden rounded-xl border p-3 text-left transition-all duration-200',
                    selected
                      ? 'border-white/70 shadow-glow'
                      : 'border-white/10 hover:-translate-y-0.5 hover:border-white/35',
                  )}
                >
                  <div className="absolute inset-0 opacity-80" style={{ background: t.cssGradient }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[11px] tracking-[0.12em] text-white">{t.name}</span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: t.accent, boxShadow: `0 0 10px ${t.accent}` }}
                      />
                    </div>
                    <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-slate-300">{t.tagline}</p>
                    <div className="mt-3 flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-white/60">
                      <span>{t.night ? 'Night' : 'Day'}</span>
                      <span>·</span>
                      <span>{t.scenery}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] text-slate-400">
              <span className="text-white">{car.name}</span> · {track.name} · {MODE_LABELS[mode]}
            </div>
            <NeonButton variant="primary" className="!px-7" onClick={startRace}>
              Start Race →
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
}
