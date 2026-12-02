import { createContext, useContext, useEffect } from 'react';
import { m } from 'framer-motion';
import { LogoMark } from '@/components/ui/Logo';
import { site } from '@/config/site';
import { ease, useScrollLock } from '@/motion';

const SESSION_KEY = 'intro-seen';
/** Overlay starts leaving at this point (ms); exit takes ~0.42s → ≤1.2s total. */
const REVEAL_AT = 760;

/** True once the hero may start its entrance (immediately when there is no preloader). */
export const IntroContext = createContext(true);
export const useIntroReady = () => useContext(IntroContext);

/** Read-only check; the "seen" flag is written by markIntroSeen() in an effect. */
export function shouldShowIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(SESSION_KEY) === null;
  } catch {
    return false; // Storage blocked: don't risk replaying the intro on every visit.
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    /* storage unavailable — nothing to persist */
  }
}

/** Short branded intro: wordmark masks in, a thin line fills, the overlay slides up. */
export function Preloader({ onReveal }: { onReveal: () => void }) {
  useScrollLock(true);

  useEffect(() => {
    const t = window.setTimeout(onReveal, REVEAL_AT);
    return () => window.clearTimeout(t);
  }, [onReveal]);

  return (
    <m.div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-dark"
      initial={{ y: 0 }}
      exit={{ y: '-100%', transition: { duration: 0.42, ease: [0.76, 0, 0.24, 1] } }}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="overflow-hidden pb-1">
          <m.div
            className="flex items-center gap-3"
            initial={{ y: '110%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.55, ease }}
          >
            <LogoMark className="size-9" />
            <span className="text-xl font-bold tracking-tight text-white">{site.name}</span>
          </m.div>
        </div>
        <div className="h-px w-40 overflow-hidden bg-white/15">
          <m.div
            className="h-full w-full origin-left bg-primary-400"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.65, 0, 0.35, 1] }}
          />
        </div>
      </div>
    </m.div>
  );
}
