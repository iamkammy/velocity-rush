import { useGameStore } from '../store/useGameStore';
import { getCar } from '../data/cars';
import { getTrack, MODE_LABELS } from '../data/tracks';
import { NeonButton } from '../ui/Button';

export function MainMenu() {
  const go = useGameStore((s) => s.go);
  const carId = useGameStore((s) => s.carId);
  const trackId = useGameStore((s) => s.trackId);
  const mode = useGameStore((s) => s.mode);
  const car = getCar(carId);
  const track = getTrack(trackId);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-ink/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink/90 to-transparent" />

      <div className="relative flex h-full flex-col px-5 py-5 md:px-12 md:py-9">
        <header className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.5em] text-electric/80">
              <span className="h-px w-8 bg-electric/60" />
              Premium arcade racing
            </div>
            <h1 className="mt-3 font-display text-[44px] font-black leading-[0.88] md:text-[76px]">
              <span className="block text-white title-glow">VELOCITY</span>
              <span className="block bg-gradient-to-r from-electric via-indigo-400 to-neon bg-clip-text text-transparent">
                RUSH
              </span>
            </h1>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <div className="mr-2 text-right">
              <div className="label-caps">Selected machine</div>
              <div className="font-display text-sm text-white">{car.name}</div>
            </div>
            <NeonButton variant="chip" onClick={() => go('garage')}>
              Garage
            </NeonButton>
          </div>
        </header>

        <main className="flex flex-1 items-center">
          <div className="w-full max-w-[430px]">
            <p className="max-w-sm text-sm leading-relaxed text-slate-400 md:text-[15px]">
              Four worlds. Five hypercars. One endless ribbon of asphalt. Chase the horizon, thread the
              traffic, and burn the nitro when the road opens up.
            </p>

            <div className="mt-7 space-y-3">
              <NeonButton
                variant="primary"
                className="w-full !py-4 text-base tracking-[0.22em]"
                onClick={() => go('tracks')}
              >
                <span className="text-lg">▸</span> Play Now
              </NeonButton>
              <div className="grid grid-cols-2 gap-2.5 md:gap-3">
                <NeonButton className="!px-2.5 !text-[11px] tracking-[0.12em] sm:!text-xs md:!px-5 md:!text-sm md:tracking-[0.16em]" onClick={() => go('cars')}>
                  Select Car
                </NeonButton>
                <NeonButton className="!px-2.5 !text-[11px] tracking-[0.12em] sm:!text-xs md:!px-5 md:!text-sm md:tracking-[0.16em]" onClick={() => go('tracks')}>
                  Select Track
                </NeonButton>
                <NeonButton className="!px-2.5 !text-[11px] tracking-[0.12em] sm:!text-xs md:!px-5 md:!text-sm md:tracking-[0.16em]" onClick={() => go('garage')}>
                  Garage
                </NeonButton>
                <NeonButton className="!px-2.5 !text-[11px] tracking-[0.12em] sm:!text-xs md:!px-5 md:!text-sm md:tracking-[0.16em]" onClick={() => go('settings')}>
                  Settings
                </NeonButton>
              </div>
              <NeonButton className="w-full !text-[11px] tracking-[0.12em] sm:!text-sm sm:tracking-[0.16em]" onClick={() => go('howto')}>
                How to Play
              </NeonButton>
            </div>
          </div>
          <div className="hidden flex-1 md:block" />
        </main>

        <footer className="flex flex-col gap-3 pb-1 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
            <span className="label-caps">Car</span>
            <span className="text-white">{car.name}</span>
            <span className="text-white/20">/</span>
            <span className="label-caps">Track</span>
            <span className="text-white">{track.name}</span>
            <span className="text-white/20">/</span>
            <span className="label-caps">Mode</span>
            <span className="text-white">{MODE_LABELS[mode]}</span>
          </div>
          <div className="hidden text-[11px] tracking-wide text-slate-500 md:block">
            WASD / Arrows · Shift Nitro · Space Handbrake · C Camera · Esc Pause
          </div>
        </footer>
      </div>

      <div className="pointer-events-auto absolute bottom-28 right-10 hidden xl:block">
        <div className="glass w-60 rounded-2xl p-4">
          <div className="label-caps">Current setup</div>
          <div className="mt-1 font-display text-lg text-white">{car.name}</div>
          <div className="text-xs text-slate-400">
            {car.brand} · {track.name}
          </div>
          <div className="mt-3 flex gap-2">
            <NeonButton variant="chip" className="flex-1" onClick={() => go('garage')}>
              Tune
            </NeonButton>
            <NeonButton variant="chip" className="flex-1" onClick={() => go('tracks')}>
              Race
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
}
