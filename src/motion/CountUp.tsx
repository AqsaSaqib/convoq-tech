import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';
import { usePrefersReducedMotion } from './hooks';
import { ease } from './tokens';

type CountUpProps = {
  to: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Seconds. */
  duration?: number;
  delay?: number;
  /** Controlled mode: start when true. Omit to start when scrolled into view. */
  play?: boolean;
  className?: string;
};

function format(v: number, decimals: number, prefix: string, suffix: string) {
  return (
    prefix +
    v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
    suffix
  );
}

/** Animates a number once. Writes to the DOM directly — no React re-render per frame. */
export function CountUp({
  to,
  from = 0,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1.4,
  delay = 0,
  play,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = usePrefersReducedMotion();
  const shouldPlay = play ?? inView;

  useEffect(() => {
    const el = ref.current;
    if (!el || !shouldPlay) return;
    if (reduced) {
      el.textContent = format(to, decimals, prefix, suffix);
      return;
    }
    const controls = animate(from, to, {
      duration,
      delay,
      ease,
      onUpdate: (v) => {
        el.textContent = format(v, decimals, prefix, suffix);
      },
    });
    return () => controls.stop();
  }, [shouldPlay, reduced, to, from, duration, delay, decimals, prefix, suffix]);

  // Assistive tech reads the final value once; the ticking text is decorative.
  return (
    <span className={className}>
      <span className="sr-only">{format(to, decimals, prefix, suffix)}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {format(reduced ? to : from, decimals, prefix, suffix)}
      </span>
    </span>
  );
}
