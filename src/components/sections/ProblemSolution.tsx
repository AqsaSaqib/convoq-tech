import { useLayoutEffect, useRef, useState } from 'react';
import { m, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { bookPath } from '@/config/site';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { problems, solutions } from '@/data/problemSolution';
import { MagneticButton, Reveal, Stagger, StaggerItem, ease, usePrefersReducedMotion } from '@/motion';

export function ProblemSolution() {
  const reduced = usePrefersReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ['start 80%', 'center 45%'] });

  return (
    <section id="problem" aria-labelledby="problem-title" className="relative bg-soft py-24 sm:py-28">
      <Container>
        <SectionHeading
          id="problem-title"
          eyebrow="The problem"
          title="Marketing Should Drive Growth, Not Just Traffic."
          subtitle="Traffic is easy to buy. Turning it into a predictable flow of customers is where most marketing falls short."
        />

        <div
          ref={gridRef}
          className="relative mt-14 grid grid-cols-[minmax(0,1fr)] gap-2 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)] lg:items-center lg:gap-0"
        >
          <ProblemsAndConnector progress={scrollYProgress} reduced={reduced} />
        </div>
      </Container>
    </section>
  );
}

/** Problems column, the scroll-drawn connector, and the solution panel. */
function ProblemsAndConnector({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const listRef = useRef<HTMLDivElement>(null);
  const middleRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ h: number; starts: number[]; end: number }>({ h: 0, starts: [], end: 0 });

  // Measure each problem card's vertical centre relative to the connector column.
  useLayoutEffect(() => {
    const measure = () => {
      const mid = middleRef.current;
      const list = listRef.current;
      const panel = panelRef.current;
      if (!mid || !list || !panel || mid.offsetWidth === 0) return;
      // offsetTop (relative to the grid) ignores in-flight entrance transforms.
      const top = mid.offsetTop;
      const starts = Array.from(list.querySelectorAll('li')).map((li) => li.offsetTop + li.offsetHeight / 2 - top);
      setGeo({ h: mid.offsetHeight, starts, end: panel.offsetTop + panel.offsetHeight / 2 - top });
    };
    measure();
    const ro = new ResizeObserver(measure);
    [middleRef, listRef, panelRef].forEach((r) => r.current && ro.observe(r.current));
    return () => ro.disconnect();
  }, []);

  const lineScale = useTransform(progress, [0, 0.7], reduced ? [1, 1] : [0, 1]);
  const nodeOpacity = useTransform(progress, [0.55, 0.75], reduced ? [1, 1] : [0, 1]);

  return (
    <>
      {/* Problems */}
      <div ref={listRef}>
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Sound familiar?</p>
        <Stagger as="ul" className="space-y-3" stagger={0.09}>
          {problems.map(({ title, detail, icon: Icon }) => (
            <StaggerItem
              key={title}
              as="li"
              className="flex items-center gap-4 rounded-card border border-border bg-surface p-4 shadow-card"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft text-muted">
                <Icon aria-hidden="true" className="size-[1.15rem]" />
              </span>
              <span>
                <span className="block font-semibold text-dark">{title}</span>
                <span className="block text-sm text-muted">{detail}</span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      {/* Connector — desktop: fan of curves; mobile: vertical line */}
      <div ref={middleRef} aria-hidden="true" className="relative hidden self-stretch lg:block">
        {geo.h > 0 && (
          <svg width="112" height={geo.h} viewBox={`0 0 112 ${geo.h}`} className="absolute inset-0 overflow-visible">
            {geo.starts.map((y, i) => (
              <ConnectorPath key={i} y={y} end={geo.end} index={i} progress={progress} reduced={reduced} />
            ))}
            <m.g style={{ opacity: nodeOpacity }}>
              <circle cx="112" cy={geo.end} r="14" fill="var(--color-dark)" />
              <path
                d={`M106 ${geo.end} h11 m-4 -4 l4 4 l-4 4`}
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </m.g>
          </svg>
        )}
      </div>
      <div aria-hidden="true" className="flex flex-col items-center py-3 lg:hidden">
        <m.span className="block h-14 w-px origin-top bg-primary-200" style={{ scaleY: lineScale }} />
        <m.span
          className="flex size-9 items-center justify-center rounded-full bg-dark text-white"
          style={{ opacity: nodeOpacity }}
        >
          <ArrowDown className="size-4" />
        </m.span>
      </div>

      {/* Solution panel */}
      <Reveal delay={0.1}>
        <div
          ref={panelRef}
          className="relative isolate overflow-hidden rounded-[20px] bg-dark p-6 text-white shadow-lift sm:p-8"
        >
          <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-primary/50 blur-3xl" />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-200">The fix</p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">A growth system, not just more traffic.</h3>
          <ul className="mt-6 space-y-5">
            {solutions.map(({ title, detail }, i) => (
              <li key={title} className="flex gap-4">
                <CheckDraw delay={0.25 + i * 0.15} reduced={reduced} />
                <span>
                  <span className="block font-semibold text-white">{title}</span>
                  <span className="block text-sm leading-relaxed text-on-dark">{detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <MagneticButton className="w-full sm:w-auto">
              <Button
                href={bookPath}
                variant="inverse"
                size="lg"
                icon={<ArrowRight className="size-[1.1rem]" />}
                className="h-auto min-h-13 w-full whitespace-normal py-3 text-center sm:w-auto"
              >
                Let&apos;s Fix Your Growth Bottlenecks
              </Button>
            </MagneticButton>
          </div>
        </div>
      </Reveal>
    </>
  );
}

function ConnectorPath({
  y,
  end,
  index,
  progress,
  reduced,
}: {
  y: number;
  end: number;
  index: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const start = index * 0.07;
  const pathLength = useTransform(progress, [start, start + 0.5], reduced ? [1, 1] : [0, 1]);
  return (
    <>
      <circle cx="0" cy={y} r="3" fill="var(--color-primary-200)" />
      <m.path
        d={`M0 ${y} C 60 ${y}, 52 ${end}, 112 ${end}`}
        fill="none"
        stroke="var(--color-primary-200)"
        strokeWidth="1.5"
        strokeLinecap="round"
        style={{ pathLength }}
      />
    </>
  );
}

/** Circle + checkmark that draws once when scrolled into view. */
function CheckDraw({ delay, reduced }: { delay: number; reduced: boolean }) {
  const draw = (d: number) => ({
    initial: { pathLength: reduced ? 1 : 0 },
    whileInView: { pathLength: 1 },
    viewport: { once: true, amount: 0.8 },
    transition: reduced ? { duration: 0 } : { duration: 0.6, ease, delay: d },
  });
  return (
    <svg viewBox="0 0 28 28" className="mt-0.5 size-7 shrink-0" aria-hidden="true">
      <m.circle cx="14" cy="14" r="12.5" fill="none" stroke="var(--color-primary-400)" strokeWidth="1.5" {...draw(delay)} />
      <m.path
        d="M8.5 14.5l3.5 3.5L19.5 10"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...draw(delay + 0.35)}
      />
    </svg>
  );
}
