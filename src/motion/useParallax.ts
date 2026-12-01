import { useRef } from 'react';
import { useScroll, useTransform } from 'framer-motion';
import { usePrefersReducedMotion } from './hooks';

/**
 * Small scroll-linked translate for decorative layers.
 * Attach `ref` to the tracked element and use `y` (px) as a style on the layer.
 */
export function useParallax<T extends HTMLElement = HTMLDivElement>(distance = 40) {
  const ref = useRef<T>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-distance, distance]);
  return { ref, y };
}
