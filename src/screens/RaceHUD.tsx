import { useGameStore, useHudStore } from '../store/useGameStore';
import { getTrack, MODE_LABELS } from '../data/tracks';
import { Speedometer } from '../ui/Speedometer';
import { NeonButton } from '../ui/Button';
import { formatDistance, formatScore, formatTime } from '../utils/format';
import { cn } from '../utils/cn';

export function RaceHUD() {
  const speed = useHudStore((s) => s.speed);
  const gear = useHudStore((s) => s.gear);
  const rpm = useHudStore((s) => s.rpm);
  const nitro = useHudStore((s) => s.nitro);
  const distance = useHudStore((s) => s.distance);
  const time = useHudStore((s) => s.time);
  const timeLeft = useHudStore((s) => s.timeLeft);
  const score = useHudStore((s) => s.score);
  const best = useHudStore((s) => s.best);
  const lives = useHudStore((s) => s.lives);
  const nearMisses = useHudStore((s) => s.nearMisses);
  const boosting = useHudStore((s) => s.boosting);
  const checkpoint = useHudStore((s) => s.checkpoint);
  const target = useHudStore((s) => s.target);

  const mode = useGameStore((s) => s.mode);
  const trackId = useGameStore((s) => s.trackId);
  const settings = useGameStore((s) => s.settings);
  const setPaused = useGameStore((s) => s.setPaused);
  const cycleCamera = useGameStore((s) => s.cycleCamera);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const track = getTrack(trackId);
  const showHud = settings.showHud;
  const cameraLabel =
    settings.camera === 'close'
      ? 'Close'
      : settings.camera === 'cockpit'
        ? 'Hood'
        : settings.camera === 'cinematic'
          ? 'Cine'
          : 'Chase';

  const progress = target > 0 ? Math.min(1, distance / target) : 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className={cn('speed-streak', (boosting || speed > 280) && 'speed-streak-on')} />

      {/* Top bar */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 md:p-5">
        <div className="hud-panel hud-in min-w-0 px-3 py-2 md:px-4 md:py-3">
          <div className="label-caps truncate text-[9px] md:text-[10px]">
            {MODE_LABELS[mode]}
            <span className="hidden sm:inline"> · {track.name}</span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-ui text-lg font-bold tabular-nums leading-none text-white md:text-2xl">
              {formatScore(score)}
            </span>
            <span className="hidden text-[9px] tracking-wider text-slate-400 sm:inline">
              BEST {formatScore(best)}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[9px] text-slate-400">
            <span>{nearMisses} near misses</span>
            <span>·</span>
            <span>{formatDistance(distance)}</span>
          </div>
        </div>

        <div className="hud-panel hud-in px-3 py-2 text-center md:px-5">
          {mode === 'time' ? (
            <>
              <div
                className={cn(
                  'font-ui text-xl font-bold tabular-nums leading-none md:text-3xl',
                  timeLeft < 10 && 'text-racing',
                )}
              >
                {formatTime(timeLeft)}
              </div>
              <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-white/10 md:w-40">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-electric to-neon"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <div className="mt-1 text-[8px] uppercase tracking-[0.2em] text-slate-400">
                CP {checkpoint} · {formatDistance(distance)} / {formatDistance(target)}
              </div>
            </>
          ) : (
            <>
              <div className="font-ui text-xl font-bold tabular-nums leading-none text-white md:text-2xl">
                {formatTime(time)}
              </div>
              <div className="mt-1 text-[8px] uppercase tracking-[0.22em] text-slate-400">distance</div>
              <div className="font-ui text-[11px] font-semibold tabular-nums text-electric">
                {formatDistance(distance)}
              </div>
            </>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 md:gap-2">
          <NeonButton
            variant="chip"
            className="!px-2.5 !py-2 !text-[9px] whitespace-nowrap"
            onClick={cycleCamera}
            title="Change camera (C)"
          >
            ◉ <span className="hidden sm:inline">{cameraLabel}</span>
          </NeonButton>
          <NeonButton
            variant="chip"
            className="!px-2.5 !py-2 !text-[9px]"
            onClick={() => updateSettings({ muted: !settings.muted })}
            title="Mute"
          >
            {settings.muted ? '✕' : '♪'}
          </NeonButton>
          <NeonButton
            variant="chip"
            className="!px-2.5 !py-2 !text-[10px]"
            onClick={() => setPaused(true)}
            title="Pause (Esc)"
          >
            ❚❚
          </NeonButton>
        </div>
      </div>

      {showHud && (
        <>
          {/* Nitro + lives */}
          <div className="hud-panel hud-in absolute bottom-36 left-3 w-40 px-3 py-2 md:bottom-6 md:left-5 md:w-60 md:px-4 md:py-3">
            <div className="flex items-center justify-between">
              <span className="label-caps text-[9px]">Nitro</span>
              <span className={cn('font-ui text-[10px] font-semibold tabular-nums', boosting ? 'text-electric' : 'text-slate-300')}>
                {nitro}%
              </span>
            </div>
            <div
              className={cn(
                'mt-1.5 h-2 overflow-hidden rounded-full bg-white/10 md:h-2.5',
                boosting && 'nitro-active',
              )}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-electric via-indigo-400 to-neon"
                style={{ width: `${nitro}%`, transition: 'width 0.1s linear' }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between">
              <span className="label-caps text-[9px]">
                {mode === 'endless' ? 'Integrity' : mode === 'time' ? 'Target' : 'Cruise'}
              </span>
              {mode === 'endless' ? (
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1.5 w-4 rounded-full transition-colors',
                        i < lives ? 'bg-electric shadow-glow' : 'bg-racing/40',
                      )}
                    />
                  ))}
                </div>
              ) : mode === 'time' ? (
                <span className="text-[9px] text-slate-400">{Math.round(progress * 100)}%</span>
              ) : (
                <span className="text-[9px] text-slate-400">no pressure</span>
              )}
            </div>
          </div>

          {/* Speedometer */}
          <div className="absolute bottom-36 right-1 md:bottom-3 md:right-4">
            <Speedometer speed={speed} gear={gear} rpm={rpm} boosting={boosting} />
          </div>
        </>
      )}

      <div className="absolute bottom-2 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-slate-500 md:flex">
        <span>Shift · Nitro</span>
        <span className="text-white/20">/</span>
        <span>Space · Drift</span>
        <span className="text-white/20">/</span>
        <span>C · Camera</span>
        <span className="text-white/20">/</span>
        <span>Esc · Pause</span>
      </div>
    </div>
  );
}
