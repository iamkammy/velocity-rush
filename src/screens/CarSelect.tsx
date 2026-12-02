import { CARS, getCar } from '../data/cars';
import { useGameStore } from '../store/useGameStore';
import { NeonButton } from '../ui/Button';
import { TopBar } from '../ui/TopBar';
import { cn } from '../utils/cn';
import { clamp01 } from '../utils/format';

function Stat({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="uppercase tracking-[0.14em] text-slate-400">{label}</span>
        <span className="font-display text-[11px] text-white">{value}</span>
      </div>
      <div className="stat-track">
        <div className="stat-fill" style={{ width: `${clamp01(pct) * 100}%` }} />
      </div>
    </div>
  );
}

export function CarSelectScreen({ garage = false }: { garage?: boolean }) {
  const carId = useGameStore((s) => s.carId);
  const colorIndex = useGameStore((s) => s.colorIndex);
  const setCar = useGameStore((s) => s.setCar);
  const setColor = useGameStore((s) => s.setColor);
  const go = useGameStore((s) => s.go);
  const car = getCar(carId);

  const speedPct = (car.stats.topSpeed - 275) / 85;
  const accelPct = (car.stats.accel - 11) / 6;
  const handlingPct = (car.stats.handling - 0.85) / 0.36;
  const brakePct = (car.stats.braking - 24) / 12;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <TopBar
        subtitle={garage ? 'Customize your machine' : 'Choose your weapon'}
        title={garage ? 'Garage' : 'Select Car'}
        onBack={() => go('menu')}
        right={<span className="hidden text-xs text-slate-400 sm:block">{CARS.length} machines available</span>}
      />

      <div className="flex flex-1 items-center px-4 md:px-10">
        <div className="pointer-events-auto hidden w-[300px] rounded-2xl glass p-5 sm:block">
          <div className="label-caps text-electric/80">{car.brand}</div>
          <div className="font-display text-2xl font-bold tracking-wide text-white">{car.name}</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">{car.tagline}</p>

          <div className="mt-5 space-y-3">
            <Stat label="Top speed" value={`${car.stats.topSpeed} km/h`} pct={speedPct} />
            <Stat label="Acceleration" value={car.stats.accel.toFixed(1)} pct={accelPct} />
            <Stat label="Handling" value={car.stats.handling.toFixed(2)} pct={handlingPct} />
            <Stat label="Braking" value={car.stats.braking.toFixed(0)} pct={brakePct} />
            <Stat label="Nitro" value={`${Math.round(car.stats.nitro * 100)}%`} pct={(car.stats.nitro - 0.9) / 0.3} />
          </div>

          <div className="mt-5">
            <div className="label-caps mb-2">Paint</div>
            <div className="flex flex-wrap gap-2">
              {car.colors.map((c, i) => (
                <button
                  key={c}
                  aria-label={`Paint ${i + 1}`}
                  onClick={() => setColor(i)}
                  className={cn(
                    'pointer-events-auto h-9 w-9 rounded-full border-2 transition-transform hover:scale-110',
                    colorIndex === i ? 'border-white shadow-glow' : 'border-white/20',
                  )}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <NeonButton variant="primary" className="flex-1 !py-2.5" onClick={() => go('tracks')}>
              Race
            </NeonButton>
            {garage && (
              <NeonButton variant="ghost" className="!py-2.5" onClick={() => go('menu')}>
                Done
              </NeonButton>
            )}
          </div>
        </div>
      </div>

      <div className="pointer-events-auto px-4 pb-3 md:px-10 md:pb-5">
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {CARS.map((c) => {
            const selected = c.id === carId;
            return (
              <button
                key={c.id}
                onClick={() => setCar(c.id)}
                className={cn(
                  'pointer-events-auto group relative min-w-[124px] shrink-0 overflow-hidden rounded-xl border p-2.5 text-left transition-all duration-200',
                  selected
                    ? 'border-electric/70 bg-electric/10 shadow-glow'
                    : 'border-white/10 bg-white/[0.03] hover:-translate-y-0.5 hover:border-white/25',
                )}
              >
                <div
                  className="mb-1.5 h-8 w-full rounded-md"
                  style={{
                    background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[0]}66 55%, ${c.accent}66)`,
                  }}
                />
                <div className="font-display text-[10px] tracking-wider text-white">{c.name}</div>
                <div className="flex items-center justify-between text-[9px] text-slate-400">
                  <span>{c.brand}</span>
                  <span>{c.stats.topSpeed} km/h</span>
                </div>
                {selected && <div className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-electric shadow-glow" />}
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between gap-3 sm:hidden">
          <div className="flex items-center gap-1.5">
            <span className="label-caps mr-1">Paint</span>
            {car.colors.map((c, i) => (
              <button
                key={c}
                aria-label={`Paint ${i + 1}`}
                onClick={() => setColor(i)}
                className={cn(
                  'pointer-events-auto h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
                  colorIndex === i ? 'border-white' : 'border-white/20',
                )}
                style={{ background: c }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <NeonButton variant="primary" className="!py-2 !text-[10px]" onClick={() => go('tracks')}>
              Race
            </NeonButton>
            <NeonButton className="!py-2 !text-[10px]" onClick={() => go('menu')}>
              Back
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
}
