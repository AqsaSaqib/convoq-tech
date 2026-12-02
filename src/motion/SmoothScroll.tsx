import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import Lenis from 'lenis';
import { cancelFrame, frame } from 'framer-motion';
import { usePrefersReducedMotion } from './hooks';

type ScrollTarget = string | HTMLElement | number;

type SmoothScrollApi = {
  scrollTo: (target: ScrollTarget, opts?: { immediate?: boolean }) => void;
  /** Scroll to an in-page hash, update the URL and move focus to the target. */
  navigateTo: (hash: string) => void;
  /** Ref-counted scroll lock (preloader, mobile menu…). Returns an unlock function. */
  lock: () => () => void;
};

const SmoothScrollContext = createContext<SmoothScrollApi | null>(null);

function headerOffset() {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
  return parseFloat(v) || 72;
}

function resolve(target: ScrollTarget): HTMLElement | number | null {
  if (typeof target === 'number') return target;
  if (typeof target !== 'string') return target;
  if (target === '#' || target === '#home' || target === '#top') return 0;
  // Tolerate '#contact?service=slug' style hashes: the id is everything before '?'.
  return document.getElementById(decodeURIComponent(target.replace(/^#/, '').split('?')[0]));
}

/**
 * Initialises Lenis once and drives it from Framer Motion's frame loop, so
 * `useScroll`/`useTransform` read the same scroll position Lenis renders.
 * With reduced motion Lenis is never created and native scrolling is used.
 * Also intercepts every in-page anchor link and applies the sticky header offset.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const locks = useRef(0);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    if (locks.current > 0) lenis.stop();
    const update = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp);
    frame.update(update, true);
    return () => {
      cancelFrame(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const scrollTo = useCallback<SmoothScrollApi['scrollTo']>((target, opts) => {
    const el = resolve(target);
    if (el === null) return;
    const offset = -headerOffset();
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(el, { offset: typeof el === 'number' ? 0 : offset, immediate: opts?.immediate, force: true });
      return;
    }
    const top = typeof el === 'number' ? el : el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: 'auto' });
  }, []);

  const lock = useCallback(() => {
    locks.current += 1;
    lenisRef.current?.stop();
    document.documentElement.style.overflow = 'hidden';
    let released = false;
    return () => {
      if (released) return;
      released = true;
      locks.current = Math.max(0, locks.current - 1);
      if (locks.current === 0) {
        lenisRef.current?.start();
        document.documentElement.style.overflow = '';
      }
    };
  }, []);

  const navigateTo = useCallback<SmoothScrollApi['navigateTo']>(
    (hash) => {
      const el = resolve(hash);
      if (el === null) return;
      scrollTo(hash);
      history.replaceState(null, '', hash === '#' ? location.pathname + location.search : hash);
      // Move focus for keyboard and screen-reader users without a second jump.
      if (el instanceof HTMLElement) {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    },
    [scrollTo],
  );

  // Route every same-page anchor through navigateTo.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute('href') ?? '#';
      if (resolve(hash) === null) return;
      e.preventDefault();
      navigateTo(hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigateTo]);

  // Honour a hash in the URL on first load.
  useEffect(() => {
    if (location.hash) requestAnimationFrame(() => scrollTo(location.hash, { immediate: true }));
  }, [scrollTo]);

  const api = useMemo(() => ({ scrollTo, navigateTo, lock }), [scrollTo, navigateTo, lock]);
  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error('useSmoothScroll must be used inside <SmoothScrollProvider>');
  return ctx;
}

/** Locks page scroll while `active` is true. */
export function useScrollLock(active: boolean) {
  const { lock } = useSmoothScroll();
  useEffect(() => (active ? lock() : undefined), [active, lock]);
}
