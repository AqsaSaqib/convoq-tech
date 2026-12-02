import type { ReactNode } from 'react';
import { m } from 'framer-motion';
import { ArrowRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Logo } from '@/components/ui/Logo';
import { bookPath, navHref, navLinks, site } from '@/config/site';
import { openLegal } from '@/lib/legal';
import { Stagger, StaggerItem, duration, ease, usePrefersReducedMotion } from '@/motion';

const socialIcons: Record<keyof typeof site.social, { icon: LucideIcon; label: string }> = {
  linkedin: { icon: Linkedin, label: 'LinkedIn' },
  instagram: { icon: Instagram, label: 'Instagram' },
  facebook: { icon: Facebook, label: 'Facebook' },
  x: { icon: Twitter, label: 'X (Twitter)' },
};

/** Only real http(s) URLs render — never placeholder or empty social links. */
const isRealUrl = (u: string) => /^https?:\/\/[^\s[\]]+\.[^\s[\]]+/.test(u);

/** 44px tap target on the link; the hover underline sits on the inner text (<U>) so it hugs the words. */
const linkClass =
  'inline-flex min-h-11 min-w-11 items-center text-[0.9375rem] text-on-dark transition-colors hover:text-white sm:min-h-0 sm:py-1';

function U({ children }: { children: ReactNode }) {
  return <span className="link-underline">{children}</span>;
}

/** `linkBase="/"` makes the section links point back to the home page (used on the booking page). */
export function Footer({ linkBase = '', showCta = true }: { linkBase?: string; showCta?: boolean } = {}) {
  const reduced = usePrefersReducedMotion();
  const socials = (Object.keys(site.social) as (keyof typeof site.social)[]).filter((k) => isRealUrl(site.social[k]));
  const { email, phone, address } = site.contact;
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-dark text-on-dark">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-px w-full max-w-5xl -translate-x-1/2 bg-linear-to-r from-transparent via-white/20 to-transparent" />

      <Container className="pt-20 sm:pt-24">
        <Stagger className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12" stagger={0.08}>
          {/* Brand */}
          <StaggerItem className="sm:col-span-2 lg:col-span-5">
            <Logo tone="dark" />
            <p className="mt-5 max-w-sm leading-relaxed">{site.description}</p>
            {(email || phone || address) && (
              <ul className="mt-6 space-y-1">
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className={`${linkClass} gap-2.5`}>
                      <Mail aria-hidden="true" className="size-4 text-primary-200" />
                      <U>{email}</U>
                    </a>
                  </li>
                )}
                {phone && (
                  <li>
                    <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={`${linkClass} gap-2.5`}>
                      <Phone aria-hidden="true" className="size-4 text-primary-200" />
                      <U>{phone}</U>
                    </a>
                  </li>
                )}
                {address && (
                  <li className="flex min-h-11 items-center gap-2.5 text-[0.9375rem] sm:min-h-0 sm:py-1">
                    <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary-200" />
                    <address className="not-italic">{address}</address>
                  </li>
                )}
              </ul>
            )}
            {socials.length > 0 && (
              <ul className="mt-6 flex gap-2" aria-label="Social media">
                {socials.map((k) => {
                  const { icon: Icon, label } = socialIcons[k];
                  return (
                    <li key={k}>
                      <a
                        href={site.social[k]}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${label} (opens in a new tab)`}
                        className="flex size-11 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-white/40 hover:text-white"
                      >
                        <Icon aria-hidden="true" className="size-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </StaggerItem>

          {/* Quick links */}
          <StaggerItem className="lg:col-span-3">
            <nav aria-label="Footer">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Explore</h2>
              <ul className="mt-4 space-y-0.5">
                {navLinks.map((l) => (
                  <li key={l.id}>
                    <a href={navHref(l, linkBase)} className={linkClass}>
                      <U>{l.label}</U>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </StaggerItem>

          {/* CTA */}
          {showCta && (
          <StaggerItem className="lg:col-span-4 lg:text-right">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Start a conversation</h2>
            <p className="mt-4 leading-relaxed">
              Tell us where you want to grow. We’ll come back with honest, practical next steps.
            </p>
            <Button href={bookPath} variant="inverse" className="mt-6" icon={<ArrowRight className="size-4" />}>
              Get a Free Strategy Call
            </Button>
          </StaggerItem>
          )}
        </Stagger>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <ul className="flex gap-6">
            <li>
              <button type="button" onClick={() => openLegal('privacy')} className={linkClass} aria-haspopup="dialog">
                <U>Privacy Policy</U>
              </button>
            </li>
            <li>
              <button type="button" onClick={() => openLegal('terms')} className={linkClass} aria-haspopup="dialog">
                <U>Terms of Use</U>
              </button>
            </li>
          </ul>
        </div>
      </Container>

      {/* Oversized wordmark — decorative; masked slide-up once in view */}
      <div aria-hidden="true" className="overflow-hidden px-4 pb-2 sm:px-6 lg:px-8">
        <m.p
          className="select-none whitespace-nowrap text-center font-bold leading-[0.85] tracking-[-0.05em] text-transparent [background-clip:text] [-webkit-background-clip:text] bg-linear-to-b from-white/[0.14] to-white/[0.02] text-[clamp(3rem,13.5vw,13rem)]"
          initial={reduced ? { opacity: 0 } : { y: '100%' }}
          whileInView={reduced ? { opacity: 1 } : { y: '0%' }}
          viewport={{ once: true, amount: 0.4 }}
          transition={reduced ? { duration: duration.fast } : { duration: 1.1, ease }}
        >
          {site.name}
        </m.p>
      </div>
    </footer>
  );
}
