import { Quote, Star, UserRound } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  MARQUEE_MIN,
  SHOW_SAMPLE_REVIEWS,
  sampleTestimonials,
  testimonials,
  type Testimonial,
} from '@/data/testimonials';
import { cn } from '@/lib/cn';
import { Marquee, Reveal, Stagger, StaggerItem, useMediaQuery, usePrefersReducedMotion } from '@/motion';

/** Round-robin split so every column gets a similar mix. */
function toColumns<T>(items: T[], count: number) {
  return Array.from({ length: count }, (_, c) => items.filter((_, i) => i % count === c));
}

export function Testimonials() {
  const reduced = usePrefersReducedMotion();
  const xl = useMediaQuery('(min-width: 1280px)');
  const lg = useMediaQuery('(min-width: 1024px)');
  const md = useMediaQuery('(min-width: 768px)');

  // Real reviews first; samples (badged) only fill in while there are too few real ones.
  const enoughReal = testimonials.length >= MARQUEE_MIN;
  const items = enoughReal || !SHOW_SAMPLE_REVIEWS ? testimonials : [...testimonials, ...sampleTestimonials];
  const showWall = items.length >= MARQUEE_MIN;
  const columns = toColumns(items, xl ? 4 : lg ? 3 : md ? 2 : 1);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="relative isolate overflow-hidden bg-dark py-24 sm:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[26rem] w-[60rem] max-w-[150vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/35 blur-3xl" />
      </div>

      <Container>
        <SectionHeading
          id="testimonials-title"
          tone="dark"
          eyebrow="Testimonials"
          title="What Clients Value Most."
          subtitle={
            enoughReal
              ? 'Feedback from the businesses we work with, published with their approval.'
              : 'Real client reviews are published only with approval. Cards marked “Sample” show the layout until then.'
          }
        />

        {showWall ? (
          <Reveal delay={0.1} className="mt-14 lg:mt-16">
            <div
              className={cn(
                'mx-auto grid max-w-6xl gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
                !reduced && 'h-[38rem] sm:h-[40rem]',
              )}
            >
              {columns.map((col, i) => (
                <Marquee
                  key={`${columns.length}-${i}`}
                  direction={i % 2 === 0 ? 'up' : 'down'}
                  speed={16 + (i % 3) * 4}
                  gap="1rem"
                  repeat={col.length <= 3 ? 2 : 1}
                  className="h-full"
                  aria-label={i === 0 ? 'Client testimonials' : undefined}
                >
                  {col.map((t, j) => (
                    <ReviewCard key={j} t={t} />
                  ))}
                </Marquee>
              ))}
            </div>
          </Reveal>
        ) : (
          <Stagger as="ul" className="mt-14 grid gap-4 md:grid-cols-2 lg:mt-16 lg:grid-cols-3" stagger={0.1}>
            {items.map((t, i) => (
              <StaggerItem key={`r-${i}`} as="li" className="h-full">
                <ReviewCard t={t} />
              </StaggerItem>
            ))}
            {Array.from({ length: Math.max(0, 3 - items.length) }, (_, i) => (
              <StaggerItem key={`p-${i}`} as="li" className="h-full">
                <PlaceholderCard />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Container>
    </section>
  );
}

function initials(name: string) {
  return name
    .replace(/[[\]]/g, '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function ReviewCard({ t }: { t: Testimonial }) {
  const hasHighlight = !!t.highlight && t.quote.includes(t.highlight);
  const [before, after] = hasHighlight ? t.quote.split(t.highlight!) : [t.quote, ''];

  return (
    <figure className="relative shrink-0 rounded-2xl bg-surface p-5 shadow-[0_1px_0_rgb(255_255_255/0.06),0_12px_32px_-16px_rgb(0_0_0/0.6)]">
      {t.sample && (
        <span className="absolute right-4 top-4 rounded-full border border-border px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-wider text-muted">
          Sample
        </span>
      )}
      {/* Stars only for a real rating; otherwise a quiet quote mark */}
      {t.rating && !t.sample ? (
        <div className="flex gap-0.5 text-accent" role="img" aria-label={`Rated ${t.rating} out of 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} aria-hidden="true" className={cn('size-3.5', i < t.rating! ? 'fill-current' : 'opacity-25')} />
          ))}
        </div>
      ) : (
        <Quote aria-hidden="true" className="size-5 fill-primary-100 text-primary-100" />
      )}
      <blockquote className="mt-3 text-[0.875rem] leading-relaxed text-body">
        <p>
          {before}
          {hasHighlight && <span className="font-medium text-primary">{t.highlight}</span>}
          {after}
        </p>
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        {t.photo ? (
          <img src={t.photo} alt="" width={36} height={36} loading="lazy" className="size-9 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary-400 to-primary text-xs font-semibold text-white"
          >
            {initials(t.name)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-[0.8125rem] font-semibold text-dark">{t.name}</span>
          <span className="block text-xs leading-snug text-muted">
            {t.role}
            {t.company && ` at ${t.company}`}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

function PlaceholderCard() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-dashed border-white/20 bg-white/[0.04] p-5">
      <Quote aria-hidden="true" className="size-5 text-primary-200/60" />
      <div aria-hidden="true" className="mt-4 space-y-2.5">
        <div className="h-2 w-full rounded-full bg-white/10" />
        <div className="h-2 w-11/12 rounded-full bg-white/10" />
        <div className="h-2 w-3/4 rounded-full bg-white/10" />
      </div>
      <p className="mt-5 flex-1 text-sm font-semibold text-primary-200">Client review coming soon</p>
      <div className="mt-5 flex items-center gap-3">
        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-white/10 text-primary-200">
          <UserRound className="size-4" />
        </span>
        <span aria-hidden="true" className="space-y-1.5">
          <span className="block h-2 w-24 rounded-full bg-white/10" />
          <span className="block h-2 w-16 rounded-full bg-white/[0.07]" />
        </span>
      </div>
    </div>
  );
}
