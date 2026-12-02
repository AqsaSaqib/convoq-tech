import { useState } from 'react';
import { AnimatePresence, m, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { duration, ease, useSmoothScroll } from '@/motion';

/** Appears after ~1 viewport of scrolling; smooth-scrolls to the top (Lenis) and moves focus there. */
export function BackToTop() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  const { scrollTo } = useSmoothScroll();

  useMotionValueEvent(scrollY, 'change', (y) => setVisible(y > window.innerHeight * 1.2));

  const toTop = () => {
    scrollTo(0);
    // Keep keyboard users oriented: focus lands at the start of the content.
    const target = document.getElementById('main');
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <m.button
          type="button"
          onClick={toTop}
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-40 flex size-12 items-center justify-center rounded-full border border-border bg-surface/90 text-primary shadow-lift backdrop-blur transition-colors hover:bg-primary hover:text-white sm:bottom-8 sm:right-8"
          initial={{ opacity: 0, scale: 0.8, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 8 }}
          transition={{ duration: duration.fast + 0.05, ease }}
        >
          <ArrowUp aria-hidden="true" className="size-5" />
        </m.button>
      )}
    </AnimatePresence>
  );
}
