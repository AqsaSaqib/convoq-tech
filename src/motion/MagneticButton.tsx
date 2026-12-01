import { useRef, type PointerEvent, type ReactNode } from 'react';
import { m, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '@/lib/cn';
import { useCursorEffects } from './hooks';

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** How strongly the element follows the cursor (0–1). */
  strength?: number;
  /** Max travel in px. */
  radius?: number;
};

/** Gently pulls its child toward the cursor on desktop; springs back on leave. */
export function MagneticButton({ children, className, strength = 0.3, radius = 8 }: MagneticProps) {
  const enabled = useCursorEffects();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 260, damping: 18, mass: 0.4 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const clamp = (v: number) => Math.max(-radius, Math.min(radius, v));
    x.set(clamp((e.clientX - (r.left + r.width / 2)) * strength));
    y.set(clamp((e.clientY - (r.top + r.height / 2)) * strength));
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <m.div
      ref={ref}
      className={cn('inline-flex', className)}
      style={enabled ? { x: sx, y: sy } : undefined}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </m.div>
  );
}
