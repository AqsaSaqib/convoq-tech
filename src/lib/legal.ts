import { useSyncExternalStore } from 'react';

export type LegalDoc = 'privacy' | 'terms';

/** Which legal document dialog is open (shared by footer, form notice, etc.). */
let current: LegalDoc | null = null;
const listeners = new Set<() => void>();

export function openLegal(doc: LegalDoc | null) {
  current = doc;
  listeners.forEach((l) => l());
}

export function useLegalDoc() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
}
