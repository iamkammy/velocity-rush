import type { PointerEvent as ReactPointerEvent } from 'react';
import { input } from '../input/InputController';
import { useGameStore } from '../store/useGameStore';

type TouchKey = 'left' | 'right' | 'throttle' | 'brake' | 'nitro' | 'handbrake';

function HoldButton({
  label,
  onHold,
  className,
}: {
  label: string;
  onHold: (value: boolean) => void;
  className?: string;
}) {
  const down = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture may not be supported */
    }
    onHold(true);
  };
  const up = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onHold(false);
  };

  return (
    <button
      type="button"
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      onContextMenu={(e) => e.preventDefault()}
      className={
        'touch-none select-none rounded-full border text-center font-display font-bold uppercase tracking-wider transition-transform active:scale-95 ' +
        (className ?? '')
      }
    >
      {label}
    </button>
  );
}

export function TouchControls() {
  const paused = useGameStore((s) => s.paused);
  if (paused) return null;

  const set = (key: TouchKey) => (value: boolean) => input.setTouch(key, value);

  return (
    <div className="touch-only pointer-events-none absolute inset-x-0 bottom-0 z-30 items-end justify-between px-4 pb-5">
      <div className="pointer-events-auto flex items-center gap-2">
        <HoldButton
          label="◀"
          onHold={set('left')}
          className="h-14 w-14 border-white/20 bg-black/50 text-xl text-white backdrop-blur-md active:bg-electric/30"
        />
        <HoldButton
          label="▶"
          onHold={set('right')}
          className="h-14 w-14 border-white/20 bg-black/50 text-xl text-white backdrop-blur-md active:bg-electric/30"
        />
      </div>

      <div className="pointer-events-auto flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <HoldButton
            label="N₂O"
            onHold={set('nitro')}
            className="h-11 w-11 border-neon/50 bg-neon/20 text-[9px] text-fuchsia-200 backdrop-blur-md active:bg-neon/40"
          />
          <HoldButton
            label="DRIFT"
            onHold={set('handbrake')}
            className="h-11 w-11 border-white/20 bg-black/45 text-[7px] text-slate-300 backdrop-blur-md"
          />
        </div>
        <div className="flex items-end gap-2">
          <HoldButton
            label="BRAKE"
            onHold={set('brake')}
            className="h-14 w-14 border-racing/50 bg-racing/20 text-[9px] text-red-200 backdrop-blur-md active:bg-racing/40"
          />
          <HoldButton
            label="GAS"
            onHold={set('throttle')}
            className="h-16 w-16 border-electric/60 bg-electric/25 text-[10px] text-cyan-100 shadow-glow backdrop-blur-md active:bg-electric/45"
          />
        </div>
      </div>
    </div>
  );
}
