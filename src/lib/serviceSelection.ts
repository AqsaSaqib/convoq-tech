import { useSyncExternalStore } from 'react';
import { isServiceSlug, type ServiceSlug } from '@/data/services';

/**
 * Tiny shared store for "which service did the visitor ask about".
 * Mirrored in the URL as `?service=slug` (also accepts `#contact?service=slug`
 * on load) so the selection survives reloads and shared links.
 * Read it in the contact form with `useSelectedService()`.
 */
function readFromUrl(): ServiceSlug | null {
  if (typeof window === 'undefined') return null;
  const fromQuery = new URLSearchParams(window.location.search).get('service');
  const hashQuery = window.location.hash.split('?')[1];
  const fromHash = hashQuery ? new URLSearchParams(hashQuery).get('service') : null;
  const value = fromQuery ?? fromHash;
  return isServiceSlug(value) ? value : null;
}

let selected: ServiceSlug | null = readFromUrl();
const listeners = new Set<() => void>();

export function selectService(slug: ServiceSlug | null) {
  selected = slug;
  try {
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set('service', slug);
    else url.searchParams.delete('service');
    window.history.replaceState(null, '', url);
  } catch {
    /* URL APIs unavailable — the in-memory selection still works */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSelectedService() {
  return useSyncExternalStore(
    subscribe,
    () => selected,
    () => null,
  );
}
