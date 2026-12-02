import type { ReactNode } from 'react';
import { NeonButton } from './Button';

export function TopBar({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <div className="pointer-events-none flex items-start justify-between gap-3 px-4 pt-4 md:px-8 md:pt-6">
      <div className="flex items-start gap-3">
        {onBack && (
          <NeonButton variant="ghost" className="!px-3 !py-2 !text-[11px]" onClick={onBack}>
            ← Back
          </NeonButton>
        )}
        <div>
          {subtitle && <div className="label-caps text-electric/80">{subtitle}</div>}
          <div className="font-display text-base tracking-[0.16em] text-white md:text-xl">{title}</div>
        </div>
      </div>
      <div className="pointer-events-auto flex items-center gap-2">{right}</div>
    </div>
  );
}
