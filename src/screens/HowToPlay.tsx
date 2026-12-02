import { useGameStore } from '../store/useGameStore';
import { NeonButton } from '../ui/Button';
import { TopBar } from '../ui/TopBar';

const CONTROLS: Array<[string, string[]]> = [
  ['Accelerate', ['W', '↑']],
  ['Brake / Reverse', ['S', '↓']],
  ['Steer left', ['A', '←']],
  ['Steer right', ['D', '→']],
  ['Nitro boost', ['Shift']],
  ['Handbrake / drift', ['Space']],
  ['Change camera', ['C']],
  ['Pause / resume', ['Esc', 'P']],
  ['Restart race', ['R']],
  ['Horn', ['H']],
];

function Key({ children }: { children: string }) {
  return (
    <kbd className="inline-flex min-w-[34px] items-center justify-center rounded-md border border-white/15 bg-white/[0.06] px-2 py-1 font-display text-[10px] text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      {children}
    </kbd>
  );
}

export function HowToPlay() {
  const go = useGameStore((s) => s.go);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <TopBar subtitle="Driver briefing" title="How to Play" onBack={() => go('menu')} />

      <div className="flex flex-1 items-start justify-center overflow-y-auto px-4 py-4 thin-scroll md:items-center">
        <div className="pointer-events-auto mb-4 w-full max-w-3xl rounded-2xl glass p-4 md:p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <div className="label-caps mb-3 text-electric/80">Keyboard</div>
              <div className="space-y-1.5">
                {CONTROLS.map(([label, keys]) => (
                  <div key={label} className="flex items-center justify-between rounded-lg bg-white/[0.02] px-3 py-1.5">
                    <span className="text-[11px] text-slate-300">{label}</span>
                    <span className="flex gap-1.5">
                      {keys.map((k) => (
                        <Key key={k}>{k}</Key>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[10px] leading-relaxed text-slate-500">
                Touch devices get on-screen steering, throttle, brake, nitro and pause buttons. Landscape is
                recommended.
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="label-caps mb-2 text-electric/80">Nitro</div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Hold <Key>Shift</Key> to dump the nitro tank. The meter drains while boosting and recharges as
                  you drive. Near misses top it up even faster — thread the traffic to keep the tank full.
                </p>
              </div>
              <div>
                <div className="label-caps mb-2 text-electric/80">Staying alive</div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Endless Highway gives you three crashes. Time Trial needs 3 km before the clock hits zero —
                  every checkpoint adds time. Free Drive has no fail state, so explore the scenery at your own
                  pace.
                </p>
              </div>
              <div>
                <div className="label-caps mb-2 text-electric/80">Pro tips</div>
                <ul className="space-y-1 text-[11px] leading-relaxed text-slate-400">
                  <li>· Tap the handbrake through tight traffic for a sharper drift.</li>
                  <li>· Lift off the throttle before a collision — impact scales with speed.</li>
                  <li>· Near misses are worth more than raw distance. Ride the edge.</li>
                  <li>· Use the close camera for traffic weaving, chase for scenery.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <NeonButton variant="primary" onClick={() => go('tracks')}>
              Let&apos;s Race
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
}
