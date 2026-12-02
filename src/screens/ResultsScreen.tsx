import { getCar } from '../data/cars';
import { getTrack, MODE_LABELS } from '../data/tracks';
import { useGameStore } from '../store/useGameStore';
import { NeonButton } from '../ui/Button';
import { formatDistance, formatScore, formatTime } from '../utils/format';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2">
      <div className="label-caps">{label}</div>
      <div className="font-display text-sm text-white">{value}</div>
    </div>
  );
}

export function ResultsScreen() {
  const result = useGameStore((s) => s.result);
  const startRace = useGameStore((s) => s.startRace);
  const go = useGameStore((s) => s.go);

  if (!result) return null;

  const track = getTrack(result.track);
  const car = getCar(result.carId);
  const headline =
    result.mode === 'time'
      ? result.success
        ? 'Target Cleared'
        : "Time's Up"
      : result.mode === 'endless'
        ? result.success
          ? 'Run Complete'
          : 'Run Ended'
        : 'Drive Complete';

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="glass w-full max-w-2xl rounded-3xl p-5 animate-slideUp md:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="label-caps text-electric/80">
              {track.name} · {MODE_LABELS[result.mode]} · {car.name}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-white md:text-3xl">
              {headline}
            </h2>
          </div>
          {result.isNewBest && (
            <div className="shrink-0 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300">
              New Record
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label-caps">Final score</div>
            <div className="bg-gradient-to-r from-electric via-indigo-300 to-neon bg-clip-text font-ui text-4xl font-bold tabular-nums text-transparent md:text-5xl">
              {formatScore(result.score)}
            </div>
          </div>
          <div className="text-right">
            <div className="label-caps">Personal best</div>
            <div className="font-ui text-xl font-bold tabular-nums text-white">{formatScore(result.best)}</div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Stat label="Top speed" value={`${result.maxSpeed} km/h`} />
          <Stat label="Distance" value={formatDistance(result.distance)} />
          <Stat label="Time survived" value={formatTime(result.time)} />
          <Stat label="Near misses" value={`${result.nearMisses}`} />
          <Stat label="Collisions" value={`${result.collisions}`} />
          <Stat label="Records" value={result.isNewBest ? 'New best' : 'Defended'} />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <NeonButton variant="primary" className="!py-2.5 !text-[10px]" onClick={startRace}>
            Race Again
          </NeonButton>
          <NeonButton className="!py-2.5 !text-[10px]" onClick={() => go('cars')}>
            Change Car
          </NeonButton>
          <NeonButton className="!py-2.5 !text-[10px]" onClick={() => go('tracks')}>
            Change Track
          </NeonButton>
          <NeonButton className="!py-2.5 !text-[10px]" onClick={() => go('menu')}>
            Main Menu
          </NeonButton>
        </div>
      </div>
    </div>
  );
}
