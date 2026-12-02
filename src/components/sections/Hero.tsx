import { m, useInView, type Transition } from 'framer-motion';
import { ArrowRight, Compass, Rocket, ScanSearch, TrendingUp, type LucideIcon } from 'lucide-react';
import { useIntroReady } from '@/components/layout/Intro';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { site, bookPath } from '@/config/site';
import { MagneticButton, TextReveal, duration, ease, useParallax, usePrefersReducedMotion } from '@/motion';
import { HeroVisual } from './HeroVisual';

const HEADLINE = 'Turn More Clicks Into Customers.';
const HIGHLIGHT = 'Customers.';
/** How we work, in four steps. */
const steps: { title: string; detail: string; icon: LucideIcon }[] = [
  { title: 'Audit', detail: 'Find what’s holding growth back', icon: ScanSearch },
  { title: 'Strategy', detail: 'A clear plan around one goal', icon: Compass },
  { title: 'Launch', detail: 'Campaigns live and fully tracked', icon: Rocket },
  { title: 'Scale', detail: 'Double down on what works', icon: TrendingUp },
];

export function Hero() {
  const ready = useIntroReady();
  const reduced = usePrefersReducedMotion();

  /** Entrance props: fade + rise, started once the intro allows it. */
  const enter = (delay: number, y = 18) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: (reduced ? { duration: duration.fast } : { duration: 0.6, ease, delay }) as Transition,
  });

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pb-24 pt-[calc(var(--header-h)+2.5rem)] sm:pt-[calc(var(--header-h)+3.5rem)] lg:flex lg:min-h-[min(100svh,58rem)] lg:items-center lg:pb-28 lg:pt-[calc(var(--header-h)+2rem)]"
    >
      <HeroBackground />

      <Container className="grid items-center gap-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 xl:gap-16">
        <div className="max-w-xl lg:max-w-none">
          <m.p
            {...enter(0)}
            className="inline-flex items-center gap-2 rounded-full bg-primary py-1.5 pl-3 pr-3.5 text-xs font-semibold text-white shadow-cta"
          >
            <span className="relative flex size-1.5" aria-hidden="true">
              {!reduced && <span className="absolute inset-0 animate-ping rounded-full bg-white opacity-70" />}
              <span className="relative size-1.5 rounded-full bg-white" />
            </span>
            Growth partner
          </m.p>

          <span id="hero-title" className="block">
            <TextReveal
              as="h1"
              text={HEADLINE}
              play={ready}
              delay={0.12}
              className="mt-6 text-[2.55rem] font-bold leading-[1.05] tracking-[-0.035em] text-balance sm:text-6xl lg:text-[3.35rem] xl:text-[4.25rem]"
              renderWord={(word) =>
                word === HIGHLIGHT ? <Highlight word={word} play={ready} reduced={reduced} /> : word
              }
            />
          </span>

          <m.p {...enter(0.5)} className="mt-6 max-w-lg text-lg leading-relaxed text-body sm:text-xl sm:leading-relaxed">
            {site.description}
          </m.p>

          <m.div {...enter(0.62)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <MagneticButton>
              <Button href={bookPath} size="lg" sheen icon={<ArrowRight className="size-[1.1rem]" />} className="w-full sm:w-auto">
                Get a Free Strategy Call
              </Button>
            </MagneticButton>
            <Button href="#about" variant="secondary" size="lg" className="w-full sm:w-auto">
              Why Work With Us
            </Button>
          </m.div>

          <m.div {...enter(0.76, 10)} className="mt-11 border-t border-border pt-7">
            <ol aria-label="How we work" className="relative grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 sm:gap-4">
              {/* Connector line behind the icons (desktop row only) */}
              <span
                aria-hidden="true"
                className="absolute left-5 right-[calc(25%-1.25rem)] top-5 hidden h-px bg-linear-to-r from-primary-200 via-primary-200 to-transparent sm:block"
              />
              {steps.map(({ title, detail, icon: Icon }, i) => (
                <li key={title} className="relative">
                  <span className="relative flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-primary shadow-card">
                    <Icon aria-hidden="true" className="size-[1.15rem]" />
                  </span>
                  <span className="mt-3 block text-[0.6875rem] font-semibold tabular-nums tracking-wider text-accent-700">
                    0{i + 1}
                  </span>
                  <span className="block text-sm font-semibold text-dark">{title}</span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-snug text-muted">{detail}</span>
                </li>
              ))}
            </ol>
          </m.div>
        </div>

        <HeroVisual play={ready} />
      </Container>

      <ScrollCue ready={ready} reduced={reduced} />
    </section>
  );
}

/** Highlighted headline word with a hand-drawn underline that draws in. */
function Highlight({ word, play, reduced }: { word: string; play: boolean; reduced: boolean }) {
  return (
    <span className="relative inline-block text-primary">
      {word}
      <svg
        viewBox="0 0 220 14"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute -bottom-[0.1em] left-0 h-[0.2em] w-[calc(100%-0.25em)] overflow-visible"
      >
        <m.path
          d="M3 10.5C46 4.5 120 2.5 217 7"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={play ? { pathLength: 1 } : undefined}
          transition={reduced ? { duration: 0 } : { duration: 0.7, ease, delay: 0.85 }}
        />
      </svg>
    </span>
  );
}

/** Faint dot grid + two slowly drifting blurred blobs (transform only). */
function HeroBackground() {
  const reduced = usePrefersReducedMotion();
  const { ref, y } = useParallax<HTMLDivElement>(50);
  const onScreen = useInView(ref);
  const drift = (x: number[], yy: number[], d: number) =>
    reduced || !onScreen
      ? { animate: { x: 0, y: 0 }, transition: { duration: 0 } } // explicit rest stops the loop
      : { animate: { x, y: yy }, transition: { duration: d, repeat: Infinity, ease: 'easeInOut' as const } };

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="bg-dot-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_55%_65%_at_75%_45%,#000_20%,transparent_100%)]" />
      <div className="absolute -left-40 -top-40 size-[34rem] rounded-full bg-primary-50 blur-3xl" />
      <m.div style={{ y }} className="absolute inset-0">
        <m.div
          {...drift([0, -50, 0], [0, 40, 0], 22)}
          className="absolute -right-40 -top-48 size-[38rem] rounded-full bg-primary-200/45 blur-3xl will-change-transform"
        />
        <m.div
          {...drift([0, 40, 0], [0, -30, 0], 26)}
          className="absolute -left-56 top-1/3 size-[30rem] rounded-full bg-primary-100/70 blur-3xl will-change-transform"
        />
      </m.div>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-soft" />
    </div>
  );
}

function ScrollCue({ ready, reduced }: { ready: boolean; reduced: boolean }) {
  return (
    <m.a
      href="#trust"
      aria-label="Scroll to next section"
      className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.6875rem] font-medium uppercase tracking-[0.18em] text-muted transition-colors hover:text-primary lg:flex"
      initial={{ opacity: 0 }}
      animate={ready ? { opacity: 1 } : undefined}
      transition={{ duration: duration.base, delay: reduced ? 0 : 1.3 }}
    >
      <span className="flex h-9 w-[1.375rem] justify-center rounded-full border-2 border-current pt-1.5">
        <m.span
          className="block h-1.5 w-1 rounded-full bg-current"
          animate={reduced ? undefined : { y: [0, 10], opacity: [1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </span>
      Scroll
    </m.a>
  );
}
