import { m, type TargetAndTransition, type Transition } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { metrics, type Metric } from '@/data/metrics';
import { cn } from '@/lib/cn';
import { CountUp, Reveal, Spotlight, Stagger, StaggerItem, ease, useParallax, usePrefersReducedMotion } from '@/motion';

/**
 * "What we focus on" — editorial bento. Each focus area gets an abstract,
 * number-free micro-visual. Verified metrics (data/metrics.ts) replace the
 * proposition with a real figure rendered by <CountUp>.
 */
export function Metrics() {
  const { ref, y } = useParallax<HTMLDivElement>(40);
  const anyVerified = metrics.some((mt) => mt.verified && mt.value !== undefined);

  return (
    <section id="metrics" aria-labelledby="metrics-title" className="bg-surface py-24 sm:py-28">
      <Container>
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Intro panel */}
          <Reveal className="lg:col-span-5">
            <div
              ref={ref}
              className="relative isolate flex h-full flex-col overflow-hidden rounded-[24px] bg-dark p-7 sm:p-9"
            >
              <m.div aria-hidden="true" style={{ y }} className="absolute -inset-y-16 inset-x-0 -z-10">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-size-[40px_40px] [mask-image:radial-gradient(ellipse_at_top_left,#000_20%,transparent_70%)]" />
                <div className="absolute -bottom-24 -right-24 size-80 rounded-full bg-primary/60 blur-3xl" />
                <div className="absolute -left-10 top-1/3 size-40 rounded-full bg-accent/15 blur-3xl" />
              </m.div>

              <SectionHeading
                id="metrics-title"
                tone="dark"
                align="left"
                eyebrow="What we focus on"
                title="The Numbers We Work to Move."
                subtitle="Four outcomes shape every plan we build — and every report we send."
              />

              <div className="mt-auto pt-10">
                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-primary-200">
                    <ShieldCheck aria-hidden="true" className="size-[1.1rem]" />
                  </span>
                  <p className="text-sm leading-relaxed text-on-dark">
                    {anyVerified ? (
                      'Figures shown are from verified client engagements.'
                    ) : (
                      <>
                        <span className="font-semibold text-white">No inflated stats.</span> Verified client
                        results will appear here as they’re approved.
                      </>
                    )}
                  </p>
                </div>
                <a
                  href="#faq"
                  className="group mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-white"
                >
                  How we measure performance
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 ease-signature group-hover:translate-x-1"
                  />
                </a>
              </div>
            </div>
          </Reveal>

          {/* Focus cards */}
          <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:gap-5" stagger={0.1}>
            {metrics.map((mt, i) => (
              <StaggerItem key={mt.label} as="li" className="h-full">
                <MetricCard metric={mt} index={i} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}

function MetricCard({ metric, index }: { metric: Metric; index: number }) {
  const verified = metric.verified && metric.value !== undefined;
  const Icon = metric.icon;
  return (
    <Spotlight className="group/metric h-full rounded-[20px]">
      <article className="relative z-10 flex h-full flex-col rounded-[20px] border border-border bg-soft/60 p-6 transition-colors duration-300 hover:border-primary-200">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            <span className="flex size-7 items-center justify-center rounded-lg bg-surface text-primary shadow-card">
              <Icon aria-hidden="true" className="size-3.5" />
            </span>
            {metric.label}
          </span>
          <span className="text-[0.6875rem] font-semibold tabular-nums text-muted">0{index + 1}</span>
        </div>

        <div className="mt-5 h-24" aria-hidden="true">
          <MicroVisual index={index} />
        </div>

        <div className="mt-5">
          {verified ? (
            <CountUp
              to={metric.value!}
              decimals={metric.decimals}
              prefix={metric.prefix}
              suffix={metric.suffix}
              className="text-3xl font-bold tracking-tight text-dark"
            />
          ) : (
            <h3 className="text-lg font-semibold leading-snug tracking-tight text-dark">{metric.proposition}</h3>
          )}
        </div>
      </article>
    </Spotlight>
  );
}

/* ------------------------------------------------------------------ */
/* Abstract micro-visuals — directional shapes, no axes or figures.    */
/* ------------------------------------------------------------------ */

function MicroVisual({ index }: { index: number }) {
  const reduced = usePrefersReducedMotion();
  const view = (from: TargetAndTransition, to: TargetAndTransition, delay = 0, duration = 0.9) => ({
    initial: reduced ? to : from,
    whileInView: to,
    viewport: { once: true, amount: 0.6 },
    transition: (reduced ? { duration: 0 } : { duration, ease, delay }) as Transition,
  });

  switch (index) {
    // Qualified leads — bars building up, the newest highlighted
    case 0: {
      const bars = [0.3, 0.38, 0.34, 0.48, 0.55, 0.5, 0.66, 0.74, 0.88, 1];
      return (
        <div className="flex h-full items-end gap-1.5">
          {bars.map((h, i) => (
            <m.span
              key={i}
              className={cn(
                'block flex-1 origin-bottom rounded-[5px]',
                i >= bars.length - 3 ? 'bg-primary' : 'bg-primary/15',
                i === bars.length - 1 && 'bg-accent',
              )}
              style={{ height: `${h * 100}%` }}
              {...view({ scaleY: 0 }, { scaleY: 1 }, i * 0.05, 0.7)}
            />
          ))}
        </div>
      );
    }
    // Conversion-rate lift — a gauge sweeping upward
    case 1:
      return (
        <svg viewBox="0 0 200 100" className="h-full w-full">
          <path d="M20 95 A80 80 0 0 1 180 95" fill="none" stroke="var(--color-primary-100)" strokeWidth="12" strokeLinecap="round" />
          <m.path
            d="M20 95 A80 80 0 0 1 180 95"
            fill="none"
            stroke="url(#metric-gauge)"
            strokeWidth="12"
            strokeLinecap="round"
            {...view({ pathLength: 0 }, { pathLength: 0.78 }, 0.1, 1.2)}
          />
          <defs>
            <linearGradient id="metric-gauge" x1="0" x2="1">
              <stop offset="0%" stopColor="var(--color-primary-400)" />
              <stop offset="100%" stopColor="var(--color-primary)" />
            </linearGradient>
          </defs>
          {/* Pivot at the line's base: framer uses the SVG fill-box, so originY 1 = (100, 95) */}
          <m.line
            x1="100"
            y1="95"
            x2="100"
            y2="38"
            stroke="var(--color-dark)"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ originX: 0.5, originY: 1 }}
            {...view({ rotate: -90 }, { rotate: 50 }, 0.1, 1.2)}
          />
          <circle cx="100" cy="95" r="7" fill="var(--color-accent)" />
        </svg>
      );
    // Cost-per-lead reduction — a line easing downward
    case 2:
      return (
        <svg viewBox="0 0 200 100" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="metric-down" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <m.path
            d="M4 16 C 40 18, 52 34, 80 44 S 130 70, 160 76 S 188 84, 196 86 L196 100 L4 100 Z"
            fill="url(#metric-down)"
            {...view({ opacity: 0 }, { opacity: 1 }, 0.8, 0.6)}
          />
          <m.path
            d="M4 16 C 40 18, 52 34, 80 44 S 130 70, 160 76 S 188 84, 196 86"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            {...view({ pathLength: 0 }, { pathLength: 1 }, 0.1, 1.2)}
          />
          <m.circle cx="196" cy="86" r="5" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="3" {...view({ opacity: 0 }, { opacity: 1 }, 1.2, 0.3)} />
        </svg>
      );
    // Ad ROI — spend flowing into a larger return
    default:
      return (
        <div className="flex h-full items-end justify-center gap-3">
          {[
            { h: 0.38, tone: 'bg-primary/20', label: 'Spend' },
            { h: 1, tone: 'bg-linear-to-t from-primary to-primary-400', label: 'Return' },
          ].map((b, i) => (
            <div key={b.label} className="flex h-full w-16 flex-col items-center justify-end gap-1.5">
              <m.span
                className={cn('block w-full origin-bottom rounded-lg', b.tone)}
                style={{ height: `${b.h * 78}%` }}
                {...view({ scaleY: 0 }, { scaleY: 1 }, 0.15 + i * 0.25, 0.8)}
              />
              <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted">{b.label}</span>
            </div>
          ))}
          <m.span
            className="mb-6 flex size-7 items-center justify-center self-center rounded-full bg-accent text-dark"
            {...view({ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }, 0.9, 0.4)}
          >
            <ArrowRight className="size-3.5 -rotate-45" />
          </m.span>
        </div>
      );
  }
}
