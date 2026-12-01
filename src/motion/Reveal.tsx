import type { ReactNode } from 'react';
import { m } from 'framer-motion';
import { usePrefersReducedMotion } from './hooks';
import { duration, ease, revealAmount, revealDistance } from './tokens';

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Distance in px the element rises from. */
  y?: number;
  as?: 'div' | 'p' | 'span' | 'li';
};

/** Fade + rise into view, once, at ~20% visibility. */
export function Reveal({ children, className, delay = 0, y = revealDistance, as = 'div' }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const Tag = m[as];
  return (
    <Tag
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: revealAmount }}
      transition={reduced ? { duration: duration.fast } : { duration: duration.base, ease, delay }}
    >
      {children}
    </Tag>
  );
}
