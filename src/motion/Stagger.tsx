import type { ReactNode } from 'react';
import { m } from 'framer-motion';
import { usePrefersReducedMotion } from './hooks';
import { fadeOnly, fadeUp, revealAmount, stagger as staggerToken } from './tokens';

type Tag = 'div' | 'ul' | 'ol' | 'li' | 'span';

type StaggerProps = {
  children: ReactNode;
  className?: string;
  as?: Tag;
  delay?: number;
  stagger?: number;
  /** Controlled mode: play when true. Omit to trigger on scroll into view. */
  play?: boolean;
};

/** Parent that reveals its <StaggerItem> children one after another. */
export function Stagger({ children, className, as = 'div', delay = 0, stagger = staggerToken, play }: StaggerProps) {
  const reduced = usePrefersReducedMotion();
  const Comp = m[as];
  const variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduced ? 0 : stagger, delayChildren: reduced ? 0 : delay } },
  };
  const trigger =
    play === undefined
      ? { whileInView: 'show', viewport: { once: true, amount: revealAmount } }
      : { animate: play ? 'show' : 'hidden' };
  return (
    <Comp className={className} variants={variants} initial="hidden" {...trigger}>
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: Tag }) {
  const reduced = usePrefersReducedMotion();
  const Comp = m[as];
  return (
    <Comp className={className} variants={reduced ? fadeOnly : fadeUp}>
      {children}
    </Comp>
  );
}
