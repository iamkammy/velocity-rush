import type { ButtonHTMLAttributes } from 'react';
import { audio } from '../audio/AudioManager';
import { cn } from '../utils/cn';

type Variant = 'primary' | 'ghost' | 'danger' | 'chip';

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  active?: boolean;
}

const VARIANT_CLASS: Record<Variant, string> = {
  primary: 'btn-primary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  chip: 'btn-chip',
};

export function NeonButton({
  variant = 'ghost',
  active = false,
  className,
  onClick,
  children,
  ...rest
}: NeonButtonProps) {
  return (
    <button
      {...rest}
      onClick={(e) => {
        audio.playClick();
        onClick?.(e);
      }}
      className={cn(
        'neon-btn',
        VARIANT_CLASS[variant],
        active && variant === 'chip' && 'btn-chip-active',
        className,
      )}
    >
      {children}
    </button>
  );
}
