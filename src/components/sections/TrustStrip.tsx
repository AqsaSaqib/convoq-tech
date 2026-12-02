import {
  ChartColumn,
  Contact,
  LayoutTemplate,
  Magnet,
  Megaphone,
  MousePointerClick,
  Search,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Marquee, Reveal } from '@/motion';

/** Capability labels only — no logos, partnerships or certifications implied. */
const capabilities: { label: string; icon: LucideIcon }[] = [
  { label: 'Google Ads', icon: Search },
  { label: 'Meta Ads', icon: Megaphone },
  { label: 'SEO', icon: TrendingUp },
  { label: 'Analytics', icon: ChartColumn },
  { label: 'CRM', icon: Contact },
  { label: 'Landing Pages', icon: LayoutTemplate },
  { label: 'CRO', icon: MousePointerClick },
  { label: 'Lead Generation', icon: Magnet },
];

export function TrustStrip() {
  return (
    <section id="trust" aria-labelledby="trust-title" className="border-y border-border bg-surface py-12 sm:py-14">
      <Container>
        <Reveal>
          <h2
            id="trust-title"
            className="text-center text-sm font-semibold uppercase tracking-[0.16em] text-muted"
          >
            Built for businesses ready to grow<span className="text-accent">.</span>
          </h2>
        </Reveal>
      </Container>
      <Reveal delay={0.1} className="mx-auto mt-8 max-w-7xl">
        <Marquee speed={36} repeat={2} gap="0.75rem" aria-label="Channels and capabilities we work with">
          {capabilities.map(({ label, icon: Icon }) => (
            <span
              key={label}
              className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-border bg-soft px-5 py-3 text-[0.95rem] font-semibold text-dark transition-colors duration-200 hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
            >
              <Icon aria-hidden="true" className="size-[1.1rem] text-primary" />
              {label}
            </span>
          ))}
        </Marquee>
      </Reveal>
    </section>
  );
}
