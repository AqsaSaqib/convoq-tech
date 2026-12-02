import { m, useInView } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { site, bookPath } from '@/config/site';
import { MagneticButton, Reveal, useParallax, usePrefersReducedMotion } from '@/motion';

export function FinalCta() {
  const reduced = usePrefersReducedMotion();
  const { ref, y } = useParallax<HTMLElement>(50);
  const onScreen = useInView(ref);
  const loop = onScreen && !reduced; // stop infinite loops off-screen
  const spin = (seconds: number, dir = 1) =>
    !loop ? { animate: { rotate: 0 }, transition: { duration: 0 } } : { animate: { rotate: 360 * dir }, transition: { duration: seconds, repeat: Infinity, ease: 'linear' as const } };

  return (
    <section ref={ref} id="get-started" aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-dark py-28 sm:py-36">
      {/* Decorative: drifting glow + slowly rotating concentric rings, with parallax */}
      <m.div aria-hidden="true" style={{ y }} className="pointer-events-none absolute inset-0 -z-10">
        <m.div
          className="absolute left-1/2 top-1/2 size-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/50 blur-3xl"
          animate={loop ? { x: [0, 40, -30, 0], y: [0, -25, 20, 0] } : { x: 0, y: 0 }}
          transition={loop ? { duration: 20, repeat: Infinity, ease: 'easeInOut' } : { duration: 0 }}
        />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <m.div {...spin(80)} className="relative size-[56rem] rounded-full border border-white/[0.06]">
            <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/70" />
          </m.div>
          <m.div {...spin(60, -1)} className="absolute inset-[8rem] rounded-full border border-dashed border-white/[0.08]">
            <span className="absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-primary-200/70" />
          </m.div>
          <m.div {...spin(45)} className="absolute inset-[16rem] rounded-full border border-white/[0.08]" />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--color-dark)_80%)]" />
      </m.div>

      <Container>
        <SectionHeading
          id="cta-title"
          tone="dark"
          eyebrow="Let’s talk"
          title="Ready to Turn Your Marketing Into Growth?"
          subtitle="Tell us about your business, and let’s explore the right strategy for your next stage of growth."
          className="max-w-3xl"
        />
        <Reveal delay={0.25} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <MagneticButton>
            <Button href={bookPath} variant="inverse" size="lg" sheen icon={<ArrowRight className="size-[1.1rem]" />}>
              Get My Free Strategy Call
            </Button>
          </MagneticButton>
          {site.contact.email && (
            <a
              href={`mailto:${site.contact.email}`}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-on-dark transition-colors hover:text-white"
            >
              <Mail aria-hidden="true" className="size-4" />
              {site.contact.email}
            </a>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
