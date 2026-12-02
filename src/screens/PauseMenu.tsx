import { useGameStore } from '../store/useGameStore';
import { NeonButton } from '../ui/Button';

export function PauseMenu() {
  const paused = useGameStore((s) => s.paused);
  const setPaused = useGameStore((s) => s.setPaused);
  const restartRace = useGameStore((s) => s.restartRace);
  const go = useGameStore((s) => s.go);
  const camera = useGameStore((s) => s.settings.camera);
  const cycleCamera = useGameStore((s) => s.cycleCamera);
  const muted = useGameStore((s) => s.settings.muted);
  const update = useGameStore((s) => s.updateSettings);

  if (!paused) return null;

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md">
      <div className="glass w-full max-w-md rounded-3xl p-6 animate-slideUp">
        <div className="label-caps text-electric/80">Race paused</div>
        <h2 className="mt-1 font-display text-3xl font-black tracking-[0.14em] text-white">PAUSED</h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Catch your breath. The road will wait.
        </p>

        <div className="mt-5 space-y-2">
          <NeonButton variant="primary" className="w-full !py-3" onClick={() => setPaused(false)}>
            Resume Race
          </NeonButton>
          <NeonButton className="w-full" onClick={restartRace}>
            Restart Race
          </NeonButton>
          <div className="grid grid-cols-2 gap-2">
            <NeonButton onClick={cycleCamera}>
              Camera · {camera === 'close' ? 'Close' : camera === 'cockpit' ? 'Hood' : camera === 'cinematic' ? 'Cine' : 'Chase'}
            </NeonButton>
            <NeonButton onClick={() => update({ muted: !muted })}>{muted ? 'Unmute' : 'Mute'}</NeonButton>
          </div>
          <NeonButton variant="danger" className="w-full" onClick={() => go('menu')}>
            Quit to Menu
          </NeonButton>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-slate-500">
          <span>Esc / P — resume</span>
          <span>C — camera</span>
          <span>R — restart</span>
          <span>Shift — nitro</span>
          <span>Space — handbrake</span>
          <span>H — horn</span>
        </div>
      </div>
    </div>
  );
}
