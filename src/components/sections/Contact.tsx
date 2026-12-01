import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Clock, ShieldCheck, ThumbsUp, type LucideIcon } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { copy } from '@/features/lead/config';
import { Reveal } from '@/motion';

/** The booking form (phone metadata, schema, calendar) is its own chunk, preloaded when idle. */
const loadForm = () => import('@/features/lead/ui/LeadForm');
const LeadForm = lazy(loadForm);

const trustIcons: LucideIcon[] = [ShieldCheck, ThumbsUp, Clock];

export function Contact({ className = 'bg-soft py-24 sm:py-28' }: { className?: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [mountForm, setMountForm] = useState(false);

  // Mount when the section approaches; preload the code when the browser is idle.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setMountForm(true), { rootMargin: '1200px 0px' });
    io.observe(el);
    const idle = window.requestIdleCallback?.(() => loadForm()) ?? window.setTimeout(() => loadForm(), 2500);
    if (location.hash.startsWith('#contact') || new URLSearchParams(location.search).has('service')) setMountForm(true);
    return () => {
      io.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number);
      else window.clearTimeout(idle as number);
    };
  }, []);

  return (
    <section ref={sectionRef} id="contact" aria-labelledby="contact-title" className={className}>
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <SectionHeading id="contact-title" eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />

        <Reveal delay={0.1} className="mt-10">
          <div className="rounded-[28px] border border-border bg-surface p-5 shadow-lift sm:p-9">
            {mountForm ? (
              <Suspense fallback={<FormSkeleton />}>
                <LeadForm />
              </Suspense>
            ) : (
              <FormSkeleton />
            )}
          </div>
        </Reveal>

        <ul className="mt-6 flex flex-col items-center justify-center gap-3 text-sm text-body sm:flex-row sm:gap-7">
          {copy.trust.map((t, i) => {
            const Icon = trustIcons[i];
            return (
              <li key={t} className="inline-flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4 text-primary" />
                {t}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function FormSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-3 w-full rounded-full bg-soft" />
      <div className="mt-8 h-6 w-2/3 rounded-lg bg-soft" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-soft" />
        ))}
      </div>
      <div className="mt-6 h-[52px] rounded-xl bg-soft" />
      <div className="ml-auto mt-8 h-[52px] w-36 rounded-full bg-soft" />
    </div>
  );
}
