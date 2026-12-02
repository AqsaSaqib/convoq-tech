import type { Transition, Variants } from 'framer-motion';

/** Single source of truth for motion. Every animated component reads from here. */
export const duration = { fast: 0.2, base: 0.5, slow: 0.8 } as const;
export const ease = [0.22, 1, 0.36, 1] as const;
export const stagger = 0.08;
export const revealDistance = 24;
/** Fraction of an element that must be visible before it reveals. */
export const revealAmount = 0.2;

export const baseTransition: Transition = { duration: duration.base, ease };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: revealDistance },
  show: { opacity: 1, y: 0, transition: { duration: duration.base, ease } },
};

/** Reduced-motion replacement: a quick fade, no movement. */
export const fadeOnly: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: duration.fast } },
};
