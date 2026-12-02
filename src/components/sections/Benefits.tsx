import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  ArrowRight,
  BellRing,
  Check,
  Contact,
  LayoutTemplate,
  Megaphone,
  MousePointerClick,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { benefits, type BenefitVisual } from '@/data/benefits';
import { cn } from '@/lib/cn';
import { Reveal, ease, usePrefersReducedMotion } from '@/motion';

export function Benefits() {
  const [active, setActive] = useState(0);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  // The item crossing the middle of the viewport becomes active.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="about" aria-labelledby="about-title" className="overflow-x-clip bg-surface py-24 sm:py-28">
      {/* overflow-x: clip (not hidden) so the sticky visual still pins */}
      <Container>
        <SectionHeading
          id="about-title"
          eyebrow="Why work with us"
          title="A Smarter Approach to Marketing."
          subtitle="We treat your budget like our own: every decision is measured, explained and improved."
        />

        <div className="mt-14 lg:mt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <ol className="grid gap-4 sm:grid-cols-2 lg:block lg:py-[16vh]">
            {benefits.map((b, i) => {
              const isActive = i === active;
              return (
                <li
                  key={b.title}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  data-index={i}
                  className="lg:flex lg:min-h-[42vh] lg:items-center"
                >
                  <Reveal className="w-full">
                    <div
                      className={cn(
                        'relative h-full rounded-card border border-border bg-surface p-5 shadow-card',
                        'lg:border-0 lg:bg-transparent lg:py-2 lg:pl-8 lg:pr-0 lg:shadow-none',
                        // Inactive items dim via an AA-safe colour, not opacity (keeps text readable).
                      )}
                    >
                      {/* Active bar (desktop) */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 hidden w-0.5 rounded-full bg-border lg:block"
                      >
                        <span
                          className={cn(
                            'block h-full w-full origin-top rounded-full bg-primary transition-transform duration-500 ease-signature',
                            isActive ? 'scale-y-100' : 'scale-y-0',
                          )}
                        />
                      </span>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary transition-colors duration-500',
                            isActive && 'lg:bg-primary lg:text-white',
                          )}
                        >
                          <b.icon aria-hidden="true" className="size-5" />
                        </span>
                        <span className="text-xs font-semibold tabular-nums tracking-wider text-accent-700">
                          0{i + 1}
                        </span>
                      </div>
                      <h3
                        className={cn(
                          'mt-4 text-lg font-semibold tracking-tight transition-colors duration-500 lg:text-2xl',
                          isActive ? 'text-dark' : 'text-dark lg:text-muted',
                        )}
                      >
                        {b.title}
                      </h3>
                      <p
                        className={cn(
                          'mt-2 leading-relaxed transition-colors duration-500 lg:text-lg',
                          isActive ? 'text-body' : 'text-body lg:text-muted',
                        )}
                      >
                        {b.description}
                      </p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>

          {/* Pinned visual (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-h)+4rem)]">
              <BenefitShowcase active={active} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function BenefitShowcase({ active }: { active: number }) {
  const reduced = usePrefersReducedMotion();
  const current = benefits[active];

  return (
    <div
      role="img"
      aria-label={`Illustration: ${current.title}`}
      className="relative isolate rounded-[24px] border border-border bg-surface p-5 shadow-lift"
    >
      <div aria-hidden="true" className="absolute -inset-10 -z-10 rounded-full bg-primary-100/60 blur-3xl" />
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </span>
          <span className="text-sm font-semibold text-dark">Growth workspace</span>
        </div>
        <span className="text-xs font-medium tabular-nums text-muted">
          0{active + 1} / 0{benefits.length}
        </span>
      </div>

      <div className="relative mt-5 h-[22rem] overflow-hidden rounded-2xl bg-soft">
        <AnimatePresence initial={false}>
          <m.div
            key={current.visual}
            className="absolute inset-0 flex items-center justify-center p-6"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.02, y: -8 }}
            transition={{ duration: reduced ? 0.2 : 0.55, ease }}
          >
            <VisualState kind={current.visual} />
          </m.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-dark">{current.title}</span>
        <span className="flex gap-1.5" aria-hidden="true">
          {benefits.map((b, i) => (
            <span
              key={b.title}
              className={cn(
                'h-1.5 w-6 origin-left rounded-full bg-primary transition-[transform,opacity] duration-500',
                i === active ? 'scale-x-100 opacity-100' : 'scale-x-[0.3] opacity-25',
              )}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Illustration states — original, decorative, no figures.             */
/* ------------------------------------------------------------------ */

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-xl border border-border bg-surface p-4 shadow-card', className)}>{children}</div>;
}

function VisualState({ kind }: { kind: BenefitVisual }) {
  switch (kind) {
    case 'insights': {
      const bars = [0.45, 0.6, 0.38, 0.92, 0.55, 0.7, 0.5];
      return (
        <div className="w-full max-w-sm">
          <Panel>
            <p className="text-xs font-semibold text-dark">Campaign comparison</p>
            <div className="mt-4 flex h-40 items-end gap-2.5">
              {bars.map((h, i) => (
                <div key={i} className="relative flex-1" style={{ height: `${h * 100}%` }}>
                  {i === 3 && (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-dark px-2 py-1 text-[0.625rem] font-semibold text-white">
                      Top performer
                    </span>
                  )}
                  <div className={cn('h-full rounded-md', i === 3 ? 'bg-accent' : 'bg-primary/20')} />
                </div>
              ))}
            </div>
          </Panel>
          <Panel className="mt-3 flex items-center gap-3 py-3">
            <Sparkles aria-hidden="true" className="size-4 text-accent" />
            <span className="text-xs font-medium text-dark">Insight: move budget to the top campaign</span>
          </Panel>
        </div>
      );
    }
    case 'report':
      return (
        <Panel className="w-full max-w-sm p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-dark">Weekly report</p>
            <span className="rounded-full bg-success-50 px-2 py-0.5 text-[0.625rem] font-semibold text-success-700">Sent</span>
          </div>
          {['What happened', 'Why it happened', 'What we changed', 'What’s next'].map((row, i) => (
            <div key={row} className="mt-4 flex items-start gap-3">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                <Check aria-hidden="true" className="size-3" strokeWidth={3} />
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-dark">{row}</p>
                <div className="mt-1.5 h-1.5 rounded-full bg-soft" style={{ width: `${88 - i * 12}%` }} />
              </div>
            </div>
          ))}
        </Panel>
      );
    case 'funnel':
      return (
        <div className="flex w-full max-w-sm flex-col items-center gap-2.5">
          {[
            { label: 'Visit', w: 100, tone: 'bg-primary text-white' },
            { label: 'Lead', w: 78, tone: 'bg-primary/80 text-white' },
            { label: 'Call booked', w: 58, tone: 'bg-primary/70 text-white' }, // 70% keeps white text at 4.5:1
            { label: 'Customer', w: 40, tone: 'bg-accent text-dark' },
          ].map((s) => (
            <div
              key={s.label}
              className={cn('flex h-12 items-center justify-center rounded-xl text-sm font-semibold shadow-card', s.tone)}
              style={{ width: `${s.w}%` }}
            >
              {s.label}
            </div>
          ))}
          <p className="mt-2 text-xs font-medium text-muted">Planned backwards from the customer</p>
        </div>
      );
    case 'testing':
      return (
        <div className="grid w-full max-w-sm grid-cols-2 gap-3">
          {(['A', 'B'] as const).map((v) => (
            <Panel key={v} className={cn('relative', v === 'B' && 'ring-2 ring-accent')}>
              {v === 'B' && (
                <span className="absolute -top-3 right-3 inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[0.625rem] font-semibold text-dark">
                  <Trophy aria-hidden="true" className="size-3" /> Winner
                </span>
              )}
              <p className="text-xs font-semibold text-dark">Variant {v}</p>
              <div className="mt-3 h-16 rounded-lg bg-soft p-2">
                <div className="h-2 w-3/4 rounded-full bg-primary/25" />
                <div className="mt-1.5 h-2 w-1/2 rounded-full bg-primary/15" />
                <div className={cn('mt-3 h-4 w-12 rounded-md', v === 'B' ? 'bg-accent' : 'bg-primary/40')} />
              </div>
              <div className="mt-3 h-2 rounded-full bg-soft">
                <div className={cn('h-full rounded-full', v === 'B' ? 'w-4/5 bg-accent' : 'w-1/2 bg-primary/40')} />
              </div>
            </Panel>
          ))}
          <p className="col-span-2 mt-1 text-center text-xs font-medium text-muted">Test, learn, keep the winner, repeat</p>
        </div>
      );
    case 'chat':
      return (
        <div className="flex w-full max-w-sm flex-col gap-3">
          <Bubble side="left">Quick update: the new landing page is live and tracking correctly.</Bubble>
          <Bubble side="right">Great — what’s next?</Bubble>
          <Bubble side="left">Testing two headlines this week. Full report on Friday.</Bubble>
        </div>
      );
    case 'system':
      return (
        <div className="grid w-full max-w-sm grid-cols-[1fr_auto_1fr] items-center gap-y-6">
          <Node icon={<Megaphone className="size-4" />} label="Ads" />
          <ArrowRight aria-hidden="true" className="mx-2 size-4 text-primary-400" />
          <Node icon={<LayoutTemplate className="size-4" />} label="Landing page" />
          <Node icon={<BellRing className="size-4" />} label="Follow-up" />
          <ArrowRight aria-hidden="true" className="mx-2 size-4 rotate-180 text-primary-400" />
          <Node icon={<Contact className="size-4" />} label="CRM" />
          <div className="col-span-3 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
              <MousePointerClick aria-hidden="true" className="size-3.5" /> Built to scale
            </span>
          </div>
        </div>
      );
  }
}

function Bubble({ children, side }: { children: ReactNode; side: 'left' | 'right' }) {
  return (
    <div
      className={cn(
        'max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-card',
        side === 'left' ? 'self-start rounded-bl-md bg-surface text-dark' : 'self-end rounded-br-md bg-primary text-white',
      )}
    >
      {children}
    </div>
  );
}

function Node({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <Panel className="flex items-center gap-2.5 p-3">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary">{icon}</span>
      <span className="text-xs font-semibold text-dark">{label}</span>
    </Panel>
  );
}
