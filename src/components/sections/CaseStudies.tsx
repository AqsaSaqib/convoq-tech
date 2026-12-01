import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, LazyMotion, m, useIsPresent } from 'framer-motion';
import { ArrowRight, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { bookPath } from '@/config/site';
import { caseStudies, type CaseOutcome, type CaseStudy } from '@/data/caseStudies';
import { cn } from '@/lib/cn';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { Stagger, StaggerItem, duration, ease, useScrollLock } from '@/motion';

/** Shared-layout features are only needed here, so they load as a separate chunk. */
const loadLayoutFeatures = () => import('@/motion/layoutFeatures').then((mod) => mod.default);

export function CaseStudies() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = caseStudies.find((c) => c.id === openId) ?? null;
  useScrollLock(openId !== null);

  const close = useCallback(() => setOpenId(null), []);

  return (
    <LazyMotion features={loadLayoutFeatures}>
      <section id="results" aria-labelledby="results-title" className="bg-soft py-24 sm:py-28">
        <Container>
          <SectionHeading
            id="results-title"
            eyebrow="Case studies"
            title="Focused on Outcomes That Matter."
            subtitle="Example engagements that show how we approach different growth problems. Verified results will be published as clients approve them."
          />

          <Stagger as="ul" className="mt-14 grid gap-5 md:grid-cols-2 lg:mt-16 lg:grid-cols-3" stagger={0.1}>
            {caseStudies.map((cs) => (
              <StaggerItem key={cs.id} as="li" className="h-full">
                <CaseCard cs={cs} onOpen={setOpenId} />
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      <AnimatePresence>
        {open && <CaseModal key={open.id} cs={open} onClose={close} />}
      </AnimatePresence>
    </LazyMotion>
  );
}

function CaseVisual({ cs, className }: { cs: CaseStudy; className?: string }) {
  return (
    <div className={cn('relative overflow-hidden bg-dark', className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-br from-primary via-primary-700 to-dark transition-transform duration-700 ease-signature group-hover:scale-[1.06]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1px)] bg-size-[18px_18px]" />
        <div className="absolute -right-10 -top-10 size-48 rounded-full border border-white/15" />
        <div className="absolute -right-2 -top-2 size-32 rounded-full border border-white/10" />
        <div className="absolute bottom-0 left-0 h-24 w-2/3 bg-linear-to-tr from-accent/25 to-transparent blur-2xl" />
      </div>
      <span className="absolute left-4 top-4 rounded-full bg-surface/95 px-2.5 py-1 text-[0.6875rem] font-semibold text-dark">
        Illustrative Project
      </span>
      <span
        aria-hidden="true"
        className="absolute bottom-5 left-5 flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur"
      >
        <cs.icon className="size-7" />
      </span>
    </div>
  );
}

function OutcomeRow({ outcome }: { outcome: CaseOutcome }) {
  const verified = outcome.verified && outcome.value;
  return (
    <li className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="text-body">{outcome.label}</span>
      {verified ? (
        <span className="font-semibold text-dark">{outcome.value}</span>
      ) : (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-primary-200 px-2 py-0.5 text-[0.6875rem] font-medium text-muted">
          <Clock aria-hidden="true" className="size-3" />
          Verified metric coming soon
        </span>
      )}
    </li>
  );
}

function CaseCard({ cs, onOpen }: { cs: CaseStudy; onOpen: (id: string) => void }) {
  return (
    <m.article
      layoutId={`case-${cs.id}`}
      onClick={() => onOpen(cs.id)}
      className="group flex h-full cursor-pointer flex-col overflow-hidden border border-border bg-surface shadow-card transition-shadow duration-300 hover:shadow-lift"
      style={{ borderRadius: 14 }}
    >
      <CaseVisual cs={cs} className="h-44" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{cs.category}</p>
        <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight text-dark">{cs.title}</h3>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="font-semibold text-dark">Challenge</dt>
            <dd className="mt-0.5 line-clamp-2 text-body">{cs.challenge}</dd>
          </div>
          <div>
            <dt className="font-semibold text-dark">Strategy</dt>
            <dd className="mt-0.5 line-clamp-2 text-body">{cs.strategy}</dd>
          </div>
        </dl>
        <div className="mt-4 rounded-xl bg-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Outcomes</p>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {cs.outcomes.map((o) => (
              <li key={o.label} className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-dark">
                {o.label}
                {o.verified && o.value && <span className="font-semibold">: {o.value}</span>}
              </li>
            ))}
          </ul>
          {cs.outcomes.some((o) => !(o.verified && o.value)) && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <Clock aria-hidden="true" className="size-3.5" />
              Verified metric coming soon
            </p>
          )}
        </div>
        <div className="mt-auto pt-5">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(cs.id);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm font-semibold text-primary"
          >
            View Case Study<span className="sr-only">: {cs.title}</span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 -translate-x-1 opacity-0 transition-[translate,opacity] duration-300 ease-signature group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-within:translate-x-0.5 group-focus-within:opacity-100"
            />
          </button>
        </div>
      </div>
    </m.article>
  );
}

function CaseModal({
  cs,
  onClose,
}: {
  cs: CaseStudy;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Trap only while present, so focus is released as soon as the exit starts.
  const isPresent = useIsPresent();
  useFocusTrap(ref, isPresent, onClose);
  const titleId = `case-modal-${cs.id}`;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6">
      <m.div
        aria-hidden="true"
        className="absolute inset-0 bg-dark/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: duration.fast + 0.1 }}
        onClick={onClose}
      />
      <m.div
        ref={ref}
        layoutId={`case-${cs.id}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto overscroll-contain bg-surface shadow-lift sm:max-h-[calc(100dvh-3rem)]"
        style={{ borderRadius: 20 }}
        transition={{ duration: 0.5, ease }}
      >
        <CaseVisual cs={cs} className="h-48 sm:h-56" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close case study"
          className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-surface/95 text-dark shadow-card transition-colors hover:bg-surface"
        >
          <X aria-hidden="true" className="size-5" />
        </button>

        <m.div
          className="p-6 sm:p-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.35 } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{cs.category}</p>
          <h3 id={titleId} className="mt-2 text-2xl font-bold leading-tight tracking-tight text-dark">
            {cs.title}
          </h3>
          <p className="mt-3 rounded-lg bg-primary-50 px-3 py-2 text-xs text-primary">
            This is an illustrative project showing our approach. It is not a real client result.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <h4 className="text-sm font-semibold text-dark">Challenge</h4>
              <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-body">{cs.challenge}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-dark">Strategy</h4>
              <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-body">{cs.strategy}</p>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-sm font-semibold text-dark">Services involved</h4>
            <ul className="mt-2 flex flex-wrap gap-2">
              {cs.services.map((s) => (
                <li key={s} className="rounded-full bg-soft px-3 py-1 text-xs font-medium text-dark">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 rounded-xl border border-border px-4 py-2">
            <h4 className="pt-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Outcomes</h4>
            <ul className="divide-y divide-border">
              {cs.outcomes.map((o) => (
                <OutcomeRow key={o.label} outcome={o} />
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href={bookPath} icon={<ArrowRight className="size-4" />}>
              Discuss a Similar Project
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </m.div>
      </m.div>
    </div>
  );
}
