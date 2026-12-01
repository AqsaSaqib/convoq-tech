import { useEffect, useState } from 'react';

/**
 * Returns the id of the section crossing a thin band ~40% down the viewport.
 * Falls back to the last id when the page is scrolled to the bottom.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const visible = new Map<string, boolean>();
    const pick = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) return setActive(ids[ids.length - 1]);
      const current = ids.find((id) => visible.get(id));
      if (current) setActive(current);
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        pick();
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    window.addEventListener('scroll', pick, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', pick);
    };
  }, [ids]);

  return active;
}
