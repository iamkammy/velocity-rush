import { useEffect, useState, type ReactNode } from 'react';
import { useGameStore } from '../store/useGameStore';
import { NeonButton } from '../ui/Button';
import { TopBar } from '../ui/TopBar';
import { cn } from '../utils/cn';
import type { CameraMode, Difficulty, Quality } from '../types';

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200">{label}</div>
          {hint && <div className="mt-0.5 text-[10px] leading-snug text-slate-500">{hint}</div>}
        </div>
        {children}
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {options.map((o) => (
        <NeonButton
          key={o.value}
          variant="chip"
          active={value === o.value}
          className="!px-2.5 !py-1.5 !text-[9px]"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </NeonButton>
      ))}
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'pointer-events-auto relative h-6 w-11 shrink-0 rounded-full border transition-colors',
        checked ? 'border-electric/70 bg-electric/30' : 'border-white/20 bg-white/10',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-all',
          checked ? 'left-[22px]' : 'left-0.5',
        )}
        style={{ height: 18, width: 18 }}
      />
    </button>
  );
}

export function SettingsScreen() {
  const settings = useGameStore((s) => s.settings);
  const update = useGameStore((s) => s.updateSettings);
  const go = useGameStore((s) => s.go);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement);
    handler();
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      /* fullscreen may be blocked by the browser */
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <TopBar subtitle="Preferences" title="Settings" onBack={() => go('menu')} />

      <div className="flex flex-1 items-start justify-center overflow-y-auto px-4 py-4 thin-scroll md:items-center">
        <div className="pointer-events-auto mb-4 w-full max-w-2xl rounded-2xl glass p-4 md:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <div className="label-caps text-electric/80">Graphics</div>
              <Row label="Quality" hint="Shadows, resolution and effects">
                <Segmented<Quality>
                  value={settings.quality}
                  options={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                  ]}
                  onChange={(quality) => update({ quality })}
                />
              </Row>
              <Row label="Show HUD" hint="Speedometer and telemetry during a race">
                <Toggle checked={settings.showHud} onChange={(showHud) => update({ showHud })} label="Show HUD" />
              </Row>
              <Row label="Fullscreen" hint="Immersive edge-to-edge racing">
                <NeonButton variant="chip" onClick={toggleFullscreen}>
                  {fullscreen ? 'Exit' : 'Enter'}
                </NeonButton>
              </Row>
            </div>

            <div className="space-y-2.5">
              <div className="label-caps text-electric/80">Audio</div>
              <Row label="Sound effects" hint={`${Math.round(settings.sfx * 100)}%`}>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.sfx}
                  onChange={(e) => update({ sfx: Number(e.target.value) })}
                  className="pointer-events-auto w-28"
                />
              </Row>
              <Row label="Music" hint={`${Math.round(settings.music * 100)}%`}>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.music}
                  onChange={(e) => update({ music: Number(e.target.value) })}
                  className="pointer-events-auto w-28"
                />
              </Row>
              <Row label="Mute all" hint="Silence music and effects">
                <Toggle checked={settings.muted} onChange={(muted) => update({ muted })} label="Mute all" />
              </Row>
            </div>

            <div className="space-y-2.5">
              <div className="label-caps text-electric/80">Driving</div>
              <Row label="Camera" hint="Default view during races">
                <Segmented<CameraMode>
                  value={settings.camera}
                  options={[
                    { value: 'chase', label: 'Chase' },
                    { value: 'close', label: 'Close' },
                    { value: 'cockpit', label: 'Hood' },
                    { value: 'cinematic', label: 'Cine' },
                  ]}
                  onChange={(camera) => update({ camera })}
                />
              </Row>
              <Row label="Sensitivity" hint={`${settings.sensitivity.toFixed(2)}x steering response`}>
                <input
                  type="range"
                  min={0.6}
                  max={1.4}
                  step={0.05}
                  value={settings.sensitivity}
                  onChange={(e) => update({ sensitivity: Number(e.target.value) })}
                  className="pointer-events-auto w-28"
                />
              </Row>
              <Row label="Traffic" hint="Density and closing speed">
                <Segmented<Difficulty>
                  value={settings.difficulty}
                  options={[
                    { value: 'easy', label: 'Easy' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'hard', label: 'Hard' },
                  ]}
                  onChange={(difficulty) => update({ difficulty })}
                />
              </Row>
            </div>

            <div className="space-y-2.5">
              <div className="label-caps text-electric/80">Session</div>
              <Row label="Controls" hint="Full keyboard and touch guide">
                <NeonButton variant="chip" onClick={() => go('howto')}>
                  View
                </NeonButton>
              </Row>
              <Row label="Car setup" hint="Change car and paint">
                <NeonButton variant="chip" onClick={() => go('garage')}>
                  Garage
                </NeonButton>
              </Row>
              <Row label="Records" hint="Saved locally in this browser">
                <span className="text-[11px] text-slate-400">auto</span>
              </Row>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-2">
            <div className="text-[10px] text-slate-500">Settings are saved automatically.</div>
            <NeonButton variant="primary" onClick={() => go('menu')}>
              Done
            </NeonButton>
          </div>
        </div>
      </div>
    </div>
  );
}
