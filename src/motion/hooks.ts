import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/** True when the user asked the OS for reduced motion. */
export function usePrefersReducedMotion() {
  return useReducedMotion() ?? false;
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Desktop mouse/trackpad. False on touch devices. */
export function useFinePointer() {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}

/** Cursor-driven effects run only on fine pointers without reduced motion. */
export function useCursorEffects() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  return fine && !reduced;
}
