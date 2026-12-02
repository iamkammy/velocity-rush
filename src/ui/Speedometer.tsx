import { cn } from '../utils/cn';

export function Speedometer({
  speed,
  gear,
  rpm,
  boosting,
}: {
  speed: number;
  gear: number;
  rpm: number;
  boosting: boolean;
}) {
  const ratio = Math.min(1, Math.max(0, speed / 360));
  const R = 55;
  const C = 2 * Math.PI * R;
  const SWEEP = 258;
  const arc = C * (SWEEP / 360);
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const angle = 141 + (SWEEP / 10) * i;
    const rad = (angle * Math.PI) / 180;
    const inner = 44;
    const outer = 49;
    return {
      x1: 70 + Math.cos(rad) * inner,
      y1: 70 + Math.sin(rad) * inner,
      x2: 70 + Math.cos(rad) * outer,
      y2: 70 + Math.sin(rad) * outer,
      hot: i / 10 <= ratio,
    };
  });

  return (
    <div className="relative h-32 w-32 md:h-52 md:w-52">
      <svg viewBox="0 0 140 140" className="h-full w-full rotate-[141deg]">
        <defs>
          <linearGradient id="spdGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#e879f9" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${arc} ${C}`}
        />
        <circle
          cx="70"
          cy="70"
          r={R}
          fill="none"
          stroke="url(#spdGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${arc * ratio} ${C}`}
          style={{
            filter: 'drop-shadow(0 0 7px rgba(56,189,248,0.7))',
            transition: 'stroke-dasharray 0.08s linear',
          }}
        />
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.hot ? '#a5f3fc' : 'rgba(255,255,255,0.22)'}
            strokeWidth={t.hot ? 1.7 : 1.2}
            strokeLinecap="round"
          />
        ))}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div
          className={cn(
            'font-ui text-4xl font-bold leading-none tabular-nums text-white md:text-5xl',
            boosting && 'text-electric',
          )}
          style={{ textShadow: '0 0 24px rgba(56,189,248,0.45)' }}
        >
          {speed}
        </div>
        <div className="mt-1 text-[8px] font-semibold tracking-[0.34em] text-slate-400 md:text-[9px]">KM/H</div>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-ui text-[10px] font-semibold tabular-nums text-white">
            {gear}
          </span>
          <span className="text-[8px] uppercase tracking-[0.2em] text-slate-500">gear</span>
        </div>
      </div>

      <div className="absolute inset-x-10 bottom-3 h-1 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-electric to-neon"
          style={{ width: `${Math.min(100, Math.max(0, rpm))}%`, transition: 'width 0.08s linear' }}
        />
      </div>
    </div>
  );
}
