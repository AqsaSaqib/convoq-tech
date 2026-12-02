import { Suspense, lazy } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLegalDoc } from '@/lib/legal';

/** Legal dialog code + text load only when a visitor opens one. */
const LegalDialog = lazy(() => import('@/components/legal/LegalDialog'));

export function LegalHost() {
  const doc = useLegalDoc();
  return (
    <Suspense fallback={null}>
      <AnimatePresence>{doc && <LegalDialog key={doc} doc={doc} />}</AnimatePresence>
    </Suspense>
  );
}
