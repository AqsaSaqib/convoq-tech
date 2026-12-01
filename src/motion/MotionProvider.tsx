import type { ReactNode } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { baseTransition } from './tokens';

/**
 * LazyMotion + domAnimation keeps the bundle small (use `m.*`, never `motion.*`).
 * reducedMotion="user" makes Framer drop transform animations for users who opt out.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={baseTransition}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
