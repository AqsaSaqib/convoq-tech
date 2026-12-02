import { useRef } from 'react';
import { m, useIsPresent } from 'framer-motion';
import { TriangleAlert, X } from 'lucide-react';
import { openLegal, type LegalDoc } from '@/lib/legal';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { duration, ease, usePrefersReducedMotion, useScrollLock } from '@/motion';
import { legalDocs } from './legalContent';

/** Accessible modal for the template legal docs. Code-split; mounted only when opened. */
export default function LegalDialog({ doc }: { doc: LegalDoc }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const isPresent = useIsPresent();
  const close = () => openLegal(null);
  useFocusTrap(ref, isPresent, close);
  useScrollLock(isPresent);
  const { title, updated, body } = legalDocs[doc];
  const titleId = `legal-${doc}-title`;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6">
      <m.div
        aria-hidden="true"
        className="absolute inset-0 bg-dark/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration.fast }}
        onClick={close}
      />
      <m.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[20px] bg-surface p-6 shadow-lift sm:max-h-[calc(100dvh-3rem)] sm:p-9"
        initial={{ opacity: 0, y: reduced ? 0 : 16, scale: reduced ? 1 : 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reduced ? 0 : 8, transition: { duration: duration.fast } }}
        transition={{ duration: 0.35, ease }}
      >
        <button
          type="button"
          onClick={close}
          aria-label={`Close ${title}`}
          className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full text-dark transition-colors hover:bg-soft"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        <h2 id={titleId} className="pr-12 text-2xl font-bold tracking-tight text-dark">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">Last updated: {updated}</p>
        <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-dark">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-700" />
          <span>
            <strong className="font-semibold">Template — review before launch.</strong> This is placeholder text, not
            legal advice. Have it checked for your jurisdiction and complete the bracketed items.
          </span>
        </p>
        {body}
      </m.div>
    </div>
  );
}
