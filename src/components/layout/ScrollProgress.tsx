import { m, useScroll, useSpring } from 'framer-motion';
import { usePrefersReducedMotion } from '@/motion';

/** Thin bar at the very top that fills as the page scrolls. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
  const reduced = usePrefersReducedMotion();
  return (
    <m.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-primary"
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
    />
  );
}
