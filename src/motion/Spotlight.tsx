import { useRef, type HTMLAttributes, type PointerEvent } from 'react';
import { cn } from '@/lib/cn';
import { useCursorEffects } from './hooks';

type SpotlightProps = HTMLAttributes<HTMLDivElement> & {
  /** Sets the glow color through the `--spot` CSS variable. */
  glowClassName?: string;
  /** Glow diameter in px. */
  size?: number;
};

/**
 * Cursor-following radial glow over a card. The position goes into CSS vars
 * (no React re-render); only the overlay's opacity transitions. Desktop pointers only.
 */
export function Spotlight({ children, className, glowClassName, size = 320, ...rest }: SpotlightProps) {
  const enabled = useCursorEffects();
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!enabled || !el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
  };

  return (
    <div ref={ref} onPointerMove={onMove} className={cn('group/spot relative', className)} {...rest}>
      {enabled && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100',
            glowClassName ?? '[--spot:rgb(91_123_213/0.14)]',
          )}
          style={{
            background: `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot), transparent 70%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}
