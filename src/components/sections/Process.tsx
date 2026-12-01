import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { m, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { processSteps } from '@/data/process';
import { cn } from '@/lib/cn';
import { duration, ease, useMediaQuery, usePrefersReducedMotion } from '@/motion';

export function Process() {
  const reduced = usePrefersReducedMotion();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const listRef = useRef<HTMLOListElement>(null);
  const circleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [line, setLine] = useState({ top: 0, height: 0, stops: [] as number[] });
  const [reached, setReached] = useState(reduced ? processSteps.length : 0);

  // Line runs from the first circle's centre to the last; stops = each circle's position on it (0–1).
  useLayoutEffect(() => {
    const measure = () => {
      // Circle offsets are relative to their <li>; add the <li>'s offset within the list.
      const centres = circleRefs.current.map((el) =>
        el ? (el.parentElement?.offsetTop ?? 0) + el.offsetTop + el.offsetHeight / 2 : 0,
      );
      const top = centres[0];
      const height = centres[centres.length - 1] - top;
      setLine({ top, height, stops: centres.map((c) => (height ? (c - top) / height : 0)) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 60%', 'end 60%'] });
  const fill = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0, 1]);

  const countReached = (v: number) => line.stops.filter((s) => v >= s - 0.01).length;
  useMotionValueEvent(fill, 'change', (v) => setReached(countReached(v)));
  // Re-evaluate after measuring (e.g. page loaded already scrolled past the section).
  useEffect(() => {
    if (line.stops.length) setReached(countReached(fill.get()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line]);

  return (
    <section id="process" aria-labelledby="process-title" className="overflow-x-clip bg-surface py-24 sm:py-28">
      <Container>
        <SectionHeading
          id="process-title"
          eyebrow="How we work"
          title="A Clear Process. Measurable Progress."
          subtitle="Four steps, repeated and refined — so you always know where things stand and what happens next."
        />

        <ol ref={listRef} className="relative mx-auto mt-16 max-w-4xl space-y-12 lg:space-y-16">
          {/* Track + scroll-linked fill */}
          <span
            aria-hidden="true"
            className="absolute left-6 w-0.5 -translate-x-1/2 rounded-full bg-border lg:left-1/2"
            style={{ top: line.top, height: line.height }}
          >
            <m.span className="block h-full w-full origin-top rounded-full bg-primary" style={{ scaleY: fill }} />
          </span>

          {processSteps.map((step, i) => {
            const active = i < reached;
            const left = i % 2 === 0;
            const fromX = reduced ? 0 : desktop ? (left ? -48 : 48) : 24;
            return (
              <li
                key={step.title}
                className="relative grid grid-cols-[3rem_1fr] items-start gap-5 lg:grid-cols-[1fr_3rem_1fr] lg:gap-10"
              >
                <m.span
                  ref={(el) => {
                    circleRefs.current[i] = el;
                  }}
                  className="relative z-10 flex size-12 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-surface text-sm font-bold tabular-nums lg:col-start-2 lg:row-start-1"
                  animate={active && !reduced ? { scale: [1, 1.14, 1] } : { scale: 1 }}
                  transition={{ duration: 0.5, ease }}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-0 rounded-full bg-primary transition-transform duration-500 ease-signature',
                      active ? 'scale-100' : 'scale-0',
                    )}
                  />
                  <span className={cn('relative transition-colors duration-300', active ? 'text-white' : 'text-muted')}>
                    0{i + 1}
                  </span>
                </m.span>

                <m.div
                  className={cn(
                    'pt-1.5 lg:row-start-1',
                    left ? 'lg:col-start-1 lg:text-right' : 'lg:col-start-3',
                  )}
                  initial={{ opacity: 0, x: fromX }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={reduced ? { duration: duration.fast } : { duration: duration.slow, ease }}
                >
                  <h3 className="text-xl font-semibold tracking-tight text-dark lg:text-2xl">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-body lg:text-lg">{step.description}</p>
                </m.div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
